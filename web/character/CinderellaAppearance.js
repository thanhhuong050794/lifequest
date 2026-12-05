import { renderDefaultColorButton } from './DefaultAppearanceColors.js';
import { doctorSkinTones } from './DoctorSkin.js';
import { cinderellaOutfitGroups, renderCinderellaGarment } from './CinderellaOutfits.js';
import { renderChristmasGarment } from './ChristmasGarments.js';

const original = { id: 'original', vi: 'Nguyên bản', en: 'Original' };
export const cinderellaChoices = {
  hair: [original,
    { id: 'copper', vi: 'Tóc bob màu đồng', en: 'Copper bob', color: '#b75f37' },
    { id: 'plum-bun', vi: 'Búi cao tím mận', en: 'Plum updo', color: '#835077', detail: 'M61 61C38 37 58 16 80 24C106 22 116 50 96 64Z' },
    { id: 'honey-tail', vi: 'Đuôi ngựa vàng mật', en: 'Honey ponytail', color: '#d3a04e', detail: 'M110 78C139 66 153 93 144 120C137 142 140 163 150 174C122 180 118 155 122 133C125 113 113 100 103 96Z' },
    { id: 'midnight-braids', vi: 'Tóc tết xanh đêm', en: 'Midnight braids', color: '#475885', detail: 'M34 119Q14 128 26 150Q18 160 29 171Q23 184 34 197L44 185Q49 173 41 166Q47 154 40 145Q48 134 34 119ZM110 125Q135 128 126 147Q138 157 128 172Q135 185 121 198L113 184Q105 174 115 165Q106 154 115 144Z' },
    { id: 'chestnut-waves', vi: 'Tóc xoăn dài nâu hạt dẻ', en: 'Long chestnut waves', color: '#8b5645', detail: 'M18 115Q7 137 15 153Q20 167 12 180Q8 194 22 205Q37 216 51 194Q37 184 40 164L47 125ZM119 113Q147 134 138 155Q132 169 142 186Q153 205 135 213Q118 221 108 200Q119 190 113 173L107 128Z' },
    { id: 'rose-double-buns', vi: 'Tóc búi đôi hồng đào', en: 'Peach double buns', color: '#dc8c94', detail: 'M42 70C18 72 12 52 21 39C33 21 61 30 64 52L60 68ZM101 68C93 57 98 38 111 32C129 24 143 37 142 51C142 67 129 76 112 71Z' }],
  skin: doctorSkinTones.map(tone => tone.id === 'original' ? original : tone),
  glasses: [original,
    { id: 'round', vi: 'Kính tròn vàng', en: 'Gold round frames', color: '#e4b459', detail: '<circle cx="56" cy="135" r="14"/><circle cx="96" cy="135" r="14"/>' },
    { id: 'square', vi: 'Kính vuông xanh', en: 'Blue square frames', color: '#334e85', detail: '<rect x="41" y="123" width="30" height="23" rx="5"/><rect x="81" y="123" width="30" height="23" rx="5"/>' },
    { id: 'cat-eye', vi: 'Kính mắt mèo', en: 'Cat-eye frames', color: '#a63762', detail: '<path d="M40 122Q48 126 69 126Q70 150 52 147Q43 145 40 122ZM112 122Q104 126 83 126Q82 150 100 147Q109 145 112 122Z"/>' },
    { id: 'oval', vi: 'Kính oval', en: 'Oval frames', color: '#90739f', detail: '<ellipse cx="56" cy="135" rx="15" ry="10"/><ellipse cx="96" cy="135" rx="15" ry="10"/>' },
    { id: 'aviator', vi: 'Kính phi công', en: 'Aviator glasses', color: '#ac8556', detail: '<path d="M41 127Q56 119 70 125L69 139Q62 154 51 147Q43 142 41 127ZM111 127Q96 119 82 125L83 139Q90 154 101 147Q109 142 111 127ZM70 126h12"/>' },
    { id: 'hexagon', vi: 'Kính lục giác', en: 'Hexagonal frames', color: '#528688', detail: '<path d="M42 129L50 123H63L71 129V141L63 148H50L42 141ZM81 129L89 123H102L110 129V141L102 148H89L81 141Z"/>' },
    { id: 'sunglasses', vi: 'Kính râm', en: 'Sunglasses', color: '#4b405d', lensOpacity: '.9', detail: '<path d="M40 123H70L68 139Q65 148 55 148Q45 148 42 139ZM112 123H82L84 139Q87 148 97 148Q107 148 110 139Z"/>' }],
  hat: [{ ...original, vi: 'Mũ nguyên bản', en: 'Original hat' },
    { id: 'beret', vi: 'Mũ beret đỏ rượu', en: 'Wine beret', color: '#9a395d', detail: 'M23 79Q2 60 37 42Q71 26 105 40Q141 51 133 70Q121 88 30 91Z' },
    { id: 'ribbon', vi: 'Nơ xanh ngọc', en: 'Jade bow', color: '#63b7a4', detail: 'M80 61Q55 35 43 54Q37 78 76 74L78 89L89 86L90 75Q125 86 129 63Q130 47 105 53L92 61Z' },
    { id: 'tiara', vi: 'Vương miện pha lê', en: 'Crystal tiara', color: '#9bd9ef', detail: 'M39 65L33 42L60 51L77 28L95 51L123 43L114 65Q77 58 39 65Z' },
    { id: 'straw-hat', vi: 'Mũ cói vành rộng', en: 'Wide-brim straw hat', color: '#dfb56e', detail: 'M34 69L43 45Q76 28 111 45L122 69Q154 70 150 82Q145 93 77 93Q9 93 5 82Q1 72 34 69Z', accent: 'M34 69Q76 78 122 69' },
    { id: 'pom-beanie', vi: 'Mũ len quả bông', en: 'Pom-pom beanie', color: '#bc7d99', detail: 'M24 78Q24 45 65 37A14 14 0 1 1 89 37Q129 43 132 78L134 90Q77 103 22 90Z', accent: 'M24 78Q78 90 132 78' },
    { id: 'sun-bonnet', vi: 'Mũ trùm ren', en: 'Lace bonnet', color: '#b9a3d4', detail: 'M17 84Q15 61 39 46Q77 25 115 46Q138 60 138 84L128 93Q124 77 113 71Q77 57 42 71Q26 79 26 94Z', accent: 'M23 81Q73 35 132 81' }],
  outfit: [original, ...cinderellaOutfitGroups.flatMap(group => group.outfits)],
};

export const cinderellaPreset = 'broomMaid';
export const cinderellaSetting = 'character_broom_maid_appearance';

export function normalizeCinderellaAppearance(appearance, choices = cinderellaChoices) {
  const selection = Object.fromEntries(Object.entries(choices).map(([category, options]) => {
    const previous = appearance?.[category];
    const id = choices === cinderellaChoices && category === 'hat' && previous === 'none' ? 'pom-beanie' : previous;
    const choice = options.find(option => option.id === id);
    return [category, choice?.id ?? original.id];
  }));
  for (const key of ['hairColor', 'hatColor', 'glassesColor']) {
    const color = appearance?.[key];
    selection[key] = typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : null;
  }
  return selection;
}

export function readCinderellaAppearance(value) {
  try {
    return normalizeCinderellaAppearance(JSON.parse(value));
  } catch {
    return normalizeCinderellaAppearance();
  }
}

const sprite = '<image href="/assets/wardrobe/character-lineup-transparent.png" x="-402.5" y="-12.5" width="962.5" height="408.5"/>';
const originalHairColor = '#eb8494';
const originalHatColor = '#f4eced';
const hairArea = 'M4 124Q13 110 20 95L26 84Q56 65 73 61Q104 59 134 89Q144 107 153 116L145 130 134 128 127 150 118 171 103 172 112 152 105 129 93 107 90 122 66 128 53 107 43 122 37 154 27 147 21 128Z';
const skinArea = 'M36 128Q48 112 58 112L66 124 90 122 97 111 107 125 116 143 130 137 122 155 108 162Q98 179 78 175Q58 176 46 160L36 154ZM31 174Q41 168 51 179L56 194 47 202 35 195ZM44 198Q58 192 70 203L75 215 64 224 45 217Z';
const outfitArea = 'M54 179L73 175 100 177 112 186 116 204 103 233 117 253 111 284 86 289 81 279 70 276 66 284 39 258 47 230 58 225 77 232 77 222 73 201 56 197Z';
const headArea = 'M0 0H155V134L139 130 133 137Q135 149 129 156L122 173 116 177 104 174Q92 179 78 177Q55 177 45 162L36 140 26 132H0Z';
// Follow the original broom and the two hands so the old clothing stays outside the clip.
const broomAndHandsArea = 'M16 135Q15 129 28 126L34 130 47 170Q52 172 55 181L58 191 65 197Q74 202 71 211L67 220 63 222 83 275 89 280 90 292 103 297 133 306Q145 310 146 320L150 340 143 351 132 355 120 357 104 355 94 361 77 358 69 352 68 331 71 307 67 297 62 292 63 284 47 225 42 219 37 216 36 207 40 200 35 197 29 186 29 177 32 173Z';
const lowerBroomArea = 'M47 223H61L80 277 88 278 91 294 105 297 134 306Q146 310 147 321L151 340 144 352 132 356 120 358 104 356 94 362 77 359 68 353 67 331 70 307 65 298 61 292 63 282Z';

let previewCounter = 0;

export function renderCinderellaPortrait(height, appearance, christmas, uniformBody) {
  const selection = normalizeCinderellaAppearance(appearance);
  const [hair, skin, glasses, hat, outfit] = Object.entries(cinderellaChoices).map(([category, choices]) =>
    choices.find(choice => choice.id === selection[category]));
  const fullOutfit = christmas || uniformBody || outfit.full;
  const hairColor = selection.hairColor ?? hair.color;
  const glassesColor = selection.glassesColor ?? glasses.color;
  const hatColor = selection.hatColor ?? hat.color;
  if (!christmas && !uniformBody && !hairColor && !hatColor && [hair, skin, glasses, hat, outfit].every(choice => choice.id === 'original')) return '';
  const prefix = `cinderella-${++previewCounter}`;
  const cleanBroom = `<g filter="url(#${prefix}-broom-clean)">${sprite}</g>`;

  function tintedSprite(name, area, color, alpha, sourceChannel = '0.35 0.5 0.15') {
    const rgb = color.match(/[0-9a-f]{2}/gi).map(channel => parseInt(channel, 16) / 255);
    const matrix = rgb.map(channel => sourceChannel.split(' ').map(weight => Number(weight) * channel * 1.2).join(' ') + ' 0 0').join(' ');
    return `<defs><clipPath id="${prefix}-${name}-area"><path d="${area}"/></clipPath>
      <filter id="${prefix}-${name}-tint" color-interpolation-filters="sRGB">
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  ${alpha}" result="mask"/>
        <feColorMatrix in="SourceGraphic" values="${matrix}  0 0 0 1 0" result="tint"/>
        <feComposite in="tint" in2="mask" operator="in"/>
      </filter></defs>
      <g clip-path="url(#${prefix}-${name}-area)"><g filter="url(#${prefix}-${name}-tint)">${sprite}</g></g>`;
  }

  const newHat = hat.id !== 'original';
  const capClip = `M0 126L20 99Q33 77 59 67Q80 56 100 67Q124 76 137 94L155 107V370H0Z`;
  const visibleSprite = `<g ${newHat ? `clip-path="url(#${prefix}-cap)"` : ''}>
    ${sprite}
    ${hat.id === 'original' && hatColor ? tintedSprite('hat', 'M10 81Q79 10 147 81L137 97Q79 28 20 97Z', hatColor, '2 2 2 0 -4.7') : ''}
    ${hairColor ? tintedSprite('hair', hairArea, hairColor, '5 -6 1 0 -0.2') : ''}
    ${skin.color ? tintedSprite('skin', skinArea, skin.color, '2 6 -8 0 -0.28') : ''}
    ${outfit.color && !fullOutfit ? tintedSprite('outfit', outfitArea, outfit.color, '1.9 1.9 1.9 0 -1.45') : ''}
  </g>`;
  return `<svg class="cinderella-portrait" aria-hidden="true" width="${155 * height / 370}" height="${height}" viewBox="0 0 155 370" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${prefix}-cap"><path d="${capClip}"/></clipPath></defs>
    ${!christmas && !uniformBody && outfit.color ? `<defs><filter id="${prefix}-broom-clean" color-interpolation-filters="sRGB">
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2 2 2 0 -3.25" result="light-pixels"/>
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -60 60 0 -.3" result="pink-pixels"/>
      <feComposite in="light-pixels" in2="pink-pixels" operator="in" result="pink-fabric"/>
      <feComposite in="SourceGraphic" in2="pink-fabric" operator="out"/>
    </filter><clipPath id="${prefix}-broom-lower"><path d="${lowerBroomArea}"/></clipPath></defs>` : ''}
    ${fullOutfit ? `<defs><clipPath id="${prefix}-head"><path d="${headArea}"/></clipPath><clipPath id="${prefix}-held-broom"><path d="${broomAndHandsArea}"/></clipPath></defs>
      ${uniformBody ? uniformBody(skin.color ?? '#f4cbad') : christmas ? renderChristmasGarment(christmas, skin.color ?? '#f4cbad') : renderCinderellaGarment(outfit, skin.color ?? '#f4cbad')}` : ''}
    ${hair.detail ? `<path d="${hair.detail}" fill="${hairColor}" stroke="#261b28" stroke-width="3"/>` : ''}
    ${fullOutfit ? `<g clip-path="url(#${prefix}-head)">${visibleSprite}</g>` : visibleSprite}
    ${!christmas && !uniformBody && outfit.full ? `<g clip-path="url(#${prefix}-held-broom)">${cleanBroom}
      ${skin.color ? tintedSprite('grip', skinArea, skin.color, '2 6 -8 0 -0.28') : ''}
    </g>` : ''}
    ${newHat ? `<path d="M20 99Q28 77 49 66Q67 55 78 56Q104 57 127 78L137 94Q114 73 90 67Q65 63 43 78Z" fill="${hairColor ?? originalHairColor}" stroke="#281b24" stroke-width="2"/>` : ''}
    ${outfit.color && !fullOutfit ? `${renderCinderellaGarment(outfit)}
      <g clip-path="url(#${prefix}-broom-lower)">${cleanBroom}</g>` : ''}
    ${glasses.detail ? `<g fill="${glasses.lensOpacity ? glassesColor : '#fff'}" fill-opacity="${glasses.lensOpacity ?? '.13'}" stroke="${glassesColor}" stroke-width="3"><path d="M70 134Q76 129 82 134" fill="none"/>${glasses.detail}</g>` : ''}
    ${hat.detail ? `<path d="${hat.detail}" fill="${hatColor}" stroke="#2a1b29" stroke-width="3" stroke-linejoin="round"/>` : ''}
    ${hat.accent ? `<path d="${hat.accent}" fill="none" stroke="#2a1b29" stroke-opacity=".65" stroke-width="3"/>` : ''}
  </svg>`;
}

function colorControl({ category, color, override, label, en, saving }) {
  const key = `${category}Color`;
  return `<div class="appearance-color-controls"><label class="doctor-hair-color-button"><input type="color" id="cinderella-${category}-color" data-cinderella-color="${key}" aria-label="${label}" value="${color}" ${saving ? 'disabled' : ''}><span>${label}</span></label>
    ${renderDefaultColorButton(key, en, saving)}</div>`;
}

const cinderellaProfile = {
  choices: cinderellaChoices, outfitGroups: cinderellaOutfitGroups, names: { vi: 'Lọ Lem', en: 'Cinderella' },
  skinColor: '#f4cbad', hairColor: originalHairColor, hatColor: originalHatColor,
};

export function renderCinderellaChoices({ category, appearance, saving, language, portrait, profile = cinderellaProfile }) {
  const { choices: catalog, outfitGroups, names } = profile;
  const en = language === 'en';
  const name = names[en ? 'en' : 'vi'];
  const disabled = saving ? 'disabled' : '';
  const choiceAttrs = (choice) => `data-cinderella-category="${category}" data-cinderella-choice="${choice.id}" aria-pressed="${appearance[category] === choice.id}" ${disabled}`;
  if (category === 'hair') {
    const activeHair = catalog.hair.find(choice => choice.id === appearance.hair);
    const color = appearance.hairColor ?? activeHair.color ?? profile.hairColor;
    return `<section class="doctor-hair-options" aria-labelledby="cinderella-title-hair">
      <h3 id="cinderella-title-hair">${en ? 'Hairstyles for' : 'Kiểu tóc cho'} ${name}</h3>
      <p class="muted">${en ? 'Choose a hairstyle to preview. Confirm with Save character.' : 'Chọn kiểu tóc để xem thử. Bấm Lưu nhân vật để xác nhận.'}</p>
      <div class="doctor-hair-grid">${catalog.hair.map(choice => `
        <button type="button" class="doctor-hair-choice" data-cinderella-category="hair" data-cinderella-choice="${choice.id}" aria-pressed="${appearance.hair === choice.id}" ${saving ? 'disabled' : ''}>
          <span class="doctor-hair-thumbnail">${portrait(118, { ...appearance, hair: choice.id })}</span>
          <span>${choice[en ? 'en' : 'vi']}</span>
        </button>`).join('')}</div>
      ${colorControl({ category, color, override: appearance.hairColor, label: en ? 'Hair color' : 'Màu tóc', en, saving })}
    </section>`;
  }
  if (category === 'skin') {
    return `<section class="doctor-skin-options" aria-labelledby="cinderella-title-skin">
      <h3 id="cinderella-title-skin">${en ? 'Skin tone' : 'Màu da'}</h3>
      <p class="muted">${en ? `Choose a skin tone to preview on ${name}.` : `Chọn một tông màu để xem thử trên ${name}.`}</p>
      <div class="doctor-skin-grid">${catalog.skin.map(choice => `<button type="button" class="doctor-skin-choice" ${choiceAttrs(choice)}>
        <span class="doctor-skin-swatch" style="background:${choice.color ?? profile.skinColor}" aria-hidden="true">${appearance.skin === choice.id ? '<span>✓</span>' : ''}</span>
        <span>${choice[en ? 'en' : 'vi']}</span>
      </button>`).join('')}</div>
    </section>`;
  }
  if (category === 'hat' || category === 'glasses') {
    const isHat = category === 'hat';
    const label = isHat ? (en ? 'Hat color' : 'Màu mũ') : (en ? 'Frame color' : 'Màu kính');
    const active = catalog[category].find(choice => choice.id === appearance[category]);
    const override = appearance[`${category}Color`];
    const color = override ?? active.color ?? (isHat ? profile.hatColor : '#e4b459');
    const choices = isHat ? catalog.hat : catalog.glasses.slice(1);
    return `<section class="doctor-${category}-options" aria-labelledby="cinderella-title-${category}">
      <h3 id="cinderella-title-${category}">${isHat ? (en ? 'Hats for' : 'Mũ cho') : (en ? 'Glasses for' : 'Kính cho')} ${name}</h3>
      <p class="muted">${en ? 'Choose a style to preview. Confirm with Save character.' : 'Chọn mẫu để xem thử. Bấm Lưu nhân vật để xác nhận.'}</p>
      ${isHat ? '' : `<button type="button" class="doctor-no-glasses" ${choiceAttrs(original)}>${en ? 'No glasses' : 'Không đeo kính'}</button>`}
      <div class="doctor-${category}-grid">${choices.map(choice => `<button type="button" class="doctor-${category}-choice" ${choiceAttrs(choice)}>
        <span class="doctor-${category}-thumbnail">${portrait(140, { ...appearance, [category]: choice.id })}</span>
        <span>${choice[en ? 'en' : 'vi']}</span>
      </button>`).join('')}</div>
      ${colorControl({ category, color, override, label, en, saving: saving || (!isHat && active.id === 'original') })}
    </section>`;
  }
  if (category !== 'outfit') return '';
  const locale = en ? 'en' : 'vi';
  return `<section class="doctor-outfit-options" aria-labelledby="cinderella-title-outfit">
    <h3 id="cinderella-title-outfit">${en ? 'Outfits for' : 'Quần áo'} ${name}</h3>
    <p class="muted">${en ? 'Choose an outfit to preview. Confirm with Save character.' : 'Chọn một bộ để xem thử. Bấm Lưu nhân vật để xác nhận.'}</p>
    <button type="button" class="doctor-no-glasses" ${choiceAttrs(original)}>${en ? 'Original outfit' : 'Trang phục nguyên bản'}</button>
    ${outfitGroups.map(group => `
      <h4>${group[locale]}</h4>
      <div class="doctor-outfit-grid">${group.outfits.map(choice => `
        <button type="button" class="doctor-outfit-choice cinderella-outfit-choice" ${choiceAttrs(choice)}>
          <span class="cinderella-outfit-thumbnail">${portrait(166, { ...appearance, [category]: choice.id })}</span>
          <span>${choice[locale]}</span>
        </button>`).join('')}</div>`).join('')}
  </section>`;
}
