import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Writing Task is CSS-only - the shipped contract is ws-writing.css itself.
 */
await cssSmoke('ws-writing', [
  { label: 'the model answer is hidden for learners', selector: '#fx-message .ws-model-answer', css: { display: 'none' } },
  { label: 'and shown in the key', selector: '#fx-answers-shown .ws-model-answer', css: { display: 'block' } },
  { label: 'message: a bubble', selector: '#fx-message .ws-writing-situation', css: { position: 'relative' } }
]);
