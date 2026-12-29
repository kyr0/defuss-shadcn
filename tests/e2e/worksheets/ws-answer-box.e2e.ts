import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Answer Box is CSS-only - the shipped contract is ws-answer-box.css itself.
 */
await cssSmoke('ws-answer-box', [
  { label: 'a box is framed', selector: '#fx-box-default .ws-answer-box[data-key="c"]', css: { display: /grid/, 'border-top-style': 'solid' } },
  { label: 'the key prints the letter', run: async (page) => { const c = await page.$eval('#fx-answers-shown .ws-answer-box[data-key="E"]', (el) => getComputedStyle(el, '::after').content); if (c !== '"E"') throw new Error(`content ${c}`); } },
  { label: 'a circle is round', selector: '#fx-circle-and-line .ws-answer-box[data-variant="circle"]', css: { 'border-top-left-radius': '50%' } }
]);
