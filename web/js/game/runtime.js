import { createFirebaseConnection } from '../data/firebase.js';
import { resolveFirebaseOptions } from '../data/config.js';
import { createSaveRepository } from '../data/saveRepository.js';
import { AppError, normalizeError } from '../data/errors.js';
import { planCommand, planRefresh, beginBattle, nextBattleAction, settleBattle } from './plans.js';
import { createStore } from '../state/store.js';

const COMMAND_NAMES = ['saveCharacterAppearance', 'createCharacter', 'completeQuest', 'createQuestCommand', 'updateQuestCommand',
  'archiveQuest', 'deleteQuest', 'acceptSideQuest', 'allocateAttributes', 'reviseCharacterProfile',
  'purchaseItem', 'purchaseShopCosmetic', 'purchaseOutfit', 'checkoutShop', 'equipItem', 'unequipItem',
  'equipAvatarFrame', 'stampCampaignChapter', 'raiseSkillRank', 'setEquippedActiveSkills', 'setAppLanguage'];

export function createGameRuntime({ store = createStore(), sdkLoader } = {}) {
  let connection = null;
  let bootstrapPromise = null;
  let unsubscribeAuth = null;
  let unsubscribeSave = null;
  let epoch = 0;
  let lifecycle = 0;
  let uid;
  let hydration = null;
  let repository = null;
  let refreshPromise = null;
  let observedRevision = 0;
  let refreshRequest = 0;
  let initialLanguage = 'en';
  let battleContext = null;
  let battleBusy = false;

  function token() {
    if (!uid || !connection) throw new AppError('unauthenticated', { kind: 'auth' });
    const captured = { uid, epoch, repository };
    captured.check = () => {
      if (uid !== captured.uid || epoch !== captured.epoch) throw new AppError('session_changed', { kind: 'session' });
    };
    return captured;
  }

  function publish(snapshot, session, notices = [], operationId = crypto.randomUUID()) {
    session.check();
    const current = store.getSnapshot();
    // A newer committed snapshot may already have arrived through another tab.
    const game = current && snapshot && current.revision > snapshot.revision ? current : snapshot;
    store.update({ game, status: game ? 'ready' : 'onboarding', bootstrapError: null,
      language: game?.settings.language ?? store.getState().language,
      notices: [...store.getState().notices, ...notices.map((notice, index) => ({
        id: `${operationId}:${index}`, uid: session.uid, ...notice }))] });
  }

  function context(session) {
    const now = new Date();
    const ids = [];
    let cursor = 0;
    return { uid: session.uid, now, timestamp: now.toISOString(), language: store.getState().language,
      resetIds() { cursor = 0; }, id() { return ids[cursor++] ?? (ids[cursor - 1] = crypto.randomUUID()); } };
  }

  async function refreshSession(session, maintain = true) {
    const read = await session.repository.read(session.uid);
    session.check();
    if (!read.snapshot) { publish(null, session); return; }
    if (!maintain) { publish(read.snapshot, session); return; }
    const ctx = context(session);
    const output = await session.repository.transact(session.uid, snapshot => {
      ctx.resetIds();
      // Another tab cannot delete the root through the public API/Rules.
      if (!snapshot) throw new AppError('save_missing', { kind: 'domain' });
      return planRefresh(snapshot, ctx);
    });
    publish(output.snapshot, session);
  }

  function watchSession(session) {
    session.check();
    if (unsubscribeSave) return;
    unsubscribeSave = session.repository.watch(session.uid, revision => {
      if (epoch !== session.epoch) return;
      observedRevision = Math.max(observedRevision, revision);
      if (revision <= (store.getSnapshot()?.revision ?? 0)) return;
      void refreshGame().catch(error => {
        if (epoch === session.epoch) store.update({ bootstrapError: error });
      });
    }, error => {
      if (epoch === session.epoch) store.update({ bootstrapError: normalizeError(error, 'subscribeSave') });
    });
  }

  function refreshGame() {
    let session;
    try { session = token(); } catch (error) { return Promise.reject(error); }
    refreshRequest++;
    if (refreshPromise) return refreshPromise;
    const work = (async () => {
      for (let attempt = 0; attempt < 8; attempt++) {
        const request = refreshRequest;
        await refreshSession(session);
        if (request === refreshRequest && observedRevision <= (store.getSnapshot()?.revision ?? 0)) {
          watchSession(session);
          return;
        }
      }
      throw new AppError('conflict', { retryable: true });
    })().catch(error => {
      const normalized = normalizeError(error, 'refreshGame');
      if (epoch === session.epoch && store.getState().status === 'error') {
        store.update({ bootstrapError: normalized });
      }
      throw normalized;
    });
    refreshPromise = work;
    work.finally(() => { if (refreshPromise === work) refreshPromise = null; }).catch(() => {});
    return work;
  }

  function syncUser(user) {
    const nextUid = user?.uid ?? null;
    if (uid === nextUid && hydration) return hydration;
    uid = nextUid;
    epoch++;
    unsubscribeSave?.();
    unsubscribeSave = null;
    refreshPromise = null;
    observedRevision = 0;
    battleContext = null;
    battleBusy = false;
    store.reset(initialLanguage);
    store.update({ user: user ? { uid: user.uid, email: user.email } : null,
      status: user ? 'loading' : 'signedOut' });
    if (!user) { repository = null; hydration = Promise.resolve(); return hydration; }
    const sessionEpoch = epoch;
    repository = createSaveRepository(connection, { language: () => initialLanguage, checkSession() {
      if (epoch !== sessionEpoch || uid !== user.uid) throw new AppError('session_changed', { kind: 'session' });
    } });
    const session = token();
    hydration = refreshSession(session).then(() => watchSession(session)).catch(error => {
      if (epoch === session.epoch) {
        const normalized = normalizeError(error, 'loadProfile');
        store.update({ status: 'error', bootstrapError: normalized });
        throw normalized;
      }
      throw error;
    });
    return hydration;
  }

  function bootstrapGame(options = {}) {
    if (bootstrapPromise) return bootstrapPromise;
    initialLanguage = options.initialLanguage === 'vi' ? 'vi' : 'en';
    store.reset(initialLanguage);
    const generation = ++lifecycle;
    bootstrapPromise = (async () => {
      connection = await createFirebaseConnection(resolveFirebaseOptions(options), sdkLoader);
      if (generation !== lifecycle) { await connection.dispose(); throw new AppError('session_changed', { kind: 'session' }); }
      await new Promise((resolve, reject) => {
        let first = true;
        unsubscribeAuth = connection.sdk.auth.onAuthStateChanged(connection.auth, user => {
          if (generation !== lifecycle) return;
          const work = syncUser(user);
          if (first) {
            first = false;
            // Auth is ready even when Firestore cannot load the current profile.
            // Keep the connection so the error screen can retry or sign out.
            work.then(resolve, resolve);
          } else work.catch(() => {});
        }, reject);
      });
    })().catch(error => {
      const normalized = normalizeError(error, 'bootstrapGame');
      if (generation === lifecycle) {
        store.update({ status: 'error', bootstrapError: normalized });
        // Dispose the failed listener/connection so a retry starts exactly one runtime.
        unsubscribeAuth?.(); unsubscribeAuth = null;
        unsubscribeSave?.(); unsubscribeSave = null;
        const failed = connection; connection = null;
        void failed?.dispose();
        uid = undefined; hydration = null; bootstrapPromise = null;
      }
      throw normalized;
    });
    return bootstrapPromise;
  }

  async function authAction(operation, input) {
    if (!connection) throw new AppError('not_initialized', { kind: 'auth', operation });
    try {
      if (operation === 'signOut') {
        await connection.sdk.auth.signOut(connection.auth);
        await syncUser(null);
      } else {
        const action = operation === 'register' ? connection.sdk.auth.createUserWithEmailAndPassword
          : connection.sdk.auth.signInWithEmailAndPassword;
        const credential = await action(connection.auth, input.email.trim(), input.password);
        await syncUser(credential.user);
      }
    } catch (error) { throw normalizeError(error, operation); }
  }

  async function execute(name, args) {
    if (name === 'setAppLanguage' && !store.getSnapshot()) {
      if (!['vi', 'en'].includes(args[0])) throw new AppError('invalid_language', { kind: 'domain', operation: name });
      store.update({ language: args[0] });
      return;
    }
    const session = token();
    const operationId = crypto.randomUUID();
    const pendingId = `${name}:${operationId}`;
    const ctx = context(session);
    const copiedArgs = structuredClone(args);
    store.update({ pendingCommands: [...store.getState().pendingCommands, pendingId] });
    let output;
    try {
      output = await session.repository.transact(session.uid, snapshot => {
        ctx.resetIds();
        return planCommand(name, snapshot, copiedArgs, ctx);
      }, { requireNew: name === 'createCharacter', operationId });
      session.check();
      publish(output.snapshot, session, output.notices, operationId);
      return output.returnSnapshot ? output.snapshot : output.result;
    } catch (error) {
      const normalized = normalizeError(error, name);
      if (output?.committed) normalized.commitStatus = 'committed';
      if (normalized.code === 'already_complete' || normalized.code === 'save_exists') {
        // A losing concurrent caller sees the winning save, without another reward notice.
        await refreshSession(session, false).catch(() => {});
      }
      throw normalized;
    } finally {
      if (epoch === session.epoch) store.update({
        pendingCommands: store.getState().pendingCommands.filter(id => id !== pendingId) });
    }
  }

  async function startCampaignBattle() {
    const session = token();
    await refreshGame();
    session.check();
    const snapshot = store.getSnapshot();
    const battle = beginBattle(snapshot);
    battleContext = { id: crypto.randomUUID(), revision: snapshot.revision, epoch: session.epoch };
    store.update({ campaignSession: { battle, lastRewards: null } });
    return battle;
  }

  async function performCampaignAction(action, activeSkillId) {
    const session = token();
    if (battleBusy) throw new AppError('command_pending', { kind: 'domain' });
    if (!['attack', 'skill', 'run'].includes(action)) throw new AppError('invalid_action', { kind: 'domain' });
    if (!battleContext || battleContext.epoch !== session.epoch
      || store.getState().campaignSession.battle?.outcome !== 'ongoing') {
      throw new AppError('battle_over', { kind: 'domain' });
    }
    const savedBattle = battleContext;
    const snapshot = store.getSnapshot();
    if (snapshot.revision !== savedBattle.revision) throw new AppError('stale_battle', { kind: 'domain' });
    battleBusy = true;
    const pendingId = `performCampaignAction:${crypto.randomUUID()}`;
    store.update({ pendingCommands: [...store.getState().pendingCommands, pendingId] });
    let output;
    try {
      const next = nextBattleAction(snapshot, store.getState().campaignSession.battle, action, activeSkillId, Math.random());
      if (next.outcome === 'ongoing' || next.outcome === 'fled') {
        store.update({ campaignSession: { battle: next, lastRewards: next.outcome === 'fled'
          ? { experience: 0, gold: 0, lootItemId: null, goldLost: 0 } : null } });
        if (next.outcome === 'fled') battleContext = null;
        return next;
      }
      const lootRoll = Math.random();
      const ctx = context(session);
      output = await session.repository.transact(session.uid,
        current => settleBattle(current, next, savedBattle.revision, lootRoll, ctx), { settlementId: savedBattle.id });
      session.check();
      publish(output.snapshot, session, output.notices, savedBattle.id);
      store.update({ campaignSession: output.campaignSession });
      battleContext = null;
      return output.result;
    } catch (error) {
      const normalized = normalizeError(error, 'performCampaignAction');
      if (output?.committed) normalized.commitStatus = 'committed';
      throw normalized;
    } finally {
      if (epoch === session.epoch) {
        battleBusy = false;
        store.update({ pendingCommands: store.getState().pendingCommands.filter(id => id !== pendingId) });
      }
    }
  }

  function disposeGame() {
    lifecycle++; epoch++; uid = undefined;
    unsubscribeSave?.(); unsubscribeAuth?.();
    unsubscribeSave = null; unsubscribeAuth = null;
    const previous = connection;
    connection = null; repository = null; hydration = null; bootstrapPromise = null; refreshPromise = null;
    battleContext = null; battleBusy = false;
    store.reset(initialLanguage);
    void previous?.dispose();
  }

  return { bootstrapGame, refreshGame, disposeGame, store,
    auth: { register: input => authAction('register', input), signIn: input => authAction('signIn', input),
      signOut: () => authAction('signOut') },
    commands: { ...Object.fromEntries(COMMAND_NAMES.map(name => [name, (...args) => execute(name, args)])),
      startCampaignBattle, performCampaignAction } };
}
