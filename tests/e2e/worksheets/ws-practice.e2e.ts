import assert from 'node:assert/strict';
import { chromium, type CDPSession, type Page } from 'playwright';
import { startServer } from '../server.ts';
import { assertRenderContract } from '../lib/render-contract.ts';

/**
 * Why: Practice promises that every worksheet exercise can be solved on screen with a finger, a mouse and the keyboard,
 * and is checked against the key in the markup. This drives the shipped files over the docs examples of every exercise:
 * words typed, tapped and dragged into gaps, tiles, boxes and lines, matching by line, tap and key, ordering, choices,
 * crosses in a picture, drawings scored against their path (mouse, real touches, arrow keys), the results, the key,
 * the reset, what a reload keeps, the page API and its events, and the render contract.
 */

const URL_ = '/tests/e2e/worksheets/ws-practice.e2e-fixture.html';
const server = startServer();
const browser = await chromium.launch();
let failures = 0;
const errors: string[] = [];
async function check(label: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    console.log(`  ✓ ${label}`);
  } catch (err) {
    failures++;
    console.error(`  ✗ ${label}\n    ${err instanceof Error ? err.message : err}`);
  }
}
const open = async (options: Parameters<typeof browser.newContext>[0]): Promise<Page> => {
  const page = await (await browser.newContext(options)).newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${server.url}${URL_}`);
  await page.waitForFunction(() => document.querySelectorAll('.ws-practice .ws-practice-bar').length > 20);
  return page;
};
const answers = (page: Page, id: string) => page.$eval(`#${id}`, (e: any) => e.api.getState().config.answers as Record<string, string>);
const name = (page: Page, id: string) => page.$eval(`#${id}`, (e: any) => e.api.getState().name as string);
const score = (page: Page, id: string) => page.evaluate((i) => (globalThis as any).df$.shadcn.wsPractice.score('#' + i), id);
const press = (page: Page, id: string, label: string) => page.locator(`#${id} .ws-practice-button`, { hasText: label }).click();
const middle = async (page: Page, selector: string, nth = 0): Promise<{ x: number; y: number }> => {
  const l = page.locator(selector).nth(nth);
  await l.scrollIntoViewIfNeeded();
  const r = (await l.boundingBox())!;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};
/** points along an SVG shape of the page, in screen pixels: `share` of its length, moved by `off` drawing units */
const along = (page: Page, selector: string, share = 1, off = 0) =>
  page.$eval(
    selector,
    (p, [s, o]) => {
      const path = p as unknown as SVGGeometryElement;
      const m = path.getScreenCTM()!;
      const n = 60;
      return Array.from({ length: n + 1 }, (_, i) => {
        const at = path.getPointAtLength((path.getTotalLength() * s * i) / n);
        const q = new DOMPoint(at.x + o, at.y).matrixTransform(m);
        return { x: q.x, y: q.y };
      });
    },
    [share, off] as const,
  );
const drag = async (page: Page, points: { x: number; y: number }[]): Promise<void> => {
  await page.mouse.move(points[0].x, points[0].y);
  await page.mouse.down();
  for (const p of points.slice(1)) await page.mouse.move(p.x, p.y);
  await page.mouse.up();
};
const touch = async (cdp: CDPSession, points: { x: number; y: number }[]): Promise<void> => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [points[0]] });
  for (const p of points.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

const page = await open({ viewport: { width: 1000, height: 900 } });
try {
  await check('typed: gaps take text, Enter goes on, the word of the bank is struck', async () => {
    const id = 'wsp-sheet';
    await page.locator(`#${id} .ws-gap .ws-practice-input`).first().click();
    await page.keyboard.type('gewählt');
    await page.keyboard.press('Enter');
    await page.keyboard.type('fraktion');
    assert.deepEqual(await answers(page, id), { 'gap-1': 'gewählt', 'gap-2': 'fraktion' });
    const used = await page.$$eval(`#${id} .ws-word-bank > li[data-state="used"]`, (l) => l.map((e) => e.textContent));
    assert.deepEqual(used, ['Abgeordnete', 'Fraktion', 'gewählt']);
  });
  await check('dragged: a word goes into the gap it is dropped on; pressed again it comes back', async () => {
    const word = '#wsp-sheet .ws-word-bank > li:has-text("Gesetze")';
    const from = await middle(page, word);
    const to = await middle(page, '#wsp-sheet .ws-gap:not([data-example])', 2);
    await drag(page, [from, { x: from.x + 20, y: from.y + 10 }, to]);
    assert.equal((await answers(page, 'wsp-sheet'))['gap-3'], 'Gesetze');
    assert.equal(await page.locator('.ws-practice-ghost').count(), 0);
    await page.locator(word).click();
    assert.equal((await answers(page, 'wsp-sheet'))['gap-3'], undefined);
    await page.locator(word).click();
    assert.equal((await answers(page, 'wsp-sheet'))['gap-3'], 'Gesetze');
  });
  await check('matched: a drawn line fills the box, a typed letter draws the line, two presses connect', async () => {
    const left = (n: number) => middle(page, '#wsp-sheet .ws-matching-left > li', n);
    const right = (n: number) => middle(page, '#wsp-sheet .ws-matching-right > li', n);
    await drag(page, [await left(0), { x: 500, y: (await left(0)).y + 5 }, await right(2)]);
    assert.equal((await answers(page, 'wsp-sheet'))['box-1'], 'c');
    await page.locator('#wsp-sheet .ws-answer-box .ws-practice-input').nth(1).fill('a');
    assert.equal(await page.locator('#wsp-sheet .ws-practice-lines path').count(), 2);
    await page.locator('#wsp-sheet .ws-matching-left > li').nth(2).focus();
    await page.keyboard.press('Enter');
    await page.locator('#wsp-sheet .ws-matching-right > li').nth(1).focus();
    await page.keyboard.press('Space');
    assert.equal((await answers(page, 'wsp-sheet'))['box-3'], 'b');
    // the line ends at its items
    const ends = await page.$eval('#wsp-sheet .ws-practice-lines path', (p) => {
      const g = p as SVGPathElement;
      const m = g.getScreenCTM()!;
      return [0, g.getTotalLength()].map((l) => g.getPointAtLength(l).matrixTransform(m).y);
    });
    assert.ok(Math.abs(ends[0] - (await left(0)).y) < 2 && Math.abs(ends[1] - (await right(2)).y) < 2, ends.join(' '));
  });
  await check('tiles build the sentence, capital first, full stop last', async () => {
    for (const t of ['der Bundestag', 'wählt', 'die Kanzlerin']) await page.locator('#wsp-sheet .ws-tiles > li', { hasText: t }).click();
    assert.equal((await answers(page, 'wsp-sheet'))['line-1'], 'Der Bundestag wählt die Kanzlerin.');
  });
  await check('Prüfen marks every answer and counts; almost right earns no point; an edit takes its mark away', async () => {
    await press(page, 'wsp-sheet', 'Prüfen');
    assert.equal(await name(page, 'wsp-sheet'), 'checked');
    assert.equal(await page.locator('#wsp-sheet .ws-practice-score').textContent(), '6 von 7 richtig');
    const close = page.locator('#wsp-sheet .ws-gap').nth(2);
    assert.equal(await close.getAttribute('data-result'), 'close');
    assert.equal(await close.locator('.ws-practice-mark').getAttribute('aria-label'), 'fast richtig');
    assert.equal(await close.locator('input').getAttribute('aria-invalid'), 'true');
    await close.locator('input').fill('Fraktion');
    assert.equal(await close.getAttribute('data-result'), null);
    await press(page, 'wsp-sheet', 'Prüfen');
    assert.equal(await page.locator('#wsp-sheet .ws-practice-score').textContent(), 'Alles richtig! 7 von 7 richtig');
  });
  await check('the key shows and hides again with the answers and their marks kept', async () => {
    const before = await answers(page, 'wsp-sheet');
    await press(page, 'wsp-sheet', 'Lösung zeigen');
    assert.equal(await page.$eval('#wsp-sheet', (e) => e.getAttribute('data-answers')), 'shown');
    assert.equal(await page.$eval('#wsp-sheet .ws-gap:not([data-example])', (e) => getComputedStyle(e, '::after').content), '"gewählt"');
    assert.equal(await page.$eval('#wsp-sheet .ws-gap input', (e) => getComputedStyle(e).visibility), 'hidden');
    await press(page, 'wsp-sheet', 'Lösung ausblenden');
    assert.equal(await name(page, 'wsp-sheet'), 'checked');
    assert.deepEqual(await answers(page, 'wsp-sheet'), before);
  });
  await check('a reload keeps the answers; start over asks once and clears', async () => {
    await page.reload();
    await page.waitForFunction(() => (document.querySelector('#wsp-sheet') as any)?.api);
    assert.equal(Object.keys(await answers(page, 'wsp-sheet')).length, 7);
    await press(page, 'wsp-sheet', 'Neu beginnen');
    assert.equal(Object.keys(await answers(page, 'wsp-sheet')).length, 7);
    await press(page, 'wsp-sheet', 'Alles löschen?');
    assert.deepEqual(await answers(page, 'wsp-sheet'), {});
    assert.equal(await name(page, 'wsp-sheet'), 'default');
  });

  const EGG = '#ws-practice-draw-over-the-path .ws-draw-grid-cells > li:nth-child(1) .ws-trace';
  await check('a drawing over the path is right, half of it is not, a line across is wrong', async () => {
    const id = 'ws-practice-draw-over-the-path';
    await page.locator(EGG).scrollIntoViewIfNeeded();
    const path = `${EGG} path:not([data-ce-chrome])`;
    await drag(page, await along(page, path, 1, 1));
    await press(page, id, 'Prüfen');
    assert.equal(await page.locator(EGG).getAttribute('data-result'), 'right');
    const shown = await page.locator(`${EGG} .ws-practice-mark`).textContent();
    assert.ok(parseInt(shown!) >= 95, shown!);
    await page.locator(`${EGG} .ws-practice-tool`).first().click();
    assert.equal((await answers(page, id))['trace-1'], undefined);
    // a quarter of it left out still passes, a half does not
    await drag(page, await along(page, path, 0.75));
    await press(page, id, 'Prüfen');
    assert.equal(await page.locator(EGG).getAttribute('data-result'), 'right');
    await page.locator(`${EGG} .ws-practice-tool`).first().click();
    await drag(page, await along(page, path, 0.5));
    await press(page, id, 'Prüfen');
    assert.equal(await page.locator(EGG).getAttribute('data-result'), 'wrong');
    assert.notEqual(await page.locator(`${EGG} .ws-practice-missed`).getAttribute('d'), '');
    await page.locator(`${EGG} .ws-practice-tool`).nth(1).click();
    const box = (await page.locator(`${EGG} svg`).first().boundingBox())!;
    await drag(page, [{ x: box.x + 5, y: box.y + 5 }, { x: box.x + box.width - 60, y: box.y + box.height - 60 }]);
    await press(page, id, 'Prüfen');
    assert.equal(await page.locator(EGG).getAttribute('data-result'), 'wrong');
    assert.notEqual(await page.locator(`${EGG} .ws-practice-stray`).getAttribute('d'), '');
  });
  await check('a sheet scaled with zoom (the open book) is drawn on where the pointer is', async () => {
    const id = 'ws-practice-draw-over-the-path';
    await page.locator(`${EGG} .ws-practice-tool`).nth(1).click();
    await page.$eval(`#${id}`, (e) => ((e as HTMLElement).style.zoom = '0.6'));
    await page.locator(EGG).scrollIntoViewIfNeeded();
    await drag(page, await along(page, `${EGG} path:not([data-ce-chrome])`));
    assert.equal((await score(page, id)).results['trace-1'], 'right');
    await page.$eval(`#${id}`, (e) => ((e as HTMLElement).style.zoom = ''));
  });
  await check('the arrow keys draw: Space puts the pen down and lifts it, Backspace undoes', async () => {
    const id = 'ws-practice-draw-over-the-path';
    await page.locator(`#${id} .ws-draw-grid-cells > li:nth-child(4) svg`).first().focus();
    await page.keyboard.press('Space');
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    const drawn = (await answers(page, id))['draw-1'];
    assert.match(drawn, /^M50 [\d.]+L52 [\d.]+L54 [\d.]+L56 [\d.]+$/);
    await page.keyboard.press('Backspace');
    assert.equal((await answers(page, id))['draw-1'], undefined);
  });
  await check('traceScore: the same path 100, a far one 0, direction and stroke order do not count', async () => {
    const got = await page.evaluate(() => {
      const t = (globalThis as any).df$.shadcn.wsPractice.traceScore;
      return [
        t('M10 10L90 10', 'M10 10L90 10').percent,
        t('M10 10L90 10', 'M90 10L10 10').percent,
        t('M10 10L90 10M10 50L90 50', 'M10 50L90 50M10 10L90 10').percent,
        t('M10 10L90 10', 'M10 60L90 60').percent,
        t('M10 10L90 10', '').percent,
        // twice as strict
        t('M10 10L90 10', 'M10 14L90 14').percent > t('M10 10L90 10', 'M10 14L90 14', { tolerance: 3 }).percent,
      ];
    });
    assert.deepEqual(got, [100, 100, 100, 0, 0, true]);
  });

  await check('data-check=live checks on leaving the field; data-accept is right too', async () => {
    const id = 'ws-practice-checked-at-once';
    const gap = page.locator(`#${id} .ws-gap`);
    await gap.nth(0).locator('input').fill('waehlt');
    assert.equal(await gap.nth(0).getAttribute('data-result'), null);
    await gap.nth(1).locator('input').fill('der Hauptstadt');
    assert.equal(await gap.nth(0).getAttribute('data-result'), 'close');
    await gap.nth(1).locator('input').blur();
    assert.equal(await gap.nth(1).getAttribute('data-result'), 'right');
  });
  await check('without a bar the page checks, listens and resets', async () => {
    assert.equal(await page.locator('#wsp-own .ws-practice-bar').count(), 0);
    await page.locator('#wsp-own input').nth(0).fill('100');
    await page.locator('#wsp-check').click();
    assert.equal(await page.locator('#wsp-out').textContent(), '1 of 2 right - {"gap-1":"100"}');
    await page.locator('#wsp-reset').click();
    assert.deepEqual(await answers(page, 'wsp-own'), {});
  });
  await check('ordering: pressing the items in order fills the boxes', async () => {
    const id = 'ws-ordering-boxes-default';
    const keys = await page.$$eval(`#${id} .ws-answer-box:not([data-example])`, (b) => b.map((e) => e.getAttribute('data-key')!));
    for (const k of keys) await page.locator(`#${id} .ws-ordering-items > li`).filter({ has: page.locator('.ws-ordering-label', { hasText: new RegExp(`^${k}$`) }) }).click();
    assert.equal((await score(page, id)).right, keys.length);
    const num = 'ws-ordering-numbered';
    await page.locator(`#${num} .ws-ordering-items > li .ws-ordering-label`).first().click();
    assert.equal((await answers(page, num))['box-1'], '2', 'the example holds 1');
  });
  await check('a box moves on to the next when it is full', async () => {
    const boxes = page.locator('#ws-reading-stacked-default .ws-answer-box .ws-practice-input');
    await boxes.nth(0).click();
    await page.keyboard.type('ab');
    assert.deepEqual(await answers(page, 'ws-reading-stacked-default'), { 'box-1': 'a', 'box-2': 'b' });
  });
  await check('choices are native: one answer, several, the example locked', async () => {
    const id = 'ws-choice-list-columns';
    const correct = page.locator(`#${id} .ws-choice[data-correct]`);
    for (let i = 0; i < (await correct.count()); i++) await correct.nth(i).click();
    const all = await score(page, id);
    assert.equal(all.right, all.total);
    assert.equal((await answers(page, id))['choice-1'], '0,1');
    assert.ok(await page.$eval('#ws-choice-list-row .ws-choice[data-example] input', (i: any) => i.disabled));
  });
  await check('a picture takes crosses, by click and by key, and counts each thing once', async () => {
    const id = 'ws-picture-search-stacked-default';
    const marks = await page.$$eval(`#${id} .ws-picture-mark:not([data-example])`, (m) =>
      m.map((e) => ({ x: parseFloat((e as HTMLElement).style.getPropertyValue('--ws-picture-x')), y: parseFloat((e as HTMLElement).style.getPropertyValue('--ws-picture-y')) })),
    );
    const area = page.locator(`#${id} .ws-practice-picture`);
    await area.scrollIntoViewIfNeeded();
    const box = (await area.boundingBox())!;
    const at = (p: { x: number; y: number }) => area.click({ position: { x: (p.x / 100) * box.width, y: (p.y / 100) * box.height } });
    for (const m of marks) await at(m);
    assert.deepEqual([(await score(page, id)).right, (await score(page, id)).total], [marks.length, marks.length]);
    await at(marks[0]);
    assert.equal((await score(page, id)).right, marks.length - 1, 'a second press takes the cross back');
    await area.focus();
    await page.keyboard.press('Enter');
    assert.equal((await score(page, id)).right, marks.length - 2, 'a cross on nothing costs a point');
  });
  await check('a first reader matches pictures and words without boxes', async () => {
    const id = 'ws-matching-cards-first-reader';
    const items = page.locator(`#${id} .ws-matching-left > li[role="button"]`);
    for (let i = 0; i < (await items.count()); i++) {
      const key = (await items.nth(i).getAttribute('data-key'))!;
      await items.nth(i).click();
      await page.locator(`#${id} .ws-matching-right > li`, { hasText: new RegExp(`^\\s*${key}\\s*$`) }).click();
    }
    const all = await score(page, id);
    assert.equal(all.right, all.total, JSON.stringify(all));
    assert.match((await items.first().getAttribute('aria-description'))!, /^verbunden mit /);
  });
  await check('writing: the text grows the lines and counts its words; faces are kept but not graded', async () => {
    const area = page.locator('#ws-writing-message textarea');
    const height = (await area.boundingBox())!.height;
    await area.fill(`${'Ich wohne in Leipzig. '.repeat(60)}`);
    assert.ok((await area.boundingBox())!.height > height);
    assert.equal(await page.locator('#ws-writing-message .ws-practice-count').textContent(), '240 Wörter');
    await page.locator('#ws-self-check-list-default .ws-face-scale label').first().click();
    assert.equal((await answers(page, 'ws-self-check-list-default'))['face-1'], '0');
    assert.equal(await page.locator('#ws-self-check-list-default .ws-practice-button', { hasText: 'Prüfen' }).count(), 0);
  });
  await check('typed answers are in the hand of the examples, and a long text starts on its first line', async () => {
    const got = await page.evaluate(() => {
      const hand = getComputedStyle(document.querySelector('.ws-gap[data-example]')!, '::after').fontFamily;
      const other = [...document.querySelectorAll('.ws-practice-input')].filter((i) => getComputedStyle(i).fontFamily !== hand);
      return { hand, other: other.length };
    });
    assert.match(got.hand, /cursive/);
    assert.equal(got.other, 0);
    const text = page.locator('#workbook-open-book textarea').last();
    await text.fill('');
    await text.scrollIntoViewIfNeeded();
    const empty = await text.screenshot({ caret: 'hide' });
    await text.fill('Meine Wohnung');
    const typed = await text.screenshot({ caret: 'hide' });
    // the first and last pixel row that the text changed, as a share of the field's height
    const rows = await page.evaluate(
      async (shots) => {
        const [a, b] = await Promise.all(
          shots.map(async (s) => {
            const img = new Image();
            img.src = `data:image/png;base64,${s}`;
            await img.decode();
            const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
            c.drawImage(img, 0, 0);
            return c.getImageData(0, 0, img.width, img.height);
          }),
        );
        const changed = Array.from({ length: a.height }, (_, y) => y).filter((y) => {
          for (let i = y * a.width * 4; i < (y + 1) * a.width * 4; i++) if (Math.abs(a.data[i] - b.data[i]) > 40) return true;
          return false;
        });
        return { first: changed[0] / a.height, last: changed.at(-1)! / a.height };
      },
      [empty.toString('base64'), typed.toString('base64')],
    );
    assert.ok(rows.first >= 0 && rows.last < 1 / 6 + 0.02, JSON.stringify(rows));
    await text.fill('');
  });
  await check('every exercise with a key can be solved in full', async () => {
    const left = await page.evaluate(() => {
      const df = (globalThis as any).df$;
      const out: string[] = [];
      for (const el of document.querySelectorAll<any>('.ws-practice')) {
        const solved: Record<string, string> = {};
        for (const f of el._wsPractice.fields) {
          if (!f.expected.length) continue;
          if (f.kind === 'choice') solved[f.id] = f.expected.join(',');
          else if (f.kind === 'picture') solved[f.id] = f.expected.join(' ');
          else if (f.kind === 'trace') {
            const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            // stroke by stroke: a pen lifts between two subpaths
            solved[f.id] = f.expected[0].split(/(?=M)/).map((d: string) => {
              p.setAttribute('d', d);
              const n = 80;
              return 'M' + Array.from({ length: n + 1 }, (_, i) => p.getPointAtLength((p.getTotalLength() * i) / n)).map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L');
            }).join('');
          } else solved[f.id] = f.expected[0];
        }
        el.api.setState('checked', { answers: solved });
        const s = df.shadcn.wsPractice.score(el);
        if (s.right !== s.total) out.push(`${el.id} ${s.right}/${s.total} ${JSON.stringify(s.results)}`);
      }
      return out;
    });
    assert.deepEqual(left, []);
  });
  await check('markup added later: a punctuation key, a second shape that starts with a relative m', async () => {
    await page.evaluate(() => {
      (globalThis as any).df$('body').append(
        '<div class="ws-practice" id="wsp-late" data-persist="none"><span class="ws-answer-box" data-key="?"></span><span class="ws-gap" data-solution="-"></span>' +
          '<div class="ws-trace"><svg viewBox="0 0 100 100" role="img" aria-label="x"><path d="M10 10L90 10"/><path d="m10 50 80 0"/></svg></div></div>',
      );
    });
    await page.waitForFunction(() => (document.querySelector('#wsp-late') as any)?.api);
    const graded = (config: Record<string, string>) =>
      page.evaluate((a) => {
        const el = document.querySelector('#wsp-late') as any;
        el.api.setState('checked', { answers: a });
        return (globalThis as any).df$.shadcn.wsPractice.score(el).results;
      }, config);
    assert.deepEqual(await graded({}), { 'box-1': 'missing', 'gap-1': 'missing', 'trace-1': 'missing' });
    assert.deepEqual(await graded({ 'box-1': '!', 'gap-1': '.', 'trace-1': 'M10 10L90 10' }), { 'box-1': 'wrong', 'gap-1': 'wrong', 'trace-1': 'wrong' });
    assert.deepEqual(await graded({ 'box-1': '?', 'gap-1': '-', 'trace-1': 'M10 10L90 10M10 50L90 50' }), { 'box-1': 'right', 'gap-1': 'right', 'trace-1': 'right' });
    await page.evaluate(() => document.querySelector('#wsp-late')!.remove());
  });
  await check('start over also drops a picked item', async () => {
    const id = 'ws-matching-cards-first-reader';
    await page.locator(`#${id} .ws-matching-right > li`).first().click();
    assert.equal(await page.locator(`#${id} [data-selected]`).count(), 1);
    await page.evaluate((i) => (globalThis as any).df$.shadcn.wsPractice.reset('#' + i), id);
    assert.equal(await page.locator(`#${id} [data-selected]`).count(), 0);
  });
  await check('on paper: no bar and no tools, the answers print', async () => {
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.$eval('#wsp-sheet .ws-practice-bar', (e) => getComputedStyle(e).display), 'none');
    assert.equal(await page.$eval('#wsp-sheet .ws-gap input', (e) => getComputedStyle(e).visibility), 'visible');
    await page.emulateMedia({ media: null });
  });

  const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const cdp = await phone.context().newCDPSession(phone);
  await check('phone: a finger taps words, draws a matching line and a picture; the page stays still under the drawing', async () => {
    await phone.locator('#wsp-sheet .ws-word-bank > li', { hasText: 'gewählt' }).tap();
    assert.equal((await answers(phone, 'wsp-sheet'))['gap-1'], 'gewählt');
    const from = await middle(phone, '#wsp-sheet .ws-matching-left > li', 1);
    const to = await middle(phone, '#wsp-sheet .ws-matching-right > li', 0);
    const start = await middle(phone, '#wsp-sheet .ws-matching-left > li', 1);
    await touch(cdp, [start, { x: start.x + 15, y: start.y }, { x: start.x + 60, y: from.y }, to]);
    assert.equal((await answers(phone, 'wsp-sheet'))['box-2'], 'a');
    await phone.locator(EGG).evaluate((e) => e.scrollIntoView({ block: 'center' }));
    const y = await phone.evaluate(() => scrollY);
    await touch(cdp, await along(phone, `${EGG} path:not([data-ce-chrome])`));
    assert.equal(await phone.evaluate(() => scrollY), y);
    assert.equal((await score(phone, 'ws-practice-draw-over-the-path')).results['trace-1'], 'right');
  });
  await check('phone: targets of 40px, fields a phone does not zoom into, nothing wider than the screen', async () => {
    const got = await phone.evaluate(() => ({
      wide: document.documentElement.scrollWidth - 390,
      box: document.querySelector('#wsp-sheet .ws-answer-box')!.getBoundingClientRect().height,
      type: Math.min(...[...document.querySelectorAll('.ws-practice-input')].map((i) => parseFloat(getComputedStyle(i).fontSize))),
      cell: document.querySelector('#ws-draw-grid-cards-with-a-line .ws-trace svg')!.getBoundingClientRect().width,
    }));
    assert.ok(got.wide <= 0 && got.box >= 40 && got.type >= 16 && got.cell >= 180, JSON.stringify(got));
  });
  await phone.context().close();

  await check('render() reproduces every state', async () => {
    await page.evaluate(() => sessionStorage.clear());
    const fresh = await open({ viewport: { width: 1000, height: 900 } });
    await assertRenderContract(fresh, '.ws-practice', ['default', 'checked', 'solution'], {
      runtimeAttrs: ['role', 'tabindex', 'aria-description', 'aria-label', 'aria-hidden', 'data-selected'],
      runtimeOwned: '[data-ce-chrome]',
    });
    await fresh.context().close();
  });
  await check('no errors on the page', async () => assert.deepEqual(errors, []));
} finally {
  await browser.close();
  server.stop();
}
console.log(failures ? `ws-practice: ${failures} failed` : 'ws-practice: all passed');
process.exit(failures ? 1 : 0);
