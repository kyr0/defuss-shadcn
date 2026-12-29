import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Matching is CSS-only - the shipped contract is ws-matching.css itself.
 */
await cssSmoke('ws-matching', [
  { label: 'left and right share rows', run: async (page) => { const [a, b] = await page.$$eval('#fx-list-default :is(.ws-matching-left, .ws-matching-right) > li:first-child', (els) => els.map((e) => Math.round(e.getBoundingClientRect().top))); if (a !== b) throw new Error(`${a} vs ${b}`); } },
  { label: 'the lists are display: contents', selector: '#fx-list-default .ws-matching-left', css: { display: 'contents' } },
  { label: 'across stacks the lists', selector: '#fx-across .ws-matching-left', css: { display: 'grid' } },
  { label: 'the key prints the letters', run: async (page) => { const c = await page.$eval('#fx-answers-shown .ws-answer-box[data-key="d"]', (el) => getComputedStyle(el, '::after').content); if (c !== '"d"') throw new Error(c); } }
]);
