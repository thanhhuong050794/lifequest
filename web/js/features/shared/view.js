import { el, AppText, Screen, DestinationHeader, InlineFeedback } from '../../ui/index.js';
import { nextShopExpiry } from '../../domain/catalog/wardrobeShop.js';
import { errorMessage } from '../../i18n/index.js';
import { loadDomain } from './domain.js';

export function loadStyle(path) {
  const url = new URL(path, import.meta.url).href;
  let link = [...document.querySelectorAll('link[rel=stylesheet]')].find((entry) => entry.href === url);
  if (link?.sheet) return Promise.resolve();
  if (!link) { link = el('link', { rel: 'stylesheet', href: url }); document.head.append(link); }
  return new Promise((resolve) => { link.addEventListener('load', resolve, { once: true }); link.addEventListener('error', resolve, { once: true }); });
}
export function mountFeature(container, context, setup) {
  let cleanup = () => {};
  container.append(Screen({ children: AppText({ text: context.i18n.t('web.loading') }) }));
  loadDomain().then((domain) => {
    if (!context.signal.aborted) cleanup = setup(domain) ?? (() => {});
  }).catch((error) => {
    if (!context.signal.aborted) { console.error('LifeQuest domain unavailable', error); container.replaceChildren(Screen({ children: InlineFeedback({ message: context.i18n.t('notifications.saveFailed'), tone: 'danger' }) })); }
  });
  return () => cleanup();
}
/** Full feature render preserves the active control, selection and tree scroll. */
export function createView(container, context, build) {
  let disposed = false, expiryTimer;
  const render = () => {
    if (disposed || context.signal.aborted) return;
    const active = container.contains(document.activeElement) ? document.activeElement : null;
    const focusKey = active?.dataset.focus;
    const selection = active?.tagName === 'INPUT' && ['text', 'search'].includes(active.type) ? [active.selectionStart, active.selectionEnd] : null;
    const scrolls = [...container.querySelectorAll('[data-scroll-key]')].map((node) => [node.dataset.scrollKey, node.scrollLeft, node.scrollTop]);
    const state = context.stores.getState();
    container.replaceChildren(build(state));
    clearTimeout(expiryTimer);
    const delay = nextShopExpiry(state.game?.settings) - Date.now();
    if (Number.isFinite(delay)) expiryTimer = setTimeout(render, Math.max(1, Math.min(delay, 2147483647)));
    for (const [key, left, top] of scrolls) { const node = container.querySelector(`[data-scroll-key="${CSS.escape(key)}"]`); if (node) { node.scrollLeft = left; node.scrollTop = top; } }
    if (focusKey) { const next = container.querySelector(`[data-focus="${CSS.escape(focusKey)}"]`); if (next && !next.disabled) { next.focus({ preventScroll: true }); if (selection && next.setSelectionRange) next.setSelectionRange(...selection); } }
  };
  const offStore = context.stores.subscribe(render), offLanguage = context.i18n.subscribeLanguage(render);
  render();
  return { render, dispose() { disposed = true; clearTimeout(expiryTimer); offStore(); offLanguage(); } };
}
export function featureHeader(context, key, options = {}) {
  const { t } = context.i18n;
  return DestinationHeader({ eyebrow: t(`${key}.eyebrow`), title: t(`${key}.title`), subtitle: t(`${key}.subtitle`), settingsLabel: t('navigation.settings'), router: context.router, ...options });
}
export function commandError(error, t, maxActives) {
  const code = error?.code ?? error?.message;
  const translated = { skill_raise_blocked: 'character.skillRaiseBlocked', skill_equip_invalid: 'character.skillEquipInvalid', skill_equip_full: 'character.skillEquipFull', not_enough_mp: 'campaign.errors.notEnoughMp' };
  if (translated[code]) return t(translated[code], { max: maxActives });
  const equipment = t(`equipment.errors.${code}`, { defaultValue: '' });
  return equipment || errorMessage(error);
}
export const rarityColor = (rarity) => `var(--color-${({ common: 'muted', uncommon: 'sage', rare: 'parchment', epic: 'gold', legendary: 'gold-bright' })[rarity] ?? 'muted'})`;
export function statBonuses(bonuses, t, keys) { return keys.filter((key) => bonuses[key] > 0).map((key) => t('equipment.bonus', { value: String(bonuses[key]), stat: t(`stats.abbr.${key}`) })).join(' · '); }
