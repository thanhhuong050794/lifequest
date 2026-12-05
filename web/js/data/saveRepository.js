import { AppError, normalizeError } from './errors.js';
import * as schema from '../domain/schemas.js';
import { EQUIPMENT_CATALOG } from '../domain/catalog/items.js';
import { defaultCampaignProgress } from '../domain/services/combatService.js';

export const stableKey = (...parts) => encodeURIComponent(JSON.stringify(parts));
export const occurrenceKey = (questId, period) => stableKey(questId, period);
export const completionKey = (questId, period = null) => stableKey(questId, period ?? 'once');

function iso(value) {
  if (value?.toDate instanceof Function) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(iso);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, iso(v)]));
  return value;
}
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

export function catalogItems() {
  return EQUIPMENT_CATALOG.map(item => schema.parseItem({ ...item, name: item.id,
    description: '', goldValue: item.price }));
}

export function validateSnapshot(snapshot) {
  try {
    const s = structuredClone(snapshot);
    s.player = schema.parsePlayer(s.player);
    s.character = schema.parseCharacter(s.character);
    s.quests = s.quests.map(schema.parseQuest);
    s.occurrences = s.occurrences.map(schema.parseQuestOccurrence);
    s.completions = s.completions.map(schema.parseQuestCompletion);
    s.inventory.entries = s.inventory.entries.map(schema.parseInventoryEntry);
    s.inventory.equipment = schema.parseEquipment(s.inventory.equipment);
    s.skills = s.skills.map(row => schema.characterSkillSchema.parse(row));
    s.unlockedAchievements = s.unlockedAchievements.map(schema.parseUnlockedAchievement);
    s.achievementStreak = schema.achievementStreakSchema.parse(s.achievementStreak);
    const uid = s.uid;
    if (s.schemaVersion !== 1 || !Number.isSafeInteger(s.revision) || s.revision < 1
      || s.player.id !== uid || !s.player.onboardingCompleted || s.character.playerId !== uid
      || s.inventory.playerId !== uid || s.inventory.equipment.playerId !== uid
      || s.inventory.entries.some(row => row.playerId !== uid)
      || s.skills.some(row => row.characterId !== s.character.id)
      || s.completions.some(row => row.playerId !== uid)
      || s.unlockedAchievements.some(row => row.playerId !== uid)
      || s.achievementStreak.playerId !== uid || s.campaignProgress.playerId !== uid
      || !['vi', 'en'].includes(s.settings.language)
      || !Number.isInteger(s.campaignProgress.chapterIndex) || s.campaignProgress.chapterIndex < 1
      || !Number.isInteger(s.campaignProgress.stagesCleared) || s.campaignProgress.stagesCleared < 0
      || !Number.isFinite(Date.parse(s.campaignProgress.updatedAt))
      || new Set(s.equippedActiveIds).size !== s.equippedActiveIds.length) throw new Error('invalid identity');
    const ids = new Set(s.quests.map(row => row.id));
    if (ids.size !== s.quests.length || s.occurrences.some(row => !ids.has(row.questId))
      || s.occurrences.some(row => row.id !== occurrenceKey(row.questId, row.periodKey))
      || s.completions.some(row => row.id !== completionKey(row.questId, row.recordedPeriodKey))
      || s.inventory.entries.some(row => row.id !== row.itemId)) throw new Error('invalid keys');
    const newest = field => (a, b) => b[field].localeCompare(a[field]) || a.id.localeCompare(b.id);
    s.quests.sort(newest('createdAt'));
    s.occurrences.sort(newest('createdAt'));
    s.completions.sort(newest('completedAt'));
    s.inventory.entries.sort(newest('acquiredAt'));
    s.skills.sort((a, b) => a.skillId.localeCompare(b.skillId));
    s.unlockedAchievements.sort((a, b) => b.unlockedAt.localeCompare(a.unlockedAt) || a.milestoneId.localeCompare(b.milestoneId));
    return s;
  } catch (cause) { throw new AppError('invalid_save', { cause }); }
}

export function snapshotDocuments(s) {
  const rows = new Map([
    ['character/main', s.character], ['equipment/current', s.inventory.equipment],
    ['loadout/current', { skillIds: s.equippedActiveIds }], ['progress/streak', s.achievementStreak],
    ['campaign/progress', s.campaignProgress], ['settings/preferences', s.settings],
  ]);
  for (const [group, entries, key] of [
    ['quests', s.quests, row => row.id], ['occurrences', s.occurrences, row => row.id],
    ['completions', s.completions, row => row.id], ['inventory', s.inventory.entries, row => row.itemId],
    ['skills', s.skills, row => row.skillId], ['achievements', s.unlockedAchievements, row => row.milestoneId],
  ]) for (const entry of entries) {
    const path = `${group}/${key(entry)}`;
    if (rows.has(path)) throw new AppError('invalid_save');
    rows.set(path, entry);
  }
  return rows;
}

export function createSaveRepository(connection, { checkSession, language }) {
  const f = connection.sdk.firestore;
  const root = uid => f.doc(connection.db, 'users', uid);
  const child = (uid, path) => f.doc(connection.db, 'users', uid, ...path.split('/'));

  async function read(uid) {
    for (let attempt = 0; attempt < 8; attempt++) {
      checkSession();
      const first = await f.getDocFromServer(root(uid));
      checkSession();
      if (!first.exists()) return { snapshot: null, revision: 0, documents: new Map() };
      const before = iso(first.data());
      const groups = ['character', 'quests', 'occurrences', 'completions', 'inventory', 'equipment',
        'skills', 'loadout', 'achievements', 'progress', 'campaign', 'settings'];
      const fetched = await Promise.all(groups.map(group => f.getDocsFromServer(f.collection(root(uid), group))));
      const last = await f.getDocFromServer(root(uid));
      checkSession();
      if (!last.exists() || before.revision !== last.data().revision) continue;
      const documents = new Map();
      groups.forEach((group, index) => fetched[index].forEach(doc => documents.set(`${group}/${doc.id}`, iso(doc.data()))));
      const list = group => [...documents].filter(([path]) => path.startsWith(`${group}/`)).map(([, data]) => data);
      const timestamp = before.player?.updatedAt;
      const snapshot = validateSnapshot({ uid, revision: before.revision, schemaVersion: before.schemaVersion,
        player: before.player, character: documents.get('character/main'), quests: list('quests'),
        occurrences: list('occurrences'), completions: list('completions'),
        inventory: { playerId: uid, entries: list('inventory'), equipment: documents.get('equipment/current') },
        items: catalogItems(), skills: list('skills'),
        equippedActiveIds: documents.get('loadout/current')?.skillIds ?? [],
        unlockedAchievements: list('achievements'),
        achievementStreak: documents.get('progress/streak') ?? { playerId: uid, dailyStreak: 0,
          dailyLastPeriod: null, weeklyStreak: 0, weeklyLastPeriod: null },
        campaignProgress: documents.get('campaign/progress') ?? defaultCampaignProgress(uid, timestamp),
        settings: documents.get('settings/preferences') ?? { language: language() },
      });
      if (before.characterId !== snapshot.character.id) throw new AppError('invalid_save');
      const expected = snapshotDocuments(snapshot);
      for (const path of documents.keys()) if (!expected.has(path)) throw new AppError('invalid_save');
      return { snapshot, revision: before.revision, documents };
    }
    throw new AppError('conflict', { retryable: true });
  }

  async function transact(uid, planner, { requireNew = false, settlementId = null, operationId = null } = {}) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const base = await read(uid);
      checkSession();
      try {
        return await f.runTransaction(connection.db, async tx => {
          checkSession();
          const head = await tx.get(root(uid));
          const revision = head.exists() ? head.data().revision : 0;
          if (revision !== base.revision) throw new AppError('revision_changed');
          if (operationId) {
            const receipt = await tx.get(child(uid, `operations/${operationId}`));
            if (receipt.exists()) return { ...receipt.data(), snapshot: base.snapshot, committed: true };
          }
          if (requireNew && head.exists()) throw new AppError('save_exists', { kind: 'domain' });
          if (settlementId && (await tx.get(child(uid, `settlements/${settlementId}`))).exists()) {
            throw new AppError('battle_over', { kind: 'domain' });
          }
          const plan = planner(structuredClone(base.snapshot));
          const next = validateSnapshot({ ...plan.snapshot, revision: revision + 1 });
          const nextRows = snapshotDocuments(next);
          const writes = [...nextRows].filter(([path, data]) => !same(base.documents.get(path), data));
          const deletes = [...base.documents.keys()].filter(path => !nextRows.has(path));
          const changedPlayer = !same(base.snapshot?.player, next.player);
          if (!writes.length && !deletes.length && !changedPlayer && !settlementId) {
            return { ...plan, snapshot: base.snapshot, committed: false };
          }
          // Web transactions read DocumentReferences only. The root revision guards all query results;
          // explicit reads also protect creation/deletion of every affected child before any write.
          await Promise.all([...writes.map(([path]) => path), ...deletes].map(path => tx.get(child(uid, path))));
          checkSession();
          tx.set(root(uid), { schemaVersion: 1, revision: next.revision, player: next.player,
            characterId: next.character.id });
          for (const [path, data] of writes) tx.set(child(uid, path), data);
          for (const path of deletes) tx.delete(child(uid, path));
          if (operationId) tx.set(child(uid, `operations/${operationId}`), JSON.parse(JSON.stringify({
            result: plan.result, notices: plan.notices ?? [], returnSnapshot: Boolean(plan.returnSnapshot),
          })));
          if (settlementId) tx.set(child(uid, `settlements/${settlementId}`), { settledAt: next.player.updatedAt });
          return { ...plan, snapshot: next, committed: true };
        });
      } catch (error) {
        if (error?.code === 'revision_changed') continue;
        const normalized = normalizeError(error, '');
        if (normalized.code === 'permission_denied') {
          // Rules may evaluate revision advancement before the SDK reports a commit
          // precondition conflict. Retry only when this owner can prove the save moved.
          checkSession();
          const latest = await f.getDocFromServer(root(uid));
          checkSession();
          if ((latest.exists() ? latest.data().revision : 0) !== base.revision) continue;
        }
        if (['unavailable', 'deadline-exceeded', 'firestore/unavailable', 'firestore/deadline-exceeded'].includes(error?.code)) {
          normalized.commitStatus = 'unknown';
          normalized.retryable = false;
        }
        throw normalized;
      }
    }
    throw new AppError('conflict', { retryable: true });
  }

  function watch(uid, next, error) {
    return f.onSnapshot(root(uid), { includeMetadataChanges: true }, doc => {
      if (!doc.metadata.hasPendingWrites && !doc.metadata.fromCache) next(doc.exists() ? doc.data().revision : 0);
    }, error);
  }
  return { read, transact, watch };
}
