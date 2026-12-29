import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Picture Search is CSS-only - the shipped contract is ws-picture-search.css itself.
 */
await cssSmoke('ws-picture-search', [
  { label: 'only the example mark on the learner sheet', run: async (page) => { const n = await page.$$eval('#fx-stacked-default .ws-picture-mark', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').length); if (n !== 1) throw new Error(`${n}`); } },
  { label: 'every mark in the key', run: async (page) => { const n = await page.$$eval('#fx-answers-shown .ws-picture-mark', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').length); if (n !== 5) throw new Error(`${n}`); } },
  { label: 'side puts the words beside the picture', selector: '#fx-side .ws-picture-search-body', css: { display: 'grid' } }
]);
