export const christmasCharacters = [
  { id: 'scientist', vi: 'Bác sĩ', en: 'Doctor', accent: '#ffe8a5', mark: '✦' },
  { id: 'broomMaid', vi: 'Lọ Lem', en: 'Cinderella', accent: '#b9f0bb', mark: '❧' },
  { id: 'candyMaid', vi: 'Hầu gái', en: 'Maid', accent: '#ffe0bb', mark: '❀' },
  { id: 'witch', vi: 'Phù thủy tím', en: 'Purple Witch', accent: '#e2bdff', mark: '☾' },
  { id: 'cat', vi: 'Mèo đen', en: 'Black Cat', accent: '#b3eaff', mark: '✶' },
];

const themes = [
  { id: 'holly', vi: 'Nhung đỏ Noel', en: 'Holly Velvet', frameVi: 'Vòng nguyệt quế', frameEn: 'Holly Wreath',
    border: '#246341', jewel: '#ff5263' },
  { id: 'pine', vi: 'Rừng thông đêm', en: 'Evergreen Night', frameVi: 'Thông phủ sương', frameEn: 'Frosted Pine',
    border: '#307a66', jewel: '#d5ffc9' },
  { id: 'frost', vi: 'Pha lê tuyết', en: 'Snow Crystal', frameVi: 'Vương miện băng', frameEn: 'Ice Crown',
    border: '#5698c7', jewel: '#b6f1ff' },
  { id: 'candy', vi: 'Kẹo gậy mùa đông', en: 'Winter Candy Cane', frameVi: 'Kẹo gậy sọc đỏ', frameEn: 'Candy Cane',
    border: '#b9304f', jewel: '#ffd3e4' },
  { id: 'star', vi: 'Dạ tiệc sao vàng', en: 'Golden Star Gala', frameVi: 'Đêm sao Giáng sinh', frameEn: 'Christmas Star Night',
    border: '#43477d', jewel: '#ffe587' },
];

export function christmasItems(preset) {
  const character = christmasCharacters.find(entry => entry.id === preset);
  if (!character) return [];
  return themes.map(theme => ({
    ...theme, preset, accent: character.accent, mark: character.mark,
    outfitId: `noel-outfit-${theme.id}`,
    frameId: `${preset}-noel-frame-${theme.id}`,
  }));
}

export function findChristmasOutfit(preset, id) {
  return id ? christmasItems(preset).find(item => id === item.outfitId || id === `${preset}-${item.outfitId}`) : undefined;
}

export function findChristmasFrame(preset, id) {
  return id ? christmasItems(preset).find(item => item.frameId === id) : undefined;
}

const motifs = {
  holly: '<path d="M0 4Q-3-8-12-8q0 8 12 12Q3-8 12-8q0 8-12 12Z"/><circle cy="4" r="2.8" fill="#e83d53"/>',
  pine: '<path d="M0-10 7-2H4l6 7H2v4h-4V5h-8l6-7h-3Z"/>',
  frost: '<path d="M-9 0H9M0-9V9m-6-6L6 6M-6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  candy: '<path d="M3 8V-4q0-7-6-6-4 1-4 5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M3 7V-4q0-7-6-6-4 1-4 5" fill="none" stroke="#d64c64" stroke-width="2" stroke-dasharray="2 3"/>',
  star: '<path d="m0-10 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/>',
};

export function renderChristmasFrame(theme) {
  const { border, jewel, accent } = theme;
  const points = [[19, 19], [101, 19], [19, 101], [101, 101]];
  const radius = { holly: 15, pine: 8, frost: 4, candy: 23, star: 11 }[theme.id];
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <rect x="13" y="13" width="94" height="94" rx="${radius}" fill="none" stroke="${border}" stroke-width="12"/>
    <rect x="11" y="11" width="98" height="98" rx="${radius + 2}" fill="none" stroke="${accent}" stroke-width="2.4" />
    ${theme.id === 'candy' ? `<rect x="14" y="14" width="92" height="92" rx="${radius}" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="7 5"/>` : ''}
    <rect x="19" y="19" width="82" height="82" rx="8" fill="none" stroke="${jewel}" stroke-width="2" />
    <path d="M23 13H97M23 107H97M13 23V97M107 23V97" stroke="${jewel}" stroke-width="2.5" stroke-dasharray="1 4" stroke-linecap="round"/>
    ${points.map(([x, y]) => `<g transform="translate(${x} ${y})" fill="${accent}" color="${accent}">
      <circle r="12" fill="${border}" stroke="${accent}" stroke-width="1.5"/>${motifs[theme.id]}
      <path d="M-15 0Q-11-8-6-6M15 0Q11 8 6 6" fill="none" stroke="${jewel}" stroke-width="1.2"/>
    </g>`).join('')}
    <g transform="translate(60 12)" fill="${jewel}" color="${accent}">
      <path d="M-18 4Q-13-3-7 1L0-10 7 1Q13-3 18 4L0 11Z" fill="${border}" stroke="${accent}" stroke-width="1.8"/>
      <g transform="scale(.75)">${motifs[theme.id]}</g>
    </g>
    <path d="m60 99 13 9-13 10-13-10Z" fill="${border}" stroke="${accent}" stroke-width="2"/>
    <text x="60" y="113" fill="${jewel}" font-size="13" text-anchor="middle">${theme.mark}</text>
  </svg>`;
}
