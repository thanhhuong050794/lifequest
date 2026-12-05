import { doctorSkinTones, normalizeDoctorSkin } from './DoctorSkin.js';
import { renderChristmasGarment } from './ChristmasGarments.js';

export const outfitGroups = [
  { vi: 'Cơ bản', en: 'Basic', outfits: [
    { id: 'white-coat', vi: 'Blouse trắng', en: 'White lab coat', shape: 'coat', colors: ['#edf0ec', '#b6c3d0', '#47576b', '#919eaa'] },
    { id: 'ocean-scrubs', vi: 'Scrubs xanh biển', en: 'Ocean scrubs', shape: 'scrubs', colors: ['#518db4', '#2d5473', '#3d718e', '#a8d9e6'] },
    { id: 'mint-cardigan', vi: 'Cardigan bạc hà', en: 'Mint cardigan', shape: 'cardigan', colors: ['#9bcab3', '#f6e7cc', '#5b6454', '#d8edca'] },
    { id: 'city-shirt', vi: 'Sơ mi be', en: 'Beige button-up', shape: 'shirt', colors: ['#e3c9a2', '#f3e5d5', '#746056', '#a48571'] },
    { id: 'plum-hoodie', vi: 'Hoodie tím mận', en: 'Plum hoodie', shape: 'hoodie', colors: ['#946e9d', '#5a4369', '#454257', '#d6add8'] },
  ] },
  { vi: 'Nổi bật', en: 'Standout', outfits: [
    { id: 'chief-physician', vi: 'Trưởng khoa', en: 'Chief physician', shape: 'coat', colors: ['#dae7f1', '#3b536e', '#313849', '#78bac6'] },
    { id: 'field-medic', vi: 'Bác sĩ dã chiến', en: 'Field medic', shape: 'utility', colors: ['#7f9474', '#405749', '#536050', '#e2b982'] },
    { id: 'city-trench', vi: 'Trench coat cổ điển', en: 'City trench', shape: 'trench', colors: ['#bd9264', '#65483b', '#534351', '#edc580'] },
    { id: 'preppy-blazer', vi: 'Blazer học viện', en: 'Academy blazer', shape: 'blazer', colors: ['#426278', '#eee2c5', '#69635c', '#c7a970'] },
    { id: 'weekend-denim', vi: 'Áo khoác denim túi hộp', en: 'Utility denim jacket', shape: 'denim', colors: ['#608ab0', '#edc1ac', '#3f536b', '#e7b765'] },
  ] },
  { vi: 'Bản giới hạn', en: 'Limited edition', outfits: [
    { id: 'aurora-couture', vi: 'Dạ tiệc cực quang', en: 'Aurora couture', shape: 'cape', colors: ['#655ca1', '#a56bb6', '#454273', '#d0f5ec'] },
    { id: 'golden-medic', vi: 'Quân y hoàng gia', en: 'Royal medic', shape: 'royal', colors: ['#a13750', '#f4e4cc', '#422944', '#ffcf70'] },
    { id: 'neon-responder', vi: 'Cấp cứu neon', en: 'Neon responder', shape: 'utility', colors: ['#363852', '#514475', '#353143', '#69f6d9'] },
    { id: 'rose-masquerade', vi: 'Lễ phục Công tước Ngọc Lục Bảo', en: 'Emerald Duke Regalia', shape: 'duke', colors: ['#153d39', '#16796a', '#233638', '#f3ce79'] },
    { id: 'astral-surgeon', vi: 'Bác sĩ tinh tú', en: 'Astral surgeon', shape: 'astral', colors: ['#3c5992', '#37517d', '#314467', '#f6d982'] },
  ] },
];

export const doctorOutfits = outfitGroups.flatMap(group => group.outfits);

export function normalizeDoctorOutfit(id) {
  return doctorOutfits.some(outfit => outfit.id === id) ? id : 'original';
}

const silhouettes = {
  coat: 'M137 318 88 331 57 363 33 496 66 514 51 592 Q66 617 91 625 L116 510 202 510 228 625 Q261 620 284 597 L265 514 290 496 263 365 226 335 182 318 161 342Z',
  scrubs: 'M137 318 91 331 65 357 42 456 88 474 99 442 100 514 Q160 529 222 514 L221 441 234 474 280 456 254 356 228 332 182 318 160 348Z',
  cardigan: 'M135 318 90 332 61 362 38 510 83 524 101 437 95 553 Q157 567 228 553 L221 438 241 524 285 510 261 362 229 332 183 318 160 345Z',
  shirt: 'M137 319 93 333 63 363 40 499 84 518 102 430 103 510 Q159 526 218 510 L220 430 240 518 284 499 261 364 231 335 182 319 160 343Z',
  hoodie: 'M136 319 113 316 89 333 58 365 38 512 83 529 103 447 96 533 Q162 553 227 533 L220 447 242 529 287 512 264 367 231 333 206 316 184 319 160 352Z',
  utility: 'M136 318 91 326 60 363 34 514 80 532 102 452 94 546 229 546 221 449 243 532 288 514 263 364 232 327 184 318 160 347Z',
  trench: 'M136 318 91 329 59 363 32 506 74 526 49 629 Q101 658 159 637 Q221 657 274 627 L252 526 291 506 266 364 231 330 184 318 160 346Z',
  blazer: 'M136 319 92 329 62 361 40 513 83 525 101 448 91 563 146 577 161 562 180 577 236 563 222 448 240 526 284 512 261 361 228 329 184 319 161 346Z',
  denim: 'M134 319 89 334 61 362 38 511 84 532 102 451 97 535 225 535 220 451 239 532 286 511 263 362 230 334 184 319 162 347Z',
  cape: 'M136 318 93 328 62 353 28 465 35 590 18 630 Q72 665 116 619 L130 530 196 530 209 620 Q270 652 304 614 L286 573 294 466 260 356 230 330 185 318 161 341Z',
  royal: 'M136 318 90 329 58 356 37 511 83 526 102 428 86 610 132 635 159 554 190 635 237 610 220 427 240 526 285 510 265 357 232 330 184 318 160 348Z',
  duke: 'M137 316 100 326 57 344 38 391 27 574 20 638 Q67 657 113 620 L138 565 160 529 184 570 215 589 233 567 222 430 245 526 286 510 259 360 230 332 184 316 161 343Z',
  astral: 'M136 318 88 328 53 354 21 461 52 524 81 510 54 614 89 646 130 606 161 547 192 612 237 645 279 615 241 510 269 525 303 461 269 355 232 328 184 318 161 347Z',
};

function stars(points, color) {
  return points.map(([x, y, size]) => `<path transform="translate(${x} ${y}) scale(${size})" d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3Z" fill="${color}" stroke="none"/>`).join('');
}

function renderDetails(outfit) {
  const [, lining, , trim] = outfit.colors;
  const lapels = `<path d="M136 321 110 332 100 359 119 371 106 385 152 448 141 375Z M184 321 211 332 221 359 202 371 215 385 170 448 180 375Z" fill="${trim}"/>`;
  const pockets = `<path d="M107 461h32v30h-32z M184 461h32v30h-32z" fill="${lining}"/><path d="M107 463h32m45 0h32" stroke="${trim}"/>`;
  const belt = `<path d="M101 473 Q156 486 222 473 L228 495 Q157 509 95 495Z" fill="${lining}"/><rect x="147" y="477" width="29" height="27" rx="4" fill="${trim}"/>`;
  const buttons = `<path d="M161 392v62" stroke="${lining}"/><g fill="${trim}"><circle cx="162" cy="409" r="5"/><circle cx="162" cy="434" r="5"/><circle cx="162" cy="459" r="5"/></g>`;
  switch (outfit.id) {
    case 'white-coat':
      return `<path d="M136 332 160 353 185 332 207 508H111Z" fill="${lining}"/>${lapels}<path d="M88 527 74 571 94 581 M235 527 251 577 269 568" fill="none" stroke="${trim}"/>`;
    case 'ocean-scrubs':
      return `<path d="m133 321 27 27 24-27 12 10-36 42-39-41Z" fill="${lining}"/><path d="M188 388h30v23l-15 9-15-9Z" fill="${lining}"/><path d="M193 393h20" stroke="${trim}"/>`;
    case 'mint-cardigan':
      return `<path d="M134 322 160 348 185 322 177 540H141Z" fill="${lining}"/><path d="m129 330 16 205m45-204-14 204 M106 548h105" fill="none" stroke="${trim}"/>${buttons}`;
    case 'city-shirt':
      return `<path d="m135 320 25 26-17 28-28-40Z M185 320l-25 26 18 28 28-40Z" fill="${lining}"/>${buttons}<path d="M192 389h26v23h-26Z" fill="none" stroke="${trim}"/>`;
    case 'plum-hoodie':
      return `<path d="M122 321Q99 361 162 388Q226 359 203 321L183 320 161 350 137 321Z" fill="${lining}"/><path d="m144 378-3 32m37-32 3 32" stroke="${trim}"/><path d="M132 462h59l15 32h-89Z" fill="${lining}"/>`;
    case 'chief-physician':
      return `<path d="M137 329 160 350 185 329 204 505H116Z" fill="${lining}"/>${lapels}${pockets}<path d="M129 348v38q0 22 17 22t17-22v-17q0-10 12-10t12 12v37" fill="none" stroke="#20364f" stroke-width="8"/><circle cx="187" cy="413" r="9" fill="${trim}"/><rect x="193" y="377" width="29" height="21" rx="4" fill="#fff5d7"/><path d="M207 382v10m-5-5h10" stroke="#b44255"/>`;
    case 'field-medic':
      return `<path d="M116 332 160 363 207 333 217 474H105Z" fill="${lining}"/>${pockets}${belt}<path d="m97 333 17 0 96 139-15 13Z" fill="${trim}"/><rect x="188" y="505" width="56" height="52" rx="8" fill="${trim}"/><path d="M216 515v29m-14-14h28" stroke="#864857" stroke-width="8"/>`;
    case 'city-trench':
      return `${lapels}${belt}<path d="m111 380 46 28 52-63M155 509v115" fill="none" stroke="${lining}"/><path d="M57 478l34 13m142 0 34-13" stroke="${trim}" stroke-width="10"/><g fill="${trim}"><circle cx="135" cy="426" r="6"/><circle cx="188" cy="426" r="6"/><circle cx="135" cy="451" r="6"/><circle cx="188" cy="451" r="6"/></g>`;
    case 'preppy-blazer':
      return `<path d="M136 321 160 344 184 321 179 478H141Z" fill="${lining}"/>${lapels}<path d="m139 347 22 9 21-9v22l-21-9-22 9Z" fill="#813e58"/>${pockets}<path d="M197 397h20v20l-10 6-10-6Z" fill="${trim}"/><path d="M102 552l44 14m33 0 44-14" stroke="${trim}"/>`;
    case 'weekend-denim':
      return `<path d="M133 326 161 349 186 325 175 528h-31Z" fill="${lining}"/>${pockets}<path d="m132 332-15 55 22 8m50-63 15 55-24 8M61 488l28 12m146 0 29-12M101 525h120" fill="none" stroke="${trim}" stroke-dasharray="5 4"/><path d="M107 397h26v23l-13 7-13-7Z M194 397h26v23l-13 7-13-7Z" fill="${trim}"/>`;
    case 'aurora-couture':
      return `<path d="M95 335 64 366 38 478 49 604 80 626 124 525 201 525 243 621 284 608 273 482 257 369 227 334 185 323 160 356 137 323Z" fill="${lining}"/><path d="m115 349 46 34 48-34 11 94-26 84h-65l-28-84Z" fill="#403c77"/><path d="m58 569 28-164 40-49m70 0 42 49 31 164m-137-57 29-106 31 106" stroke="${trim}" fill="none"/>${stars([[160,381,1.4],[94,382,.8],[227,382,.8],[72,514,.8],[250,514,.8],[53,590,.7],[273,584,.7],[160,472,1]], trim)}<path d="M91 374 Q162 445 233 374 M91 390 Q162 471 233 390" stroke="${trim}" fill="none"/>`;
    case 'golden-medic':
      return `<path d="M137 324 160 346 182 324 181 488h-40Z" fill="${lining}"/>${lapels}${belt}<path d="m76 354 44-20 3 28-49 11Z M246 354l-42-20-4 28 49 11Z" fill="${trim}"/><path d="M113 375 Q147 410 205 391 M109 391 Q147 435 205 407 M104 521l-6 82 28 18 27-70m67-30 7 82-29 18-27-70" stroke="${trim}" fill="none"/><path d="m195 381 12 7 11-7-4 19 7 10-14 8-14-8 7-10Z" fill="${trim}"/><path d="M207 398v11m-5-6h10" stroke="#8b384e"/>`;
    case 'neon-responder':
      return `${pockets}${belt}<path d="m93 337 35 8-15 39-31 4Zm139 0-34 8 15 39 29 4ZM41 491l46 17m149 0 46-17m-181 34h122" fill="${trim}" stroke="${trim}"/><path d="M146 366h33l15 15v34l-16 15h-33l-16-15v-34Z" fill="#212333" stroke="${trim}"/><path d="M138 399h11l7-15 10 27 6-12h13" fill="none" stroke="${trim}"/><rect x="208" y="497" width="43" height="58" rx="8" fill="${lining}" stroke="${trim}"/><path d="M217 512h25m-25 9h25m-25 9h25" stroke="${trim}"/>`;
    case 'rose-masquerade':
      return `<path d="M60 349 111 339 101 479 103 602Q79 632 36 630L49 489Z" fill="${lining}" stroke="${trim}"/>
        <path d="M61 374Q83 411 59 550Q56 583 48 608M84 380Q94 466 76 565Q69 594 61 605" stroke="#90c7a9" stroke-width="3" fill="none"/>
        <path d="M48 619Q79 619 97 596M52 570q23 2 32-22-23-2-32 22Zm6-43q24-2 28-24-22 2-28 24Zm7-44q21-3 24-24-20 3-24 24Z" stroke="${trim}" stroke-width="3" fill="none"/>
        <path d="M133 323 161 346 186 322 193 367 160 404 128 367Z" fill="#f5ead3"/>
        <path d="m128 329 28 25-17 22-20-29Zm60 0-23 26 14 20 21-30Z" fill="#1d5751" stroke="${trim}" stroke-width="4"/>
        <path d="m149 361 12 7 13-7-2 18-11-6-11 6Z" fill="#ba6a4b" stroke-width="3"/>
        <path d="m100 341 20 1 4 25-44 14-19-11 8-15Zm119 0-19 1-4 25 44 14 19-11-9-15Z" fill="${trim}"/>
        <path d="m73 370 3 14m9-17 3 14m9-18 3 14m126-14-3 15m14-11-4 15m15-11-5 14" stroke="${trim}" stroke-width="4"/>
        <path d="M111 385Q149 444 201 384M110 399Q153 467 199 398" stroke="${trim}" stroke-width="4" fill="none"/>
        <path d="M195 381 210 387 210 408 195 421 181 408 181 387Z" fill="${trim}"/>
        <path d="m195 388 8 11-8 13-8-13Z" fill="#79ffd1" stroke-width="3"/>
        <path d="m115 406 13-10 80 89-14 13Z" fill="#71ae9a" stroke="${trim}" stroke-width="3"/>
        <path d="M111 481Q159 492 220 481L223 499Q156 510 108 498Z" fill="#1e282b" stroke="${trim}" stroke-width="3"/>
        <path d="M149 480h27v24h-27Z" fill="${trim}"/><path d="m162 484 8 8-8 8-8-8Z" fill="#6ce8b4" stroke-width="2"/>
        <path d="M175 514q13 33 38 58l9-13m-113 40q18-24 26-52m110-45 32-13m-29 23 31-13" fill="none" stroke="${trim}" stroke-width="4"/>
        ${stars([[68,428,.7],[62,579,.75],[76,600,.9],[127,463,.55],[197,466,.55],[208,539,.68]], '#ffeab2')}`;
    case 'astral-surgeon':
      return `<path d="M95 337 134 328 161 354 187 328 230 337 252 375 218 475 243 591 237 624 199 595 161 523 121 595 86 623 79 587 102 475 72 375Z" fill="${lining}"/><path d="m93 344 68 37 68-37m-149 40 45 58-28 141m147-199-46 58 28 141" fill="none" stroke="${trim}"/><path d="M68 484l25 15m137 0 26-15" stroke="${trim}" stroke-width="10"/><path d="M150 394q-16 18 0 37 16 15 33-4-27 5-33-33Z" fill="${trim}"/>${stars([[165,413,.8],[75,395,.7],[248,395,.7],[114,509,.7],[209,514,.7],[106,567,1],[216,567,1],[161,493,.8]], trim)}<path d="M112 509 161 493 209 514 M106 568l17-27 18-13m75 39-17-27-18-12" stroke="${trim}" stroke-width="2" fill="none"/>`;
  }
}

export function renderDoctorOutfit(id, skinId, christmas, uniformBody) {
  const skin = doctorSkinTones.find(tone => tone.id === normalizeDoctorSkin(skinId)).color;
  if (uniformBody) return uniformBody(skin);
  if (christmas) return renderChristmasGarment(christmas, skin);
  const outfit = doctorOutfits.find(item => item.id === id);
  if (!outfit) return '';
  const [cloth, lining, trousers, trim] = outfit.colors;
  const shortSleeves = outfit.shape === 'scrubs';
  return `<g data-doctor-outfit="${id}" transform="translate(95 25)" stroke="#14131b" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M107 493 218 493 222 684 183 691 161 568 145 691 104 689Z" fill="${trousers}"/>
    <path d="M106 682q17-9 40 1l4 16q1 11-13 12h-31q-13-1-8-12Z M183 682q25-10 40 1l9 18q4 10-9 12h-34q-13-1-12-11Z" fill="#262332"/>
    <path d="M109 697h30m48 0h33" stroke="${trim}" stroke-width="3"/>
    <path d="M137 306h44v41l-21 18-23-18Z" fill="${skin}"/>
    <path d="${shortSleeves ? 'M73 405 109 418 83 528q-5 26-27 17-15-8-9-30Z M250 405 214 418 241 528q5 26 27 17 15-8 9-30Z' : 'M46 493 77 503 73 537q-6 20-22 11-13-7-10-26Z M277 493 245 503 250 537q6 20 23 11 13-7 10-26Z'}" fill="${skin}"/>
    <path d="${silhouettes[outfit.shape]}" fill="${cloth}"/>
    <path d="M87 366 99 399 83 482 M234 366l-12 33 16 83" fill="none" stroke="${lining}" stroke-opacity=".7" stroke-width="4"/>
    ${renderDetails(outfit)}
  </g>`;
}

export function renderDoctorOutfitChoices({ selectedOutfit, saving, language }) {
  const locale = language === 'en' ? 'en' : 'vi';
  const en = locale === 'en';
  const selected = normalizeDoctorOutfit(selectedOutfit);
  return `<section class="doctor-outfit-options" aria-labelledby="doctor-outfit-title">
    <h3 id="doctor-outfit-title">${en ? 'Doctor outfits' : 'Quần áo Bác sĩ'}</h3>
    <p class="muted">${en ? 'Choose an outfit to preview. Confirm with Save character.' : 'Chọn một bộ để xem thử. Bấm Lưu nhân vật để xác nhận.'}</p>
        <button type="button" class="doctor-no-glasses" data-outfit="original" aria-pressed="${selected === 'original'}" ${saving ? 'disabled' : ''}>${en ? 'Original outfit' : 'Trang phục nguyên bản'}</button>
        ${outfitGroups.map(group => `<h4>${group[locale]}</h4><div class="doctor-outfit-grid">${group.outfits.map(outfit => `<button type="button" class="doctor-outfit-choice" data-outfit="${outfit.id}" aria-pressed="${selected === outfit.id}" ${saving ? 'disabled' : ''}><svg aria-hidden="true" viewBox="108 345 294 400">${renderDoctorOutfit(outfit.id)}</svg><span>${outfit[locale]}</span></button>`).join('')}</div>`).join('')}
  </section>`;
}
