// Program defaults belong to the character, never to the last saved appearance
// or to whichever optional hairstyle/accessory is currently selected.
export const programDefaultColors = Object.freeze({
  cat: Object.freeze({ hairColor: '#37332f', glassesColor: '#e4b459', hatColor: '#414454' }),
  scientist: Object.freeze({ hairColor: '#c4ed96', glassesColor: '#314b63', hatColor: '#58bfdf' }),
  broomMaid: Object.freeze({ hairColor: '#eb8494', glassesColor: '#e4b459', hatColor: '#f4eced' }),
  candyMaid: Object.freeze({ hairColor: '#f8a5bb', glassesColor: '#e4b459', hatColor: '#f45b80' }),
  witch: Object.freeze({ hairColor: '#f2aa51', glassesColor: '#e4b459', hatColor: '#563c70' }),
});

export function getProgramDefaultColor(preset, key) {
  return Object.hasOwn(programDefaultColors[preset] ?? {}, key) ? programDefaultColors[preset][key] : null;
}

export function resetCharacterColor(preset, appearance, key) {
  const color = getProgramDefaultColor(preset, key);
  if (!color) return { ...appearance };
  const category = key.replace(/Color$/, '');
  return { ...appearance, [key]: appearance?.[category] === 'original' ? null : color };
}

export function renderDefaultColorButton(key, en, saving) {
  return `<button type="button" class="quiet appearance-default-color" data-default-color="${key}" ${saving ? 'disabled' : ''}>${en ? 'Default color' : 'Màu mặc định'}</button>`;
}
