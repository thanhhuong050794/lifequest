# Integration acceptance — 4 December 2026

Checkout: `C:/Users/Admin/.codex/worktrees/f5d1/LifeQuest-HeroWardrobe`.
Branch: `codex/integration-web`.

Integrated source commits: domain `350fe63`, Firebase `fbbd209`, shell `67d246e`,
Character/Rewards/Campaign `221f54a`, Home/Quests/Progress `902435b`,
Auth language preservation `2be242c` (integrated as `fc9e9e9`).

## Build and domain

- Static build succeeded: 75 browser JavaScript modules, 220 verified relative
  imports, complete route bundles. Output: `web/dist/`.
- Pure game-rule suite passed; 12 domain contract tests passed.
- Direct reference parity: 8 tests passed, including 2,592 quest/class/passive
  combinations, 1,486 Zod boundary inputs, and all 60 campaign stages.
- Router, 954 locale keys, interpolation/plurals, errors and feature fixture checks passed.
- Three journey screen tests passed: six new route mounts in both languages,
  command pending guard, search state, full quest draft submission and cleanup.

## Firebase Emulator

Eight integration tests passed against Auth/Firestore on `demo-lifequest`:
onboarding/reload, concurrent completion, concurrent onboarding, command receipt
replay, failed purchase/offline consistency, Rules isolation, in-flight account
switch, and quest/profile/attribute/skill/equipment/campaign persistence.

Permission-denied log lines in the Rules test are expected assertions for
unauthorized and unversioned writes. No production project was contacted for save writes.

## Actual browser and responsive

Chrome headless passed against the **built `dist` artifact**, using its actual UI:
email/password registration → onboarding form → quest detail Complete button →
reward dialog Continue → language change → reload without another sign-in.
UID, EXP, gold, level, completion history and language matched; no repeated notice
or page error occurred.

The same run checked 88 route/language/viewport combinations: eleven routes,
English/Vietnamese, 390/767/768/1100 px. All had no document horizontal overflow,
correct sidebar breakpoint, local Be Vietnam Pro, and no placeholder/untranslated
key screens. Routes included all six tabs, quest board/form, skill tree, empty
battle deep link and Settings. Metrics and sixteen screenshots are in ignored
`web/firebase/qa/`; representative Home, Quests and Character screenshots were
visually inspected. This is functional/layout acceptance, not a pixel-diff claim
for every possible character/save state.

Integration fixes: translate system quest names in Home suggestions; refresh
system assignments on focus/visibility and local midnight; add reproducible
static build/preview commands and browser route matrix.

## Run and remaining scope

Exact commands and local URL: [README](./README.md). Automated tests stop their
owned Emulator processes; run the two documented terminals to use the app.
No external worktree environment variables are needed in this integrated checkout.

The requested local web integration runs end-to-end. Production Firebase settings,
production Rules deployment and hosting publication are deliberately not performed.
Runtime Firebase SDK loading still requires internet access to the official CDN.
Emulator save data is temporary unless explicitly exported/imported.

## Auth language follow-up

After integrating `2be242c`, `npm --prefix web run check` and the static build
passed again. Shell checks cover a new account inheriting the Auth language and
an existing account retaining its saved language. Chrome on the built artifact
also passed: choose Vietnamese on Auth, register through the translated form,
verify Vietnamese onboarding, continue character creation, complete a quest via
UI, and reload with matching save/language. No publication was performed.
