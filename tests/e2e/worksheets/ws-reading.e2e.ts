import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Reading is CSS-only - the shipped contract is ws-reading.css itself.
 */
await cssSmoke('ws-reading', [
  { label: 'statements: number | text | answer', selector: '#fx-stacked-default .ws-reading-statements > li', css: { 'grid-template-columns': /^\S+px \S+px \S+px$/ } },
  { label: 'columns: two texts side by side', selector: '#fx-columns .ws-reading-texts', css: { 'grid-template-columns': /^\S+px \S+px$/ } }
]);
