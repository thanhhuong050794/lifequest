/** Route paths are logical paths. Only href() adds the hash transport. */
export function parseRoute(input = '/') {
  const raw = input.startsWith('#') ? input.slice(1) : input;
  const url = new URL(raw.startsWith('/') && !raw.startsWith('//') ? raw : '/', 'https://lifequest.invalid');
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  let params = {};
  const match = /^\/quest\/([^/]+)$/.exec(pathname);
  if (match && !['edit', 'board'].includes(match[1])) {
    try { params = { id: decodeURIComponent(match[1]) }; } catch { params = { id: '' }; }
  }
  return { pathname, params, query: url.searchParams };
}
export function createRouter(browser = window) {
  const listeners = new Set();
  const key = 'lifequestNavigation';
  let current = browser.history.state?.[key]?.index ?? 0;
  let floor = current;
  const href = (path) => {
    const route = parseRoute(path);
    const search = route.query.toString();
    return `#${route.pathname}${search ? `?${search}` : ''}`;
  };
  const getRoute = () => parseRoute(browser.location.hash || '/');
  const notify = () => { for (const listener of listeners) listener(getRoute()); };
  const write = (path, replace) => {
    const target = href(path);
    if (!replace && target === browser.location.hash) return;
    if (!replace) current += 1;
    browser.history[replace ? 'replaceState' : 'pushState']({ ...browser.history.state, [key]: { index: current } }, '', target);
    notify();
  };
  const onHistory = () => { current = browser.history.state?.[key]?.index ?? floor; notify(); };
  browser.addEventListener('popstate', onHistory);
  // Native anchor hash changes do not go through navigate(). Mark their entries too.
  const onHash = () => {
    if (!browser.history.state?.[key]) {
      current += 1;
      browser.history.replaceState({ ...browser.history.state, [key]: { index: current } }, '', browser.location.href);
    }
    notify();
  };
  browser.addEventListener('hashchange', onHash);
  browser.history.replaceState({ ...browser.history.state, [key]: { index: current } }, '', browser.location.href);
  return {
    navigate: (path, { replace = false } = {}) => write(path, replace),
    back: (fallbackPath = '/') => current > floor ? browser.history.back() : write(fallbackPath, true),
    getRoute, href,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    dispose() { browser.removeEventListener('popstate', onHistory); browser.removeEventListener('hashchange', onHash); listeners.clear(); },
  };
}
export const router = globalThis.window ? createRouter() : null;
export const navigate = (...args) => router.navigate(...args);
export const back = (...args) => router.back(...args);
export const getRoute = () => router.getRoute();
export const href = (path) => router.href(path);
