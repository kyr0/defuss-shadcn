import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Task Head is CSS-only - the shipped contract is ws-task-head.css itself.
 */
await cssSmoke('ws-task-head', [
  { label: 'the number is a square of the ink colour with the card colour on it', selector: '#fx-square-default .ws-task-number', css: { display: /flex/, 'font-weight': '700', 'border-top-left-radius': '3px' } },
  { label: 'without a title the instruction sits beside the number (column 2)', selector: '#fx-square-without-a-title .ws-task-instruction', css: { 'grid-column-start': '2' } },
  { label: 'the circle is round', selector: '#fx-circle .ws-task-number', css: { 'border-top-left-radius': '50%' } },
  { label: 'plain: the number has no box', selector: '#fx-plain-photocopy-style .ws-task-number', css: { 'background-color': 'rgba(0, 0, 0, 0)' } },
  { label: 'rule: a dotted line under the instruction', selector: '#fx-rule-first-reader .ws-task-head', css: { 'background-image': /radial-gradient/ } },
  { label: 'square, circle and large numbers differ in colour', distinct: [ { selector: '#fx-square-default .ws-task-number', prop: 'background-color' }, { selector: '#fx-circle .ws-task-number', prop: 'background-color' }, { selector: '#fx-plain-photocopy-style .ws-task-number', prop: 'background-color' } ] }
]);
