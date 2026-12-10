// -- Keyboard --------------------------------------------------
// A music keyboard to play on: white and black keys from a lowest note over a number of keys, struck with a pointer
// (a key held sounds until it is let go; a finger sliding over the keys plays each one it reaches; where it strikes
// sets the velocity - the front edge loud, the back soft) or with the computer keys (A W S E D F T G Y H U J K ... as
// on most software instruments, Z / X an octave down / up). The keyboard speaks no protocol: every key that goes down
// or up is a keyboard-note event with its MIDI note number and velocity, and a page lights keys of its own (the notes
// an instrument plays back, a scale) with highlight().
//
// Why events with note numbers and no sound or MIDI inside: what a note does (a Web Audio voice, a message to a
// device, a chord shown elsewhere) is the page's; a keyboard that played sound itself would need an audio graph per
// page and could not drive anything else. The numbers follow the MIDI numbering (60 = C4), a plain convention.
// VERIFIED: (keyboard.e2e "a finger sliding over the keys", 2026-12-10) a glissando from C to E stopped at the gap
// between two keys until a pointer over the keybed counted as still on the keys.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js —
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import { defussGlobals, defussQuery, componentState, bindComponent } from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const keyboardStates = ['default', 'playing', 'disabled'];

/** The config every state takes. */
export interface KeyboardConfig {
  /** the notes held down now (MIDI note numbers, 60 = C4) - setState presses the ones missing and lets the others go */
  notes?: number[];
  /** the keys lit from outside (the notes an instrument plays back, a scale) - they make no sound */
  highlight?: number[];
  /** the computer keys' octave, -3 to 3: 0 plays C4 on A */
  octave?: number;
}

/** setState() configs per state. */
export interface KeyboardStateConfigs {
  /** No key down: entering it lets every held key go. */
  default: KeyboardConfig;
  /** Keys held down: the notes of the config sound - a key struck enters it, the last one let go leaves it. */
  playing: KeyboardConfig;
  /** Disabled: no key plays, the held ones are let go. */
  disabled: KeyboardConfig;
}

/** What pressed or let go a key. */
export type KeyboardSource = 'pointer' | 'key' | 'click' | 'api';

/** What keyboard-note carries. */
export interface KeyboardNoteDetail {
  /** the MIDI note number, 0 to 127 (60 = C4) */
  note: number;
  /** how hard it was struck, 1 to 127; 0 when it is let go */
  velocity: number;
  /** true when the key goes down, false when it is let go */
  on: boolean;
  /** what played it: a pointer, a computer key, a click without a press (assistive technology), the API */
  source: KeyboardSource;
}

/** per-element runtime (state lives on the element) */
type Runtime = {
  keys: HTMLElement;
  /** the notes down, and what holds each: a pointer id, a key code or the API */
  down: Map<number, string>;
  /** pointer id -> the note it holds (-1: off the keys, none) */
  pointers: Map<number, number>;
  /** key code -> note it holds */
  typed: Map<string, number>;
  highlight: Set<number>;
  octave: number;
  /** when a pointer last let a key go (an event timeStamp) - the click that follows is not a second strike */
  releasedAt: number;
};

/** a click this soon after a pointer let a key go is that release's click */
const CLICK_AFTER_RELEASE_MS = 500;

const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const BLACK = new Set([1, 3, 6, 8, 10]);
/** the computer keys, as semitones from C: the home row the white keys, the row above the black ones */
const COMPUTER_KEYS: Record<string, number> = {
  KeyA: 0,
  KeyW: 1,
  KeyS: 2,
  KeyE: 3,
  KeyD: 4,
  KeyF: 5,
  KeyT: 6,
  KeyG: 7,
  KeyY: 8,
  KeyH: 9,
  KeyU: 10,
  KeyJ: 11,
  KeyK: 12,
  KeyO: 13,
  KeyL: 14,
  KeyP: 15,
  Semicolon: 16,
};

const clampInt = (v: unknown, lo: number, hi: number, fallback: number): number => {
  const n = Number.parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};
const runtimeOf = (el: HTMLElement): Runtime => el._keyboard;
/** a note's name: the letter, a sharp sign for a black key, the octave (C4, F sharp 2) */
const nameOf = (n: number): string => `${NAMES[n % 12]}${Math.floor(n / 12) - 1}`;
const noteList = (v: unknown): number[] =>
  Array.isArray(v)
    ? [...new Set(v.map((n) => Math.round(Number(n))).filter((n) => Number.isFinite(n) && n >= 0 && n <= 127))]
    : [];
const keyOf = (el: HTMLElement, n: number): HTMLElement | undefined =>
  dfDollar(runtimeOf(el).keys).children<HTMLElement>(`[data-note="${n}"]`).get(0);
const disabledOf = (el: Element): boolean => el.getAttribute('aria-disabled') === 'true';

/** Tell the page about a key: down with its velocity, or let go. */
function tell(el: HTMLElement, note: number, velocity: number, on: boolean, source: KeyboardSource): void {
  // Fires when a key goes down (on: true, its velocity) and when it is let go (on: false).
  el.dispatchEvent(
    new CustomEvent<KeyboardNoteDetail>('keyboard-note', {
      bubbles: true,
      detail: { note, velocity: on ? velocity : 0, on, source },
    }),
  );
}

/** the state a set of held notes is in */
const landing = (el: HTMLElement): string =>
  disabledOf(el) ? 'disabled' : runtimeOf(el).down.size ? 'playing' : 'default';

/** record what the keys show now - the state a strike or a release lands in */
function record(el: HTMLElement): void {
  const rt = runtimeOf(el);
  keyboardApi.commit(el, landing(el), {
    notes: [...rt.down.keys()],
    highlight: [...rt.highlight],
    octave: rt.octave,
  });
}

/** Strike a key: down, told - a note already down stays as it is. */
function noteOn(el: HTMLElement, n: number, velocity: number, holder: string, source: KeyboardSource): boolean {
  const rt = runtimeOf(el);
  if (n < 0 || n > 127 || rt.down.has(n) || disabledOf(el)) return false;
  rt.down.set(n, holder);
  const key = keyOf(el, n);
  if (key) dfDollar(key).attr('data-down', '');
  tell(el, n, Math.max(1, Math.min(127, Math.round(velocity))), true, source);
  return true;
}

/** Let a key go: up, told. */
function noteOff(el: HTMLElement, n: number, source: KeyboardSource): boolean {
  const rt = runtimeOf(el);
  if (!rt.down.delete(n)) return false;
  const key = keyOf(el, n);
  if (key) dfDollar(key).attr('data-down', null);
  tell(el, n, 0, false, source);
  return true;
}

/** Let every key go (a lost focus, a disabled keyboard). */
function allOff(el: HTMLElement, source: KeyboardSource): void {
  const rt = runtimeOf(el);
  for (const n of rt.down.keys()) noteOff(el, n, source);
  rt.pointers.clear();
  rt.typed.clear();
}

/** the velocity a pointer strikes with: data-velocity (a number) for every strike, else by where it hits the key */
function velocityAt(el: HTMLElement, key: HTMLElement, y: number): number {
  const fixed = Number(el.getAttribute('data-velocity'));
  if (el.hasAttribute('data-velocity') && Number.isFinite(fixed)) return fixed;
  const r = key.getBoundingClientRect();
  return Math.max(20, Math.min(127, Math.round(30 + ((y - r.top) / Math.max(1, r.height)) * 97)));
}

/** Draw the keys: one per note from data-low, data-keys of them - white keys side by side, black keys over them. */
function renderKeys(el: HTMLElement): void {
  const rt = runtimeOf(el);
  const low = clampInt(el.getAttribute('data-low'), 0, 127, 48);
  const count = clampInt(el.getAttribute('data-keys'), 1, 128 - low, Math.min(25, 128 - low));
  const labels = el.getAttribute('data-labels');
  let white = 0;
  let markup = '';
  for (let n = low; n < low + count; n++) {
    const black = BLACK.has(n % 12);
    const at = black ? white - 0.5 : white;
    const label = labels === 'c' && n % 12 === 0 ? nameOf(n) : labels === 'all' && !black ? nameOf(n) : '';
    markup += `<button type="button" class="keyboard-key" data-note="${n}"${black ? ' data-black' : ''}${rt.down.has(n) ? ' data-down' : ''}${rt.highlight.has(n) ? ' data-highlight' : ''} style="--keyboard-i: ${at}" aria-label="${nameOf(n)}" tabindex="-1">${label ? `<span class="keyboard-key-label">${label}</span>` : ''}</button>`;
    if (!black) white++;
  }
  // a keyboard that starts on a black key starts half a key in
  rt.keys.style.setProperty('--keyboard-whites', String(Math.max(1, white)));
  rt.keys.style.setProperty('--keyboard-offset', BLACK.has(low % 12) ? '0.5' : '0');
  dfDollar(rt.keys).html(markup);
}

/** the markup of a state: the computer keys' octave and a disabled keyboard on the root */
function applyMarkup(el: Element, stateName: string, config: KeyboardConfig): void {
  const octave = clampInt(config.octave, -3, 3, 0);
  const shown = octave === 0 ? null : String(octave);
  if (el.getAttribute('data-octave') !== shown) dfDollar(el).attr('data-octave', shown);
  const disabled = stateName === 'disabled';
  if (disabledOf(el) !== disabled) dfDollar(el).attr('aria-disabled', disabled ? 'true' : null);
}

/** UI side of setState: the markup, the octave and highlight, then the held notes - pressed or let go to match. */
function triggerStateChange(el: HTMLElement, stateName: string, config: KeyboardConfig): void {
  applyMarkup(el, stateName, config);
  const rt = runtimeOf(el);
  if (!rt) return;
  rt.octave = clampInt(config.octave, -3, 3, 0);
  const lit = new Set(noteList(config.highlight));
  for (const n of new Set([...lit, ...rt.highlight])) {
    const key = keyOf(el, n);
    if (key && key.hasAttribute('data-highlight') !== lit.has(n))
      dfDollar(key).attr('data-highlight', lit.has(n) ? '' : null);
  }
  rt.highlight = lit;
  const notes = stateName === 'playing' ? noteList(config.notes) : [];
  for (const n of rt.down.keys()) if (!notes.includes(n)) noteOff(el, n, 'api');
  for (const n of notes) noteOn(el, n, 100, 'api', 'api');
  // where it landed: playing without a note is the default state
  const landed = landing(el);
  if (el.dataset.stateName !== landed) el.dataset.stateName = landed;
}

/** Registry-level API; pass the .keyboard element explicitly. Unknown names throw. */
export const keyboardApi = componentState({
  component: 'keyboard',
  states: keyboardStates,
  // the config is what the keys show: a state change keeps the highlight and octave unless it names others
  mergeConfig: true,
  apply: (el, state) => triggerStateChange(el, state.name, state.config as KeyboardConfig),
  // a strike or a release changes the held notes without setState
  read: (el, state) => {
    const rt = runtimeOf(el);
    if (!rt) return state;
    const config = state.config as KeyboardConfig;
    const notes = [...rt.down.keys()];
    const name = landing(el);
    if (
      name === state.name &&
      JSON.stringify(config.notes ?? []) === JSON.stringify(notes) &&
      (config.octave ?? 0) === rt.octave
    )
      return state;
    return { name, config: { ...state.config, notes, highlight: [...rt.highlight], octave: rt.octave } };
  },
  markup: (el, state) => applyMarkup(el, state.name, state.config as KeyboardConfig),
});

df$.keyboardApi = keyboardApi;
df$.keyboardStates = keyboardStates;

/** a key under a point of the keyboard, or none */
function keyAt(el: HTMLElement, x: number, y: number): HTMLElement | null {
  const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>('.keyboard-key');
  return hit && runtimeOf(el).keys.contains(hit) ? hit : null;
}

/** the computer keys: is a field being typed into? */
const typing = (t: EventTarget | null): boolean =>
  (t instanceof HTMLInputElement && !['range', 'checkbox', 'radio', 'button'].includes(t.type)) ||
  t instanceof HTMLTextAreaElement ||
  t instanceof HTMLSelectElement ||
  (t instanceof HTMLElement && t.isContentEditable);

function onKeyDown(el: HTMLElement, e: KeyboardEvent): void {
  const rt = runtimeOf(el);
  if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || disabledOf(el)) return;
  if (e.code === 'KeyZ' || e.code === 'KeyX') {
    e.preventDefault();
    if (e.repeat) return;
    keyboardApi.setState(el, landing(el), {
      octave: Math.max(-3, Math.min(3, rt.octave + (e.code === 'KeyZ' ? -1 : 1))),
    });
    return;
  }
  const step = COMPUTER_KEYS[e.code];
  if (step === undefined) return;
  e.preventDefault();
  if (e.repeat || rt.typed.has(e.code)) return;
  const n = 60 + 12 * rt.octave + step;
  if (noteOn(el, n, Number(el.getAttribute('data-velocity')) || 100, e.code, 'key')) {
    rt.typed.set(e.code, n);
    record(el);
  }
}

function onKeyUp(el: HTMLElement, e: KeyboardEvent): void {
  const rt = runtimeOf(el);
  const n = rt.typed.get(e.code);
  if (n === undefined) return;
  rt.typed.delete(e.code);
  if (rt.down.get(n) === e.code) noteOff(el, n, 'key');
  record(el);
}

function init() {
  dfDollar('.keyboard:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      const keys = dfDollar('<div class="keyboard-keys" data-ce-chrome></div>').get(0) as HTMLElement;
      dfDollar(el).append(keys);
      const rt: Runtime = {
        keys,
        down: new Map(),
        pointers: new Map(),
        typed: new Map(),
        highlight: new Set(),
        octave: clampInt(el.getAttribute('data-octave'), -3, 3, 0),
        releasedAt: -Infinity,
      };
      el._keyboard = rt;
      renderKeys(el);
      // el.store + el.api (AGENTS.md "State through stores"): $('#keys').api.setState('playing', { notes: [60, 64, 67] })
      bindComponent(el, keyboardApi, {
        name: disabledOf(el) ? 'disabled' : 'default',
        config: { notes: [], highlight: [], octave: rt.octave },
      });

      dfDollar(keys).on('pointerdown', (e: PointerEvent) => {
        const key = (e.target as Element).closest?.<HTMLElement>('.keyboard-key');
        if (!key || e.button !== 0 || disabledOf(el)) return;
        e.preventDefault();
        try {
          keys.setPointerCapture(e.pointerId);
        } catch {
          /* a pointer the browser no longer tracks: its release still lets the key go */
        }
        const n = Number(key.getAttribute('data-note'));
        rt.pointers.set(
          e.pointerId,
          noteOn(el, n, velocityAt(el, key, e.clientY), `p${e.pointerId}`, 'pointer') ? n : -1,
        );
        record(el);
      });
      // a finger sliding over the keys plays each key it reaches; over the gap between two keys the note goes on,
      // off the keys it stops - and the next key it reaches plays again
      dfDollar(keys).on('pointermove', (e: PointerEvent) => {
        const was = rt.pointers.get(e.pointerId);
        if (was === undefined) return;
        const key = keyAt(el, e.clientX, e.clientY);
        const n = key ? Number(key.getAttribute('data-note')) : -1;
        if (n === was) return;
        if (!key) {
          const r = keys.getBoundingClientRect();
          if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
        }
        if (was >= 0) noteOff(el, was, 'pointer');
        rt.pointers.set(e.pointerId, -1);
        if (key && noteOn(el, n, velocityAt(el, key, e.clientY), `p${e.pointerId}`, 'pointer'))
          rt.pointers.set(e.pointerId, n);
        record(el);
      });
      const up = (e: PointerEvent) => {
        const n = rt.pointers.get(e.pointerId);
        if (n === undefined) return;
        rt.pointers.delete(e.pointerId);
        if (n >= 0) noteOff(el, n, 'pointer');
        // a pointer let go: the click that follows it is not a second strike
        if (e.type === 'pointerup') rt.releasedAt = e.timeStamp;
        record(el);
      };
      dfDollar(keys).on('pointerup', up);
      dfDollar(keys).on('pointercancel', up);
      dfDollar(keys).on('lostpointercapture', up);
      // a key activated without a pointer press (assistive technology): struck and let go
      dfDollar(keys).on('click', (e: MouseEvent) => {
        const key = (e.target as Element).closest?.<HTMLElement>('.keyboard-key');
        if (!key || e.timeStamp - rt.releasedAt < CLICK_AFTER_RELEASE_MS || disabledOf(el)) return;
        const n = Number(key.getAttribute('data-note'));
        if (noteOn(el, n, 100, 'click', 'click')) noteOff(el, n, 'click');
        record(el);
      });

      // the computer keys: while the keyboard has focus, or on the whole page (data-computer-keys="global")
      const mode = el.getAttribute('data-computer-keys') ?? 'focus';
      if (mode === 'global') {
        // listeners on the page outlive the keyboard: the first event after it left the page removes them
        const gone = (): boolean => {
          if (el.isConnected) return false;
          dfDollar(document).off('keydown', down);
          dfDollar(document).off('keyup', up);
          dfDollar(globalThis as unknown as Window).off('blur', blur);
          return true;
        };
        // a key another keyboard (or anything else) already took is not played again
        const down = (e: KeyboardEvent) => {
          if (!gone() && !e.defaultPrevented) onKeyDown(el, e);
        };
        const up = (e: KeyboardEvent) => {
          if (!gone()) onKeyUp(el, e);
        };
        const blur = () => {
          if (gone()) return;
          allOff(el, 'key');
          record(el);
        };
        dfDollar(document).on('keydown', down);
        dfDollar(document).on('keyup', up);
        dfDollar(globalThis as unknown as Window).on('blur', blur);
      } else if (mode !== 'none') {
        if (!el.hasAttribute('tabindex')) dfDollar(el).attr('tabindex', '0');
        dfDollar(el).on('keydown', (e: KeyboardEvent) => onKeyDown(el, e));
        dfDollar(el).on('keyup', (e: KeyboardEvent) => onKeyUp(el, e));
        dfDollar(el).on('focusout', () => {
          for (const [code, n] of rt.typed) if (rt.down.get(n) === code) noteOff(el, n, 'key');
          rt.typed.clear();
          record(el);
        });
      }
      // another range: the keys drawn again
      new MutationObserver(() => {
        allOff(el, 'api');
        renderKeys(el);
        record(el);
      }).observe(el, { attributes: true, attributeFilter: ['data-low', 'data-keys', 'data-labels'] });
    });
}

/** the keyboard of a target: the .keyboard element or a selector of it */
const resolve = (target: string | HTMLElement): HTMLElement | undefined => {
  const el = typeof target === 'string' ? dfDollar(target).get(0) : target;
  const kb = el?.closest?.<HTMLElement>('.keyboard');
  return kb?._keyboard ? kb : undefined;
};

df$.keyboard = {
  /**
   * Strike a key, as a finger would - it sounds (keyboard-note) until release() lets it go.
   * @param target - the .keyboard element or a selector of it
   * @param note - the MIDI note number, 0 to 127 (60 = C4) - a note outside the keys drawn sounds too
   * @param velocity - how hard, 1 to 127 (default 100)
   * @returns true when the key went down, false when it was down already or the keyboard is disabled
   */
  press: (target: string | HTMLElement, note: number, velocity: number = 100): boolean => {
    const el = resolve(target);
    if (!el || !noteOn(el, Math.round(note), velocity, 'api', 'api')) return false;
    record(el);
    return true;
  },
  /**
   * Let a key go.
   * @param target - the .keyboard element or a selector of it
   * @param note - the MIDI note number
   * @returns true when the key was down
   */
  release: (target: string | HTMLElement, note: number): boolean => {
    const el = resolve(target);
    if (!el || !noteOff(el, Math.round(note), 'api')) return false;
    record(el);
    return true;
  },
  /**
   * Light keys from outside - the notes an instrument plays back, a scale, a chord to learn - without a sound.
   * @param target - the .keyboard element or a selector of it
   * @param notes - the MIDI note numbers to light; an empty array puts them all out
   * @returns the notes lit now
   */
  highlight: (target: string | HTMLElement, notes: number[]): number[] => {
    const el = resolve(target);
    if (!el) return [];
    keyboardApi.setState(el, landing(el), { highlight: noteList(notes) });
    return [...runtimeOf(el).highlight];
  },
  /**
   * The keys held down now.
   * @param target - the .keyboard element or a selector of it
   * @returns their MIDI note numbers, in the order they went down
   */
  held: (target: string | HTMLElement): number[] => {
    const el = resolve(target);
    return el ? [...runtimeOf(el).down.keys()] : [];
  },
  /**
   * A note's name, as the keys are named for assistive technology.
   * @param note - the MIDI note number (60 = C4)
   * @returns its name: the letter, a sharp sign (U+266F) for a black key, the octave - C4, F sharp 2
   */
  noteName: (note: number): string => nameOf(Math.max(0, Math.min(127, Math.round(note)))),
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
