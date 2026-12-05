export const characterBackgrounds = [
  { id: 'lightGray', color: '#e5e5e5', vi: 'Xám nhạt', en: 'Light gray' },
  { id: 'gray', color: '#b0b0b0', vi: 'Xám', en: 'Gray' },
  { id: 'charcoal', color: '#494949', vi: 'Xám đậm', en: 'Charcoal' },
  { id: 'lavenderMist', color: '#f1dffc', vi: 'Tím phấn', en: 'Lavender mist' },
  { id: 'lilac', color: '#dcb3f4', vi: 'Tím nhạt', en: 'Lilac' },
  { id: 'purple', color: '#9468c6', vi: 'Tím', en: 'Purple' },
  { id: 'iceBlue', color: '#b4e8f9', vi: 'Xanh băng', en: 'Ice blue' },
  { id: 'skyBlue', color: '#81d5f3', vi: 'Xanh trời', en: 'Sky blue' },
  { id: 'blue', color: '#2863a5', vi: 'Xanh dương', en: 'Blue' },
  { id: 'mint', color: '#c3fbe7', vi: 'Xanh bạc hà', en: 'Mint' },
  { id: 'turquoise', color: '#4ce2b3', vi: 'Xanh ngọc', en: 'Turquoise' },
  { id: 'teal', color: '#44b18c', vi: 'Xanh lục lam', en: 'Teal' },
  { id: 'paleGreen', color: '#d9ffb6', vi: 'Xanh lá nhạt', en: 'Pale green' },
  { id: 'lime', color: '#b8ef82', vi: 'Xanh chanh', en: 'Lime' },
  { id: 'green', color: '#80b34b', vi: 'Xanh lá', en: 'Green' },
  { id: 'yellow', color: '#fff3a5', vi: 'Vàng nhạt', en: 'Light yellow' },
  { id: 'apricot', color: '#ffce85', vi: 'Cam mơ', en: 'Apricot' },
  { id: 'orange', color: '#e6a052', vi: 'Cam', en: 'Orange' },
  { id: 'blush', color: '#fce0e1', vi: 'Hồng phấn', en: 'Blush' },
  { id: 'pink', color: '#ffb0b2', vi: 'Hồng', en: 'Pink' },
];

export function normalizeCharacterBackground(id) {
  return characterBackgrounds.some(item => item.id === id) ? id : 'original';
}
export function characterBackgroundColor(id) {
  return characterBackgrounds.find(item => item.id === normalizeCharacterBackground(id))?.color ?? '#14130f';
}

export function renderCharacterBackgroundChoices({ selectedBackground, saving, language = 'vi' }) {
  const selected = normalizeCharacterBackground(selectedBackground);
  const en = language === 'en';
  return `<section class="character-background-options" aria-labelledby="character-background-title"><h3 id="character-background-title">${en ? 'Background color' : 'Màu nền'}</h3>
    <p class="muted">${en ? 'Choose a background for your character preview.' : 'Chọn màu nền phía sau nhân vật để xem thử.'}</p>
    <button type="button" class="doctor-no-glasses" data-background="original" aria-pressed="${selected === 'original'}" ${saving ? 'disabled' : ''}>${en ? 'Original background' : 'Nền nguyên bản'}</button>
    <div class="character-background-grid doctor-skin-grid">${characterBackgrounds.map(item => `<button type="button" class="character-background-choice doctor-skin-choice" data-background="${item.id}" aria-label="${item[en ? 'en' : 'vi']}" title="${item[en ? 'en' : 'vi']}" aria-pressed="${selected === item.id}" ${saving ? 'disabled' : ''}><span class="doctor-skin-swatch" style="background:${item.color}">${selected === item.id ? '<span aria-hidden="true">✓</span>' : ''}</span></button>`).join('')}</div></section>`;
}
