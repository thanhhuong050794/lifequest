import { findCharacterPreset } from './characterPresets.js';

const elementLabels = {
  metal: ['Kim', 'Metal'],
  earth: ['Thổ', 'Earth'],
  wood: ['Mộc', 'Wood'],
  fire: ['Hỏa', 'Fire'],
  water: ['Thủy', 'Water'],
};

export function elementBadgeSource(characterId) {
  const element = findCharacterPreset(characterId)?.element;
  if (!elementLabels[element]) return '';
  return new URL(`../assets/wardrobe/elements/${element}.png`, import.meta.url).href;
}

export function renderElementBadge(characterId, language = 'vi', compact = false) {
  const preset = findCharacterPreset(characterId);
  const source = elementBadgeSource(characterId);
  if (!source) return '';
  const elementName = elementLabels[preset.element][language === 'en' ? 1 : 0];
  return `<span class="character-element-badge${compact ? ' character-element-badge--compact' : ''}" role="img" aria-label="${preset.name} - ${elementName}">
    <img src="${source}" alt="" aria-hidden="true" loading="lazy">
  </span>`;
}
