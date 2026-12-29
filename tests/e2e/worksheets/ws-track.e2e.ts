import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Track is CSS-only - the shipped contract is ws-track.css itself.
 */
await cssSmoke('ws-track', [
  { label: 'the icon stacks over the number', selector: '#fx-icon-default .ws-track', css: { display: 'inline-grid' } },
  { label: 'plain hides the icon', selector: '#fx-plain .ws-track > svg', css: { display: 'none' } }
]);
