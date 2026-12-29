import assert from 'node:assert/strict';
import { firefox, webkit, type Page } from 'playwright';
import { cssSmoke } from '../lib/css-smoke.ts';
import { pdfCssScale, UNSHRUNK } from '../lib/pdf-scale.ts';
import { pdfRuns, pdfText, runAt, type PageRun } from '../lib/pdf-text.ts';

/**
 * Why: a workbook promises what a book promises - the pages number themselves, two facing pages keep their
 * proportions, and in print one page is one sheet of paper with its art up to the edge. The fixture is the docs
 * page's examples; these checks measure the screen and read the printed PDF's text.
 */
const MM = 96 / 25.4;
const sheets = (page: Page, book: string) =>
  page.$$eval(`${book} .workbook .worksheet`, (s) =>
    s.map((e) => {
      const r = e.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, width: r.width, ratio: r.height / r.width };
    }),
  );

/** print one book of the fixture alone, as a reader's Save as PDF does */
async function print(page: Page, book: string, change?: (book: string) => void): Promise<{ pdf: Buffer; text: string[]; runs: PageRun[][] }> {
  const p = await page.context().browser()!.newPage();
  try {
    await p.goto(page.url());
    if (change) await p.evaluate(change, book);
    await p.evaluate((b) => {
      document.body.replaceChildren(document.querySelector(`${b} .workbook`)!);
      document.body.style.padding = '0';
    }, book);
    const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
    return { pdf, text: pdfText(pdf), runs: pdfRuns(pdf) };
  } finally {
    await p.close();
  }
}
/** the digits printed in the foot of a sheet (its last 25mm), glyph runs joined */
const footNumber = (runs: PageRun[]): string => runs.filter((r) => r.y > 272).map((r) => r.text).join('').replace(/[^0-9]+/g, ' ');
const boxes = (pdf: Buffer) => [...pdf.toString('latin1').matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((m) => [Math.round(Number(m[1])), Math.round(Number(m[2]))]);

await cssSmoke('workbook', [
  {
    label: 'a narrow book shows one page below the other, at paper proportions',
    run: async (page) => {
      await page.setViewportSize({ width: 900, height: 900 });
      const [a, b] = await sheets(page, '#fx-open-book');
      assert.ok(b.top > a.top && Math.abs(a.left - b.left) < 1, JSON.stringify([a, b]));
      assert.ok(Math.abs(a.width / MM - 210) < 0.5, `${(a.width / MM).toFixed(1)}mm wide`);
      for (const s of [a, b]) assert.ok(Math.abs(s.ratio - 297 / 210) < 0.01, `a page of ratio ${s.ratio.toFixed(3)}: its content does not fit the paper`);
    },
  },
  {
    label: 'a wide one opens: two facing pages side by side, scaled like a picture',
    run: async (page) => {
      await page.setViewportSize({ width: 1300, height: 900 });
      const [a, b] = await sheets(page, '#fx-open-book');
      assert.ok(Math.abs(a.top - b.top) < 1 && Math.abs(a.right - b.left) < 2, JSON.stringify([a, b]));
      for (const s of [a, b]) assert.ok(Math.abs(s.ratio - 297 / 210) < 0.01, `ratio ${s.ratio.toFixed(3)}`);
      const zoom = await page.$eval('#fx-open-book .worksheet', (s) => Number(getComputedStyle(s).zoom));
      assert.ok(Math.abs(zoom - a.width / (210 * MM)) < 0.01, `zoom ${zoom}`);
    },
  },
  {
    label: 'a first page on the right leaves the left side empty',
    run: async (page) => {
      const at = await page.$eval('#fx-open-book .workbook', (book) => {
        const first = book.firstElementChild!;
        first.remove();
        const r = book.querySelector('.worksheet')!.getBoundingClientRect();
        const b = book.getBoundingClientRect();
        book.prepend(first);
        return (r.left - b.left) / b.width;
      });
      assert.ok(Math.abs(at - 0.5) < 0.01, `it starts at ${(at * 100).toFixed(1)} %`);
    },
  },
  { label: 'the default layout never opens', run: async (page) => { const [a, b] = await sheets(page, '#fx-science-practice-english'); assert.ok(b.top > a.top); } },
  {
    label: 'the pages number themselves from --workbook-start',
    run: async (page) => {
      // what a screen reader gets: the number is generated content, so read Chromium's own accessibility tree
      const client = await page.context().newCDPSession(page);
      const { nodes } = (await client.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; name?: { value: string } }[] };
      const texts = nodes.filter((n) => n.role?.value === 'StaticText').map((n) => n.name?.value.trim());
      for (const n of ['42', '43', '18', '19', '31']) assert.ok(texts.includes(n), `page ${n} is not read`);
    },
  },
  {
    label: 'Firefox and WebKit number the pages too, inside the size container a sheet is',
    run: async (page) => {
      for (const engine of [firefox, webkit]) {
        const b = await engine.launch();
        try {
          const p = await b.newPage();
          await p.goto(page.url());
          const numbers = await p.$$eval('#fx-open-book .ws-page-number, #fx-science-practice-english .ws-page-number', (n) => n.map((e) => getComputedStyle(e).counterReset));
          assert.deepEqual(numbers, ['ws-page 42', 'ws-page 43', 'ws-page 18', 'ws-page 19'], engine.name());
        } finally {
          await b.close();
        }
      }
    },
  },
  {
    label: 'the thumb index sits at the outer edge of both pages',
    run: async (page) => {
      const gaps = await page.$$eval('#fx-open-book .worksheet', (s) => s.map((e) => { const a = e.getBoundingClientRect(); const t = e.querySelector('.ws-thumb')!.getBoundingClientRect(); return [t.left - a.left, a.right - t.right]; }));
      assert.ok(gaps[0][0] < 2 && gaps[1][1] < 2, JSON.stringify(gaps));
    },
  },
  {
    label: 'printed: one sheet of A4 per page, unscaled, each with its own number and its art up to the edge',
    run: async (page) => {
      for (const [book, numbers, foot] of [['#fx-open-book', ['42', '43'], 'Lektion 4 · Meine neue Wohnung'], ['#fx-science-practice-english', ['18', '19'], 'Water']] as const) {
        const { pdf, text, runs } = await print(page, book);
        assert.equal(text.length, 2, `${book}: ${text.length} sheets for 2 pages`);
        assert.deepEqual(boxes(pdf).slice(0, 2), [[595, 842], [595, 842]], 'A4');
        assert.equal(pdfCssScale(pdf), UNSHRUNK, 'printed at full scale');
        numbers.forEach((n, i) => assert.ok(footNumber(runs[i]).includes(n), `sheet ${i + 1} is numbered ${footNumber(runs[i])}, want ${n}`));
        runs.forEach((r, i) => {
          const f = runAt(r.filter((x) => x.y > 272), foot);
          assert.ok(f && f.y > 280 && f.y < 297, `${book} sheet ${i + 1}: no foot at the bottom edge (${f?.y.toFixed(1)}mm)`);
        });
      }
    },
  },
  {
    label: 'printed: a page with too much content runs onto further sheets and loses no line',
    run: async (page) => {
      const { text } = await print(page, '#fx-open-book', (b) => {
        const body = document.querySelector(`${b} .worksheet-body`)!;
        for (let i = 1; i <= 60; i++) {
          const p = document.createElement('p');
          p.textContent = `Zeile ${i} Ende`;
          body.append(p);
        }
      });
      assert.ok(text.length > 2, `${text.length} sheets`);
      const all = text.join('').replace(/\s/g, '');
      const lost = Array.from({ length: 60 }, (_, i) => i + 1).filter((i) => !all.includes(`Zeile${i}Ende`));
      assert.deepEqual(lost, [], 'lines missing on paper');
    },
  },
  {
    label: 'printed: an A5 page is one sheet of A5, the maths pad one of A4',
    run: async (page) => {
      const a5 = await print(page, '#fx-first-reader-a5');
      assert.deepEqual(boxes(a5.pdf).slice(0, 2), [[420, 595]]);
      const a4 = await print(page, '#fx-maths-pad');
      assert.equal(a4.text.length, 1);
      assert.ok(footNumber(a4.runs[0]).includes('31'), footNumber(a4.runs[0]));
    },
  },
]);
