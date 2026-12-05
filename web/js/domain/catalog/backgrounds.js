import { QUEST_CATEGORIES } from '../types.js';

export const backgroundGroups = QUEST_CATEGORIES.map(group => ({
  group,
  items: [1, 2, 3].map(number => ({ id: `${group}-${number}`, number })),
}));

const backgroundIds = new Set(backgroundGroups.flatMap(({ items }) => items.map(({ id }) => id)));

export function backgroundSource(id) {
  return backgroundIds.has(id) ? new URL(`../../../assets/backgrounds/${id}.jpg`, import.meta.url).href : '';
}
