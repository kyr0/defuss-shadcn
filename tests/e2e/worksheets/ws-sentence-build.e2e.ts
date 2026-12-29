import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Sentence Building is CSS-only - the shipped contract is ws-sentence-build.css itself.
 */
await cssSmoke('ws-sentence-build', [
  { label: 'items are numbered', selector: '#fx-tiles .ws-sentence-build-items', css: { 'list-style-type': 'decimal' } },
  { label: 'transform adds an arrow', run: async (page) => { const c = await page.$eval('#fx-transform .ws-sentence-build-prompt', (el) => getComputedStyle(el, '::after').content); if (!c.includes('→')) throw new Error(c); } }
]);
