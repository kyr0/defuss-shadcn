---
name: Fader
type: ATM
section: multimedia
why: A native range input standing in a slot - the form value, the keys and the accessible slider stay the browser's; the stylesheet makes the track the slot and the thumb the cap, the runtime writes the readout, turns printed choices into buttons and tells the page as the Knob does.
when: The sliders of a mixer, a synthesizer's envelope or a two- / three-way switch on a panel - a value moved along a slot with its scale printed beside it. A rotary control is the Knob, a plain form slider the Slider.
where: dist/components/fader/fader.css + dist/components/fader/fader.js
supportedStates: default, adjusting, disabled
---

# Pattern: Fader

## Native basis

`<input type="range" class="fader-input">` inside a `<div class="fader">`, upright by `writing-mode: vertical-lr`
(the minimum at the bottom). The input keeps the value (`min`, `max`, `step`, `value`, `name`): a form submits it, a
reset restores it, `<label for>` names it, the arrow keys move it, assistive technology reads it as a slider with the
readout's text as `aria-valuetext`. The marks of the scale are a gradient behind the slot; printed values and a
switch's choices sit beside it.

## Native Web APIs
- [`<input type="range">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range) - the value, its range and step, the keys, the form
- [`writing-mode`](https://developer.mozilla.org/en-US/docs/Web/CSS/writing-mode) - an upright range, the minimum at the bottom
- [`::-webkit-slider-thumb`](https://developer.mozilla.org/en-US/docs/Web/CSS/::-webkit-slider-thumb) / [`::-moz-range-thumb`](https://developer.mozilla.org/en-US/docs/Web/CSS/::-moz-range-thumb) - the cap
- [`<output>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output) - the readout
- [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) - the readout in the page's locale
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast), [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [WAI-ARIA Slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) - the keys

## Structure

```html
<div class="fader" data-default="64">
  <label class="fader-label" for="fd-cutoff">Cutoff</label>
  <span class="fader-scale" aria-hidden="true"><span>10</span><span>5</span><span>0</span></span>
  <input class="fader-input" type="range" id="fd-cutoff" name="cutoff" min="0" max="127" step="1" value="64" />
  <output class="fader-value" for="fd-cutoff">64</output>
</div>
```

A three-way switch with its printed choices:

```html
<div class="fader" data-ticks="none" data-reverse>
  <label class="fader-label" for="fd-pwm">PWM</label>
  <input class="fader-input" type="range" id="fd-pwm" min="0" max="2" step="1" value="1" />
  <span class="fader-choices" aria-hidden="true">
    <button type="button" tabindex="-1" data-value="0">LFO</button>
    <button type="button" tabindex="-1" data-value="1">Man</button>
    <button type="button" tabindex="-1" data-value="2">Env</button>
  </span>
</div>
```

| Part | Does |
|---|---|
| `.fader` | The fader: its size, ticks, format, colour and look as `data-*` |
| `.fader-label` | Its name - a `<label for>` the input |
| `input.fader-input` | The value: `min`, `max`, `step`, `value`, `name`, `disabled` |
| `.fader-scale` | Printed values beside the slot, top to bottom - lying down under it, left to right; decoration |
| `.fader-choices` | A switch's positions: a button per `data-value` - a click sets it, the one that is on gets `data-on` |
| `output.fader-value` | The value as the fader writes it - a choice's name, else the number in its format and unit |
| `.fader-editor` | A [Number Input](../../forms-inputs/number-input/component-skill.md) (`data-size="xs"`) the runtime lays over the label or the readout while a value is typed in - load `number-input.css` with the fader |

## Variants

| Attribute | Does |
|---|---|
| `data-variant="jl8000"` | JL-8000: a black slot ringed in blue-grey, a dark cap with a white stripe, marks on its right |
| `data-variant="vaccine-b"` | Vaccine B: a black slot, a ribbed black cap with a white line, white dots both sides |
| `data-variant="ls101"` | LS-101: a dark slot in a grey ring, a tall cap with a coloured stripe, light marks both sides |
| `data-color` | The cap's stripe: `orange`, `green`, `yellow`, `red`, `primary` |
| `data-orientation="horizontal"` | Lying down: the length across, the minimum at the left - a crossfader, a pan, a two- or three-way switch; the scale under the slot, a look's cap turned with it |
| `data-reverse` | The minimum at the top (a switch printed top to bottom); lying down, at the right |
| `data-ticks="none"` | No marks; `--fader-ticks` sets how many (default 11) |
| `data-readout="hover"` | The readout only while the fader is pointed at, focused or moved |
| `data-format` | `signed` (+3, -2) or `percent` of the range; `data-unit`, `data-decimals` |
| `data-default` | The value a reset goes back to (double click, Delete) - default the input's authored value |

A look set on any element around the fader - a [Synth Panel](../synth-panel/component-skill.md) - applies to every
fader inside that has no `data-variant` of its own.

## Sizes

| Size | Slot |
|---|---|
| `data-size="sm"` | 5rem |
| default | 8rem |
| `data-size="lg"` | 12rem |

`--fader-length`, `--fader-cap-width`, `--fader-cap-height` and `--fader-track` set them freely.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `input.fader-input` | `slider` (native) | Named by its `<label for>` or `aria-label`; vertical by its writing mode |
| `input.fader-input` | `aria-valuetext` | The readout's text ("+3 dB", a choice's name) - kept by the runtime |
| `.fader-choices` | `aria-hidden="true"` | Its buttons are a pointer's shortcut (`tabindex="-1"`); the input takes the keys |
| keys | Up / Right, Down / Left, Page Up / Down, Home / End | The range's own keys |
| keys | Delete / Backspace | Back to the default |

## States

| State | Meaning |
|---|---|
| `default` | At rest: the cap shows the value, the readout writes it. |
| `adjusting` | Being moved: a drag of the cap enters it and returns to `default` when it ends - a hover readout shows. |
| `disabled` | The input is disabled: no drag, no keys, and a form leaves it out. An input authored `disabled` starts here. |

Every state takes `{ value }`, merged into the current config: the value, settled on the range and step.
`getState()` reports the live value - also one a drag or a key set.

```js
const cutoff = document.querySelector('#fd-cutoff').closest('.fader');
cutoff.api.setState('default', { value: 100 });
cutoff.addEventListener('fader-change', (e) => console.log(e.detail.value, e.detail.committed));
```

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type FaderState = 'default' | 'adjusting' | 'disabled'</code> - `setState(name, config)` takes the config of the state it names (`FaderStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | At rest: the cap shows the value, the readout writes it. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, between the input's min and max and on its step; getState() reports the live one</td></tr></table> |
| `adjusting` | Being moved: a drag of the cap enters it and returns to default when it ends - a hover readout shows. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, between the input's min and max and on its step; getState() reports the live one</td></tr></table> |
| `disabled` | Disabled: the input is disabled - no drag, no keys, and a form leaves it out. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, between the input's min and max and on its step; getState() reports the live one</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends FaderState&gt;(name: S, config?: FaderStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>FaderStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: FaderState; config: FaderStateConfigs[FaderState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.faderApi.setState&lt;S extends FaderState&gt;(el: HTMLElement, name: S, config?: FaderStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>FaderStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.faderApi.getState(el: HTMLElement): { name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.faderApi.render(state: { name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: FaderState; config: FaderStateConfigs[FaderState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.faderApi.store(el: HTMLElement): Store&lt;{ name: FaderState; config: FaderStateConfigs[FaderState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: FaderState; config: FaderStateConfigs[FaderState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.faderApi.commit&lt;S extends FaderState&gt;(el: HTMLElement, name: S, config?: FaderStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>FaderStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.faderStates: FaderState[]</code> | The declared states, 'default' first: <code>default</code>, <code>adjusting</code>, <code>disabled</code>. |

### `df$.shadcn.fader`

| Member | Description |
|---|---|
| <code>value(target: string \| HTMLElement, value?: number): number</code> | The fader's value, or set it (settled on the range and step, the change told). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .fader element, its input, or a selector of either</td></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value to set; leave it out to read</td></tr></table> <b>Returns</b> <code>number</code> - the value now; NaN for an unknown element |
| <code>reset(target: string \| HTMLElement): number</code> | Back to the default value (data-default, else the input's authored value) - what a double click on the cap does. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .fader element, its input, or a selector of either</td></tr></table> <b>Returns</b> <code>number</code> - the value now; NaN for an unknown element |

### Events

| Event | Description |
|---|---|
| `fader-change` | Fires when the value changes - while the cap is dragged (committed: false) and when a change is done. <code>detail</code>: <code>FaderChangeDetail</code> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value</code></td><td><code>number</code></td><td>the value</td></tr><tr><td><code>position</code></td><td><code>number</code></td><td>its position in the range, 0 (min) to 1 (max)</td></tr><tr><td><code>text</code></td><td><code>string</code></td><td>the value as the readout writes it ("64", "+3 dB", or a choice's name)</td></tr><tr><td><code>committed</code></td><td><code>boolean</code></td><td>true when the change is done (a drag ended, a key, a choice, a reset, setState), false while a drag goes on</td></tr></table> |

### Types

| Type | Description |
|---|---|
| `FaderChangeDetail` | What fader-change carries. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value</code></td><td><code>number</code></td><td>the value</td></tr><tr><td><code>position</code></td><td><code>number</code></td><td>its position in the range, 0 (min) to 1 (max)</td></tr><tr><td><code>text</code></td><td><code>string</code></td><td>the value as the readout writes it ("64", "+3 dB", or a choice's name)</td></tr><tr><td><code>committed</code></td><td><code>boolean</code></td><td>true when the change is done (a drag ended, a key, a choice, a reset, setState), false while a drag goes on</td></tr></table> |
| `FaderConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, between the input's min and max and on its step; getState() reports the live one</td></tr></table> |

## Notes

- `fader-change` carries the same detail as the Knob's `knob-change` (`value`, `position`, `text`, `committed`), so
  a page handles both alike; the input's own `input` and `change` events fire too.
- A drag moves the native thumb: grab the cap, or click the slot to jump there (the browser's range behaviour).
- A double click on the cap or Delete resets the value to `data-default`.
- A double click on the label or the readout opens the editor in its place; Enter on the fader opens it over the
  readout (without one, over the label). It carries the fader's range, step and `data-unit` - a percent fader is
  typed in percent of its range. Enter or leaving the field sets the value, settled on the range and step; Escape
  keeps the old one. A switch with printed choices has no editor: a click on a choice sets it. In a synth look the
  editor is narrow and dark.
