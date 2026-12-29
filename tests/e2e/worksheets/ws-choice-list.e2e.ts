import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Choice List is CSS-only - the shipped contract is ws-choice-list.css itself.
 */
await cssSmoke('ws-choice-list', [
  { label: 'stacked options are a column', selector: '#fx-stacked-default .ws-choice-list-options', css: { display: 'grid' } },
  { label: 'row options sit side by side', selector: '#fx-row .ws-choice-list-options', css: { display: 'flex' } },
  { label: 'columns: two columns of questions', selector: '#fx-columns .ws-choice-list-items', css: { 'grid-template-columns': /^\S+px \S+px$/ } },
  { label: 'the key crosses the right option', selector: '#fx-answers-shown .ws-choice[data-correct] > input', css: { 'background-image': /linear-gradient/ } }
]);
