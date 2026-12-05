# LifeQuest web — local Firebase integration

This is the vanilla HTML/CSS/ES-module web application. It uses Firebase Auth and
Firestore; game rules execute in the browser. All verification writes target the
local `demo-lifequest` emulators. No production Firebase project is configured.

## Run

Requires Node 24+, Java 21 and an installed Chrome for browser checks.
From the repository root, use two terminals:

```powershell
# Terminal 1: install once, then start Auth/Firestore Emulator
npm --prefix web/firebase ci
npm --prefix web/firebase run emulators

# Terminal 2: serve the app (no frontend dependencies to install)
npm --prefix web run dev
```

Open **http://127.0.0.1:8093/**. Register an email/password account, create a
character, then complete quests. Reload restores the same signed-in account and
save. Emulator data lasts for the emulator session. Use explicit emulator export
and import if test data must survive shutting down the suite.

On localhost the game automatically selects the local demo emulators. Hosting on
another hostname requires an explicit `window.LIFEQUEST_CONFIG` before the module
entry starts; production configuration/deployment is a separate step.

## Checks and static build

Stop any manually running emulator suite before the automated emulator checks.

```powershell
npm --prefix web run check
npm --prefix web/firebase test
npm --prefix web/firebase run test:browser
$env:LIFEQUEST_INTEGRATION_CHECK = '1'
npm --prefix web/firebase run test:browser
Remove-Item Env:LIFEQUEST_INTEGRATION_CHECK
npm --prefix web run build
npm --prefix web run preview
```

The static build verifies relative module imports and every route bundle, then
writes `web/dist/`. Preview serves that directory at the same local port 8093.
The integration browser check uses real Auth and save commands, checks routes in
English/Vietnamese at 390, 767, 768 and 1100 px, and saves screenshots/metrics to
the ignored `web/firebase/qa/` directory.

The original Expo implementation remains available for reference in `app/` and
`src/`. Domain details: `js/domain/README.md`. Store/command contract:
`js/game/README.md`. Emulator details and Rules: `firebase/README.md`.
