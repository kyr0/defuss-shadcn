// -- Lever -----------------------------------------------------
// The bender of a synthesizer: a handle moved sideways and forward - left / right one value (pitch bend), away from
// the player another (modulation) - that springs back to rest when it is let go. Each axis is a native
// <input type="range"> (its min, max, rest value and name), so a form submits it and the keys move it; the runtime
// lays the handle over them, follows the pointer and tells the page. A lever with one input is a single-axis lever;
// upright (data-orientation="vertical") the first axis moves up, the second to the right.
//
// Why two inputs and not one custom two-dimensional control: each axis stays a slider with its own name, range, keys
// and form field - a page reads the bend and the modulation as two values, as an instrument sends them.
// VERIFIED: (lever.e2e "the form", "the keys move the focused axis") both inputs submit under their names, a reset
// restores them, and a key let go springs its axis back.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js —
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import { defussGlobals, defussQuery, componentState, bindComponent } from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const leverStates = ['default', 'moving', 'disabled'];

/** The config every state takes. */
export interface LeverConfig {
  /** the sideways value, in its input's units (null: the lever has no sideways axis); getState() reports the live one */
  x?: number | null;
  /** the forward value, in its input's units (null: no forward axis); getState() reports the live one */
  y?: number | null;
}

/** setState() configs per state. */
export interface LeverStateConfigs {
  /** Free: the handle shows the values - after a release, where it sprang back to. */
  default: LeverConfig;
  /** Held: a pointer moves the handle - a press enters it, the release springs it back and returns to default. */
  moving: LeverConfig;
  /** Disabled: the inputs are disabled - no drag, no keys, and a form leaves them out. */
  disabled: LeverConfig;
}

/** What lever-change carries. */
export interface LeverChangeDetail {
  /** the sideways value, in its input's units; null without that axis */
  x: number | null;
  /** the forward value, in its input's units; null without that axis */
  y: number | null;
  /** true when the move is done (a release, a key let go, setState), false while the handle moves */
  committed: boolean;
}

/** per-element runtime (state lives on the element) */
type Runtime = {
  x: HTMLInputElement | null;
  y: HTMLInputElement | null;
  handle: HTMLElement;
  pointer: number | null;
  /** a move told as not yet done: the next committed one is told even when it changes nothing more */
  moving: boolean;
};

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const num = (v: unknown, fallback: number): number => {
  const n = typeof v === 'number' ? v : v === null || v === undefined || v === '' ? NaN : Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const runtimeOf = (el: HTMLElement): Runtime => el._lever;
const axisOf = (el: Element, name: 'x' | 'y'): HTMLInputElement | null =>
  dfDollar(el).find<HTMLInputElement>(`input.lever-${name}`).get(0) ?? null;
const lo = (i: HTMLInputElement): number => num(i.getAttribute('min'), 0);
const hi = (i: HTMLInputElement): number => num(i.getAttribute('max'), 100);
/** an axis's rest: its authored value */
const restOf = (i: HTMLInputElement): number => clamp(num(i.defaultValue, (lo(i) + hi(i)) / 2), lo(i), hi(i));
/** does an axis spring back when let go? data-spring: both (default), x, y or none */
const springs = (el: HTMLElement, axis: 'x' | 'y'): boolean => {
  const s = el.getAttribute('data-spring') ?? 'both';
  return s === 'both' || s === axis;
};

/** a value as a share of the way from rest to the end it moves toward: -1 to 1 */
function shareOf(i: HTMLInputElement, v: number): number {
  const rest = restOf(i);
  const span = v >= rest ? hi(i) - rest : rest - lo(i);
  return span === 0 ? 0 : clamp((v - rest) / span, -1, 1);
}

/** the value at a share of the way from rest: the inverse of shareOf */
function valueAt(i: HTMLInputElement, share: number): number {
  const rest = restOf(i);
  return share >= 0 ? rest + share * (hi(i) - rest) : rest + share * (rest - lo(i));
}

/** a value settled on the input's range and step */
function settle(i: HTMLInputElement, v: number): number {
  const was = i.value;
  i.value = String(v);
  const out = Number(i.value);
  i.value = was;
  return out;
}

/** Paint the handle where the values put it. */
function paint(el: HTMLElement): void {
  const rt = runtimeOf(el);
  const x = rt.x ? shareOf(rt.x, Number(rt.x.value)) : 0;
  const y = rt.y ? shareOf(rt.y, Number(rt.y.value)) : 0;
  rt.handle.style.setProperty('--lever-x', String(Math.round(x * 1000) / 1000));
  rt.handle.style.setProperty('--lever-y', String(Math.round(y * 1000) / 1000));
}

/** Tell the page: the inputs' events and lever-change. */
function tell(el: HTMLElement, committed: boolean, changed: HTMLInputElement[]): void {
  const rt = runtimeOf(el);
  for (const i of changed) i.dispatchEvent(new Event('input', { bubbles: true }));
  if (committed) for (const i of [rt.x, rt.y]) i?.dispatchEvent(new Event('change', { bubbles: true }));
  // Fires when the handle moves (committed: false) and when a move is done - a release, a key let go, setState.
  el.dispatchEvent(
    new CustomEvent<LeverChangeDetail>('lever-change', {
      bubbles: true,
      detail: { x: rt.x ? Number(rt.x.value) : null, y: rt.y ? Number(rt.y.value) : null, committed },
    }),
  );
}

/** Set the values (unset ones stay), painted and told - when anything changed or the move is done. */
function show(el: HTMLElement, x: number | null | undefined, y: number | null | undefined, committed: boolean): void {
  const rt = runtimeOf(el);
  const changed: HTMLInputElement[] = [];
  for (const [i, v] of [
    [rt.x, x],
    [rt.y, y],
  ] as [HTMLInputElement | null, number | null | undefined][]) {
    if (!i || v === null || v === undefined) continue;
    const next = settle(i, v);
    if (next !== Number(i.value)) {
      i.value = String(next);
      changed.push(i);
    }
  }
  paint(el);
  // nothing changed and no move to finish: nothing to tell (setState with the current values changes nothing)
  if (!changed.length && !(committed && rt.moving)) return;
  rt.moving = !committed;
  tell(el, committed, changed);
}

/** Back to rest on the axes that spring. */
function springBack(el: HTMLElement): void {
  const rt = runtimeOf(el);
  show(
    el,
    rt.x && springs(el, 'x') ? restOf(rt.x) : undefined,
    rt.y && springs(el, 'y') ? restOf(rt.y) : undefined,
    true,
  );
}

/** the markup of a state: disabled disables the inputs; the other states write none */
function applyMarkup(el: Element, stateName: string): void {
  for (const i of [axisOf(el, 'x'), axisOf(el, 'y')]) {
    if (!i) continue;
    const disabled = stateName === 'disabled';
    if (i.hasAttribute('disabled') !== disabled) dfDollar(i).attr('disabled', disabled ? '' : null);
  }
}

/** UI side of setState: the markup, then the values the config names. */
function triggerStateChange(el: HTMLElement, stateName: string, incoming: LeverConfig): void {
  applyMarkup(el, stateName);
  const rt = runtimeOf(el);
  if (!rt) return;
  if (stateName !== 'moving') rt.pointer = null;
  if ('x' in incoming || 'y' in incoming) show(el, incoming.x, incoming.y, true);
}

/** Registry-level API; pass the .lever element explicitly. Unknown names throw. */
export const leverApi = componentState({
  component: 'lever',
  states: leverStates,
  // the config is the values: a state change keeps them unless it names others
  mergeConfig: true,
  apply: (el, state, _previous, incoming) => triggerStateChange(el, state.name, incoming as LeverConfig),
  // the user moves the lever without setState; disabled inputs are the disabled state
  read: (el, state) => {
    const rt = runtimeOf(el);
    if (!rt) return state;
    const x = rt.x ? Number(rt.x.value) : null;
    const y = rt.y ? Number(rt.y.value) : null;
    const disabled = !!(rt.x ?? rt.y)?.disabled;
    const name = disabled ? 'disabled' : state.name === 'disabled' ? 'default' : state.name;
    const config = state.config as LeverConfig;
    if (name === state.name && config.x === x && config.y === y) return state;
    return { name, config: { ...state.config, x, y } };
  },
  markup: (el, state) => applyMarkup(el, state.name),
  events: ['input', 'change'],
});

df$.leverApi = leverApi;
df$.leverStates = leverStates;

/** Move to a pointer: each axis from the lever's centre to its edge, rest to the end - the sideways axis left to
 *  right and the forward one bottom to top, upright (data-orientation="vertical") the sideways one bottom to top and
 *  the forward one left to right. */
function follow(el: HTMLElement, e: PointerEvent): void {
  const rt = runtimeOf(el);
  const r = el.getBoundingClientRect();
  const across = clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -1, 1);
  const up = clamp(((r.bottom - e.clientY) / Math.max(1, r.height)) * 2 - 1, -1, 1);
  const [sx, sy] = el.getAttribute('data-orientation') === 'vertical' ? [up, across] : [across, up];
  show(el, rt.x ? valueAt(rt.x, sx) : undefined, rt.y ? valueAt(rt.y, sy) : undefined, false);
}

const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

function init() {
  dfDollar('.lever:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      const x = axisOf(el, 'x');
      const y = axisOf(el, 'y');
      if (!x && !y) return;
      const handle = dfDollar('<span class="lever-handle" aria-hidden="true" data-ce-chrome></span>').get(
        0,
      ) as HTMLElement;
      dfDollar(el).append(handle);
      const rt: Runtime = { x, y, handle, pointer: null, moving: false };
      el._lever = rt;
      if (!x) dfDollar(el).attr('data-axis', 'y');
      else if (!y) dfDollar(el).attr('data-axis', 'x');
      paint(el);
      // el.store + el.api (AGENTS.md "State through stores"): $('#bender').api.setState('default', { x: 4096 })
      bindComponent(el, leverApi, {
        name: (x ?? y)!.disabled ? 'disabled' : 'default',
        config: { x: x ? Number(x.value) : null, y: y ? Number(y.value) : null },
      });

      dfDollar(el).on('pointerdown', (e: PointerEvent) => {
        if (e.button !== 0 || rt.pointer !== null || (x ?? y)!.disabled || e.target instanceof HTMLInputElement) return;
        e.preventDefault();
        rt.pointer = e.pointerId;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* a pointer the browser no longer tracks: its release still springs the lever back */
        }
        leverApi.setState(el, 'moving');
        follow(el, e);
      });
      dfDollar(el).on('pointermove', (e: PointerEvent) => {
        if (e.pointerId === rt.pointer) follow(el, e);
      });
      const letGo = (e: PointerEvent) => {
        if (e.pointerId !== rt.pointer) return;
        rt.pointer = null;
        springBack(el);
        if (el.dataset.stateName === 'moving') leverApi.setState(el, 'default');
      };
      dfDollar(el).on('pointerup', letGo);
      dfDollar(el).on('pointercancel', letGo);
      dfDollar(el).on('lostpointercapture', letGo);
      for (const i of [x, y]) {
        if (!i) continue;
        // the keys move the input itself: the handle follows, and a key let go springs the axis back
        dfDollar(i).on('input', () => {
          paint(el);
        });
        dfDollar(i).on('keyup', (e: KeyboardEvent) => {
          if (ARROWS.has(e.key) && springs(el, i === x ? 'x' : 'y')) {
            const rest = restOf(i);
            if (Number(i.value) !== rest) show(el, i === x ? rest : undefined, i === y ? rest : undefined, true);
          }
        });
        dfDollar(i).on('blur', () => {
          if (springs(el, i === x ? 'x' : 'y') && Number(i.value) !== restOf(i))
            show(el, i === x ? restOf(i) : undefined, i === y ? restOf(i) : undefined, true);
        });
      }
    });
}

/** the lever of a target: the .lever element, one of its inputs, or a selector of either */
const resolve = (target: string | HTMLElement): HTMLElement | undefined => {
  const el = typeof target === 'string' ? dfDollar(target).get(0) : target;
  const lever = el?.closest?.<HTMLElement>('.lever');
  return lever?._lever ? lever : undefined;
};

df$.lever = {
  /**
   * The lever's values, or move it (setState with { x, y }: settled on the ranges and steps, the move told). It stays
   * where it is set until a pointer or a key lets it spring back.
   * @param target - the .lever element, one of its inputs, or a selector of either
   * @param values - the values to set, { x, y } (either may be left out); leave it out to read
   * @returns the values now - null for an axis the lever lacks; both null for an unknown element
   */
  value: (target: string | HTMLElement, values?: LeverConfig): LeverConfig => {
    const el = resolve(target);
    if (!el) return { x: null, y: null };
    if (values) leverApi.setState(el, el.dataset.stateName === 'disabled' ? 'disabled' : 'default', { ...values });
    const rt = runtimeOf(el);
    return { x: rt.x ? Number(rt.x.value) : null, y: rt.y ? Number(rt.y.value) : null };
  },
  /**
   * Spring back to rest now, on the axes that spring (data-spring).
   * @param target - the .lever element, one of its inputs, or a selector of either
   */
  release: (target: string | HTMLElement): void => {
    const el = resolve(target);
    if (el) springBack(el);
  },
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
