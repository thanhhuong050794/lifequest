import { findOutfit, selectedOutfit } from '../../character/outfitCatalog.js';
import { getShopSave, outfitAccess, planPurchaseBlock, rubyPacks, shopPlans, SHOP_SIMULATION_ENABLED } from '../domain/catalog/wardrobeShop.js';
import { AppError } from '../data/errors.js';

function fail(code) { throw new AppError(code, { kind: 'domain' }); }

export function assertAllowedOutfit(appearance, settings, now) {
  const preset = appearance.preset;
  if (outfitAccess(settings, preset, selectedOutfit(appearance, preset), now) === 'locked') fail('shop_outfit_locked');
}

function expiry(plan, now) {
  if (plan.weeks) return new Date(Number(now) + plan.weeks * 7 * 86400000).toISOString();
  if (!plan.months) return null;
  const date = new Date(now);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + plan.months);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, last));
  return date.toISOString();
}

export function applyShopOrder(snapshot, name, args, { now, timestamp }) {
  const shop = structuredClone(getShopSave(snapshot.settings));
  if (name === 'purchaseOutfit') {
    const [preset, id, currency] = args;
    const item = findOutfit(preset, id);
    if (!item || !['gold', 'ruby'].includes(currency)) fail('shop_item_not_found');
    if (['owned', 'free'].includes(outfitAccess(snapshot.settings, preset, id, now))) fail('shop_already_owned');
    const price = item.price[currency];
    if ((currency === 'gold' ? snapshot.player.gold : shop.ruby) < price) fail(`shop_${currency}_short`);
    if (currency === 'gold') snapshot.player = { ...snapshot.player, gold: snapshot.player.gold - price, updatedAt: timestamp };
    else shop.ruby -= price;
    shop.owned.push(item.key);
  } else {
    if (!SHOP_SIMULATION_ENABLED) fail('shop_simulation_unavailable');
    const [kind, id] = args;
    const catalog = kind === 'plan' ? shopPlans : kind === 'ruby' ? rubyPacks : {};
    if (!Object.hasOwn(catalog, id)) fail('shop_item_not_found');
    const offer = catalog[id];
    if (kind === 'plan') {
      const blocked = planPurchaseBlock(shop.plans, id, now);
      if (blocked) fail(blocked);
      shop.plans[id] = { purchasedAt: timestamp, expiresAt: expiry(offer, now) };
    }
    shop.ruby += offer.ruby;
  }
  snapshot.settings.wardrobeShop = shop;
  return { ruby: shop.ruby };
}
