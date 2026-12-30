import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: Text Card is CSS-only - the shipped contract is ws-text-card.css itself.
 */
await cssSmoke('ws-text-card', [
  { label: 'a labelled card has two columns', selector: '#fx-card-default .ws-text-card', css: { display: 'grid', 'grid-template-columns': /\d+px \d+(\.\d+)?px/ } },
  { label: 'the chat is a two-column dl', selector: '#fx-chat dl', css: { display: 'grid' } },
  { label: 'news has a heavy rule', selector: '#fx-news .ws-text-card-body', css: { 'border-top-width': '3px' } },
  { label: 'notice has a dashed edge', selector: '#fx-notice .ws-text-card-body', css: { 'border-top-style': 'dashed' } },
  {
    label: 'the pin sits on the top edge of the notice; the head of a post reaches both sides of it',
    run: async (page) => {
      const got = await page.evaluate(() => {
        const pin = getComputedStyle(document.querySelector('#fx-notice .ws-text-card-body')!, '::before');
        const head = document.querySelector('#fx-forum .ws-text-card-meta')!;
        const a = head.getBoundingClientRect();
        const b = head.parentElement!.getBoundingClientRect();
        return { top: pin.top, translate: pin.translate, sides: [a.left - b.left, b.right - a.right] };
      });
      if (got.top !== '-0.75px' || got.translate !== '-50% -50%' || got.sides.some((d) => Math.abs(d - 1) > 0.2)) throw new Error(JSON.stringify(got));
    },
  },
]);
