import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Draw Grid is CSS-only - the shipped contract is ws-draw-grid.css itself.
 */
await cssSmoke('ws-draw-grid', [
  { label: 'a cell is 55mm high', selector: '#fx-grid-default .ws-draw-grid-cells > li', css: { 'min-height': /^207\.8/ } },
  { label: 'cards: three columns', selector: '#fx-cards-with-a-line .ws-draw-grid-cells', css: { 'grid-template-columns': /^\S+px \S+px \S+px$/ } }
]);
