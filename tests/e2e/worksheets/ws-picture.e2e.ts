import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Picture is CSS-only - the shipped contract is ws-picture.css itself.
 */
await cssSmoke('ws-picture', [
  { label: 'the photo fills a 4:3 frame', selector: '#fx-photo-default .ws-picture > img', css: { 'object-fit': 'cover', 'aspect-ratio': '4 / 3' } },
  { label: 'mono is grey', selector: '#fx-photo-in-grey .ws-picture > img', css: { filter: /grayscale\(1\)/ } },
  { label: 'sizes are millimetres', selector: '#fx-sizes .ws-picture[data-size="md"]', css: { width: /^128\.5/ } },
  { label: 'a mark is hidden on the learner sheet', selector: '#fx-example-and-key-marks > div > figure .ws-picture-mark:not([data-example])', css: { display: 'none' } },
  { label: 'the key shows the mark', selector: '#fx-example-and-key-marks [data-answers] .ws-picture-mark:not([data-example])', css: { display: 'block' } }
]);
