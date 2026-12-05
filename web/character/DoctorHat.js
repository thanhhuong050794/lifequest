import { renderDefaultColorButton } from './DefaultAppearanceColors.js';
export const doctorHats = [
  { id: 'medical', vi: 'Mũ bác sĩ', en: 'Medical cap' },
  { id: 'baseball', vi: 'Mũ lưỡi trai', en: 'Baseball cap' },
  { id: 'beret', vi: 'Mũ beret', en: 'Beret' },
  { id: 'beanie', vi: 'Mũ len', en: 'Beanie' },
  { id: 'bucket', vi: 'Mũ bucket', en: 'Bucket hat' },
  { id: 'fedora', vi: 'Mũ phớt', en: 'Fedora' },
  { id: 'wizard', vi: 'Mũ phù thủy', en: 'Wizard hat' },
];
export const defaultHatColor = '#58bfdf';
export function normalizeDoctorHat(id) {
  return id === 'none' || doctorHats.some(hat => hat.id === id) ? id : 'medical';
}
export function normalizeHatColor(color) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : defaultHatColor;
}
export function usesOriginalDoctorCap(id, color) {
  return normalizeDoctorHat(id) === 'medical' && normalizeHatColor(color) === defaultHatColor;
}

const shapes = {
  medical: '<path d="M151 119 Q248 104 350 119 L363 198 336 178 175 172 149 207Z"/><path d="M243 117 H309 L251 171 188 172Z" fill="#f5faf8" stroke="none"/>',
  baseball: '<path d="M140 173 Q141 82 250 80 Q345 83 350 171Z"/><path d="M139 170 Q254 153 351 171 L395 205 Q331 219 267 190 L141 198Z"/><path d="M248 90 Q270 120 268 162" fill="none" stroke-opacity=".35" stroke-width="5"/>',
  beret: '<path d="M137 166 Q100 134 155 100 Q222 56 315 89 Q376 108 352 150 L326 179 157 184Z"/><path d="M157 170 Q239 150 332 164 L331 186 Q240 173 156 197Z"/><path d="M247 85 250 66" fill="none"/>',
  beanie: '<path d="M145 167 Q146 64 247 68 Q348 63 350 167Z"/><path d="M143 158 Q249 142 352 160 L355 204 Q248 186 141 204Z"/><circle cx="248" cy="51" r="22"/><path d="M166 174 V188 M190 169 V184 M214 167 V181 M241 166 V180 M268 167 V181 M295 170 V184 M328 175 V190" fill="none" stroke-opacity=".35" stroke-width="4"/>',
  bucket: '<path d="M168 93 Q247 76 323 97 L343 169 148 170Z"/><path d="M148 158 Q244 172 343 158 L380 211 Q246 231 116 210Z"/><path d="M171 135 Q250 123 326 138" fill="none" stroke-opacity=".35" stroke-width="5"/>',
  fedora: '<path d="M169 171 178 80 Q213 65 246 88 Q278 62 317 81 L334 171Z"/><path d="M164 142 Q248 159 335 140 L338 172 161 173Z" fill="#272522"/><path d="M120 175 Q246 192 376 171 L389 194 Q253 225 109 195Z"/>',
  wizard: '<path d="M158 174 Q185 93 250 40 Q278 31 305 49 L285 63 Q307 100 340 174Z"/><path d="M155 154 Q247 174 341 154 L348 181 150 182Z" fill="#d0ae64"/><path d="M111 182 Q247 202 380 177 L391 202 Q252 239 100 204Z"/><path d="M245 83 250 94 262 96 253 105 255 118 244 111 233 117 235 104 226 95 239 94Z" fill="#f3d68a" stroke-width="3"/>',
};

export function applyDoctorHat(svg, hatId, hatColor) {
  const id = normalizeDoctorHat(hatId);
  if (usesOriginalDoctorCap(id, hatColor)) return svg;
  if (id === 'none') return svg.replace('<svg ', '<svg data-doctor-hat="none" ');
  const color = normalizeHatColor(hatColor);
  const hat = `<g data-doctor-hat="${id}" data-hat-color="${color}" fill="${color}" stroke="#101010" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">${shapes[id]}</g>`;
  return svg.replace('</svg>', `${hat}</svg>`);
}

export function renderDoctorHatChoices({ selectedHat, hatColor, saving, language = 'vi', portrait }) {
  const en = language === 'en';
  const selected = normalizeDoctorHat(selectedHat);
  return `<section class="doctor-hat-options" aria-labelledby="doctor-hat-title"><h3 id="doctor-hat-title">${en ? 'Doctor hats' : 'Mũ cho Bác sĩ'}</h3>
    <p class="muted">${en ? 'Choose a hat to preview, then save your character to confirm.' : 'Chọn mẫu mũ để xem thử. Bấm Lưu nhân vật để xác nhận.'}</p>
    <button type="button" class="doctor-no-glasses" data-hat="none" aria-pressed="${selected === 'none'}" ${saving ? 'disabled' : ''}>${en ? 'No hat' : 'Không đội mũ'}</button>
    <div class="doctor-hat-grid">${doctorHats.map(hat => `<button type="button" class="doctor-hat-choice" data-hat="${hat.id}" aria-pressed="${selected === hat.id}" ${saving ? 'disabled' : ''}><span class="doctor-hat-thumbnail">${portrait(hat.id)}</span><span>${hat[en ? 'en' : 'vi']}</span></button>`).join('')}</div>
    <div class="appearance-color-controls"><label class="doctor-hair-color-button"><input type="color" id="doctor-hat-color" aria-label="${en ? 'Hat color' : 'Màu mũ'}" value="${normalizeHatColor(hatColor)}" ${saving ? 'disabled' : ''}><span>${en ? 'Hat color' : 'Màu mũ'}</span></label>
    ${renderDefaultColorButton('hatColor', en, saving)}</div></section>`;
}
