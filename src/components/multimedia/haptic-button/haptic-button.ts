// -- Haptic Button ----------------------------------------------
// The tactile button of an instrument panel: held while a pointer or Space / Enter holds it, so a page hears the
// press AND the release - a shift key, a keyboard-mode button held while another is pressed, a scan that sees a real
// key. The pointer is captured, so a release always follows a press, wherever the finger goes; a cancelled pointer or
// a lost focus releases it too. A button with aria-pressed latches: each press toggles it. Optional: a short
// vibration on the press (data-haptic) where the device has one.
//
// Why pointer capture and key down / up instead of the click event: a click fires only after the release, so a page
// could never see a key held - and a held key is the point (shift, two keys together, a scan that sees it go down).
// VERIFIED: (keyboard.e2e / haptic-button.e2e, 2026-12-10) a "just released" flag cleared by a setTimeout was still set
// when a later element.click() came, which swallowed it; the click after a release is told by its event timeStamp.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js —
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import { defussGlobals, defussQuery, componentState, bindComponent } from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const hapticButtonStates = ['default', 'pressed', 'disabled'];

/** The config every state takes. */
export interface HapticButtonConfig {
  /** a latching button's value (its aria-pressed): true on, false off; a momentary button reports null */
  on?: boolean | null;
}

/** setState() configs per state. */
export interface HapticButtonStateConfigs {
  /** Up: at rest - a press enters pressed, the release comes back here. */
  default: HapticButtonConfig;
  /** Held down: entering it presses the button (the press is told), leaving it releases it. */
  pressed: HapticButtonConfig;
  /** Disabled: the button is disabled - no press, no keys. */
  disabled: HapticButtonConfig;
}

/** Where a press or a release came from. */
export type HapticButtonSource = 'pointer' | 'key' | 'click' | 'api';

/** What haptic-button-change carries. */
export interface HapticButtonChangeDetail {
  /** true when the button goes down, false when it is released */
  pressed: boolean;
  /** a latching button's value after the press, null for a momentary button */
  on: boolean | null;
  /** what pressed or released it: a pointer, Space / Enter, a click without a press (a label, element.click()), setState */
  source: HapticButtonSource;
}

/** per-element runtime (state lives on the element) */
type Runtime = {
  /** the pointer that holds it, the key that holds it */
  pointer: number | null;
  key: string | null;
  /** when a pointer or a key last let it go (performance.now()) - the click that follows is not a second press */
  releasedAt: number;
};

/** a click this soon after the button's own release is that release's click */
const CLICK_AFTER_RELEASE_MS = 500;

const runtimeOf = (el: HTMLElement): Runtime => el._hapticButton;
const latching = (el: Element): boolean => el.hasAttribute('aria-pressed');
const onOf = (el: Element): boolean | null => (latching(el) ? el.getAttribute('aria-pressed') === 'true' : null);

/** the markup of a state: data-pressed while held, disabled, and a latching button's aria-pressed */
function applyMarkup(el: Element, stateName: string, config: HapticButtonConfig): void {
  const pressed = stateName === 'pressed';
  if (el.hasAttribute('data-pressed') !== pressed) dfDollar(el).attr('data-pressed', pressed ? '' : null);
  const disabled = stateName === 'disabled';
  if (el.hasAttribute('disabled') !== disabled) dfDollar(el).attr('disabled', disabled ? '' : null);
  if (latching(el) && typeof config.on === 'boolean' && onOf(el) !== config.on)
    dfDollar(el).attr('aria-pressed', String(config.on));
}

/** tell the page: the press or the release, and a latching button's value */
function emit(el: HTMLElement, pressed: boolean, source: HapticButtonSource): void {
  // Fires on every press and every release - detail.pressed says which, detail.on a latching button's value.
  el.dispatchEvent(
    new CustomEvent<HapticButtonChangeDetail>('haptic-button-change', {
      bubbles: true,
      detail: { pressed, on: onOf(el), source },
    }),
  );
}

/** a short vibration on the press, when the button asks for one and the device can */
function buzz(el: HTMLElement): void {
  const attr = el.getAttribute('data-haptic');
  if (attr === null || typeof navigator.vibrate !== 'function') return;
  const ms = Number(attr);
  try {
    navigator.vibrate(Number.isFinite(ms) && ms > 0 ? Math.min(ms, 200) : 12);
  } catch {
    /* a browser that refuses: no vibration */
  }
}

/** Press: down, a latching button toggled, the press told. */
function press(el: HTMLElement, source: HapticButtonSource): void {
  if ((el as HTMLButtonElement).disabled || el.hasAttribute('data-pressed')) return;
  const on = onOf(el);
  dfDollar(el).attr('data-pressed', '');
  if (on !== null) dfDollar(el).attr('aria-pressed', String(!on));
  hapticButtonApi.commit(el, 'pressed', { on: onOf(el) });
  buzz(el);
  emit(el, true, source);
}

/** Release: up again, told - the click that may follow is not a second press. */
function release(el: HTMLElement, source: HapticButtonSource): void {
  const rt = runtimeOf(el);
  rt.pointer = null;
  rt.key = null;
  if (!el.hasAttribute('data-pressed')) return;
  dfDollar(el).attr('data-pressed', null);
  hapticButtonApi.commit(el, (el as HTMLButtonElement).disabled ? 'disabled' : 'default', { on: onOf(el) });
  emit(el, false, source);
}

/** UI side of setState: pressed presses the button (told), the others release it; then the markup. */
function triggerStateChange(el: HTMLElement, stateName: string, config: HapticButtonConfig): void {
  const rt = runtimeOf(el);
  if (stateName === 'pressed' && rt && !el.hasAttribute('data-pressed')) {
    if (el.hasAttribute('disabled')) dfDollar(el).attr('disabled', null);
    dfDollar(el).attr('data-pressed', '');
    applyMarkup(el, stateName, config);
    buzz(el);
    emit(el, true, 'api');
    return;
  }
  const was = el.hasAttribute('data-pressed');
  applyMarkup(el, stateName, config);
  if (rt && was && stateName !== 'pressed') {
    rt.pointer = null;
    rt.key = null;
    emit(el, false, 'api');
  }
}

/** Registry-level API; pass the .haptic-button element explicitly. Unknown names throw. */
export const hapticButtonApi = componentState({
  component: 'haptic-button',
  states: hapticButtonStates,
  apply: (el, state) => triggerStateChange(el, state.name, state.config as HapticButtonConfig),
  // a press, a disabled attribute or a latch the page sets is read back from the markup
  read: (el, state) => {
    const name = el.hasAttribute('data-pressed')
      ? 'pressed'
      : (el as unknown as HTMLButtonElement).disabled
        ? 'disabled'
        : 'default';
    const on = onOf(el);
    if (name === state.name && (state.config as HapticButtonConfig).on === on) return state;
    return { name, config: { ...state.config, on } };
  },
  markup: (el, state) => applyMarkup(el, state.name, state.config as HapticButtonConfig),
});

df$.hapticButtonApi = hapticButtonApi;
df$.hapticButtonStates = hapticButtonStates;

const KEYS = new Set([' ', 'Enter']);

function init() {
  dfDollar('.haptic-button:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      const rt: Runtime = { pointer: null, key: null, releasedAt: -Infinity };
      el._hapticButton = rt;
      // el.store + el.api (AGENTS.md "State through stores"): $('#shift').api.setState('pressed')
      bindComponent(el, hapticButtonApi, {
        name: (el as HTMLButtonElement).disabled ? 'disabled' : 'default',
        config: { on: onOf(el) },
      });

      dfDollar(el).on('pointerdown', (e: PointerEvent) => {
        if (e.button !== 0 || rt.pointer !== null || (el as HTMLButtonElement).disabled) return;
        rt.pointer = e.pointerId;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* a pointer the browser no longer tracks: the release below still ends the press */
        }
        press(el, 'pointer');
      });
      const up = (e: PointerEvent) => {
        if (e.pointerId !== rt.pointer) return;
        // a pointer let go over the button: a click follows - it is not a second press
        if (e.type === 'pointerup') rt.releasedAt = e.timeStamp;
        release(el, 'pointer');
      };
      dfDollar(el).on('pointerup', up);
      dfDollar(el).on('pointercancel', up);
      dfDollar(el).on('lostpointercapture', up);
      dfDollar(el).on('keydown', (e: KeyboardEvent) => {
        if (!KEYS.has(e.key)) return;
        e.preventDefault();
        if (e.repeat || rt.key !== null || rt.pointer !== null) return;
        rt.key = e.key;
        press(el, 'key');
      });
      dfDollar(el).on('keyup', (e: KeyboardEvent) => {
        if (e.key !== rt.key) return;
        e.preventDefault();
        rt.releasedAt = e.timeStamp;
        release(el, 'key');
      });
      dfDollar(el).on('blur', () => {
        if (rt.key !== null) release(el, 'key');
      });
      // a click without a press of its own (its label, element.click()): a press and its release
      dfDollar(el).on('click', (e: MouseEvent) => {
        if (e.timeStamp - rt.releasedAt < CLICK_AFTER_RELEASE_MS) return;
        if (rt.pointer !== null || rt.key !== null || (el as HTMLButtonElement).disabled) return;
        press(el, 'click');
        release(el, 'click');
      });
    });
}

/** the button of a target: the .haptic-button element or a selector of it */
const resolve = (target: string | HTMLElement): HTMLElement | undefined => {
  const el = typeof target === 'string' ? dfDollar(target).get(0) : target;
  return el?._hapticButton ? el : undefined;
};

df$.hapticButton = {
  /**
   * Whether the button is held down now.
   * @param target - the .haptic-button element or a selector of it
   * @returns true while it is pressed; false for an unknown element
   */
  pressed: (target: string | HTMLElement): boolean => !!resolve(target)?.hasAttribute('data-pressed'),
  /**
   * A latching button's value, or set it (no press is told - the page sets what the instrument reports).
   * @param target - the .haptic-button element or a selector of it
   * @param on - true on, false off; leave it out to read
   * @returns the value now; null for a momentary button or an unknown element
   */
  on: (target: string | HTMLElement, on?: boolean): boolean | null => {
    const el = resolve(target);
    if (!el || !latching(el)) return null;
    if (typeof on === 'boolean' && onOf(el) !== on) {
      dfDollar(el).attr('aria-pressed', String(on));
      hapticButtonApi.commit(el, el.dataset.stateName || 'default', { on });
    }
    return onOf(el);
  },
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
