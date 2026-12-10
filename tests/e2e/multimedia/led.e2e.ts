import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: the LED promises a lamp drawn from its attributes - out, lit, dimmed to a level, flashing and pulsing once per
 * period - in its shapes, sizes, colours and the three synth looks (on the lamp, or from an element around it, the
 * lamp's own winning), and a State API that reads the markup back. This drives the shipped files: the colours each
 * level paints, the blink animations, the looks, setState / getState for every state, attributes a page writes
 * itself, df$.shadcn.led.level / select, reduced motion and the render contract.
 */

const FIXTURE = '/tests/e2e/multimedia/led.e2e-fixture.html';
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
type State = { name: string; config: { level: number; period: number } };
const state = (page: Page, id: string): Promise<State> =>
  page.$eval(`#${id}`, (el: any) => {
    const s = el.api.getState();
    return { name: s.name, config: { level: s.config.level, period: s.config.period } };
  });
const set = (page: Page, id: string, name: string, config: Record<string, unknown> = {}) =>
  page.$eval(`#${id}`, (el: any, [n, c]) => el.api.setState(n, c), [name, config] as const);
const led = (page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as any).df$.shadcn.led[f as string](...(a as unknown[])), [fn, args] as const);
const bg = (page: Page, id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).backgroundColor);
/** the lamp's lit colour as its look sets it */
const lit = (page: Page, id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).getPropertyValue('--led-color').trim());
const box = (page: Page, id: string) =>
  page.$eval(`#${id}`, (e) => {
    const r = e.getBoundingClientRect();
    return [Math.round(r.width), Math.round(r.height)];
  });

try {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(`${server.url}${FIXTURE}`);
  await page.waitForFunction(() => [...document.querySelectorAll('.led')].every((el: any) => el.api));

  await check('every lamp binds the State API and starts in the state its markup shows', async () => {
    assert.deepEqual(await state(page, 'ld-off'), { name: 'default', config: { level: 0, period: 1 } });
    assert.deepEqual(await state(page, 'ld-on'), { name: 'default', config: { level: 1, period: 1 } });
    assert.deepEqual(await state(page, 'ld-half'), { name: 'default', config: { level: 0.5, period: 1 } });
    assert.deepEqual(await state(page, 'ld-flash'), { name: 'flash', config: { level: 1, period: 0.5 } });
    assert.deepEqual(await state(page, 'ld-pulse'), { name: 'pulse', config: { level: 1, period: 1 } });
  });

  await check('the level paints the lamp from its off colour to its lit colour; a lit lamp glows', async () => {
    const off = await bg(page, 'ld-off');
    const on = await bg(page, 'ld-on');
    const half = await bg(page, 'ld-half');
    assert.notEqual(off, on);
    assert.notEqual(half, on);
    assert.notEqual(half, off);
    assert.equal(await page.$eval('#ld-off', (e) => getComputedStyle(e).boxShadow.startsWith('rgba(0, 0, 0, 0)') || getComputedStyle(e).boxShadow.includes(' 0px 0px 0px ')), true);
    assert.notEqual(await page.$eval('#ld-on', (e) => getComputedStyle(e).boxShadow), await page.$eval('#ld-off', (e) => getComputedStyle(e).boxShadow));
  });

  await check('flash and pulse run a CSS animation over the period', async () => {
    assert.deepEqual(await page.$eval('#ld-flash', (e) => [getComputedStyle(e).animationName, getComputedStyle(e).animationDuration]), ['led-flash', '0.5s']);
    assert.deepEqual(await page.$eval('#ld-pulse', (e) => [getComputedStyle(e).animationName, getComputedStyle(e).animationDuration]), ['led-pulse', '1s']);
    assert.equal(await page.$eval('#ld-on', (e) => getComputedStyle(e).animationName), 'none');
  });

  await check('shapes, sizes and colours', async () => {
    assert.deepEqual(await box(page, 'ld-on'), [8, 8]);
    assert.deepEqual(await box(page, 'ld-bar'), [16, 4]);
    assert.deepEqual(await box(page, 'ld-sm'), [6, 6]);
    assert.deepEqual(await box(page, 'ld-lg'), [12, 12]);
    assert.equal(await page.$eval('#ld-square', (e) => getComputedStyle(e).borderRadius), '1px');
    const colours = new Set(await Promise.all(['ld-on', 'ld-amber', 'ld-green', 'ld-blue', 'ld-primary'].map((id) => bg(page, id))));
    assert.equal(colours.size, 5, 'five colours');
  });

  await check('the synth looks: JL-8000 red, Vaccine B yellow, LS-101 a bar - from the lamp or around it, the lamp\'s own winning', async () => {
    assert.equal(await lit(page, 'ld-jl'), '#ff3b2f');
    assert.equal(await lit(page, 'ld-vb'), '#ffd23f');
    assert.equal(await lit(page, 'ld-ls'), '#ff6547');
    assert.deepEqual(await box(page, 'ld-ls'), [14, 6], 'a 12 x 4 bar in a 1px frame');
    assert.equal(await lit(page, 'ld-inherit'), '#ff6547', 'the look of the element around it');
    assert.equal(await lit(page, 'ld-own'), '#ffd23f', 'its own look wins');
  });

  await check('setState writes the markup of every state; setState(name, getState().config) changes nothing', async () => {
    await set(page, 'ld-off', 'default', { level: 0.25 });
    assert.deepEqual(await page.$eval('#ld-off', (e) => [e.hasAttribute('data-lit'), (e as HTMLElement).style.getPropertyValue('--led-level')]), [true, '0.25']);
    await set(page, 'ld-off', 'flash', { period: 2 });
    assert.deepEqual(await page.$eval('#ld-off', (e) => [e.getAttribute('data-blink'), (e as HTMLElement).style.getPropertyValue('--led-period')]), ['flash', '2s']);
    assert.deepEqual(await state(page, 'ld-off'), { name: 'flash', config: { level: 0.25, period: 2 } });
    await set(page, 'ld-off', 'pulse');
    assert.equal(await page.$eval('#ld-off', (e) => e.getAttribute('data-blink')), 'pulse');
    const before = await page.$eval('#ld-off', (e) => e.outerHTML);
    await page.$eval('#ld-off', (el: any) => el.api.setState(el.api.getState().name, el.api.getState().config));
    assert.equal(await page.$eval('#ld-off', (e) => e.outerHTML), before);
    await set(page, 'ld-off', 'default', { level: 0, period: 1 });
    assert.equal(await page.$eval('#ld-off', (e) => e.outerHTML), '<span class="led" id="ld-off" data-init="" data-state-name="default"></span>');
    await assert.rejects(() => set(page, 'ld-off', 'blinking'), /unknown state/);
  });

  await check('attributes a page writes itself are the state', async () => {
    await page.$eval('#ld-off', (e) => {
      e.setAttribute('data-lit', '');
      e.setAttribute('data-blink', 'pulse');
    });
    assert.deepEqual(await state(page, 'ld-off'), { name: 'pulse', config: { level: 1, period: 1 } });
    await page.$eval('#ld-off', (e) => {
      e.removeAttribute('data-lit');
      e.removeAttribute('data-blink');
    });
    assert.equal((await state(page, 'ld-off')).name, 'default');
  });

  await check('df$.shadcn.led.level and select', async () => {
    assert.equal(await led(page, 'level', '#ld-flash'), 1);
    assert.equal(await led(page, 'level', '#ld-flash', 0.4), 0.4);
    assert.equal((await state(page, 'ld-flash')).name, 'flash', 'the state stays');
    assert.ok(Number.isNaN(await led(page, 'level', '#nothing')));
    assert.equal(await led(page, 'select', '#ld-list', 2), 2);
    assert.deepEqual(await page.$$eval('#ld-list .led', (els) => els.map((e) => e.hasAttribute('data-lit'))), [false, false, true]);
    assert.equal(await led(page, 'select', '#ld-list', null), -1);
    assert.deepEqual(await page.$$eval('#ld-list .led', (els) => els.map((e) => e.hasAttribute('data-lit'))), [false, false, false]);
    assert.equal(await led(page, 'select', '#ld-list', 7), -1, 'an index out of range lights none');
  });

  await check('reduced motion: a blinking lamp shows steadily lit', async () => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.$eval('#ld-pulse', (e) => getComputedStyle(e).animationName), 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });

  await check('no page error', async () => {
    assert.deepEqual(errors, []);
  });

  await check('render(): the model is the authored markup; render(state) equals setState(state) on the live element', async () => {
    await assertRenderContract(page, '.led[id]', ['default', 'flash', 'pulse']);
  });
} finally {
  await browser.close();
  server.stop();
}

if (failures) {
  console.error(`\nled.e2e: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('led.e2e: all checks passed');
