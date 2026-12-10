import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: the LCD promises a character display drawn dot by dot - rows of 5 x 8 cells from its own font, eight custom
 * glyphs, the theme's or a synth look's colours, a backlight that goes off - whose text stays in the page as an
 * <output> of lines equal to what it draws. This drives the shipped files: the canvas and its geometry, the dots of
 * a known glyph read back from the canvas, the text twin after setState / write / glyph / clear, the colours of each
 * look (from the display and from around it) and a theme change, off and on, df$.shadcn.lcd and the render contract.
 */

const FIXTURE = '/tests/e2e/multimedia/lcd.e2e-fixture.html';
const server = startServer();
const browser = await chromium.launch();
let failures = 0;
async function check(label: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    console.log(`  ✓ ${label}`);
  } catch (err) {
    failures++;
    console.error(`  ✗ ${label}\n    ${err instanceof Error ? err.message : err}`);
  }
}
const set = (page: Page, id: string, name: string, config: Record<string, unknown> = {}) =>
  page.$eval(`#${id}`, (el: any, [n, c]) => el.api.setState(n, c), [name, config] as const);
const lcd = (page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as any).df$.shadcn.lcd[f as string](...(a as unknown[])), [fn, args] as const);
const twin = (page: Page, id: string) => page.$$eval(`#${id} .lcd-line`, (ls) => ls.map((l) => l.textContent));
const frame = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/** the colour of the dot at row r, column c of the cell at (row, col), read from the canvas (drawing units) */
const dot = (page: Page, id: string, row: number, col: number, r: number, c: number) =>
  page.$eval(
    `#${id} canvas.lcd-screen`,
    (cv, [row, col, r, c]) => {
      const canvas = cv as HTMLCanvasElement;
      const scale = canvas.width / Number(canvas.style.aspectRatio.split('/')[0]);
      const x = (8 + col * 24 + c * 4 + 1) * scale;
      const y = (10 + row * 40 + r * 4 + 1) * scale;
      const d = canvas.getContext('2d')!.getImageData(Math.round(x), Math.round(y), 1, 1).data;
      return `${d[0]},${d[1]},${d[2]}`;
    },
    [row, col, r, c],
  );

try {
  const page = await browser.newPage({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 2 });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(`${server.url}${FIXTURE}`);
  await page.waitForFunction(() => [...document.querySelectorAll('.lcd')].every((el: any) => el.api));

  await check('each display draws a canvas for its rows and columns at the pixel ratio; the text goes out of sight', async () => {
    const geo = (id: string) => page.$eval(`#${id} canvas.lcd-screen`, (c) => [(c as HTMLCanvasElement).width, (c as HTMLCanvasElement).height, (c as HTMLElement).style.aspectRatio, c.getAttribute('aria-hidden')]);
    assert.deepEqual(await geo('lc-main'), [(16 + 16 * 24 - 4) * 2, (20 + 2 * 40 - 8) * 2, '396 / 92', 'true']);
    assert.deepEqual(await geo('lc-wide'), [(16 + 20 * 24 - 4) * 2, (20 + 4 * 40 - 8) * 2, '492 / 172', 'true']);
    assert.equal(await page.$eval('#lc-main .lcd-text', (e) => Math.round(e.getBoundingClientRect().width)), 1, 'the text twin is visually hidden');
    assert.deepEqual(await page.$eval('#lc-main', (el: any) => el.api.getState().name), 'default');
    assert.deepEqual(await page.$eval('#lc-off', (el: any) => el.api.getState().name), 'off', 'authored data-off');
  });

  await check('the dots: a glyph of the font lit, the cells around it ghosts (the A of "A12")', async () => {
    const lit = await dot(page, 'lc-main', 0, 0, 0, 2);
    const ghost = await dot(page, 'lc-main', 0, 0, 0, 0);
    assert.notEqual(lit, ghost, `lit ${lit} vs ghost ${ghost}`);
    assert.equal(await dot(page, 'lc-main', 0, 0, 4, 0), lit, 'the crossbar of the A');
    assert.equal(await dot(page, 'lc-main', 0, 15, 3, 2), ghost, 'a blank cell');
  });

  await check('setState writes the lines (cut and padded to the columns) into the text twin and the canvas', async () => {
    await set(page, 'lc-main', 'default', { lines: ['Hello, LCD world!!', 'x'] });
    await frame(page);
    assert.deepEqual(await twin(page, 'lc-main'), ['Hello, LCD world', 'x']);
    assert.deepEqual(await page.$eval('#lc-main', (el: any) => el.api.getState().config.lines), ['Hello, LCD world', 'x               ']);
    assert.notEqual(await dot(page, 'lc-main', 1, 0, 2, 0), await dot(page, 'lc-main', 1, 1, 2, 0), 'the x drawn, the cell after it blank');
  });

  await check('write() at a position, over what is there; a newline goes on at the next row; clear()', async () => {
    assert.deepEqual(await lcd(page, 'write', '#lc-main', ['A12 Dual Saws', 'Cutoff']), ['A12 Dual Saws   ', 'Cutoff          ']);
    assert.deepEqual(await lcd(page, 'write', '#lc-main', '100', { row: 1, col: 13 }), ['A12 Dual Saws   ', 'Cutoff       100']);
    assert.deepEqual(await lcd(page, 'write', '#lc-main', 'B\nRes', { col: 0 }), ['B12 Dual Saws   ', 'Resoff       100']);
    assert.deepEqual(await lcd(page, 'text', '#lc-main'), ['B12 Dual Saws', 'Resoff       100']);
    await lcd(page, 'clear', '#lc-main');
    assert.deepEqual(await twin(page, 'lc-main'), ['', '']);
  });

  await check('custom glyphs: defined dot by dot, written as U+E000 + index (or U+0000 ...), shown as a middle dot in the text', async () => {
    const ch = await lcd(page, 'glyph', '#lc-main', 3, [31, 31, 31, 31, 31, 31, 31, 31]);
    assert.equal(ch, '');
    await lcd(page, 'write', '#lc-main', `${ch}\u0003 bar`);
    await frame(page);
    assert.deepEqual(await lcd(page, 'text', '#lc-main'), ['·· bar', '']);
    assert.equal(await dot(page, 'lc-main', 0, 0, 7, 4), await dot(page, 'lc-main', 0, 1, 0, 0), 'every dot of the glyph lit');
    assert.equal(await lcd(page, 'glyph', '#lc-main', 8, [1]), '', 'only 0 to 7');
    const glyphs = await page.$eval('#lc-main', (el: any) => el.api.getState().config.glyphs[3]);
    assert.deepEqual(glyphs, [31, 31, 31, 31, 31, 31, 31, 31]);
  });

  await check('a character the font lacks draws as a hollow cell', async () => {
    await lcd(page, 'write', '#lc-main', ['é', '']);
    await frame(page);
    assert.equal(await dot(page, 'lc-main', 0, 0, 0, 0), await dot(page, 'lc-main', 0, 0, 6, 4), 'corners lit');
    assert.notEqual(await dot(page, 'lc-main', 0, 0, 3, 2), await dot(page, 'lc-main', 0, 0, 0, 0), 'the middle empty');
  });

  await check('off: the backlight and the dots out, the text hidden and read as nothing; on again, the lines are back', async () => {
    await lcd(page, 'write', '#lc-vb', ['On', 'again']);
    await frame(page);
    const lit = await dot(page, 'lc-vb', 0, 0, 3, 0);
    await set(page, 'lc-vb', 'off');
    await frame(page);
    assert.deepEqual(await page.$eval('#lc-vb', (e) => [e.hasAttribute('data-off'), e.querySelector('.lcd-text')!.hasAttribute('hidden')]), [true, true]);
    assert.deepEqual(await lcd(page, 'text', '#lc-vb'), []);
    assert.notEqual(await dot(page, 'lc-vb', 0, 0, 3, 0), lit);
    await set(page, 'lc-vb', 'default');
    await frame(page);
    assert.deepEqual(await lcd(page, 'text', '#lc-vb'), ['On', 'again']);
    assert.equal(await dot(page, 'lc-vb', 0, 0, 3, 0), lit);
  });

  await check('the looks: negative (JL-8000), positive (Vaccine B), amber (LS-101, from the element around it)', async () => {
    await frame(page);
    const back = (id: string) => dot(page, id, 1, 15, 7, 4);
    assert.equal(await dot(page, 'lc-jl', 0, 0, 0, 0), '143,224,74', 'a lit dot of the P: green');
    assert.equal(await page.$eval('#lc-jl', (e) => getComputedStyle(e).getPropertyValue('--lcd-dot').trim()), '#8fe04a');
    assert.equal(await page.$eval('#lc-vb', (e) => getComputedStyle(e).getPropertyValue('--lcd-back').trim()), '#a9bd2e');
    assert.equal(await page.$eval('#lc-ls', (e) => getComputedStyle(e).getPropertyValue('--lcd-dot').trim()), '#ff9a3d');
    assert.equal(new Set(await Promise.all(['lc-jl', 'lc-vb', 'lc-ls', 'lc-wide'].map(back))).size, 4, 'four different glasses');
  });

  await check('a theme change: theme colours are resolved again', async () => {
    const before = await dot(page, 'lc-wide', 0, 0, 0, 0);
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--foreground', 'rgb(200, 0, 0)');
      document.documentElement.style.setProperty('--muted', 'rgb(0, 0, 120)');
    });
    await page.waitForFunction(() => true);
    await frame(page);
    await frame(page);
    assert.notEqual(await dot(page, 'lc-wide', 0, 0, 0, 0), before);
    await page.evaluate(() => document.documentElement.removeAttribute('style'));
  });

  await check('a theme stylesheet announced before it loads: the colours follow once it has loaded', async () => {
    await frame(page);
    await frame(page);
    const before = await dot(page, 'lc-wide', 0, 0, 0, 0);
    // as a theme switcher does: the sheet added, the change announced at once - its tokens apply only after load
    // (a theme file that takes a while to arrive)
    await page.route('**/lc-slow-theme.css', async (route) => {
      await new Promise((r) => setTimeout(r, 400));
      await route.fulfill({ contentType: 'text/css', body: ':root{--foreground:rgb(0,160,0)}' });
    });
    await page.evaluate(() => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.id = 'lc-theme';
      link.href = '/lc-slow-theme.css';
      document.head.append(link);
      document.dispatchEvent(new CustomEvent('defuss-theme-change', { detail: { id: 'test' } }));
    });
    await page.waitForFunction(() => (document.querySelector('#lc-theme') as HTMLLinkElement).sheet);
    await frame(page);
    await frame(page);
    const after = await dot(page, 'lc-wide', 0, 0, 0, 0);
    assert.notEqual(after, before);
    assert.match(after, /^\d+,1[0-9]{2},\d+$/, `the green foreground: ${after}`);
    await page.evaluate(() => document.querySelector('#lc-theme')!.remove());
    await page.evaluate(() => document.dispatchEvent(new CustomEvent('defuss-theme-change', { detail: { id: 'default' } })));
    await frame(page);
    await frame(page);
    assert.equal(await dot(page, 'lc-wide', 0, 0, 0, 0), before);
  });

  await check('setState(name, getState().config) changes nothing; an unknown state throws', async () => {
    const before = await page.$eval('#lc-jl', (e) => e.outerHTML);
    await page.$eval('#lc-jl', (el: any) => el.api.setState(el.api.getState().name, el.api.getState().config));
    assert.equal(await page.$eval('#lc-jl', (e) => e.outerHTML), before);
    await assert.rejects(() => set(page, 'lc-jl', 'dim'), /unknown state/);
    assert.deepEqual(await lcd(page, 'write', '#nothing', 'x'), []);
  });

  await check('no page error', async () => {
    assert.deepEqual(errors, []);
  });

  await check('render(): the model is the authored markup; render(state) equals setState(state) on the live element', async () => {
    await assertRenderContract(page, '.lcd[id]', ['default', 'off'], { runtimeOwned: '.lcd-screen' });
  });
} finally {
  await browser.close();
  server.stop();
}

if (failures) {
  console.error(`\nlcd.e2e: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('lcd.e2e: all checks passed');
