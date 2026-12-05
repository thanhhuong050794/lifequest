import { cinderellaChoices, normalizeCinderellaAppearance } from './CinderellaAppearance.js';
import { witchOutfitGroups, renderWitchOutfit } from './WitchOutfits.js';
import { renderChristmasGarment } from './ChristmasGarments.js';

export const witchPreset = 'witch';
export const witchSetting = 'character_witch_appearance';

const original = { id: 'original', vi: 'Nguyên bản', en: 'Original' };

const hairStyles = [
  { ...original, vi: 'Tóc cam nguyên bản', en: 'Original copper locks', color: '#f2aa51',
    back: 'M62 113Q65 79 110 79Q154 79 158 113Q163 145 176 172Q185 190 167 200L172 206Q168 215 157 207L148 212Q138 208 142 201Q130 196 135 182H85Q90 196 78 201Q82 208 72 212L63 207Q52 215 48 206L53 200Q35 190 44 172Q57 145 62 113Z',
    front: 'M64 115Q74 87 107 87Q142 87 155 115L151 134H143L140 112L139 138H118L115 114L114 137H92L89 118L85 137H62Z',
    shine: 'M71 112Q81 97 96 95M129 97Q140 102 148 116M51 178q-2 8 6 14M169 178q2 8-6 14' },
  { id: 'lavender-bob', vi: 'Bob tím khói', en: 'Smoky lavender bob', color: '#a789c5',
    back: 'M58 120Q57 77 110 75Q163 77 162 120L161 156Q163 181 152 188Q142 193 129 184H91Q78 193 68 188Q57 181 59 156Z',
    front: 'M58 128Q54 86 93 79Q133 68 155 101Q166 116 160 151L155 177L143 182L145 134Q126 130 109 108Q91 128 74 133L76 177L64 181Z',
    shine: 'M65 117Q71 93 96 88M123 89Q143 95 151 116' },
  { id: 'comet-tail', vi: 'Đuôi ngựa Sao Chổi', en: 'Comet ponytail', color: '#ae537c',
    back: 'M145 93Q181 73 192 105Q204 135 180 162Q168 181 181 202Q151 196 151 174Q148 151 163 133Q174 116 148 118ZM62 122Q60 82 110 81Q158 82 158 122L152 169H68Z',
    front: 'M61 132Q56 94 87 84Q129 69 153 101Q163 117 156 144L150 164L140 156L144 124Q116 124 99 105Q87 126 71 133L70 156L61 146Z',
    shine: 'M66 116Q75 94 98 90M124 91Q143 97 151 115M169 96Q187 93 188 115Q188 133 175 148' },
  { id: 'amethyst-updo', vi: 'Búi cao Thạch Anh', en: 'Amethyst updo', color: '#765590',
    back: 'M83 96Q68 86 73 65Q78 43 108 44Q140 42 147 62Q153 80 135 96ZM60 125Q61 79 110 79Q159 79 160 125L153 173H67Z',
    front: 'M62 136Q56 103 80 88Q106 71 132 86Q160 98 161 129L153 157L143 158L145 132Q124 127 112 104Q96 122 76 129L77 158L65 156Z',
    shine: 'M81 67Q93 49 114 53M67 117Q77 95 102 90M124 91Q144 99 151 115' },
  { id: 'midnight-braids', vi: 'Hai tết Xanh Đêm', en: 'Midnight twin braids', color: '#52618e',
    back: 'M61 117Q63 76 110 77Q159 77 161 117L157 168H63Z',
    front: 'M60 132Q56 96 85 84Q116 71 144 92Q161 104 159 132L151 144L143 131Q125 127 113 105L105 123L90 126L88 115L75 133L67 145ZM66 137Q49 144 54 159Q43 171 52 182Q43 194 50 205L44 218L57 223L63 207Q73 197 64 185Q73 173 65 161L74 145ZM154 137Q171 144 166 159Q177 171 168 182Q177 194 170 205L176 218L163 223L157 207Q147 197 156 185Q147 173 155 161L146 145Z',
    shine: 'M68 113Q82 89 104 88M122 89Q142 95 151 115M54 159l10 5m-12 17 11 4m-12 16 10 5M166 159l-10 5m12 17-11 4m12 16-10 5' },
  { id: 'moon-waves', vi: 'Tóc gợn Sóng Trăng', en: 'Moonlit waves', color: '#ddd0ee',
    back: 'M61 114Q66 76 110 78Q153 77 160 114Q177 142 170 165Q195 185 179 210Q194 232 178 241Q158 257 137 235L132 178H88L83 235Q62 257 42 241Q26 232 41 210Q25 185 50 165Q43 142 61 114Z',
    front: 'M60 130Q55 92 85 82Q114 72 141 89Q164 105 159 133L149 149L141 132Q121 128 105 101Q95 124 75 136L76 158Q70 172 73 184Q66 189 61 182Q56 172 60 155Z',
    shine: 'M67 117Q75 93 97 88M124 89Q145 99 151 119M49 179q-10 12-4 23m-3 18q-4 11 7 15M171 179q10 12 4 23m3 18q4 11-7 15' },
  { id: 'rose-buns', vi: 'Búi đôi Hồng Gai', en: 'Briar rose twin buns', color: '#9c5163',
    back: 'M65 112Q39 116 31 96Q22 74 43 61Q65 44 81 61Q95 75 86 95ZM155 112Q181 116 189 96Q198 74 177 61Q155 44 139 61Q125 75 134 95ZM60 125Q61 81 110 80Q159 81 160 125L153 174H67Z',
    front: 'M58 132Q56 97 83 85Q113 73 140 90Q163 104 162 133L151 160L144 156L145 129Q126 126 112 108L102 121L89 123L86 114L75 132L76 153L69 162Z',
    shine: 'M37 82Q45 62 63 61M157 61Q175 62 183 82M66 119Q74 96 100 89M123 90Q145 101 153 119' },
];

const hats = [
  { ...original, vi: 'Mũ chóp nguyên bản', en: 'Original pointed hat', color: '#563c70',
    detail: 'M12 115Q33 104 63 94Q74 68 82 40Q88 20 104 17Q129 15 144 37Q151 38 150 24Q167 33 162 44Q156 50 138 44Q141 74 151 97Q185 106 209 117L177 132Q158 114 110 120Q62 114 43 132Z',
    accent: 'M47 115Q104 98 174 115M66 99L86 92L91 99L111 89L132 99L151 97' },
  { id: 'moon-cap', vi: 'Mũ tốt nghiệp', en: 'Graduation cap', color: '#43456f',
    detail: 'M75 100V126Q110 141 145 126V100ZM26 88L110 58L194 88L110 118Z',
    accent: 'M110 88L177 102V143M177 138L170 153H184ZM87 123Q110 132 133 123' },
  { id: 'raven-beret', vi: 'Beret Lông Quạ', en: 'Raven feather beret', color: '#474459',
    detail: 'M52 113Q38 97 50 80Q66 59 110 64Q154 62 169 82Q182 100 166 113Q109 105 52 113Z',
    accent: 'M135 99Q148 77 166 60Q162 82 142 97M64 105Q110 96 157 105' },
  { id: 'amethyst-crown', vi: 'Miện Thạch Anh', en: 'Amethyst crown', color: '#b484d0',
    detail: 'M62 107L55 79L78 87L91 65L110 85L129 65L142 87L165 79L158 107Q110 100 62 107Z',
    accent: 'M69 98Q110 92 151 98M110 88l6 5-6 5-6-5Z' },
  { id: 'cedar-hood', vi: 'Mũ trùm Rừng Tuyết Tùng', en: 'Cedarwood hood', color: '#476c62',
    detail: 'M45 138Q36 105 59 77Q77 56 110 44Q143 56 161 77Q184 105 175 138L162 151Q156 103 110 97Q64 103 58 151Z',
    accent: 'M50 133Q50 90 110 62Q170 90 170 133' },
  { id: 'silk-topper', vi: 'Mũ chóp Lụa Đêm', en: 'Midnight silk topper', color: '#5b3757',
    detail: 'M35 114Q49 103 65 102L60 59Q109 41 158 61L154 102Q176 105 185 115Q154 129 110 119Q61 127 35 114Z',
    accent: 'M68 95Q109 86 151 95M69 104Q110 96 150 103M115 99l6-7 6 7-6 7Z' },
  { id: 'moth-veil', vi: 'Mũ Nấm Ma Thuật', en: 'Magic Mushroom Hat', color: '#b75d83',
    detail: 'M30 105Q32 55 73 39Q110 23 147 39Q188 55 190 105Q184 121 110 121Q36 121 30 105ZM43 108Q110 94 177 108Q162 130 110 131Q58 130 43 108Z',
    accent: 'M59 72a10 7 0 1 0 20 0a10 7 0 1 0-20 0M99 51a12 8 0 1 0 24 0a12 8 0 1 0-24 0M143 77a11 8 0 1 0 22 0a11 8 0 1 0-22 0M94 94a8 6 0 1 0 16 0a8 6 0 1 0-16 0M64 119l5 6m14-9 3 10m24-11v12m24-11-3 10m24-7-5 6' },
];

export const witchProfile = {
  names: { vi: 'Phù thủy tím', en: 'Purple Witch' },
  skinColor: '#f6cfab', hairColor: hairStyles[0].color, hatColor: hats[0].color,
  outfitGroups: witchOutfitGroups,
  choices: {
    hair: hairStyles, skin: cinderellaChoices.skin, glasses: cinderellaChoices.glasses, hat: hats,
    outfit: [original, ...witchOutfitGroups.flatMap(group => group.outfits)],
  },
};

export function normalizeWitchAppearance(appearance) {
  return normalizeCinderellaAppearance(appearance, witchProfile.choices);
}

export function readWitchAppearance(value) {
  try {
    return normalizeWitchAppearance(JSON.parse(value));
  } catch {
    return normalizeWitchAppearance();
  }
}

let witchPortraitSequence = 0;
const witchSprite = '<image href="/assets/wardrobe/character-lineup-transparent.png" x="-560" y="-12.5" width="962.5" height="408.5"/>';
const witchFaceArea = 'M71 126Q110 116 149 126L148 154Q146 175 129 181Q110 189 92 181Q74 175 72 154Z';
const witchHatArea = 'M0 0H220V110L212 112 204 117 196 122 188 126 180 129 172 132 168 118 164 106Q110 99 60 105L56 114 52 130 48 132 40 129 32 125 24 121 16 116 8 111H0Z';
const witchBodyArea = 'M98 179H122L126 190 138 198 143 217 162 246 180 267V370H40V267L58 246 77 217 82 198 94 190Z';

function originalWitchPart(prefix, name, area, tint) {
  // Remove the old orange hair wherever it overlaps the retained face/hat/body.
  // Its G-B separation is much larger than the original skin or purple fabric.
  const color = tint?.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
  const matrix = color?.map(channel => `${channel * .45} ${channel * .7} ${channel * .3} 0 0`).join(' ');
  return `<g data-witch-${name}="original-sprite"><defs>
    <clipPath id="${prefix}-${name}-clip"><path d="${area}"/></clipPath>
    <filter id="${prefix}-${name}-clean" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 30 -30 0 -4.8" result="old-hair"/>
      <feComposite in="old-hair" in2="SourceAlpha" operator="in" result="hair-mask"/>
      <feComposite in="SourceGraphic" in2="hair-mask" operator="out"/>
    </filter>
    ${color ? `<filter id="${prefix}-${name}-tint" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix} 0 0 0 1 0"/></filter>` : ''}
    </defs><g clip-path="url(#${prefix}-${name}-clip)">${color ? `<g filter="url(#${prefix}-${name}-tint)">` : ''}<g filter="url(#${prefix}-${name}-clean)">${witchSprite}</g>${color ? '</g>' : ''}</g></g>`;
}

export function renderWitchPortrait(height, appearance, previewCategory, christmas, uniformBody) {
  const selection = normalizeWitchAppearance(appearance);
  const prefix = `witch-${++witchPortraitSequence}`;
  if (!christmas && !uniformBody && !previewCategory && Object.values(selection).every(value => value === 'original' || value === null)) return '';
  const [hair, skin, glasses, hat, outfit] = Object.entries(witchProfile.choices).map(([key, items]) =>
    items.find(item => item.id === selection[key]));
  const hairColor = selection.hairColor ?? hair.color;
  const skinColor = skin.color ?? witchProfile.skinColor;
  const hatColor = selection.hatColor ?? hat.color;
  const glassesColor = selection.glassesColor ?? glasses.color;

  if (previewCategory === 'outfit') {
    return `<svg class="witch-outfit-thumbnail" aria-hidden="true" viewBox="16 171 188 185" xmlns="http://www.w3.org/2000/svg">${renderWitchOutfit(outfit, skinColor)}</svg>`;
  }
  if (previewCategory === 'hair') {
    return `<svg class="witch-hair-thumbnail" aria-hidden="true" viewBox="18 40 184 196" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#21192d" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <path d="${hair.back}" fill="${hairColor}"/>
        ${renderWitchFace(skinColor, prefix, skin.id !== 'original')}
        <path d="${hair.front}" fill="${hairColor}"/>
        <path d="${hair.shine}" fill="none" stroke="#fff3db" stroke-opacity=".42" stroke-width="2"/>
      </g>
    </svg>`;
  }
  return `<svg class="witch-portrait" aria-hidden="true" width="${220 * height / 370}" height="${height}" viewBox="0 0 220 370" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#21192d" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="${hair.back}" fill="${hairColor}"/>
      ${uniformBody ? uniformBody(skinColor) : christmas ? renderChristmasGarment(christmas, skinColor) : outfit.id === 'original' ? originalWitchPart(prefix, 'outfit', witchBodyArea) : renderWitchOutfit(outfit, skinColor)}
      ${renderWitchFace(skinColor, prefix, skin.id !== 'original')}
      <path d="${hair.front}" fill="${hairColor}"/>
      <path d="${hair.shine}" fill="none" stroke="#fff3db" stroke-opacity=".42" stroke-width="2"/>
      ${glasses.detail ? `<g transform="translate(34 12)" fill="${glasses.lensOpacity ? glassesColor : '#fff8ec'}" fill-opacity="${glasses.lensOpacity ?? '.12'}" stroke="${glassesColor}" stroke-width="2.5"><path d="M70 134q6-5 12 0" fill="none"/>${glasses.detail}</g>` : ''}
      ${hat.id === 'original' ? originalWitchPart(prefix, 'hat', witchHatArea,
        selection.hatColor && selection.hatColor !== witchProfile.hatColor ? selection.hatColor : null) : `<g data-witch-hat="${hat.id}">
        <path d="${hat.detail}" fill="${hatColor}"/>
        <path d="${hat.accent}" fill="none" stroke="#fff1dc" stroke-opacity=".7" stroke-width="2"/>
      </g>`}
    </g>
  </svg>`;
}

function renderWitchFace(skin, prefix, tinted) {
  return `<g data-witch-identity="original-face">
    <path d="${witchFaceArea}" fill="${skin}" stroke="none"/>
    ${originalWitchPart(prefix, 'face', witchFaceArea, tinted ? skin : null)}
  </g>`;
}
