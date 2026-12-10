import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: the Keyboard promises keys to play that speak no protocol - a keyboard-note for every key down (with its
 * velocity: the front edge loud, the back soft, or a fixed one) and up, from a held pointer (captured; a finger
 * sliding over the keys plays each one it reaches; several fingers at once), the computer keys (A W S E ... with
 * focus or on the whole page, Z / X the octave, never while a field is typed into, all let go when the focus goes),
 * and the API - plus keys lit from outside, its range, names, sizes and the three synth looks. This drives the
 * shipped files and the render contract.
 */

const FIXTURE = '/tests/e2e/multimedia/keyboard.e2e-fixture.html';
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
    return { name: s.name as string, notes: s.config.notes as number[], octave: s.config.octave as number };
  });
const set = (page: Page, id: string, name: string, config: Record<string, unknown> = {}) =>
  page.$eval(`#${id}`, (el: any, [n, c]) => el.api.setState(n, c), [name, config] as const);
const kb = (page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as any).df$.shadcn.keyboard[f as string](...(a as unknown[])), [fn, args] as const);
/** the notes heard since the last call, as "id:+note@velocity:source" / "id:-note:source" */
const heard = (page: Page) =>
  page.evaluate(() => {
    const log = (globalThis as any).__log as string[];
    return log.splice(0, log.length);
  });
/** a point on a key: x at its middle, y as a share of its height from the top */
const onKey = async (page: Page, id: string, note: number, share = 0.85) => {
  const r = (await page.$eval(`#${id} .keyboard-key[data-note="${note}"]`, (e) => e.getBoundingClientRect().toJSON())) as DOMRect;
  return { x: r.x + r.width / 2, y: r.y + r.height * share };
};

try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1200 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.addInitScript(() => {
    (globalThis as any).__log = [];
    document.addEventListener('keyboard-note', (e: any) =>
      (globalThis as any).__log.push(
        `${e.target.id}:${e.detail.on ? `+${e.detail.note}@${e.detail.velocity}` : `-${e.detail.note}`}:${e.detail.source}`,
      ),
    );
  });
  await page.goto(`${server.url}${FIXTURE}`);
  await page.waitForFunction(() => [...document.querySelectorAll('.keyboard')].every((el: any) => el.api));

  await check('the keys: one per note from data-low, black keys over the gaps, named by their note', async () => {
    const keys = await page.$$eval('#kb-main .keyboard-key', (ks) => ks.map((k) => [k.getAttribute('data-note'), k.hasAttribute('data-black'), k.getAttribute('aria-label'), k.getAttribute('tabindex')]));
    assert.equal(keys.length, 25);
    assert.deepEqual(keys[0], ['48', false, 'C3', '-1']);
    assert.deepEqual(keys[1], ['49', true, 'C♯3', '-1']);
    assert.deepEqual(keys[24], ['72', false, 'C5', '-1']);
    assert.equal(keys.filter((k) => k[1]).length, 10);
    assert.deepEqual(await page.$$eval('#kb-main .keyboard-key-label', (ls) => ls.map((l) => l.textContent)), ['C3', 'C4', 'C5'], 'data-labels="c"');
    // a black key sits between its white neighbours and over them
    const [c, cs, d] = await page.$$eval('#kb-main .keyboard-key', (ks) => ks.slice(0, 3).map((k) => k.getBoundingClientRect().toJSON()));
    assert.ok(cs.left > c.left && cs.right < d.right && cs.left < c.right && cs.right > d.left);
    assert.ok(cs.height < c.height);
    // a keyboard that starts on a black key starts half a key in
    const first = await page.$eval('#kb-black .keyboard-key', (k) => k.getBoundingClientRect().left - k.parentElement!.getBoundingClientRect().left);
    assert.ok(first > 0, `the C# inside the keyboard (${first})`);
    assert.equal(await page.$eval('#kb-main', (e) => e.getAttribute('tabindex')), '0', 'focusable for the computer keys');
  });

  await check('a held pointer: the note sounds until it is let go; the front edge loud, the back soft', async () => {
    const front = await onKey(page, 'kb-main', 52, 0.95);
    await page.mouse.move(front.x, front.y);
    await page.mouse.down();
    const [on] = await heard(page);
    assert.match(on, /^kb-main:\+52@1(1\d|2\d):pointer$/, on);
    assert.deepEqual(await state(page, 'kb-main'), { name: 'playing', notes: [52], octave: 0 });
    assert.equal(await page.$eval('#kb-main [data-note="52"]', (k) => k.hasAttribute('data-down')), true);
    await page.mouse.up();
    assert.deepEqual(await heard(page), ['kb-main:-52:pointer'], 'let go once - no click as a second strike');
    assert.equal((await state(page, 'kb-main')).name, 'default');
    const back = await onKey(page, 'kb-main', 52, 0.05);
    await page.mouse.move(back.x, back.y);
    await page.mouse.down();
    await page.mouse.up();
    const [soft] = await heard(page);
    assert.match(soft, /^kb-main:\+52@(2\d|3\d):pointer$/, soft);
    await heard(page);
  });

  await check('a finger sliding over the keys plays each key it reaches (a glissando)', async () => {
    const a = await onKey(page, 'kb-main', 48);
    const b = await onKey(page, 'kb-main', 52);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 12 });
    await page.mouse.up();
    const log = (await heard(page)).map((l) => l.replace(/@\d+/, ''));
    assert.deepEqual(log, ['kb-main:+48:pointer', 'kb-main:-48:pointer', 'kb-main:+50:pointer', 'kb-main:-50:pointer', 'kb-main:+52:pointer', 'kb-main:-52:pointer']);
  });

  await check('several fingers at once: a chord held by touch', async () => {
    const pts = await Promise.all([48, 52, 55].map((n) => onKey(page, 'kb-main', n)));
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
    await page.waitForFunction(() => (globalThis as any).__log.length >= 3);
    assert.deepEqual((await state(page, 'kb-main')).notes.sort(), [48, 52, 55]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(() => (globalThis as any).__log.length >= 6);
    assert.equal((await heard(page)).filter((l) => l.includes(':-')).length, 3);
    assert.equal((await state(page, 'kb-main')).name, 'default');
    await cdp.detach();
  });

  await check('the computer keys with focus: A plays C4, W C#4, Z / X move the octave; let go, the note stops', async () => {
    await page.focus('#kb-main');
    await page.keyboard.down('a');
    await page.keyboard.down('w');
    assert.deepEqual(await heard(page), ['kb-main:+60@100:key', 'kb-main:+61@100:key']);
    await page.keyboard.up('a');
    await page.keyboard.up('w');
    assert.deepEqual(await heard(page), ['kb-main:-60:key', 'kb-main:-61:key']);
    await page.keyboard.press('z');
    assert.equal((await state(page, 'kb-main')).octave, -1);
    assert.equal(await page.$eval('#kb-main', (e) => e.getAttribute('data-octave')), '-1');
    await page.keyboard.down('k');
    await page.keyboard.up('k');
    assert.deepEqual(await heard(page), ['kb-main:+60@100:key', 'kb-main:-60:key'], 'K = C5 an octave down');
    await page.keyboard.press('x');
    assert.equal(await page.$eval('#kb-main', (e) => e.hasAttribute('data-octave')), false);
  });

  await check('a lost focus lets the computer keys go', async () => {
    await page.focus('#kb-main');
    await page.keyboard.down('d');
    await page.focus('#kb-field');
    assert.deepEqual(await heard(page), ['kb-main:+64@100:key', 'kb-main:-64:key']);
    await page.keyboard.up('d');
    assert.deepEqual(await heard(page), []);
  });

  await check('data-computer-keys="global": anywhere on the page, but not while a field is typed into', async () => {
    await page.focus('#kb-field');
    await page.keyboard.press('a');
    assert.deepEqual(await heard(page), [], 'typing into a field plays nothing');
    await page.$eval('#kb-field', (e) => (e as HTMLElement).blur());
    await page.keyboard.down('s');
    await page.keyboard.up('s');
    assert.deepEqual(await heard(page), ['kb-global:+62@100:key', 'kb-global:-62:key']);
  });

  await check('a global keyboard taken off the page plays nothing more, and back in a page it starts again', async () => {
    await page.evaluate(() => {
      const el = document.querySelector('#kb-global')!;
      (globalThis as any).__kbGlobal = el;
      el.remove();
    });
    await page.keyboard.down('a');
    await page.keyboard.up('a');
    assert.deepEqual(await heard(page), [], 'the removed keyboard heard nothing');
    await page.evaluate(() => {
      const el = (globalThis as any).__kbGlobal as HTMLElement;
      const copy = el.cloneNode(false) as HTMLElement;
      copy.removeAttribute('data-init');
      copy.removeAttribute('data-state-name');
      document.querySelector('#kb-black')!.after(copy);
    });
    await page.waitForFunction(() => (document.querySelector('#kb-global') as any)?.api);
    await page.keyboard.down('a');
    await page.keyboard.up('a');
    assert.deepEqual(await heard(page), ['kb-global:+60@100:key', 'kb-global:-60:key'], 'only the new keyboard plays');
  });

  await check('a fixed velocity; a key activated without a pointer (assistive technology) is struck and let go', async () => {
    const p = await onKey(page, 'kb-black', 51, 0.05);
    await page.mouse.click(p.x, p.y);
    assert.deepEqual(await heard(page), ['kb-black:+51@90:pointer', 'kb-black:-51:pointer']);
    await page.waitForTimeout(550); // a click within 500 ms of the key's own release is that release's click
    await page.$eval('#kb-black [data-note="53"]', (k) => (k as HTMLElement).click());
    assert.deepEqual(await heard(page), ['kb-black:+53@100:click', 'kb-black:-53:click']);
  });

  await check('setState playing presses the notes missing and lets the others go; default lets all go', async () => {
    await set(page, 'kb-main', 'playing', { notes: [60, 64, 67] });
    assert.deepEqual(await heard(page), ['kb-main:+60@100:api', 'kb-main:+64@100:api', 'kb-main:+67@100:api']);
    await set(page, 'kb-main', 'playing', { notes: [60, 65] });
    assert.deepEqual(await heard(page), ['kb-main:-64:api', 'kb-main:-67:api', 'kb-main:+65@100:api']);
    assert.deepEqual(await page.$$eval('#kb-main [data-down]', (ks) => ks.map((k) => Number(k.getAttribute('data-note')))), [60, 65]);
    await set(page, 'kb-main', 'default');
    assert.deepEqual(await heard(page), ['kb-main:-60:api', 'kb-main:-65:api']);
    await set(page, 'kb-main', 'playing', { notes: [] });
    assert.equal((await state(page, 'kb-main')).name, 'default', 'playing without a note lands in default');
    await assert.rejects(() => set(page, 'kb-main', 'sustain'), /unknown state/);
  });

  await check('highlight lights keys without a sound; the highlight stays through strikes', async () => {
    assert.deepEqual(await kb(page, 'highlight', '#kb-main', [60, 64, 67, 200]), [60, 64, 67]);
    assert.deepEqual(await page.$$eval('#kb-main [data-highlight]', (ks) => ks.map((k) => Number(k.getAttribute('data-note')))), [60, 64, 67]);
    assert.deepEqual(await heard(page), []);
    assert.ok(await page.$eval('#kb-main [data-note="64"]', (k) => getComputedStyle(k).boxShadow.includes('inset')));
    await kb(page, 'press', '#kb-main', 62, 80);
    await kb(page, 'release', '#kb-main', 62);
    assert.equal(await page.$$eval('#kb-main [data-highlight]', (ks) => ks.length), 3);
    assert.deepEqual(await kb(page, 'highlight', '#kb-main', []), []);
    assert.deepEqual(await heard(page), ['kb-main:+62@80:api', 'kb-main:-62:api']);
  });

  await check('df$.shadcn.keyboard: press, release, held, noteName', async () => {
    assert.equal(await kb(page, 'press', '#kb-main', 30), true, 'a note outside the drawn keys sounds too');
    assert.equal(await kb(page, 'press', '#kb-main', 30), false, 'down already');
    assert.deepEqual(await kb(page, 'held', '#kb-main'), [30]);
    assert.equal(await kb(page, 'release', '#kb-main', 30), true);
    assert.equal(await kb(page, 'release', '#kb-main', 30), false);
    assert.equal(await kb(page, 'noteName', 61), 'C♯4');
    assert.equal(await kb(page, 'press', '#nothing', 60), false);
    await heard(page);
  });

  await check('disabled: no key plays from a pointer, a key or the API; setState disabled lets the held go', async () => {
    const p = await onKey(page, 'kb-off', 62);
    await page.mouse.click(p.x, p.y);
    assert.equal(await kb(page, 'press', '#kb-off', 60), false);
    assert.deepEqual(await heard(page), []);
    assert.equal((await state(page, 'kb-off')).name, 'disabled');
    await kb(page, 'press', '#kb-black', 50);
    await set(page, 'kb-black', 'disabled');
    assert.deepEqual(await heard(page), ['kb-black:+50@100:api', 'kb-black:-50:api']);
    assert.equal(await page.$eval('#kb-black', (e) => e.getAttribute('aria-disabled')), 'true');
    await set(page, 'kb-black', 'default');
    assert.equal(await page.$eval('#kb-black', (e) => e.hasAttribute('aria-disabled')), false);
  });

  await check('another range: the keys are drawn again', async () => {
    await page.$eval('#kb-off', (e) => e.setAttribute('data-keys', '13'));
    await page.waitForFunction(() => document.querySelectorAll('#kb-off .keyboard-key').length === 13);
  });

  await check('sizes and the synth looks (on the keyboard and from around it)', async () => {
    const h = (id: string) => page.$eval(`#${id} .keyboard-keys`, (e) => Math.round(e.getBoundingClientRect().height));
    assert.deepEqual([await h('kb-black'), await h('kb-main'), await h('kb-ls')], [80, 128, 192]);
    const hl = (id: string) => page.$eval(`#${id}`, (e) => getComputedStyle(e).getPropertyValue('--keyboard-highlight').trim());
    assert.deepEqual(await Promise.all(['kb-jl', 'kb-vb', 'kb-ls'].map(hl)), ['rgb(255 106 42 / 0.75)', 'rgb(255 210 63 / 0.8)', 'rgb(239 178 95 / 0.85)']);
    assert.equal(await page.$$eval('#kb-ls .keyboard-key', (ks) => ks.length), 32);
    assert.equal(await h('kb-vb'), 160, 'the Vaccine B keys are long (10rem)');
  });

  // VERIFIED defect (the maintainer, 2026-12-10): a key held down in a synth look showed a white ring - the theme's
  // border colour - over the dark bed; the look's own lip now draws it
  await check('a key held down in a synth look keeps the look: no ring in the theme colour', async () => {
    for (const id of ['kb-jl', 'kb-vb', 'kb-ls']) {
      for (const sel of ['.keyboard-key:not([data-black])', '.keyboard-key[data-black]']) {
        const key = page.locator(`#${id} ${sel}`).nth(1);
        const b = (await key.boundingBox())!;
        await page.mouse.move(b.x + b.width / 2, b.y + b.height - 6);
        await page.mouse.down();
        const [down, shadow] = await key.evaluate((k) => [k.hasAttribute('data-down'), getComputedStyle(k).boxShadow]);
        await page.mouse.up();
        assert.ok(down, `${id} ${sel} held`);
        assert.ok(!/okl(ch|ab)\(/.test(shadow as string), `${id} ${sel}: ${shadow}`);
        assert.ok(!/0px 0px 0px 1px/.test(shadow as string), `${id} ${sel}: no 1px ring - ${shadow}`);
      }
    }
    await heard(page);
  });

  await check('setState(name, getState().config) changes nothing', async () => {
    const before = await page.$eval('#kb-main', (e) => e.outerHTML);
    await page.$eval('#kb-main', (el: any) => el.api.setState(el.api.getState().name, el.api.getState().config));
    assert.equal(await page.$eval('#kb-main', (e) => e.outerHTML), before);
    assert.deepEqual(await heard(page), []);
  });

  await check('no page error', async () => {
    assert.deepEqual(errors, []);
  });

  await check('render(): the model is the authored markup; render(state) equals setState(state) on the live element', async () => {
    await assertRenderContract(page, '.keyboard[id]', ['default', 'playing', 'disabled'], {
      runtimeOwned: '.keyboard-keys',
      runtimeAttrs: ['tabindex'],
    });
  });
} finally {
  await browser.close();
  server.stop();
}

if (failures) {
  console.error(`\nkeyboard.e2e: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('keyboard.e2e: all checks passed');
