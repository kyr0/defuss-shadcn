import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Grammar is CSS-only - the shipped contract is ws-grammar.css itself.
 */
await cssSmoke('ws-grammar', [
  { label: 'track | body columns', selector: '#fx-plain-with-a-track .ws-grammar', css: { 'grid-template-columns': /^\S+px \S+px$/ } },
  { label: 'glosses are italic', selector: '#fx-plain-with-a-track .ws-grammar-gloss', css: { 'font-style': 'italic' } },
  { label: 'boxed has an accent bar', selector: '#fx-boxed .ws-grammar', css: { 'border-left-width': '4px' } }
]);
