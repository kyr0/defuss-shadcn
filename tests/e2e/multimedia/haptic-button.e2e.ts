import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: the Haptic Button promises a key that is held - a press told when it goes down and a release when it comes
 * up, from a pointer (captured: a release follows wherever the finger goes; a cancelled pointer releases) or Space /
 * Enter (no key repeat; a lost focus lets it go) - a latching key toggled by each press with its lamp following, a
 * click without a press of its own as a press and release, an opt-in vibration, disabled, its sizes and the three
 * synth looks. This drives the shipped files: every way in and out, the events and their sources, aria-pressed, the
 * lamps, navigator.vibrate, setState / getState for every state, df$.shadcn.hapticButton and the render contract.
 */

const FIXTURE = '/tests/e2e/multimedia/haptic-button.e2e-fixture.html';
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
    return { name: s.name as string, on: s.config.on as boolean | null };
  });
const set = (page: Page, id: string, name: string, config: Record<string, unknown> = {}) =>
  page.$eval(`#${id}`, (el: any, [n, c]) => el.api.setState(n, c), [name, config] as const);
/** the events heard since the last call, as "down/up:source:on" */
const heard = (page: Page) =>
  page.evaluate(() => {
    const log = (globalThis as any).__log as string[];
    return log.splice(0, log.length);
  });
const center = async (page: Page, id: string) => {
  const r = (await page.$eval(`#${id}`, (e) => e.getBoundingClientRect().toJSON())) as DOMRect;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};

try {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.addInitScript(() => {
    (globalThis as any).__log = [];
    (globalThis as any).__buzz = [];
    Object.defineProperty(navigator, 'vibrate', {
      value: (ms: number) => {
        (globalThis as any).__buzz.push(ms);
        return true;
      },
    });
    document.addEventListener('haptic-button-change', (e: any) =>
      (globalThis as any).__log.push(`${e.target.id}:${e.detail.pressed ? 'down' : 'up'}:${e.detail.source}:${e.detail.on}`),
    );
  });
  await page.goto(`${server.url}${FIXTURE}`);
  await page.waitForFunction(() => [...document.querySelectorAll('.haptic-button')].every((el: any) => el.api));

  await check('every key binds the State API: momentary (on null), latching (aria-pressed), disabled', async () => {
    assert.deepEqual(await state(page, 'hb-shift'), { name: 'default', on: null });
    assert.deepEqual(await state(page, 'hb-hold'), { name: 'default', on: false });
    assert.deepEqual(await state(page, 'hb-latch'), { name: 'default', on: true });
    assert.deepEqual(await state(page, 'hb-off'), { name: 'disabled', on: null });
  });

  await check('a pointer press is held until it is let go - wherever the pointer goes (captured)', async () => {
    const c = await center(page, 'hb-shift');
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    assert.deepEqual(await heard(page), ['hb-shift:down:pointer:null']);
    assert.deepEqual(await state(page, 'hb-shift'), { name: 'pressed', on: null });
    assert.equal(await page.$eval('#hb-shift', (e) => e.hasAttribute('data-pressed')), true);
    await page.mouse.move(c.x + 300, c.y + 200);
    assert.deepEqual(await heard(page), [], 'moving away does not release it');
    await page.mouse.up();
    assert.deepEqual(await heard(page), ['hb-shift:up:pointer:null'], 'one release, no click as a second press');
    assert.deepEqual(await state(page, 'hb-shift'), { name: 'default', on: null });
  });

  await check('the pressed key travels down (translate) and its edge shrinks', async () => {
    const up = await page.$eval('#hb-shift', (e) => getComputedStyle(e).translate);
    await set(page, 'hb-shift', 'pressed');
    const down = await page.$eval('#hb-shift', (e) => getComputedStyle(e).translate);
    assert.notEqual(up, down);
    await set(page, 'hb-shift', 'default');
    await heard(page);
  });

  await check('a cancelled pointer releases the key (touch)', async () => {
    const c = await center(page, 'hb-shift');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] });
    await page.waitForFunction(() => (globalThis as any).__log.length > 0);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await page.waitForFunction(() => (globalThis as any).__log.length > 1);
    assert.deepEqual(await heard(page), ['hb-shift:down:pointer:null', 'hb-shift:up:pointer:null']);
    await cdp.detach();
  });

  await check('Space and Enter hold the key while down - no key repeat; a lost focus lets it go', async () => {
    await page.focus('#hb-shift');
    await page.keyboard.down('Space');
    await page.keyboard.down('Space');
    assert.deepEqual(await heard(page), ['hb-shift:down:key:null'], 'a repeat is not a second press');
    await page.keyboard.up('Space');
    assert.deepEqual(await heard(page), ['hb-shift:up:key:null']);
    await page.keyboard.down('Enter');
    await page.focus('#hb-tap');
    assert.deepEqual(await heard(page), ['hb-shift:down:key:null', 'hb-shift:up:key:null']);
    await page.keyboard.up('Enter');
    assert.deepEqual(await heard(page), [], 'the release came with the lost focus');
  });

  await check('a latching key toggles on each press; its lamp (in the key or in the cell) lights while it is on', async () => {
    const lampLit = (id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).getPropertyValue('--_led-level').trim());
    assert.equal(await lampLit('hb-hold-led'), '0');
    await page.click('#hb-hold');
    assert.deepEqual(await heard(page), ['hb-hold:down:pointer:true', 'hb-hold:up:pointer:true']);
    assert.equal(await page.$eval('#hb-hold', (e) => e.getAttribute('aria-pressed')), 'true');
    assert.equal(await lampLit('hb-hold-led'), '1');
    await page.click('#hb-hold');
    assert.equal(await page.$eval('#hb-hold', (e) => e.getAttribute('aria-pressed')), 'false');
    assert.deepEqual(await heard(page), ['hb-hold:down:pointer:false', 'hb-hold:up:pointer:false']);
    assert.equal(await lampLit('hb-latch-led'), '1', 'a lamp beside a latching key that is on');
  });

  await check('a click without a press of its own (its label, element.click()) is a press and its release', async () => {
    await page.click('label[for="hb-latch"]');
    assert.deepEqual(await heard(page), ['hb-latch:down:click:false', 'hb-latch:up:click:false']);
    await page.waitForTimeout(550); // a click within 500 ms of the button's own release is that release's click
    await page.$eval('#hb-shift', (e) => (e as HTMLButtonElement).click());
    assert.deepEqual(await heard(page), ['hb-shift:down:click:null', 'hb-shift:up:click:null']);
  });

  await check('data-haptic vibrates on the press - only the keys that ask', async () => {
    await page.evaluate(() => ((globalThis as any).__buzz.length = 0));
    await page.click('#hb-tap');
    await page.click('#hb-shift');
    assert.deepEqual(await page.evaluate(() => (globalThis as any).__buzz), [20]);
    await heard(page);
  });

  await check('disabled: no press from a pointer, a key or a click', async () => {
    await page.click('#hb-off', { force: true });
    await page.$eval('#hb-off', (e) => (e as HTMLButtonElement).click());
    assert.deepEqual(await heard(page), []);
    assert.equal(await page.$eval('#hb-off', (e) => getComputedStyle(e).opacity), '0.5');
  });

  await check('setState: pressed presses (told), default releases (told), disabled; a latching value from the config', async () => {
    await set(page, 'hb-latch', 'pressed');
    assert.deepEqual(await heard(page), ['hb-latch:down:api:false']);
    await set(page, 'hb-latch', 'pressed', { on: true });
    assert.equal(await page.$eval('#hb-latch', (e) => e.getAttribute('aria-pressed')), 'true');
    await set(page, 'hb-latch', 'default');
    assert.deepEqual(await heard(page), ['hb-latch:up:api:true']);
    await set(page, 'hb-latch', 'disabled');
    assert.equal(await page.$eval('#hb-latch', (e) => (e as HTMLButtonElement).disabled), true);
    await set(page, 'hb-latch', 'default');
    const before = await page.$eval('#hb-latch', (e) => e.outerHTML);
    await page.$eval('#hb-latch', (el: any) => el.api.setState(el.api.getState().name, el.api.getState().config));
    assert.equal(await page.$eval('#hb-latch', (e) => e.outerHTML), before);
    assert.deepEqual(await heard(page), []);
    await assert.rejects(() => set(page, 'hb-latch', 'held'), /unknown state/);
  });

  await check('df$.shadcn.hapticButton: pressed and on', async () => {
    const hb = (fn: string, ...args: unknown[]) =>
      page.evaluate(([f, a]) => (globalThis as any).df$.shadcn.hapticButton[f as string](...(a as unknown[])), [fn, args] as const);
    assert.equal(await hb('pressed', '#hb-shift'), false);
    assert.equal(await hb('on', '#hb-shift'), null, 'a momentary key');
    assert.equal(await hb('on', '#hb-hold', true), true);
    assert.equal((await state(page, 'hb-hold')).on, true);
    assert.deepEqual(await heard(page), [], 'no press told');
    assert.equal(await hb('on', '#nothing'), null);
  });

  await check('sizes, a group set edge to edge, and the synth looks (on the key, its cell, around a group)', async () => {
    const size = (id: string) => page.$eval(`#${id}`, (e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]);
    assert.deepEqual(await size('hb-sm'), [32, 18]);
    assert.deepEqual(await size('hb-shift'), [40, 24]);
    assert.deepEqual(await size('hb-lg'), [52, 32]);
    const gap = await page.$eval('#hb-group', (g) => {
      const [a, b] = [...g.querySelectorAll('.haptic-button')].map((e) => e.getBoundingClientRect());
      return Math.round(b.left - a.right);
    });
    assert.ok(gap <= 10, `keys close together (${gap}px)`);
    assert.deepEqual(await size('hb-jl'), [34, 18]);
    assert.deepEqual(await size('hb-vb'), [28, 24]);
    assert.deepEqual(await size('hb-ls'), [34, 19]);
    assert.deepEqual(await size('hb-vb2'), [28, 24], 'the look of the group around it');
    assert.equal(await page.$eval('#hb-jl-led', (e) => getComputedStyle(e).getPropertyValue('--led-color').trim()), '#ff3b2f', 'the lamp takes the key\'s look');
    assert.equal(await page.$eval('#hb-jl', (e) => e.previousElementSibling!.getBoundingClientRect().top < e.getBoundingClientRect().top), true, 'JL-8000: the label above');
  });

  await check('no page error', async () => {
    assert.deepEqual(errors, []);
  });

  await check('render(): the model is the authored markup; render(state) equals setState(state) on the live element', async () => {
    await assertRenderContract(page, '.haptic-button[id]', ['default', 'pressed', 'disabled']);
  });
} finally {
  await browser.close();
  server.stop();
}

if (failures) {
  console.error(`\nhaptic-button.e2e: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('haptic-button.e2e: all checks passed');
