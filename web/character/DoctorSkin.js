export const doctorSkinTones = [
  { id: 'original', color: '#cb927b', vi: 'Nguyên bản', en: 'Original' },
  { id: 'deep', color: '#6c4037', vi: 'Nâu sâu', en: 'Deep brown' },
  { id: 'dark', color: '#80503f', vi: 'Nâu đậm', en: 'Dark brown' },
  { id: 'bronze', color: '#985b3b', vi: 'Đồng', en: 'Bronze' },
  { id: 'brown', color: '#ad7250', vi: 'Nâu', en: 'Brown' },
  { id: 'tan', color: '#bf8863', vi: 'Rám nắng', en: 'Tan' },
  { id: 'warm', color: '#cf9779', vi: 'Ấm', en: 'Warm' },
  { id: 'peach', color: '#e5aa8e', vi: 'Đào', en: 'Peach' },
  { id: 'golden', color: '#e9b485', vi: 'Vàng ấm', en: 'Golden' },
  { id: 'beige', color: '#edc3a3', vi: 'Be', en: 'Beige' },
  { id: 'rose', color: '#f1c1b3', vi: 'Hồng', en: 'Rose' },
  { id: 'light', color: '#f4d1bb', vi: 'Sáng', en: 'Light' },
  { id: 'ivory', color: '#f8dfcc', vi: 'Ngà', en: 'Ivory' },
  { id: 'fair', color: '#fae7dc', vi: 'Sáng hồng', en: 'Fair rose' },
  { id: 'porcelain', color: '#fff0e4', vi: 'Sứ', en: 'Porcelain' },
];

export function normalizeDoctorSkin(id) {
  return doctorSkinTones.some(tone => tone.id === id) ? id : 'original';
}

let skinSequence = 0;
export function applyDoctorSkin(svg, toneId) {
  const id = normalizeDoctorSkin(toneId);
  if (id === 'original') return svg;
  const tone = doctorSkinTones.find(item => item.id === id);
  const filter = `doctor-skin-${++skinSequence}`;
  const rgb = tone.color.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
  // The mask selects warm skin pixels in the original bitmap, before hair layers.
  // Preserve source shading and dark outlines; clothes, eyes and cap are excluded.
  const matrix = rgb.map(channel => `${channel / .79} 0 0 0 0`).join(' ');
  const definition = `<defs><filter id="${filter}" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 8 -8 0 0 -0.35" result="skin-mask"/><feColorMatrix in="SourceGraphic" type="matrix" values="${matrix} 0 0 0 1 0" result="skin-tint"/><feComposite in="skin-tint" in2="skin-mask" operator="in" result="skin"/><feComposite in="SourceGraphic" in2="skin-mask" operator="out" result="rest"/><feComposite in="skin" in2="rest" operator="over"/></filter></defs>`;
  return svg.replace(/<svg\b([^>]*>)/, `<svg data-doctor-skin="${id}"$1${definition}`)
    .replace(/<image\b([^>]*?)\/>/g, (tag, attributes) => attributes.includes('filter=') ? tag : `<image${attributes} filter="url(#${filter})"/>`)
    .replace('fill="#cb927b"', `fill="${tone.color}"`);
}

export function renderDoctorSkinChoices({ selectedSkin, saving, language = 'vi' }) {
  const selected = normalizeDoctorSkin(selectedSkin);
  const en = language === 'en';
  return `<section class="doctor-skin-options" aria-labelledby="doctor-skin-title"><h3 id="doctor-skin-title">${en ? 'Skin tone' : 'Màu da'}</h3>
    <p class="muted">${en ? 'Choose a tone to preview on your Doctor.' : 'Chọn một tông màu để xem thử trên Bác sĩ.'}</p>
    <div class="doctor-skin-grid">${doctorSkinTones.map(tone => `<button type="button" class="doctor-skin-choice" data-skin="${tone.id}" aria-label="${tone[en ? 'en' : 'vi']}" title="${tone[en ? 'en' : 'vi']}" aria-pressed="${selected === tone.id}" ${saving ? 'disabled' : ''}><span class="doctor-skin-swatch" style="background:${tone.color}">${selected === tone.id ? '<span aria-hidden="true">✓</span>' : ''}</span><span>${tone[en ? 'en' : 'vi']}</span></button>`).join('')}</div></section>`;
}
