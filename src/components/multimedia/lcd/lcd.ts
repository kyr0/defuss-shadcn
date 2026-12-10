// -- LCD -------------------------------------------------------
// A character display as on an instrument or a device: rows of 5 x 8 dot cells (16 x 2 by default) drawn on a canvas
// in the display's colours, eight custom glyphs a page defines dot by dot (bar graphs, symbols), and a backlight
// that goes off. The text stays in the page as an <output> of lines - read by assistive technology and by tests,
// shown as plain text without the runtime. The character font is this component's own (drawn for it, MIT).
//
// Why a canvas with a text twin and not a span per dot or a web font: a 16 x 2 display has 1,280 dots - as elements
// that is a heavy subtree per display; a font draws no unlit ghost dots and has no custom glyphs. The canvas draws
// both, and the <output> keeps the text for assistive technology, search and tests.
// VERIFIED: (lcd.e2e "a theme stylesheet announced before it loads", 2026-12-10) with a theme sheet arriving 400 ms
// late, recolouring on defuss-theme-change alone kept the old colours; the stylesheet's load event fixes it.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js —
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import { defussGlobals, defussQuery, componentState, bindComponent } from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const lcdStates = ['default', 'off'];

/** The config every state takes. */
export interface LcdConfig {
  /** the text of each row, cut or padded to the columns; U+E000 ... U+E007 (or U+0000 ... U+0007) draw the custom glyphs */
  lines?: string[];
  /** the custom glyphs 0 to 7, each eight rows of five dots (bit 4 the left dot, bit 0 the right) */
  glyphs?: number[][];
}

/** setState() configs per state. */
export interface LcdStateConfigs {
  /** Lit: the backlight on, the lines drawn dot by dot. */
  default: LcdConfig;
  /** Off: the backlight and the dots out - the lines are kept for when it comes on again. */
  off: LcdConfig;
}

/** Where write() starts. */
export interface LcdPosition {
  /** the row, from 0 (default 0) */
  row?: number;
  /** the column, from 0 (default 0) */
  col?: number;
}

/** per-element runtime (state lives on the element) */
type Runtime = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  cols: number;
  rows: number;
  lines: string[];
  glyphs: number[][];
  lit: boolean;
  colors: Colors;
  queued: boolean;
};
/** the colours the canvas draws with, resolved from the --lcd-* custom properties */
type Colors = { back: string; dot: string; ghost: string; offBack: string; offDot: string; offGhost: string };

// The font: ASCII 32-126 and a few symbols, 10 hex digits a glyph - eight rows of five bits, the top row first.
// Drawn for this component (the source art and its packer were tmp/lcd-font.txt + tmp/lcd-font.ts).
const FONT_CHARS = String.fromCharCode(...Array.from({ length: 95 }, (_, i) => 32 + i)) + '→←↑↓°·█♪';
const FONT_HEX =
  '00000000002108420080529400000052beafa94023e8e2f880c644444c6064a88ac9a0211000000011108410404104211100012aea90000109f2100000000030880001f000000000003180004444400074675cc5c023084211c074422223e0f88820c5c011952f8840fc3c10c5c03221e8c5c0f8444421007462e8c5c07462f08980031806300003180611001111041040003e0f8000410411110074422200807442dad5c074631fc620f463e8c7c074610845c0e4a318cb80fc21e843e0fc21e84200746178c5e08c63f8c62071084211c038842149808ca98a4a2084210843e08eeb58c6208c7359c620746318c5c0f463e8420074631ac9a0f463ea4a207c20e087c0f9084210808c6318c5c08c6318a8808c635ad5408c544546208c62a21080f8444443e072108421c0041041040070842109c022a200000000000003e04104000000001c17c5e0842d98c7c0001d0845c0085b38c5e0001d1fc1c03251c42100001f18bc2e842d98c62020184211c0100c210a4c84254c524061084211c000355ac620002d98c620001d18c5c0003d18fa10001f18bc21002d984200001d0707c042388424c0002318cda0002318a88000231ad5400022a22a20002318bc2e003e2223e011088210402108421080410822110000115100000105f110000111f4100023aa42108021084ab88064a4c000000000c60000ffffffffff218a467100';
/** a character the font lacks: a hollow cell */
const MISSING = [31, 17, 17, 17, 17, 17, 31, 0];
const FONT = new Map<string, number[]>();
[...FONT_CHARS].forEach((ch, i) => {
  const n = parseInt(FONT_HEX.slice(i * 10, i * 10 + 10), 16);
  FONT.set(
    ch,
    Array.from({ length: 8 }, (_, r) => Math.floor(n / 2 ** (5 * (7 - r))) % 32),
  );
});

/** the canvas geometry in drawing units: a dot, its pitch, the gap between rows, the margins */
const DOT = 3;
const PITCH = 4;
const ROW_GAP = 8;
const MARGIN_X = 8;
const MARGIN_Y = 10;
const CHAR_W = 6 * PITCH;
const ROW_H = 8 * PITCH + ROW_GAP;

const clampInt = (v: unknown, lo: number, hi: number, fallback: number): number => {
  const n = Number.parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};
const runtimeOf = (el: HTMLElement): Runtime => el._lcd;
const textOf = (el: Element): HTMLElement | undefined => dfDollar(el).find<HTMLElement>('output.lcd-text').get(0);
const linesOf = (el: Element): HTMLElement[] =>
  dfDollar(el).find<HTMLElement>('output.lcd-text .lcd-line').toArray() as HTMLElement[];

/** a custom glyph's character: U+E000 + its index */
const glyphChar = (i: number): string => String.fromCharCode(0xe000 + i);
/** U+0000 ... U+0007 written as the custom glyphs' characters */
const normalize = (s: string): string =>
  Array.from(s, (c) => (c.charCodeAt(0) < 8 ? glyphChar(c.charCodeAt(0)) : c)).join('');

/** the lines the markup holds: each .lcd-line's text */
const markupLines = (el: Element): string[] => linesOf(el).map((l) => dfDollar(l).text());

/** a row cut or padded to the columns */
function fit(line: string, cols: number): string {
  const chars = [...normalize(line ?? '')].slice(0, cols);
  while (chars.length < cols) chars.push(' ');
  return chars.join('');
}

/** the rows of a lines config, as many as the display has, each as wide */
function rowsOf(lines: unknown, rows: number, cols: number): string[] {
  const list = Array.isArray(lines) ? lines.map((l) => String(l ?? '')) : [];
  return Array.from({ length: rows }, (_, i) => fit(list[i] ?? '', cols));
}

/** eight custom glyphs, each eight rows of five dots */
function glyphsOf(raw: unknown): number[][] {
  const list = Array.isArray(raw) ? raw : [];
  return Array.from({ length: 8 }, (_, i) => {
    const rows = Array.isArray(list[i]) ? list[i] : [];
    return Array.from({ length: 8 }, (_, r) => (Number(rows[r]) || 0) & 31);
  });
}

/** the text the page shows for a row: trailing spaces dropped, custom glyphs as a middle dot */
const plain = (row: string): string => row.replace(/[-]/g, '·').replace(/\s+$/, '');

let probe: CanvasRenderingContext2D | null = null;
/** any CSS colour as rgba() - the browser's own conversion, one pixel */
function rgba(css: string): string {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!probe || !css) return 'transparent';
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#000';
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 1000) / 1000})`;
}

/** the display's colours: each --lcd-* property resolved on a probe inside it (theme tokens, color-mix) */
function resolveColors(el: HTMLElement): Colors {
  const span = dfDollar('<span aria-hidden="true" style="position: absolute; display: none"></span>').get(
    0,
  ) as HTMLElement;
  dfDollar(el).append(span);
  const read = (name: string, fallback: string): string => {
    span.style.setProperty('color', `var(${name}, ${fallback})`);
    return rgba(getComputedStyle(span).color);
  };
  const colors: Colors = {
    back: read('--lcd-back', '#000'),
    dot: read('--lcd-dot', '#fff'),
    ghost: read('--lcd-ghost', 'transparent'),
    offBack: read('--lcd-off-back', '#000'),
    offDot: read('--lcd-off-dot', 'transparent'),
    offGhost: read('--lcd-off-ghost', 'transparent'),
  };
  span.remove();
  return colors;
}

/** a character's dot rows: a custom glyph, the font's, or the hollow cell */
function dotsOf(rt: Runtime, ch: string): number[] {
  const code = ch.charCodeAt(0);
  if (code >= 0xe000 && code <= 0xe007) return rt.glyphs[code - 0xe000];
  return FONT.get(ch) ?? MISSING;
}

/** Draw the display: the back, then every dot of every cell - lit or a faint ghost. */
function draw(el: HTMLElement): void {
  const rt = runtimeOf(el);
  const { ctx, colors } = rt;
  const w = MARGIN_X * 2 + rt.cols * CHAR_W - PITCH;
  const h = MARGIN_Y * 2 + rt.rows * ROW_H - ROW_GAP;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = rt.lit ? colors.back : colors.offBack;
  ctx.fillRect(0, 0, w, h);
  const on = rt.lit ? colors.dot : colors.offDot;
  const ghost = rt.lit ? colors.ghost : colors.offGhost;
  rt.lines.forEach((line, y) =>
    [...line].forEach((ch, x) => {
      const dots = rt.lit ? dotsOf(rt, ch) : MISSING.map(() => 0);
      for (let r = 0; r < 8; r++)
        for (let c = 0; c < 5; c++) {
          ctx.fillStyle = dots[r] & (16 >> c) ? on : ghost;
          ctx.fillRect(MARGIN_X + x * CHAR_W + c * PITCH, MARGIN_Y + y * ROW_H + r * PITCH, DOT, DOT);
        }
    }),
  );
}

/** one redraw per frame, however often the text changes */
function later(el: HTMLElement): void {
  const rt = runtimeOf(el);
  if (rt.queued) return;
  rt.queued = true;
  requestAnimationFrame(() => {
    rt.queued = false;
    draw(el);
  });
}

/** the markup of a state: each row's text in its .lcd-line, data-off and a hidden text while the backlight is off */
function applyMarkup(el: Element, stateName: string, config: LcdConfig): void {
  const lines = linesOf(el);
  const rows = lines.length;
  const cols = clampInt(el.getAttribute('data-cols'), 1, 80, 16);
  if (config.lines) {
    const next = rowsOf(config.lines, rows, cols);
    lines.forEach((span, i) => {
      const text = plain(next[i]);
      if (dfDollar(span).text() !== text) dfDollar(span).text(text);
    });
  }
  const off = stateName === 'off';
  if (el.hasAttribute('data-off') !== off) dfDollar(el).attr('data-off', off ? '' : null);
  const out = textOf(el);
  if (out && out.hasAttribute('hidden') !== off) dfDollar(out).attr('hidden', off ? '' : null);
}

/** UI side of setState: the lines and glyphs into the runtime, the markup, a redraw. */
function triggerStateChange(el: HTMLElement, stateName: string, config: LcdConfig): void {
  const rt = runtimeOf(el);
  if (rt) {
    if (config.lines) rt.lines = rowsOf(config.lines, rt.rows, rt.cols);
    if (config.glyphs) rt.glyphs = glyphsOf(config.glyphs);
    rt.lit = stateName !== 'off';
  }
  applyMarkup(el, stateName, { ...config, lines: rt ? rt.lines : config.lines });
  if (rt) later(el);
}

/** Registry-level API; pass the .lcd element explicitly. Unknown names throw. */
export const lcdApi = componentState({
  component: 'lcd',
  states: lcdStates,
  // the config is the display's content: a state change keeps it unless it names other lines or glyphs
  mergeConfig: true,
  apply: (el, state) => triggerStateChange(el, state.name, state.config as LcdConfig),
  // write() changes the lines without setState
  read: (el, state) => {
    const rt = runtimeOf(el);
    if (!rt) return state;
    const config = state.config as LcdConfig;
    const same =
      JSON.stringify(config.lines) === JSON.stringify(rt.lines) &&
      JSON.stringify(config.glyphs) === JSON.stringify(rt.glyphs);
    return same ? state : { name: state.name, config: { ...state.config, lines: [...rt.lines], glyphs: rt.glyphs } };
  },
  markup: (el, state) => applyMarkup(el, state.name, state.config as LcdConfig),
});

df$.lcdApi = lcdApi;
df$.lcdStates = lcdStates;

/** Size the canvas for its rows and columns at the device's pixel ratio. */
function size(el: HTMLElement): void {
  const rt = runtimeOf(el);
  const w = MARGIN_X * 2 + rt.cols * CHAR_W - PITCH;
  const h = MARGIN_Y * 2 + rt.rows * ROW_H - ROW_GAP;
  const scale = Math.max(1, Math.round(globalThis.devicePixelRatio || 1));
  rt.canvas.width = w * scale;
  rt.canvas.height = h * scale;
  rt.canvas.style.setProperty('aspect-ratio', `${w} / ${h}`);
  rt.ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function init() {
  dfDollar('.lcd:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      const cols = clampInt(el.getAttribute('data-cols'), 1, 80, 16);
      const spans = linesOf(el);
      const rows = spans.length || 1;
      const canvas = dfDollar('<canvas class="lcd-screen" aria-hidden="true" data-ce-chrome></canvas>').get(
        0,
      ) as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      dfDollar(el).prepend(canvas);
      const off = el.hasAttribute('data-off');
      const rt: Runtime = {
        canvas,
        ctx,
        cols,
        rows,
        lines: rowsOf(markupLines(el), rows, cols),
        glyphs: glyphsOf(null),
        lit: !off,
        colors: resolveColors(el),
        queued: false,
      };
      el._lcd = rt;
      size(el);
      draw(el);
      // el.store + el.api (AGENTS.md "State through stores"): $('#display').api.setState('default', { lines: ['Hello'] })
      bindComponent(el, lcdApi, {
        name: off ? 'off' : 'default',
        config: { lines: [...rt.lines], glyphs: rt.glyphs },
      });
    });
}

/** the display of a target: the .lcd element or a selector of it */
const resolve = (target: string | HTMLElement): HTMLElement | undefined => {
  const el = typeof target === 'string' ? dfDollar(target).get(0) : target;
  const lcd = el?.closest?.<HTMLElement>('.lcd');
  return lcd?._lcd ? lcd : undefined;
};

/** the theme changed: every display resolves its colours again and redraws */
function recolor(): void {
  for (const el of dfDollar('.lcd[data-init]').toArray() as HTMLElement[]) {
    const rt = runtimeOf(el);
    if (!rt) continue;
    rt.colors = resolveColors(el);
    later(el);
  }
}

if (!document.__lcdInit) {
  document.__lcdInit = true;
  dfDollar(document).on('defuss-theme-change', recolor);
  // a theme's stylesheet finished loading - a theme switcher announces the change when it adds the sheet, before
  // its tokens apply (load does not bubble: listened to while it travels down)
  document.addEventListener('load', (e) => e.target instanceof HTMLLinkElement && recolor(), true);
  new MutationObserver(recolor).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style', 'data-theme'],
  });
}

df$.lcd = {
  /**
   * Write text into the display at a position, over what is there - a "\n" goes on at the start of the next row.
   * The whole display at once: an array of lines.
   * @param target - the .lcd element or a selector of it
   * @param text - the text (U+0000 ... U+0007 or U+E000 ... U+E007 for the custom glyphs), or every line as an array
   * @param at - where a text starts: { row, col } (default the top left)
   * @returns the lines now; an empty array for an unknown element
   */
  write: (target: string | HTMLElement, text: string | string[], at?: LcdPosition): string[] => {
    const el = resolve(target);
    if (!el) return [];
    const rt = runtimeOf(el);
    let lines = [...rt.lines];
    if (Array.isArray(text)) lines = rowsOf(text, rt.rows, rt.cols);
    else {
      let row = clampInt(at?.row, 0, rt.rows - 1, 0);
      let col = clampInt(at?.col, 0, rt.cols - 1, 0);
      for (const ch of normalize(String(text ?? ''))) {
        if (ch === '\n') {
          row++;
          col = 0;
          continue;
        }
        if (row >= rt.rows) break;
        if (col < rt.cols) {
          const chars = [...lines[row]];
          chars[col] = ch;
          lines[row] = chars.join('');
        }
        col++;
      }
    }
    lcdApi.setState(el, el.dataset.stateName || 'default', { lines });
    return [...rt.lines];
  },
  /**
   * Blank every row.
   * @param target - the .lcd element or a selector of it
   */
  clear: (target: string | HTMLElement): void => {
    const el = resolve(target);
    if (el) lcdApi.setState(el, el.dataset.stateName || 'default', { lines: [] });
  },
  /**
   * Define a custom glyph, dot by dot - the text draws it where its character stands.
   * @param target - the .lcd element or a selector of it
   * @param index - the glyph, 0 to 7
   * @param rows - eight rows of five dots, bit 4 the left dot and bit 0 the right (0b10001 = the two outer dots)
   * @returns the glyph's character to write (U+E000 + index); "" for an unknown element or index
   */
  glyph: (target: string | HTMLElement, index: number, rows: number[]): string => {
    const el = resolve(target);
    if (!el || !Number.isInteger(index) || index < 0 || index > 7) return '';
    const glyphs = runtimeOf(el).glyphs.map((g) => [...g]);
    glyphs[index] = glyphsOf([...Array(index).fill(null), rows])[index];
    lcdApi.setState(el, el.dataset.stateName || 'default', { glyphs });
    return glyphChar(index);
  },
  /**
   * The display as text: a line per row, trailing spaces dropped, custom glyphs as a middle dot.
   * @param target - the .lcd element or a selector of it
   * @returns the rows' text; an empty array for an unknown element or one that is off
   */
  text: (target: string | HTMLElement): string[] => {
    const el = resolve(target);
    if (!el || el.dataset.stateName === 'off') return [];
    return runtimeOf(el).lines.map(plain);
  },
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
