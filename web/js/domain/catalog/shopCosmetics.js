import { backgroundGroups } from './backgrounds.js';
import { avatarFrames } from './avatarFrames.js';
import { petIds } from '../../../character/petCatalog.js';
import { teamIds } from '../../../character/teamCatalog.js';
import { effectPrice, findCharacterEffect } from '../../../character/effectCatalog.js';
import { memeCatalog } from './memes.js';

export const cosmeticOwnershipKeys = {
  background: 'ownedBackgrounds',
  special: 'ownedSpecials',
  frame: 'ownedFrames',
  pet: 'ownedPets',
  team: 'ownedTeams',
  effect: 'ownedEffects',
};

export const specialCosmeticIds = [...memeCatalog.map(meme => meme.id), 'visa'];

const prices = Object.freeze({
  background: Object.freeze({ gold: 100, ruby: 2 }),
  special: Object.freeze({ gold: 250, ruby: 3 }),
  pet: Object.freeze({ gold: 2000, ruby: 100 }),
  team: Object.freeze({ gold: 2000, ruby: 100 }),
});
const backgroundIds = new Set(backgroundGroups.flatMap(group => group.items.map(item => item.id)));
const specialIds = new Set(specialCosmeticIds);
const petCatalogIds = new Set(petIds);
const teamCatalogIds = new Set(teamIds);

export function shopCosmetic(category, id) {
  if (category === 'effect') return findCharacterEffect(id) ? { category, id, price: effectPrice } : null;
  if (category === 'frame') {
    const frame = avatarFrames.find(item => item.id === id);
    return frame?.price ? { category, id, price: frame.price } : null;
  }
  const valid = category === 'background' ? backgroundIds.has(id)
    : category === 'special' ? specialIds.has(id)
      : category === 'pet' ? petCatalogIds.has(id)
        : category === 'team' && teamCatalogIds.has(id);
  return valid ? { category, id, price: prices[category] } : null;
}
