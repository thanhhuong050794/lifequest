// Original anime-inspired menswear: hakama, layered haori, armour and ornamental cords.
// Faces, hairstyles and the cat's tail are supplied by CatAppearance separately.
export function renderCatJapaneseOutfit(item, skin) {
  const { id, color, pants, trim, style } = item;
  const samurai = style === 'samurai';
  const onmyoji = style === 'onmyoji';
  const ronin = style === 'ronin';
  const shogun = style === 'shogun';
  const kitsune = style === 'kitsune';
  const lining = onmyoji ? '#d7b7d9' : kitsune ? '#f6d9b0' : '#923c51';
  const ink = '#211d2c';
  const flower = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})" stroke-width=".65" stroke="${trim}" fill="${kitsune ? '#efb0bf' : trim}"><path d="M0 0C-10-6-6-13 0-7C6-13 10-6 0 0C10-6 15 1 7 4C9 12 1 14 0 5C-1 14-9 12-7 4C-15 1-10-6 0 0Z"/><circle cy="1" r="1.5" fill="${lining}"/></g>`;
  const rivets = (x, y, count) => Array.from({ length: count }, (_, i) => `<circle cx="${x + i * 5}" cy="${y}" r="1" fill="${trim}" stroke="none"/>`).join('');
  const waves = (x, y) => `<g transform="translate(${x} ${y})" stroke="${trim}" stroke-width=".9" fill="none" opacity=".75"><path d="M-10 3a10 10 0 0 1 20 0m-17 0a7 7 0 0 1 14 0m-11 0a4 4 0 0 1 8 0M0 11a10 10 0 0 1 20 0m-17 0a7 7 0 0 1 14 0"/></g>`;
  const tassel = (x, y, length = 20) => `<g stroke="${trim}" stroke-width="1.5" fill="none"><path d="M${x} ${y}v${length}"/><circle cx="${x}" cy="${y + length}" r="2.2" fill="${lining}"/><path d="M${x} ${y + length + 2}l-4 10m4-10v11m0-11 4 10"/></g>`;
  const plate = (x, y, width, height) => `<g><path d="M${x} ${y}h${width}l-2 ${height}h-${width - 4}Z" fill="${color}"/><path d="M${x + 2} ${y + height - 3}h${width - 4}" stroke="${trim}" stroke-width="1.4"/>${rivets(x + 4, y + 3, Math.floor((width - 5) / 5))}</g>`;
  const sleeve = `<path d="M44 201Q30 201 26 217L${onmyoji || kitsune ? '13 251 20 281 43 267 54 222' : '16 250 32 259 53 219'}Z" fill="${color}"/>
    <path d="M${onmyoji || kitsune ? '15 251 39 258 41 269 20 279' : '17 246 34 252 32 260 15 254'}Z" fill="${lining}"/>
    <path d="M17 252Q10 259 14 268Q17 273 25 268L31 256Z" fill="${skin}"/>
    ${samurai || shogun ? plate(20, 210, 25, 11) + plate(18, 221, 25, 10) + plate(15, 231, 25, 10) : ''}
    ${onmyoji ? `<path d="M29 220 36 225 29 230 22 225Z" fill="${trim}"/><path d="M29 217v27" stroke="${trim}" stroke-width="1"/>` : kitsune ? flower(31, 231, .75) + waves(22, 252) : `<path d="M25 219l15 6m-18 0 15 6m-18 0 15 6" stroke="${trim}" stroke-width="1.2"/>`}`;
  let ornament = '';
  if (samurai || shogun) ornament += `<path d="M51 204 63 198 76 210 89 198 101 204 98 239 76 250 54 239Z" fill="${shogun ? '#d2b46c' : '#536b7c'}"/>
    <path d="M76 212v30m-17-22 17 7 17-7m-34 10 17 7 17-7" fill="none" stroke="${trim}" stroke-width="1.8"/>
    ${plate(39, 195, 27, 12)}${plate(36, 204, 28, 12)}<g transform="translate(152 0) scale(-1 1)">${plate(39, 195, 27, 12)}${plate(36, 204, 28, 12)}</g>
    ${plate(45, 276, 24, 13)}${plate(43, 287, 24, 13)}${plate(41, 298, 24, 13)}<g transform="translate(152 0) scale(-1 1)">${plate(45, 276, 24, 13)}${plate(43, 287, 24, 13)}${plate(41, 298, 24, 13)}</g>
    <path d="M53 242Q39 253 59 258Q76 266 94 258Q114 253 99 242" stroke="${trim}" fill="none" stroke-width="3.2"/>
    ${tassel(48, 247, 25)}${tassel(104, 247, 25)}
    ${shogun ? `<path d="M76 208a9 9 0 1 0 .1 0" fill="${color}"/><path d="M76 209l4 5-4 5-4-5Z" fill="${trim}"/>` : `<path d="M76 211 80 218 88 219 82 225 84 233 76 229 68 233 70 225 64 219 72 218Z" fill="${trim}"/>`}`;
  if (onmyoji) ornament += `<path d="M56 191 76 217 96 191 102 201 76 230 50 201Z" fill="#f7eddf"/>
    <path d="M60 204 76 224 92 204M76 226v43" fill="none" stroke="${trim}" stroke-width="2"/>
    <path d="M52 212 62 215 52 269 43 266ZM100 212 90 215 100 269 109 266Z" fill="#ede5ca"/>
    <path d="M54 224l-3 4 6 1-3 5m-1 3-3 4 5 2m-1 3-6 5m49-25 4 3-6 1 3 5m1 3 3 4-5 2m1 3 6 5" stroke="#6f4469" stroke-width="1.3" fill="none"/>
    <path d="M76 233a8 8 0 1 0 .1 0" fill="#e7d6ac"/><path d="M76 233a4 4 0 0 1 0 8a4 4 0 0 0 0 8" fill="${color}"/>
    ${tassel(59, 264, 24)}${tassel(93, 264, 24)}${waves(49, 300)}${waves(94, 300)}`;
  if (ronin) ornament += `<path d="M48 193 66 189 91 200 108 193 106 211 88 218 65 207 49 214Z" fill="${lining}"/>
    <path d="M58 205Q35 210 24 234L34 246Q47 221 69 220Z" fill="${lining}"/>
    <path d="M60 207 91 232 85 243 52 220Z" fill="${trim}"/><path d="M51 235l18 9m14-8 15 10" stroke="${trim}" stroke-width="2"/>
    ${flower(55, 279, .6)}${flower(101, 290, .8)}${waves(44, 307)}${tassel(96, 265, 27)}`;
  if (kitsune) ornament += `<path d="M55 193 76 224 97 193 104 202 76 238 48 202Z" fill="#f1d6b4"/>
    ${flower(53, 225, .7)}${flower(99, 235, .65)}${flower(46, 289, .8)}${flower(105, 307, .9)}${flower(54, 309, .5)}
    <path d="M100 251 107 239 113 249 121 242 122 259Q116 276 105 267Z" fill="#fff1dc"/>
    <path d="M105 253l5 4m8-7-4 6m-5 7 4 1" stroke="#a64151" stroke-width="1.5" fill="none"/>
    ${tassel(104, 267, 20)}${waves(43, 270)}${waves(97, 285)}`;
  const sword = `<g transform="rotate(25 105 188)"><path d="M101 183h8v108l-4 8-4-8Z" fill="#343546"/><path d="M101 166h8v20h-8Z" fill="${lining}"/><path d="M98 186h14" stroke="${trim}" stroke-width="4"/><path d="M102 169l6 3-6 4 6 3-6 4" stroke="${trim}" stroke-width="1" fill="none"/></g>`;
  return `<g data-cat-outfit="${id}" data-japanese-costume="${style}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    ${!onmyoji && !kitsune ? sword : ''}
    <path d="M48 245H104L108 324 83 339 76 295 69 339 44 324Z" fill="${pants}"/>
    <path d="M54 274 51 319m12-44-3 48m28-48 4 48m7-49 3 45M76 276v18" fill="none" stroke="${trim}" stroke-width="1" opacity=".5"/>
    <path d="M49 325h20v22q-7 8-28 4v-8l8-3ZM83 325h20v15l8 3v8q-21 4-28-4Z" fill="#292837"/>
    <path d="M46 341h20m20 0h20m-58-6h18m20 0h18" stroke="${trim}" stroke-width="1.3"/>
    <path d="M65 176H87L91 198H61Z" fill="${skin}"/>
    ${sleeve}<g transform="translate(152 0) scale(-1 1)">${sleeve}</g>
    <path d="M56 193 65 187Q76 199 87 187L98 193 106 222 102 277H50L46 222Z" fill="${color}"/>
    ${!samurai && !shogun ? `<path d="M49 222 70 230 73 270 63 321 35 306 42 271ZM103 222 82 230 79 270 89 321 117 306 110 271Z" fill="${color}"/><path d="M42 304 62 314M90 314 110 304" stroke="${trim}" stroke-width="2"/>` : ''}
    ${ornament}
    <path d="M48 257Q76 264 104 257V271Q76 279 48 271Z" fill="${lining}"/>
    <path d="M49 262Q76 269 103 262m-54 5q27 7 54 0" stroke="${trim}" stroke-width="1.2" fill="none"/>
    <path d="M74 264Q59 253 57 266Q62 276 74 269Q91 254 94 266Q89 277 78 269Z" fill="${trim}"/>
    <circle cx="76" cy="267" r="3.5" fill="${lining}"/>
    ${tassel(72, 270, 18)}${tassel(81, 270, 25)}
  </g>`;
}
