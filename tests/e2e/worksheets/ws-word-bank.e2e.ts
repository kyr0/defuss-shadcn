import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Word Bank is CSS-only - the shipped contract is ws-word-bank.css itself.
 */
await cssSmoke('ws-word-bank', [
  { label: 'the bank is a wrapping row of chips', selector: '#fx-chips-default .ws-word-bank', css: { display: 'flex', 'flex-wrap': 'wrap', 'list-style-type': 'none' } },
  { label: 'the used word is struck through', selector: '#fx-chips-default li[data-state="used"]', css: { 'text-decoration-line': 'line-through' } },
  { label: 'the word box is dashed', selector: '#fx-box-wortkasten .ws-word-bank', css: { 'border-top-style': 'dashed' } },
  { label: 'cards are a grid', selector: '#fx-cards-first-reader .ws-word-bank', css: { display: 'grid' } }
]);
