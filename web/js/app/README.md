# Web shell integration

Serve the `web/` directory with an HTTP server, for example `python -m http.server 8093 --bind 127.0.0.1 --directory web` from the repository root. Open `http://127.0.0.1:8093/?fixture=1#/` for the explicit UI fixture. It stores only fixture accounts/save data in sessionStorage; it never stores passwords or writes Firebase. Omit `?fixture=1` for Agent 2's runtime.

Before the module entry runs, set `window.LIFEQUEST_CONFIG = { firebaseConfig, emulators }` using the agreed Firebase configuration. The shell imports `../game/index.js` and `../state/store.js`. It calls `bootstrapGame({ ...LIFEQUEST_CONFIG, initialLanguage })`; Auth, listeners, hydration and cloud writes remain owned by that runtime. No real configuration or deployment is included here.

## Screen contract

Export `mountScreen(container, context)` and return a cleanup function. Context has `{route, router, stores, commands, i18n, signal}`. Subscribe through `stores.subscribe(listener)` and call `stores.getState()` for the current AppState. Use `signal` for listeners and abort guards; commands are not cancelled by navigating away. `commands` contains the runtime's game commands plus shell adapters `signIn(input)`, `register(input)`, `signOut()` for Auth screens. Auth inputs are `{email,password}`.

The hash router exposes `navigate(path,{replace})`, `back(fallbackPath)`, `getRoute()`, `href(path)`. Route objects contain `pathname`, decoded `params`, and `query: URLSearchParams`. Pass logical paths (`/quest/edit?id=...`), and use `router.href()` for links. Supported routes are `/`, `/quests`, `/campaign`, `/character`, `/rewards`, `/progress`, `/auth`, `/onboarding`, `/settings`, `/quest/board`, `/quest/edit`, `/quest/:id`, `/character/skills`, `/campaign/battle`.

`commands.js` adapts Auth without changing the runtime API. It captures the language selected on Auth and reapplies it only when the authenticated account needs onboarding, because Auth restoration may reset session language. Existing saves keep their persisted language. `verify.mjs` exercises both cases with a runtime that resets language during authentication.

`routes.js` contains feature module paths. A feature may instead call `registerScreen(logicalRoute, mountScreen)` before mount. Missing feature bundles have localized placeholders during integration; they do not implement gameplay. A direct URL survives sign-in; a newly created save opens Home. Fixture mounts receive additional `fixtureDomain` metadata only for UI testing.

## Shared UI

Import from `../ui/index.js` (adjust relative path): `el`, `append`, `watch`, `formatNumber`, `AppText`, `Icon`, `Button`, `Panel`, `Screen`, `ResponsiveColumns`, `ScreenHeader`, `DestinationHeader`, `SectionHeader`, `TextField`, `Badge`, `ProgressBar`, `Metric`, `StatRow`, `EmptyState`, `InlineFeedback`, `BootMessage`, `CharacterMark`, `Monogram`, `CoinMark`, `Rule`, `SoftFade`.

Factories accept one props object and return a DOM element; `children` accepts nodes or nested arrays. Player-authored and translated copy is always text. `TextField` additionally exposes `.input` and `.setError(message)`. `watch(context, render)` renders once and subscribes until abort. `DestinationHeader` accepts `router` and translated `settingsLabel`. `mountLanguagePicker(host,context,options)` is available from `ui/language-picker.js`.

CSS tokens use `--color-*`, `--space-*`, `--radius-*`; inspect `css/tokens.css` for exact names. Common layout classes are `.stack`, `.row`, `.grow`. Shared CSS is owned by Agent 3; feature authors add their own feature stylesheet. Sidebar begins at 768px; desktop at 1100px. Page max widths are 960/1120px and form max width is 680px. Fonts and Ionicons 7.4.0 SVG assets are bundled with licenses.

English/Vietnamese source copy and key structure are preserved under `js/i18n/{en,vi}.js`. `i18n.t()`, `getLanguage()`, `subscribeLanguage()` and `applySavedLanguage()` have no persistence imports. UI language writes go through `commands.setAppLanguage()`. `errorMessage()` maps stable error codes to translated copy.

## Verification

Run `node web/js/app/verify.mjs` on Node 22+ for route history, direct links, locale parity, plural/interpolation, error translation, fixture reload and account isolation. Browser checks additionally cover onboarding with Vietnamese diacritics, Settings, keyboard focus, 390/767/768/1100px, hash back/forward and reload. Fixture tests do not verify Firebase transactions, Auth or Security Rules; those require Agent 2's Emulator runtime.

## Character, Rewards and Campaign

These feature bundles are now supplied at the paths in `routes.js`. Character includes profile, attributes, inventory/equipment, all four skill categories, an interactive branching skill tree and active loadout. Rewards retains the 12-piece catalog. Story retains all five chapters and battle Attack/Skill/Run, committed result display and in-memory battle behavior. Display selectors import Agent 1's `domain/` modules; all persistent actions use Agent 2's command API. Feature CSS stays inside its feature directory.

For an isolated integration preview before cherry-picking dependencies, run:

```powershell
python web/js/app/serve.py --port 8094 --domain-root C:/path/to/agent1/web/js
```

The optional domain root is mounted read-only at `/js/domain/` and `/js/lib/`; it is never copied or changed. After integration, omit `--domain-root` and serve the normal checkout. Open `http://127.0.0.1:8094/?fixture=1&features=1&seed=1&profile=demo#/character` to seed a clearly marked fixture with test gold/points and a demo character. Omit `profile=demo` to test Auth/onboarding. Omit `seed=1` to keep a fresh save. Fixture commands call the real domain selectors/services, but intentionally do not emulate Firestore concurrency, achievement settlement or security rules.

Run `node web/js/app/verify-features.mjs C:/path/to/agent1/web/js` (or omit the path after integration). This checks purchase and duplicate refusal, equip, attribute allocation, profile, skill prerequisites/ranks/loadout, MP, battle settlement and sign-out using the imported domain. The production `campaignSession` shape `{battle,lastRewards}` and Auth object arguments were compared directly with Agent 2's implementation.

Browser verification also confirmed no horizontal overflow at 390/767/768/1100px, mobile stacking versus tablet columns/sidebar, local Be Vietnam Pro, Vietnamese profile editing, purchase/equip, root/active skill unlock and loadout, skill MP consumption, victory/progress, and reload showing no in-memory battle. The skill tree supports keyboard focus, touch scrolling and mouse dragging, and opens centered on its selected root. `preview-notices.html` is an isolated notice fixture: its modal holds controls for 450ms, traps keyboard focus and restores focus on dismissal. Node may print a module-type detection warning because the original Expo root package is unchanged; checks still pass.
