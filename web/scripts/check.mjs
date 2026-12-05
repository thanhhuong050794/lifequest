import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
for (const args of [
  ['web/tests/check-game-rules.mjs'], ['--test', 'web/tests/domain-contract.test.mjs'],
  ['web/js/app/verify.mjs'], ['web/js/app/verify-features.mjs'],
  ['--test', 'web/tests/journey-screens.test.mjs', 'web/tests/profile-bootstrap.test.mjs'],
]) {
  const result = spawnSync(process.execPath, args, { cwd: repoRoot, stdio: 'inherit', windowsHide: true });
  if (result.status !== 0) process.exit(result.status || 1);
}
