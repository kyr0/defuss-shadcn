import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Choice is CSS-only - the shipped contract is ws-choice.css itself.
 */
await cssSmoke('ws-choice', [
  { label: 'the input is drawn as a 1em box', selector: '#fx-box-default .ws-choice > input', css: { appearance: 'none', 'border-top-style': 'solid' } },
  { label: 'an empty box has no cross', selector: '#fx-box-default .ws-choice > input', css: { 'background-image': 'none' } },
  { label: 'a ticked box shows the cross', selector: '#fx-ticked-and-disabled input[checked]', css: { 'background-image': /linear-gradient/ } },
  { label: 'the key crosses the right option', selector: '#fx-answers-shown .ws-choice[data-correct] > input', css: { 'background-image': /linear-gradient/ } },
  { label: 'the key leaves the wrong option empty', selector: '#fx-answers-shown .ws-choice:not([data-correct]) > input', css: { 'background-image': 'none' } },
  { label: 'circle and syllable are round', selector: '#fx-circle .ws-choice > input', css: { 'border-top-left-radius': '50%' } }
]);
