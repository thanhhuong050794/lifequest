import { cinderellaChoices, normalizeCinderellaAppearance } from './CinderellaAppearance.js';
import { catOutfitGroups, renderCatOutfit } from './CatOutfits.js';
import { renderChristmasGarment } from './ChristmasGarments.js';

export const catPreset = 'cat';
export const catSetting = 'character_black_cat_appearance';
const original = { id: 'original', vi: 'Nguyên bản', en: 'Original' };
const hairStyles = [
  { ...original, vi: 'Tóc đen nguyên bản', en: 'Original black hair', color: '#37332f' },
  { id: 'ash-part', vi: 'Mái Lệch Hắc Miêu', en: 'Black Cat side fringe', color: '#37332f',
    back: 'M29 125Q24 86 53 78Q83 66 111 82Q134 99 129 132L126 151 137 162 120 162 128 174 110 171 104 183H48L40 174 25 178 33 163 18 165 29 148Z',
    front: 'M29 132Q23 104 43 87Q66 73 88 78Q119 77 128 109L125 138 115 153 116 134 119 115Q103 108 94 93Q82 119 65 128L68 112Q54 132 40 139L40 158 31 153 34 139Z',
    shine: 'M35 111Q43 90 61 85M99 85Q118 94 122 113' },
  { id: 'french-crop', vi: 'Tóc Dài Hai Mái', en: 'Long Black Cat curtains', color: '#37332f',
    back: 'M29 126Q24 86 53 78Q80 69 108 80Q133 94 129 131L132 165 127 197 114 216 107 204 103 181H48L43 204 32 215 23 199 21 168Z',
    front: 'M29 134Q24 101 49 84Q75 71 103 83Q131 98 128 132L120 159 115 182 106 198 109 166 114 137 112 114Q89 107 77 91Q64 114 42 130L43 157 46 192 36 183 29 160Z',
    shine: 'M34 114Q43 89 65 83M91 82Q113 90 123 116M27 170q-1 20 8 29M127 170q0 20-9 29' },
  { id: 'midnight-undercut', vi: 'Layer Hắc Miêu Chạm Gáy', en: 'Nape-length Black Cat layers', color: '#37332f',
    back: 'M29 125Q22 91 47 79Q77 64 107 79Q133 94 129 131L132 153 123 154 134 170 117 168 123 187 107 182 102 201 90 186H57L47 200 42 183 27 189 33 169 19 174 27 153Z',
    front: 'M29 133Q22 103 46 85Q69 70 94 80Q122 79 129 108L126 136 116 151 115 136 118 114Q98 122 83 106L76 133 67 124 56 138 55 121 42 140 39 159 29 151Z',
    shine: 'M35 112Q47 89 72 83M91 86Q113 92 122 110M30 157l9 10m85-10-8 12' },
  { id: 'silver-spikes', vi: 'Lọn Xoăn Tinh Nghịch', en: 'Playful single curl', color: '#37332f', bald: true,
    back: '',
    front: 'M73 103C57 95 60 76 75 74C94 71 102 91 88 98C77 104 68 92 76 86C82 82 88 88 82 92C88 92 91 85 85 81C74 72 63 87 73 96L79 101Z',
    shine: '' },
  { id: 'charcoal-messy', vi: 'Tóc Dài Lãng Khách', en: 'Long Black Cat wanderer', color: '#37332f',
    back: 'M29 126Q22 88 51 78Q81 66 111 82Q135 99 130 135L135 165 133 199 122 224 109 236 103 216 99 189H52L48 216 39 235 26 224 18 201 18 170Z',
    front: 'M29 135Q23 102 47 84Q72 69 99 80Q125 86 130 114L125 145 116 167 111 195 104 211 108 175 115 137 112 115Q91 109 79 92Q65 118 42 132L43 167 47 206 35 192 28 162Z',
    shine: 'M34 115Q44 90 66 83M94 84Q118 96 124 121M23 174q-2 31 13 47m94-48q2 31-12 47' },
  { id: 'low-tie', vi: 'Tóc Buộc Thấp Hắc Miêu', en: 'Black Cat low ponytail', color: '#37332f',
    back: 'M111 159Q139 154 146 178Q149 206 137 232L124 252 116 237 119 216 111 226 113 190 101 176ZM29 125Q24 87 54 78Q82 69 110 82Q132 96 128 132L120 163H36Z',
    front: 'M29 134Q23 103 48 85Q74 71 102 84Q130 99 127 134L118 155 111 168 112 143 115 116Q92 109 77 92Q61 117 42 131L44 147 41 166 31 155Z',
    shine: 'M34 114Q45 90 66 84M93 84Q116 94 122 114M126 180q13 22-1 48' },
];
const hats = [
  { ...original, vi: 'Không đội mũ', en: 'No hat' },
  { id: 'street-cap', vi: 'Lưỡi Trai Phố Đêm', en: 'Night Street cap', color: '#425774', detail: 'M30 101Q31 61 76 61Q121 62 121 101ZM29 100Q77 91 121 101L146 117Q116 125 88 110L30 114Z', accent: 'M74 66Q87 81 84 98' },
  { id: 'wool-beanie', vi: 'Mũ Len Mùa Đông', en: 'Winter beanie', color: '#75654d', detail: 'M31 100Q30 52 76 53Q122 52 121 100ZM29 94Q76 85 123 94L125 116Q77 106 27 117Z', accent: 'M39 101v8m12-11v9m12-11v9m13-10v9m13-8v9m13-8v9m12-7v9' },
  { id: 'urban-bucket', vi: 'Bucket Thành Phố', en: 'Urban bucket', color: '#53796c', detail: 'M42 63Q76 54 109 63L119 99H32ZM32 94Q76 102 119 94L138 119Q77 133 14 119Z', accent: 'M42 84Q77 77 110 85' },
  { id: 'artist-beret', vi: 'Beret Họa Sĩ', en: 'Artist beret', color: '#784a50', detail: 'M26 97Q13 81 39 64Q78 41 117 65Q141 83 120 101L32 111Z', accent: 'M76 57l3-11M35 101Q78 89 117 100' },
  { id: 'detective-hat', vi: 'Mũ Phớt Thám Tử', en: 'Detective fedora', color: '#8e7558', detail: 'M41 100 43 61Q60 53 76 66Q92 53 109 61L113 100ZM16 107Q77 119 137 106L143 119Q78 137 9 120Z', accent: 'M41 91Q77 100 113 91M41 96Q77 105 113 96' },
  { id: 'scholar-cap', vi: 'Nón lá Việt Nam', en: 'Vietnamese conical hat', color: '#ddbd82', detail: 'M10 117L76 55L142 117Q112 131 76 133Q40 131 10 117Z', accent: 'M76 61L24 119M76 61L43 125M76 61L62 129M76 61L90 129M76 61L109 125M76 61L128 119M26 113Q76 128 126 113' },
  { id: 'rogue-hood', vi: 'Mũ Trùm Lãng Khách', en: 'Wanderer hood', color: '#464763', detail: 'M17 139Q10 102 32 75Q48 57 76 48Q104 57 120 75Q142 102 135 139L122 151Q119 98 76 91Q33 98 30 151Z', accent: 'M23 135Q18 92 76 64Q134 92 129 135' },
];
export const catProfile = {
  names: { vi: 'Mèo đen', en: 'Black Cat' },
  hairColor: hairStyles[0].color, skinColor: '#d29a7f', hatColor: '#414454',
  outfitGroups: catOutfitGroups,
  choices: { hair: hairStyles, skin: cinderellaChoices.skin, glasses: cinderellaChoices.glasses, hat: hats,
    outfit: [original, ...catOutfitGroups.flatMap(group => group.outfits)] },
};
export function normalizeCatAppearance(appearance) {
  return normalizeCinderellaAppearance(appearance, catProfile.choices);
}
export function readCatAppearance(value) {
  try { return normalizeCatAppearance(JSON.parse(value)); }
  catch { return normalizeCatAppearance(); }
}

const sprite = '<image href="/assets/wardrobe/character-lineup-transparent.png" x="-781" y="-12.5" width="962.5" height="408.5"/>';
const faceArea = 'M40 133L43 123 59 121 69 139 79 149 85 129 96 119 109 130L109 147Q107 164 92 169Q76 175 60 169Q43 164 40 149Z';
const earsArea = 'M7 52 49 68 41 103 10 100ZM144 52 105 68 112 103 141 100Z';
const bodyArea = 'M60 181H92L104 206 136 264 119 285 107 308 108 370H44V308L29 285 9 264 42 206Z';
const tailArea = 'M113 191H155V236H137L127 219 124 229 129 242 143 252V270H109V247L117 236 112 216Z';
let portraitSequence = 0;

export function renderCatPortrait(height, appearance, previewCategory, christmas, uniformBody) {
  const selection = normalizeCatAppearance(appearance);
  if (!christmas && !uniformBody && !previewCategory && Object.values(selection).every(value => value === 'original' || value === null)) return '';
  const [hair, skin, glasses, hat, outfit] = Object.entries(catProfile.choices).map(([key, choices]) => choices.find(item => item.id === selection[key]));
  const hairColor = selection.hairColor ?? hair.color;
  const skinColor = skin.color ?? catProfile.skinColor;
  const frame = selection.glassesColor ?? glasses.color;
  const hatColor = selection.hatColor ?? hat.color;
  const prefix = `cat-${++portraitSequence}`;
  const visibleFaceArea = hair.bald ? 'M38 139a14 20 0 1 0 28 0a14 20 0 1 0-28 0ZM84 139a14 20 0 1 0 28 0a14 20 0 1 0-28 0ZM43 151H106V158Q101 168 91 170Q76 175 60 170Q47 167 43 157Z' : faceArea;
  const tintMatrix = color => color.slice(1).match(/../g).map(value => {
    const channel = parseInt(value, 16) / 255;
    return `${channel * 1.4} ${channel * 2} ${channel * 1.1} 0 0`;
  }).join(' ');
  const tint = (name, area, color, matrix = tintMatrix(color)) => `<defs><clipPath id="${prefix}-${name}"><path d="${area}" fill-rule="evenodd" clip-rule="evenodd"/></clipPath><filter id="${prefix}-${name}-tint" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix} 0 0 0 1 0"/></filter></defs><g clip-path="url(#${prefix}-${name})"><g filter="url(#${prefix}-${name}-tint)">${sprite}</g></g>`;
  const head = hair.bald ? `<path data-cat-scalp="bald" d="M40 145Q31 128 38 111Q46 96 76 96Q106 96 113 111Q120 128 110 146Z" fill="${skinColor}" stroke="#211e27" stroke-width="2.5"/>` : hair.id === 'original' ? `<g clip-path="url(#${prefix}-head)">${sprite}</g>
    ${selection.hairColor ? tint('hair', 'M0 45H151V199H0Z', hairColor) : ''}` : `<path d="${hair.back}" fill="url(#${prefix}-hair-shade)" stroke="#19171c" stroke-width="3.5"/>`;
  const face = `<g data-cat-face="original-sprite"><path d="M40 132Q76 111 110 132L110 148Q108 164 92 170Q76 177 59 170Q42 163 40 148Z" fill="${skinColor}" stroke="#211e27" stroke-width="2.5"/>
    <g clip-path="url(#${prefix}-face)">${sprite}</g>
    ${skin.color ? tint('skin', visibleFaceArea + 'M42 125H66V154H42ZM87 125H109V154H87Z', skin.color, skin.color.slice(1).match(/../g).map(value => `${parseInt(value, 16) / 255 * .43} ${parseInt(value, 16) / 255 * .55} ${parseInt(value, 16) / 255 * .28} 0 0`).join(' ')) : ''}</g>`;
  const body = uniformBody ? uniformBody(skinColor) : christmas ? renderChristmasGarment(christmas, skinColor) : outfit.id === 'original' ? `<g clip-path="url(#${prefix}-body)">${sprite}</g>` : renderCatOutfit(outfit, skinColor);
  if (previewCategory === 'outfit') return `<svg class="cat-outfit-thumbnail" aria-hidden="true" viewBox="4 180 160 185" xmlns="http://www.w3.org/2000/svg">${body}<defs><clipPath id="${prefix}-body"><path d="${bodyArea}"/></clipPath></defs></svg>`;
  return `<svg class="cat-portrait${previewCategory === 'hair' ? ' cat-hair-thumbnail' : ''}" aria-hidden="true" ${previewCategory === 'hair' ? 'viewBox="0 45 160 154"' : `width="${170 * height / 370}" height="${height}" viewBox="0 0 170 370"`} xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${prefix}-hair-shade" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${hairColor}"/><stop offset="1" stop-color="${hairColor}" stop-opacity=".82"/></linearGradient><clipPath id="${prefix}-face"><path d="${visibleFaceArea}"/></clipPath><clipPath id="${prefix}-ears"><path d="${earsArea}"/></clipPath><clipPath id="${prefix}-body"><path d="${bodyArea}"/></clipPath><clipPath id="${prefix}-tail"><path d="${tailArea}"/></clipPath><clipPath id="${prefix}-head"><path d="M0 0H151V186L116 198H34L0 186Z"/></clipPath></defs>
    <defs><filter id="${prefix}-tail-clean" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 7 -7 0 0 -0.25" result="skin"/><feComposite in="skin" in2="SourceAlpha" operator="in" result="skin-mask"/><feComposite in="SourceGraphic" in2="skin-mask" operator="out"/></filter></defs><g data-cat-tail="original-sprite" clip-path="url(#${prefix}-tail)" filter="url(#${prefix}-tail-clean)">${sprite}</g>
    ${head}<path data-cat-neck="connected" d="M67 166H86L89 195H64Z" fill="${skinColor}" stroke="#211e27" stroke-width="2.5"/>${body}${face}
    ${hair.id !== 'original' ? `<g data-cat-hair="${hair.id}" stroke-linejoin="round" stroke-linecap="round"><path d="${hair.front}" fill="url(#${prefix}-hair-shade)" stroke="#19171c" stroke-width="3.5"/><path d="${hair.shine}" fill="none" stroke="#cdb9aa" stroke-opacity=".18" stroke-width="1.4"/>${hair.bald ? '' : '<ellipse cx="38" cy="102" rx="3" ry="4" fill="#caa497" opacity=".5"/><circle cx="46" cy="104" r="1.5" fill="#caa497" opacity=".4"/>'}</g>` : ''}
    ${hair.id === 'original' ? `<g data-cat-ears="original-sprite" clip-path="url(#${prefix}-ears)">${sprite}</g>` : ''}
    ${previewCategory === 'hair' ? '' : `${glasses.detail ? `<g data-cat-glasses="${glasses.id}" transform="translate(0 4)" fill="${glasses.lensOpacity ? frame : '#ffffff'}" fill-opacity="${glasses.lensOpacity ?? '.1'}" stroke="${frame}" stroke-width="2.5"><path d="M70 134q6-5 12 0" fill="none"/>${glasses.detail}</g>` : ''}
    ${hat.detail ? `<g data-cat-hat="${hat.id}" stroke="#211e27" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="${hat.detail}" fill="${hatColor}"/><path d="${hat.accent}" fill="none" stroke="#ecd6a7" stroke-opacity=".7" stroke-width="1.8"/></g>` : ''}`}
  </svg>`;
}
