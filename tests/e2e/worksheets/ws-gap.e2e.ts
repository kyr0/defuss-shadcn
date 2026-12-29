import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Gap is CSS-only - the shipped contract is ws-gap.css itself.
 */
await cssSmoke('ws-gap', [
  { label: 'a gap is an inline box with a rule under it', selector: '#fx-line-default .ws-gap[data-solution="beschließt"]', css: { display: 'inline-block', 'border-bottom-style': 'solid', 'border-bottom-width': '1px' } },
  { label: 'the learner sees no answer', run: async (page) => { const c = await page.$eval('#fx-line-default .ws-gap[data-solution="beschließt"]', (el) => getComputedStyle(el, '::after').content); if (c !== 'none' && c !== 'normal') throw new Error(`content ${c}`); } },
  { label: 'the example prints its answer', run: async (page) => { const c = await page.$eval('#fx-line-default .ws-gap[data-example]', (el) => getComputedStyle(el, '::after').content); if (c !== '"Abgeordnete"') throw new Error(`content ${c}`); } },
  { label: 'the key prints every answer', run: async (page) => { const c = await page.$eval('#fx-answers-shown .ws-gap[data-solution="kontrolliert"]', (el) => getComputedStyle(el, '::after').content); if (c !== '"kontrolliert"') throw new Error(`content ${c}`); } },
  { label: 'a gap is at least as wide as its answer in bold', run: async (page) => { const ok = await page.$eval('#fx-answers-shown .ws-gap[data-solution="kontrolliert"]', (el) => { const r = el.getBoundingClientRect(); const probe = document.createElement('b'); probe.textContent = 'kontrolliert'; el.parentElement!.append(probe); const w = probe.getBoundingClientRect().width; probe.remove(); return r.width >= w; }); if (!ok) throw new Error('gap narrower than its answer'); } },
  { label: 'box variant is framed', selector: '#fx-box .ws-gap', css: { 'border-top-style': 'solid', 'border-left-style': 'solid' } },
  { label: 'dotted variant', selector: '#fx-dotted .ws-gap', css: { 'border-bottom-style': 'dotted' } }
]);
