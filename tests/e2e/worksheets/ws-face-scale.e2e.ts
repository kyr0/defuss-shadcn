import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Face Scale is CSS-only - the shipped contract is ws-face-scale.css itself.
 */
await cssSmoke('ws-face-scale', [
  { label: 'a face is a round outline', selector: '#fx-faces-default .ws-face[data-face="good"]', css: { 'border-top-left-radius': '50%', 'border-top-style': 'solid' } },
  { label: 'the three traffic lights differ', distinct: [ { selector: '#fx-traffic .ws-face[data-face="good"]', prop: 'background-color' }, { selector: '#fx-traffic .ws-face[data-face="ok"]', prop: 'background-color' }, { selector: '#fx-traffic .ws-face[data-face="bad"]', prop: 'background-color' } ] },
  { label: 'the radios are invisible but cover the face', selector: '#fx-faces-default input', css: { appearance: 'none', position: 'absolute' } }
]);
