import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: True / False is CSS-only - the shipped contract is ws-true-false.css itself.
 */
await cssSmoke('ws-true-false', [
  { label: 'rows are ruled', selector: '#fx-table-default .ws-true-false-table td', css: { 'border-top-style': 'solid' } },
  { label: 'zebra has no rules', selector: '#fx-zebra .ws-true-false-table td', css: { 'border-top-style': 'none' } },
  { label: 'the key crosses one radio per row', run: async (page) => { const n = await page.$$eval('#fx-answers-shown tbody tr', (rows) => rows.map((r) => [...r.querySelectorAll('input')].filter((i) => getComputedStyle(i).backgroundImage.includes('gradient')).length)); if (n.some((x) => x !== 1)) throw new Error(JSON.stringify(n)); } }
]);
