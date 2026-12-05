// Character presets shared by previews and saved appearances.
export const characterPresets = [
  { id: 'scientist', name: 'Bác sĩ', left: 100, width: 312, element: 'metal' },
  { id: 'candyMaid', name: 'Hầu gái', left: 421, width: 360, element: 'earth' },
  { id: 'broomMaid', name: 'Lọ Lem', left: 805, width: 310, element: 'wood' },
  { id: 'witch', name: 'Phù thủy tím', left: 1120, width: 440, element: 'fire' },
  { id: 'cat', name: 'Mèo đen', left: 1562, width: 340, element: 'water' },
];
export function findCharacterPreset(id) {
  return characterPresets.find(preset => preset.id === id) ?? null;
}
