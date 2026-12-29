import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Picture Gaps is CSS-only - the shipped contract is ws-picture-gaps.css itself.
 */
await cssSmoke('ws-picture-gaps', [
  { label: 'rows put the picture beside the sentence', selector: '#fx-rows-default .ws-picture-gaps-items > li', css: { display: 'grid', 'grid-template-columns': /px .*px/ } },
  { label: 'grid is two columns', selector: '#fx-grid .ws-picture-gaps-items', css: { 'grid-template-columns': /^\S+px \S+px$/ } },
  { label: 'items are numbered by a counter', run: async (page) => { const c = await page.$eval('#fx-rows-default .ws-picture-gaps-text', (el) => getComputedStyle(el, '::before').content); if (!c.includes('counter')) { if (c !== '"1."') throw new Error(c); } } }
]);
