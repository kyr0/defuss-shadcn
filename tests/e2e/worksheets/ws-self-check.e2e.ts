import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Self-Check is CSS-only - the shipped contract is ws-self-check.css itself.
 */
await cssSmoke('ws-self-check', [
  { label: 'arrow | statement | faces', selector: '#fx-list-default .ws-self-check-items > li', css: { 'grid-template-columns': /^\S+px \S+px \S+px$/ } },
  { label: 'table rows are ruled', selector: '#fx-table .ws-self-check-items > li', css: { 'border-bottom-style': 'solid' } }
]);
