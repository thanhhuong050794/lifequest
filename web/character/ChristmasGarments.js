const fits = {
  scientist: [255, 326, 2.05, 2.27],
  broomMaid: [78, 175, .94, 1.04],
  candyMaid: [89, 171, 1.02, 1.07],
  witch: [110, 174, 1.11, 1.06],
  cat: [77, 182, 1, 1],
};

const designs = {
  holly: {
    colors: ['#ff4163', '#88082b', '#fff1d9', '#ffcf62'],
    cape: 'M-25 9Q-56 25-52 125L0 146 52 125Q56 25 25 9Z',
    motif: '<path d="M0 2Q-5-12-13-8l3 5-3 1L0 5Q5-12 13-8l-3 5 3 1L0 5Z" fill="#43d083"/><path d="M-4 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm8 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" fill="#ff5164"/>',
  },
  pine: {
    colors: ['#26c981', '#07533d', '#aaffb9', '#ffda65'],
    cape: 'M-24 7-43 39-35 39-56 78-45 77-56 126 0 155 56 126 45 77 56 78 35 39 43 39 24 7Z',
    motif: '<path d="M0-12 7-3H4l7 8H6l7 6H-13l7-6h-5l7-8h-3Z" fill="#69f2af"/><path d="M-7 5 7 1" stroke="#ffcf62" stroke-width="2"/><circle cx="6" cy="6" r="2" fill="#ff5164"/>',
  },
  frost: {
    colors: ['#66dfff', '#2c459d', '#f1fbff', '#b7faff'],
    cape: 'M-24 6-46 25-47 63-56 108-41 140-24 130 0 154 24 130 41 140 56 108 47 63 46 25 24 6Z',
    motif: '<path d="M0-12V12M-10-6 10 6M-10 6 10-6m-13-3 3 4 3-4m-3 18-3-4m3 4 3-4" fill="none" stroke="#f4feff" stroke-width="2.8"/>',
  },
  candy: {
    colors: ['#ff6ca0', '#95134f', '#ffe8f5', '#76ffe4'],
    cape: 'M-23 9Q-43 4-49 29L-43 72Q-62 101-46 137q21 9 46 9t46-9q16-36-3-65l6-43Q43 4 23 9Z',
    motif: '<path d="M4 11V-5q0-7-6-7-5 0-6 6" fill="none" stroke="#fff7ec" stroke-width="5"/><path d="M4 11V-5q0-7-6-7-5 0-6 6" fill="none" stroke="#ed2862" stroke-width="3" stroke-dasharray="3 3"/>',
  },
  star: {
    colors: ['#985cf5', '#35136a', '#ffe295', '#ffcf54'],
    cape: 'M-25 8Q-50 20-42 60L-59 136-29 130-15 151 0 142 15 151 29 130 59 136 42 60Q50 20 25 8Z',
    motif: '<path d="m0-12 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#ffce52"/><path d="M0-9 1 0-8 7 0 4 6 8 3 1 9-2 2-2Z" fill="#fff4ba"/>',
  },
};

let artworkSequence = 0;

export function renderChristmasGarment(theme, skin, thumbnail = false) {
  const [x, y, sx, sy] = thumbnail ? [0, 0, 1, 1] : fits[theme.preset];
  const { colors: [light, dark, fur, gold], cape, motif } = designs[theme.id];
  const gradient = `noel-cloth-${++artworkSequence}`;
  const emblem = (cx, cy, scale = 1) => `<g transform="translate(${cx} ${cy}) scale(${scale})" stroke="none">${motif}</g>`;

  return `<g data-christmas-garment="${theme.id}" transform="translate(${x} ${y}) scale(${sx} ${sy})"
    stroke="#25192d" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
    <defs><linearGradient id="${gradient}" x2=".85" y2="1">
      <stop stop-color="${light}"/><stop offset=".52" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/>
    </linearGradient></defs>
    ${thumbnail ? '' : `<path d="M-12-4H12L14 20H-14Z" fill="${skin}"/>`}
    <path d="${cape}" fill="url(#${gradient})" stroke-width="4"/>
    <path d="${cape}" fill="none" stroke="${gold}" stroke-width="1.7" stroke-dasharray="2 3"/>
    <path d="M-23 99H23L29 160 9 164 0 132-9 164-29 160Z" fill="${dark}"/>
    <path d="M-28 156h18l1 11q8 9 0 12h-24q-7-2-4-8Zm38 0h18l9 15q3 6-4 8H9q-8-3 0-12Z" fill="${dark}"/>
    <path d="M-29 156h20m18 0h20" stroke="${fur}" stroke-width="6"/>
    <path d="M-30 173h18m24 0h18" stroke="${gold}" stroke-width="2.4"/>
    ${thumbnail ? '' : `<path d="M-48 71q-9 16 1 19 8 3 11-14Zm96 0q9 16-1 19-8 3-11-14Z" fill="${skin}"/>`}
    <path d="M-14 5-30 12-41 27-52 74-37 80-27 47-22 69-40 122Q0 143 40 122L22 69 27 47 37 80 52 74 41 27 30 12 14 5Z" fill="url(#${gradient})"/>
    <path d="M-24 15 0 36 24 15 20 32 0 46-20 32Z" fill="${fur}"/>
    <path d="M-36 26q9-8 15-5m57 5q-9-8-15-5M-39 47l-6 17m84-17 6 17"
      fill="none" stroke="${gold}" stroke-width="1.8"/>
    <path d="M-48 68l13 5m70 0 13-5M-37 116Q0 133 37 116" fill="none" stroke="${fur}" stroke-width="6"/>
    <path d="M-20 68q20 5 40 0l4 8q-24 7-48 0Z" fill="${dark}" stroke="${gold}" stroke-width="2"/>
    <rect x="-7" y="66" width="14" height="13" rx="2" fill="${gold}"/>
    <path d="m0 68 4 4-4 5-4-5Z" fill="${light}" stroke="none"/>
    <path d="M-27 92-32 108M27 92l5 16M0 82v40" stroke="${gold}" fill="none" stroke-dasharray="2 3"/>
    <path d="M-20 31Q-30 17-34 28q0 13 15 8m39-5Q30 17 34 28q0 13-15 8" fill="${light}" stroke="${gold}" stroke-width="1.6"/>
    <circle cy="35" r="10" fill="${dark}" stroke="${gold}" stroke-width="2"/>
    ${emblem(0, 35, .59)}${emblem(-19, 105, .58)}${emblem(19, 105, .58)}
    ${emblem(-45, 105, .36)}${emblem(45, 105, .36)}
    <path d="M-33 110q10-17 21-12m45 12q-10-17-21-12M-27 85l3 4-3 4-3-4Zm54 0 3 4-3 4-3-4Z"
      fill="none" stroke="${gold}" stroke-width="1.4"/>
    <path d="M0 49v12m-33 36 3-3m60 0 3 3" stroke="${gold}" stroke-width="3" stroke-dasharray="1 4"/>
    <circle cx="-42" cy="122" r="3.5" fill="${gold}"/><circle cx="42" cy="122" r="3.5" fill="${gold}"/>
  </g>`;
}

export function renderChristmasGarmentCard(theme) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="138" viewBox="-64 -5 128 190" aria-hidden="true">${renderChristmasGarment(theme, '', true)}</svg>`;
}
