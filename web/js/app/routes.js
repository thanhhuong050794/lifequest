import { mountScreen as auth } from '../features/auth/screen.js';
import { mountScreen as onboarding } from '../features/onboarding/screen.js';
import { mountScreen as settings } from '../features/settings/screen.js';
import { Screen, DestinationHeader, Panel, EmptyState, Button } from '../ui/index.js';

export const destinations = Object.freeze([
  { path: '/', key: 'home', icon: 'home' }, { path: '/quests', key: 'quests', icon: 'book' },
  { path: '/campaign', key: 'campaign', icon: 'map' }, { path: '/character', key: 'character', icon: 'shield' },
  { path: '/rewards', key: 'rewards', icon: 'diamond' }, { path: '/shop', key: 'shop', icon: 'bag' }, { path: '/progress', key: 'progress', icon: 'flag' },
]);
const mounted = new Map([['/auth', auth], ['/onboarding', onboarding], ['/settings', settings]]);
const featureModules = {
  '/': '../features/home/screen.js', '/quests': '../features/quests/screen.js', '/progress': '../features/progress/screen.js',
  '/quest/board': '../features/quests/board.js', '/quest/edit': '../features/quests/form.js', '/quest/:id': '../features/quests/detail.js',
  '/character': '../features/character/screen.js', '/character/skills': '../features/character/skills.js',
  '/shop/christmas': '../features/shop/christmas.js',
  '/rewards': '../features/rewards/screen.js', '/shop': '../features/shop/screen.js', '/campaign': '../features/campaign/screen.js', '/campaign/battle': '../features/campaign/battle.js',
};
/** Allows a composed feature bundle to register mounts without changing the router. */
export function registerScreen(path, mountScreen) { mounted.set(path, mountScreen); }
export const routeKey = (route) => route.params.id !== undefined ? '/quest/:id' : route.pathname;
export const isTabRoute = (path) => destinations.some((entry) => entry.path === path);
export function parentRoute(path) {
  if (path.startsWith('/quest/')) return '/quests';
  if (path.startsWith('/character/')) return '/character';
  if (path.startsWith('/shop/')) return '/shop';
  if (path.startsWith('/campaign/')) return '/campaign';
  return '/';
}
export function activeDestination(path) { return path.startsWith('/quest/') ? '/quests' : destinations.find((item) => item.path !== '/' && (item.path === path || path.startsWith(`${item.path}/`)))?.path ?? (path === '/' ? '/' : null); }

export function placeholderScreen(container, context) {
  const { t } = context.i18n;
  const key = routeKey(context.route);
  const destination = destinations.find((entry) => entry.path === (activeDestination(context.route.pathname) ?? '/'));
  const known = key in featureModules;
  const update = () => container.replaceChildren(Screen({ children: [DestinationHeader({ eyebrow: 'LifeQuest', title: known ? t(`navigation.${destination.key}`) : t('web.notFound'), router: context.router, settingsLabel: t('navigation.settings') }),
    Panel({ children: EmptyState({ icon: `${destination.icon}-outline`, title: known ? t(`navigation.${destination.key}`) : t('web.notFound'), message: context.route.pathname === '/campaign/battle' ? t('campaign.errors.noBattle') : t(known ? 'web.missingScreen' : 'web.notFound') }) }),
    Button({ label: context.route.pathname === '/campaign/battle' ? t('campaign.backToRoad') : t('web.backHome'), tone: 'secondary', onPress: () => context.router.navigate(context.route.pathname === '/campaign/battle' ? '/campaign' : '/') })] }));
  update(); return context.i18n.subscribeLanguage(update);
}
export async function resolveScreen(route, { fixture = false } = {}) {
  const key = routeKey(route);
  if (mounted.has(key)) return mounted.get(key);
  // Fixtures exercise shell routes before feature bundles have been supplied.
  const suppliedFeatures = new Set(Object.keys(featureModules));
  if ((fixture && !suppliedFeatures.has(key)) || !featureModules[key]) return placeholderScreen;
  try {
    const module = await import(new URL(featureModules[key], import.meta.url).href);
    if (typeof module.mountScreen !== 'function') throw new Error('mountScreen export missing');
    mounted.set(key, module.mountScreen);
    return module.mountScreen;
  } catch (error) {
    console.warn(`LifeQuest screen unavailable: ${key}`, error);
    return placeholderScreen;
  }
}
