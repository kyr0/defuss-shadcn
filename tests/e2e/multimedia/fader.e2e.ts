import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: the Fader promises a native range standing in a slot - the minimum at the bottom (or the top, reversed; or
 * lying down), its cap dragged along it, the keys moving it, its readout in a format (a choice's name for a switch),
 * printed choices that set it, a reset to its default, a hover readout, the sizes, stripe colours and the three
 * synth looks - and the Knob's events. This drives the shipped files: the slot's direction, a drag and its events
 * (fader-change, input, change, the adjusting state), the keys, the formats, the choices, the reset, disabled, the
 * form, the looks, df$.shadcn.fader and the render contract.
 */

const FIXTURE = '/tests/e2e/multimedia/fader.e2e-fixture.html';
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
    return { name: s.name as string, value: s.config.value as number };
  });
const set = (page: Page, id: string, name: string, config: Record<string, unknown> = {}) =>
  page.$eval(`#${id}`, (el: any, [n, c]) => el.api.setState(n, c), [name, config] as const);
const text = (page: Page, sel: string) => page.$eval(sel, (e) => e.textContent ?? '');
const heard = (page: Page) =>
  page.evaluate(() => {
    const log = (globalThis as any).__log as string[];
    return log.splice(0, log.length);
  });
const thumb = async (page: Page, id: string) => {
  // the cap's centre: the input's box, at the value's place from the bottom
  return page.$eval(`#${id} .fader-input`, (e) => {
    const i = e as HTMLInputElement;
    const r = i.getBoundingClientRect();
    const p = (Number(i.value) - Number(i.min)) / (Number(i.max) - Number(i.min));
    const cap = 12;
    return { x: r.x + r.width / 2, y: r.bottom - cap / 2 - p * (r.height - cap) };
  });
};

try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.addInitScript(() => {
    (globalThis as any).__log = [];
    document.addEventListener('fader-change', (e: any) =>
      (globalThis as any).__log.push(`${e.target.id}:${e.detail.value}:${e.detail.text}:${e.detail.committed}`),
    );
  });
  await page.goto(`${server.url}${FIXTURE}`);
  await page.waitForFunction(() => [...document.querySelectorAll('.fader')].every((el: any) => el.api));

  await check('every fader binds the State API, writes its readout and aria-valuetext', async () => {
    assert.deepEqual(await state(page, 'fd-cutoff'), { name: 'default', value: 64 });
    assert.deepEqual(await state(page, 'fd-off'), { name: 'disabled', value: 5 });
    assert.equal(await text(page, '#fd-gain .fader-value'), '0.0 dB');
    assert.equal(await text(page, '#fd-mix .fader-value'), '100%');
    assert.equal(await text(page, '#fd-pwm .fader-value'), 'Manual', 'a switch writes its choice');
    assert.equal(await page.$eval('#fd-pwm-input', (e) => e.getAttribute('aria-valuetext')), 'Manual');
    assert.equal(await page.$eval('#fd-pwm [data-value="1"]', (e) => e.hasAttribute('data-on')), true);
  });

  await check('the slot stands upright, the minimum at the bottom; reversed, at the top; lying, across', async () => {
    const dims = (id: string) => page.$eval(`#${id} .fader-input`, (e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height), getComputedStyle(e).writingMode, getComputedStyle(e).direction]);
    assert.deepEqual(await dims('fd-cutoff'), [20, 128, 'vertical-lr', 'rtl']);
    assert.deepEqual(await dims('fd-pwm'), [20, 128, 'vertical-lr', 'ltr']);
    assert.deepEqual(await dims('fd-oct'), [80, 16, 'horizontal-tb', 'ltr']);
    assert.ok(await page.$eval('#fd-cutoff', (e) => getComputedStyle(e, '::before').backgroundImage.includes('repeating-linear-gradient')), 'the marks');
    assert.equal(await page.$eval('#fd-pwm', (e) => getComputedStyle(e, '::before').content), 'none', 'no marks');
  });

  await check('lying down: the scale under the slot on its end marks, the marks clear of the cap, reversed from the right, a look\'s cap turned', async () => {
    const dims = (id: string) => page.$eval(`#${id} .fader-input`, (e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height), getComputedStyle(e).writingMode, getComputedStyle(e).direction]);
    assert.deepEqual(await dims('fd-xfade'), [128, 20, 'horizontal-tb', 'ltr']);
    assert.deepEqual(await dims('fd-hrev'), [128, 20, 'horizontal-tb', 'rtl']);
    const scale = await page.$eval('#fd-xfade', (el) => {
      const input = el.querySelector('.fader-input')!.getBoundingClientRect();
      const labels = [...el.querySelectorAll('.fader-scale > span')].map((s) => {
        const r = s.getBoundingClientRect();
        return Math.round(r.x + r.width / 2 - input.x);
      });
      const before = getComputedStyle(el, '::before');
      return { below: el.querySelector('.fader-scale')!.getBoundingClientRect().top >= input.bottom, labels, marks: [before.inlineSize, before.blockSize] };
    });
    assert.ok(scale.below, 'the scale under the slot');
    // the cap is 12px along the slot: its centre - and the first and last marks - 6px from each end
    assert.deepEqual(scale.labels, [6, 64, 122], 'each printed value centred on its mark');
    assert.deepEqual(scale.marks, ['116px', '32px'], 'the marks above and below the 20px cap, 2px clear');
    const box = (await page.locator('#fd-xfade-input').boundingBox())!;
    await page.mouse.click(box.x + box.width - 3, box.y + box.height / 2);
    assert.equal((await state(page, 'fd-xfade')).value, 127, 'the right end is the maximum');
    const rev = (await page.locator('#fd-hrev-input').boundingBox())!;
    await page.mouse.click(rev.x + rev.width - 3, rev.y + rev.height / 2);
    assert.equal((await state(page, 'fd-hrev')).value, 0, 'reversed, the right end is the minimum');
    const cap = (id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).getPropertyValue('--fader-cap'));
    assert.match(await cap('fd-h-jl'), /\b90deg/, "the JL-8000 cap's stripe runs across the lying slot");
    assert.match(await cap('fd-jl'), /\b180deg/);
    assert.match(await cap('fd-h-vb'), /repeating-linear-gradient\(90deg/, 'the Vaccine B ribs turn too');
    await heard(page);
  });

  await check('a drag of the cap: adjusting while it moves, fader-change as it goes, committed once at the end', async () => {
    const c = await thumb(page, 'fd-cutoff');
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    assert.equal((await state(page, 'fd-cutoff')).name, 'adjusting');
    await page.mouse.move(c.x, c.y - 20, { steps: 4 });
    await page.mouse.move(c.x, c.y - 40, { steps: 4 });
    await page.mouse.up();
    const log = await heard(page);
    const v = (await state(page, 'fd-cutoff')).value;
    assert.ok(v > 64, `moved up: ${v}`);
    assert.equal((await state(page, 'fd-cutoff')).name, 'default');
    assert.ok(log.length >= 2, log.join(' '));
    assert.ok(log.slice(0, -1).every((l) => l.endsWith(':false')), 'not committed while moving');
    assert.equal(log.at(-1), `fd-cutoff:${v}:${v}:true`);
    assert.equal(await text(page, '#fd-cutoff .fader-value'), String(v));
  });

  await check('the keys move it (input + change: committed); Delete puts the default back', async () => {
    await page.focus('#fd-cutoff-input');
    await page.keyboard.press('Home');
    assert.equal((await state(page, 'fd-cutoff')).value, 0);
    await page.keyboard.press('ArrowUp');
    assert.equal((await state(page, 'fd-cutoff')).value, 1);
    await page.keyboard.press('Delete');
    assert.equal((await state(page, 'fd-cutoff')).value, 64);
    assert.deepEqual((await heard(page)).at(-1), 'fd-cutoff:64:64:true');
  });

  await check('a double click resets to data-default, else the authored value', async () => {
    await set(page, 'fd-gain', 'default', { value: 6 });
    assert.equal(await text(page, '#fd-gain .fader-value'), '+6.0 dB');
    await page.dblclick('#fd-gain-input');
    assert.equal((await state(page, 'fd-gain')).value, 0);
    await heard(page);
  });

  await check('a double click on the label or the readout types the value in (Enter too): Enter sets it, Escape keeps it', async () => {
    await set(page, 'fd-cutoff', 'default', { value: 64 });
    await heard(page);
    await page.dblclick('#fd-cutoff .fader-label');
    const editor = await page.$eval('#fd-cutoff', (el) => {
      const e = el.querySelector('.fader-editor')!;
      const input = e.querySelector('input')!;
      const label = el.querySelector('.fader-label')!;
      const l = label.getBoundingClientRect();
      const r = e.getBoundingClientRect();
      return {
        kind: [e.classList.contains('number-input'), e.getAttribute('data-size')],
        field: [input.type, input.value, input.min, input.max, input.step, input.getAttribute('aria-label')],
        focused: document.activeElement === input,
        hidden: getComputedStyle(label).visibility,
        centred: [Math.round(r.x + r.width / 2 - (l.x + l.width / 2)) || 0, Math.round(r.y + r.height / 2 - (l.y + l.height / 2)) || 0],
      };
    });
    assert.deepEqual(editor, { kind: [true, 'xs'], field: ['number', '64', '0', '127', '1', 'Cutoff'], focused: true, hidden: 'hidden', centred: [0, 0] });
    await page.fill('#fd-cutoff .fader-editor input', '100');
    await page.keyboard.press('Enter');
    assert.equal((await state(page, 'fd-cutoff')).value, 100);
    assert.deepEqual((await heard(page)).at(-1), 'fd-cutoff:100:100:true');
    assert.equal(await page.$$eval('#fd-cutoff .fader-editor', (els) => els.length), 0);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'fd-cutoff-input', 'the keys go back to the fader');
    assert.equal(await page.$eval('#fd-cutoff .fader-label', (e) => getComputedStyle(e).visibility), 'visible');
    // the readout: its unit and step, settled on the step
    await page.dblclick('#fd-gain .fader-value');
    assert.deepEqual(await page.$eval('#fd-gain .fader-editor', (e) => [e.querySelector('input')!.step, e.querySelector('.number-input-unit')?.textContent]), ['0.5', 'dB']);
    await page.fill('#fd-gain .fader-editor input', '-3.3');
    await page.keyboard.press('Enter');
    assert.equal((await state(page, 'fd-gain')).value, -3.5);
    // Enter on the fader; a percent fader is typed in percent of its range; Escape keeps the value
    await set(page, 'fd-mix', 'default', { value: 127 });
    await page.focus('#fd-mix-input');
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.$eval('#fd-mix .fader-editor', (e) => [e.querySelector('input')!.value, e.querySelector('input')!.max, e.querySelector('.number-input-unit')?.textContent]), ['100', '100', '%']);
    await page.fill('#fd-mix .fader-editor input', '50');
    await page.keyboard.press('Enter');
    assert.equal((await state(page, 'fd-mix')).value, 64, 'half the range, on the step');
    await page.keyboard.press('Enter');
    await page.fill('#fd-mix .fader-editor input', '10');
    await page.keyboard.press('Escape');
    assert.equal((await state(page, 'fd-mix')).value, 64, 'Escape: the old value');
    // leaving the field sets the value
    await page.dblclick('#fd-cutoff .fader-value');
    await page.fill('#fd-cutoff .fader-editor input', '20');
    await page.mouse.click(5, 5);
    assert.equal((await state(page, 'fd-cutoff')).value, 20);
    // a switch picks its choices; a disabled fader takes nothing
    await page.dblclick('#fd-pwm .fader-label');
    assert.equal(await page.$$eval('#fd-pwm .fader-editor', (els) => els.length), 0);
    await page.dblclick('#fd-off .fader-label', { force: true });
    assert.equal(await page.$$eval('#fd-off .fader-editor', (els) => els.length), 0);
    // in a synth look: narrow and dark
    await page.dblclick('#fd-jl .fader-label');
    assert.deepEqual(await page.$eval('#fd-jl .fader-editor', (e) => [Math.round(e.getBoundingClientRect().width), getComputedStyle(e).getPropertyValue('--background').trim()]), [72, '#0d0f13']);
    await page.keyboard.press('Escape');
    await set(page, 'fd-cutoff', 'default', { value: 64 });
    await set(page, 'fd-gain', 'default', { value: 0 });
    await set(page, 'fd-mix', 'default', { value: 127 });
    await heard(page);
  });

  await check('formats: signed with a unit, percent of the range; the value settles on the step', async () => {
    await set(page, 'fd-gain', 'default', { value: -3.3 });
    assert.equal((await state(page, 'fd-gain')).value, -3.5);
    assert.equal(await text(page, '#fd-gain .fader-value'), '-3.5 dB');
    await set(page, 'fd-mix', 'default', { value: 32 });
    assert.equal(await text(page, '#fd-mix .fader-value'), '25%');
    await heard(page);
  });

  await check('a switch\'s printed choices set it; the one that is on is marked', async () => {
    await page.click('#fd-pwm [data-value="2"]');
    assert.equal((await state(page, 'fd-pwm')).value, 2);
    assert.equal(await text(page, '#fd-pwm .fader-value'), 'Env');
    assert.deepEqual(await page.$$eval('#fd-pwm [data-value]', (bs) => bs.map((b) => b.hasAttribute('data-on'))), [false, false, true]);
    assert.deepEqual(await heard(page), ['fd-pwm:2:Env:true']);
    await page.click('#fd-oct [data-value="1"]');
    assert.equal((await state(page, 'fd-oct')).value, 1);
    await heard(page);
  });

  await check('disabled: no keys, no choices; setState disabled / default toggles the input', async () => {
    assert.equal(await page.$eval('#fd-off', (e) => getComputedStyle(e).opacity), '0.5');
    await set(page, 'fd-sm', 'disabled');
    assert.equal(await page.$eval('#fd-sm-input', (e) => (e as HTMLInputElement).disabled), true);
    await set(page, 'fd-sm', 'default', { value: 7 });
    assert.deepEqual(await state(page, 'fd-sm'), { name: 'default', value: 7 });
    const before = await page.$eval('#fd-sm', (e) => e.outerHTML);
    await page.$eval('#fd-sm', (el: any) => el.api.setState(el.api.getState().name, el.api.getState().config));
    assert.equal(await page.$eval('#fd-sm', (e) => e.outerHTML), before);
    await heard(page);
    await assert.rejects(() => set(page, 'fd-sm', 'moving'), /unknown state/);
  });

  await check('a hover readout shows only while pointed at, focused or moved', async () => {
    const shown = () => page.$eval('#fd-lg .fader-value', (e) => getComputedStyle(e).opacity);
    await page.mouse.move(5, 5);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#fd-lg .fader-value')!).opacity === '0');
    await page.hover('#fd-lg-input');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#fd-lg .fader-value')!).opacity === '1');
    assert.equal(await shown(), '1');
    // centred under the slot, and a double click away from the editor
    assert.deepEqual(
      await page.$eval('#fd-lg', (el) => {
        const v = el.querySelector('.fader-value')!;
        const r = v.getBoundingClientRect();
        const s = el.querySelector('.fader-input')!.getBoundingClientRect();
        return [Math.round(r.x + r.width / 2 - (s.x + s.width / 2)) || 0, getComputedStyle(v).pointerEvents];
      }),
      [0, 'auto'],
    );
  });

  await check('sizes, stripes and the synth looks (on the fader and from around it)', async () => {
    const len = (id: string) => page.$eval(`#${id} .fader-input`, (e) => Math.round(e.getBoundingClientRect().height));
    assert.equal(await len('fd-sm'), 80);
    assert.equal(await len('fd-lg'), 192);
    assert.equal(await len('fd-jl'), 92);
    assert.equal(await len('fd-vb'), 84);
    assert.equal(await len('fd-ls'), 112);
    const stripe = (id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).getPropertyValue('--fader-stripe').trim());
    assert.deepEqual(await Promise.all(['fd-sm', 'fd-lg', 'fd-yellow', 'fd-jl', 'fd-inherit'].map(stripe)), ['#efb25f', '#8ec881', '#eed25c', '#f2f4f8', '#8ec881']);
    assert.equal(await len('fd-inherit'), 112, 'the LS-101 look from the element around it');
  });

  await check('the form: it submits its value; a reset puts the authored value back and its readout', async () => {
    const data = () => page.$eval('#fd-form', (f) => new URLSearchParams(new FormData(f as HTMLFormElement) as any).toString());
    await set(page, 'fd-form-level', 'default', { value: 30 });
    assert.equal(await data(), 'level=30');
    await page.click('#fd-form-reset');
    await page.waitForFunction(() => document.querySelector('#fd-form-level .fader-value')?.textContent === '80');
    assert.equal((await state(page, 'fd-form-level')).value, 80);
    await heard(page);
  });

  await check('df$.shadcn.fader: value and reset', async () => {
    const fd = (fn: string, ...args: unknown[]) =>
      page.evaluate(([f, a]) => (globalThis as any).df$.shadcn.fader[f as string](...(a as unknown[])), [fn, args] as const);
    assert.equal(await fd('value', '#fd-cutoff-input'), 64);
    assert.equal(await fd('value', '#fd-cutoff', 100), 100);
    assert.equal(await fd('reset', '#fd-cutoff'), 64);
    assert.ok(Number.isNaN(await fd('value', '#nothing')));
    await heard(page);
  });

  await check('no page error', async () => {
    assert.deepEqual(errors, []);
  });

  await check('render(): the model is the authored markup; render(state) equals setState(state) on the live element', async () => {
    await assertRenderContract(page, '.fader[id]', ['default', 'adjusting', 'disabled'], {
      runtimeOwned: '.fader-value',
      runtimeAttrs: ['aria-valuetext', 'data-on'],
    });
  });
} finally {
  await browser.close();
  server.stop();
}

if (failures) {
  console.error(`\nfader.e2e: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('fader.e2e: all checks passed');
