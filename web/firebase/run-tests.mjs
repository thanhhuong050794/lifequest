import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const cli = fileURLToPath(new URL('./node_modules/firebase-tools/lib/bin/firebase.js', import.meta.url));
const cache = process.env.FIREBASE_EMULATORS_PATH || path.join(root, '.emulator-cache');
const browserOnly = process.argv.includes('--browser');
const startedAt = new Date().toISOString();
const child = spawn(process.execPath, [cli, 'emulators:exec', '--config', 'firebase.json',
  '--project', 'demo-lifequest', '--only', 'auth,firestore',
  `node --import ./tests/register-domain.mjs --test --test-concurrency=1 ${browserOnly ? 'tests/browser.test.mjs' : 'tests/*.test.mjs'}`], {
  cwd: root, stdio: 'inherit', windowsHide: true,
  env: { ...process.env, CI: 'true', FIREBASE_EMULATORS_PATH: cache,
    LIFEQUEST_BROWSER_CHECK: browserOnly ? '1' : process.env.LIFEQUEST_BROWSER_CHECK || '0' },
});

child.once('error', error => { console.error(error); process.exitCode = 1; });
child.once('exit', code => {
  process.exitCode = code ?? 1;
  if (process.platform !== 'win32') return;
  // Firebase CLI 14's SIGINT shutdown can leave Java listening on Windows.
  // Oracle's Windows Java launcher can reparent the real process. Match this run's
  // creation time, exact cache jar, fixed port and demo project instead of parent PID.
  try {
    execFileSync('powershell.exe', ['-NoProfile', '-Command', `
      $expectedJar = Join-Path $env:LIFEQUEST_TEST_EMULATOR_CACHE 'cloud-firestore-emulator-v1.19.8.jar'
      $started = [datetimeoffset]::Parse($env:LIFEQUEST_TEST_STARTED).UtcDateTime
      Get-CimInstance Win32_Process -Filter "Name = 'java.exe'" |
        Where-Object { $_.CreationDate.ToUniversalTime() -ge $started -and $_.CommandLine.Contains($expectedJar) -and $_.CommandLine.Contains('--port 8080') -and $_.CommandLine.Contains('--project_id demo-lifequest') } |
        ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop }
    `], { windowsHide: true, stdio: 'inherit', env: { ...process.env,
      LIFEQUEST_TEST_STARTED: startedAt, LIFEQUEST_TEST_EMULATOR_CACHE: cache } });
  } catch (error) { console.error('Could not clean up this test run\'s emulator:', error.message); process.exitCode = 1; }
});
