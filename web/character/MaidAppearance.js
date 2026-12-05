import { cinderellaChoices, normalizeCinderellaAppearance } from './CinderellaAppearance.js';
import { renderChristmasGarment } from './ChristmasGarments.js';

export const maidPreset = 'candyMaid';
export const maidSetting = 'character_candy_maid_appearance';
const original = { id: 'original', vi: 'Nguyên bản', en: 'Original' };

const outfitGroups = [
  { vi: 'Cơ bản', en: 'Basic', outfits: [
    { id: 'cream-apron', vi: 'Tạp dề kem', en: 'Cream apron', color: '#a9725c', trim: '#f5e4c8', shape: 'apron' },
    { id: 'mint-day', vi: 'Váy bạc hà', en: 'Mint day dress', color: '#559680', trim: '#d6f5db', shape: 'pleated' },
    { id: 'blue-pinafore', vi: 'Yếm xanh', en: 'Blue pinafore', color: '#466986', trim: '#c5dbee', shape: 'pinafore' },
    { id: 'linen-dress', vi: 'Váy linen', en: 'Linen dress', color: '#aa835b', trim: '#f3dfb9', shape: 'linen' },
    { id: 'rose-cardigan', vi: 'Cardigan hồng', en: 'Rose cardigan', color: '#ac667b', trim: '#f8d2dc', shape: 'cardigan' },
  ] },
  { vi: 'Nổi bật', en: 'Standout', outfits: [
    { id: 'tea-room', vi: 'Hầu gái phòng trà', en: 'Tea room maid', color: '#725687', trim: '#f5ddea', shape: 'tea', detail: 'M69 258h18v13H72Zm23 0h18l-3 13H92Z' },
    { id: 'velvet-cafe', vi: 'Váy nhung cà phê', en: 'Velvet café dress', color: '#813b58', trim: '#f5c785', shape: 'velvet', detail: 'M68 266l4-6 4 6-4 6Zm28 4 4-6 4 6-4 6Zm21-4 4-6 4 6-4 6Z' },
    { id: 'garden-lace', vi: 'Váy ren vườn xuân', en: 'Garden lace dress', color: '#468b74', trim: '#fff0c3', shape: 'ruffle', detail: 'M70 271q9-15 14-5-3 12-14 5Zm23 9q9-15 14-5-3 12-14 5Zm18-14q9-15 14-5-3 12-14 5Z' },
    { id: 'chocolate-coat', vi: 'Áo choàng sô-cô-la', en: 'Chocolate coat dress', color: '#875843', trim: '#efd1a4', shape: 'coat', detail: 'M73 252h6v6h-6Zm30 0h6v6h-6Zm-30 15h6v6h-6Zm30 0h6v6h-6Z' },
    { id: 'berry-uniform', vi: 'Đồng phục dâu rừng', en: 'Wild berry uniform', color: '#926093', trim: '#ffccdf', shape: 'pinafore', detail: 'M73 273q-11-11-3-14l4 3q8-7 11-1-2 8-12 12Zm32 0q-11-11-3-14l4 3q8-7 11-1-2 8-12 12Z' },
  ] },
  { vi: 'Bản giới hạn', en: 'Limited edition', outfits: [
    { id: 'sugar-gala', vi: 'Pháp sư Pha Lê', en: 'Crystal magical girl', color: '#4a70bb', trim: '#d9f4ff', shape: 'ball' },
    { id: 'rose-patisserie', vi: 'Công chúa Hoa Đường', en: 'Sugar blossom princess', color: '#bc5d94', trim: '#ffe8ef', shape: 'tiers' },
    { id: 'caramel-opera', vi: 'Lolita Caramel cổ điển', en: 'Classic caramel Lolita', color: '#a76536', trim: '#ffe5a7', shape: 'train' },
    { id: 'mint-masquerade', vi: 'Kimono Bạc Hà', en: 'Mint kimono dress', color: '#258878', trim: '#ffe5a0', shape: 'draped' },
    { id: 'moonlight-pearls', vi: 'Gothic Ngọc Trai', en: 'Gothic pearl Lolita', color: '#403653', trim: '#ebddff', shape: 'pearl' },
  ] },
];

const choices = {
  hair: [original,
    { id: 'peach-bob', vi: 'Bob hồng đào', en: 'Peach bob', color: '#e5918d' },
    { id: 'cocoa-waves', vi: 'Tóc xoăn ca cao', en: 'Cocoa waves', color: '#935b4c' },
    { id: 'lavender-bun', vi: 'Búi cao oải hương', en: 'Lavender bun', color: '#8a719f' },
    { id: 'honey-tail', vi: 'Đuôi ngựa mật ong', en: 'Honey ponytail', color: '#cf9a50' },
    { id: 'berry-braids', vi: 'Tóc tết dâu rừng', en: 'Berry braids', color: '#a95579' },
    { id: 'cherry-buns', vi: 'Búi đôi anh đào', en: 'Cherry double buns', color: '#af5165' }],
  skin: cinderellaChoices.skin,
  glasses: cinderellaChoices.glasses,
  hat: [{ ...original, vi: 'Kẹp kẹo nguyên bản', en: 'Original candy clips' },
    { id: 'lace-cap', vi: 'Mũ ren hầu gái', en: 'Lace maid cap', color: '#fff0ed', detail: 'M38 87Q34 75 49 70Q44 56 61 54Q62 43 78 47Q89 38 100 47Q118 43 122 56Q139 55 137 69Q153 75 146 87Q92 68 38 87Z' },
    { id: 'berry-beret', vi: 'Beret dâu rừng', en: 'Berry beret', color: '#ad537b', detail: 'M42 80Q17 66 51 48Q88 28 120 45Q152 55 144 74L136 83Q85 73 42 80Z' },
    { id: 'satin-bow', vi: 'Nơ satin', en: 'Satin bow', color: '#649a9b', detail: 'M82 66Q52 38 42 57Q32 79 80 78L72 96 91 89 102 96 99 77Q140 83 142 61Q140 40 101 66Z' },
    { id: 'pearl-tiara', vi: 'Vương miện ngọc trai', en: 'Pearl tiara', color: '#f7d891', detail: 'M44 75l-7-24 25 8 14-16 14 8 13-8 15 16 27-8-7 24Q90 65 44 75Z' },
    { id: 'tea-bonnet', vi: 'Mũ bonnet phòng trà', en: 'Tea room bonnet', color: '#c99bb5', detail: 'M36 91Q22 67 51 50Q92 26 131 50Q156 67 144 91L131 85Q124 62 91 61Q59 62 49 84Z' },
    { id: 'sugar-crown', vi: 'Vương miện đường', en: 'Sugar crown', color: '#aad6ed', detail: 'M48 73 39 48 67 58 89 33 111 58 140 48 131 73Z' }],
  outfit: [original, ...outfitGroups.flatMap(group => group.outfits)],
};

export const maidProfile = {
  choices, outfitGroups, names: { vi: 'Hầu gái', en: 'Maid' },
  skinColor: '#ef7198', hairColor: '#f8a5bb', hatColor: '#f45b80',
};

export function normalizeMaidAppearance(appearance) {
  return normalizeCinderellaAppearance(appearance, choices);
}

export function readMaidAppearance(value) {
  try {
    return normalizeMaidAppearance(JSON.parse(value));
  } catch {
    return normalizeMaidAppearance();
  }
}

const sprite = '<image href="/assets/wardrobe/character-lineup-transparent.png" x="-210.5" y="-12.5" width="962.5" height="408.5"/>';
const dressShapes = {
  apron: 'M71 222h38l29 61q-46 27-96 0Z',
  pleated: 'M69 222h42l32 66-15 6-12-3-12 7-15-4-15 4-11-7-13 3-13-6Z',
  pinafore: 'M69 222h42l27 66q-48 21-96 0Z',
  cardigan: 'M70 222h40l31 61q-52 25-102 0Z',
  linen: 'M69 222h42l23 79q-47 19-88 0Z',
  velvet: 'M72 222h36l15 68q-33 21-67 0Z',
  tea: 'M68 222h44l33 66q-49 27-110 0Z',
  ruffle: 'M67 222h46l37 65q-13 18-27 13-10 11-31 6-16 6-29-6-14 5-31-13Z',
  coat: 'M69 222h42l29 74-24 8-26-11-26 11-25-8Z',
  ball: 'M67 222h46q22 21 30 55l29 67q-42 22-82 10-40 12-82-10l30-67q9-33 29-55Z',
  tiers: 'M68 222h44q31 31 40 64l21 56q-14 19-30 12-15 12-32 4-21 13-41 0-18 8-33-4-17 7-30-12l22-56q9-34 39-64Z',
  train: 'M69 222h42q22 15 31 53l32 63q-20 27-72 18-58 21-89-10l28-65q10-36 28-59Z',
  draped: 'M68 222h44q24 20 33 54l23 66q-31 25-79 14-48 11-79-14l24-66q10-36 34-54Z',
  pearl: 'M70 222h39q11 17 30 52l34 67q-23 24-80 18-50 13-84-18l32-67q8-31 29-52Z',
};
const galaStart = outfitGroups[2].outfits;

function tailoring(id, color, trim) {
  const stitch = (d, width = 2.5) => `<path d="${d}" fill="none" stroke="${trim}" stroke-width="${width}"/>`;
  const fabric = (d, fill = trim) => `<path d="${d}" fill="${fill}"/>`;
  const gem = (x, y, size = 6) => fabric(`M${x} ${y-size}l${size} ${size}-${size} ${size}-${size}-${size}Z`);
  const dots = (points, radius = 2.4) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${trim}" stroke="none"/>`).join('');
  switch (id) {
    case 'cream-apron':
      return fabric('M75 228h30l13 53q-27 14-56 0Z') + fabric('M68 257h16v12H70Z', color) + stitch('M54 283q35 16 72 0');
    case 'mint-day':
      return stitch('M76 229l-17 54m25-53-5 57m17-57 5 57m4-57 17 53M47 284q39 19 85 0')
        + fabric('M73 177q8 12 17 13 10-2 17-13l4 9-11 12H79l-10-12Z');
    case 'blue-pinafore':
      return fabric('M65 177h10l5 24h-9Zm40 0h10l-6 24h-9Z')
        + fabric('M77 248h26v18l-13 6-13-6Z') + stitch('M79 252h22M53 284q38 13 75 0');
    case 'linen-dress':
      return stitch('M83 229l-14 69m27-69 14 69M51 294q39 13 78 0')
        + fabric('M76 177l14 11 14-11 4 6-18 13-17-13Z');
    case 'rose-cardigan':
      return stitch('M90 178v48M60 201l10 3m50-3-10 3M52 280q36 18 75 0')
        + dots([[90,189],[90,198],[90,207],[90,216]]) + fabric('M69 245h13v11H71Zm30 0h13l-2 11H99Z');
    case 'tea-room':
      return fabric('M77 230h25l20 55q-33 12-64 0Z') + fabric('M67 253h16v14H70Zm31 0h16l-3 14H98Z', color)
        + stitch('M45 288q44 24 90 0M52 281q35 20 75 0M73 179q15 27 34 0')
        + dots([[52,287],[62,292],[74,296],[88,298],[102,297],[115,293],[126,288]]);
    case 'velvet-cafe':
      return fabric('M65 178l15 5 10 10 10-10 15-5-8 21H74Z')
        + stitch('M66 286q24 12 49 0M74 236q16 16 32 0M81 252v28m18-28v28')
        + gem(90,250) + gem(90,270,4);
    case 'garden-lace':
      return stitch('M43 282q47 25 94 0M53 269q36 20 74 0M66 274q11-15 14-34m34 34q-11-15-14-34')
        + fabric('M65 250q-10-6-7-14 10 2 7 14Zm49 0q10-6 7-14-10 2-7 14Z') + dots([[63,274],[74,280],[106,280],[118,274]],3);
    case 'chocolate-coat':
      return fabric('M63 176l15 3 12 13-8 15-15-14Zm54 0-15 3-12 13 8 15 15-14Z')
        + stitch('M90 233v59m-28-43h12m32 0h12M47 292l17 7 26-10 27 10 16-7') + dots([[77,252],[103,252],[77,267],[103,267]]);
    case 'berry-uniform':
      return fabric('M73 177l17 13 17-13 6 10-23 15-23-15Z') + stitch('M67 238l12 15h23l12-15M53 283q38 15 75 0')
        + fabric('M82 228l8 5 9-5 7 9-16 5-15-5Z');
    case 'sugar-gala':
      return fabric('M49 186q7-13 21-7l-4 21-20 4Zm82 0q-7-13-21-7l4 21 20 4Z')
        + fabric('M84 233Q45 213 39 231Q35 254 83 248L70 270 90 260 110 270 97 248Q145 254 141 231Q135 213 97 233Z', '#acc6fa')
        + fabric('M60 265q31 34 60 0l27 68q-27 16-57 7-32 9-56-7Z', '#365490')
        + gem(90,239,9) + gem(90,305,12) + gem(58,288,6) + gem(122,288,6)
        + stitch('M19 338q37 15 71 11 35 5 71-11M29 326q32 17 61 9 30 7 61-9M54 308l15-16 21 13 21-13 15 16') + dots([[42,313],[67,318],[113,318],[138,313]]);
    case 'rose-patisserie':
      return fabric('M53 186q-6-16 15-11l5 13-9 14-19-4Zm74 0q6-16-15-11l-5 13 9 14 19-4Z', '#f6a9c7')
        + fabric('M76 225h28l17 101q-31 31-62 0Z', '#f4a9c5')
        + fabric('M49 258q41 32 82 0l9 20q-51 37-100 0Zm-11 42q51 35 104 0l8 18q-59 43-121 0Z', '#d576a5')
        + stitch('M47 274q44 28 87 0M34 312q54 34 112 0M19 338q35 17 71 14 37 3 72-14')
        + fabric('M90 232q-17-17-25-8-6 13 20 13l-10 13 15-8 15 8-10-13q26 0 20-13-8-9-25 8Z')
        + dots([[46,282],[57,289],[70,295],[111,295],[123,289],[135,282],[39,322],[56,330],[125,330],[143,322]],3);
    case 'caramel-opera':
      return fabric('M75 176q7 19 15 20 11-4 16-20l8 10-9 19H75l-8-19Z')
        + fabric('M74 230h31l26 117q-40 13-85 3Z', '#c98e52')
        + fabric('M68 232q5 52-36 110l-15 3q15-50 25-69 9-31 26-44Zm44 0q-7 58 32 111l24-5-28-65q-10-31-28-41Z', '#75452f')
        + stitch('M24 340q35 18 69 8 42 1 65-12M65 275q10-17 25-17t25 17M66 310q13-21 24-21t24 21M70 329q8-15 20-15t20 15',3)
        + gem(90,252) + gem(90,281) + gem(90,311) + dots([[55,293],[125,293],[52,320],[128,320]],3);
    case 'mint-masquerade':
      return fabric('M57 181l14-5 47 21-14 13-42-16Zm66 0-13-5-42 32 11 10 41-24Z', '#a8d9ad')
        + fabric('M51 187L28 253q17 16 45-8l-7-47Zm78 0 23 66q-17 16-45-8l7-47Z', '#49a992')
        + fabric('M66 226h48l4 18q-27 10-56 0Z') + fabric('M80 242h21l9 88-14 12-8-55-10 51-12-9Z', '#70bb9b')
        + stitch('M33 249q17 5 33-9m80 9q-17 5-33-9M25 337q34 20 64 13 32 7 66-13M53 269q-18 27-17 47m92-47q18 27 17 47')
        + gem(90,236,8) + dots([[48,286],[44,299],[39,312],[132,286],[136,299],[141,312]],3);
    case 'moonlight-pearls':
      return fabric('M51 178l25 1 14 12 14-12 25-1 8 16-13 4-12-5-11 13H79l-11-13-12 5-13-4Z', '#6d5087')
        + fabric('M79 228h22l22 115q-32 21-68 1Z', '#80609a')
        + fabric('M66 231q-1 69-49 107l26 9 16-12 10-42 9-61Zm47 0q1 69 49 107l-26 9-16-12-10-42-9-61Z', '#241e34')
        + stitch('M17 339q29 29 73 14 43 15 73-14M26 331q29 22 64 13 35 9 63-13M68 183q21 19 44 0M63 277q27 26 54 0M57 303q33 27 66 0')
        + gem(90,242) + gem(90,315,9) + dots([[65,279],[76,286],[90,290],[104,286],[115,279],[59,305],[70,313],[110,313],[121,305]],3);
    default:
      return '';
  }
}

function renderDress(outfit, skin) {
  const { id, color, trim, shape, detail } = outfit;
  const gala = galaStart.some(item => item.id === outfit.id);
  return `<g data-maid-outfit="${id}" stroke="#382333" stroke-width="3" stroke-linejoin="round">
    ${gala ? '' : `<path d="M62 286h19v55H64Zm37 0h19l-5 55H98Z" fill="${skin}"/><path d="M64 335h18l2 13q-10 8-23 0Zm34 0h18l3 13q-11 8-23 0Z" fill="${color}"/>`}
    <path d="${dressShapes[shape]}" fill="${color}"/>
    <path d="M71 175h37l19 14-9 21-10 17H72l-11-17-8-21Z" fill="${color}"/>
    <path d="M73 175q16 16 34 0l-7 20H80Z" fill="${trim}"/>
    <path d="M67 226q23 10 46 0" fill="none" stroke="${trim}" stroke-width="4"/>
    ${tailoring(id, color, trim)}
    ${detail ? `<path d="${detail}" fill="${trim}" stroke-width="1"/>` : ''}
    <g data-maid-arms stroke-linecap="round">
      <path d="M70 176Q57 176 51 186Q44 198 46 217Q47 225 54 228L64 215 61 202 72 182Z" fill="${color}"/>
      <path d="M110 176Q123 176 129 186Q136 198 134 217Q133 225 126 228L116 215 119 202 108 182Z" fill="${color}"/>
      <path d="M56 207Q61 206 69 209L81 217Q73 231 63 235Q56 239 51 232Q45 225 49 219Z" fill="#fffaf5"/>
      <path d="M124 207Q119 206 111 209L99 217Q107 231 117 235Q124 239 129 232Q135 225 131 219Z" fill="#fffaf5"/>
      <path d="M53 217Q60 225 70 229M127 217Q120 225 110 229" fill="none"/>
      <path d="M67 208Q72 202 77 200Q81 199 87 203Q91 206 89 211Q88 215 80 219Q73 218 67 208Z" fill="${skin}"/>
      <path d="M113 208Q108 202 103 200Q99 199 93 203Q89 206 91 211Q92 215 100 219Q107 218 113 208Z" fill="${skin}"/>
    </g>
  </g>`;
}

let portraitSequence = 0;

// Each custom style has its own silhouette; use the sprite only for the face and body.
const maidHairShapes = {
  'peach-bob': {
    back: 'M37 109Q35 54 90 54Q146 54 145 109L147 155Q150 173 128 179L111 171H69L50 180Q29 176 34 154Z',
    front: 'M36 120Q30 59 83 54Q139 49 146 95L149 136Q149 161 134 173L126 163Q133 139 128 117Q101 116 88 90Q79 108 53 117Q47 143 54 168L44 175Q31 165 35 137Z',
    shine: 'M45 91Q54 70 76 66M108 67Q126 74 135 93',
  },
  'cocoa-waves': {
    back: 'M34 110Q29 55 90 52Q151 52 147 112Q154 145 166 166Q181 190 159 212Q178 226 151 234Q131 241 118 225H62Q49 241 29 234Q2 226 21 212Q0 190 15 166Q28 145 34 110Z',
    front: 'M34 121Q23 82 54 62Q78 48 93 56Q119 49 140 76Q151 94 147 121Q146 141 157 159Q167 181 150 194Q168 214 147 221Q136 227 128 219Q148 206 134 188Q127 177 133 159Q137 145 126 118Q101 110 91 86Q81 108 53 120Q44 142 49 157Q61 183 46 197Q56 211 49 223Q35 232 26 217Q36 207 28 194Q18 177 30 158Q39 142 34 121Z',
    shine: 'M40 100Q45 75 70 67M106 68Q130 73 138 98M33 177q-8 13 3 23M148 161q12 18 2 27',
  },
  'lavender-bun': {
    back: 'M66 65Q49 51 59 33Q68 17 91 20Q120 22 123 42Q127 56 111 66ZM39 114Q35 56 90 55Q146 54 144 114L141 150H39Z',
    front: 'M37 127Q29 76 62 62Q90 45 124 63Q150 76 145 127L133 134 129 113Q110 101 102 83Q88 102 52 115L47 136Z',
    shine: 'M65 43Q84 26 111 39M43 105Q52 81 78 74M106 70Q125 73 137 97',
  },
  'honey-tail': {
    back: 'M117 76Q152 65 166 89Q177 112 158 140Q145 171 169 183Q157 196 139 184Q121 170 132 143Q147 109 116 111ZM38 114Q36 54 89 54Q145 54 145 112L141 154H40Z',
    front: 'M37 129Q29 78 63 60Q93 46 127 66Q149 80 144 124L134 138 126 112Q102 114 76 88Q66 105 51 114L48 134Z',
    shine: 'M44 101Q59 70 87 65M113 70Q130 76 136 93M155 91Q169 109 151 136',
  },
  'berry-braids': {
    back: 'M39 114Q35 54 89 54Q145 54 143 114L145 174H36Z',
    front: 'M39 123Q24 77 59 62Q87 48 117 62Q150 72 144 124L135 137 127 114Q115 109 103 98L86 116 72 101 51 119 48 139ZM45 126Q31 131 32 144Q20 152 30 166Q18 176 29 189Q21 202 34 212L28 224 44 229 48 212Q55 199 45 189Q55 177 46 166Q55 154 47 146L55 133ZM134 126Q148 131 147 144Q159 152 149 166Q161 176 150 189Q158 202 145 212L152 224 136 229 132 212Q125 199 135 189Q125 177 134 166Q125 154 133 146L125 133Z',
    shine: 'M43 96Q52 76 76 67M107 70Q126 76 136 95M33 154l10 5m-11 14 9 4m-9 15 7 4m108-42-10 5m11 14-9 4m9 15-7 4',
  },
  'cherry-buns': {
    back: 'M45 84Q12 88 17 60Q21 34 42 35Q67 34 69 61ZM115 60Q117 36 139 35Q163 33 169 58Q175 86 142 87ZM38 115Q39 53 90 55Q143 53 144 115L139 148H39Z',
    front: 'M36 128Q27 80 55 65Q88 47 120 64Q151 80 144 129L133 138 128 114Q109 110 98 91L91 110 77 111 74 93Q61 108 51 116L46 138Z',
    shine: 'M24 58Q33 44 49 46M133 47Q153 43 161 59M45 103Q57 76 78 69M105 69Q129 73 137 100',
  },
};

const bodyArea = 'M69 166H108V172Q123 172 128 185L133 209 133 224 123 236 154 287 151 303 124 310 119 354 101 364 57 361 55 311 29 302 28 289 57 236 49 227 48 212 53 187Q56 175 69 172Z';
const candyArea = 'M10 53H43L52 67 37 101 13 95ZM137 54H169L176 93 149 102 133 67Z';

function renderMaidFace(skin) {
  return `<g stroke="#332431" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M50 122Q37 114 33 126Q28 141 44 149L53 143M129 122Q143 114 148 126Q153 141 137 149L128 143" fill="${skin}"/>
    <path d="M48 110Q89 97 132 110L132 143Q127 158 111 168Q90 180 65 166Q48 156 46 141Z" fill="${skin}"/>
    <path d="M56 133q9-9 17 0m34 0q9-9 17 0" fill="none" stroke-width="5"/>
    <path d="M81 155q9 9 18 0" fill="none" stroke-width="3"/>
    <path d="M56 142q5-3 10 0m49 0q5-3 10 0" fill="none" stroke="#d87d91" stroke-width="3" stroke-opacity=".42"/>
  </g>`;
}

export function renderMaidPortrait(height, appearance, christmas, uniformBody) {
  const selection = normalizeMaidAppearance(appearance);
  const [hair, skin, glasses, hat, outfit] = Object.entries(choices).map(([key, items]) => items.find(item => item.id === selection[key]));
  if (!christmas && !uniformBody && Object.values(selection).every(value => value === 'original' || value === null)) return '';
  const prefix = `maid-${++portraitSequence}`;
  const hairColor = selection.hairColor ?? hair.color ?? (hat.id !== 'original' ? maidProfile.hairColor : null);
  const hatColor = selection.hatColor ?? hat.color;
  const frame = selection.glassesColor ?? glasses.color;
  const skinColor = skin.color ?? maidProfile.skinColor;
  const shape = maidHairShapes[hair.id];
  // Keep the chin and curls from the original sprite, tracing around its old sleeves.
  const headArea = 'M0 0H180V234H129L131 224 130 215 136 207 138 202 132 194 131 187 125 178 118 172H62L54 179 51 186 48 192 41 198 43 204 44 208 49 213 50 221 51 230 47 234H0Z';
  // With a replacement hat, exclude the original candy clips from the base sprite.
  const candyMask = 'M0 0H180V51H130V102H158V370H23V102H49V51H0Z';

  function tint(name, area, color, alpha) {
    const matrix = color.slice(1).match(/../g).map(value => {
      const channel = parseInt(value, 16) / 255;
      return `${channel * .55} ${channel * .6} ${channel * .15} 0 0`;
    }).join(' ');
    return `<defs><clipPath id="${prefix}-${name}"><path d="${area}"/></clipPath>
      <filter id="${prefix}-${name}-tint" color-interpolation-filters="sRGB">
        <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 ${alpha}" result="mask"/>
        <feColorMatrix in="SourceGraphic" values="${matrix} 0 0 0 1 0" result="tint"/>
        <feComposite in="tint" in2="mask" operator="in"/>
      </filter></defs><g clip-path="url(#${prefix}-${name})"><g filter="url(#${prefix}-${name}-tint)">${sprite}</g></g>`;
  }

  const hairArea = 'M29 86Q34 52 89 51Q142 51 150 84L154 118 166 164 179 193 169 208 175 224 135 238 126 226 126 168 134 115 119 112 101 116 92 101 89 117 71 116 59 119 48 117 49 164 56 234 14 237 10 219 17 208 6 195 13 173 26 117Z';
  const skinArea = 'M50 121L64 114 82 116 94 116 110 114 127 122 125 148Q105 181 87 171Q62 171 50 142ZM32 125H45V148H34ZM138 120H151V149H138ZM68 201H111V228H68ZM59 308H119V360H59Z';
  const skinChannel = skinColor.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
  const skinLayer = skin.color ? `<g clip-path="url(#${prefix}-skin)"><g filter="url(#${prefix}-skin-tint)">${sprite}</g></g>` : '';
  return `<svg class="maid-portrait" aria-hidden="true" width="${180 * height / 370}" height="${height}" viewBox="0 0 180 370" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${prefix}-head"><path d="${headArea}"/></clipPath><clipPath id="${prefix}-cap"><path d="${candyMask}"/></clipPath><clipPath id="${prefix}-body"><path d="${bodyArea}"/></clipPath></defs>
    ${skinLayer ? `<defs>
      <clipPath id="${prefix}-skin"><path d="${skinArea}"/></clipPath>
      <filter id="${prefix}-skin-tint" color-interpolation-filters="sRGB">
        <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 9 -9 0 0 -3.65" result="pink-skin"/>
        <feComposite in="pink-skin" in2="SourceAlpha" operator="in" result="skin-mask"/>
        <feFlood flood-color="#ffffff" result="white"/>
        <feComposite in="white" in2="skin-mask" operator="in" result="neutral-skin"/>
        <feColorMatrix in="neutral-skin" values="${skinChannel[0]} 0 0 0 0 0 ${skinChannel[1]} 0 0 0 0 0 ${skinChannel[2]} 0 0 0 0 0 1 0"/>
      </filter>
    </defs>` : ''}
    ${shape ? `<path d="${shape.back}" fill="${hairColor}" stroke="#332431" stroke-width="4" stroke-linejoin="round"/>` : ''}
    ${uniformBody ? uniformBody(skinColor) : christmas ? renderChristmasGarment(christmas, skinColor) : outfit.color ? renderDress(outfit, skinColor) : shape ? `<g clip-path="url(#${prefix}-body)">${sprite}${skinLayer}</g>` : ''}
    ${shape && hat.id === 'original' ? `<g stroke="#332431" stroke-width="3" stroke-linejoin="round">
      <path d="M36 60Q25 58 20 70L17 83Q17 89 33 94L46 67ZM144 60Q156 58 161 70L165 83Q165 89 149 94L136 67Z" fill="#fff7f4"/>
      <path d="M23 65l15 8-4 7-14-8Zm-5 13 14 7-3 6-11-5Zm124-11 6-3 14 8 2 7-20-10Zm10 15 12 5-7 5-9-4Z" fill="${hatColor ?? maidProfile.hatColor}" stroke="none"/>
    </g>` : ''}
    ${shape ? renderMaidFace(skinColor) : `<g ${christmas || uniformBody || outfit.color ? `clip-path="url(#${prefix}-head)"` : ''}>
      <g ${hat.id !== 'original' ? `clip-path="url(#${prefix}-cap)"` : ''}>
        ${sprite}
        ${hat.id === 'original' && hairColor ? tint('hair', hairArea, hairColor, '0 10 5 0 -8.3') : ''}
        ${hat.id === 'original' && hatColor ? tint('candy', candyArea, hatColor, '3 -3 0 0 -.35') : ''}
        ${hat.id === 'original' ? skinLayer : ''}
      </g>
      ${hat.id !== 'original' ? `${hairColor ? tint('hair', hairArea, hairColor, '0 10 5 0 -8.3') : ''}${skinLayer}` : ''}
    </g>`}
    ${shape ? `<g data-maid-hairstyle="${hair.id}" stroke-linejoin="round" stroke-linecap="round">
      <path d="${shape.front}" fill="${hairColor}" stroke="#332431" stroke-width="4"/>
      <path d="${shape.shine}" fill="none" stroke="#fff8ef" stroke-opacity=".39" stroke-width="4"/>
    </g>` : ''}
    ${glasses.detail ? `<g transform="translate(9 -2) scale(1.06 1)" fill="${glasses.lensOpacity ? frame : '#fff'}" fill-opacity="${glasses.lensOpacity ?? '.13'}" stroke="${frame}" stroke-width="3"><path d="M70 134Q76 129 82 134" fill="none"/>${glasses.detail}</g>` : ''}
    ${hat.detail ? `<path d="${hat.detail}" fill="${hatColor}" stroke="#382333" stroke-width="3" stroke-linejoin="round"/>` : ''}
  </svg>`;
}
