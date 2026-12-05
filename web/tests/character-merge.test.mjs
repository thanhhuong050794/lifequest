import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAppearance, planAppearanceSave } from '../character/appearanceSave.js';
import { renderPresetPortrait } from '../character/PresetPortrait.js';
import { snapshotDocuments } from '../js/data/saveRepository.js';

test('preview keeps saved state intact and renders all five characters', () => {
  const saved = normalizeAppearance({ preset: 'scientist' });
  const draft = structuredClone(saved); draft.preset = 'cat'; draft.catAppearance.hair = 'original';
  for (const id of ['scientist', 'candyMaid', 'broomMaid', 'witch', 'cat']) assert.ok(renderPresetPortrait(id, 110));
  assert.equal(saved.preset, 'scientist');
});

test('appearance uses existing account settings document and survives hydration', () => {
  const base = { uid: 'account-A', player: { gold: 42 }, character: { name: 'EMs' }, settings: { language: 'vi' }, inventory: { equipment: {} }, quests: [], occurrences: [], completions: [], skills: [], unlockedAchievements: [], equippedActiveIds: [] };
  base.inventory.entries = [];
  const saved = planAppearanceSave(base, { preset: 'cat', characterBackground: 'blue' });
  const documents = snapshotDocuments(saved);
  const hydrated = normalizeAppearance(JSON.parse(JSON.stringify(documents.get('settings/preferences').characterAppearance)));
  assert.equal(hydrated.preset, 'cat'); assert.equal(hydrated.characterBackground, 'blue');
  assert.equal(saved.player, base.player); assert.equal(saved.character, base.character);
  assert.equal(base.settings.characterAppearance, undefined);
  assert.equal(normalizeAppearance({}).preset, 'scientist');
  assert.throws(() => planAppearanceSave(base, { preset: 'unknown' }), /invalid_appearance/);
});
