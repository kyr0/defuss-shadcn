import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Gap Text is CSS-only - the shipped contract is ws-gap-text.css itself.
 */
await cssSmoke('ws-gap-text', [
  { label: 'prose leaves room for handwriting', selector: '#fx-prose-default .ws-gap-text-body', css: { 'line-height': /^\d+(\.\d+)?px$/ } },
  { label: 'hint lines have no numbers', selector: '#fx-hint-nominativ .ws-gap-text-items', css: { 'list-style-type': 'none' } },
  { label: 'the dialogue is a two-column grid', selector: '#fx-dialogue .ws-gap-text-dialogue', css: { display: 'grid' } },
  { label: 'the key prints the answers', run: async (page) => { const c = await page.$eval('#fx-answers-shown .ws-gap[data-solution="Fraktion"]', (el) => getComputedStyle(el, '::after').content); if (c !== '"Fraktion"') throw new Error(c); } }
]);
