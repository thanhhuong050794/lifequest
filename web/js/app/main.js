import { createRouter, router as defaultRouter } from './router.js';
import { mountApp } from './shell.js';
import { i18n } from '../i18n/index.js';
import { BootMessage, el } from '../ui/index.js';
import { mountSharedSelfie } from '../features/selfie/share.js';

export async function startApp({ root = document.getElementById('app'), runtime, stores, fixture = false, router, bootstrapOptions = {} } = {}) {
  if (stores.getState().status !== 'initializing') i18n.applySavedLanguage(stores.getState().language ?? i18n.getLanguage());
  const ownRouter = router ?? defaultRouter ?? createRouter();
  const dispose = mountApp(root, { runtime, stores, router: ownRouter, fixture, bootstrapOptions });
  let midnight;
  const refresh = () => {
    if (stores.getState().status === 'ready' && document.visibilityState === 'visible') void runtime.refreshGame?.().catch(() => {});
  };
  const schedule = () => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    midnight = setTimeout(() => { refresh(); schedule(); }, next.getTime() - now.getTime() + 50);
  };
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', refresh);
  schedule();
  return () => { clearTimeout(midnight); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh); dispose(); if (!router) ownRouter.dispose(); runtime.disposeGame(); };
}

async function boot() {
  const root = document.getElementById('app');
  const { t } = i18n;
  i18n.applySavedLanguage(i18n.getLanguage());
  if (mountSharedSelfie(root, i18n.getLanguage() === 'en')) return;
  root.replaceChildren(BootMessage({ title: 'LifeQuest', message: t('web.loading') }));
  let runtime, stores;
  try {
    const fonts = await Promise.all(['400', '500', '600', '700', 'italic 400'].map((weight) => document.fonts.load(`${weight} 16px "Be Vietnam Pro"`)));
    if (fonts.some((faces) => faces.length === 0)) throw new Error('fonts_failed');
  } catch {
    root.setAttribute('aria-busy', 'false');
    root.replaceChildren(BootMessage({ title: t('notifications.roadClosed'), message: t('notifications.fontsFailed'), retryLabel: t('notifications.tryAgain'), onRetry: () => location.reload() }));
    return;
  }
  const fixture = new URLSearchParams(location.search).get('fixture') === '1';
  try {
    if (fixture) {
      const params = new URLSearchParams(location.search);
      if (params.get('features') === '1') {
        const { createFeatureFixture } = await import('./feature-fixture.js');
        runtime = await createFeatureFixture({ initialLanguage: i18n.getLanguage(), seed: params.get('seed') === '1' });
      } else {
        const { createFixture } = await import('./fixture.js');
        runtime = createFixture({ initialLanguage: i18n.getLanguage() });
      }
      stores = runtime.stores;
      if (params.get('profile') === 'demo' && !stores.getState().game) {
        await runtime.auth.signIn({ email: 'preview@example.test', password: 'fixture-only' });
        if (!stores.getState().game) await runtime.commands.createCharacter({ name: 'Hà Mỹ', classId: 'ranger', avatarId: 'moon' });
      }
    } else {
      runtime = await import('../game/index.js');
      stores = await import('../state/store.js');
    }
    const bootstrapOptions = { ...globalThis.LIFEQUEST_CONFIG, initialLanguage: i18n.getLanguage() };
    const dispose = await startApp({ root, runtime, stores, fixture, bootstrapOptions });
    window.addEventListener('pagehide', (event) => { if (!event.persisted) dispose(); }, { once: true });
    await runtime.bootstrapGame(bootstrapOptions);
  } catch (error) {
    console.error('LifeQuest startup failed', error);
    if (stores?.getState().status === 'error') return;
    root.setAttribute('aria-busy', 'false');
    root.replaceChildren(BootMessage({ title: t('notifications.roadClosed'), message: t('web.configuration'), retryLabel: t('notifications.tryAgain'), onRetry: () => location.reload() }));
    const preview = el('a', { href: '?fixture=1#/', className: 'button button--secondary', text: t('web.fixtureOpen') });
    root.querySelector('.boot__message').append(preview);
  }
}

if (globalThis.document?.getElementById('app')) void boot();
