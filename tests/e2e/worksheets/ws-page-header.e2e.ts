import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Page Header is CSS-only - its contract is ws-page-header.css: nine looks of one markup, the unit at the outer
 * edge of the page, the unit's colour.
 */
/** the unit's box relative to its header's, in px from the header's left and right edges and its bottom */
const unitAt = (page: Page, header: string) =>
  page.$eval(header, (h) => {
    const a = h.getBoundingClientRect();
    const u = h.querySelector('.ws-page-header-unit')!.getBoundingClientRect();
    return { left: u.left - a.left, right: a.right - u.right, below: u.bottom - a.bottom };
  });

await cssSmoke('ws-page-header', [
  { label: 'the header is a row with the section at its far end', selector: '#fx-line-default .ws-page-header', css: { display: 'flex', 'flex-direction': 'row' } },
  {
    label: 'band: the number hangs out of the bar',
    run: async (page) => assert.ok((await unitAt(page, '#fx-band .ws-page-header')).below > 4, 'the disc ends inside the bar'),
  },
  {
    label: 'tab: the bookmark starts at the top edge',
    run: async (page) => {
      const top = await page.$eval('#fx-tab .ws-page-header', (h) => h.querySelector('.ws-page-header-unit')!.getBoundingClientRect().top - h.getBoundingClientRect().top);
      assert.ok(Math.abs(top) < 1, `starts ${top}px below the edge`);
    },
  },
  {
    label: 'corner: a quarter disc, the number on it',
    run: async (page) => {
      const r = await page.$eval('#fx-corner .ws-page-header', (h) => {
        const disc = getComputedStyle(h, '::before');
        const u = h.querySelector('.ws-page-header-unit')!.getBoundingClientRect();
        const a = h.getBoundingClientRect();
        return { radius: disc.borderBottomRightRadius, size: parseFloat(disc.width), x: u.right - a.left, y: u.bottom - a.top };
      });
      assert.equal(r.radius, '100%');
      assert.ok(r.x < r.size && r.y < r.size, `the number reaches ${r.x} x ${r.y} on a disc of ${r.size}`);
    },
  },
  { label: 'notebook and board set the topic by hand', selector: '#fx-notebook .ws-page-header-topic', css: { 'font-family': /cursive/ } },
  { label: 'opener: a grid with a display number', selector: '#fx-opener .ws-page-header', css: { display: 'grid' } },
  {
    label: 'opener: the number is larger than the title, the title larger than the goals',
    run: async (page) => {
      const px = await page.$eval('#fx-opener .ws-page-header', (h) => ['unit', 'topic', 'goals'].map((p) => parseFloat(getComputedStyle(h.querySelector(`.ws-page-header-${p}`)!).fontSize)));
      assert.ok(px[0] > px[1] && px[1] > px[2], px.join(' / '));
    },
  },
  {
    label: 'the current step is filled, the others are not',
    distinct: [
      { selector: '#fx-with-steps li[aria-current]', prop: 'background-color' },
      { selector: '#fx-with-steps li:not([aria-current])', prop: 'background-color' },
    ],
  },
  {
    label: 'the unit sits at the outer edge: left on a left page, right on a right page',
    run: async (page) => {
      const l = await unitAt(page, '#fx-facing-pages [data-side="left"]');
      const r = await unitAt(page, '#fx-facing-pages [data-side="right"]');
      assert.ok(l.left < 1 && r.right < 1, JSON.stringify({ l, r }));
    },
  },
  {
    label: 'every tone is a colour of its own',
    run: async (page) => {
      const colors = await page.$eval('#fx-line-default .ws-page-header', (h) =>
        ['teal', 'blue', 'violet', 'rose', 'red', 'orange', 'green'].map((t) => {
          h.setAttribute('data-tone', t);
          return getComputedStyle(h.querySelector('.ws-page-header-unit')!).backgroundColor;
        }),
      );
      assert.equal(new Set(colors).size, 7, colors.join(' '));
    },
  },
]);
