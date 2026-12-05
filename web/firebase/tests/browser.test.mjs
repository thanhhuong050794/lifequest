import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

test('browser Auth survives reload; quest reward and language restore without signing in again', {
  skip: process.env.LIFEQUEST_BROWSER_CHECK !== '1', timeout: 120000,
}, async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Browser writes require the Emulator Suite');
  const webRoot = process.env.LIFEQUEST_WEB_ROOT || fileURLToPath(new URL('../../', import.meta.url));
  const shellRoot = process.env.LIFEQUEST_SHELL_ROOT || webRoot;
  const domainRoot = process.env.LIFEQUEST_DOMAIN_ROOT || path.join(webRoot, 'js/domain');
  const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf' };
  const server = createServer(async (request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const candidates = pathname.startsWith('/js/domain/')
      ? [[domainRoot, pathname.slice('/js/domain/'.length)]]
      : [[webRoot, pathname === '/' ? 'index.html' : pathname.slice(1)],
        [shellRoot, pathname === '/' ? 'index.html' : pathname.slice(1)]];
    for (const [root, relative] of candidates) {
      const filename = path.resolve(root, relative);
      if (!filename.startsWith(`${path.resolve(root)}${path.sep}`)) continue;
      try {
        const bytes = await readFile(filename);
        response.writeHead(200, { 'Content-Type': mime[path.extname(filename)] || 'application/octet-stream' });
        response.end(bytes); return;
      } catch {}
    }
    response.writeHead(404); response.end('Not found');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true,
      executablePath: process.env.LIFEQUEST_CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
    const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1100, height: 800 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(async () => { window.checkStores = await import('./js/state/store.js'); });
    await page.waitForFunction(() => window.checkStores.getState().status === 'signedOut', undefined, { timeout: 60000 });
    await page.getByRole('button', { name: 'Tiếng Việt', exact: true }).click();
    await page.waitForFunction(() => window.checkStores.getState().language === 'vi');
    const authCopy = await page.evaluate(async () => {
      const { t } = await import('./js/i18n/index.js');
      return Object.fromEntries(['needAccount', 'email', 'password', 'signUp'].map(key => [key, t(`auth.${key}`)]));
    });
    await page.getByRole('button', { name: authCopy.needAccount, exact: true }).click();
    await page.getByLabel(authCopy.email, { exact: true }).fill(`browser-${crypto.randomUUID()}@example.test`);
    await page.getByLabel(authCopy.password, { exact: true }).fill('browser-emulator-password');
    await page.getByRole('button', { name: authCopy.signUp, exact: true }).click();
    await page.waitForFunction(() => window.checkStores.getState().status === 'onboarding' && window.checkStores.getState().language === 'vi');
    assert.equal(await page.locator('html').getAttribute('lang'), 'vi');
    // Continue the remaining UI flow in English after verifying the Auth handoff.
    await page.getByRole('button', { name: 'English', exact: true }).click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.getByLabel('Character name', { exact: true }).fill('Browser Hero');
    await page.locator('.avatar-choice').nth(1).click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.locator('.class-choice').first().click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.getByRole('button', { name: 'Begin the quest', exact: true }).click();
    await page.waitForFunction(() => window.checkStores.getState().status === 'ready');
    const questId = await page.evaluate(() => window.checkStores.getSnapshot().quests.find(row => row.questType === 'daily' && !row.archivedAt).id);
    await page.evaluate(async id => (await import('./js/app/router.js')).router.navigate(`/quest/${encodeURIComponent(id)}`), questId);
    await page.getByRole('button', { name: 'Complete', exact: true }).click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('dialog').getByRole('button', { name: 'Continue', exact: true }).click();
    const committed = await page.evaluate(async () => {
      const { commands } = await import('./js/game/index.js');
      await commands.setAppLanguage('vi');
      const s = window.checkStores.getSnapshot();
      return { uid: s.uid, gold: s.player.gold, experience: s.character.experience, level: s.character.level,
        completions: s.completions, language: s.settings.language };
    });
    // Firestore keeps a streaming request open; readiness is the store barrier.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.evaluate(async () => { window.checkStores = await import('./js/state/store.js'); });
    await page.waitForFunction(() => window.checkStores.getState().status === 'ready', undefined, { timeout: 60000 });
    const restored = await page.evaluate(() => {
      const s = window.checkStores.getSnapshot();
      return { uid: s.uid, gold: s.player.gold, experience: s.character.experience, level: s.character.level,
        completions: s.completions, language: s.settings.language };
    });
    assert.deepEqual(restored, committed);
    assert.equal(await page.evaluate(() => window.checkStores.getState().notices.length), 0);
    assert.equal(await page.locator('html').getAttribute('lang'), 'vi');
    if (process.env.LIFEQUEST_INTEGRATION_CHECK === '1') {
      const directory = new URL('../qa/', import.meta.url);
      await mkdir(directory, { recursive: true });
      const metrics = [];
      for (const language of ['en', 'vi']) {
        await page.evaluate(async language => (await import('./js/game/index.js')).commands.setAppLanguage(language), language);
        for (const width of [390, 767, 768, 1100]) {
          await page.setViewportSize({ width, height: 900 });
          for (const route of ['/', '/quests', '/campaign', '/character', '/rewards', '/progress', '/quest/board', '/quest/edit', '/character/skills', '/campaign/battle', '/settings']) {
            await page.evaluate(async route => (await import('./js/app/router.js')).router.navigate(route), route);
            await page.locator('.screen-host h1').first().waitFor();
            await page.evaluate(() => document.fonts.ready);
            const metric = await page.evaluate(() => ({
              overflow: document.documentElement.scrollWidth > innerWidth + 1,
              sidebar: getComputedStyle(document.querySelector('.sidebar')).display,
              tabs: getComputedStyle(document.querySelector('.tab-bar')).display,
              text: document.querySelector('.screen-host').innerText,
              font: getComputedStyle(document.querySelector('.screen-host h1')).fontFamily,
            }));
            assert.equal(metric.overflow, false, `${language} ${width} ${route} overflows`);
            assert.ok(!/This screen is being prepared|Màn hình này đang được chuẩn bị/.test(metric.text), route);
            assert.ok(!/\b(?:web|character|quests|campaign|progress)\.[a-zA-Z]/.test(metric.text), `${route} untranslated key`);
            assert.match(metric.font, /Be Vietnam Pro/);
            if (width >= 768) assert.notEqual(metric.sidebar, 'none');
            else assert.equal(metric.sidebar, 'none');
            metrics.push({ language, width, route, overflow: metric.overflow });
            if ([390, 1100].includes(width) && ['/', '/quests', '/character', '/progress'].includes(route)) {
              await page.screenshot({ path: fileURLToPath(new URL(`${route === '/' ? 'home' : route.slice(1)}-${language}-${width}.png`, directory)), fullPage: true });
            }
          }
        }
      }
      await writeFile(new URL('responsive.json', directory), JSON.stringify(metrics, null, 2));
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
});
