---
name: Haptic Button
type: MOL
section: multimedia
why: A native <button> held, not clicked - the runtime captures the pointer and Space / Enter, so a page hears every press AND its release (a shift key, a button held while another is pressed); aria-pressed makes it a latching toggle, data-haptic adds an opt-in vibration.
when: The tactile keys of an instrument or device panel - buttons that act while held, momentary or latching, with a lamp and a printed label. An ordinary action is the Button, an on / off setting the Switch or Toggle.
where: dist/components/haptic-button/haptic-button.css + dist/components/haptic-button/haptic-button.js
supportedStates: default, pressed, disabled
---

# Pattern: Haptic Button

## Native basis

`<button type="button" class="haptic-button">`: focusable, named by its text, `aria-label` or a `<label for>`,
disabled by `disabled`. The runtime makes it a key that is held: a pointer press captures the pointer (a release
always follows, wherever the finger goes; a cancelled pointer releases too), Space and Enter press it while they are
down (no key repeat), a lost focus lets a held key go. A button with `aria-pressed` latches: each press toggles it.
A click that has no press of its own - its label, `element.click()`, assistive technology - is a press and its
release.

## Native Web APIs
- [`<button>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button) - focus, name, disabled
- [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) + [`setPointerCapture()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) - a release for every press
- [`aria-pressed`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-pressed) - a latching toggle button
- [`navigator.vibrate()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate) - an opt-in tap on devices that vibrate
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - a lamp beside a latching button follows it
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast), [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [WAI-ARIA Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) - Space and Enter

## Structure

```html
<span class="haptic-button-cell">
  <span class="led"></span>
  <button type="button" class="haptic-button" id="hb-shift"></button>
  <label class="haptic-button-label" for="hb-shift">Shift</label>
</span>
```

A latching button with its lamp in the key, and buttons set edge to edge under a legend:

```html
<button type="button" class="haptic-button" aria-pressed="false" aria-label="Hold"><span class="led" data-shape="bar"></span></button>

<div class="haptic-button-group" role="group" aria-label="Arpeggio">
  <span class="haptic-button-cell"><span class="led"></span><button type="button" class="haptic-button" id="hb-up"></button><label class="haptic-button-label" for="hb-up">Up</label></span>
  <span class="haptic-button-cell"><span class="led"></span><button type="button" class="haptic-button" id="hb-down"></button><label class="haptic-button-label" for="hb-down">Down</label></span>
  <span class="haptic-button-group-legend">Arpeggio</span>
</div>
```

| Part | Does |
|---|---|
| `button.haptic-button` | The key - `disabled`, `aria-pressed` (a latching button), `data-haptic` (vibrate on a press, the ms, default 12) |
| `.led` | Its lamp - an [LED](../led/component-skill.md) in the key (at its top) or beside it in the cell |
| `.haptic-button-cell` | The key with its lamp and label, stacked |
| `.haptic-button-label` | Its printed label - a `<label for>` the button names it |
| `.haptic-button-group` | Keys set edge to edge; `.haptic-button-group-legend` the legend under them |
| `data-pressed` | Written by the runtime while the key is held |

## Variants

| Attribute | Does |
|---|---|
| `data-variant="jl8000"` | JL-8000: a low black key, its lamp a bar in it, its label printed above |
| `data-variant="vaccine-b"` | Vaccine B: a flat black key with its lamp above, set edge to edge |
| `data-variant="ls101"` | LS-101: a light cap in a dark frame, its lamp above |

A look set on the cell, a group or any element around them - a [Synth Panel](../synth-panel/component-skill.md) -
applies to every key and lamp inside that has no `data-variant` of its own.

## Sizes

| Size | Key |
|---|---|
| `data-size="sm"` | 2rem x 1.125rem |
| default | 2.5rem x 1.5rem |
| `data-size="lg"` | 3.25rem x 2rem |

`--haptic-button-width` and `--haptic-button-height` set them freely.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `button.haptic-button` | `button` (native) | Named by its text, `aria-label` or the cell's `<label for>` |
| `button.haptic-button` | `aria-pressed` | A latching button: `true` / `false`, toggled by each press |
| keys | Space, Enter | Held while down - the press when it goes down, the release when it comes up |
| `.led` | none | The lamp is decoration; a latching button's state is its `aria-pressed` |

## States

| State | Meaning |
|---|---|
| `default` | Up: at rest - a press enters `pressed`, the release comes back here. |
| `pressed` | Held down: entering it presses the button (the press is told), leaving it releases it. |
| `disabled` | The button is disabled: no press, no keys. A button authored `disabled` starts here. |

Every state takes `{ on }`: a latching button's value (`aria-pressed`) - `null` for a momentary one. A press told
by `haptic-button-change` carries `pressed`, `on` and its `source`.

```js
const shift = document.querySelector('#hb-shift');
shift.addEventListener('haptic-button-change', (e) => console.log(e.detail.pressed ? 'down' : 'up'));
shift.api.setState('pressed');
shift.api.setState('default');
```

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type HapticButtonState = 'default' | 'pressed' | 'disabled'</code> - `setState(name, config)` takes the config of the state it names (`HapticButtonStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | Up: at rest - a press enters pressed, the release comes back here. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>on?</code></td><td><code>boolean \| null</code></td><td>a latching button's value (its aria-pressed): true on, false off; a momentary button reports null</td></tr></table> |
| `pressed` | Held down: entering it presses the button (the press is told), leaving it releases it. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>on?</code></td><td><code>boolean \| null</code></td><td>a latching button's value (its aria-pressed): true on, false off; a momentary button reports null</td></tr></table> |
| `disabled` | Disabled: the button is disabled - no press, no keys. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>on?</code></td><td><code>boolean \| null</code></td><td>a latching button's value (its aria-pressed): true on, false off; a momentary button reports null</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends HapticButtonState&gt;(name: S, config?: HapticButtonStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>HapticButtonStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.hapticButtonApi.setState&lt;S extends HapticButtonState&gt;(el: HTMLElement, name: S, config?: HapticButtonStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>HapticButtonStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.hapticButtonApi.getState(el: HTMLElement): { name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.hapticButtonApi.render(state: { name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.hapticButtonApi.store(el: HTMLElement): Store&lt;{ name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: HapticButtonState; config: HapticButtonStateConfigs[HapticButtonState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.hapticButtonApi.commit&lt;S extends HapticButtonState&gt;(el: HTMLElement, name: S, config?: HapticButtonStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>HapticButtonStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.hapticButtonStates: HapticButtonState[]</code> | The declared states, 'default' first: <code>default</code>, <code>pressed</code>, <code>disabled</code>. |

### `df$.shadcn.hapticButton`

| Member | Description |
|---|---|
| <code>pressed(target: string \| HTMLElement): boolean</code> | Whether the button is held down now. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .haptic-button element or a selector of it</td></tr></table> <b>Returns</b> <code>boolean</code> - true while it is pressed; false for an unknown element |
| <code>on(target: string \| HTMLElement, on?: boolean): boolean \| null</code> | A latching button's value, or set it (no press is told - the page sets what the instrument reports). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .haptic-button element or a selector of it</td></tr><tr><td><code>on?</code></td><td><code>boolean</code></td><td>true on, false off; leave it out to read</td></tr></table> <b>Returns</b> <code>boolean \| null</code> - the value now; null for a momentary button or an unknown element |

### Events

| Event | Description |
|---|---|
| `haptic-button-change` | Fires on every press and every release - detail.pressed says which, detail.on a latching button's value. <code>detail</code>: <code>HapticButtonChangeDetail</code> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>pressed</code></td><td><code>boolean</code></td><td>true when the button goes down, false when it is released</td></tr><tr><td><code>on</code></td><td><code>boolean \| null</code></td><td>a latching button's value after the press, null for a momentary button</td></tr><tr><td><code>source</code></td><td><code>HapticButtonSource</code></td><td>what pressed or released it: a pointer, Space / Enter, a click without a press (a label, element.click()), setState</td></tr></table> |

### Types

| Type | Description |
|---|---|
| `HapticButtonChangeDetail` | What haptic-button-change carries. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>pressed</code></td><td><code>boolean</code></td><td>true when the button goes down, false when it is released</td></tr><tr><td><code>on</code></td><td><code>boolean \| null</code></td><td>a latching button's value after the press, null for a momentary button</td></tr><tr><td><code>source</code></td><td><code>HapticButtonSource</code></td><td>what pressed or released it: a pointer, Space / Enter, a click without a press (a label, element.click()), setState</td></tr></table> |
| `HapticButtonConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>on?</code></td><td><code>boolean \| null</code></td><td>a latching button's value (its aria-pressed): true on, false off; a momentary button reports null</td></tr></table> |
| `HapticButtonSource` | Where a press or a release came from. = <code>'pointer' \| 'key' \| 'click' \| 'api'</code> |

## Notes

- Why held and not clicked: an instrument's panel acts while a key is down - a shift key changes what the others do,
  a key held with another starts a function, an emulated panel scan must see a real key. `click` alone has no
  release.
- `data-haptic` is opt-in: a short vibration on the press where the device has one (`navigator.vibrate`; desktop
  browsers and iOS have none). Use it for keys a finger plays, not for every control of a page.
- The lamp of a latching button lights while it is on (CSS); a page that drives the lamp itself - the instrument
  decides - uses a momentary button and the [LED](../led/component-skill.md)'s API.
