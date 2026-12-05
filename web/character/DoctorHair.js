import { renderDefaultColorButton } from './DefaultAppearanceColors.js';
// Separate SVG hair layers; outfit pixels and the original preset remain intact.
export const doctorHairstyles = [
  { id: 'original', vi: 'Tết lệch nguyên bản', en: 'Original side braid' },
  { id: 'pixie', vi: 'Pixie cá tính', en: 'Pixie cut' },
  { id: 'bob', vi: 'Bob gọn gàng', en: 'Neat bob' },
  { id: 'shoulder', vi: 'Ngang vai', en: 'Shoulder length' },
  { id: 'ponytail', vi: 'Đuôi ngựa', en: 'Ponytail' },
  { id: 'bun', vi: 'Búi cao', en: 'High bun' },
  { id: 'sidepart', vi: 'Ngắn rẽ ngôi', en: 'Short side part' },
];

export function normalizeDoctorHair(id) {
  return doctorHairstyles.some(hair => hair.id === id) ? id : 'original';
}

export const defaultDoctorHairColor = '#c4ed96';
export function normalizeDoctorHairColor(color) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : defaultDoctorHairColor;
}

const hairShapes = {
  pixie: ['M151 259 Q120 196 157 146 Q213 91 307 141 Q359 177 347 253 L324 293 316 221 284 242 270 201 239 251 211 210 176 254Z', 'M165 188 Q225 126 314 175 L330 233 294 219 280 193 258 235 238 202 203 243 199 211 163 257Z'],
  bob: ['M141 214 Q136 112 246 107 Q351 110 361 221 L369 352 Q336 384 300 347 L175 348 133 339Z', 'M150 181 Q239 124 334 182 L342 285 311 271 299 222 267 244 253 208 220 245 209 215 176 239 162 288Z'],
  shoulder: ['M143 209 Q126 110 244 106 Q358 108 358 229 L373 413 336 427 320 407 307 425 174 415 153 426 129 402Z', 'M150 181 Q226 128 331 174 L345 302 321 284 307 220 278 255 255 212 222 265 203 220 173 262 160 300Z'],
  ponytail: ['M313 190 Q391 154 389 238 Q371 284 380 330 Q401 381 368 428 L337 407 Q362 357 339 319 Q314 269 332 225Z M146 226 Q132 126 242 110 Q350 110 350 237 L320 289 170 290Z', 'M153 181 Q232 134 330 174 L337 269 316 254 301 216 277 242 255 204 226 250 211 208 177 243 165 275Z'],
  bun: ['M213 129 Q166 91 193 61 Q227 31 269 57 Q297 82 270 124Z M145 231 Q129 127 243 109 Q354 110 349 241 L321 284 170 283Z', 'M153 180 Q239 128 332 176 L338 269 315 254 302 217 278 239 255 206 228 243 210 212 174 250 163 274Z'],
  sidepart: ['M143 232 Q119 161 173 133 Q245 91 317 139 Q354 173 345 252 L325 288 309 240 177 242 161 285Z', 'M149 179 Q233 121 331 174 L338 254 313 239 288 189 Q257 236 198 245 L214 215 173 251 163 278Z'],
};

let portraitSequence = 0;

export function renderDoctorHairPortrait(hairId, height = 270, hairColor = defaultDoctorHairColor, includeCap = true, includeBody = true) {
  const id = normalizeDoctorHair(hairId);
  const color = normalizeDoctorHairColor(hairColor);
  if (id === 'original' && color === defaultDoctorHairColor && includeCap) return '';
  const clip = `doctor-parts-${++portraitSequence}`;
  const width = 312 * height / 740;
  if (id === 'original') {
    // Recolor green pixels in the original hair silhouette; leave skin and cap intact.
    const rgb = color.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
    const matrix = rgb.map(channel => `${channel * .4} ${channel * .8} ${channel * .13} 0 0`).join(' ');
    return `<svg class="doctor-hair-portrait" data-doctor-hair="original" data-hair-color="${color}" aria-hidden="true" width="${width}" height="${height}" viewBox="100 25 312 740" xmlns="http://www.w3.org/2000/svg">
      <defs><clipPath id="${clip}-hair"><path d="M126 95 H410 V332 L380 439 H309 V350 L315 310 V233 L274 215 266 273 230 281 202 211 173 260 139 253Z"/></clipPath>
      <filter id="${clip}-color" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -4 8 -4 0 -0.5" result="green"/>
      <feColorMatrix in="SourceGraphic" type="matrix" values="${matrix} 0 0 0 1 0" result="tint"/><feComposite in="tint" in2="green" operator="in"/></filter></defs>
      ${includeCap ? '' : `<defs><mask id="${clip}-remove-cap"><rect x="100" y="25" width="312" height="740" fill="white"/><path d="M145 110 H354 L367 202 335 182 176 177 146 214Z" fill="black"/></mask></defs><path d="M142 210 Q126 96 243 94 Q353 93 366 207 L336 179 175 173 149 210Z" fill="${color}" stroke="#101010" stroke-width="8" stroke-linejoin="round"/>`}
      <g ${includeCap ? '' : `mask="url(#${clip}-remove-cap)"`}><image href="/assets/wardrobe/character-lineup-transparent.png" width="1925" height="817"/>
      <image href="/assets/wardrobe/character-lineup-transparent.png" width="1925" height="817" clip-path="url(#${clip}-hair)" filter="url(#${clip}-color)"/></g>
    </svg>`;
  }
  const [back, front] = hairShapes[id];
  const shadow = '#' + color.slice(1).match(/../g).map(value => Math.round(parseInt(value, 16) * .86).toString(16).padStart(2, '0')).join('');
  // Clipped bitmap below the neck keeps the coat, trousers and pose identical.
  // The head is composed separately so none of the old braid shows through.
  return `<svg class="doctor-hair-portrait" data-doctor-hair="${id}" data-hair-color="${color}" aria-hidden="true" width="${width}" height="${height}" viewBox="100 25 312 740" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${clip}-body"><path d="M100 350 H277 V675 H412 V765 H100Z"/></clipPath>
    <clipPath id="${clip}-right-coat"><rect x="277" y="350" width="135" height="325"/></clipPath>
    <clipPath id="${clip}-face"><path d="M126 259 Q150 248 173 273 L178 311 Q207 359 254 359 Q297 358 316 315 L316 309 H274 V249 H316 V309 H224 V249 H176 V309 H167 Q126 322 126 283Z"/></clipPath>
    <clipPath id="${clip}-cap"><path d="M145 112 H350 L363 198 336 178 175 172 149 207Z"/></clipPath></defs>
    ${includeBody ? `<image href="/assets/wardrobe/character-lineup-transparent.png" width="1925" height="817" clip-path="url(#${clip}-body)"/>
    <g data-doctor-shoulder="mirrored-left" clip-path="url(#${clip}-right-coat)"><image href="/assets/wardrobe/character-lineup-transparent.png" width="1925" height="817" transform="translate(504 0) scale(-1 1)"/></g>` : ''}
    <g fill="${shadow}" stroke="#101010" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="${back}"/></g>
    <path d="M176 204 Q233 164 298 210 Q330 234 324 286 Q323 350 256 359 Q198 362 170 318 Q137 322 127 292 Q120 259 150 254 L166 260Z" fill="#cb927b" stroke="#101010" stroke-width="8" stroke-linejoin="round"/>
    <path d="M177 258 L218 258 M278 258 L309 258" fill="none" stroke="#101010" stroke-width="12" stroke-linecap="round"/>
    <path d="M202 263 V297 M294 264 V297" stroke="#101010" stroke-width="23"/>
    <path d="M190 297 Q202 290 214 297 Q213 309 202 309 Q191 309 190 297 M282 297 Q294 290 306 297 Q305 309 294 309 Q283 309 282 297" fill="#39baca"/>
    <path d="M240 335 Q251 332 261 335" fill="none" stroke="#101010" stroke-width="5" stroke-linecap="round"/>
    <image href="/assets/wardrobe/character-lineup-transparent.png" width="1925" height="817" clip-path="url(#${clip}-face)"/>
    <path d="${front}" fill="${color}" stroke="#101010" stroke-width="8" stroke-linejoin="round"/>
    ${includeCap ? `<image href="/assets/wardrobe/character-lineup-transparent.png" width="1925" height="817" clip-path="url(#${clip}-cap)"/>` : ''}
  </svg>`;
}

export function renderDoctorHairChoices({ selectedHair, hairColor, saving, language = 'vi', portrait }) {
  const en = language === 'en';
  const selected = normalizeDoctorHair(selectedHair);
  return `<section class="doctor-hair-options" aria-labelledby="doctor-hair-title">
    <h3 id="doctor-hair-title">${en ? 'Doctor hairstyles' : 'Kiểu tóc cho Bác sĩ'}</h3>
    <p class="muted">${en ? 'Choose a hairstyle to preview. Confirm with Save character.' : 'Chọn kiểu tóc để xem thử. Bấm Lưu nhân vật để xác nhận.'}</p>
    <div class="doctor-hair-grid">${doctorHairstyles.map(hair => `<button type="button" class="doctor-hair-choice" data-hair="${hair.id}" aria-pressed="${selected === hair.id}" ${saving ? 'disabled' : ''}><span class="doctor-hair-thumbnail">${portrait('scientist', 115, hair.id)}</span><span>${hair[en ? 'en' : 'vi']}</span></button>`).join('')}</div>
    <div class="appearance-color-controls"><label class="doctor-hair-color-button"><input type="color" id="doctor-hair-color" aria-label="${en ? 'Hair color' : 'Màu tóc'}" value="${normalizeDoctorHairColor(hairColor)}" ${saving ? 'disabled' : ''}><span>${en ? 'Hair color' : 'Màu tóc'}</span></label>
    ${renderDefaultColorButton('hairColor', en, saving)}</div>
  </section>`;
}
