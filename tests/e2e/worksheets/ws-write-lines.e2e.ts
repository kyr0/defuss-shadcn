import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Write Lines is CSS-only - the shipped contract is ws-write-lines.css itself.
 */
await cssSmoke('ws-write-lines', [
  { label: 'a line is 8.5mm with a rule', selector: '#fx-ruled-default .ws-write-lines > span:nth-child(2)', css: { display: 'block', height: /^32\.1/, 'border-bottom-style': 'solid' } },
  { label: 'the school ruling is drawn by gradients', selector: '#fx-school-four-lines .ws-write-lines > span', css: { 'background-image': /linear-gradient/ } },
  { label: 'the key writes the sentence', run: async (page) => { const c = await page.$eval('#fx-answers-shown .ws-write-lines > span', (el) => getComputedStyle(el, '::after').content); if (!c.includes('Bundesversammlung')) throw new Error(`content ${c}`); } }
]);
