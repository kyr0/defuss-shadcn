// -- LED ------------------------------------------------------
// A panel lamp: lit to a level - 0 is off, 1 full, a lamp that stands for several sources shows the share of them
// that are on - or flashing / pulsing once per period. The stylesheet draws it from its attributes (data-lit,
// --led-level, data-blink, --led-period), so authored markup shows without the runtime; the runtime adds the State
// API and df$.shadcn.led.
//
// Why CSS from attributes and no timer: a panel holds dozens of lamps, and a flashing one is an animation the browser
// runs on its own - a timer per lamp would cost script time every period and show nothing without the runtime.
// VERIFIED: (led.e2e "flash and pulse run a CSS animation", "attributes a page writes itself are the state") the
// lamp blinks with no script running, and getState() reads attributes the page wrote itself.

// Shared preamble (AGENTS.md "State API"); the implementation lives in core.js —
// build.ts rewrites this import into a df$.shadcn.shared binding in dist/.
import { defussGlobals, defussQuery, componentState, bindComponent } from '../../../shared/state-api.js';

const df$ = defussGlobals();
const dfDollar = defussQuery();

const ledStates = ['default', 'flash', 'pulse'];

/** The config every state takes. */
export interface LedConfig {
  /** how bright, 0 (off) to 1 (full) - while it flashes or pulses, the brightness at the peak */
  level?: number;
  /** the time of one flash or pulse in seconds (default 1) */
  period?: number;
}

/** setState() configs per state. */
export interface LedStateConfigs {
  /** Steady: lit to its level - a level of 0 is off. */
  default: LedConfig;
  /** Flashing: on at its level and off again, in equal halves of the period. */
  flash: LedConfig;
  /** Pulsing: rising to its level and falling back smoothly, once per period. */
  pulse: LedConfig;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const num = (v: unknown, fallback: number): number => {
  const n = typeof v === 'number' ? v : v === null || v === undefined || v === '' ? NaN : Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const round3 = (v: number): number => Math.round(v * 1000) / 1000;

/** the level the markup shows: data-lit (at --led-level, else 1), else 0 */
function levelOf(el: Element): number {
  if (!el.hasAttribute('data-lit')) return 0;
  return clamp(num((el as HTMLElement).style.getPropertyValue('--led-level').trim(), 1), 0, 1);
}

/** the period the markup shows: --led-period in s or ms, else 1 s */
function periodOf(el: Element): number {
  const raw = (el as HTMLElement).style.getPropertyValue('--led-period').trim();
  const ms = /^([\d.]+)ms$/.exec(raw);
  if (ms) return num(ms[1], 1000) / 1000;
  return num(raw.replace(/s$/, ''), 1);
}

/** the state the markup shows: data-blink names flash or pulse, else steady */
function stateOf(el: Element): { name: string; config: { level: number; period: number } } {
  const blink = el.getAttribute('data-blink');
  return {
    name: blink === 'flash' || blink === 'pulse' ? blink : 'default',
    config: { level: levelOf(el), period: periodOf(el) },
  };
}

/** the markup of a state: data-lit and --led-level for the level, data-blink and --led-period for the blinking */
function applyMarkup(el: Element, stateName: string, config: LedConfig): void {
  const host = el as HTMLElement;
  const level = round3(clamp(num(config.level, levelOf(el)), 0, 1));
  const period = Math.max(0.05, num(config.period, periodOf(el)));
  if (level > 0 && !el.hasAttribute('data-lit')) dfDollar(el).attr('data-lit', '');
  if (level === 0 && el.hasAttribute('data-lit')) dfDollar(el).attr('data-lit', null);
  const shown = host.style.getPropertyValue('--led-level').trim();
  if (level > 0 && level < 1) {
    if (shown !== String(level)) host.style.setProperty('--led-level', String(level));
  } else if (shown) host.style.removeProperty('--led-level');
  const blink = stateName === 'flash' || stateName === 'pulse' ? stateName : null;
  if (el.getAttribute('data-blink') !== blink) dfDollar(el).attr('data-blink', blink);
  const p = host.style.getPropertyValue('--led-period').trim();
  if (blink && period !== 1) {
    if (p !== `${round3(period)}s`) host.style.setProperty('--led-period', `${round3(period)}s`);
  } else if (p) host.style.removeProperty('--led-period');
  if (!host.getAttribute('style')) dfDollar(el).attr('style', null);
}

/** Registry-level API; pass the .led element explicitly. Unknown names throw. */
/** The one function that changes the DOM for a state: the lamp's markup of the state. */
function triggerStateChange(el: HTMLElement, stateName: string, config: LedConfig): void {
  applyMarkup(el, stateName, config);
}

export const ledApi = componentState({
  component: 'led',
  states: ledStates,
  // the config is the lamp's level and period: a state change keeps them unless it names others
  mergeConfig: true,
  apply: (el, state) => triggerStateChange(el, state.name, state.config as LedConfig),
  // a page may write the attributes itself: the markup is the state
  read: (el, state) => {
    const shown = stateOf(el);
    const config = state.config as LedConfig;
    if (shown.name === state.name && config.level === shown.config.level && config.period === shown.config.period)
      return state;
    return { name: shown.name, config: { ...state.config, ...shown.config } };
  },
  markup: (el, state) => applyMarkup(el, state.name, state.config as LedConfig),
});

df$.ledApi = ledApi;
df$.ledStates = ledStates;

function init() {
  dfDollar('.led:not([data-init])')
    .toArray()
    .forEach((el: HTMLElement) => {
      el.dataset.init = '';
      // el.store + el.api (AGENTS.md "State through stores"): $('#arp-led').api.setState('flash', { period: 0.5 })
      bindComponent(el, ledApi, stateOf(el));
    });
}

/** the lamps of a target: a .led, or the .led elements inside it (a .led-list), or a selector of either */
const lampsOf = (target: string | HTMLElement): HTMLElement[] => {
  const els = (typeof target === 'string' ? dfDollar(target).toArray() : target ? [target] : []) as HTMLElement[];
  return els.flatMap((el) => (el.matches?.('.led') ? [el] : (dfDollar(el).find('.led').toArray() as HTMLElement[])));
};

df$.led = {
  /**
   * A lamp's level, or set it - the state (steady, flashing, pulsing) stays.
   * @param target - the .led element or a selector of it
   * @param level - 0 (off) to 1 (full); leave it out to read
   * @returns the level now; NaN for an unknown element
   */
  level: (target: string | HTMLElement, level?: number): number => {
    const el = lampsOf(target)[0];
    if (!el) return NaN;
    if (level !== undefined) ledApi.setState(el, el.dataset.stateName || 'default', { level });
    return levelOf(el);
  },
  /**
   * Light one lamp of a row or column and put the others out - the LEDs beside a selector button that show which
   * waveform, range or mode it picked.
   * @param target - the element that holds the lamps (a .led-list), or a selector of it
   * @param index - the lamp to light, counted from 0 in document order; -1 or null lights none
   * @returns the index lit, -1 when none is
   */
  select: (target: string | HTMLElement, index: number | null): number => {
    const lamps = typeof target === 'string' ? lampsOf(dfDollar(target).get(0) as HTMLElement) : lampsOf(target);
    const at = index === null || !Number.isInteger(index) || index < 0 || index >= lamps.length ? -1 : index;
    lamps.forEach((el, i) => ledApi.setState(el, 'default', { level: i === at ? 1 : 0 }));
    return at;
  },
};

init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });
