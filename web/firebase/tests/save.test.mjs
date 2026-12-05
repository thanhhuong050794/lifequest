import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as app from 'firebase/app';
import * as auth from 'firebase/auth';
import * as firestore from 'firebase/firestore';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { createGameRuntime } from '../../js/game/runtime.js';
import { planCommand } from '../../js/game/plans.js';
import { completionKey } from '../../js/data/saveRepository.js';

const projectId = 'demo-lifequest';
const options = { firebaseConfig: { projectId, apiKey: 'fake-api-key', authDomain: `${projectId}.firebaseapp.com` },
  emulators: { authUrl: 'http://127.0.0.1:9099', firestoreHost: '127.0.0.1', firestorePort: 8080 }, initialLanguage: 'vi' };
const runtimes = [];
let environment;
function runtime(fault = {}) {
  const instance = createGameRuntime({ sdkLoader: async () => ({ app, auth, firestore: { ...firestore,
    runTransaction: async (db, callback, transactionOptions) => {
      await fault.beforeTransaction?.();
      const result = await firestore.runTransaction(db, tx => callback({
      get: ref => tx.get(ref), delete: ref => tx.delete(ref),
      set(ref, data) {
        if (fault.inventory && ref.path.includes('/inventory/')) throw new Error('injected purchase write failure');
        return tx.set(ref, data);
      },
      }), transactionOptions);
      if (fault.replayAfterCommit) {
        fault.replayAfterCommit = false;
        const retry = new Error('simulate callback restart after committed response was lost');
        retry.code = 'revision_changed';
        throw retry;
      }
      return result;
    },
  } }) });
  runtimes.push(instance);
  return instance;
}
async function register(instance, suffix) {
  await instance.bootstrapGame(options);
  const email = `${suffix}-${crypto.randomUUID()}@example.test`;
  const password = 'emulator-password-123';
  await instance.auth.register({ email, password });
  return { email, password };
}
async function login(instance, credentials) {
  await instance.bootstrapGame(options);
  await instance.auth.signIn(credentials);
}
async function patchSave(uid, playerPatch = {}, characterPatch = {}) {
  await environment.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    const root = firestore.doc(db, 'users', uid);
    const char = firestore.doc(root, 'character/main');
    await firestore.runTransaction(db, async tx => {
      const saved = await tx.get(root);
      tx.update(root, { player: { ...saved.data().player, ...playerPatch }, revision: saved.data().revision + 1 });
      if (Object.keys(characterPatch).length) tx.update(char, characterPatch);
    });
  });
}

before(async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through emulators:exec; production is never a test target');
  environment = await initializeTestEnvironment({ projectId, firestore: { host: '127.0.0.1', port: 8080,
    rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8') } });
  await environment.clearFirestore();
});
after(async () => {
  for (const instance of runtimes) instance.disposeGame();
  await environment?.cleanup();
});

test('register, exactly one character, restore save and language after a fresh runtime', async () => {
  const first = runtime();
  const credentials = await register(first, 'reload');
  assert.equal(first.store.getState().status, 'onboarding');
  assert.equal(first.store.getSnapshot(), null);
  const created = await first.commands.createCharacter({ name: 'Anh Hùng', classId: 'warrior', avatarId: 'wolf' });
  assert.equal(created.uid, first.store.getState().user.uid);
  assert.equal(created.quests.filter(row => row.questType === 'daily' && !row.archivedAt).length, 3);
  assert.equal(created.quests.filter(row => row.questType === 'weekly' && !row.archivedAt).length, 3);
  await assert.rejects(first.commands.createCharacter({ name: 'Other', classId: 'mage', avatarId: 'moon' }),
    { code: 'save_exists' });
  await first.commands.setAppLanguage('en');
  const saved = first.store.getSnapshot();
  const uid = saved.uid;
  first.disposeGame();
  const restored = runtime();
  await login(restored, credentials);
  assert.equal(restored.store.getState().status, 'ready');
  assert.equal(restored.store.getSnapshot().uid, uid);
  assert.deepEqual(restored.store.getSnapshot(), saved);
  assert.equal(restored.store.getState().language, 'en');
  assert.equal(restored.store.getState().notices.length, 0);
});

test('two sessions completing one period award exactly once; concurrent different quests preserve both rewards', async () => {
  const a = runtime();
  const credentials = await register(a, 'concurrent');
  await a.commands.createCharacter({ name: 'Song Hành', classId: 'ranger', avatarId: 'stag' });
  const b = runtime();
  await login(b, credentials);
  const before = structuredClone(a.store.getSnapshot());
  const daily = before.quests.find(row => row.questType === 'daily' && !row.archivedAt);
  const expected = planCommand('completeQuest', structuredClone(before), [daily.id], {
    uid: before.uid, now: new Date(), timestamp: new Date().toISOString(), id: () => crypto.randomUUID(), language: 'vi' });
  const outcomes = await Promise.allSettled([a.commands.completeQuest(daily.id), b.commands.completeQuest(daily.id)]);
  assert.equal(outcomes.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(outcomes.find(result => result.status === 'rejected').reason.code, 'already_complete');
  await Promise.all([a.refreshGame(), b.refreshGame()]);
  const saved = a.store.getSnapshot();
  assert.equal(saved.completions.length, 1);
  assert.equal(saved.player.gold, expected.snapshot.player.gold);
  assert.equal(saved.character.experience, expected.snapshot.character.experience);
  assert.equal(saved.character.level, expected.snapshot.character.level);
  const period = saved.completions[0].recordedPeriodKey;
  assert.equal(saved.completions[0].id, completionKey(daily.id, period));
  const notices = [...a.store.getState().notices, ...b.store.getState().notices];
  assert.equal(notices.filter(notice => notice.kind === 'reward').length, 1);
  const ids = saved.quests.filter(row => row.questType === 'daily' && !row.archivedAt && row.id !== daily.id).map(row => row.id);
  await Promise.all([a.commands.completeQuest(ids[0]), b.commands.completeQuest(ids[1])]);
  await a.refreshGame();
  assert.equal(a.store.getSnapshot().completions.length, 3);
  const totalGold = a.store.getSnapshot().completions.reduce((sum, row) => sum + row.goldAwarded, 0)
    + a.store.getSnapshot().unlockedAchievements.reduce((sum, row) => sum + row.goldAwarded, 0);
  assert.equal(a.store.getSnapshot().player.gold, totalGold);
});

test('simultaneous onboarding commits only one complete save', async () => {
  const a = runtime();
  const credentials = await register(a, 'onboarding');
  const b = runtime();
  await login(b, credentials);
  const outcomes = await Promise.allSettled([
    a.commands.createCharacter({ name: 'First Hero', classId: 'warrior', avatarId: 'crest' }),
    b.commands.createCharacter({ name: 'Second Hero', classId: 'mage', avatarId: 'raven' }),
  ]);
  assert.equal(outcomes.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(outcomes.find(result => result.status === 'rejected').reason.code, 'save_exists');
  await Promise.all([a.refreshGame(), b.refreshGame()]);
  assert.deepEqual(a.store.getSnapshot(), b.store.getSnapshot());
});

test('operation receipt prevents applying a command twice after an internal commit retry', async () => {
  const fault = {};
  const instance = runtime(fault);
  await register(instance, 'receipt');
  await instance.commands.createCharacter({ name: 'Receipt Hero', classId: 'mage', avatarId: 'moon' });
  const quest = instance.store.getSnapshot().quests.find(row => row.questType === 'daily' && !row.archivedAt);
  fault.replayAfterCommit = true;
  const notice = await instance.commands.completeQuest(quest.id);
  await instance.refreshGame();
  assert.equal(instance.store.getSnapshot().completions.length, 1);
  assert.equal(instance.store.getState().notices.filter(row => row.kind === 'reward').length, 1);
  assert.equal(notice.completion.id, instance.store.getSnapshot().completions[0].id);
});

test('a rejected purchase and an offline command leave gold, inventory and notices unchanged', async () => {
  const fault = {};
  const instance = runtime(fault);
  await register(instance, 'atomic');
  await instance.commands.createCharacter({ name: 'Merchant', classId: 'assassin', avatarId: 'raven' });
  await assert.rejects(instance.commands.purchaseItem('worn-blade'), { code: 'gold_short' });
  await patchSave(instance.store.getSnapshot().uid, { gold: 1000, lifetimeGoldEarned: 1000 });
  await instance.refreshGame();
  const before = structuredClone(instance.store.getSnapshot());
  fault.inventory = true;
  await assert.rejects(instance.commands.purchaseItem('worn-blade'));
  assert.deepEqual(instance.store.getSnapshot(), before);
  assert.equal(instance.store.getState().notices.length, 0);
  fault.inventory = false;
  await instance.refreshGame();
  assert.deepEqual(instance.store.getSnapshot(), before);
  const inventory = await instance.commands.purchaseItem('worn-blade');
  assert.equal(inventory.entries[0].id, 'worn-blade');
  const bought = instance.store.getSnapshot();
  const collectionGold = bought.unlockedAchievements.reduce((sum, row) => sum + row.goldAwarded, 0)
    - before.unlockedAchievements.reduce((sum, row) => sum + row.goldAwarded, 0);
  assert.equal(bought.player.gold, 955 + collectionGold);
  await assert.rejects(instance.commands.purchaseItem('worn-blade'), { code: 'already_owned' });
  const db = app.getApps().find(application => application.name.startsWith('lifequest-')
    && auth.getAuth(application).currentUser?.uid === bought.uid);
  await firestore.disableNetwork(firestore.getFirestore(db));
  await assert.rejects(instance.commands.purchaseItem('travel-cloak'), error => error.retryable && error.commitStatus === 'not_committed');
  assert.deepEqual(instance.store.getSnapshot(), bought);
  await firestore.enableNetwork(firestore.getFirestore(db));
});

test('owner Rules deny other accounts and unversioned writes; switching clears save, battle and notices', async () => {
  const a = runtime();
  const credentialsA = await register(a, 'owner-a');
  await a.commands.createCharacter({ name: 'Owner A', classId: 'warrior', avatarId: 'crest' });
  const uidA = a.store.getSnapshot().uid;
  const quest = a.store.getSnapshot().quests.find(row => row.questType === 'daily' && !row.archivedAt);
  await a.commands.completeQuest(quest.id);
  await a.commands.startCampaignBattle();
  const b = runtime();
  const credentialsB = await register(b, 'owner-b');
  await b.commands.createCharacter({ name: 'Owner B', classId: 'mage', avatarId: 'moon' });
  const uidB = b.store.getSnapshot().uid;
  const dbB = environment.authenticatedContext(uidB).firestore();
  await assertFails(firestore.getDoc(firestore.doc(dbB, 'users', uidA)));
  await assertFails(firestore.getDocs(firestore.collection(dbB, 'users', uidA, 'quests')));
  await assertFails(firestore.setDoc(firestore.doc(dbB, 'users', uidA, 'settings', 'preferences'), { language: 'en' }));
  await assertFails(firestore.setDoc(firestore.doc(dbB, 'users', uidB, 'settings', 'preferences'), { language: 'en' }));
  await assertFails(firestore.getDoc(firestore.doc(environment.unauthenticatedContext().firestore(), 'users', uidB)));
  await a.auth.signOut();
  assert.equal(a.store.getSnapshot(), null);
  assert.equal(a.store.getState().notices.length, 0);
  assert.equal(a.store.getState().campaignSession.battle, null);
  await a.auth.signIn(credentialsB);
  assert.equal(a.store.getSnapshot().uid, uidB);
  assert.equal(a.store.getSnapshot().character.name, 'Owner B');
  await a.auth.signIn(credentialsA);
  assert.equal(a.store.getSnapshot().uid, uidA);
  assert.equal(a.store.getSnapshot().completions.length, 1);
  assert.equal(a.store.getState().notices.length, 0);
});

test('an in-flight old-account command never publishes into the next account', async () => {
  const fault = {};
  const instance = runtime(fault);
  const credentialsA = await register(instance, 'inflight-a');
  await instance.commands.createCharacter({ name: 'Previous Hero', classId: 'warrior', avatarId: 'wolf' });
  const a = instance.store.getSnapshot();
  await instance.auth.signOut();
  const credentialsB = await register(instance, 'inflight-b');
  await instance.commands.createCharacter({ name: 'Next Hero', classId: 'ranger', avatarId: 'stag' });
  const b = instance.store.getSnapshot();
  await instance.auth.signIn(credentialsA);
  let release;
  let reached;
  const paused = new Promise(resolve => { reached = resolve; });
  fault.beforeTransaction = async () => {
    fault.beforeTransaction = null;
    reached();
    await new Promise(resolve => { release = resolve; });
  };
  const quest = a.quests.find(row => row.questType === 'daily' && !row.archivedAt);
  const oldCommand = instance.commands.completeQuest(quest.id);
  // Attach a handler now so the intended rejection cannot become unhandled.
  const rejected = assert.rejects(oldCommand, { code: 'session_changed' });
  await paused;
  await instance.auth.signIn(credentialsB);
  release();
  await rejected;
  assert.equal(instance.store.getSnapshot().uid, b.uid);
  assert.equal(instance.store.getSnapshot().character.name, b.character.name);
  assert.equal(instance.store.getState().notices.length, 0);
  assert.equal(instance.store.getState().pendingCommands.length, 0);
  await instance.auth.signIn(credentialsA);
  assert.equal(instance.store.getSnapshot().completions.length, 0);
});

test('quest CRUD, equipment, profile, attribute/skill commands and battle settlement persist through refresh', async () => {
  const instance = runtime();
  await register(instance, 'commands');
  await instance.commands.createCharacter({ name: 'Command Hero', classId: 'warrior', avatarId: 'crest' });
  const draft = { title: 'Read a chapter', description: 'Reading', category: 'learning', difficulty: 'easy',
    questType: 'side', parentQuestId: null, dueOn: null, required: false };
  const questId = await instance.commands.createQuestCommand(draft);
  await instance.commands.updateQuestCommand(questId, { ...draft, title: 'Read two chapters' });
  assert.equal(instance.store.getSnapshot().quests.find(row => row.id === questId).title, 'Read two chapters');
  await instance.commands.archiveQuest(questId);
  await assert.rejects(instance.commands.deleteQuest(questId), { code: 'not_deletable' });
  const deletedId = await instance.commands.createQuestCommand(draft);
  await instance.commands.deleteQuest(deletedId);
  assert.ok(!instance.store.getSnapshot().quests.some(row => row.id === deletedId));
  await instance.commands.reviseCharacterProfile({ name: 'Renamed Hero', avatarId: 'flame' });
  const uid = instance.store.getSnapshot().uid;
  await patchSave(uid, { gold: 1000, lifetimeGoldEarned: 1000 }, { level: 10, unspentStatPoints: 3,
    unspentSkillPoints: 10, stats: { strength: 200, vitality: 200, intelligence: 5, agility: 5, wisdom: 5 } });
  await instance.refreshGame();
  await instance.commands.allocateAttributes({ strength: 1, vitality: 2 });
  assert.equal(instance.store.getSnapshot().character.stats.strength, 201);
  assert.equal(instance.store.getSnapshot().character.stats.vitality, 202);
  await instance.commands.purchaseItem('worn-blade');
  await instance.commands.equipItem('worn-blade');
  assert.equal(instance.store.getSnapshot().inventory.equipment.weaponItemId, 'worn-blade');
  await instance.commands.unequipItem('weapon');
  const { skillsForTree } = await import('../../js/domain/services/skillService.js');
  const tree = skillsForTree('warrior');
  const first = tree.find(skill => !skill.requiresSkillId);
  await instance.commands.raiseSkillRank(first.id);
  assert.equal(instance.store.getSnapshot().skills.find(row => row.skillId === first.id).level, 1);
  await instance.commands.setEquippedActiveSkills([]);
  const initialProgress = instance.store.getSnapshot().campaignProgress.stagesCleared;
  await instance.commands.startCampaignBattle();
  let battle = instance.store.getState().campaignSession.battle;
  for (let i = 0; i < 10 && battle.outcome === 'ongoing'; i++) battle = await instance.commands.performCampaignAction('attack');
  assert.equal(battle.outcome, 'victory');
  assert.equal(instance.store.getSnapshot().campaignProgress.stagesCleared, initialProgress + 1);
  const terminal = structuredClone(instance.store.getSnapshot());
  await assert.rejects(instance.commands.performCampaignAction('attack'), { code: 'battle_over' });
  await instance.refreshGame();
  assert.deepEqual(instance.store.getSnapshot(), terminal);
  const revision = terminal.revision;
  for (const notice of instance.store.getState().notices) instance.store.dismissNotice(notice.id);
  assert.equal(instance.store.getSnapshot().revision, revision);
  assert.equal(instance.store.getState().notices.length, 0);
});
