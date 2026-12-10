// -- Fader -----------------------------------------------------
// A slider in a slot, as on a mixer or a synthesizer panel: a native <input type="range"> standing upright (or
// lying: a crossfader, a pan, a two- or three-way switch), the marks of its scale beside the slot, a cap to grab, and its
// value written in a readout. The input stays the form control, the keyboard target and the accessible slider; the runtime writes the
// readout, turns printed choices beside a switch into buttons, resets it on a double click of the cap, types a value
// in on a double click of the label or the readout (Enter too) and tells the page about every change - the same events
// as the Knob's.
//
// Why a native range input and not a div with role="slider": the input already is the form field, the keyboard
// target and the accessible slider in every browser; a div would re-implement all three and drift from them.
// VERIFIED: (fader.e2e "the form", "the keys move it") the input submits under its name, a reset restores it, and
// the native keys move it with input + change.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js —
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import { defussGlobals, defussQuery, componentState, bindComponent, textLocale } from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const faderStates = ['default', 'adjusting', 'disabled'];

/** The config every state takes. */
export interface FaderConfig {
  /** the value, between the input's min and max and on its step; getState() reports the live one */
  value?: number;
}

/** setState() configs per state. */
export interface FaderStateConfigs {
  /** At rest: the cap shows the value, the readout writes it. */
  default: FaderConfig;
  /** Being moved: a drag of the cap enters it and returns to default when it ends - a hover readout shows. */
  adjusting: FaderConfig;
  /** Disabled: the input is disabled - no drag, no keys, and a form leaves it out. */
  disabled: FaderConfig;
}

/** What fader-change carries. */
export interface FaderChangeDetail {
  /** the value */
  value: number;
  /** its position in the range, 0 (min) to 1 (max) */
  position: number;
  /** the value as the readout writes it ("64", "+3 dB", or a choice's name) */
  text: string;
  /** true when the change is done (a drag ended, a key, a choice, a reset, setState), false while a drag goes on */
  committed: boolean;
}

/** per-element runtime (state lives on the element) */
type Runtime = {
  input: HTMLInputElement;
  /** the pointer that moves the cap */
  pointer: number | null;
  /** the value of the last change event */
  committed: number;
  /** the Number Input laid over the label or the readout while a value is typed in */
  editor: HTMLElement | null;
};

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const num = (v: unknown, fallback: number): number => {
  const n = typeof v === 'number' ? v : v === null || v === undefined || v === '' ? NaN : Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
/** no float noise in a value: 12 significant digits */
const tidy = (v: number): number => Number(v.toPrecision(12));
const runtimeOf = (el: HTMLElement): Runtime => el._fader;
const inputOf = (el: Element): HTMLInputElement | undefined =>
  dfDollar(el).find<HTMLInputElement>('input.fader-input').get(0);

const minOf = (input: HTMLInputElement): number => num(input.getAttribute('min'), 0);
const maxOf = (input: HTMLInputElement): number => num(input.getAttribute('max'), 100);
const positionOf = (input: HTMLInputElement, v: number): number => {
  const lo = minOf(input);
  const hi = maxOf(input);
  return hi === lo ? 0 : clamp((v - lo) / (hi - lo), 0, 1);
};

/** the value the fader can take: inside the range, on the step - the input settles it */
function settle(input: HTMLInputElement, v: number): number {
  const was = input.value;
  input.value = String(v);
  const out = Number(input.value);
  input.value = was;
  return out;
}

/** a printed choice of a switch: the button whose data-value is the value */
const choiceOf = (el: HTMLElement, v: number): HTMLElement | undefined =>
  (dfDollar(el).find('.fader-choices [data-value]').toArray() as HTMLElement[]).find(
    (b) => num(b.getAttribute('data-value'), NaN) === v,
  );

/** the value as the readout writes it: a choice's name, else the number in the fader's format and unit */
function textOf(el: HTMLElement, v: number): string {
  const choice = choiceOf(el, v);
  if (choice) return (choice.getAttribute('aria-label') || dfDollar(choice).text()).trim();
  const input = runtimeOf(el).input;
  const step = Number(input.getAttribute('step'));
  const d = Number.parseInt(el.getAttribute('data-decimals') ?? '', 10);
  const decimals =
    Number.isFinite(d) && d >= 0 ? Math.min(d, 20) : step > 0 ? (String(step).split('.')[1] ?? '').length : 2;
  const unit = el.getAttribute('data-unit') ?? '';
  const format = el.getAttribute('data-format');
  if (format === 'percent')
    return new Intl.NumberFormat(textLocale(el), { style: 'percent' }).format(positionOf(input, v));
  const text = new Intl.NumberFormat(textLocale(el), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    signDisplay: format === 'signed' ? 'exceptZero' : 'auto',
  }).format(v);
  return unit ? `${text} ${unit}` : text;
}

/** Paint the value: the readout, the input's text for assistive technology, the choice that is on. */
function paint(el: HTMLElement): void {
  const input = runtimeOf(el).input;
  const v = Number(input.value);
  const text = textOf(el, v);
  if (input.getAttribute('aria-valuetext') !== text) dfDollar(input).attr('aria-valuetext', text);
  dfDollar(el)
    .find<HTMLElement>('.fader-value')
    .each((_i, out) => {
      if (dfDollar(out).text() !== text) dfDollar(out).text(text);
    });
  dfDollar(el)
    .find<HTMLElement>('.fader-choices [data-value]')
    .each((_i, b) => {
      const on = num(b.getAttribute('data-value'), NaN) === v;
      if (b.hasAttribute('data-on') !== on) dfDollar(b).attr('data-on', on ? '' : null);
    });
}

/** Tell the page: fader-change while the value moves; the input's change once it is done. */
function tell(el: HTMLElement, committed: boolean): void {
  const rt = runtimeOf(el);
  const value = Number(rt.input.value);
  if (committed) rt.committed = value;
  // Fires when the value changes - while the cap is dragged (committed: false) and when a change is done.
  el.dispatchEvent(
    new CustomEvent<FaderChangeDetail>('fader-change', {
      bubbles: true,
      detail: { value, position: positionOf(rt.input, value), text: textOf(el, value), committed },
    }),
  );
}

/** Set a value from the runtime (a choice, a reset, setState): settled, painted, the input's events and told. */
function show(el: HTMLElement, v: number): void {
  const rt = runtimeOf(el);
  const value = settle(rt.input, v);
  if (value === Number(rt.input.value) && value === rt.committed) return;
  const changed = value !== Number(rt.input.value);
  rt.input.value = String(value);
  paint(el);
  if (changed) rt.input.dispatchEvent(new Event('input', { bubbles: true }));
  rt.input.dispatchEvent(new Event('change', { bubbles: true }));
}

/** the value a reset goes back to: data-default, else the input's authored value */
const defaultOf = (el: HTMLElement): number =>
  num(el.getAttribute('data-default'), num(runtimeOf(el).input.defaultValue, minOf(runtimeOf(el).input)));

/** Type the value in: a Number Input (xs) in the place of the label or the readout (the one double clicked; Enter
 *  takes the readout, else the label) - the fader's range and step, its unit, a percent fader in percent of its range -,
 *  Enter or leaving it sets the value (settled on the range and step), Escape keeps the old one. A switch picks its
 *  printed choices instead. */
function openEditor(el: HTMLElement, at?: HTMLElement): void {
  const rt = runtimeOf(el);
  if (!rt || rt.input.disabled || rt.editor || dfDollar(el).find('.fader-choices').get(0)) return;
  const input = rt.input;
  const lo = minOf(input);
  const hi = maxOf(input);
  const percent = el.getAttribute('data-format') === 'percent';
  const unit = percent ? '%' : (el.getAttribute('data-unit') ?? '');
  const step = Number(input.getAttribute('step'));
  const shown = (v: number) => String(tidy(percent ? positionOf(input, v) * 100 : v));
  const id = `${input.id || 'fader'}-edit`;
  const name =
    dfDollar(el).find('.fader-label').text().replace(/\s+/g, ' ').trim() || input.getAttribute('aria-label') || 'Value';
  const bounds = percent
    ? `min="0" max="100" step="any"`
    : `min="${tidy(Math.min(lo, hi))}" max="${tidy(Math.max(lo, hi))}" step="${step > 0 ? tidy(step) : 'any'}"`;
  const editor = dfDollar(
    `<div class="number-input fader-editor" data-size="xs"><input type="number" id="${esc(id)}" ${bounds} value="${shown(Number(input.value))}" aria-label="${esc(name)}" enterkeyhint="done" />${unit ? `<label class="number-input-unit" for="${esc(id)}">${esc(unit)}</label>` : ''}</div>`,
  ).get(0) as HTMLElement;
  const anchor =
    at ??
    dfDollar(el).find<HTMLElement>('.fader-value').get(0) ??
    dfDollar(el).find<HTMLElement>('.fader-label').get(0);
  // centred on what it replaces (without a readout or a label, on the slot)
  const box = anchor ?? input;
  editor.style.setProperty('left', `${box.offsetLeft + box.offsetWidth / 2}px`);
  editor.style.setProperty('top', `${box.offsetTop + box.offsetHeight / 2}px`);
  if (anchor) anchor.style.setProperty('visibility', 'hidden');
  dfDollar(el).append(editor);
  rt.editor = editor;
  const field = dfDollar(editor).find<HTMLInputElement>('input').get(0)!;
  const close = (commit: boolean, back: boolean) => {
    if (rt.editor !== editor) return;
    rt.editor = null;
    const n = field.valueAsNumber;
    editor.remove();
    if (anchor) anchor.style.removeProperty('visibility');
    if (commit && Number.isFinite(n)) show(el, percent ? lo + (n / 100) * (hi - lo) : n);
    if (back) input.focus({ preventScroll: true });
  };
  dfDollar(field).on('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    close(e.key === 'Enter', true);
  });
  dfDollar(field).on('blur', () => close(true, false));
  field.focus({ preventScroll: true });
  field.select();
}

/** the markup of a state: disabled disables the input; the other states write none */
function applyMarkup(el: Element, stateName: string): void {
  const input = inputOf(el);
  if (!input) return;
  if (stateName === 'disabled') {
    if (!input.hasAttribute('disabled')) dfDollar(input).attr('disabled', '');
  } else if (input.hasAttribute('disabled')) dfDollar(input).attr('disabled', null);
}

/** UI side of setState: the state's markup, then the value when the config names one. */
function triggerStateChange(el: HTMLElement, stateName: string, incoming: Record<string, unknown>): void {
  applyMarkup(el, stateName);
  const rt = runtimeOf(el);
  if (!rt) return;
  if (stateName !== 'adjusting') rt.pointer = null;
  if ('value' in incoming) show(el, num(incoming.value, Number(rt.input.value)));
}

/** Registry-level API; pass the .fader element explicitly. Unknown names throw. */
export const faderApi = componentState({
  component: 'fader',
  states: faderStates,
  // the config is the value: a state change keeps it unless it names another
  mergeConfig: true,
  apply: (el, state, _previous, incoming) => triggerStateChange(el, state.name, incoming),
  // the user moves the fader without setState; a disabled input is the disabled state
  read: (el, state) => {
    const rt = runtimeOf(el);
    if (!rt) return state;
    const value = Number(rt.input.value);
    const name = rt.input.disabled ? 'disabled' : state.name === 'disabled' ? 'default' : state.name;
    if (name === state.name && (state.config as FaderConfig).value === value) return state;
    return { name, config: { ...state.config, value } };
  },
  markup: (el, state) => applyMarkup(el, state.name),
  events: ['input', 'change'],
});

df$.faderApi = faderApi;
df$.faderStates = faderStates;

function init() {
  dfDollar('.fader:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      const input = inputOf(el);
      if (!input) return;
      const rt: Runtime = { input, pointer: null, committed: Number(input.value), editor: null };
      el._fader = rt;
      paint(el);
      // el.store + el.api (AGENTS.md "State through stores"): $('#cutoff-fader').api.setState('default', { value: 80 })
      bindComponent(el, faderApi, {
        name: input.disabled ? 'disabled' : 'default',
        config: { value: Number(input.value) },
      });

      dfDollar(input).on('input', () => {
        paint(el);
        if (rt.pointer !== null) tell(el, false);
      });
      dfDollar(input).on('change', () => {
        paint(el);
        tell(el, true);
      });
      dfDollar(input).on('pointerdown', (e: PointerEvent) => {
        if (input.disabled || e.button !== 0) return;
        rt.pointer = e.pointerId;
        faderApi.setState(el, 'adjusting');
      });
      const end = (e: PointerEvent) => {
        if (e.pointerId !== rt.pointer) return;
        rt.pointer = null;
        if (el.dataset.stateName === 'adjusting') faderApi.setState(el, 'default');
      };
      dfDollar(input).on('pointerup', end);
      dfDollar(input).on('pointercancel', end);
      dfDollar(input).on('lostpointercapture', end);
      // a double click, Ctrl / Cmd + click or Delete puts the default back
      dfDollar(input).on('dblclick', () => {
        if (!input.disabled) show(el, defaultOf(el));
      });
      dfDollar(input).on('keydown', (e: KeyboardEvent) => {
        if (input.disabled) return;
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          show(el, defaultOf(el));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          openEditor(el);
        }
      });
      // a double click on the label or the readout types the value in, in its place
      dfDollar(el).on('dblclick', (e: MouseEvent) => {
        const hit = (e.target as Element).closest?.<HTMLElement>('.fader-label, .fader-value');
        if (hit && hit.closest('.fader') === el) openEditor(el, hit);
      });
      // the printed choices of a switch: a click on one sets its value
      dfDollar(el)
        .find<HTMLElement>('.fader-choices [data-value]')
        .each((_i, b) => {
          dfDollar(b).on('click', () => {
            if (!input.disabled) show(el, num(b.getAttribute('data-value'), Number(input.value)));
          });
        });
      // a form reset puts the authored value back
      if (input.form)
        dfDollar(input.form).on('reset', () => {
          setTimeout(() => {
            rt.committed = Number(input.value);
            paint(el);
          });
        });
    });
}

/** the fader of a target: the .fader element, its input, or a selector of either */
const resolve = (target: string | HTMLElement): HTMLElement | undefined => {
  const el = typeof target === 'string' ? dfDollar(target).get(0) : target;
  const fader = el?.closest?.<HTMLElement>('.fader');
  return fader?._fader ? fader : undefined;
};

df$.fader = {
  /**
   * The fader's value, or set it (settled on the range and step, the change told).
   * @param target - the .fader element, its input, or a selector of either
   * @param value - the value to set; leave it out to read
   * @returns the value now; NaN for an unknown element
   */
  value: (target: string | HTMLElement, value?: number): number => {
    const el = resolve(target);
    if (!el) return NaN;
    if (value !== undefined)
      faderApi.setState(el, el.dataset.stateName === 'disabled' ? 'disabled' : 'default', { value });
    return Number(runtimeOf(el).input.value);
  },
  /**
   * Back to the default value (data-default, else the input's authored value) - what a double click on the cap does.
   * @param target - the .fader element, its input, or a selector of either
   * @returns the value now; NaN for an unknown element
   */
  reset: (target: string | HTMLElement): number => {
    const el = resolve(target);
    if (!el) return NaN;
    show(el, defaultOf(el));
    return Number(runtimeOf(el).input.value);
  },
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
