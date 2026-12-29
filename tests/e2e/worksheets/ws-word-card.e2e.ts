import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Word Card is CSS-only - the shipped contract is ws-word-card.css itself.
 */
await cssSmoke('ws-word-card', [
  { label: 'a card is an inline block in a line', selector: '#fx-chip .ws-word-card', css: { display: 'inline-block' } },
  { label: 'the outline card is framed', selector: '#fx-outline .ws-word-card', css: { 'border-top-style': 'solid' } }
]);
