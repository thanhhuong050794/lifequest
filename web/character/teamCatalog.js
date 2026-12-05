const teamData = [
  ['argentina', 'Argentina', 'Argentina', ['#542e91', '#24bfa5', '#f07fae'], 'argentina'],
  ['portugal', 'Bồ Đào Nha', 'Portugal', ['#142d4e', '#1696a7', '#aeb8c7'], 'split'],
  ['brazil', 'Brazil', 'Brazil', ['#242a34', '#d84a9b', '#a8b1c3'], 'diamond'],
  ['france', 'Pháp', 'France', ['#007f5f', '#d67c2c', '#9b8ac4'], 'split'],
  ['england', 'Anh', 'England', ['#007f86', '#242b36', '#b6d957'], 'cross'],
  ['spain', 'Tây Ban Nha', 'Spain', ['#54278f', '#21a0a0', '#c7a9e9'], 'band'],
  ['germany', 'Đức', 'Germany', ['#3765a0', '#11b5a4', '#a7d0e8'], 'band'],
  ['italy', 'Ý', 'Italy', ['#152c4b', '#8257c5', '#3db7c9'], 'split'],
  ['netherlands', 'Hà Lan', 'Netherlands', ['#ce3ba3', '#8bc34a', '#263238'], 'band'],
  ['belgium', 'Bỉ', 'Belgium', ['#13a8a4', '#7541a6', '#94d5c2'], 'split'],
  ['croatia', 'Croatia', 'Croatia', ['#0b5f6c', '#4b3f8f', '#76c9b0'], 'checks'],
  ['uruguay', 'Uruguay', 'Uruguay', ['#5a2c83', '#26b7a6', '#f07878'], 'uruguay'],
  ['vietnam', 'Việt Nam', 'Vietnam', ['#0b5563', '#9adbd8', '#d87fa5'], 'star'],
  ['japan', 'Nhật Bản', 'Japan', ['#4d347d', '#31a89a', '#a9dce0'], 'roundel'],
  ['south-korea', 'Hàn Quốc', 'South Korea', ['#008d8d', '#7a52a1', '#b1c4cc'], 'taegeuk'],
];

const nationalFlags = {
  argentina: ['#74acdf', '#ffffff', '#f6b40e'], portugal: ['#006600', '#ff0000', '#ffcc00'],
  brazil: ['#009739', '#ffdf00', '#002776'], france: ['#0055a4', '#ffffff', '#ef4135'],
  england: ['#ffffff', '#c8102e', '#ffffff'], spain: ['#aa151b', '#f1bf00', '#aa151b'],
  germany: ['#000000', '#dd0000', '#ffce00'], italy: ['#009246', '#ffffff', '#ce2b37'],
  netherlands: ['#ae1c28', '#ffffff', '#21468b'], belgium: ['#000000', '#fae042', '#ed2939'],
  croatia: ['#ff0000', '#ffffff', '#171796'], uruguay: ['#ffffff', '#0038a8', '#fcd116'],
  vietnam: ['#da251d', '#ffcd00', '#da251d'], japan: ['#ffffff', '#bc002d', '#ffffff'],
  'south-korea': ['#ffffff', '#cd2e3a', '#0047a0'],
};

export const teamCatalog = teamData.map(([id, vi, en, colors, pattern]) => ({
  id,
  name: { vi, en },
  colors,
  pattern,
  flag: { colors: nationalFlags[id], pattern },
  source: new URL(`../assets/teams/${id}.svg`, import.meta.url).href,
  wearSource: new URL(`../assets/teams/${id}-wear.svg`, import.meta.url).href,
}));

export const teamIds = teamCatalog.map(team => team.id);

export function findTeam(id) {
  return teamCatalog.find(team => team.id === id) ?? null;
}
