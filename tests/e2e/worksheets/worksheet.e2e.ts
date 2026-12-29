import assert from 'node:assert/strict';
import { cssSmoke } from '../lib/css-smoke.ts';
import { pdfCssScale, UNSHRUNK } from '../lib/pdf-scale.ts';
import { pdfText } from '../lib/pdf-text.ts';

/**
 * Why: the worksheet is CSS-only - its contract is worksheet.css (and the ws-* parts it styles): the screen sheet, the palette per style, the key view and the layouts. The textbook example is printed too: its pages, their label and counter.
 */
await cssSmoke('worksheet', [
  { label: 'the screen sheet is A4 wide at most', selector: '#fx-textbook-a4 .worksheet', css: { 'max-width': /^793\.7/ } },
  { label: 'the sheet is an inline-size container', selector: '#fx-textbook-a4 .worksheet', css: { 'container-type': 'inline-size' } },
  { label: 'every exercise is a container', selector: '#fx-textbook-a4 .worksheet-body > section', css: { 'container-type': 'inline-size' } },
  { label: 'the styles differ in their accent (teal, ink, green)', distinct: [ { selector: '#fx-textbook-a4 .ws-task-instruction', prop: 'color' }, { selector: '#fx-classic-photocopy-style .ws-task-instruction', prop: 'color' }, { selector: '#fx-modern .worksheet-title', prop: 'color' } ] },
  { label: 'primer sets 14pt', selector: '#fx-primer-first-reader .worksheet', css: { 'font-size': /^18\.6/ } },
  { label: 'the key label is hidden on the learner sheet', selector: '#fx-textbook-a4 .worksheet-answers-label', css: { display: 'none' } },
  { label: 'and shown in the key', selector: '#fx-answers-shown .worksheet-answers-label', css: { display: 'inline-block' } },
  {
    label: 'the key label follows data-answers on an ancestor too (a workbook)',
    run: async (page) => {
      const shown = await page.$eval('#fx-textbook-a4', (fx) => {
        fx.setAttribute('data-answers', 'shown');
        const display = getComputedStyle(fx.querySelector('.worksheet-answers-label')!).display;
        fx.removeAttribute('data-answers');
        return display;
      });
      assert.equal(shown, 'inline-block');
    },
  },
  { label: 'the key prints a gap answer', run: async (page) => { const c = await page.$eval('#fx-answers-shown .ws-gap[data-solution="Fraktion"]', (el) => getComputedStyle(el, '::after').content); if (c !== '"Fraktion"') throw new Error(c); } },
  { label: 'two columns', selector: '#fx-two-columns-test .worksheet-body', css: { 'column-count': '2' } },
  { label: 'A5 is 148mm wide at most', selector: '#fx-a5 .worksheet', css: { 'max-width': /^559\.3/ } },
  { label: 'fit has no aspect ratio', selector: '#fx-fit-one-exercise .worksheet', css: { 'aspect-ratio': 'auto' } },
  {
    label: 'a sheet grows with its content: no exercise runs out of it, at paper width and on a phone',
    run: async (page) => {
      for (const width of [1280, 820, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const out = await page.$$eval('.worksheet', (sheets) =>
          sheets.flatMap((s) => {
            const box = s.getBoundingClientRect();
            return [...s.querySelectorAll('*')]
              .filter((e) => {
                const r = e.getBoundingClientRect();
                // a wide table scrolls in its own box
                return (r.bottom > box.bottom + 1 || r.right > box.right + 1) && !e.closest('.ws-category-table, .ws-grammar-body');
              })
              .map((e) => `${s.closest('.fx')!.id} ${e.tagName}.${e.getAttribute('class') ?? ''}`);
          }),
        );
        assert.deepEqual(out.slice(0, 5), [], `${width}px`);
      }
      await page.setViewportSize({ width: 1280, height: 720 });
    },
  },
  {
    label: 'data-tone colours the instructions',
    run: async (page) => {
      const colors = await page.$eval('#fx-textbook-a4 .worksheet', (s) => {
        const c = ['teal', 'blue', 'violet', 'rose', 'red', 'orange', 'green'].map((t) => {
          s.setAttribute('data-tone', t);
          return getComputedStyle(s.querySelector('.ws-task-instruction')!).color;
        });
        s.removeAttribute('data-tone');
        return c;
      });
      assert.equal(new Set(colors).size, 7, colors.join(' '));
    },
  },
  {
    label: 'on paper no part keeps a shadow (macOS Preview prints one as a grey box)',
    run: async (page) => {
      await page.emulateMedia({ media: 'print' });
      try {
        const left = await page.evaluate(() => {
          const sheet = document.querySelector('#fx-textbook-a4 .worksheet-body')!;
          const parts: [string, string[]][] = [
            ['<aside class="ws-note"VARIANT></aside>', ['', 'tip', 'rule', 'hand']],
            ['<figure class="ws-picture"VARIANT><span class="ws-picture-label"></span></figure>', ['', 'framed', 'illustration']],
            ['<article class="ws-text-card"VARIANT><div class="ws-text-card-body"></div></article>', ['', 'mail', 'forum', 'news', 'notice', 'chat']],
          ];
          const out: string[] = [];
          for (const [html, variants] of parts) {
            for (const v of variants) {
              const el = document.createRange().createContextualFragment(html.replace('VARIANT', v ? ` data-variant="${v}"` : '')).firstElementChild!;
              sheet.append(el);
              for (const e of [el, ...el.querySelectorAll('*')]) if (getComputedStyle(e).boxShadow !== 'none') out.push(`${e.className} (${v || 'default'})`);
              el.remove();
            }
          }
          return out;
        });
        assert.deepEqual(left, []);
      } finally {
        await page.emulateMedia({ media: null });
      }
    },
  },
  {
    label: 'printed, the textbook sheet flows over A4 pages that count themselves in German, the label of the root beside them',
    run: async (page) => {
      const p = await page.context().browser()!.newPage();
      try {
        await p.goto(page.url());
        await p.evaluate(() => {
          document.body.replaceChildren(document.querySelector('#fx-textbook-a4 .worksheet')!);
          document.body.style.padding = '0';
          document.documentElement.style.setProperty('--_worksheet-footer', "'DaF · B1'");
        });
        const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
        const text = pdfText(pdf);
        assert.equal(pdfCssScale(pdf), UNSHRUNK, 'printed at full scale');
        assert.ok(text.length >= 2, `${text.length} pages`);
        text.forEach((t, i) => {
          assert.ok(t.includes(`Seite ${i + 1} von ${text.length}`), `page ${i + 1} has no counter`);
          assert.ok(t.includes('DaF · B1'), `page ${i + 1} has no label`);
        });
      } finally {
        await p.close();
      }
    },
  }
]);
