import {buildNewCharacter} from '../js/domain/services/characterService.js';
import {createQuest} from '../js/domain/services/questService.js';

export const timestamp = '2026-11-18T03:00:00.000Z';
export const today = () => new Date(2026, 10, 18, 10);
export function profile(classId = 'warrior') {
  return buildNewCharacter({playerId: 'p', characterId: 'c', name: 'Hà My', classId, avatarId: 'crest', createdAt: timestamp});
}
export function quest(overrides = {}) {
  return {...createQuest({id: 'q', title: 'Read', description: '', category: 'home', difficulty: 'normal', createdAt: timestamp}), ...overrides};
}
export function inventory() {
  return {playerId: 'p', entries: [], equipment: {playerId: 'p', weaponItemId: null, armorItemId: null, accessoryItemId: null}};
}
export function completion(overrides = {}) {
  return {id: 'done', questId: 'q', playerId: 'p', occurrenceId: null, baseExperience: 60, bonusExperience: 0,
    bonusLines: [], experienceAwarded: 60, goldAwarded: 25, completedAt: timestamp,
    recordedQuestType: 'side', recordedCategory: 'home', recordedPeriodKey: null, ...overrides};
}
export function settlement(overrides = {}) {
  return {...profile(), completions: [completion()], skills: [], ownedItemIds: [], equippedSlots: 0,
    scope: 'quest', now: today(), unlockedAt: timestamp, existingUnlocks: [], ...overrides};
}
export function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freezeDeep);
  }
  return value;
}
