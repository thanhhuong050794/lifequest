import assert from 'node:assert/strict';
import { parseRoute, createRouter } from './router.js';
import { createFixture } from './fixture.js';
import { en } from '../i18n/en.js';
import { vi } from '../i18n/vi.js';
import { t, applySavedLanguage, errorMessage } from '../i18n/index.js';
import { connectCommands } from './commands.js';

const route = parseRoute('#/quest/a%20b?filter=today&id=x');
assert.equal(route.params.id, 'a b');
assert.equal(route.query.get('filter'), 'today');
assert.equal(parseRoute('/quest/edit?id=x').params.id, undefined);
assert.equal(parseRoute('/quest/board').params.id, undefined);
assert.equal(parseRoute('/quest/%ZZ').params.id, '');
assert.equal(parseRoute('//external.test').pathname, '/');

function fakeBrowser() {
  const listeners = new Map(), entries = [{ url: 'https://fixture.test/#/', state: null }]; let index = 0;
  const location = { hash: '#/', href: entries[0].url };
  const sync = () => { location.href = entries[index].url; location.hash = new URL(location.href).hash; };
  const emit = () => { sync(); listeners.get('popstate')?.(); };
  const history = {
    get state() { return entries[index].state; },
    replaceState(state, unused, url) { entries[index] = { state, url: new URL(url, location.href).href }; sync(); },
    pushState(state, unused, url) { entries.splice(index + 1); entries.push({ state, url: new URL(url, location.href).href }); index++; sync(); },
    back() { if (index) { index--; emit(); } }, forward() { if (index + 1 < entries.length) { index++; emit(); } },
  };
  return { history, location, addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: (name) => listeners.delete(name) };
}
const browser = fakeBrowser(), router = createRouter(browser);
router.navigate('/quests?filter=weekly'); router.navigate('/quest/a%20b');
router.back('/'); assert.equal(router.getRoute().query.get('filter'), 'weekly');
browser.history.forward(); assert.equal(router.getRoute().params.id, 'a b');
router.navigate('/settings', { replace: true }); assert.equal(router.getRoute().pathname, '/settings');
router.back('/'); router.back('/'); router.back('/character'); assert.equal(router.getRoute().pathname, '/character');
router.dispose();

const keys = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) => typeof value === 'string' ? [prefix + key] : keys(value, prefix + key + '.'));
assert.deepEqual(keys(en).sort(), keys(vi).sort());
applySavedLanguage('vi'); assert.equal(t('navigation.home'), 'Trang chủ');
assert.equal(t('onboarding.bonus', { value: 3 }), '+3 cho mỗi chỉ số chính');
assert.equal(errorMessage({ code: 'auth/email-already-in-use' }), vi.auth.accountExists);
applySavedLanguage('en'); assert.match(t('achievements.requirements.skills_unlocked', { count: 2 }), /2 passive skills/);

const memory = new Map(); const storage = { getItem: (key) => memory.get(key), setItem: (key, value) => memory.set(key, value) };
let fixture = createFixture({ storage, initialLanguage: 'vi' });
await fixture.auth.register({ email: 'one@example.test', password: 'fixture-password' });
assert.equal(fixture.stores.getState().status, 'onboarding');
await assert.rejects(fixture.commands.createCharacter({ name: 'A', classId: 'ranger', avatarId: 'moon' }), { code: 'too_short' });
await fixture.commands.createCharacter({ name: 'Hà Mỹ', classId: 'ranger', avatarId: 'moon' });
assert.equal(fixture.stores.getState().status, 'ready');
fixture.publishNotice({ id: 'notice', kind: 'levelUp', payload: { level: 2, pointsEarned: 3, levelsGained: 1 } });
fixture.stores.dismissNotice('notice'); assert.equal(fixture.stores.getState().notices.length, 0);
await fixture.auth.signOut(); assert.equal(fixture.stores.getState().game, null);
await fixture.auth.signIn({ email: 'two@example.test', password: 'fixture-password' });
assert.equal(fixture.stores.getState().status, 'onboarding');
await fixture.auth.signOut();
await fixture.auth.signIn({ email: 'one@example.test', password: 'fixture-password' });
fixture = createFixture({ storage });
assert.equal(fixture.stores.getState().game.character.name, 'Hà Mỹ');
assert.equal(fixture.stores.getState().language, 'vi');
assert(!memory.values().next().value.includes('fixture-password'));

// The runtime resets language while restoring Auth; only a missing save inherits
// the language selected before sign-in. Existing cloud settings win otherwise.
let authState = { language: 'vi', status: 'signedOut' }, languageWrites = 0;
const authStores = { getState: () => authState };
const authRuntime = { commands: { setAppLanguage: async (language) => { languageWrites++; authState.language = language; } },
  auth: { register: async () => { authState = { language: 'en', status: 'onboarding' }; },
    signIn: async () => { authState = { language: 'en', status: 'ready' }; }, signOut: async () => {} } };
const connected = connectCommands(authRuntime, authStores);
await connected.register({ email: 'test@example.test', password: 'fixture-only' });
assert.equal(authState.language, 'vi'); assert.equal(languageWrites, 1);
authState = { language: 'vi', status: 'signedOut' };
await connected.signIn({ email: 'saved@example.test', password: 'fixture-only' });
assert.equal(authState.language, 'en'); assert.equal(languageWrites, 1);
console.log(`Passed router history/deep links, ${keys(en).length} locale keys, interpolation/plurals/errors, fixture onboarding/reload/account isolation, and Auth language handoff.`);
