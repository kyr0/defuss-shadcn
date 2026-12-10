import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: the Lever promises a handle moved sideways and forward - each axis a native range from rest to its ends,
 * following the pointer from the lever's centre - that springs back to rest when let go (both axes, one, or none),
 * keys that move an axis and spring it back when let go, a single-axis lever, disabled, the sizes and the three synth
 * looks. This drives the shipped files: a drag and its events (lever-change, input, change, the moving state), the
 * spring, the keys, the handle's place, setState / getState, a form, df$.shadcn.lever and the render contract.
 */

const FIXTURE = '/tests/e2e/multimedia/lever.e2e-fixture.html';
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
const state = (page: Page, id: string) =>
  page.$eval(`#${id}`, (el: any) => {
    const s = el.api.getState();
    return { name: s.name as string, x: s.config.x as number | null, y: s.config.y as number | null };
  });
const set = (page: Page, id: string, name: string, config: Record<string, unknown> = {}) =>
  page.$eval(`#${id}`, (el: any, [n, c]) => el.api.setState(n, c), [name, config] as const);
const heard = (page: Page) =>
  page.evaluate(() => {
    const log = (globalThis as any).__log as string[];
    return log.splice(0, log.length);
  });
/** a point of the lever: shares of the way from its centre to its right and top edges */
const at = async (page: Page, id: string, sx: number, sy: number) => {
  const r = (await page.$eval(`#${id}`, (e) => e.getBoundingClientRect().toJSON())) as DOMRect;
  return { x: r.x + r.width / 2 + (sx * r.width) / 2, y: r.y + r.height / 2 - (sy * r.height) / 2 };
};
const handle = (page: Page, id: string) =>
  page.$eval(`#${id} .lever-handle`, (h) => [(h as HTMLElement).style.getPropertyValue('--lever-x'), (h as HTMLElement).style.getPropertyValue('--lever-y')]);

try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.addInitScript(() => {
    (globalThis as any).__log = [];
    document.addEventListener('lever-change', (e: any) =>
      (globalThis as any).__log.push(`${e.target.id}:${e.detail.x}:${e.detail.y}:${e.detail.committed}`),
    );
  });
  await page.goto(`${server.url}${FIXTURE}`);
  await page.waitForFunction(() => [...document.querySelectorAll('.lever')].every((el: any) => el.api));

  await check('every lever draws its handle at rest; a single-axis lever names its axis; the inputs go out of sight', async () => {
    assert.deepEqual(await state(page, 'lv-bender'), { name: 'default', x: 0, y: 0 });
    assert.deepEqual(await state(page, 'lv-single'), { name: 'default', x: 0, y: null });
    assert.equal(await page.$eval('#lv-single', (e) => e.getAttribute('data-axis')), 'x');
    assert.deepEqual(await handle(page, 'lv-bender'), ['0', '0']);
    assert.deepEqual(await handle(page, 'lv-rest'), ['0', '0'], 'at its rest of 25');
    assert.equal(await page.$eval('#lv-bend', (e) => Math.round(e.getBoundingClientRect().width)), 1);
    assert.deepEqual(await state(page, 'lv-off'), { name: 'disabled', x: 0, y: null });
  });

  await check('a drag: the values follow the pointer from the centre (moving, uncommitted); let go, they spring back', async () => {
    const c = await at(page, 'lv-bender', 0, 0);
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    assert.equal((await state(page, 'lv-bender')).name, 'moving');
    const p = await at(page, 'lv-bender', 0.5, 0.5);
    await page.mouse.move(p.x, p.y, { steps: 3 });
    const s = await state(page, 'lv-bender');
    assert.ok(Math.abs(s.x! - 4096) < 200, `bend near half: ${s.x}`);
    assert.ok(Math.abs(s.y! - 64) < 4, `modulation near half: ${s.y}`);
    const [hx, hy] = (await handle(page, 'lv-bender')).map(Number);
    assert.ok(Math.abs(hx - 0.5) < 0.03 && Math.abs(hy - 0.5) < 0.05, `the handle at ${hx}, ${hy}`);
    // far outside: clamped to the ends
    await page.mouse.move(p.x + 500, p.y - 500);
    assert.deepEqual(await state(page, 'lv-bender'), { name: 'moving', x: 8191, y: 127 });
    await page.mouse.up();
    assert.deepEqual(await state(page, 'lv-bender'), { name: 'default', x: 0, y: 0 });
    const log = await heard(page);
    assert.ok(log.slice(0, -1).every((l) => l.endsWith(':false')));
    assert.equal(log.at(-1), 'lv-bender:0:0:true', 'the spring back, committed');
  });

  await check('below the centre the forward axis stays at its rest (modulation 0)', async () => {
    const c = await at(page, 'lv-bender', -0.9, -0.3); // inside the pill's round end
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    const s = await state(page, 'lv-bender');
    assert.deepEqual([s.name, s.y], ['moving', 0]);
    assert.ok(Math.abs(s.x! + 0.9 * 8192) < 200, `bent down: ${s.x}`);
    await page.mouse.up();
    await heard(page);
  });

  await check('data-spring="x": the forward axis stays where it is let go; a rest off centre springs back to it', async () => {
    const p = await at(page, 'lv-hold', 0.5, 0.5);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.mouse.up();
    const s = await state(page, 'lv-hold');
    assert.equal(s.x, 0);
    assert.ok(Math.abs(s.y! - 0.5) < 0.05, `held: ${s.y}`);
    const q = await at(page, 'lv-rest', 0.9, 0);
    await page.mouse.move(q.x, q.y);
    await page.mouse.down();
    await page.mouse.move(q.x + 300, q.y);
    assert.equal((await state(page, 'lv-rest')).x, 100, 'from rest to the high end');
    await page.mouse.up();
    assert.equal((await state(page, 'lv-rest')).x, 25);
    const r = await at(page, 'lv-rest', -0.9, 0);
    await page.mouse.move(r.x, r.y);
    await page.mouse.down();
    await page.mouse.move(r.x - 300, r.y);
    assert.equal((await state(page, 'lv-rest')).x, 0, 'from rest to the low end');
    await page.mouse.up();
    await heard(page);
  });

  await check('the keys move the focused axis; let go, it springs back', async () => {
    await page.focus('#lv-bend');
    await page.keyboard.down('ArrowRight');
    assert.equal((await state(page, 'lv-bender')).x, 1);
    assert.equal((await handle(page, 'lv-bender'))[0], '0', 'one step of 8191 rounds to 0.000');
    await page.keyboard.down('End');
    assert.equal((await state(page, 'lv-bender')).x, 8191);
    assert.equal((await handle(page, 'lv-bender'))[0], '1');
    await page.keyboard.up('End');
    assert.equal((await state(page, 'lv-bender')).x, 0);
    assert.equal((await heard(page)).at(-1), 'lv-bender:0:0:true');
  });

  await check('setState sets the values (settled on range and step); they stay until a pointer or a key lets go', async () => {
    await set(page, 'lv-bender', 'default', { x: 4000.4, y: 200 });
    assert.deepEqual(await state(page, 'lv-bender'), { name: 'default', x: 4000, y: 127 });
    assert.deepEqual(await heard(page), ['lv-bender:4000:127:true']);
    const before = await page.$eval('#lv-bender', (e) => e.outerHTML);
    await page.$eval('#lv-bender', (el: any) => el.api.setState(el.api.getState().name, el.api.getState().config));
    assert.equal(await page.$eval('#lv-bender', (e) => e.outerHTML), before);
    assert.deepEqual(await heard(page), [], 'nothing to tell');
    await page.evaluate(() => (globalThis as any).df$.shadcn.lever.release('#lv-bender'));
    assert.deepEqual(await state(page, 'lv-bender'), { name: 'default', x: 0, y: 0 });
    assert.deepEqual(await page.evaluate(() => (globalThis as any).df$.shadcn.lever.value('#lv-single', { x: 0.25 })), { x: 0.25, y: null });
    assert.deepEqual(await page.evaluate(() => (globalThis as any).df$.shadcn.lever.value('#nothing')), { x: null, y: null });
    await heard(page);
    await assert.rejects(() => set(page, 'lv-bender', 'bent'), /unknown state/);
  });

  await check('disabled: no drag; setState disabled / default toggles the inputs', async () => {
    const c = await at(page, 'lv-off', 0.9, 0);
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    await page.mouse.up();
    assert.deepEqual(await state(page, 'lv-off'), { name: 'disabled', x: 0, y: null });
    await set(page, 'lv-single', 'disabled');
    assert.equal(await page.$eval('#lv-single input', (e) => (e as HTMLInputElement).disabled), true);
    await set(page, 'lv-single', 'default');
    assert.equal(await page.$eval('#lv-single input', (e) => (e as HTMLInputElement).disabled), false);
    await heard(page);
  });

  await check('the form: the inputs submit their values; data-spring="none" keeps them; a reset puts them back', async () => {
    const data = () => page.$eval('#lv-form', (f) => new URLSearchParams(new FormData(f as HTMLFormElement) as any).toString());
    const c = await at(page, 'lv-form-lever', 0.3, 0.3);
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    await page.mouse.move(c.x + 300, c.y - 300);
    await page.mouse.up();
    assert.equal(await data(), 'x=10&y=10');
    await page.click('#lv-form-reset');
    assert.equal(await data(), 'x=5&y=5');
    await heard(page);
  });

  await check('sizes and the synth looks (on the lever and from around it)', async () => {
    const size = (id: string) => page.$eval(`#${id}`, (e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]);
    assert.deepEqual(await size('lv-off'), [74, 46], '72 x 44 in a 1px border');
    assert.deepEqual(await size('lv-bender'), [110, 66]);
    assert.deepEqual(await size('lv-lg'), [146, 86]);
    assert.deepEqual(await size('lv-jl'), [112, 68], '108 x 64 in a 2px border');
    assert.deepEqual(await size('lv-ls'), [114, 40], 'the LS-101 bar from the element around it');
    const handleBg = (id: string) => page.$eval(`#${id} .lever-handle`, (h) => getComputedStyle(h).backgroundImage);
    assert.equal(new Set(await Promise.all(['lv-bender', 'lv-jl', 'lv-vb', 'lv-ls'].map(handleBg))).size, 4);
  });

  await check('upright (data-orientation="vertical"): the well stands, up raises the sideways value, right the forward one; the look turns with it', async () => {
    const size = (id: string) => page.$eval(`#${id}`, (e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]);
    assert.deepEqual(await size('lv-up'), [66, 110], 'the default 108 x 64 (+ border) standing');
    assert.deepEqual(await size('lv-ls-up'), [40, 114], 'the LS-101 bar standing');
    heard(page);
    // the top edge and halfway to the right: the bend at its top, the modulation half way
    const p = await at(page, 'lv-up', 0.5, 1);
    const c = await at(page, 'lv-up', 0, 0);
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    await page.mouse.move(p.x, p.y, { steps: 3 });
    const held = await state(page, 'lv-up');
    assert.equal(held.name, 'moving');
    assert.equal(held.x, 1);
    assert.ok(Math.abs((held.y ?? NaN) - 0.5) < 0.05, `modulation ${held.y}`);
    assert.deepEqual(await handle(page, 'lv-up'), ['1', String(held.y)]);
    const [h, l] = await page.$eval('#lv-up', (e) => [e.querySelector('.lever-handle')!.getBoundingClientRect().toJSON(), e.getBoundingClientRect().toJSON()]);
    assert.ok(h.y + h.height / 2 < l.y + l.height / 2 - 10, 'the handle is up');
    assert.ok(h.x + h.width / 2 > l.x + l.width / 2 + 3, 'and to the right');
    assert.ok(h.width > h.height, 'the handle lies across the standing well');
    await page.mouse.up();
    assert.deepEqual([(await state(page, 'lv-up')).x, (await state(page, 'lv-up')).y], [0, 0], 'let go, it springs back');
    const bg = (id: string) => page.$eval(`#${id} .lever-handle`, (e) => getComputedStyle(e).backgroundImage);
    assert.notEqual(await bg('lv-vb-up'), await bg('lv-vb'), "the Vaccine B handle's ribs turn with the lever");
  });

  await check('without scripting: the plain ranges, an upright lever as wide as its length', async () => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    try {
      const p = await ctx.newPage();
      await p.goto(`${server.url}${FIXTURE}`);
      const width = (id: string) => p.$eval(`#${id}`, (e) => Math.round(e.getBoundingClientRect().width));
      assert.equal(await width('lv-up'), await width('lv-bender'), 'an upright lever takes its length across for the ranges');
      const ranges = await p.$eval('#lv-up', (e) => [...e.querySelectorAll('input')].map((i) => Math.round(i.getBoundingClientRect().width)));
      assert.ok(ranges.every((w) => w >= 80), `ranges ${ranges}`);
    } finally {
      await ctx.close();
    }
  });

  await check('no page error', async () => {
    assert.deepEqual(errors, []);
  });

  await check('render(): the model is the authored markup; render(state) equals setState(state) on the live element', async () => {
    await assertRenderContract(page, '.lever[id]', ['default', 'moving', 'disabled'], { runtimeOwned: '.lever-handle' });
  });
} finally {
  await browser.close();
  server.stop();
}

if (failures) {
  console.error(`\nlever.e2e: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('lever.e2e: all checks passed');
