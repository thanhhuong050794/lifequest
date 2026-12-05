# Firebase Emulator verification

The web app is configured for Firebase project `vibecoding-c4196`. Enable Email/Password in Firebase Authentication, create Firestore, and deploy `firestore.rules` to this project before using account saves. Deployment has not been performed by this change. These commands use the
`demo-lifequest` project and write only to the local Auth/Firestore emulators.
Requires Node 20+ and Java 21.

```powershell
cd web/firebase
npm ci
npm test
# Or keep emulators open while running the web shell:
npm run emulators
```

Emulator endpoints: Auth `127.0.0.1:9099`, Firestore `127.0.0.1:8080`, UI
`http://127.0.0.1:4000`. Serve the `web/` directory over HTTP and supply the demo
bootstrap options documented in `../js/game/README.md`. Firebase Auth persists
the browser session locally; a reload rehydrates the save for that UID.
The test runner caches emulator binaries inside `.emulator-cache/` and cleans up
only its own Java child if the Firebase CLI leaves it listening on Windows.

While Agent 1 is in a separate checkout, the test-only loader can read that domain
without copying or changing its files:

```powershell
$env:LIFEQUEST_DOMAIN_ROOT = 'C:/path/to/agent-1/web/js/domain'
npm test
```

After integration the environment variable is unnecessary. The production loader
uses only relative domain imports; the read-only loader is never included in the
browser shell. Test SDK loading is injected into an isolated runtime, permitting
two independent sessions against the same actual emulator.

For the actual browser reload check, use an installed Chrome (no browser download
is performed). The shell and domain can also be read from their separate worktrees:

```powershell
$env:LIFEQUEST_SHELL_ROOT = 'C:/path/to/agent-3/web' # omit after integration
# Optional on systems with Chrome elsewhere:
$env:LIFEQUEST_CHROME_PATH = 'C:/path/to/chrome'
npm run test:browser
```

The browser check uses an isolated headless profile, runs the actual shell, creates
an account/save, completes a daily, changes language, and reloads without another
sign-in call. It compares UID, EXP, gold, history and language after restoration.

The suite covers onboarding, reload, concurrent completion/onboarding, concurrent
different quest rewards, purchase failure after queuing a write, offline failure,
owner isolation, revision enforcement, and account switching. Tests require
`FIRESTORE_EMULATOR_HOST` so accidental production execution fails before writes.

All collection reads currently use the complete one-save working set, so no
composite indexes are required. The indexes file is intentionally empty. Rules
allow owner-only access, forbid root deletion, and require child mutations to
advance the parent revision in the same atomic write. They do not attempt to
make client-side game calculations tamper-proof.

Run production configuration and any deployment as a separate authorized step.
