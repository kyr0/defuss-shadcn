import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Tiles is CSS-only - the shipped contract is ws-tiles.css itself.
 */
await cssSmoke('ws-tiles', [
  { label: 'tiles wrap in a row', selector: '#fx-tile-default .ws-tiles', css: { display: 'flex', 'flex-wrap': 'wrap' } },
  { label: 'outline tiles are dashed', selector: '#fx-outline .ws-tiles > li', css: { 'border-top-style': 'dashed' } },
  { label: 'slash tiles have no frame', selector: '#fx-slash .ws-tiles > li', css: { 'border-top-width': '0px' } }
]);
