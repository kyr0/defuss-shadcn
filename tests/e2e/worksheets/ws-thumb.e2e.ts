import assert from 'node:assert/strict';
import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Thumb Index is CSS-only - its contract is ws-thumb.css and the place worksheet.css gives it: at the paper edge,
 * one step lower per unit.
 */
await cssSmoke('ws-thumb', [
  { label: 'the name runs down the edge', selector: '#fx-solid-default .ws-thumb', css: { 'writing-mode': 'vertical-rl' } },
  { label: 'outline is open at the paper edge', selector: '#fx-outline .ws-thumb', css: { 'border-left-width': /^1/, 'border-right-width': '0px' } },
  {
    label: 'cut shows the number; its name is read, not shown',
    run: async (page) => {
      const r = await page.$eval('#fx-cut .ws-thumb', (t) => {
        const n = t.querySelector('.ws-thumb-name')!;
        return { width: n.getBoundingClientRect().width, text: n.textContent };
      });
      assert.deepEqual(r, { width: 1, text: 'Wohnen' });
    },
  },
  {
    label: 'data-side=left rounds the other corners',
    run: async (page) => {
      const radius = (id: string) => page.$eval(`#${id} .ws-thumb`, (t) => [getComputedStyle(t).borderTopLeftRadius === '0px', getComputedStyle(t).borderTopRightRadius === '0px']);
      assert.deepEqual(await radius('fx-solid-default'), [false, true]);
      assert.deepEqual(await radius('fx-left-edge'), [true, false]);
    },
  },
  {
    label: 'on the page: at the paper edge, each unit one step lower',
    run: async (page) => {
      const tabs = await page.$$eval('#fx-four-units .worksheet', (sheets) =>
        sheets.map((s) => {
          const a = s.getBoundingClientRect();
          const t = s.querySelector('.ws-thumb')!.getBoundingClientRect();
          return { edge: a.right - t.right, middle: ((t.top + t.bottom) / 2 - a.top) / a.height };
        }),
      );
      assert.ok(tabs.every((t) => t.edge < 2), JSON.stringify(tabs));
      const want = [1, 2, 3, 4].map((i) => 0.12 + (0.76 * (i - 0.5)) / 4);
      tabs.forEach((t, i) => assert.ok(Math.abs(t.middle - want[i]) < 0.01, `tab ${i + 1} at ${t.middle}, want ${want[i]}`));
    },
  },
]);
