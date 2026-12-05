import { el, AppText, Icon, BootMessage } from '../ui/index.js';
import { i18n, profileErrorMessage } from '../i18n/index.js';
import { destinations, activeDestination, isTabRoute, resolveScreen } from './routes.js';
import { mountNotices } from './notices.js';
import { connectCommands } from './commands.js';
import { backgroundSource } from '../domain/catalog/backgrounds.js';

export function mountApp(root, { runtime, stores, router, fixture = false, bootstrapOptions = {} }) {
  const { t } = i18n;
  let disposeScreen = () => {}, disposeNotices = () => {}, controller = null, version = 0, mountedKey = null, shell;
  let lastStatus = stores.getState().status;
  let onboardingFinished = false;
  const selectedBackgrounds = new Map();
  const commands = connectCommands(runtime, stores);
  const cleanup = () => { controller?.abort(); disposeScreen(); disposeNotices(); disposeScreen = () => {}; disposeNotices = () => {}; };

  function nav(path) {
    const current = activeDestination(path);
    const navLink = (item, mobile) => el('a', { className: mobile ? 'tab-link' : 'sidebar-link', href: router.href(item.path), 'aria-current': (item.path === '/settings' ? path === item.path : item.path === current) ? 'page' : null },
      [Icon({ name: `${item.icon}${(item.path === current || item.path === path) ? '' : '-outline'}`, size: mobile ? 20 : 18 }), el('span', { className: mobile ? 'tab-link__label' : '', text: t(`navigation.${item.key}`) })]);
    const sidebar = el('aside', { className: 'sidebar' }, [el('div', { className: 'sidebar__brand' }, [AppText({ text: t('home.eyebrow'), variant: 'label' }), AppText({ text: 'LifeQuest', variant: 'heading', color: 'var(--color-gold-bright)' })]),
      el('nav', { className: 'sidebar__nav', 'aria-label': t('web.menu') }, destinations.map((item) => navLink(item, false))),
      navLink({ path: '/settings', key: 'settings', icon: 'settings' }, false)]);
    const tabs = el('nav', { className: 'tab-bar', 'aria-label': t('web.menu') }, destinations.map((item) => navLink(item, true)));
    return { sidebar, tabs };
  }
  function updateNavigation() {
    if (!shell) return;
    const route = router.getRoute();
    const navigation = nav(route.pathname);
    shell.sidebar.replaceWith(navigation.sidebar); shell.sidebar = navigation.sidebar;
    shell.tabs.replaceWith(navigation.tabs); shell.tabs = navigation.tabs;
    shell.sidebar.hidden = !shell.showNavigation;
    shell.tabs.hidden = !shell.showNavigation || !isTabRoute(route.pathname);
    shell.skip.textContent = t('web.skip');
    if (shell.fixtureLabel) shell.fixtureLabel.textContent = t('web.fixture');
  }
  async function render() {
    const state = stores.getState();
    if (state.status !== 'initializing') i18n.applySavedLanguage(state.language);
    root.setAttribute('aria-busy', String(['initializing', 'loading'].includes(state.status)));
    const route = router.getRoute();
    if (lastStatus === 'onboarding' && state.status === 'ready') onboardingFinished = true;
    lastStatus = state.status;
    if (state.status === 'ready' && (onboardingFinished || ['/auth', '/onboarding'].includes(route.pathname))) {
      onboardingFinished = false; router.navigate('/', { replace: true }); return;
    }
    const guarded = state.status === 'signedOut' ? '/auth' : state.status === 'onboarding' ? '/onboarding' : route.pathname;
    const errorCode = state.status === 'error' ? state.bootstrapError?.code ?? '' : '';
    const key = `${state.status}:${guarded}:${route.query}:${route.params.id ?? ''}:${errorCode}`;
    if (key === mountedKey) return;
    mountedKey = key; const thisVersion = ++version;
    cleanup(); shell = null;
    if (['initializing', 'loading', 'error'].includes(state.status)) {
      root.replaceChildren(BootMessage({ title: state.status === 'error' ? t('notifications.roadClosed') : 'LifeQuest',
        message: state.status === 'error' ? profileErrorMessage(state.bootstrapError, state.user) : t('web.loading'),
        retryLabel: t('notifications.tryAgain'), onRetry: state.status === 'error' ? () => {
          const retry = state.user ? runtime.refreshGame() : runtime.bootstrapGame(bootstrapOptions);
          void retry.catch(() => {});
        } : undefined,
        secondaryLabel: t('auth.signOut'), onSecondary: state.status === 'error' && state.user ? () => { void commands.signOut().catch(() => {}); } : undefined }));
      return;
    }
    const showNavigation = state.status === 'ready';
    const { sidebar, tabs } = nav(route.pathname);
    sidebar.hidden = !showNavigation; tabs.hidden = !showNavigation || !isTabRoute(route.pathname);
    const main = el('main', { className: 'app-main', id: 'main-content', tabIndex: -1 });
    const wallpaper = el('div', { className: 'app-main__wallpaper', 'aria-hidden': 'true', hidden: true });
    const wallpaperKey = `lifequest.content-background.${state.user?.uid ?? state.game?.uid ?? 'preview'}`;
    let backgroundId = selectedBackgrounds.get(wallpaperKey) ?? '';
    if (showNavigation && !selectedBackgrounds.has(wallpaperKey)) {
      try { backgroundId = localStorage.getItem(wallpaperKey) ?? ''; } catch {}
    }
    const showBackground = id => {
      const source = backgroundSource(id);
      wallpaper.hidden = !source;
      wallpaper.replaceChildren();
      if (source) {
        const image = el('img', { alt: '', decoding: 'async', on: {
          load: () => { image.style.maxWidth = `${image.naturalWidth * 2}px`; },
        } });
        image.src = source;
        wallpaper.append(image);
      }
      backgroundId = source ? id : '';
    };
    if (showNavigation) showBackground(backgroundId);
    const banners = el('div', { className: 'notice-banners', 'aria-live': 'polite' });
    const screen = el('div', { className: 'screen-host' });
    const overlay = el('div');
    const skip = el('a', { className: 'skip-link', href: '#main-content', text: t('web.skip') });
    skip.addEventListener('click', (event) => { event.preventDefault(); main.focus(); });
    const fixtureLabel = fixture ? el('span', { className: 'fixture-label', text: t('web.fixture') }) : null;
    main.append(...[wallpaper, fixtureLabel, banners, screen].filter(Boolean));
    const frame = el('div', { className: `app-shell ${showNavigation && isTabRoute(route.pathname) ? 'app-shell--tabs' : ''}` }, [skip, sidebar, main, tabs, overlay]);
    root.replaceChildren(frame); shell = { sidebar, tabs, showNavigation, skip, fixtureLabel };
    controller = new AbortController();
    const context = { route: { ...route, pathname: guarded }, router, stores, commands, i18n, signal: controller.signal,
      getContentBackground: () => backgroundId,
      setContentBackground: id => {
        showBackground(id);
        selectedBackgrounds.set(wallpaperKey, backgroundId);
        try {
          if (backgroundId) localStorage.setItem(wallpaperKey, backgroundId);
          else localStorage.removeItem(wallpaperKey);
        } catch {}
      },
      ...(fixture ? { fixtureDomain: runtime.fixtureDomain } : {}) };
    disposeNotices = mountNotices({ banners, overlay }, context);
    if (showNavigation) {
      void import('../features/selfie/camera.js').then(({ mountSelfie }) => {
        if (!context.signal.aborted) mountSelfie(frame, context, isTabRoute(route.pathname));
      }).catch(error => console.warn('Selfie camera unavailable', error));
    }
    const mount = await resolveScreen(context.route, { fixture });
    if (thisVersion !== version || context.signal.aborted) return;
    disposeScreen = mount(screen, context) ?? (() => {});
    document.title = `${t(`navigation.${destinations.find((item) => item.path === route.pathname)?.key ?? (guarded === '/settings' ? 'settings' : 'home')}`)} · LifeQuest`;
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    // Do not steal focus from a form on a store refresh; this only runs on mount.
    main.focus({ preventScroll: true });
  }
  const onState = () => { void render(); };
  const offState = stores.subscribe(onState);
  const offRoute = router.subscribe(onState);
  const offLanguage = i18n.subscribeLanguage(updateNavigation);
  void render();
  return () => { version += 1; cleanup(); offState(); offRoute(); offLanguage(); };
}
