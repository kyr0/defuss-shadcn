import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Category Table is CSS-only - the shipped contract is ws-category-table.css itself.
 */
await cssSmoke('ws-category-table', [
  { label: 'tinted columns differ', distinct: [ { selector: '#fx-tinted-default col[data-tone="1"]', prop: 'background-color' }, { selector: '#fx-tinted-default col[data-tone="2"]', prop: 'background-color' } ] },
  { label: 'boxed frames every cell', selector: '#fx-boxed td', css: { 'border-left-style': 'solid', 'border-top-style': 'solid' } }
]);
