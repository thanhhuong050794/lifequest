# Domain verification

Run from the repository root. Browser domain modules need no package install or
build. The dependency-free suites use Node's standard library:

```sh
node web/tests/check-game-rules.mjs
node --test web/tests/domain-contract.test.mjs
```

`check-game-rules.mjs` ports the pure assertions from
`scripts/check-game-rules.ts` at `dbff4d7`, retaining fixed expected results for
quest completion, recurrence, system assignments, Main Story, levels, passive
bonuses, skills, equipment, achievements, notices, activity and campaign.
SQLite migration/transaction, locale and Zustand assertions are excluded because
they belong to persistence/UI verification.

`domain-contract.test.mjs` adds 12 tests for browser module loading, immutability,
planner output/deduplication/order/scopes, milestone and adventure timing,
reward notices and native boundary validation.

For direct comparison with the unchanged TypeScript source, use Node 24+ with the
root project's existing Zod dependency installed:

```sh
node --test web/tests/domain-parity.test.mjs
```

The parity suite compares all existing runtime exports/catalog/rule values,
2,592 quest/class/passive combinations, local calendar rotation, skill ranks and
loadouts, all equipment and all 60 campaign stages with controlled RNG. It also
compares 1,486 valid/invalid/normalized inputs against the original Zod schemas
and checks the extracted settlement against the former calculation in each scope.
The Node-only loader resolves the reference's `@/` imports; it never runs in the
browser. If dependencies are installed in another checkout, set
`LIFEQUEST_REFERENCE_ROOT` to that checkout before running parity. No dependency
path is embedded in the test or runtime.

JSDoc is checked in strict mode with the existing TypeScript dev dependency:

```sh
node node_modules/typescript/bin/tsc -p web/tests/tsconfig.domain.json
```

These checks do not write save data and do not contact Firebase. Emulator
integration still needs to verify current-period selection, revision consistency,
duplicate completion/purchase prevention, transaction rollback, notice publication
only after commit, reload and account isolation.
