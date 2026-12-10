---
name: Ribbon
type: ATM
section: multimedia
why: A touch strip over a native range input - the value, its keys and the accessible slider stay the browser's; the runtime follows a finger along the strip (absolute or relative), returns the value to rest on release unless the ribbon holds, and tells the page.
when: A ribbon controller - pitch, a filter or an effect swept by sliding a finger along a strip, held or springing back. A value that stays where it is set is the Fader, a two-axis spring-back control the Lever.
where: dist/components/ribbon/ribbon.css + dist/components/ribbon/ribbon.js
supportedStates: default, touching, disabled
---

# Pattern: Ribbon

## Native basis

A `<div class="ribbon">` around an `<input type="range" class="ribbon-input">`: the value, its range, its step and
its name - its authored `value` is the rest. The runtime lays `.ribbon-track` over the strip (a mark at rest, the
marker at the value) and follows a finger: absolute, the value is where the finger is; relative (`data-mode`), the
value moves by as far as the finger slides from where it landed. Let go - or a key let go - the value returns to rest,
unless the ribbon holds (`data-hold`): then it stays until the hold is let go.

## Native Web APIs
- [`<input type="range">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range) - the value, its range and step, the keys, the form
- [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) + [`setPointerCapture()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) - a finger followed wherever it goes, a release for every touch
- [`MutationObserver`](https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver) - a hold let go returns the value to rest
- [`@media (scripting)`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/scripting) - the plain range without scripting
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast), [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [WAI-ARIA Slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) - the keys

## Structure

```html
<div class="ribbon" data-mode="relative">
  <input class="ribbon-input" type="range" name="ribbon" min="-1" max="1" step="any" value="0" aria-label="Ribbon" />
</div>
```

| Part | Does |
|---|---|
| `.ribbon` | The strip - `data-mode`, `data-hold`, `data-orientation`, its size and look |
| `input.ribbon-input` | The value - its authored `value` is the rest |
| `.ribbon-track` | Drawn by the runtime: the rest mark and the marker (`--ribbon-rest`, `--ribbon-p`: 0 to 1 along the strip) |

## Variants

| Attribute | Does |
|---|---|
| `data-variant="jl8000"` | JL-8000: a ribbed dark blue strip, an orange marker |
| `data-variant="vaccine-b"` | Vaccine B: a black rubber strip, a yellow marker |
| `data-variant="ls101"` | LS-101: a dark slot in the aluminium, an amber marker |
| `data-mode="absolute"` | The value where the finger is (default) |
| `data-mode="relative"` | The value moves by as far as the finger slides from where it landed - no jump on touch |
| `data-hold` | The value stays when the finger lets go; removing it returns the value to rest |
| `data-orientation="vertical"` | Upright, the minimum at the bottom - a look's ribs and shading turn with the strip |

A look set on any element around the strip - a [Synth Panel](../synth-panel/component-skill.md) - applies when the
ribbon has no `data-variant` of its own.

## Sizes

| Size | Strip |
|---|---|
| `data-size="sm"` | 9rem x 1.25rem |
| default | 14rem x 1.75rem |
| `data-size="lg"` | 20rem x 2.25rem |

`--ribbon-length` and `--ribbon-thickness` set them freely.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `input.ribbon-input` | `slider` (native) | Named by `aria-label` or a `<label for>`; out of sight once the track is drawn |
| `.ribbon-track` | `aria-hidden="true"` | Drawn by the runtime |
| keys | Arrows, Page Up / Down, Home / End | Move the value; let go, it returns to rest unless the ribbon holds |

## States

| State | Meaning |
|---|---|
| `default` | Untouched: the marker shows the value - rest, or the value a held ribbon keeps. |
| `touching` | Touched: a finger moves the value - a press enters it, the release returns to `default` (and to rest unless held). |
| `disabled` | The input is disabled: no touch, no keys, and a form leaves it out. An input authored `disabled` starts here. |

Every state takes `{ value }`, merged into the current config: the value in the input's units. A value set by
`setState` stays until a touch or a key moves it.

```js
const ribbon = document.querySelector('#ribbon');
ribbon.addEventListener('ribbon-change', (e) => console.log(e.detail.value, e.detail.touching));
df$.shadcn.ribbon.hold(ribbon, true);
ribbon.api.setState('default', { value: 0.5 });
```

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type RibbonState = 'default' | 'touching' | 'disabled'</code> - `setState(name, config)` takes the config of the state it names (`RibbonStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | Untouched: the marker shows the value - rest, or the value a held ribbon keeps. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, in the input's units; getState() reports the live one</td></tr></table> |
| `touching` | Touched: a finger moves the value - a press enters it, the release returns to default (and to rest unless held). <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, in the input's units; getState() reports the live one</td></tr></table> |
| `disabled` | Disabled: the input is disabled - no touch, no keys, and a form leaves it out. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, in the input's units; getState() reports the live one</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends RibbonState&gt;(name: S, config?: RibbonStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>RibbonStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: RibbonState; config: RibbonStateConfigs[RibbonState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.ribbonApi.setState&lt;S extends RibbonState&gt;(el: HTMLElement, name: S, config?: RibbonStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>RibbonStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.ribbonApi.getState(el: HTMLElement): { name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.ribbonApi.render(state: { name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: RibbonState; config: RibbonStateConfigs[RibbonState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.ribbonApi.store(el: HTMLElement): Store&lt;{ name: RibbonState; config: RibbonStateConfigs[RibbonState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: RibbonState; config: RibbonStateConfigs[RibbonState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.ribbonApi.commit&lt;S extends RibbonState&gt;(el: HTMLElement, name: S, config?: RibbonStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>RibbonStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.ribbonStates: RibbonState[]</code> | The declared states, 'default' first: <code>default</code>, <code>touching</code>, <code>disabled</code>. |

### `df$.shadcn.ribbon`

| Member | Description |
|---|---|
| <code>value(target: string \| HTMLElement, value?: number): number</code> | The ribbon's value, or set it (settled on the range and step, the change told) - it stays until a touch or a key moves it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .ribbon element, its input, or a selector of either</td></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value to set; leave it out to read</td></tr></table> <b>Returns</b> <code>number</code> - the value now; NaN for an unknown element |
| <code>hold(target: string \| HTMLElement, on?: boolean): boolean</code> | Hold the value when the finger lets go, or stop holding (the value returns to rest when nothing touches it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .ribbon element, its input, or a selector of either</td></tr><tr><td><code>on?</code></td><td><code>boolean</code></td><td>true holds, false lets go; leave it out to read</td></tr></table> <b>Returns</b> <code>boolean</code> - whether the ribbon holds now; false for an unknown element |

### Events

| Event | Description |
|---|---|
| `ribbon-change` | Fires when the value moves (committed: false while a finger slides) and when a change is done. <code>detail</code>: <code>RibbonChangeDetail</code> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value</code></td><td><code>number</code></td><td>the value, in the input's units</td></tr><tr><td><code>position</code></td><td><code>number</code></td><td>where it stands on the strip, 0 (min) to 1 (max)</td></tr><tr><td><code>touching</code></td><td><code>boolean</code></td><td>true while a finger rests on the strip</td></tr><tr><td><code>committed</code></td><td><code>boolean</code></td><td>true when the change is done (a release, a key, setState), false while a finger slides</td></tr></table> |

### Types

| Type | Description |
|---|---|
| `RibbonChangeDetail` | What ribbon-change carries. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value</code></td><td><code>number</code></td><td>the value, in the input's units</td></tr><tr><td><code>position</code></td><td><code>number</code></td><td>where it stands on the strip, 0 (min) to 1 (max)</td></tr><tr><td><code>touching</code></td><td><code>boolean</code></td><td>true while a finger rests on the strip</td></tr><tr><td><code>committed</code></td><td><code>boolean</code></td><td>true when the change is done (a release, a key, setState), false while a finger slides</td></tr></table> |
| `RibbonConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>value?</code></td><td><code>number</code></td><td>the value, in the input's units; getState() reports the live one</td></tr></table> |

## Notes

- Relative and hold are attributes, so a page wires them to its own buttons - a latching
  [Haptic Button](../haptic-button/component-skill.md) per function sets or removes `data-mode="relative"` and
  `data-hold`.
- The ribbon knows no MIDI: `ribbon-change` carries the value in the input's units, its position along the strip
  and whether a finger rests on it.
