import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: the Synth Panel is CSS-only - its contract is synth-panel.css and the look it hands down. This verifies each
 * look's surface, section and lettering, and that every synth component inside a panel takes the panel's look (it
 * names none of its own): the knob, the faders, the keys and their lamps, the LED list, the LCD, the lever, the
 * ribbon and the keyboard - and that they still work there (a latching key toggles its lamp, the keyboard plays).
 */
/** a custom property of an element as the cascade gives it */
const prop = (page: Page, selector: string, name: string): Promise<string> =>
  page.$eval(selector, (el, n) => getComputedStyle(el).getPropertyValue(n).trim(), name);

await cssSmoke('synth-panel', [
  {
    label: 'the theme look: a card with muted, bordered sections',
    selector: '#plain-panel',
    css: { display: 'flex', 'flex-wrap': 'wrap', 'border-top-width': '1px' },
  },
  {
    label: 'JL-8000: a dark blue panel in a 6px lighter case, white lettering, orange section titles',
    selector: '#jl-panel',
    css: { 'background-color': 'rgb(29, 50, 80)', 'border-top-width': '6px', 'border-top-color': 'rgb(43, 62, 88)', color: 'rgb(230, 233, 239)', 'text-transform': 'uppercase' },
  },
  { label: 'JL-8000: the title on a dark tab', selector: '#jl-filter-title', css: { color: 'rgb(255, 106, 42)', 'background-color': 'rgb(18, 23, 34)', position: 'absolute' } },
  {
    label: 'Vaccine B: red sections with a title tab, rounded white lettering',
    selector: '#vb-panel .synth-panel-section',
    css: { 'background-color': 'rgb(220, 42, 32)', 'border-top-right-radius': '12px', 'border-top-left-radius': '0px' },
  },
  { label: 'Vaccine B: the title tab', selector: '#vb-filter-title', css: { 'background-color': 'rgb(220, 42, 32)', top: '-13px' } },
  {
    label: 'LS-101: aluminium, sections parted by grooves, the titles centred',
    selector: '#ls-panel .synth-panel-section',
    css: { 'border-right-style': 'groove', 'background-color': 'rgba(0, 0, 0, 0)' },
  },
  { label: 'LS-101: a centred title over a groove', selector: '#ls-filter-title', css: { 'text-align': 'center', 'border-bottom-style': 'groove' } },
  {
    label: 'the four panels have four surfaces',
    distinct: [
      { selector: '#plain-panel', prop: 'background-image' },
      { selector: '#jl-panel', prop: 'background-color' },
      { selector: '#vb-panel', prop: 'background-image' },
      { selector: '#ls-panel', prop: 'background-image' },
    ],
  },
  {
    label: 'a printed legend, and an inverted one in the panel\'s colours swapped',
    run: async (page) => {
      for (const p of ['plain', 'jl', 'vb', 'ls']) {
        const [plain, inverted] = await page.$$eval(`#${p}-legend, #${p}-legend-inv`, (ls) =>
          ls.map((l) => [getComputedStyle(l).color, getComputedStyle(l).backgroundColor]),
        );
        assert.equal(plain[1], 'rgba(0, 0, 0, 0)', `${p}: a legend is printed on the panel`);
        assert.notEqual(inverted[1], 'rgba(0, 0, 0, 0)', `${p}: an inverted legend has a ground`);
        assert.notEqual(inverted[0], plain[0], `${p}: its lettering in the panel's ground colour`);
      }
    },
  },
  {
    label: 'a group title between two rules',
    selector: '#jl-panel .synth-panel-group-title',
    css: { display: 'flex', 'white-space': 'nowrap' },
  },
  {
    label: 'every component inside takes the panel\'s look',
    run: async (page) => {
      await page.waitForFunction(() => [...document.querySelectorAll('.knob, .fader, .haptic-button, .led, .lcd, .keyboard, .lever, .ribbon')].every((el: any) => el.api));
      const looks = {
        jl: { led: '#ff3b2f', fader: '#f2f4f8', lcd: '#8fe04a', keys: 'rgb(255 106 42 / 0.75)', ribbon: '#ff6a2a', knobSize: '34px', button: '34px', lever: '108px' },
        vb: { led: '#ffd23f', fader: '#f4f1ec', lcd: '#1d2608', keys: 'rgb(255 210 63 / 0.8)', ribbon: '#ffd23f', knobSize: '38px', button: '28px', lever: '108px' },
        ls: { led: '#ff6547', fader: '#efb25f', lcd: '#ff9a3d', keys: 'rgb(239 178 95 / 0.85)', ribbon: '#efb25f', knobSize: '44px', button: '34px', lever: '112px' },
      };
      for (const [p, want] of Object.entries(looks)) {
        const got = {
          led: await prop(page, `#${p}-arp-led`, '--led-color'),
          fader: await prop(page, `#${p}-attack`, '--fader-stripe'),
          lcd: await prop(page, `#${p}-lcd`, '--lcd-dot'),
          keys: await prop(page, `#${p}-keys`, '--keyboard-highlight'),
          ribbon: await prop(page, `#${p}-ribbon`, '--ribbon-marker'),
          knobSize: await prop(page, `#${p}-cutoff`, '--knob-size'),
          button: await prop(page, `#${p}-arp`, '--haptic-button-width'),
          lever: await prop(page, `#${p}-lever`, '--lever-width'),
        };
        // the cutoff knob says data-size="sm": its own size wins over the look's
        want.knobSize = '2.25rem';
        assert.deepEqual(got, want, `the ${p} panel`);
      }
      assert.equal(await prop(page, '#plain-arp-led', '--led-color'), 'oklch(0.64 0.23 28)', 'the theme panel hands down no look');
      assert.equal(await prop(page, '#jl-release', '--fader-stripe'), '#8ec881', 'a fader\'s own data-color wins over the look');
    },
  },
  {
    label: 'the panel prints one label size, shares every row out, centres the controls and lays the keyboard across it',
    run: async (page) => {
      const sizes = { plain: '11px', jl: '9px', vb: '9px', ls: '10px' };
      for (const [p, size] of Object.entries(sizes)) {
        const got = await page.$eval(`#${p}-panel`, (panel) => {
          const labels = [...panel.querySelectorAll('.knob-label, .fader-label, .haptic-button-label, .led-list')];
          const cs = getComputedStyle(panel);
          const box = panel.getBoundingClientRect();
          const inner = {
            left: box.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft),
            right: box.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight),
          };
          // the flex lines: items whose boxes share a vertical stretch
          const items = [...panel.children].map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top);
          const lines: DOMRect[][] = [];
          for (const r of items) {
            const line = lines.at(-1);
            if (line && r.top < Math.max(...line.map((x) => x.bottom)) - 1) line.push(r);
            else lines.push([r]);
          }
          const section = panel.querySelector('.synth-panel-section')!;
          const row = section.querySelector('.synth-panel-row')!.getBoundingClientRect();
          // the content box: a look may border one side only
          const sb = section.getBoundingClientRect();
          const scs = getComputedStyle(section);
          const s = { x: sb.x + parseFloat(scs.borderLeftWidth) + parseFloat(scs.paddingLeft), width: sb.width - parseFloat(scs.borderLeftWidth) - parseFloat(scs.paddingLeft) - parseFloat(scs.borderRightWidth) - parseFloat(scs.paddingRight) };
          // the keyboard lies across the panel - alone, or in a keybed with the controls on its left
          const keys = panel.querySelector(':scope > :is(.keyboard, .synth-panel-keybed)')!.getBoundingClientRect();
          const brand = panel.querySelector('.synth-panel-brand > :first-child')!.getBoundingClientRect();
          return {
            sizes: [...new Set(labels.map((e) => getComputedStyle(e).fontSize))],
            filled: lines.map((line) => Math.round(inner.right - Math.max(...line.map((x) => x.right))) || 0),
            centred: Math.round(row.x + row.width / 2 - (s.x + s.width / 2)) || 0,
            keys: [Math.round(keys.left - inner.left) || 0, Math.round(inner.right - keys.right) || 0],
            brandClear: brand.left - box.left >= 12 && brand.top - box.top >= 12,
          };
        });
        assert.deepEqual(got.sizes, [size], `${p}: one label size`);
        assert.ok(got.filled.every((gap) => gap === 0), `${p}: every row reaches the panel's edge ${got.filled}`);
        assert.equal(got.centred, 0, `${p}: the controls centred in their section`);
        assert.deepEqual(got.keys, [0, 0], `${p}: the keyboard across the panel`);
        assert.ok(got.brandClear, `${p}: the brand clear of the panel's edge`);
      }
    },
  },
  {
    label: 'a keybed: the upright lever and ribbon on the left of the keyboard, the keys as long as the row (Vaccine B, LS-101)',
    run: async (page) => {
      for (const p of ['vb', 'ls']) {
        const got = await page.$eval(`#${p}-keybed`, (bed) => {
          const r = (s: string) => bed.querySelector(s)!.getBoundingClientRect();
          const [lever, ribbon, keyboard, keys] = [r('.lever'), r('.ribbon'), r('.keyboard'), r('.keyboard-keys')];
          const group = r('.synth-panel-group');
          const cs = getComputedStyle(bed.querySelector('.keyboard')!);
          return {
            upright: lever.height > lever.width && ribbon.height > ribbon.width,
            left: Math.max(lever.right, ribbon.right) <= keyboard.left,
            oneRow: Math.round(group.top) === Math.round(keyboard.top),
            keysFill: Math.round(keyboard.bottom - parseFloat(cs.paddingBottom) - keys.bottom) || 0,
            keysLong: keys.height >= parseFloat(cs.getPropertyValue('--keyboard-height')) * 16 - 1,
          };
        });
        assert.ok(got.upright, `${p}: the lever and the ribbon stand`);
        assert.ok(got.left, `${p}: on the left of the keyboard`);
        assert.ok(got.oneRow, `${p}: in one row with it`);
        assert.equal(got.keysFill, 0, `${p}: the keys reach the bed's foot`);
        assert.ok(got.keysLong, `${p}: at least the look's key length`);
      }
      // the upright lever plays as one: up raises the bend
      await page.locator('#vb-lever').scrollIntoViewIfNeeded();
      const b = (await page.locator('#vb-lever').boundingBox())!;
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y - 10, { steps: 3 });
      assert.equal(await page.$eval('#vb-lever', (el: any) => el.api.getState().config.x), 8191);
      await page.mouse.up();
    },
  },
  {
    label: 'the components still work inside a panel: a latching key lights its lamp, the keyboard plays, the LCD draws',
    run: async (page) => {
      await page.click('#ls-arp');
      assert.equal(await page.$eval('#ls-arp', (e) => e.getAttribute('aria-pressed')), 'true');
      assert.equal(await prop(page, '#ls-arp-led', '--_led-level'), '1');
      const notes: number[] = await page.evaluate(() => {
        const heard: number[] = [];
        document.addEventListener('keyboard-note', (e: any) => e.detail.on && heard.push(e.detail.note));
        (globalThis as any).df$.shadcn.keyboard.press('#vb-keys', 60);
        (globalThis as any).df$.shadcn.keyboard.release('#vb-keys', 60);
        return heard;
      });
      assert.deepEqual(notes, [60]);
      assert.deepEqual(await page.evaluate(() => (globalThis as any).df$.shadcn.lcd.text('#jl-lcd')), ['A12 Dual Saws', 'Cutoff 64']);
    },
  },
]);
