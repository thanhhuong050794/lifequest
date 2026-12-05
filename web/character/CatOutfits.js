import { renderCatJapaneseOutfit } from './CatJapaneseOutfits.js';
const outfit = (id, vi, en, color, pants, trim, style) => ({ id, vi, en, color, pants, trim, style });
export const catOutfitGroups = [
  { vi: 'Cơ bản', en: 'Everyday', outfits: [
    outfit('street-tee', 'Áo thun · Quần cargo', 'T-shirt & cargo pants', '#d6c9ae', '#4b5549', '#4b6054', 'tee'),
    outfit('night-hoodie', 'Hoodie · Quần jogger', 'Hoodie & joggers', '#4b5069', '#303646', '#a5b5c8', 'hoodie'),
    outfit('varsity', 'Áo bóng chày · Jeans', 'Varsity jacket & jeans', '#586f82', '#3d506b', '#e8d8ba', 'varsity'),
    outfit('knit', 'Áo len · Quần kaki', 'Sweater & chinos', '#7d7455', '#b2a084', '#d4c6a8', 'knit'),
    outfit('summer-shirt', 'Sơ mi · Quần short', 'Shirt & shorts', '#62928e', '#586171', '#cde0cb', 'shirt'),
  ] },
  { vi: 'Nổi bật', en: 'Standout', outfits: [
    outfit('academy', 'Nam sinh Học Viện Đêm', 'Night Academy schoolboy', '#35435f', '#30394f', '#bd9d5d', 'blazer'),
    outfit('detective', 'Thám tử Phố Sương', 'Mist Street detective', '#927355', '#4e463f', '#d9bd85', 'coat'),
    outfit('shinobi', 'Ninja Bóng Mèo', 'Cat Shadow ninja', '#353341', '#272b38', '#9b5f65', 'ninja'),
    outfit('ranger', 'Trinh sát Rừng Đêm', 'Nightwood ranger', '#486658', '#444f40', '#b5a96c', 'ranger'),
    outfit('clocksmith', 'Thợ máy Bánh Răng', 'Clockwork mechanic', '#785340', '#474650', '#d3ac65', 'vest'),
  ] },
  { vi: 'Bản giới hạn', en: 'Limited edition', outfits: [
    outfit('cat-knight', 'Samurai Hắc Nguyệt', 'Black Moon Samurai', '#293a50', '#252c3d', '#e2bd73', 'samurai'),
    outfit('moon-rogue', 'Âm Dương Sư Nguyệt Ấn', 'Moon Seal Onmyoji', '#f0e9d7', '#4b436c', '#b393cf', 'onmyoji'),
    outfit('star-mage', 'Ronin Huyết Anh', 'Crimson Sakura Ronin', '#6f3b4b', '#303448', '#d6b68c', 'ronin'),
    outfit('sky-captain', 'Shogun Thiên Long', 'Celestial Dragon Shogun', '#344c6c', '#282e44', '#edca7c', 'shogun'),
    outfit('festival', 'Kitsune Dạ Hội Hoa Anh Đào', 'Sakura Night Kitsune', '#2878b8', '#4d3e59', '#f2cca2', 'kitsune'),
  ] },
];

export function renderCatOutfit(item, skin) {
  const { color, pants, trim, style, id } = item;
  if (style === 'ninja') return renderNinjaCatOutfit(item, skin);
  if (['samurai', 'onmyoji', 'ronin', 'shogun', 'kitsune'].includes(style)) return renderCatJapaneseOutfit(item, skin);
  const short = style === 'shirt';
  const longCoat = ['coat', 'ranger', 'rogue', 'mage', 'captain', 'haori'].includes(style);
  const boot = ['armor', 'rogue', 'mage', 'captain', 'ranger', 'ninja'].includes(style);
  const arm = `<path d="M44 204Q33 205 26 222L15 260 30 266 49 224Z" fill="${skin}"/>
    <path d="M15 257Q9 263 12 273Q16 281 26 274L32 263Z" fill="${skin}"/>
    <path d="M45 198Q33 199 27 212L${['tee', 'shirt', 'vest'].includes(style) ? '22 230 39 235 51 216' : '14 256 32 263 51 218'}Z" fill="${color}"/>
    ${['varsity', 'captain', 'armor'].includes(style) ? `<path d="M17 249 33 255M19 244 35 250" fill="none" stroke="${trim}" stroke-width="3"/>` : ''}`;
  let detail = '';
  if (style === 'tee') detail = `<path d="M63 220 70 210 76 216 82 210 89 220 86 234H66Z" fill="${trim}"/><path d="M47 283h12v13H47Zm46 0h12v13H93Z" fill="${trim}"/>`;
  if (style === 'hoodie') detail = `<path d="M56 194Q54 177 76 177Q98 177 96 194L86 207H66Z" fill="${pants}"/><path d="M58 248h36l-4 15H62ZM69 200v23m14-23v23" fill="none" stroke="${trim}" stroke-width="2.5"/>`;
  if (style === 'varsity') detail = `<path d="M76 200v74M54 253l10-4m24 0 10 4" fill="none" stroke="${trim}"/><path d="M86 219h12v4h-8v4h7v4h-7v8h-4Z" fill="${trim}" stroke="none"/>`;
  if (style === 'knit') detail = `<path d="M53 225h46m-48 12h50m-51 12h52M61 197q15 16 30 0" fill="none" stroke="${trim}" stroke-width="3"/>`;
  if (['shirt', 'blazer', 'vest', 'captain'].includes(style)) detail = `<path d="M57 194 76 210 95 194 90 219 76 210 62 219Z" fill="${trim}"/><path d="M76 211v62" fill="none"/><path d="M72 211h8l-1 7 4 25-7 8-7-8 4-25Z" fill="${pants}"/>`;
  if (style === 'blazer') detail += `<path d="M56 201 65 220 57 230 73 247M96 201 87 220 95 230 79 247" fill="none" stroke="${trim}" stroke-width="2"/><path d="M88 233h10v9H88Z" fill="${trim}"/>`;
  if (style === 'vest') detail += `<path d="M52 202 67 214v43l-12 13H47ZM100 202 85 214v43l12 13h8Z" fill="${pants}"/><circle cx="92" cy="251" r="7" fill="${trim}"/><path d="M92 246v5l3 2" fill="none" stroke-width="1.5"/>`;
  if (style === 'coat') detail = `<path d="M57 194 70 216 62 225 74 253M95 194 82 216 90 225 78 253M76 211v91M51 266h14m22 0h14" fill="none" stroke="${trim}" stroke-width="3"/><circle cx="70" cy="244" r="2" fill="${trim}"/><circle cx="82" cy="257" r="2" fill="${trim}"/>`;
  if (style === 'ninja') detail = `<path d="M54 196 94 240 87 250 49 209Z" fill="${trim}"/><path d="M45 256h62v10H45Z" fill="${trim}"/><path d="M92 261 114 284 102 290 88 268Z" fill="${trim}"/>`;
  if (['ranger', 'rogue', 'mage'].includes(style)) detail = `<path d="M49 200Q47 178 76 174Q105 178 103 200L87 213H65Z" fill="${pants}"/><path d="M76 208v91M49 261h54" fill="none" stroke="${trim}" stroke-width="3"/><path d="M80 226 83 233 91 234 85 240 87 248 80 244 73 248 75 240 69 234 77 233Z" fill="${trim}" stroke-width="1.5"/>`;
  if (style === 'armor') detail = `<path d="M49 202 62 196 76 205 90 196 103 202 99 243 76 255 53 243Z" fill="${trim}"/><path d="M76 208v40m-17-25 17 7 17-7" fill="none" stroke="${color}" stroke-width="3"/><path d="M38 202 52 193 59 209 43 219ZM114 202 100 193 93 209 109 219Z" fill="${trim}"/>`;
  if (style === 'captain') detail += `<path d="M43 200h18v6H43Zm48 0h18v6H91Z" fill="${trim}"/><path d="M52 247h15m18 0h15M48 262h56" fill="none" stroke="${trim}" stroke-width="3"/>`;
  if (style === 'haori') detail = `<path d="M56 194 77 234 65 255 47 218ZM96 194 75 234 87 255 105 218Z" fill="${trim}"/><path d="M44 255h64v13H44Z" fill="${pants}"/><path d="M60 274 55 283 63 291m29-17 5 9-8 8" fill="none" stroke="${trim}" stroke-width="2"/>`;
  return `<g data-cat-outfit="${id}" stroke="#211e27" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M49 265H103L101 ${short ? '304' : '341'}H83L76 292 69 ${short ? '304' : '341'}H51Z" fill="${pants}"/>
    ${short ? `<path d="M53 304h14v38H54Zm32 0h14l-1 38H84Z" fill="${skin}"/>` : ''}
    <path d="M50 ${boot ? '325' : '337'}h20v16q-5 7-27 3v-7l7-4ZM82 ${boot ? '325' : '337'}h20v8l7 4v7q-22 4-27-3Z" fill="#302c36"/>
    <path d="M49 346h17m20 0h17" fill="none" stroke="${trim}" stroke-width="2"/>
    ${arm}<g transform="translate(152 0) scale(-1 1)">${arm}</g>
    <path d="M65 176H87L91 197H61Z" fill="${skin}"/>
    <path d="M58 194 65 189Q76 202 87 189L96 195 106 218 104 273H48L46 218Z" fill="${color}"/>
    ${longCoat ? `<path d="M48 231 70 234 74 266 64 313 40 299ZM104 231 82 234 78 266 88 313 112 299Z" fill="${color}"/>` : ''}
    ${detail}
    ${!['tee','knit','hoodie','ninja','haori'].includes(style) ? `<path d="M49 269h54v7H49Z" fill="${pants}"/><rect x="71" y="268" width="10" height="9" rx="1" fill="${trim}"/>` : ''}
  </g>`;
}


function renderNinjaCatOutfit(item, skin) {
  const arm = `<path d="M44 200Q33 200 28 214L15 255 30 263 49 220Z" fill="#292d3c"/>
    <path d="M23 231 38 237 31 259 15 253Z" fill="#4f5362"/>
    <path d="M22 235l14 5m-16 0 14 5m-16 0 14 5" stroke="#b1aab0" stroke-width="1.5" fill="none"/>
    <path d="M17 252Q10 261 14 270Q19 276 27 268L32 259Z" fill="#252936"/>
    <path d="M15 267q5 5 10 0" fill="none" stroke="${skin}" stroke-width="3"/>`;
  return `<g data-cat-outfit="${item.id}" data-cat-ninja="shinobi" stroke="#1d1b27" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
    <g transform="rotate(25 104 195)"><path d="M100 174h8v103l-4 10-4-10Z" fill="#303549"/><path d="M100 161h8v25h-8Z" fill="#8e4d59"/><path d="M97 186h14" stroke="#c5b195" stroke-width="4"/><path d="M101 164l6 4-6 4 6 4-6 4" fill="none" stroke="#ccb7a3" stroke-width="1"/></g>
    <path d="M51 263H101L104 321 95 344H82L76 299 70 344H56L48 321Z" fill="#292c3a"/>
    <path d="M53 307 71 312 69 338H52ZM81 312 99 307 101 338H83Z" fill="#515566"/>
    <path d="M54 314l15 5m-15 1 15 5m-15 1 15 5m15-12 14-5m-14 11 15-5m-15 11 15-5" stroke="#aaa4ab" stroke-width="1.3" fill="none"/>
    <path d="M52 335h18v13q-8 8-27 4v-8l9-3ZM82 335h18v6l9 3v8q-19 4-27-4Z" fill="#212431"/>
    ${arm}<g transform="translate(152 0) scale(-1 1)">${arm}</g>
    <path d="M65 176H87L91 198H61Z" fill="${skin}"/>
    <path d="M56 194 65 188 87 188 97 195 104 222 102 271H50L48 222Z" fill="#303645"/>
    <path d="M56 193 84 222 77 237 48 208ZM96 193 76 221 69 235 104 208Z" fill="#232937"/>
    <path d="M55 196 78 222 98 197M76 225v32" fill="none" stroke="#667080" stroke-width="1.6"/>
    <path d="M61 178Q76 184 91 178L94 197Q77 209 58 197Z" fill="#47445b"/>
    <path d="M60 186q16 7 32 0m-31 6q16 7 30 0" fill="none" stroke="#77748b" stroke-width="1.4"/>
    <path d="M60 195Q40 208 35 236L23 232Q25 204 59 187Z" fill="#6d414f"/>
    <path d="M47 257H105V270H47Z" fill="#984d5c"/><path d="M47 262h58" stroke="#c88182" stroke-width="1.1"/>
    <path d="M93 264 119 285 108 294 88 270Z" fill="#984d5c"/><path d="M88 269 100 299 87 301 81 269Z" fill="#6d414f"/>
    <rect x="47" y="276" width="13" height="19" rx="3" fill="#4d4c5a"/><path d="M48 282h11" stroke="#90848d" stroke-width="1.4"/>
    <path d="M75 255 78 260 84 261 79 265 80 271 75 268 70 271 71 265 66 261 72 260Z" fill="#c0c4cd" stroke-width="1.4"/><circle cx="75" cy="263" r="1.8" fill="#303645" stroke="none"/>
  </g>`;
}
