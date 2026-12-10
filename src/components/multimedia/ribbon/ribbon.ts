// -- Ribbon ----------------------------------------------------
// A ribbon controller: a touch strip whose value is where a finger rests on it. Absolute, the finger sets the value
// where it lands; relative, it moves the value from where it stands by as far as the finger slides. Let go, the value
// returns to rest - or stays, while the ribbon holds (data-hold). The strip is a native <input type="range"> (its min,
// max, rest value and name), so a form submits it and the keys move it; the runtime draws the marker and tells the
// page. Upright with data-orientation="vertical".
//
// Why a native range input under the strip: it keeps the value, the keys, the form field and the slider role; the
// strip only adds the touch behaviour a range input lacks (relative moves, the return to rest, the hold).
// VERIFIED: (ribbon.e2e "the form", "the keys move it") the input submits the held value, a reset restores the
// authored one, and the keys move it.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js —
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import { defussGlobals, defussQuery, componentState, bindComponent } from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const ribbonStates = ['default', 'touching', 'disabled'];

/** The config every state takes. */
export interface RibbonConfig {
  /** the value, in the input's units; getState() reports the live one */
  value?: number;
}

/** setState() configs per state. */
export interface RibbonStateConfigs {
  /** Untouched: the marker shows the value - rest, or the value a held ribbon keeps. */
  default: RibbonConfig;
  /** Touched: a finger moves the value - a press enters it, the release returns to default (and to rest unless held). */
  touching: RibbonConfig;
  /** Disabled: the input is disabled - no touch, no keys, and a form leaves it out. */
  disabled: RibbonConfig;
}

/** What ribbon-change carries. */
export interface RibbonChangeDetail {
  /** the value, in the input's units */
  value: number;
  /** where it stands on the strip, 0 (min) to 1 (max) */
  position: number;
  /** true while a finger rests on the strip */
  touching: boolean;
  /** true when the change is done (a release, a key, setState), false while a finger slides */
  committed: boolean;
}

/** per-element runtime (state lives on the element) */
type Runtime = {
  input: HTMLInputElement;
  marker: HTMLElement;
  pointer: number | null;
  /** a relative touch: where it landed on the strip (0 to 1) and the position it moves from */
  from: { at: number; p: number } | null;
  /** a slide told as not yet done */
  sliding: boolean;
};

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const num = (v: unknown, fallback: number): number => {
  const n = typeof v === 'number' ? v : v === null || v === undefined || v === '' ? NaN : Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const runtimeOf = (el: HTMLElement): Runtime => el._ribbon;
const inputOf = (el: Element): HTMLInputElement | undefined =>
  dfDollar(el).find<HTMLInputElement>('input.ribbon-input').get(0);
const lo = (i: HTMLInputElement): number => num(i.getAttribute('min'), 0);
const hi = (i: HTMLInputElement): number => num(i.getAttribute('max'), 100);
/** the rest the value returns to: the input's authored value */
const restOf = (i: HTMLInputElement): number => clamp(num(i.defaultValue, (lo(i) + hi(i)) / 2), lo(i), hi(i));
const positionOf = (i: HTMLInputElement, v: number): number =>
  hi(i) === lo(i) ? 0 : clamp((v - lo(i)) / (hi(i) - lo(i)), 0, 1);
const vertical = (el: Element): boolean => el.getAttribute('data-orientation') === 'vertical';
const touching = (el: HTMLElement): boolean => runtimeOf(el)?.pointer !== null;

/** a value settled on the input's range and step */
function settle(i: HTMLInputElement, v: number): number {
  const was = i.value;
  i.value = String(v);
  const out = Number(i.value);
  i.value = was;
  return out;
}

/** Paint the marker at the value, and the rest mark. */
function paint(el: HTMLElement): void {
  const rt = runtimeOf(el);
  const p = positionOf(rt.input, Number(rt.input.value));
  rt.marker.style.setProperty('--ribbon-p', String(Math.round(p * 10000) / 10000));
  rt.marker.style.setProperty(
    '--ribbon-rest',
    String(Math.round(positionOf(rt.input, restOf(rt.input)) * 10000) / 10000),
  );
}

/** Set a value: settled, painted, told - when it changed or a slide is done. */
function show(el: HTMLElement, v: number, committed: boolean): void {
  const rt = runtimeOf(el);
  const value = settle(rt.input, v);
  const changed = value !== Number(rt.input.value);
  if (changed) rt.input.value = String(value);
  paint(el);
  if (!changed && !(committed && rt.sliding)) return;
  rt.sliding = !committed;
  if (changed) rt.input.dispatchEvent(new Event('input', { bubbles: true }));
  if (committed) rt.input.dispatchEvent(new Event('change', { bubbles: true }));
  // Fires when the value moves (committed: false while a finger slides) and when a change is done.
  el.dispatchEvent(
    new CustomEvent<RibbonChangeDetail>('ribbon-change', {
      bubbles: true,
      detail: { value, position: positionOf(rt.input, value), touching: touching(el), committed },
    }),
  );
}

/** the share of the strip under a pointer, 0 (the min end) to 1 */
function shareAt(el: HTMLElement, e: PointerEvent): number {
  const r = el.getBoundingClientRect();
  return vertical(el)
    ? clamp((r.bottom - e.clientY) / Math.max(1, r.height), 0, 1)
    : clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
}

/** Follow a finger: absolute - where it is; relative - moved by as far as it slid since it landed. */
function follow(el: HTMLElement, e: PointerEvent): void {
  const rt = runtimeOf(el);
  const at = shareAt(el, e);
  const p = rt.from ? clamp(rt.from.p + (at - rt.from.at), 0, 1) : at;
  show(el, lo(rt.input) + p * (hi(rt.input) - lo(rt.input)), false);
}

/** the markup of a state: disabled disables the input; the other states write none */
function applyMarkup(el: Element, stateName: string): void {
  const input = inputOf(el);
  if (!input) return;
  const disabled = stateName === 'disabled';
  if (input.hasAttribute('disabled') !== disabled) dfDollar(input).attr('disabled', disabled ? '' : null);
}

/** UI side of setState: the markup, then the value when the config names one. */
function triggerStateChange(el: HTMLElement, stateName: string, incoming: RibbonConfig): void {
  applyMarkup(el, stateName);
  const rt = runtimeOf(el);
  if (!rt) return;
  if (stateName !== 'touching') {
    rt.pointer = null;
    rt.from = null;
  }
  if ('value' in incoming) show(el, num(incoming.value, Number(rt.input.value)), true);
}

/** Registry-level API; pass the .ribbon element explicitly. Unknown names throw. */
export const ribbonApi = componentState({
  component: 'ribbon',
  states: ribbonStates,
  // the config is the value: a state change keeps it unless it names another
  mergeConfig: true,
  apply: (el, state, _previous, incoming) => triggerStateChange(el, state.name, incoming as RibbonConfig),
  // a finger or a key moves the value without setState; a disabled input is the disabled state
  read: (el, state) => {
    const rt = runtimeOf(el);
    if (!rt) return state;
    const value = Number(rt.input.value);
    const name = rt.input.disabled ? 'disabled' : state.name === 'disabled' ? 'default' : state.name;
    if (name === state.name && (state.config as RibbonConfig).value === value) return state;
    return { name, config: { ...state.config, value } };
  },
  markup: (el, state) => applyMarkup(el, state.name),
  events: ['input', 'change'],
});

df$.ribbonApi = ribbonApi;
df$.ribbonStates = ribbonStates;

/** The finger is gone: back to rest unless the ribbon holds. */
function letGo(el: HTMLElement): void {
  const rt = runtimeOf(el);
  rt.pointer = null;
  rt.from = null;
  show(el, el.hasAttribute('data-hold') ? Number(rt.input.value) : restOf(rt.input), true);
  if (el.dataset.stateName === 'touching') ribbonApi.setState(el, 'default');
}

const KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

function init() {
  dfDollar('.ribbon:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      const input = inputOf(el);
      if (!input) return;
      const marker = dfDollar('<span class="ribbon-track" aria-hidden="true" data-ce-chrome></span>').get(
        0,
      ) as HTMLElement;
      dfDollar(el).append(marker);
      const rt: Runtime = { input, marker, pointer: null, from: null, sliding: false };
      el._ribbon = rt;
      paint(el);
      // el.store + el.api (AGENTS.md "State through stores"): $('#ribbon').api.setState('default', { value: 0.5 })
      bindComponent(el, ribbonApi, {
        name: input.disabled ? 'disabled' : 'default',
        config: { value: Number(input.value) },
      });

      dfDollar(el).on('pointerdown', (e: PointerEvent) => {
        if (e.button !== 0 || rt.pointer !== null || input.disabled) return;
        e.preventDefault();
        input.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
        rt.pointer = e.pointerId;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* a pointer the browser no longer tracks: its release still ends the touch */
        }
        rt.from =
          el.getAttribute('data-mode') === 'relative'
            ? { at: shareAt(el, e), p: positionOf(input, Number(input.value)) }
            : null;
        ribbonApi.setState(el, 'touching');
        follow(el, e);
      });
      dfDollar(el).on('pointermove', (e: PointerEvent) => {
        if (e.pointerId === rt.pointer) follow(el, e);
      });
      const up = (e: PointerEvent) => {
        if (e.pointerId === rt.pointer) letGo(el);
      };
      dfDollar(el).on('pointerup', up);
      dfDollar(el).on('pointercancel', up);
      dfDollar(el).on('lostpointercapture', up);
      // the keys move the input itself: the marker follows; a key let go returns to rest unless the ribbon holds
      dfDollar(input).on('input', () => paint(el));
      dfDollar(input).on('keyup', (e: KeyboardEvent) => {
        if (KEYS.has(e.key) && !el.hasAttribute('data-hold')) show(el, restOf(input), true);
      });
      // the hold let go while nothing touches the strip: the value returns to rest
      new MutationObserver(() => {
        if (!el.hasAttribute('data-hold') && rt.pointer === null) show(el, restOf(input), true);
      }).observe(el, { attributes: true, attributeFilter: ['data-hold'] });
    });
}

/** the ribbon of a target: the .ribbon element, its input, or a selector of either */
const resolve = (target: string | HTMLElement): HTMLElement | undefined => {
  const el = typeof target === 'string' ? dfDollar(target).get(0) : target;
  const ribbon = el?.closest?.<HTMLElement>('.ribbon');
  return ribbon?._ribbon ? ribbon : undefined;
};

df$.ribbon = {
  /**
   * The ribbon's value, or set it (settled on the range and step, the change told) - it stays until a touch or a key
   * moves it.
   * @param target - the .ribbon element, its input, or a selector of either
   * @param value - the value to set; leave it out to read
   * @returns the value now; NaN for an unknown element
   */
  value: (target: string | HTMLElement, value?: number): number => {
    const el = resolve(target);
    if (!el) return NaN;
    if (value !== undefined)
      ribbonApi.setState(el, el.dataset.stateName === 'disabled' ? 'disabled' : 'default', { value });
    return Number(runtimeOf(el).input.value);
  },
  /**
   * Hold the value when the finger lets go, or stop holding (the value returns to rest when nothing touches it).
   * @param target - the .ribbon element, its input, or a selector of either
   * @param on - true holds, false lets go; leave it out to read
   * @returns whether the ribbon holds now; false for an unknown element
   */
  hold: (target: string | HTMLElement, on?: boolean): boolean => {
    const el = resolve(target);
    if (!el) return false;
    if (typeof on === 'boolean' && el.hasAttribute('data-hold') !== on) dfDollar(el).attr('data-hold', on ? '' : null);
    return el.hasAttribute('data-hold');
  },
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
