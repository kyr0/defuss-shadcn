import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Page Footer is CSS-only - its contract is ws-page-footer.css: ten looks of one markup, the number at the outer
 * edge, a ruler that is true to size. The counted page numbers are the workbook's test.
 */
const MM = 96 / 25.4;
const numberAt = (page: Page, footer: string) =>
  page.$eval(footer, (f) => {
    const a = f.getBoundingClientRect();
    const n = f.querySelector('.ws-page-number')!.getBoundingClientRect();
    return { left: n.left - a.left, right: a.right - n.right, center: (n.left + n.right) / 2 - (a.left + a.right) / 2 };
  });

await cssSmoke('ws-page-footer', [
  { label: 'the footer is a row', selector: '#fx-line-default .ws-page-footer', css: { display: 'flex', 'flex-direction': 'row' } },
  {
    label: 'circle: the number in the middle of the dotted rule',
    run: async (page) => assert.ok(Math.abs((await numberAt(page, '#fx-circle .ws-page-footer')).center) < 1),
  },
  {
    label: 'corner: a quarter disc, the number on it',
    run: async (page) => {
      const r = await page.$eval('#fx-corner .ws-page-footer', (f) => {
        const disc = getComputedStyle(f, '::after');
        return { radius: disc.borderTopLeftRadius, size: parseFloat(disc.width), from: f.getBoundingClientRect().right - f.querySelector('.ws-page-number')!.getBoundingClientRect().left };
      });
      assert.equal(r.radius, '100%');
      assert.ok(r.from < r.size, `the number starts ${r.from}px from the edge on a disc of ${r.size}px`);
    },
  },
  {
    label: 'tab: the number reaches the bottom edge',
    run: async (page) => {
      const gap = await page.$eval('#fx-tab .ws-page-footer', (f) => f.getBoundingClientRect().bottom - f.querySelector('.ws-page-number')!.getBoundingClientRect().bottom);
      assert.ok(Math.abs(gap) < 1, `${gap}px`);
    },
  },
  {
    label: 'ruler: 20cm of scale are 200mm wide',
    run: async (page) => {
      const size = await page.$eval('#fx-ruler .ws-page-footer', (f) => getComputedStyle(f, '::after').maskSize);
      assert.ok(Math.abs(parseFloat(size) - 200 * MM) < 0.1, size);
    },
  },
  {
    label: 'trail: the current page is larger than the others and filled',
    run: async (page) => {
      const r = await page.$eval('#fx-trail .ws-page-footer-trail', (t) => {
        const box = (s: string) => t.querySelector(s)!.getBoundingClientRect().width;
        return { stones: t.children.length, current: box('li[aria-current]'), other: box('li:not([aria-current])'), text: t.querySelector('li')!.textContent };
      });
      assert.equal(r.stones, 8);
      assert.ok(r.current > r.other * 2, JSON.stringify(r));
      assert.equal(r.text, '10', 'the number of another page stays in the markup');
    },
  },
  {
    label: 'band, wave and line differ in the colour of the number',
    distinct: [
      { selector: '#fx-band .ws-page-number', prop: 'color' },
      { selector: '#fx-wave .ws-page-number', prop: 'color' },
      { selector: '#fx-line-default .ws-page-number', prop: 'color' },
    ],
  },
  {
    label: 'the number sits at the outer edge: left on a left page, right on a right page; the pencil points at it',
    run: async (page) => {
      const l = await numberAt(page, '#fx-facing-pages [data-side="left"]');
      const r = await numberAt(page, '#fx-facing-pages [data-side="right"]');
      assert.ok(l.left < l.right && r.right < r.left, JSON.stringify({ l, r }));
      const flips = await page.$$eval('#fx-facing-pages .ws-page-footer', (f) => f.map((e) => getComputedStyle(e, '::before').scale));
      assert.deepEqual(flips, ['-1 1', '1'], 'the pencil turns round');
    },
  },
]);
