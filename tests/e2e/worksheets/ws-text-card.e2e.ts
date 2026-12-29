import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Text Card is CSS-only - the shipped contract is ws-text-card.css itself.
 */
await cssSmoke('ws-text-card', [
  { label: 'a labelled card has two columns', selector: '#fx-card-default .ws-text-card', css: { display: 'grid', 'grid-template-columns': /\d+px \d+(\.\d+)?px/ } },
  { label: 'the chat is a two-column dl', selector: '#fx-chat dl', css: { display: 'grid' } },
  { label: 'news has a heavy rule', selector: '#fx-news .ws-text-card-body', css: { 'border-top-width': '3px' } },
  { label: 'notice has a dashed edge', selector: '#fx-notice .ws-text-card-body', css: { 'border-top-style': 'dashed' } }
]);
