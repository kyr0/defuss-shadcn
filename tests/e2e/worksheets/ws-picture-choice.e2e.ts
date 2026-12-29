import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Picture Choice is CSS-only - the shipped contract is ws-picture-choice.css itself.
 */
await cssSmoke('ws-picture-choice', [
  { label: 'two items per row', selector: '#fx-syllable-first-reader .ws-picture-choice-items', css: { 'grid-template-columns': /^\S+px \S+px$/ } },
  { label: 'three columns', selector: '#fx-words .ws-picture-choice-items', css: { 'grid-template-columns': /^\S+px \S+px \S+px$/ } }
]);
