import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Model Answer is CSS-only - the shipped contract is ws-model-answer.css itself.
 */
await cssSmoke('ws-model-answer', [
  { label: 'hidden on the learner sheet', selector: '#fx-hidden-on-the-learner-sheet .ws-model-answer', css: { display: 'none' } },
  { label: 'shown in the key', selector: '#fx-bar-default .ws-model-answer', css: { display: 'block', 'border-left-width': '3px' } },
  { label: 'key is always visible', selector: '#fx-key-always-visible .ws-model-answer', css: { display: 'block' } }
]);
