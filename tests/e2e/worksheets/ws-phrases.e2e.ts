import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Phrases is CSS-only - the shipped contract is ws-phrases.css itself.
 */
await cssSmoke('ws-phrases', [
  { label: 'the phrases are italic between brackets', selector: '#fx-bracket-default .ws-phrases', css: { 'font-style': 'italic', display: 'grid' } },
  { label: 'the card is framed and upright', selector: '#fx-card .ws-phrases', css: { 'border-top-style': 'solid', 'font-style': 'normal' } }
]);
