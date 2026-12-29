import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Note is CSS-only - the shipped contract is ws-note.css itself.
 */
await cssSmoke('ws-note', [
  { label: 'info has the folded-corner gradient', selector: '#fx-info-default .ws-note', css: { 'background-image': /linear-gradient/ } },
  { label: 'tip is tilted', selector: '#fx-tip .ws-note', css: { rotate: '-0.8deg' } },
  { label: 'rule has a bar', selector: '#fx-rule .ws-note', css: { 'border-left-width': '4px' } }
]);
