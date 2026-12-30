// -- Practice --------------------------------------------------
// Solve a worksheet on screen: class="ws-practice" on a workbook, a sheet, one exercise or a paragraph with gaps makes
// every worksheet part inside it work with a finger, a mouse and the keyboard - gaps, boxes and lines take text (typed,
// or placed from the word bank and the tiles), lists are matched by lines, things are crossed in a picture, cells are
// drawn in and dotted paths traced. A bar checks the answers against the answer key the markup already carries
// (data-solution, data-key, data-correct, the marks of a picture, the paths of a Trace), shows the key and starts over.
//
// Why one component for all parts and not a script per exercise: the parts stay the CSS-only markup that prints. The
// runtime reads the same key the printed answer sheet shows, so a sheet has one source for paper and screen, and one
// place grades, stores and announces the answers of a whole sheet.
// VERIFIED: (ws-practice.e2e) every exercise of the family is solved by mouse, touch and keyboard, checked and reset.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js -
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import {
  defussGlobals,
  defussQuery,
  componentState,
  bindComponent,
  persisted,
  textLocale,
  viewPersistence,
} from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const wsPracticeStates = ['default', 'checked', 'solution'];

/** The config every state takes. */
export interface WsPracticeConfig {
  /** the learner's answers by field id (gap-1, box-2, choice-1, match-3, picture-1, trace-1, draw-1 ...); a field left out is empty */
  answers?: Record<string, string>;
  /** the ids of the fields whose result shows; left out: none in default, every one in checked (the solution shows none) */
  marks?: string[];
}

/** setState() configs per state. */
export interface WsPracticeStateConfigs {
  /** Solving: the fields take answers; no result shows (with data-check="live" the finished ones do). */
  default: WsPracticeConfig;
  /** Checked: every answer is marked right, almost right, wrong or missing, and the bar counts. An edit takes that field's mark away. */
  checked: WsPracticeConfig;
  /** Solution: the answer key shows (data-answers="shown"); the answers are kept for the way back. */
  solution: WsPracticeConfig;
}

/** How an answer compares with the key: close differs only in capitals, punctuation or ae / ss for ä / ß - or a drawing just misses. */
export type WsPracticeResult = 'right' | 'close' | 'wrong' | 'missing';

/** What ws-practice-change carries. */
export interface WsPracticeChangeDetail {
  /** the field's id */
  id: string;
  /** its answer now ('' when emptied) */
  value: string;
}

/** The result of a check. */
export interface WsPracticeScore {
  /** points reached: one per gap, box, line, item, thing in a picture and traced drawing */
  right: number;
  /** points to reach */
  total: number;
  /** the result of every graded field, by its id */
  results: Record<string, WsPracticeResult>;
}

/** How close a drawing is to the path it should follow. */
export interface WsPracticeTraceScore {
  /** the smaller of coverage and accuracy, 0 to 100 */
  percent: number;
  /** the share of the expected path the drawing covers, 0 to 1 */
  coverage: number;
  /** the share of the drawing that stays on the expected path, 0 to 1 */
  accuracy: number;
  /** the mean distance of the drawing from the path, in units of the drawing */
  deviation: number;
  /** the parts of the expected path left out, as SVG path data */
  missed: string;
  /** the parts of the drawing off the path, as SVG path data */
  stray: string;
}

/** Options of a trace score. */
export interface WsPracticeTraceOptions {
  /** the size of the drawing (the shorter side of its viewBox; default 100) */
  size?: number;
  /** how far from the path still counts as on it, in percent of the size (default 6) */
  tolerance?: number;
}

type Kind = 'gap' | 'box' | 'line' | 'text' | 'note' | 'choice' | 'face' | 'match' | 'picture' | 'trace' | 'draw';

/** One thing to answer: found in the markup alone, so a detached copy (render) finds the same fields. */
type Field = {
  id: string;
  kind: Kind;
  /** the element that carries the answer (and its data-result) */
  host: HTMLElement;
  /** the right answers; empty: not graded */
  expected: string[];
  /** a choice: its labels */
  options: HTMLElement[];
};
type Grade = { result: WsPracticeResult; got: number; of: number; trace?: WsPracticeTraceScore };
type Control = { get(): string; set(value: string): void; focus?(): void; paint?(grade: Grade | null): void };
type Runtime = {
  fields: Field[];
  controls: Map<string, Control>;
  /** bank words the author struck through (the example's) */
  struck: Set<Element>;
  /** the key view the author set on the root itself */
  answersAttr: string | null;
  bar: { score: HTMLElement; solve?: HTMLElement; reset: HTMLElement } | null;
  /** the text field used last: a word of the bank goes there */
  target: Field | null;
  /** a list item waiting for its partner */
  pick: HTMLElement | null;
  repaint: Set<() => void>;
  /** the fields whose result shows, when they are not all or none */
  marks: string[] | undefined;
  /** the state to go back to from the solution */
  back: string;
};

const $$ = <T extends Element = HTMLElement>(root: Element, selector: string): T[] =>
  dfDollar(root).find(selector).toArray() as unknown as T[];
const $1 = <T extends Element = HTMLElement>(root: Element, selector: string): T | undefined =>
  $$<T>(root, selector)[0];
const make = <T extends Element = HTMLElement>(markup: string): T => dfDollar(markup).get(0) as unknown as T;
const runtimeOf = (el: Element): Runtime | undefined => (el as HTMLElement)._wsPractice as Runtime | undefined;
const textOf = (el: Element | undefined): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const round = (n: number): number => Math.round(n * 10) / 10;

// -- words -------------------------------------------------------------------------------------------------------------

const WORDS = {
  de: {
    bar: 'Übung',
    check: 'Prüfen',
    solve: 'Lösung zeigen',
    hide: 'Lösung ausblenden',
    reset: 'Neu beginnen',
    sure: 'Alles löschen?',
    score: '{a} von {b} richtig',
    done: 'Alles richtig!',
    solved: '{a} von {b} gelöst',
    right: 'richtig',
    close: 'fast richtig',
    wrong: 'falsch',
    missing: 'fehlt',
    gap: 'Lücke',
    box: 'Kästchen',
    line: 'Zeile',
    text: 'Dein Text',
    word: '1 Wort',
    words: '{a} Wörter',
    list: 'Zum Auswählen',
    linked: 'verbunden mit {a}',
    undo: 'Letzten Strich löschen',
    clear: 'Zeichnung löschen',
    draw: 'Zeichenfläche. Pfeiltasten bewegen den Stift, die Leertaste setzt ihn auf und hebt ihn ab.',
    cross: 'Bild zum Ankreuzen. Pfeiltasten bewegen die Markierung, die Eingabetaste setzt ein Kreuz.',
  },
  en: {
    bar: 'Exercise',
    check: 'Check',
    solve: 'Show solution',
    hide: 'Hide solution',
    reset: 'Start over',
    sure: 'Delete everything?',
    score: '{a} of {b} right',
    done: 'All right!',
    solved: '{a} of {b} solved',
    right: 'right',
    close: 'almost right',
    wrong: 'wrong',
    missing: 'missing',
    gap: 'Gap',
    box: 'Box',
    line: 'Line',
    text: 'Your text',
    word: '1 word',
    words: '{a} words',
    list: 'To choose from',
    linked: 'connected to {a}',
    undo: 'Remove the last stroke',
    clear: 'Remove the drawing',
    draw: 'Drawing area. Arrow keys move the pen, Space puts it down and lifts it.',
    cross: 'Picture to mark. Arrow keys move the pointer, Enter sets a cross.',
  },
};
type Words = typeof WORDS.en;
const wordsOf = (el: Element): Words => (textLocale(el).startsWith('de') ? WORDS.de : WORDS.en);
const fill = (s: string, a: string | number, b: string | number = ''): string =>
  s.replace('{a}', () => String(a)).replace('{b}', () => String(b));

// -- comparing text ----------------------------------------------------------------------------------------------------

const plain = (s: string): string =>
  s
    .normalize('NFC')
    .replace(/[\u2018\u2019\u201a]/g, "'")
    .replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
const UMLAUT: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };
const loose = (s: string): string =>
  plain(s)
    .toLowerCase()
    .replace(/[äöüß]/g, (c) => UMLAUT[c])
    .replace(/[.,!?;:'"-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** the same but for case, umlauts and punctuation - an answer that is punctuation only has to be that mark */
const alike = (a: string, b: string): boolean => (loose(a) || plain(a)) === (loose(b) || plain(b));

/** An answer against the right ones: right (spaces and quote marks aside), close, wrong or missing. */
function compareText(expected: readonly string[], answer: string): WsPracticeResult {
  const a = plain(answer);
  if (!a) return 'missing';
  if (expected.some((e) => plain(e) === a)) return 'right';
  return expected.some((e) => alike(e, a)) ? 'close' : 'wrong';
}

// -- comparing drawings ------------------------------------------------------------------------------------------------

type Point = { x: number; y: number };
const SVG_NS = 'http://www.w3.org/2000/svg';
const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

/** a drawing as its strokes: `M x y L x y ...` with absolute points, one M per stroke */
function strokesOf(d: string): Point[][] {
  return d
    .split('M')
    .slice(1)
    .map((s) => {
      const n = (s.match(/-?\d*\.?\d+/g) ?? []).map(Number);
      return Array.from({ length: n.length >> 1 }, (_, i) => ({ x: n[i * 2], y: n[i * 2 + 1] }));
    })
    .filter((s) => s.length > 0);
}
const pathOf = (strokes: Point[][]): string =>
  strokes
    .map((s) => 'M' + (s.length === 1 ? [s[0], s[0]] : s).map((p) => `${round(p.x)} ${round(p.y)}`).join('L'))
    .join('');

/** points along the strokes, `step` apart: a slow and a fast hand draw the same line */
function resample(strokes: Point[][], step: number): Point[][] {
  return strokes.map((s) => {
    const out = [s[0]];
    for (let i = 1; i < s.length; i++) {
      const length = dist(s[i - 1], s[i]);
      const n = Math.ceil(length / step);
      for (let k = 1; k <= n; k++)
        out.push({
          x: s[i - 1].x + ((s[i].x - s[i - 1].x) * k) / n,
          y: s[i - 1].y + ((s[i].y - s[i - 1].y) * k) / n,
        });
    }
    return out;
  });
}

const samples = new Map<string, Point[][]>();
/** points along path data - measured by the browser on a path of its own, which needs no rendering */
function samplePath(d: string, step: number): Point[][] {
  const key = `${step}|${d}`;
  const known = samples.get(key);
  if (known) return known;
  const path = document.createElementNS(SVG_NS, 'path') as SVGPathElement;
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  const n = clamp(Math.ceil(length / step), 1, 4000);
  const runs: Point[][] = [];
  let last: Point | null = null;
  for (let i = 0; i <= n; i++) {
    const at = path.getPointAtLength((length * i) / n);
    const p = { x: at.x, y: at.y };
    // a jump is the next subpath
    if (!last || dist(last, p) > (length / n) * 1.5 + 0.01) runs.push([]);
    runs[runs.length - 1].push(p);
    last = p;
  }
  samples.set(key, runs);
  return runs;
}

/** split runs into the points near `others` and the rest, as path data */
function apart(
  runs: Point[][],
  others: Point[],
  tolerance: number,
): { near: number; all: number; rest: string; sum: number } {
  let near = 0;
  let all = 0;
  let sum = 0;
  const rest: Point[][] = [];
  for (const run of runs) {
    let open: Point[] | null = null;
    for (const p of run) {
      let best = Infinity;
      for (const o of others) best = Math.min(best, (o.x - p.x) ** 2 + (o.y - p.y) ** 2);
      const d = Math.sqrt(best);
      all++;
      sum += d;
      if (d <= tolerance) {
        near++;
        open = null;
      } else {
        if (!open) rest.push((open = []));
        open.push(p);
      }
    }
  }
  return { near, all, sum, rest: pathOf(rest) };
}

/**
 * How close a drawing is to the expected path. Both are walked in equal steps: coverage asks how much of the path has
 * ink within the tolerance, accuracy how much of the ink lies within it of the path. The result is the smaller one -
 * half a circle covers too little, a scribble over the whole cell strays too much.
 */
function traceScore(expected: string, drawn: string, options: WsPracticeTraceOptions = {}): WsPracticeTraceScore {
  const size = options.size ?? 100;
  const tolerance = ((options.tolerance ?? 6) / 100) * size;
  const step = size / 100;
  const path = samplePath(expected, step);
  const ink = resample(strokesOf(drawn), step);
  const inkPoints = ink.flat();
  if (!inkPoints.length || !path.length)
    return { percent: 0, coverage: 0, accuracy: 0, deviation: 0, missed: pathOf(path), stray: '' };
  const covered = apart(path, inkPoints, tolerance);
  const kept = apart(ink, path.flat(), tolerance);
  const coverage = covered.near / covered.all;
  const accuracy = kept.near / kept.all;
  return {
    percent: Math.round(Math.min(coverage, accuracy) * 100),
    coverage,
    accuracy,
    deviation: kept.sum / kept.all,
    missed: covered.rest,
    stray: kept.rest,
  };
}

const SHAPES = 'path, circle, ellipse, line, polyline, polygon, rect';
/** an SVG shape as path data */
function shapePath(el: Element): string {
  const n = (name: string): number => Number(el.getAttribute(name)) || 0;
  const oval = (cx: number, cy: number, rx: number, ry: number): string =>
    `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
  switch (el.localName) {
    case 'circle':
      return oval(n('cx'), n('cy'), n('r'), n('r'));
    case 'ellipse':
      return oval(n('cx'), n('cy'), n('rx'), n('ry'));
    case 'line':
      return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
    case 'rect':
      return `M${n('x')} ${n('y')}h${n('width')}v${n('height')}h${-n('width')}Z`;
    case 'polyline':
    case 'polygon':
      return `M${(el.getAttribute('points') ?? '').trim()}${el.localName === 'polygon' ? 'Z' : ''}`;
    default:
      // a leading m is absolute in its own path, but relative once the shapes are joined
      return (el.getAttribute('d') ?? '')
        .trim()
        .replace(/^m\s*(-?[\d.]+(?:e-?\d+)?)[\s,]*(-?[\d.]+(?:e-?\d+)?)\s*,?\s*(?=(.?))/i, (all, x, y, then) =>
          all[0] === 'M' ? all : `M${x} ${y}${/[-\d.]/.test(then) ? 'l' : ''}`,
        );
  }
}
/** viewBox of a drawing (0 0 100 100 without one) */
function viewBoxOf(svg: Element): { x: number; y: number; w: number; h: number } {
  const v = (svg.getAttribute('viewBox') ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  return v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0
    ? { x: v[0], y: v[1], w: v[2], h: v[3] }
    : { x: 0, y: 0, w: 100, h: 100 };
}
const numberAttr = (el: Element, name: string, fallback: number): number => {
  const v = Number(el.getAttribute(name) || NaN);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

// -- the fields of a sheet ---------------------------------------------------------------------------------------------

const answersOf = (el: Element, name: string): string[] => {
  const main = el.getAttribute(name);
  if (!main) return [];
  return [main, ...(el.getAttribute('data-accept') ?? '').split('|').filter(Boolean)];
};
const keyOf = (li: Element): string => textOf($1(li, '.ws-matching-key')) || textOf(li);
const pointsOf = (value: string): Point[] =>
  value
    .split(' ')
    .filter(Boolean)
    .map((p) => p.split(',').map(Number))
    .map(([x, y]) => ({ x, y }));

/** Every field in the markup, in a fixed order per kind - the same for the live sheet and for render()'s copy. */
function scan(root: Element): Field[] {
  const fields: Field[] = [];
  const count: Partial<Record<Kind, number>> = {};
  const add = (kind: Kind, host: HTMLElement, expected: string[] = [], options: HTMLElement[] = []): void => {
    count[kind] = (count[kind] ?? 0) + 1;
    fields.push({ id: `${kind}-${count[kind]}`, kind, host, expected, options });
  };
  const self = (selector: string): HTMLElement[] => [
    ...(root.matches(selector) ? [root as HTMLElement] : []),
    ...$$(root, selector),
  ];
  for (const el of self('.ws-gap:not([data-example])')) add('gap', el, answersOf(el, 'data-solution'));
  for (const el of self('.ws-answer-box:not([data-example])')) add('box', el, answersOf(el, 'data-key'));
  for (const el of $$(root, '.worksheet-fields dd')) if (!el.childElementCount && !textOf(el)) add('note', el);
  for (const block of self('.ws-write-lines')) {
    const lines = Array.from(block.children) as HTMLElement[];
    const open = lines.filter((l) => !l.hasAttribute('data-example'));
    if (!open.length) continue;
    // a line each when every line asks for its own sentence (or has the school ruling), else one text over the block
    if (lines.length === 1 || block.dataset.variant === 'school' || open.every((l) => l.hasAttribute('data-solution')))
      open.forEach((l) => add('line', l, answersOf(l, 'data-solution')));
    else if (open.length === lines.length) {
      const solved = open.map((l) => l.getAttribute('data-solution') ?? '').filter(Boolean);
      add('text', block, solved.length ? [solved.join(' ')] : []);
    } else open.forEach((l) => add('line', l, answersOf(l, 'data-solution')));
  }
  // choices: by their name, nameless ones by the group they stand in
  const groups = new Map<unknown, HTMLElement[]>();
  for (const label of self('.ws-choice')) {
    const input = $1<HTMLInputElement>(label, 'input');
    if (!input) continue;
    const key = input.name ? `${input.type} ${input.name}` : (label.closest('fieldset, tr, ul, ol') ?? root);
    groups.set(key, [...(groups.get(key) ?? []), label]);
  }
  for (const labels of groups.values()) {
    const radio = $1<HTMLInputElement>(labels[0], 'input')!.type === 'radio';
    const open = radio
      ? labels.some((l) => l.hasAttribute('data-example'))
        ? []
        : labels
      : labels.filter((l) => !l.hasAttribute('data-example'));
    if (open.length)
      add(
        'choice',
        open[0],
        open.flatMap((l, i) => (l.hasAttribute('data-correct') ? [String(i)] : [])),
        open,
      );
  }
  for (const el of self('.ws-face-scale')) add('face', el, [], $$(el, 'label'));
  // a matching without a row of answer boxes keeps each item's partner on the item
  for (const m of self('.ws-matching')) {
    if ($1(m, '.ws-matching-answers .ws-answer-box')) continue;
    const left = $$(m, '.ws-matching-left > li');
    const solved = left.find((l) => l.hasAttribute('data-example')) ?? ($1(m, '.ws-matching-example') ? left[0] : null);
    for (const li of left) if (li !== solved) add('match', li, answersOf(li, 'data-key'));
  }
  for (const el of self('.ws-picture')) {
    const marks = $$(el, '.ws-picture-mark:not([data-example])');
    if (marks.length)
      add(
        'picture',
        el,
        marks.map(
          (m) =>
            `${parseFloat(m.style.getPropertyValue('--ws-picture-x')) || 50},${parseFloat(m.style.getPropertyValue('--ws-picture-y')) || 50}`,
        ),
      );
  }
  for (const el of self('.ws-trace')) {
    const svg = $1<SVGSVGElement>(el, 'svg');
    if (!svg) continue;
    const d = $$<SVGElement>(svg, SHAPES)
      .filter((s) => !s.closest('[data-decor], [data-ce-chrome], defs'))
      .map(shapePath)
      .join('');
    add('trace', el, d ? [d] : []);
  }
  for (const li of $$(root, '.ws-draw-grid-cells > li')) if (!$1(li, '.ws-trace')) add('draw', li);
  return fields;
}

/** Things crossed in a picture: which marks were found, which crosses hit nothing. */
function hits(field: Field, value: string): { found: number; stray: boolean[] } {
  const reach = numberAttr(field.host, 'data-tolerance', 8);
  const open = field.expected.map((e) => pointsOf(e)[0]);
  const stray = pointsOf(value).map((p) => {
    // percent of the width; a picture is 4:3
    const near = open
      .map((o, i) => ({ i, d: o ? Math.hypot(o.x - p.x, (o.y - p.y) * 0.75) : Infinity }))
      .sort((a, b) => a.d - b.d)[0];
    if (!near || near.d > reach) return true;
    open[near.i] = undefined as unknown as Point;
    return false;
  });
  return { found: open.filter((o) => !o).length, stray };
}

/** An answer against its field's key; null: nothing to grade. */
function gradeOf(field: Field, value: string): Grade | null {
  if (!field.expected.length) return null;
  const one = (result: WsPracticeResult): Grade => ({ result, got: result === 'right' ? 1 : 0, of: 1 });
  switch (field.kind) {
    case 'box':
      return one(!value.trim() ? 'missing' : field.expected.some((e) => alike(e, value)) ? 'right' : 'wrong');
    case 'match':
      return one(field.expected.includes(value) ? 'right' : value ? 'wrong' : 'missing');
    case 'choice': {
      const chosen = value.split(',').filter(Boolean);
      const right = chosen.filter((c) => field.expected.includes(c)).length;
      const got = Math.max(0, right - (chosen.length - right));
      const of = field.expected.length;
      return { got, of, result: !chosen.length ? 'missing' : got === of ? 'right' : got ? 'close' : 'wrong' };
    }
    case 'picture': {
      const { found, stray } = hits(field, value);
      const got = Math.max(0, found - stray.filter(Boolean).length);
      const of = field.expected.length;
      return { got, of, result: !stray.length ? 'missing' : got === of ? 'right' : got ? 'close' : 'wrong' };
    }
    case 'trace': {
      const box = viewBoxOf($1(field.host, 'svg')!);
      // a hand on glass is no plotter: a third of the path may be off (maintainer, 2026-12-30: 80 was too strict)
      const pass = numberAttr(field.host, 'data-pass', 65);
      const trace = traceScore(field.expected[0], value, {
        size: Math.min(box.w, box.h),
        tolerance: numberAttr(field.host, 'data-tolerance', 6),
      });
      const result = !value
        ? 'missing'
        : trace.percent >= pass
          ? 'right'
          : trace.percent >= pass - 5
            ? 'close'
            : 'wrong';
      return { ...one(result), trace };
    }
    default:
      return one(compareText(field.expected, value));
  }
}

// -- the word bank and the tiles ---------------------------------------------------------------------------------------

/** the exercise an element belongs to: its section, else the whole root */
const exerciseOf = (root: Element, el: Element): Element => {
  const section = el.closest('section');
  return section && root.contains(section) ? section : root;
};
const isText = (f: Field): boolean => f.kind === 'gap' || f.kind === 'box' || f.kind === 'line' || f.kind === 'text';
/** the text fields a list of words serves */
function servedBy(root: Element, fields: readonly Field[], list: Element): Field[] {
  const item = list.classList.contains('ws-tiles') ? (list.parentElement ?? root) : exerciseOf(root, list);
  const inItem = fields.filter((f) => isText(f) && item.contains(f.host));
  if (list.classList.contains('ws-tiles'))
    return inItem.filter((f) => f.kind === 'line' || f.kind === 'text').slice(0, 1);
  return inItem.filter((f) => f.kind !== 'box');
}

/** Which of `words` a sentence uses, in the order they stand in it - long ones first, so "die" is not found in "die Kanzlerin". */
function wordsIn(sentence: string, words: readonly string[]): number[] {
  let rest = ` ${plain(sentence).toLowerCase()} `;
  const found: { i: number; at: number }[] = [];
  const order = words.map((w, i) => ({ i, w: plain(w).toLowerCase() })).sort((a, b) => b.w.length - a.w.length);
  for (const { i, w } of order) {
    for (let at = w ? rest.indexOf(w) : -1; at >= 0; at = rest.indexOf(w, at + 1)) {
      if (/[\p{L}\p{N}]/u.test(rest[at - 1]) || /[\p{L}\p{N}]/u.test(rest[at + w.length] ?? ' ')) continue;
      rest = rest.slice(0, at) + '\0'.repeat(w.length) + rest.slice(at + w.length);
      found.push({ i, at });
      break;
    }
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.i);
}

/** Which items of a list its fields use now. */
function usedItems(items: readonly Element[], served: readonly Field[], valueOf: (f: Field) => string): Set<Element> {
  const labels = items.map(textOf);
  const used = new Set<Element>();
  for (const f of served) {
    const value = valueOf(f);
    if (!value) continue;
    if (f.kind === 'line' || f.kind === 'text') wordsIn(value, labels).forEach((i) => used.add(items[i]));
    else {
      const hit = items.find((it, i) => !used.has(it) && plain(labels[i]).toLowerCase() === plain(value).toLowerCase());
      if (hit) used.add(hit);
    }
  }
  return used;
}

// -- a state's markup --------------------------------------------------------------------------------------------------

type Shown = { name: string; config: WsPracticeConfig };
/** the key itself shows no results; else the fields named, or all of them once checked */
const showsMark = (state: Shown, id: string): boolean =>
  state.name !== 'solution' && (state.config.marks ? state.config.marks.includes(id) : state.name === 'checked');

function setAttr(el: Element, name: string, value: string | null): void {
  if (el.getAttribute(name) !== value) dfDollar(el).attr(name, value);
}

/** State → markup, on the live sheet and on render()'s copy: the results, the words in use, the key view. */
function applyMarkup(
  root: Element,
  state: Shown,
  fields: readonly Field[],
  struck: ReadonlySet<Element>,
  answersAttr: string | null,
): void {
  const answers = state.config.answers ?? {};
  const valueOf = (f: Field): string => answers[f.id] ?? '';
  for (const f of fields) {
    const grade = showsMark(state, f.id) ? gradeOf(f, valueOf(f)) : null;
    if (f.kind === 'choice') {
      const chosen = valueOf(f).split(',').filter(Boolean);
      f.options.forEach((label, i) => {
        const on = chosen.includes(String(i));
        const right = f.expected.includes(String(i));
        setAttr(
          label,
          'data-result',
          !grade ? null : !chosen.length ? 'missing' : on ? (right ? 'right' : 'wrong') : null,
        );
      });
    } else setAttr(f.host, 'data-result', grade?.result ?? null);
  }
  for (const list of $$(root, '.ws-word-bank, .ws-tiles')) {
    const items = Array.from(list.children).filter((li) => !struck.has(li));
    const used = usedItems(items, servedBy(root, fields, list), valueOf);
    items.forEach((li) => setAttr(li, 'data-state', used.has(li) ? 'used' : null));
  }
  setAttr(root, 'data-answers', state.name === 'solution' ? 'shown' : answersAttr);
}
const struckIn = (root: Element): Set<Element> =>
  new Set($$(root, '.ws-word-bank > [data-state], .ws-tiles > [data-state]'));

// -- the live sheet ----------------------------------------------------------------------------------------------------

function collect(rt: Runtime): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of rt.fields) {
    const value = rt.controls.get(f.id)?.get() ?? '';
    if (value) out[f.id] = value;
  }
  return out;
}

/** UI side of setState: the answers into their fields, the markup, the bar. */
function triggerStateChange(root: HTMLElement, name: string, config: WsPracticeConfig): void {
  const rt = runtimeOf(root);
  if (!rt) return;
  if (config.answers) for (const f of rt.fields) rt.controls.get(f.id)?.set(config.answers[f.id] ?? '');
  // the results of before stay behind the key, for the way back
  if (name !== 'solution' || config.marks) rt.marks = config.marks;
  const state: Shown = { name, config: { answers: collect(rt), ...(rt.marks ? { marks: rt.marks } : {}) } };
  applyMarkup(root, state, rt.fields, rt.struck, rt.answersAttr);
  const words = wordsOf(root);
  for (const f of rt.fields) {
    const grade = showsMark(state, f.id) ? gradeOf(f, state.config.answers![f.id] ?? '') : null;
    const hosts = f.kind === 'choice' ? f.options : [f.host];
    for (const host of hosts) {
      const mark = $$(host, '.ws-practice-mark').find((m) => m.parentElement === host);
      if (!mark) continue;
      const result = host.getAttribute('data-result') as WsPracticeResult | null;
      setAttr(mark, 'aria-label', result ? words[result] : null);
      setAttr(mark, 'aria-hidden', result ? null : 'true');
      const percent = grade?.trace && state.config.answers![f.id] ? `${grade.trace.percent} %` : '';
      if (mark.textContent !== percent) dfDollar(mark).text(percent);
    }
    rt.controls.get(f.id)?.paint?.(grade);
  }
  rt.repaint.forEach((paint) => paint());
  paintBar(root, rt, state);
}

/** Registry-level API; pass the .ws-practice element explicitly. Unknown names throw. */
export const wsPracticeApi = componentState({
  component: 'ws-practice',
  states: wsPracticeStates,
  // the answers stay when a state names none
  mergeConfig: true,
  // the marks of a state are its own: only the answers carry over from the one before
  apply: (el, state, _previous, incoming) =>
    triggerStateChange(el, state.name, {
      answers: (state.config as WsPracticeConfig).answers,
      marks: (incoming as WsPracticeConfig | undefined)?.marks,
    }),
  read: (el, state) => {
    const rt = runtimeOf(el);
    return rt
      ? { name: state.name, config: { answers: collect(rt), ...(rt.marks ? { marks: rt.marks } : {}) } }
      : state;
  },
  markup: (el, state) => applyMarkup(el, state as Shown, scan(el), struckIn(el), el.getAttribute('data-answers')),
  events: ['input', 'change'],
});

df$.wsPracticeApi = wsPracticeApi;
df$.wsPracticeStates = wsPracticeStates;

function scoreOf(rt: Runtime): WsPracticeScore {
  const score: WsPracticeScore = { right: 0, total: 0, results: {} };
  for (const f of rt.fields) {
    const grade = gradeOf(f, rt.controls.get(f.id)?.get() ?? '');
    if (!grade) continue;
    score.right += grade.got;
    score.total += grade.of;
    score.results[f.id] = grade.result;
  }
  return score;
}

/** a config without its undefined keys: the store that keeps it in the browser takes JSON only */
const settled = (config: WsPracticeConfig): Record<string, unknown> => JSON.parse(JSON.stringify(config));

/** An answer changed: its mark goes (or comes, when a finished answer is checked at once). */
function changed(root: HTMLElement, field: Field, finished: boolean): void {
  const rt = runtimeOf(root)!;
  const state = root.store!.value as Shown;
  const value = rt.controls.get(field.id)?.get() ?? '';
  const live = root.getAttribute('data-check') === 'live';
  const all = state.name === 'checked' ? rt.fields.map((f) => f.id) : [];
  const marks = (rt.marks ?? all).filter((id) => id !== field.id);
  if (live && finished && value) marks.push(field.id);
  const name = state.name === 'checked' && marks.length ? 'checked' : 'default';
  wsPracticeApi.setState(root, name, { answers: collect(rt), ...(marks.length ? { marks } : {}) });
  // Fires when an answer changes - while typing, too.
  root.dispatchEvent(
    new CustomEvent<WsPracticeChangeDetail>('ws-practice-change', { bubbles: true, detail: { id: field.id, value } }),
  );
}

function check(root: HTMLElement): WsPracticeScore {
  const rt = runtimeOf(root)!;
  wsPracticeApi.setState(root, 'checked', {});
  const score = scoreOf(rt);
  // Fires when the answers are checked.
  root.dispatchEvent(
    new CustomEvent<WsPracticeScore>('ws-practice-check', {
      bubbles: true,
      detail: { right: score.right, total: score.total, results: score.results },
    }),
  );
  return score;
}
function reset(root: HTMLElement): void {
  const rt = runtimeOf(root)!;
  if (rt.pick) setAttr(rt.pick, 'data-selected', null);
  rt.pick = null;
  rt.target = null;
  wsPracticeApi.setState(root, 'default', { answers: {} });
}
function reveal(root: HTMLElement, on: boolean): void {
  const rt = runtimeOf(root)!;
  const { name } = root.store!.value;
  if (on && name !== 'solution') {
    rt.back = name;
    wsPracticeApi.setState(root, 'solution', {});
  } else if (!on && name === 'solution') wsPracticeApi.setState(root, rt.back, rt.marks ? { marks: rt.marks } : {});
}

// -- text fields -------------------------------------------------------------------------------------------------------

const markOf = (): HTMLElement =>
  make('<span class="ws-practice-mark" role="img" aria-hidden="true" data-ce-chrome></span>');
const inputsOf = (root: Element): HTMLElement[] => $$(root, '.ws-practice-input');

/** Enter goes on to the next field, like on paper. */
function next(root: Element, from: HTMLElement): void {
  const all = inputsOf(root);
  all[all.indexOf(from) + 1]?.focus();
}

function mountText(root: HTMLElement, rt: Runtime, f: Field, index: number, words: Words): Control {
  const long = f.kind === 'line' || f.kind === 'text';
  const input = make<HTMLInputElement | HTMLTextAreaElement>(
    long
      ? '<textarea class="ws-practice-input" rows="1" placeholder=" " data-ce-chrome></textarea>'
      : '<input class="ws-practice-input" type="text" size="1" placeholder=" " data-ce-chrome>',
  );
  const digits = f.kind === 'box' && f.expected.every((e) => /^\d+$/.test(e)) && f.expected.length > 0;
  const label =
    f.kind === 'note'
      ? textOf(f.host.previousElementSibling ?? undefined)
      : f.kind === 'text'
        ? words.text
        : `${words[f.kind as 'gap' | 'box' | 'line']} ${index}`;
  const attrs: Record<string, string> = {
    'aria-label': label,
    autocomplete: 'off',
    autocapitalize: f.kind === 'text' || f.kind === 'line' ? 'sentences' : 'off',
    // the browser's own correction would solve the exercise
    autocorrect: 'off',
    spellcheck: 'false',
    enterkeyhint: f.kind === 'text' ? 'enter' : 'next',
    ...(digits ? { inputmode: 'numeric' } : {}),
  };
  for (const [name, value] of Object.entries(attrs)) input.setAttribute(name, value);
  let counter: HTMLElement | undefined;
  if (f.kind === 'text') {
    input.style.setProperty('--_ws-lines', String(f.host.childElementCount)); // the authored lines
    if (!f.expected.length) counter = make('<span class="ws-practice-count" aria-hidden="true" data-ce-chrome></span>');
  }
  const count = (): void => {
    const n = plain(input.value).split(' ').filter(Boolean).length;
    if (counter) dfDollar(counter).text(n === 1 ? words.word : n ? fill(words.words, n) : '');
  };
  if (f.kind === 'text') {
    // first in the block: its lines, which it replaces, are the siblings after it
    if (f.expected.length) input.setAttribute('data-graded', '');
    dfDollar(f.host.firstElementChild!).before(input);
  } else dfDollar(f.host).append(input);
  if (f.kind !== 'note') dfDollar(f.host).append(markOf());
  if (counter) dfDollar(f.host).append(counter);
  f.host.closest('.ws-write-lines')?.removeAttribute('aria-hidden');

  const length = f.kind === 'box' ? Math.max(1, ...f.expected.map((e) => e.length)) : 0;
  dfDollar(input).on('focus', () => {
    rt.target = f;
    // a box is typed over, not typed into
    if (f.kind === 'box') input.select();
  });
  dfDollar(input).on('input', (e: InputEvent) => {
    count();
    changed(root, f, false);
    if (length && !e.isComposing && input.value.length >= length && document.activeElement === input) {
      const row = f.host.closest('ol, ul');
      const boxes = row ? inputsOf(row) : [];
      boxes[boxes.indexOf(input) + 1]?.focus();
    }
  });
  dfDollar(input).on('change', () => changed(root, f, true));
  dfDollar(input).on('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.isComposing || f.kind === 'text') return;
    e.preventDefault();
    next(root, input);
  });
  return {
    get: () => (f.kind === 'text' ? input.value.trim() && input.value : input.value.trim()),
    set: (value) => {
      if ((f.kind === 'text' ? input.value : input.value.trim()) !== value) input.value = value;
      count();
    },
    focus: () => input.focus(),
    paint: (grade) => setAttr(input, 'aria-invalid', grade && grade.result !== 'right' ? 'true' : null),
  };
}

// -- choices -----------------------------------------------------------------------------------------------------------

function mountChoice(root: HTMLElement, f: Field): Control {
  const inputs = f.options.map((l) => $1<HTMLInputElement>(l, 'input')!);
  if (f.kind === 'choice') f.options.forEach((l) => dfDollar(l).append(markOf()));
  inputs.forEach((i) => dfDollar(i).on('change', () => changed(root, f, true)));
  return {
    get: () => inputs.flatMap((i, n) => (i.checked ? [String(n)] : [])).join(','),
    set: (value) => {
      const on = value.split(',');
      inputs.forEach((i, n) => {
        const checked = on.includes(String(n));
        if (i.checked !== checked) i.checked = checked;
      });
    },
  };
}

// -- drawing -----------------------------------------------------------------------------------------------------------

const ICONS = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  clear: '<path d="M3 6h18"/><path d="M19 6v14H5V6"/><path d="M8 6V4h8v2"/>',
};
const tool = (icon: keyof typeof ICONS, label: string): HTMLElement =>
  make(
    `<button type="button" class="ws-practice-tool" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg></button>`,
  );
/** a new element inside an SVG */
const shape = (svg: Element, name: string): SVGElement => {
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('class', name);
  path.setAttribute('data-ce-chrome', '');
  dfDollar(svg).append(path);
  return path;
};

/** A cell to draw in, or a dotted path to draw over: strokes by finger, pen, mouse or arrow keys. */
function mountDrawing(root: HTMLElement, f: Field, words: Words): Control {
  let svg = f.kind === 'trace' ? $1<SVGSVGElement>(f.host, 'svg') : undefined;
  if (!svg) {
    svg = make<SVGSVGElement>('<svg class="ws-practice-canvas" viewBox="0 0 100 100" data-ce-chrome></svg>');
    // before a line to write on: the picture first, then its word
    const lines = $$(f.host, '.ws-write-lines').find((l) => l.parentElement === f.host);
    if (lines) dfDollar(lines).before(svg);
    else dfDollar(f.host).append(svg);
  }
  const surface = svg;
  const name = [
    textOf($1(f.host.closest('li') ?? f.host, '.ws-draw-grid-prompt')) || surface.getAttribute('aria-label'),
    words.draw,
  ]
    .filter(Boolean)
    .join(' ');
  surface.setAttribute('role', 'application');
  surface.setAttribute('aria-label', name);
  surface.setAttribute('tabindex', '0');
  surface.setAttribute('data-practice-surface', '');
  const box = viewBoxOf(surface);
  const size = Math.min(box.w, box.h);
  const missed = shape(surface, 'ws-practice-missed');
  const ink = shape(surface, 'ws-practice-ink');
  const stray = shape(surface, 'ws-practice-stray');
  const cursor = shape(surface, 'ws-practice-cursor');

  const tools = make('<span class="ws-practice-tools" data-ce-chrome></span>');
  const undo = tool('undo', words.undo);
  const clear = tool('clear', words.clear);
  dfDollar(tools).append(undo);
  dfDollar(tools).append(clear);
  dfDollar(f.host).append(tools);
  if (f.kind === 'trace') dfDollar(f.host).append(markOf());

  let strokes: Point[][] = [];
  let current: Point[] | null = null;
  let pointer: number | null = null;
  let sawPen = false;
  let pen: Point = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
  let down = false;
  const paint = (): void => {
    ink.setAttribute('d', pathOf(current ? [...strokes, current] : strokes));
    tools.hidden = !strokes.length;
  };
  const point = (e: PointerEvent): Point => {
    const r = surface.getBoundingClientRect();
    const scale = Math.min(r.width / box.w, r.height / box.h) || 1;
    return {
      x: round(box.x + (e.clientX - r.left - (r.width - box.w * scale) / 2) / scale),
      y: round(box.y + (e.clientY - r.top - (r.height - box.h * scale) / 2) / scale),
    };
  };
  const finish = (): void => {
    if (current?.length) strokes.push(current);
    current = null;
    pointer = null;
    paint();
    changed(root, f, true);
  };
  const add = (p: Point): void => {
    if (current && dist(current[current.length - 1], p) >= size * 0.004) current.push(p);
  };
  dfDollar(surface).on('pointerdown', (e: PointerEvent) => {
    if (e.pointerType === 'pen') sawPen = true;
    // a hand resting on the tablet beside its pen draws nothing
    if (e.button !== 0 || pointer !== null || (sawPen && e.pointerType === 'touch')) return;
    e.preventDefault();
    surface.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    down = false;
    if (current) finish();
    pointer = e.pointerId;
    try {
      surface.setPointerCapture(e.pointerId);
    } catch {
      /* a pointer the browser no longer tracks */
    }
    current = [point(e)];
    paint();
  });
  dfDollar(surface).on('pointermove', (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    // every point the browser saw since the last frame: a fast curve stays a curve
    const all = e.getCoalescedEvents?.() ?? [];
    (all.length ? all : [e]).forEach((c) => add(point(c)));
    paint();
  });
  const up = (e: PointerEvent): void => {
    if (e.pointerId === pointer) finish();
  };
  dfDollar(surface).on('pointerup', up);
  dfDollar(surface).on('pointercancel', up);
  const cursorAt = (): void => {
    const r = size * 0.018;
    cursor.setAttribute('d', `M${pen.x - r} ${pen.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`);
    cursor.toggleAttribute('data-down', down);
  };
  const back = (): void => {
    strokes = strokes.slice(0, -1);
    paint();
    changed(root, f, true);
  };
  dfDollar(surface).on('keydown', (e: KeyboardEvent) => {
    const by = (e.shiftKey ? 0.05 : 0.02) * size;
    const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key];
    if (move) {
      pen = {
        x: round(clamp(pen.x + move[0], box.x, box.x + box.w)),
        y: round(clamp(pen.y + move[1], box.y, box.y + box.h)),
      };
      if (down) add(pen);
    } else if (e.key === ' ' || e.key === 'Enter') {
      down = !down;
      if (down) current = [pen];
      else finish();
    } else if ((e.key === 'z' && (e.ctrlKey || e.metaKey)) || e.key === 'Backspace') back();
    else return;
    e.preventDefault();
    cursorAt();
    paint();
  });
  dfDollar(surface).on('blur', () => {
    if (down) {
      down = false;
      finish();
      cursorAt();
    }
  });
  dfDollar(undo).on('click', back);
  dfDollar(clear).on('click', () => {
    strokes = [];
    paint();
    changed(root, f, true);
    surface.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  });
  cursorAt();
  paint();
  return {
    get: () => pathOf(strokes),
    set: (value) => {
      if (value === pathOf(strokes)) return;
      strokes = strokesOf(value);
      paint();
    },
    paint: (grade) => {
      missed.setAttribute('d', (strokes.length && grade?.trace?.missed) || '');
      stray.setAttribute('d', grade?.trace?.stray ?? '');
    },
  };
}

// -- crossing things in a picture --------------------------------------------------------------------------------------

function mountPicture(root: HTMLElement, f: Field, words: Words): Control {
  const area = make(
    `<span class="ws-practice-picture" role="application" tabindex="0" data-ce-chrome><span class="ws-practice-aim" aria-hidden="true"></span></span>`,
  );
  area.setAttribute('aria-label', words.cross);
  dfDollar(f.host).append(area);
  dfDollar(f.host).append(markOf());
  const aim = area.firstElementChild as HTMLElement;
  let points: Point[] = [];
  let at: Point = { x: 50, y: 50 };
  let crosses: HTMLElement[] = [];
  const place = (el: HTMLElement, p: Point): void => {
    el.style.left = `${p.x}%`;
    el.style.top = `${p.y}%`;
  };
  const paint = (): void => {
    crosses.forEach((c) => c.remove());
    crosses = points.map((p) => {
      const cross = make('<span class="ws-practice-cross" aria-hidden="true"></span>');
      place(cross, p);
      dfDollar(area).append(cross);
      return cross;
    });
    place(aim, at);
  };
  // a press on a cross takes it back
  const toggle = (p: Point): void => {
    const near = points.findIndex((o) => Math.hypot(o.x - p.x, (o.y - p.y) * 0.75) < 5);
    if (near >= 0) points.splice(near, 1);
    else points.push({ x: round(p.x), y: round(p.y) });
    paint();
    changed(root, f, true);
  };
  dfDollar(area).on('click', (e: MouseEvent) => {
    const r = area.getBoundingClientRect();
    toggle({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  });
  dfDollar(area).on('keydown', (e: KeyboardEvent) => {
    const by = e.shiftKey ? 10 : 2;
    const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key];
    if (move) at = { x: clamp(at.x + move[0], 0, 100), y: clamp(at.y + move[1], 0, 100) };
    else if (e.key === 'Enter' || e.key === ' ') toggle(at);
    else return;
    e.preventDefault();
    place(aim, at);
  });
  const value = (): string => points.map((p) => `${p.x},${p.y}`).join(' ');
  paint();
  return {
    get: value,
    set: (v) => {
      if (v === value()) return;
      points = pointsOf(v);
      paint();
    },
    paint: (grade) => {
      const { stray } = hits(f, value());
      crosses.forEach((c, i) => setAttr(c, 'data-result', grade ? (stray[i] ? 'wrong' : 'right') : null));
    },
  };
}

// -- lists: words, tiles, items to order, items to match ---------------------------------------------------------------

/** an item that acts as a button: focusable, Enter and Space press it */
function button(li: Element, source: string, words: Words): void {
  li.setAttribute('role', 'button');
  li.setAttribute('tabindex', '0');
  li.setAttribute('data-practice-source', source);
  const list = li.parentElement!;
  if (list.getAttribute('role') !== 'group') {
    list.setAttribute('role', 'group');
    if (!list.hasAttribute('aria-label')) list.setAttribute('aria-label', words.list);
  }
}
const setField = (root: HTMLElement, rt: Runtime, f: Field, value: string): void => {
  rt.controls.get(f.id)!.set(value);
  changed(root, f, true);
};

/** A word of the bank into a gap - or back out of it. */
function pressWord(root: HTMLElement, rt: Runtime, li: HTMLElement, into?: Field): void {
  const served = servedBy(root, rt.fields, li.parentElement!);
  const word = textOf(li);
  const valueOf = (f: Field): string => rt.controls.get(f.id)!.get();
  const same = (f: Field): boolean => plain(valueOf(f)).toLowerCase() === plain(word).toLowerCase();
  if (!into && li.dataset.state === 'used') {
    const holder = served.find(same);
    if (holder) setField(root, rt, holder, '');
    return;
  }
  const typing = served.find(
    (f) => f === rt.target && document.activeElement && f.host.contains(document.activeElement),
  );
  // the gap being typed in while it is empty (lines take word after word), else the next empty one after it; only when
  // every gap is full does the word replace what stands in that one
  const open = served.filter((f) => !valueOf(f));
  const takes = typing && (!valueOf(typing) || typing.kind === 'line' || typing.kind === 'text') ? typing : null;
  const after = typing ? open.find((f) => served.indexOf(f) > served.indexOf(typing)) : null;
  const target = into ?? takes ?? after ?? open[0] ?? typing;
  if (!target) return;
  if (target.kind === 'line' || target.kind === 'text') setField(root, rt, target, `${valueOf(target)} ${word}`.trim());
  else {
    // the bank writes a word small that starts the sentence large
    const exact = target.expected.find((e) => e.toLowerCase() === word.toLowerCase());
    setField(root, rt, target, exact ?? word);
    if (typing && !into) {
      const empty = served.find((f) => !valueOf(f));
      if (empty) rt.controls.get(empty.id)?.focus?.();
    }
  }
}

/** A tile at the end of the sentence - or out of it. The sentence is built anew: capital first, its full stop last. */
function pressTile(root: HTMLElement, rt: Runtime, li: HTMLElement): void {
  const list = li.parentElement!;
  const field = servedBy(root, rt.fields, list)[0];
  if (!field) return;
  const items = Array.from(list.children);
  const labels = items.map(textOf);
  const order = wordsIn(rt.controls.get(field.id)!.get(), labels);
  const at = items.indexOf(li);
  const now = order.includes(at) ? order.filter((i) => i !== at) : [...order, at];
  let sentence = now.map((i) => labels[i]).join(' ');
  const model = field.expected[0] ?? '';
  if (/^\p{Lu}/u.test(model)) sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  if (now.length === items.length) sentence += /[.!?]+$/.exec(model)?.[0] ?? '';
  setField(root, rt, field, sentence);
}

/** An item to put in order: its letter into the next empty box, or the next number into its own box. */
function pressItem(root: HTMLElement, rt: Runtime, li: HTMLElement): void {
  const section = exerciseOf(root, li);
  const boxes = rt.fields.filter((f) => f.kind === 'box' && section.contains(f.host));
  const valueOf = (f: Field): string => rt.controls.get(f.id)!.get();
  const own = boxes.find((f) => li.contains(f.host));
  if (own) {
    const taken = [
      ...boxes.map(valueOf),
      ...$$(section, '.ws-answer-box[data-example]').map((b) => b.dataset.key ?? ''),
    ];
    let n = 1;
    while (taken.includes(String(n))) n++;
    setField(root, rt, own, valueOf(own) ? '' : String(n));
    return;
  }
  const letter = textOf($1(li, '.ws-ordering-label'));
  const holder = boxes.find((f) => loose(valueOf(f)) === loose(letter));
  const target = holder ?? boxes.find((f) => !valueOf(f));
  if (target) setField(root, rt, target, holder ? '' : letter);
}

type Pair = { left: HTMLElement; field: Field | null; key: string };
/** the pairs of a matching: each left item with the field that holds its partner's key (null: the solved example) */
function pairsOf(rt: Runtime, matching: Element): Pair[] {
  const left = $$(matching, '.ws-matching-left > li');
  const boxes = $$(matching, '.ws-matching-answers .ws-answer-box');
  return left.map((li, i) => {
    const host = boxes[i] ?? li;
    const field = rt.fields.find((f) => f.host === host) ?? null;
    return { left: li, field, key: host.getAttribute('data-key') ?? '' };
  });
}

function mountMatching(root: HTMLElement, rt: Runtime, matching: HTMLElement, words: Words): void {
  const columns = $1(matching, '.ws-matching-columns');
  if (!columns) return;
  const pairs = pairsOf(rt, matching);
  const right = $$(matching, '.ws-matching-right > li');
  const across = matching.getAttribute('data-variant') === 'across';
  pairs.forEach((p) => {
    if (p.field) button(p.left, 'left', words);
  });
  right.forEach((li) => button(li, 'right', words));
  const lines = make<SVGSVGElement>(
    '<svg class="ws-practice-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-ce-chrome></svg>',
  );
  dfDollar(columns).append(lines);
  const valueOf = (f: Field): string => rt.controls.get(f.id)!.get();
  const partner = (key: string): HTMLElement | undefined => right.find((li) => loose(keyOf(li)) === loose(key));
  // percent of the columns: the line follows any resize or zoom without being drawn again
  const end = (li: Element, first: boolean): Point => {
    const frame = lines.getBoundingClientRect();
    const r = li.getBoundingClientRect();
    const x = across ? r.left + r.width / 2 : first ? r.right : r.left;
    const y = across ? (first ? r.bottom : r.top) : r.top + r.height / 2;
    return { x: ((x - frame.left) / frame.width) * 100, y: ((y - frame.top) / frame.height) * 100 };
  };
  let drag: { from: HTMLElement; to: Point } | null = null;
  const paint = (): void => {
    if (!lines.getBoundingClientRect().width) return;
    $$<SVGElement>(lines, 'path').forEach((p) => p.remove());
    const key = root.closest('[data-answers="shown"]');
    const line = (a: Point, b: Point, kind: string): void => {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', `M${a.x} ${a.y}L${b.x} ${b.y}`);
      p.setAttribute('data-line', kind);
      dfDollar(lines).append(p);
    };
    for (const p of pairs) {
      const value = !p.field || (key && p.key) ? p.key : valueOf(p.field);
      const to = value ? partner(value) : undefined;
      if (p.field) setAttr(p.left, 'aria-description', to ? fill(words.linked, keyOf(to)) : null);
      // the example a sheet draws itself keeps its own line
      if (!to || (!p.field && $1(matching, '.ws-matching-example'))) continue;
      const result = p.field?.host.getAttribute('data-result');
      line(end(p.left, true), end(to, false), !p.field ? 'example' : key ? 'solution' : (result ?? 'drawn'));
    }
    if (drag) line(end(drag.from, drag.from.dataset.practiceSource === 'left'), drag.to, 'drawn');
  };
  rt.repaint.add(paint);
  new ResizeObserver(paint).observe(columns);

  const connect = (a: HTMLElement, b: HTMLElement): void => {
    const leftItem = a.dataset.practiceSource === 'left' ? a : b;
    const rightItem = leftItem === a ? b : a;
    const pair = pairs.find((p) => p.left === leftItem);
    if (!pair?.field || rightItem.dataset.practiceSource !== 'right') return;
    const key = keyOf(rightItem);
    if (loose(valueOf(pair.field)) === loose(key)) {
      setField(root, rt, pair.field, '');
      return;
    }
    // one partner each - unless the key gives an item to several
    const wanted = pairs.filter((p) => loose(p.key) === loose(key)).length;
    const holders = pairs.filter((p) => p.field && loose(valueOf(p.field)) === loose(key));
    if (holders.length >= Math.max(1, wanted)) setField(root, rt, holders[0].field!, '');
    setField(root, rt, pair.field, key);
  };
  const pick = (li: HTMLElement | null): void => {
    if (rt.pick) setAttr(rt.pick, 'data-selected', null);
    rt.pick = li;
    if (li) setAttr(li, 'data-selected', '');
  };
  const press = (li: HTMLElement): void => {
    const first = rt.pick && matching.contains(rt.pick) ? rt.pick : null;
    if (first && first !== li && first.dataset.practiceSource !== li.dataset.practiceSource) {
      pick(null);
      connect(first, li);
    } else pick(first === li ? null : li);
  };
  const item = (target: EventTarget | null): HTMLElement | null =>
    (target as Element | null)?.closest?.<HTMLElement>(
      '[data-practice-source="left"], [data-practice-source="right"]',
    ) ?? null;
  let start: { id: number; li: HTMLElement; x: number; y: number } | null = null;
  let dragged = false;
  dfDollar(columns).on('pointerdown', (e: PointerEvent) => {
    const li = item(e.target);
    dragged = false;
    if (li && e.button === 0) start = { id: e.pointerId, li, x: e.clientX, y: e.clientY };
  });
  dfDollar(columns).on('pointermove', (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    if (!drag && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
    if (!drag) {
      columns.setPointerCapture(e.pointerId);
      pick(null);
      document.getSelection()?.removeAllRanges();
    }
    const frame = lines.getBoundingClientRect();
    drag = {
      from: start.li,
      to: {
        x: ((e.clientX - frame.left) / frame.width) * 100,
        y: ((e.clientY - frame.top) / frame.height) * 100,
      },
    };
    paint();
  });
  const release = (e: PointerEvent): void => {
    if (!start || e.pointerId !== start.id) return;
    const from = start.li;
    start = null;
    if (!drag) return;
    drag = null;
    dragged = true;
    const to = e.type === 'pointerup' ? item(document.elementFromPoint(e.clientX, e.clientY)) : null;
    if (to && matching.contains(to) && to !== from) connect(from, to);
    paint();
  };
  dfDollar(columns).on('pointerup', release);
  dfDollar(columns).on('pointercancel', release);
  dfDollar(columns).on('click', (e: MouseEvent) => {
    const li = item(e.target);
    if (li && !dragged) press(li);
    dragged = false;
  });
  dfDollar(columns).on('keydown', (e: KeyboardEvent) => {
    const li = item(e.target);
    if (!li) return;
    if (e.key === 'Enter' || e.key === ' ') press(li);
    else if (e.key === 'Escape' && rt.pick) pick(null);
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      const pair = pairs.find((p) => p.left === li);
      if (pair?.field) setField(root, rt, pair.field, '');
    } else return;
    e.preventDefault();
  });
}

/** The words, tiles and items to order: pressed, or a word dragged onto its gap. */
function mountLists(root: HTMLElement, rt: Runtime, words: Words): void {
  for (const list of $$(root, '.ws-word-bank, .ws-tiles')) {
    if (!servedBy(root, rt.fields, list).length) continue;
    const kind = list.classList.contains('ws-tiles') ? 'tile' : 'word';
    Array.from(list.children).forEach((li) => {
      if (!rt.struck.has(li)) button(li, kind, words);
    });
  }
  for (const li of $$(root, '.ws-ordering-items > li')) {
    const boxed = $1(li, '.ws-answer-box');
    if (boxed?.hasAttribute('data-example')) continue;
    // an item with its own box: the box is the control, the text beside it a large target for a finger
    if (boxed) li.setAttribute('data-practice-source', 'item');
    else button(li, 'item', words);
  }
  const press = (li: HTMLElement): void => {
    const source = li.dataset.practiceSource;
    if (source === 'word') pressWord(root, rt, li);
    else if (source === 'tile') pressTile(root, rt, li);
    else if (source === 'item') pressItem(root, rt, li);
  };
  const item = (target: EventTarget | null): HTMLElement | null =>
    (target as Element | null)?.closest?.<HTMLElement>(
      '[data-practice-source="word"], [data-practice-source="tile"], [data-practice-source="item"]',
    ) ?? null;
  const inField = (target: EventTarget | null): boolean =>
    !!(target as Element | null)?.closest?.('.ws-practice-input, .ws-practice-mark');
  let drag: { id: number; li: HTMLElement; x: number; y: number; ghost: HTMLElement | null } | null = null;
  let dragged = false;
  // the gap keeps the focus - and a phone its keyboard - while a word is pressed
  dfDollar(root).on('mousedown', (e: MouseEvent) => {
    if (item(e.target) && !inField(e.target)) e.preventDefault();
  });
  dfDollar(root).on('pointerdown', (e: PointerEvent) => {
    const li = item(e.target);
    dragged = false;
    if (li?.dataset.practiceSource === 'word' && e.button === 0)
      drag = { id: e.pointerId, li, x: e.clientX, y: e.clientY, ghost: null };
  });
  dfDollar(root).on('pointermove', (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      drag.li.setPointerCapture(e.pointerId);
      drag.ghost = make('<span class="ws-practice-ghost" aria-hidden="true" data-ce-chrome></span>');
      dfDollar(drag.ghost).text(textOf(drag.li));
      dfDollar(root).append(drag.ghost);
    }
    drag.ghost.style.translate = `${e.clientX}px ${e.clientY}px`;
  });
  const drop = (e: PointerEvent): void => {
    if (!drag || e.pointerId !== drag.id) return;
    const { li, ghost } = drag;
    drag = null;
    if (!ghost) return;
    ghost.remove();
    dragged = true;
    if (e.type !== 'pointerup') return;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const field = servedBy(root, rt.fields, li.parentElement!).find((f) => under && f.host.contains(under));
    if (!field) return;
    // moved from the gap that held it
    if (li.dataset.state === 'used') pressWord(root, rt, li);
    pressWord(root, rt, li, field);
  };
  dfDollar(root).on('pointerup', drop);
  dfDollar(root).on('pointercancel', drop);
  dfDollar(root).on('click', (e: MouseEvent) => {
    const li = item(e.target);
    if (li && !dragged && !inField(e.target)) press(li);
    dragged = false;
  });
  dfDollar(root).on('keydown', (e: KeyboardEvent) => {
    const li = item(e.target);
    if (!li || li !== e.target || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    press(li);
  });
}

// -- the bar -----------------------------------------------------------------------------------------------------------

function mountBar(root: HTMLElement, rt: Runtime, words: Words): void {
  if (!rt.fields.length || root.getAttribute('data-bar') === 'none') return;
  const bar = make(
    '<div class="ws-practice-bar" role="group" data-ce-chrome><output class="ws-practice-score"></output></div>',
  );
  bar.setAttribute('aria-label', words.bar);
  const act = (label: string, main = false): HTMLElement => {
    const b = make('<button type="button" class="ws-practice-button"></button>');
    if (main) b.dataset.main = '';
    dfDollar(b).text(label);
    dfDollar(bar).append(b);
    return b;
  };
  const graded = rt.fields.some((f) => f.expected.length);
  const resetButton = act(words.reset);
  // two presses: a thumb on the wrong button does not cost the homework
  let sure: ReturnType<typeof setTimeout> | undefined;
  const calm = (): void => {
    clearTimeout(sure);
    sure = undefined;
    dfDollar(resetButton).text(words.reset);
  };
  dfDollar(resetButton).on('click', () => {
    if (sure === undefined && Object.keys(collect(rt)).length) {
      dfDollar(resetButton).text(words.sure);
      sure = setTimeout(calm, 4000);
      return;
    }
    calm();
    reset(root);
  });
  let solve: HTMLElement | undefined;
  if ((graded || $1(root, '.ws-model-answer')) && root.getAttribute('data-reveal') !== 'none') {
    solve = act(words.solve);
    dfDollar(solve).on('click', () => reveal(root, root.store!.value.name !== 'solution'));
  }
  if (graded) dfDollar(act(words.check, true)).on('click', () => check(root));
  dfDollar(root).append(bar);
  rt.bar = { score: $1(bar, '.ws-practice-score')!, solve, reset: resetButton };
}

function paintBar(root: HTMLElement, rt: Runtime, state: Shown): void {
  if (!rt.bar) return;
  const words = wordsOf(root);
  const graded = rt.fields.filter((f) => f.expected.length);
  const all = graded.length > 0 && graded.every((f) => showsMark(state, f.id));
  let text: string;
  if (all) {
    const { right, total } = scoreOf(rt);
    text = right === total ? `${words.done} ${fill(words.score, right, total)}` : fill(words.score, right, total);
    setAttr(rt.bar.score, 'data-result', right === total ? 'right' : null);
  } else {
    const answers = state.config.answers ?? {};
    const counted = rt.fields.filter((f) => f.kind !== 'note');
    text = fill(words.solved, counted.filter((f) => answers[f.id]).length, counted.length);
    setAttr(rt.bar.score, 'data-result', null);
  }
  if (rt.bar.score.textContent !== text) dfDollar(rt.bar.score).text(text);
  if (rt.bar.solve) {
    const on = state.name === 'solution';
    const label = on ? words.hide : words.solve;
    if (rt.bar.solve.textContent !== label) dfDollar(rt.bar.solve).text(label);
  }
}

// -- init --------------------------------------------------------------------------------------------------------------

let seen = 0;

function mount(root: HTMLElement): void {
  const words = wordsOf(root);
  const rt: Runtime = {
    fields: scan(root),
    controls: new Map(),
    struck: struckIn(root),
    answersAttr: root.getAttribute('data-answers'),
    bar: null,
    target: null,
    pick: null,
    repaint: new Set(),
    marks: undefined,
    back: 'default',
  };
  root._wsPractice = rt;
  const count: Partial<Record<Kind, number>> = {};
  for (const f of rt.fields) {
    const index = (count[f.kind] = (count[f.kind] ?? 0) + 1);
    if (f.kind === 'choice' || f.kind === 'face') rt.controls.set(f.id, mountChoice(root, f));
    else if (f.kind === 'trace' || f.kind === 'draw') rt.controls.set(f.id, mountDrawing(root, f, words));
    else if (f.kind === 'picture') rt.controls.set(f.id, mountPicture(root, f, words));
    else if (f.kind === 'match') {
      let partner = '';
      rt.controls.set(f.id, { get: () => partner, set: (value) => void (partner = value) });
      dfDollar(f.host).append(markOf());
    } else rt.controls.set(f.id, mountText(root, rt, f, index, words));
  }
  // the solved example is not the learner's to change
  for (const label of $$(root, '.ws-choice[data-example]')) {
    const input = $1<HTMLInputElement>(label, 'input');
    if (!input) continue;
    const group = input.type === 'radio' && input.name ? $$<HTMLInputElement>(root, 'input[type="radio"]') : [input];
    group.filter((i) => i === input || i.name === input.name).forEach((i) => (i.disabled = true));
  }
  mountLists(root, rt, words);
  for (const m of root.matches('.ws-matching') ? [root] : $$(root, '.ws-matching')) mountMatching(root, rt, m, words);
  mountBar(root, rt, words);
}

function init() {
  dfDollar('.ws-practice:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      // the outermost one owns the sheet
      if (el.parentElement?.closest('.ws-practice')) return;
      mount(el);
      const rt = runtimeOf(el)!;
      // el.store + el.api (AGENTS.md "State through stores"): $('#sheet').api.setState('checked')
      bindComponent(el, wsPracticeApi, { name: 'default', config: { answers: collect(rt) } });
      const place = viewPersistence(el, 'ws-practice', String(seen++));
      const kept = place
        ? persisted<Shown | null>(place.key, null, {
            area: place.area,
            validate: (v): v is Shown | null =>
              v === null ||
              (typeof v === 'object' &&
                wsPracticeStates.includes((v as Shown).name) &&
                Object.values((v as Shown).config?.answers ?? {}).every((a) => typeof a === 'string')),
          })
        : null;
      const before = kept?.value;
      wsPracticeApi.setState(el, before?.name ?? 'default', before ? settled(before.config) : {});
      if (kept)
        el.store!.subscribe(() => {
          const state = wsPracticeApi.getState(el);
          kept.set({ name: state.name, config: settled(state.config as WsPracticeConfig) });
        });
    });
}

/** the practice of a target: the .ws-practice element, anything inside it, or a selector of either */
const resolve = (target: string | HTMLElement): HTMLElement | undefined => {
  const el = typeof target === 'string' ? dfDollar(target).get(0) : target;
  let root = el?.closest?.<HTMLElement>('.ws-practice') ?? null;
  while (root && !runtimeOf(root)) root = root.parentElement?.closest<HTMLElement>('.ws-practice') ?? null;
  return root ?? undefined;
};

df$.wsPractice = {
  /**
   * Check the answers, as the bar's button does: every field shows its result, ws-practice-check fires.
   * @param target - the .ws-practice element, anything inside it, or a selector of either
   * @returns the points and every field's result; null for an unknown element
   */
  check: (target: string | HTMLElement): WsPracticeScore | null => {
    const root = resolve(target);
    return root ? check(root) : null;
  },
  /**
   * The points now, without showing anything.
   * @param target - the .ws-practice element, anything inside it, or a selector of either
   * @returns the points and every field's result; null for an unknown element
   */
  score: (target: string | HTMLElement): WsPracticeScore | null => {
    const root = resolve(target);
    return root ? scoreOf(runtimeOf(root)!) : null;
  },
  /**
   * Show the answer key, or go back to the answers.
   * @param target - the .ws-practice element, anything inside it, or a selector of either
   * @param on - true shows the key (the default), false hides it
   */
  reveal: (target: string | HTMLElement, on: boolean = true): void => {
    const root = resolve(target);
    if (root) reveal(root, on);
  },
  /**
   * Remove every answer and every mark, without asking.
   * @param target - the .ws-practice element, anything inside it, or a selector of either
   */
  reset: (target: string | HTMLElement): void => {
    const root = resolve(target);
    if (root) reset(root);
  },
  /**
   * Compare a drawing with the path it should follow - what a Trace is graded by, usable for any drawing.
   * @param expected - the expected path, as SVG path data
   * @param drawn - the drawing: absolute points as SVG path data, one M per stroke (`M10 10L20 15L30 18`)
   * @param options - the size of the drawing and the tolerance
   * @returns coverage, accuracy, mean deviation, and the parts missed and strayed
   */
  traceScore: (expected: string, drawn: string, options?: WsPracticeTraceOptions): WsPracticeTraceScore =>
    traceScore(expected, drawn, options),
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
