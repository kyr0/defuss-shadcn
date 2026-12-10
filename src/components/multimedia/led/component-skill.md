---
name: LED
type: ATM
section: multimedia
why: A <span> the stylesheet lights from its attributes (data-lit, --led-level, data-blink) - authored markup shows without the runtime; the runtime adds the State API, so a page drives a lamp by level, flash or pulse without knowing how it is drawn.
when: The lamps of an instrument or a device panel - a button's lamp, the LEDs beside a selector, a tempo light, a clip or signal indicator. A status word is the Badge, a status dot beside a name the Indicator.
where: dist/components/led/led.css + dist/components/led/led.js
supportedStates: default, flash, pulse
---

# Pattern: LED

## Native basis

A `<span class="led">`: no element of its own, a lamp drawn by CSS - a dot (or a bar) mixed from its off colour to
its lit colour by its level, with a glow as bright as the level. `data-lit` lights it, `--led-level` dims it,
`data-blink` flashes or pulses it once per `--led-period`. The runtime only adds the State API and
`df$.shadcn.led`; without it the authored attributes still show.

## Native Web APIs
- [`color-mix()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix) - the lamp between off and lit, by its level
- [`@property`](https://developer.mozilla.org/en-US/docs/Web/CSS/@property) - a registered blink factor, so a pulse fades smoothly
- [CSS animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations) - flash and pulse without a timer
- [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) - a blinking lamp shows steadily lit
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast)

## Structure

```html
<span class="led" data-lit></span>
<span class="led" data-lit style="--led-level: 0.5"></span>
<span class="led" data-lit data-blink="flash" style="--led-period: 0.5s"></span>
```

A row or column of labelled lamps - the LEDs beside a selector button:

```html
<ul class="led-list">
  <li><span class="led" data-lit></span>Saw</li>
  <li><span class="led"></span>Square</li>
  <li><span class="led"></span>Triangle</li>
</ul>
```

| Part | Does |
|---|---|
| `.led` | The lamp |
| `data-lit` | Lit - at `--led-level` (0 to 1), else fully; without it the lamp is out |
| `data-blink="flash"` / `"pulse"` | On and off in equal halves / rising and falling smoothly, once per `--led-period` (default 1s) |
| `.led-list` | A column of labelled lamps (`data-orientation="horizontal"`: a row) |

## Variants

| Attribute | Does |
|---|---|
| `data-variant="jl8000"` | JL-8000: a small round red lamp with a glow, dark red when out |
| `data-variant="vaccine-b"` | Vaccine B: a round yellow lamp in a dark rim |
| `data-variant="ls101"` | LS-101: a flat orange-red bar in a dark frame |
| `data-shape="bar"` / `"square"` | A bar twice as wide as high / a square dot |
| `data-color` | `amber`, `yellow`, `green`, `blue`, `white`, `primary`, `chart-1` ... `chart-5` (default red) |

A look set on any element around the lamp - a [Synth Panel](../synth-panel/component-skill.md), a
[Haptic Button](../haptic-button/component-skill.md) - applies to every lamp inside that has no `data-variant` of
its own.

## Sizes

| Size | Lamp |
|---|---|
| `data-size="sm"` | 0.375rem |
| default | 0.5rem |
| `data-size="lg"` | 0.75rem |

`--led-size`, `--led-glow`, `--led-color` and `--led-off` set them freely.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `.led` | none | A lamp is decoration: what it shows belongs in text - a button's `aria-pressed`, a label beside it, a status message. Give a lamp that stands alone `role="img"` and an `aria-label` that names what it means |

## States

| State | Meaning |
|---|---|
| `default` | Steady: lit to its level - a level of 0 is off. |
| `flash` | Flashing: on at its level and off again, in equal halves of the period. |
| `pulse` | Pulsing: rising to its level and falling back smoothly, once per period. |

Every state takes `{ level, period }`, merged into the current config: the level from 0 (off) to 1 (full) - while it
blinks, the brightness at the peak - and the period in seconds. A lamp that stands for several sources shows the
share of them that are on as its level. `getState()` reads the markup, so attributes a page writes itself are the
state too.

```js
const lamp = document.querySelector('#arp-lamp');
lamp.api.setState('flash', { level: 1, period: 0.5 });
df$.shadcn.led.level(lamp, 0.25);
df$.shadcn.led.select('#wave-leds', 2);
```

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type LedState = 'default' | 'flash' | 'pulse'</code> - `setState(name, config)` takes the config of the state it names (`LedStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | Steady: lit to its level - a level of 0 is off. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>level?</code></td><td><code>number</code></td><td>how bright, 0 (off) to 1 (full) - while it flashes or pulses, the brightness at the peak</td></tr><tr><td><code>period?</code></td><td><code>number</code></td><td>the time of one flash or pulse in seconds (default 1)</td></tr></table> |
| `flash` | Flashing: on at its level and off again, in equal halves of the period. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>level?</code></td><td><code>number</code></td><td>how bright, 0 (off) to 1 (full) - while it flashes or pulses, the brightness at the peak</td></tr><tr><td><code>period?</code></td><td><code>number</code></td><td>the time of one flash or pulse in seconds (default 1)</td></tr></table> |
| `pulse` | Pulsing: rising to its level and falling back smoothly, once per period. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>level?</code></td><td><code>number</code></td><td>how bright, 0 (off) to 1 (full) - while it flashes or pulses, the brightness at the peak</td></tr><tr><td><code>period?</code></td><td><code>number</code></td><td>the time of one flash or pulse in seconds (default 1)</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends LedState&gt;(name: S, config?: LedStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>LedStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: LedState; config: LedStateConfigs[LedState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.ledApi.setState&lt;S extends LedState&gt;(el: HTMLElement, name: S, config?: LedStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>LedStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.ledApi.getState(el: HTMLElement): { name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.ledApi.render(state: { name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: LedState; config: LedStateConfigs[LedState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.ledApi.store(el: HTMLElement): Store&lt;{ name: LedState; config: LedStateConfigs[LedState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: LedState; config: LedStateConfigs[LedState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.ledApi.commit&lt;S extends LedState&gt;(el: HTMLElement, name: S, config?: LedStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>LedStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.ledStates: LedState[]</code> | The declared states, 'default' first: <code>default</code>, <code>flash</code>, <code>pulse</code>. |

### `df$.shadcn.led`

| Member | Description |
|---|---|
| <code>level(target: string \| HTMLElement, level?: number): number</code> | A lamp's level, or set it - the state (steady, flashing, pulsing) stays. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .led element or a selector of it</td></tr><tr><td><code>level?</code></td><td><code>number</code></td><td>0 (off) to 1 (full); leave it out to read</td></tr></table> <b>Returns</b> <code>number</code> - the level now; NaN for an unknown element |
| <code>select(target: string \| HTMLElement, index: number \| null): number</code> | Light one lamp of a row or column and put the others out - the LEDs beside a selector button that show which waveform, range or mode it picked. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the element that holds the lamps (a .led-list), or a selector of it</td></tr><tr><td><code>index</code></td><td><code>number \| null</code></td><td>the lamp to light, counted from 0 in document order; -1 or null lights none</td></tr></table> <b>Returns</b> <code>number</code> - the index lit, -1 when none is |

### Types

| Type | Description |
|---|---|
| `LedConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>level?</code></td><td><code>number</code></td><td>how bright, 0 (off) to 1 (full) - while it flashes or pulses, the brightness at the peak</td></tr><tr><td><code>period?</code></td><td><code>number</code></td><td>the time of one flash or pulse in seconds (default 1)</td></tr></table> |

## Notes

- Flash and pulse run in CSS - a hundred blinking lamps cost no timer. Under `prefers-reduced-motion: reduce` a
  blinking lamp shows steadily lit at its level.
- A lamp inside a latching [Haptic Button](../haptic-button/component-skill.md) (or beside it in its cell) lights
  while the button is on.
- `df$.shadcn.led.select(list, index)` lights one lamp of a `.led-list` and puts the others out - a selector
  button's LEDs.
