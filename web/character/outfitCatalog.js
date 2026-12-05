import { outfitGroups as doctorGroups } from './DoctorOutfits.js';
import { cinderellaOutfitGroups } from './CinderellaOutfits.js';
import { maidProfile } from './MaidAppearance.js';
import { witchProfile } from './WitchAppearance.js';
import { catProfile } from './CatAppearance.js';

export const outfitFields = {
  scientist: 'doctorOutfit', broomMaid: 'cinderellaAppearance', candyMaid: 'maidAppearance',
  witch: 'witchAppearance', cat: 'catAppearance',
};
const groupsByPreset = {
  scientist: doctorGroups, broomMaid: cinderellaOutfitGroups, candyMaid: maidProfile.outfitGroups,
  witch: witchProfile.outfitGroups, cat: catProfile.outfitGroups,
};
const prices = [{ gold: 600, ruby: 5 }, { gold: 2000, ruby: 40 }, { gold: 5000, ruby: 80 }];

export const outfitCatalog = Object.entries(groupsByPreset).flatMap(([preset, groups]) =>
  groups.flatMap((group, tier) => group.outfits.map((item, index) => ({
    ...item, preset, tier, index, key: `${preset}:${item.id}`,
    free: tier === 0 && index < 2, price: prices[tier], group: { vi: group.vi, en: group.en },
  }))));

export const findOutfit = (preset, id) => outfitCatalog.find(item => item.preset === preset && item.id === id);

export function selectedOutfit(appearance, preset) {
  const value = appearance?.[outfitFields[preset]];
  return (preset === 'scientist' ? value : value?.outfit) ?? 'original';
}

export function withOutfit(appearance, preset, id) {
  const field = outfitFields[preset];
  return { ...appearance, [field]: preset === 'scientist' ? id : { ...appearance[field], outfit: id } };
}
