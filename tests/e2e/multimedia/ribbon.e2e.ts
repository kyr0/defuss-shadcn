import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: the Ribbon promises a touch strip whose value is where a finger rests - absolute (where it lands) or relative
 * (moved by as far as it slides) - returning to rest when let go unless it holds (and when the hold is let go),
 * keys that move it, an upright strip, disabled, the sizes and the three synth looks. This drives the shipped files:
 * touches and slides with their events (ribbon-change, input, change, the touching state), the marker's place, the
 * hold, the keys, setState / getState, a form, df$.shadcn.ribbon and the render contract.
 */

const FIXTURE = '/tests/e2e/multimedia/ribbon.e2e-fixture.html';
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
    return { name: s.name as string, value: Math.round((s.config.value as number) * 1000) / 1000 };
  });
const set = (page: Page, id: string, name: string, config: Record<string, unknown> = {}) =>
  page.$eval(`#${id}`, (el: any, [n, c]) => el.api.setState(n, c), [name, config] as const);
const heard = (page: Page) =>
  page.evaluate(() => {
    const log = (globalThis as any).__log as string[];
    return log.splice(0, log.length);
  });
/** a point on the strip: a share of its length from the min end, in its middle */
const at = async (page: Page, id: string, share: number) => {
  const r = (await page.$eval(`#${id}`, (e) => e.getBoundingClientRect().toJSON())) as DOMRect;
  const vertical = r.height > r.width;
  return vertical ? { x: r.x + r.width / 2, y: r.bottom - share * r.height } : { x: r.x + share * r.width, y: r.y + r.height / 2 };
};
const near = (a: number, b: number, eps = 0.03) => Math.abs(a - b) <= eps;

try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.addInitScript(() => {
    (globalThis as any).__log = [];
    document.addEventListener('ribbon-change', (e: any) =>
      (globalThis as any).__log.push(`${e.target.id}:${e.detail.touching}:${e.detail.committed}`),
    );
  });
  await page.goto(`${server.url}${FIXTURE}`);
  await page.waitForFunction(() => [...document.querySelectorAll('.ribbon')].every((el: any) => el.api));

  await check('every strip draws its track at rest; the input goes out of sight', async () => {
    assert.deepEqual(await state(page, 'rb-abs'), { name: 'default', value: 0 });
    assert.deepEqual(await page.$eval('#rb-abs .ribbon-track', (t) => [(t as HTMLElement).style.getPropertyValue('--ribbon-p'), (t as HTMLElement).style.getPropertyValue('--ribbon-rest'), t.getAttribute('aria-hidden')]), ['0.5', '0.5', 'true']);
    assert.equal(await page.$eval('#rb-abs-input', (e) => Math.round(e.getBoundingClientRect().width)), 1);
    assert.deepEqual(await state(page, 'rb-off'), { name: 'disabled', value: 0 });
  });

  await check('absolute: the value where the finger lands and slides; let go, back to rest', async () => {
    const a = await at(page, 'rb-abs', 0.75);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    let s = await state(page, 'rb-abs');
    assert.equal(s.name, 'touching');
    assert.ok(near(s.value, 0.5), `0.75 of the strip is 0.5: ${s.value}`);
    const b = await at(page, 'rb-abs', 0.25);
    await page.mouse.move(b.x, b.y, { steps: 4 });
    s = await state(page, 'rb-abs');
    assert.ok(near(s.value, -0.5), `${s.value}`);
    assert.ok(near(Number(await page.$eval('#rb-abs .ribbon-track', (t) => (t as HTMLElement).style.getPropertyValue('--ribbon-p'))), 0.25));
    await page.mouse.up();
    assert.deepEqual(await state(page, 'rb-abs'), { name: 'default', value: 0 });
    const log = await heard(page);
    assert.ok(log.slice(0, -1).every((l) => l === 'rb-abs:true:false'), log.join(' '));
    assert.equal(log.at(-1), 'rb-abs:false:true', 'the return to rest, committed, untouched');
  });

  await check('relative: the value does not jump on touch; it moves by as far as the finger slides', async () => {
    await set(page, 'rb-rel', 'default', { value: 0.2 });
    const a = await at(page, 'rb-rel', 0.9);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    assert.ok(near((await state(page, 'rb-rel')).value, 0.2), 'no jump');
    const b = await at(page, 'rb-rel', 0.8);
    await page.mouse.move(b.x, b.y, { steps: 3 });
    assert.ok(near((await state(page, 'rb-rel')).value, 0), `slid a tenth of the strip: ${(await state(page, 'rb-rel')).value}`);
    await page.mouse.up();
    await heard(page);
  });

  await check('hold: the value stays when let go; removing the hold returns it to rest', async () => {
    const a = await at(page, 'rb-hold', 0.9);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.up();
    const held = (await state(page, 'rb-hold')).value;
    assert.ok(held > 100, `held at ${held}`);
    assert.equal(await page.evaluate(() => (globalThis as any).df$.shadcn.ribbon.hold('#rb-hold')), true);
    assert.equal(await page.evaluate(() => (globalThis as any).df$.shadcn.ribbon.hold('#rb-hold', false)), false);
    await page.waitForFunction(() => (document.querySelector('#rb-hold') as any).api.getState().config.value === 64);
    assert.equal(await page.evaluate(() => (globalThis as any).df$.shadcn.ribbon.hold('#rb-hold', true)), true);
    await heard(page);
  });

  await check('a rest at the low end; an upright strip runs from the bottom', async () => {
    const a = await at(page, 'rb-low', 0.6);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    assert.ok(near((await state(page, 'rb-low')).value, 0.6));
    await page.mouse.up();
    assert.equal((await state(page, 'rb-low')).value, 0);
    const u = await at(page, 'rb-up', 0.8);
    await page.mouse.move(u.x, u.y);
    await page.mouse.down();
    assert.ok(Math.abs((await state(page, 'rb-up')).value - 80) <= 2, `${(await state(page, 'rb-up')).value}`);
    await page.mouse.up();
    await heard(page);
  });

  await check('the keys move it; let go, back to rest unless it holds', async () => {
    await page.focus('#rb-abs-input');
    await page.keyboard.down('End');
    assert.equal((await state(page, 'rb-abs')).value, 1);
    await page.keyboard.up('End');
    assert.equal((await state(page, 'rb-abs')).value, 0);
    await page.focus('#rb-hold input');
    await page.keyboard.press('Home');
    assert.equal((await state(page, 'rb-hold')).value, 0, 'a holding ribbon keeps it');
    await heard(page);
  });

  await check('setState sets the value; setState(name, getState().config) changes nothing; disabled', async () => {
    await set(page, 'rb-abs', 'default', { value: 0.5 });
    assert.deepEqual(await heard(page), ['rb-abs:false:true']);
    const before = await page.$eval('#rb-abs', (e) => e.outerHTML);
    await page.$eval('#rb-abs', (el: any) => el.api.setState(el.api.getState().name, el.api.getState().config));
    assert.equal(await page.$eval('#rb-abs', (e) => e.outerHTML), before);
    assert.deepEqual(await heard(page), []);
    assert.equal(await page.evaluate(() => (globalThis as any).df$.shadcn.ribbon.value('#rb-abs', -2)), -1, 'clamped to the range');
    assert.ok(Number.isNaN(await page.evaluate(() => (globalThis as any).df$.shadcn.ribbon.value('#nothing'))));
    await set(page, 'rb-abs', 'disabled');
    const a = await at(page, 'rb-abs', 0.9);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.up();
    assert.deepEqual(await state(page, 'rb-abs'), { name: 'disabled', value: -1 });
    await set(page, 'rb-abs', 'default', { value: 0 });
    await heard(page);
    await assert.rejects(() => set(page, 'rb-abs', 'pressed'), /unknown state/);
  });

  await check('the form: it submits the held value; a reset puts the authored one back', async () => {
    const data = () => page.$eval('#rb-form', (f) => new URLSearchParams(new FormData(f as HTMLFormElement) as any).toString());
    const a = await at(page, 'rb-form-ribbon', 0.95);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(a.x + 300, a.y);
    await page.mouse.up();
    assert.equal(await data(), 'sweep=10');
    await page.click('#rb-form-reset');
    assert.equal(await data(), 'sweep=5');
    await heard(page);
  });

  await check('sizes and the synth looks (on the strip and from around it)', async () => {
    const size = (id: string) => page.$eval(`#${id}`, (e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]);
    assert.deepEqual(await size('rb-off'), [146, 22]);
    assert.deepEqual(await size('rb-abs'), [226, 30]);
    assert.deepEqual(await size('rb-lg'), [322, 38]);
    assert.deepEqual(await size('rb-up'), [30, 226]);
    const marker = (id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).getPropertyValue('--ribbon-marker').trim());
    assert.deepEqual(await Promise.all(['rb-jl', 'rb-vb', 'rb-ls'].map(marker)), ['#ff6a2a', '#ffd23f', '#efb25f']);
    // upright, a look's gradients turn with the strip: the ribs and the shading run a quarter turn round
    const strip = (id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).backgroundImage);
    for (const [lying, up] of [['rb-jl', 'rb-jl-up'], ['rb-vb', 'rb-vb-up']]) {
      const [a, b] = [await strip(lying), await strip(up)];
      assert.notEqual(a, b, `${up} turns its strip`);
      assert.equal(a.replace(/(?:\d+deg|to \w+),\s*/g, ''), b.replace(/(?:\d+deg|to \w+),\s*/g, ''), 'the same colours');
    }
  });

  await check('no page error', async () => {
    assert.deepEqual(errors, []);
  });

  await check('render(): the model is the authored markup; render(state) equals setState(state) on the live element', async () => {
    await assertRenderContract(page, '.ribbon[id]', ['default', 'touching', 'disabled'], { runtimeOwned: '.ribbon-track' });
  });
} finally {
  await browser.close();
  server.stop();
}

if (failures) {
  console.error(`\nribbon.e2e: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('ribbon.e2e: all checks passed');
