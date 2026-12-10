---
name: Lever
type: ATM
section: multimedia
why: Each axis is a native range input - the form value, the keys and the accessible slider stay the browser's; the runtime lays a handle over them that follows the pointer and springs back to rest when let go, as a synthesizer's bender does.
when: Pitch bend and modulation - a value pushed away from rest and returning by itself, on one axis or two. A value that stays where it is set is the Knob or the Fader, a strip touched along its length the Ribbon.
where: dist/components/lever/lever.css + dist/components/lever/lever.js
supportedStates: default, moving, disabled
---

# Pattern: Lever

## Native basis

A `<div class="lever">` with one or two `<input type="range">`: `.lever-x` sideways (right raises it), `.lever-y`
away from the player (up raises it). Each keeps its value, range, step and name - its authored `value` is its rest.
The runtime draws `.lever-handle` over them and moves it with the pointer: from the lever's centre to an edge, each
axis runs from rest to the end it moves toward. Let go, the axes that spring (`data-spring`) return to rest; a key let
go or a lost focus springs the input it moved.

## Native Web APIs
- [`<input type="range">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range) - each axis's value, range, step and keys
- [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) + [`setPointerCapture()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) - a release, and the spring back, for every press
- [`@media (scripting)`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/scripting) - the plain ranges without scripting
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - focus and disabled styles from the inputs
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast)
- [WAI-ARIA Slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) - the keys

## Structure

```html
<div class="lever" role="group" aria-label="Bender">
  <input class="lever-x" type="range" name="bend" min="-8192" max="8191" step="1" value="0" aria-label="Pitch bend" />
  <input class="lever-y" type="range" name="mod" min="0" max="127" step="1" value="0" aria-label="Modulation" />
</div>
```

| Part | Does |
|---|---|
| `.lever` | The lever - `data-spring`, `data-orientation`, its size and look |
| `input.lever-x` | The sideways value - its authored `value` is its rest |
| `input.lever-y` | The forward value - its authored `value` is its rest |
| `.lever-handle` | Drawn by the runtime: the handle, placed by `--lever-x` / `--lever-y` (-1 to 1 of the way from rest to an end) |

## Variants

| Attribute | Does |
|---|---|
| `data-variant="jl8000"` | JL-8000: a dark blue oval well, a ribbed metal handle |
| `data-variant="vaccine-b"` | Vaccine B: a near-black oval well, a dark handle |
| `data-variant="ls101"` | LS-101: a flat black bar, a wide rubber grip |
| `data-spring="both"` | Both axes spring back (default); `"x"`, `"y"` only that one, `"none"` neither |
| `data-orientation="vertical"` | Upright, turned a quarter: the well stands, the sideways value moves up (the top raises it), the forward value to the right; a look's shading turns with it |

A lever with one input is a single-axis lever (the runtime writes `data-axis`). A look set on any element around the
lever - a [Synth Panel](../synth-panel/component-skill.md) - applies when the lever has no `data-variant` of its own.

## Sizes

| Size | Lever |
|---|---|
| `data-size="sm"` | 4.5rem x 2.75rem |
| default | 6.75rem x 4rem |
| `data-size="lg"` | 9rem x 5.25rem |

`--lever-width`, `--lever-height`, `--lever-handle-width`, `--lever-handle-height` and the travel
(`--lever-travel-x`, `--lever-travel-y`) set them freely. Upright the width runs up and the height across.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `.lever` | `role="group"` + `aria-label` | Names the lever |
| `input.lever-x`, `input.lever-y` | `slider` (native) | Named by `aria-label`; out of sight once the handle is drawn |
| `.lever-handle` | `aria-hidden="true"` | Drawn by the runtime |
| keys | Arrows, Page Up / Down, Home / End | Move the focused axis; let go, it springs back |

## States

| State | Meaning |
|---|---|
| `default` | Free: the handle shows the values - after a release, where it sprang back to. |
| `moving` | Held: a pointer moves the handle - a press enters it, the release springs it back and returns to `default`. |
| `disabled` | The inputs are disabled: no drag, no keys, and a form leaves them out. Inputs authored `disabled` start here. |

Every state takes `{ x, y }`, merged into the current config: each axis's value in its input's units (`null` for an
axis the lever lacks). A value set by `setState` stays until a pointer or a key lets the lever spring back.

```js
const bender = document.querySelector('#bender');
bender.addEventListener('lever-change', (e) => console.log(e.detail.x, e.detail.y, e.detail.committed));
bender.api.setState('default', { x: 4096 });
df$.shadcn.lever.release(bender);
```

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type LeverState = 'default' | 'moving' | 'disabled'</code> - `setState(name, config)` takes the config of the state it names (`LeverStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | Free: the handle shows the values - after a release, where it sprang back to. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>x?</code></td><td><code>number \| null</code></td><td>the sideways value, in its input's units (null: the lever has no sideways axis); getState() reports the live one</td></tr><tr><td><code>y?</code></td><td><code>number \| null</code></td><td>the forward value, in its input's units (null: no forward axis); getState() reports the live one</td></tr></table> |
| `moving` | Held: a pointer moves the handle - a press enters it, the release springs it back and returns to default. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>x?</code></td><td><code>number \| null</code></td><td>the sideways value, in its input's units (null: the lever has no sideways axis); getState() reports the live one</td></tr><tr><td><code>y?</code></td><td><code>number \| null</code></td><td>the forward value, in its input's units (null: no forward axis); getState() reports the live one</td></tr></table> |
| `disabled` | Disabled: the inputs are disabled - no drag, no keys, and a form leaves them out. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>x?</code></td><td><code>number \| null</code></td><td>the sideways value, in its input's units (null: the lever has no sideways axis); getState() reports the live one</td></tr><tr><td><code>y?</code></td><td><code>number \| null</code></td><td>the forward value, in its input's units (null: no forward axis); getState() reports the live one</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends LeverState&gt;(name: S, config?: LeverStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>LeverStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: LeverState; config: LeverStateConfigs[LeverState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.leverApi.setState&lt;S extends LeverState&gt;(el: HTMLElement, name: S, config?: LeverStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>LeverStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.leverApi.getState(el: HTMLElement): { name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.leverApi.render(state: { name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: LeverState; config: LeverStateConfigs[LeverState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.leverApi.store(el: HTMLElement): Store&lt;{ name: LeverState; config: LeverStateConfigs[LeverState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: LeverState; config: LeverStateConfigs[LeverState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.leverApi.commit&lt;S extends LeverState&gt;(el: HTMLElement, name: S, config?: LeverStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>LeverStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.leverStates: LeverState[]</code> | The declared states, 'default' first: <code>default</code>, <code>moving</code>, <code>disabled</code>. |

### `df$.shadcn.lever`

| Member | Description |
|---|---|
| <code>value(target: string \| HTMLElement, values?: LeverConfig): LeverConfig</code> | The lever's values, or move it (setState with { x, y }: settled on the ranges and steps, the move told). It stays where it is set until a pointer or a key lets it spring back. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .lever element, one of its inputs, or a selector of either</td></tr><tr><td><code>values?</code></td><td><code>LeverConfig</code></td><td>the values to set, { x, y } (either may be left out); leave it out to read</td></tr></table> <b>Returns</b> <code>LeverConfig</code> - the values now - null for an axis the lever lacks; both null for an unknown element |
| <code>release(target: string \| HTMLElement): void</code> | Spring back to rest now, on the axes that spring (data-spring). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .lever element, one of its inputs, or a selector of either</td></tr></table> |

### Events

| Event | Description |
|---|---|
| `lever-change` | Fires when the handle moves (committed: false) and when a move is done - a release, a key let go, setState. <code>detail</code>: <code>LeverChangeDetail</code> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>x</code></td><td><code>number \| null</code></td><td>the sideways value, in its input's units; null without that axis</td></tr><tr><td><code>y</code></td><td><code>number \| null</code></td><td>the forward value, in its input's units; null without that axis</td></tr><tr><td><code>committed</code></td><td><code>boolean</code></td><td>true when the move is done (a release, a key let go, setState), false while the handle moves</td></tr></table> |

### Types

| Type | Description |
|---|---|
| `LeverChangeDetail` | What lever-change carries. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>x</code></td><td><code>number \| null</code></td><td>the sideways value, in its input's units; null without that axis</td></tr><tr><td><code>y</code></td><td><code>number \| null</code></td><td>the forward value, in its input's units; null without that axis</td></tr><tr><td><code>committed</code></td><td><code>boolean</code></td><td>true when the move is done (a release, a key let go, setState), false while the handle moves</td></tr></table> |
| `LeverConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>x?</code></td><td><code>number \| null</code></td><td>the sideways value, in its input's units (null: the lever has no sideways axis); getState() reports the live one</td></tr><tr><td><code>y?</code></td><td><code>number \| null</code></td><td>the forward value, in its input's units (null: no forward axis); getState() reports the live one</td></tr></table> |

## Notes

- The lever knows no MIDI: `lever-change` carries the values in the inputs' units - set `min` / `max` to pitch bend's
  -8192 ... 8191 and modulation's 0 ... 127, or to -1 ... 1 and 0 ... 1, as the page needs.
- The pointer sets the values where it is (absolute), from the lever's centre: the handle never jumps away from the
  finger.
