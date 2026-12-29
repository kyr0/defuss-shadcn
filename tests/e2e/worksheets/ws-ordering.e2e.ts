import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Ordering is CSS-only - the shipped contract is ws-ordering.css itself.
 */
await cssSmoke('ws-ordering', [
  { label: 'label | sentence grid', selector: '#fx-boxes-default .ws-ordering-items > li', css: { display: 'grid' } },
  { label: 'numbered: box | label | sentence', selector: '#fx-numbered .ws-ordering-items > li', css: { 'grid-template-columns': /^\S+px \S+px \S+px$/ } }
]);
