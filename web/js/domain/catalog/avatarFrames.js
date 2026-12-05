const framePrices = {
  basic: { gold: 300, ruby: 3 },
  standout: { gold: 10_000, ruby: 20 },
  limited: { gold: 2_500, ruby: 40 },
};

const tiers = [
  { tier: 'basic', vi: 'Cơ bản', en: 'Basic' },
  { tier: 'standout', vi: 'Nổi bật', en: 'Standout' },
  { tier: 'limited', vi: 'Bản giới hạn', en: 'Limited Edition' },
];

export const avatarFrameCharacters = [
  { preset: 'scientist', prefix: 'doctor-metal', vi: 'Bác sĩ · Kim', en: 'Doctor · Metal' },
  { preset: 'candyMaid', prefix: 'maid-earth', vi: 'Hầu gái · Thổ', en: 'Maid · Earth' },
  { preset: 'broomMaid', prefix: 'cinderella-wood', vi: 'Lọ Lem · Mộc', en: 'Cinderella · Wood' },
  { preset: 'witch', prefix: 'witch-fire', vi: 'Phù thủy tím · Hỏa', en: 'Purple Witch · Fire' },
  { preset: 'cat', prefix: 'cat-water', vi: 'Mèo đen · Thủy', en: 'Black Cat · Water' },
];

const atlasRows = {
  scientist: [0, 31, 63, 100],
  candyMaid: [0, 31, 62.5, 99],
  broomMaid: [0, 30.7, 62.7, 96.5],
  witch: [0, 30.5, 62.6, 98],
  cat: [0, 32, 64.5, 99],
};
const evenRows = [0, 100 / 3, 200 / 3, 100];

export const avatarFrameTiers = tiers.map((tier, row) => ({
  ...tier,
  frames: avatarFrameCharacters.flatMap(({ prefix, ...character }) => {
    const original = {
      ...character,
      id: `${prefix}-${tier.tier}`,
      tier: tier.tier,
      price: framePrices[tier.tier],
      number: 1,
    };
    const rows = atlasRows[character.preset] ?? evenRows;
    const top = rows[row];
    const height = rows[row + 1] - top;
    return [original, ...Array.from({ length: 4 }, (_, column) => ({
      ...original,
      id: `${original.id}-${column + 2}`,
      number: column + 2,
      atlasPosition: `${column * 100 / 3}% ${100 * top / (100 - height)}%`,
      atlasHeight: `${10_000 / height}%`,
    }))];
  }),
}));

export const avatarFrames = avatarFrameTiers.flatMap(tier => tier.frames);

export function equippedAvatarFrame(settings) {
  const id = settings?.equippedAvatarFrame;
  return ownedAvatarFrame(settings, id);
}

export function ownedAvatarFrame(settings, id) {
  return settings?.ownedFrames?.includes(id) ? avatarFrames.find(frame => frame.id === id) : undefined;
}

export function chooseRegularAvatarFrame(settings, id) {
  settings.equippedAvatarFrame = id;
  if (settings.characterAppearance?.christmasFrameId) {
    settings.characterAppearance = { ...settings.characterAppearance, christmasFrameId: null };
  }
}
