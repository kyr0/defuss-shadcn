import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Exercise Reference is CSS-only - the shipped contract is ws-ref.css itself.
 */
await cssSmoke('ws-ref', [
  { label: 'the reference is a small box', selector: '#fx-square-default .ws-ref', css: { display: 'inline-grid', 'font-weight': '700' } },
  { label: 'plain has no box', selector: '#fx-plain .ws-ref', css: { 'background-color': 'rgba(0, 0, 0, 0)' } }
]);
