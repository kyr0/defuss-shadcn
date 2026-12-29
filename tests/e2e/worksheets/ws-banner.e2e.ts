import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Banner is CSS-only - the shipped contract is ws-banner.css itself.
 */
await cssSmoke('ws-banner', [
  { label: 'the label is coloured with the card colour on it', distinct: [ { selector: '#fx-swoosh-default .ws-banner-label', prop: 'background-color' }, { selector: '#fx-swoosh-default .ws-banner-label', prop: 'color' } ] },
  { label: 'the swoosh draws a dotted line', run: async (page) => { const b = await page.$eval('#fx-swoosh-default .ws-banner', (el) => getComputedStyle(el, '::after').backgroundImage); if (!b.includes('radial-gradient')) throw new Error(b); } }
]);
