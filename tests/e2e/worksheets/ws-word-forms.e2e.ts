import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Word Forms is CSS-only - the shipped contract is ws-word-forms.css itself.
 */
await cssSmoke('ws-word-forms', [
  { label: 'two columns of items', selector: '#fx-prefix-genus .ws-word-forms-items', css: { 'grid-template-columns': /^\S+px \S+px$/ } },
  { label: 'pairs: the gap grows', selector: '#fx-pairs-plural .ws-word-forms-items .ws-gap', css: { 'flex-grow': '1' } },
  { label: 'the example label is underlined', selector: '#fx-prefix-genus .ws-word-forms-example-label', css: { 'text-decoration-line': 'underline' } }
]);
