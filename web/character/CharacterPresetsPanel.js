import { renderElementBadge } from './ElementBadge.js';

export function renderCharacterPresetChoices({ presets, selected, saving, portrait, language = 'vi' }) {
  return `<div class="presets">${presets.map((item) => `<button class="preset" data-preset="${item.id}" aria-pressed="${selected === item.id}" ${saving ? 'disabled' : ''}><span class="preset-portrait-wrap">${portrait(item.id, 110)}${renderElementBadge(item.id, language, true)}</span><span>${item.name}</span></button>`).join('')}</div>`;
}
