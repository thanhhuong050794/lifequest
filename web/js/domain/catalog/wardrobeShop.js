import { findOutfit } from '../../../character/outfitCatalog.js';

// Payments in this shop grant demo entitlements only.
export const SHOP_SIMULATION_ENABLED = true;

export const rubyPacks = Object.freeze({ ruby19: { price: 19000, ruby: 19 },
  ruby69: { price: 69000, ruby: 69 }, ruby149: { price: 149000, ruby: 149 } });

export const shopPlans = Object.freeze({
  plusMonth: { price: 49000, months: 1, ruby: 25, basic: 5, standout: 3, limited: 0 },
  plusHalfYear: { price: 200000, months: 6, ruby: 100, basic: 5, standout: 5, limited: 3 },
  lifetime: { price: 399000, once: true, ruby: 200, basic: 5, standout: 5, limited: 3 },
  starter: { price: 19000, months: 1, once: true, ruby: 25, basic: 5, standout: 3, limited: 0 },
  christmas: { price: 49000, weeks: 8, ruby: 25, standout: 0, limited: 0 },
});

export const getShopSave = settings => settings?.wardrobeShop ?? { ruby: 0, owned: [], plans: {} };

export function planIsActive(entry, now = Date.now()) {
  return !!entry && (entry.expiresAt === null || Date.parse(entry.expiresAt) > Number(now));
}

export function hasChristmasPass(settings, now = Date.now()) {
  return planIsActive(getShopSave(settings).plans?.christmas, now);
}

export function planPurchaseBlock(plans, id, now = Date.now()) {
  const entry = plans[id];
  if (entry && (shopPlans[id].once || planIsActive(entry, now))) return 'shop_plan_unavailable';
  return null;
}

export function outfitAccess(settings, preset, id, now = Date.now()) {
  if (id === 'original') return 'free';
  const item = findOutfit(preset, id);
  if (!item) return 'locked';
  if (item.free) return 'free';
  const { owned, plans } = getShopSave(settings);
  if (owned.includes(item.key)) return 'owned';
  const access = Object.entries(shopPlans).filter(([key, plan]) =>
    planIsActive(plans[key], now) &&
    ((item.tier === 0 && item.index < plan.basic) ||
      (item.tier === 1 && item.index < plan.standout) ||
      (item.tier === 2 && item.index < plan.limited)));
  if (access.some(([key]) => key === 'lifetime')) return 'owned';
  return access.length ? 'plan' : 'locked';
}

export function nextShopExpiry(settings, now = Date.now()) {
  return Math.min(...Object.values(getShopSave(settings).plans)
    .map(entry => Date.parse(entry.expiresAt)).filter(expiry => expiry > now));
}
