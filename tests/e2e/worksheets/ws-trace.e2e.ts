import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: a Trace is CSS-only - its contract is the light grey dotted line that shows what to draw over, the background
 * parts left as authored, its sizes and the solid path of the answer key. The checking is ws-practice.e2e's.
 */
await cssSmoke('ws-trace', [
  {
    label: 'the expected path is a dotted line: dashes of no length with round ends',
    selector: '#fx-shape-default .ws-trace path',
    css: { fill: 'none', 'stroke-dasharray': /^0(px)?, 7px$/, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' },
  },
  {
    label: 'a background shape stays as authored',
    selector: '#fx-finish-the-picture .ws-trace [data-decor]',
    css: { 'stroke-dasharray': 'none', 'stroke-width': '2.5px' },
  },
  { label: 'md is 60mm wide at most', selector: '#fx-shape-default .ws-trace', css: { 'max-width': /^226\.7/ } },
  { label: 'sm is 30mm', selector: '#fx-small-and-large [data-size="sm"]', css: { 'max-width': /^113\.3/ } },
  { label: 'lg is 90mm', selector: '#fx-small-and-large [data-size="lg"]', css: { 'max-width': /^340\.1/ } },
  { label: 'fill has no limit', selector: '#fx-letters-on-a-line .ws-trace', css: { 'max-width': 'none' } },
  { label: 'the key draws the path solid', selector: '#fx-answers-shown .ws-trace path', css: { 'stroke-dasharray': 'none' } },
  {
    label: 'grey, and the key in the solution colour',
    distinct: [
      { selector: '#fx-shape-default .ws-trace path', prop: 'stroke' },
      { selector: '#fx-answers-shown .ws-trace path', prop: 'stroke' },
    ],
  },
]);
