import { renderDefaultColorButton } from './DefaultAppearanceColors.js';
export const doctorGlasses = [
  { id: 'round', vi: 'Tròn cổ điển', en: 'Classic round' },
  { id: 'rectangle', vi: 'Chữ nhật', en: 'Rectangle' },
  { id: 'oval', vi: 'Oval', en: 'Oval' },
  { id: 'catEye', vi: 'Mắt mèo', en: 'Cat eye' },
  { id: 'aviator', vi: 'Phi công', en: 'Aviator' },
  { id: 'polygon', vi: 'Đa giác', en: 'Geometric' },
  { id: 'sunglasses', vi: 'Kính râm', en: 'Sunglasses' },
];
export const defaultGlassesColor = '#314b63';
export function normalizeDoctorGlasses(id) {
  return doctorGlasses.some(item => item.id === id) ? id : 'none';
}
export function normalizeGlassesColor(color) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : defaultGlassesColor;
}

const lenses = {
  round: '<circle cx="202" cy="280" r="31"/><circle cx="294" cy="280" r="31"/>',
  rectangle: '<rect x="168" y="258" width="68" height="45" rx="8"/><rect x="260" y="258" width="68" height="45" rx="8"/>',
  oval: '<ellipse cx="202" cy="280" rx="34" ry="23"/><ellipse cx="294" cy="280" rx="34" ry="23"/>',
  catEye: '<path d="M164 251 Q202 255 235 269 L231 292 Q203 317 177 292Z"/><path d="M332 251 Q294 255 261 269 L265 292 Q293 317 319 292Z"/>',
  aviator: '<path d="M169 260 Q200 245 234 263 Q237 294 211 313 Q178 313 169 280Z"/><path d="M327 260 Q296 245 262 263 Q259 294 285 313 Q318 313 327 280Z"/>',
  polygon: '<path d="M185 251 H219 L238 269 V292 L219 310 H185 L166 292 V269Z"/><path d="M277 251 H311 L330 269 V292 L311 310 H277 L258 292 V269Z"/>',
  sunglasses: '<path d="M165 256 Q201 248 235 258 L231 292 Q204 316 177 296Z"/><path d="M331 256 Q295 248 261 258 L265 292 Q292 316 319 296Z"/>',
};

export function applyDoctorGlasses(svg, glassesId, glassesColor) {
  const id = normalizeDoctorGlasses(glassesId);
  if (id === 'none') return svg;
  const color = normalizeGlassesColor(glassesColor);
  const overlay = `<g data-doctor-glasses="${id}" data-glasses-color="${color}" stroke="${color}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
    <path d="M234 275 Q248 267 262 275 M167 269 153 262 M329 269 341 262" fill="none"/>
    ${id === 'aviator' ? '<path d="M232 258 Q248 249 264 258" fill="none" stroke-width="4"/>' : ''}
    <g fill="${id === 'sunglasses' ? '#17232c' : '#c5e7f414'}">${lenses[id]}</g>
    <path d="M181 268 188 261 M273 268 280 261" stroke="#ffffff" stroke-opacity=".55" stroke-width="4"/>
  </g>`;
  return svg.replace('</svg>', `${overlay}</svg>`);
}

export function renderDoctorGlassesChoices({ selectedGlasses, glassesColor, saving, language = 'vi', portrait }) {
  const en = language === 'en';
  const selected = normalizeDoctorGlasses(selectedGlasses);
  return `<section class="doctor-glasses-options" aria-labelledby="doctor-glasses-title"><h3 id="doctor-glasses-title">${en ? 'Doctor glasses' : 'Kính cho Bác sĩ'}</h3>
    <p class="muted">${en ? 'Choose glasses to preview, then save your character to confirm.' : 'Chọn mẫu kính để xem thử. Bấm Lưu nhân vật để xác nhận.'}</p>
    <button type="button" class="doctor-no-glasses" data-glasses="none" aria-pressed="${selected === 'none'}" ${saving ? 'disabled' : ''}>${en ? 'No glasses' : 'Không đeo kính'}</button>
    <div class="doctor-glasses-grid">${doctorGlasses.map(item => `<button type="button" class="doctor-glasses-choice" data-glasses="${item.id}" aria-pressed="${selected === item.id}" ${saving ? 'disabled' : ''}><span class="doctor-glasses-thumbnail">${portrait(item.id)}</span><span>${item[en ? 'en' : 'vi']}</span></button>`).join('')}</div>
    <div class="appearance-color-controls"><label class="doctor-hair-color-button"><input type="color" id="doctor-glasses-color" aria-label="${en ? 'Glasses color' : 'Màu kính'}" value="${normalizeGlassesColor(glassesColor)}" ${saving ? 'disabled' : ''}><span>${en ? 'Glasses color' : 'Màu kính'}</span></label>
    ${renderDefaultColorButton('glassesColor', en, saving)}</div></section>`;
}
