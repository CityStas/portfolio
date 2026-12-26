/* Рендерит og:image 1200×630 из tools/og.html в assets/img/og-v4.jpg.
   Запуск (из корня проекта):
     node tools/og.js
   Картинку в og.html править под себя: имя, роль, подпись и превью внизу.
   После пересборки — новое имя файла (og-v5.jpg и т.д.) и правка og:image /
   twitter:image в index.html и games/index.html: мессенджеры кешируют картинку
   по URL. */

const fs = require('fs');
const path = require('path');

let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch (e) {
  const PW = process.env.PW_DIR
    ? path.join(process.env.PW_DIR, 'node_modules', 'playwright')
    : 'playwright';
  ({ chromium } = require(PW));
}

const ROOT = path.resolve(__dirname, '..');
const SRC = 'file:///' + path.join(ROOT, 'tools', 'og.html').replace(/\\/g, '/');
const OUT = path.join(ROOT, 'assets', 'img', 'og-v4.jpg');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

  const errs = [];
  page.on('pageerror', e => errs.push(e.message));

  await page.goto(SRC, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all(
    Array.from(document.images).map(i => i.complete ? null : i.decode().catch(() => null))
  ));
  await page.waitForTimeout(400);

  await page.screenshot({ path: OUT, type: 'jpeg', quality: 86 });
  await browser.close();

  console.log('og-v4.jpg: ' + Math.round(fs.statSync(OUT).size / 1024) + ' KB, 1200x630' +
              (errs.length ? '  ОШИБКИ: ' + errs.join(' | ') : ''));
})();
