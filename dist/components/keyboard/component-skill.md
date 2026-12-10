---
name: Keyboard
type: ATM
section: multimedia
why: A music keyboard that speaks no protocol - every key down or up is a keyboard-note event with its MIDI note number and velocity, struck with a pointer (held, slid across, velocity by where it hits) or the computer keys; a page lights keys of its own without a sound.
when: Playing an instrument in the page - a synthesizer, a sampler, a lesson - and showing notes on keys (what an instrument plays back, a scale, a chord). Strings and frets are the Fretboard Neck.
where: dist/components/keyboard/keyboard.css + dist/components/keyboard/keyboard.js
supportedStates: default, playing, disabled
---

# Pattern: Keyboard

## Native basis

A `<div class="keyboard">` the runtime fills with a `<button class="keyboard-key">` per note, from `data-low` over
`data-keys` keys: white keys side by side, black keys over the gaps. A pointer press captures the pointer and holds
the key until it is let go (or cancelled); a finger sliding over the keys plays each key it reaches; where it
strikes sets the velocity (the front edge loud, the back soft). The keyboard takes focus and plays from the computer
keys while it has it - or on the whole page. Each key is a button named by its note (C sharp 4), so assistive technology
can strike it.

## Native Web APIs
- [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) + [`setPointerCapture()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) - held keys, glissandi, several fingers at once
- [`document.elementFromPoint()`](https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint) - the key under a sliding finger
- [`KeyboardEvent.code`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code) - the computer keys by their place, in any layout
- [`CustomEvent`](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent) - keyboard-note
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast), [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)

## Structure

```html
<div class="keyboard" data-low="48" data-keys="25" role="group" aria-label="Keyboard, 25 keys"></div>
```

The runtime adds the keys:

```html
<div class="keyboard-keys" data-ce-chrome>
  <button type="button" class="keyboard-key" data-note="48" style="--keyboard-i: 0" aria-label="C3" tabindex="-1"></button>
  <button type="button" class="keyboard-key" data-note="49" data-black style="--keyboard-i: 0.5" aria-label="C♯3" tabindex="-1"></button>
  <!-- ... -->
</div>
```

| Part | Does |
|---|---|
| `.keyboard` | The keyboard: `data-low` (its lowest MIDI note, default 48 = C3), `data-keys` (how many, default 25), `data-labels`, `data-velocity`, `data-computer-keys` |
| `.keyboard-keys` | The keys, drawn by the runtime |
| `.keyboard-key` | A key - `data-note`, `data-black`; `data-down` while held, `data-highlight` while lit from outside |

### The computer keys

`A W S E D F T G Y H U J K O L P ;` play C4 to E5 (the home row the white keys, the row above the black ones), `Z` /
`X` move them an octave down / up (-3 to 3). `data-computer-keys`: `focus` (default - while the keyboard has focus;
it gets `tabindex="0"`), `global` (anywhere on the page, but not while a field is typed into), `none`.

## Variants

| Attribute | Does |
|---|---|
| `data-variant="jl8000"` | JL-8000: ivory keys with a lip, glossy black keys, a dark blue bed; lit keys glow orange |
| `data-variant="vaccine-b"` | Vaccine B: the same keys, long (10rem), in a dark brown bed; lit keys glow yellow |
| `data-variant="ls101"` | LS-101: flat white keys, long black keys, 9.5rem long, a sunken charcoal bed; lit keys glow amber |
| `data-labels="c"` / `"all"` | The note's name on each C / on every white key |
| `data-velocity="100"` | Every strike at this velocity, wherever it hits the key |

A look set on any element around the keyboard - a [Synth Panel](../synth-panel/component-skill.md) - applies when
the keyboard has no `data-variant` of its own.

## Sizes

| Size | Keys |
|---|---|
| `data-size="sm"` | 5rem high |
| default | 8rem high |
| `data-size="lg"` | 12rem high |

`--keyboard-height` sets it freely (the Vaccine B and LS-101 looks set their own; `data-size` wins); the keys share
the keyboard's width - more keys make them narrower. A key held down keeps its look: `--keyboard-white-down-edge` and
`--keyboard-black-down-edge` draw its lip.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `.keyboard` | `role="group"` + `aria-label` | Focusable (`tabindex="0"`) while it plays from the computer keys |
| `.keyboard` | `aria-disabled="true"` | Disabled: no key plays |
| `.keyboard-key` | `button` (native), `aria-label` | Named by its note; `tabindex="-1"` - the keyboard takes the focus, the keys are struck |
| keys | A W S E D F T G Y H U J K O L P ; | Play while down |
| keys | Z / X | An octave down / up |

## States

| State | Meaning |
|---|---|
| `default` | No key down: entering it lets every held key go. |
| `playing` | Keys held down: a key struck enters it, the last one let go leaves it; `setState('playing', { notes })` presses the notes missing and lets the others go. |
| `disabled` | No key plays; the held ones are let go. |

Every state takes `{ notes, highlight, octave }`, merged into the current config: the held notes, the notes lit from
outside, the computer keys' octave. `getState()` reports what the keys show now - also what a finger struck.

```js
const keys = document.querySelector('#keys');
keys.addEventListener('keyboard-note', (e) => synth[e.detail.on ? 'noteOn' : 'noteOff'](e.detail.note, e.detail.velocity));
df$.shadcn.keyboard.highlight(keys, [60, 64, 67]);
keys.api.setState('playing', { notes: [48] });
```

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type KeyboardState = 'default' | 'playing' | 'disabled'</code> - `setState(name, config)` takes the config of the state it names (`KeyboardStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | No key down: entering it lets every held key go. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>notes?</code></td><td><code>number[]</code></td><td>the notes held down now (MIDI note numbers, 60 = C4) - setState presses the ones missing and lets the others go</td></tr><tr><td><code>highlight?</code></td><td><code>number[]</code></td><td>the keys lit from outside (the notes an instrument plays back, a scale) - they make no sound</td></tr><tr><td><code>octave?</code></td><td><code>number</code></td><td>the computer keys' octave, -3 to 3: 0 plays C4 on A</td></tr></table> |
| `playing` | Keys held down: the notes of the config sound - a key struck enters it, the last one let go leaves it. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>notes?</code></td><td><code>number[]</code></td><td>the notes held down now (MIDI note numbers, 60 = C4) - setState presses the ones missing and lets the others go</td></tr><tr><td><code>highlight?</code></td><td><code>number[]</code></td><td>the keys lit from outside (the notes an instrument plays back, a scale) - they make no sound</td></tr><tr><td><code>octave?</code></td><td><code>number</code></td><td>the computer keys' octave, -3 to 3: 0 plays C4 on A</td></tr></table> |
| `disabled` | Disabled: no key plays, the held ones are let go. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>notes?</code></td><td><code>number[]</code></td><td>the notes held down now (MIDI note numbers, 60 = C4) - setState presses the ones missing and lets the others go</td></tr><tr><td><code>highlight?</code></td><td><code>number[]</code></td><td>the keys lit from outside (the notes an instrument plays back, a scale) - they make no sound</td></tr><tr><td><code>octave?</code></td><td><code>number</code></td><td>the computer keys' octave, -3 to 3: 0 plays C4 on A</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends KeyboardState&gt;(name: S, config?: KeyboardStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>KeyboardStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: KeyboardState; config: KeyboardStateConfigs[KeyboardState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.keyboardApi.setState&lt;S extends KeyboardState&gt;(el: HTMLElement, name: S, config?: KeyboardStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>KeyboardStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.keyboardApi.getState(el: HTMLElement): { name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.keyboardApi.render(state: { name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: KeyboardState; config: KeyboardStateConfigs[KeyboardState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.keyboardApi.store(el: HTMLElement): Store&lt;{ name: KeyboardState; config: KeyboardStateConfigs[KeyboardState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: KeyboardState; config: KeyboardStateConfigs[KeyboardState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.keyboardApi.commit&lt;S extends KeyboardState&gt;(el: HTMLElement, name: S, config?: KeyboardStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>KeyboardStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.keyboardStates: KeyboardState[]</code> | The declared states, 'default' first: <code>default</code>, <code>playing</code>, <code>disabled</code>. |

### `df$.shadcn.keyboard`

| Member | Description |
|---|---|
| <code>press(target: string \| HTMLElement, note: number, velocity: number = 100): boolean</code> | Strike a key, as a finger would - it sounds (keyboard-note) until release() lets it go. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .keyboard element or a selector of it</td></tr><tr><td><code>note</code></td><td><code>number</code></td><td>the MIDI note number, 0 to 127 (60 = C4) - a note outside the keys drawn sounds too</td></tr><tr><td><code>velocity</code></td><td><code>number</code> = <code>100</code></td><td>how hard, 1 to 127 (default 100)</td></tr></table> <b>Returns</b> <code>boolean</code> - true when the key went down, false when it was down already or the keyboard is disabled |
| <code>release(target: string \| HTMLElement, note: number): boolean</code> | Let a key go. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .keyboard element or a selector of it</td></tr><tr><td><code>note</code></td><td><code>number</code></td><td>the MIDI note number</td></tr></table> <b>Returns</b> <code>boolean</code> - true when the key was down |
| <code>highlight(target: string \| HTMLElement, notes: number[]): number[]</code> | Light keys from outside - the notes an instrument plays back, a scale, a chord to learn - without a sound. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .keyboard element or a selector of it</td></tr><tr><td><code>notes</code></td><td><code>number[]</code></td><td>the MIDI note numbers to light; an empty array puts them all out</td></tr></table> <b>Returns</b> <code>number[]</code> - the notes lit now |
| <code>held(target: string \| HTMLElement): number[]</code> | The keys held down now. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .keyboard element or a selector of it</td></tr></table> <b>Returns</b> <code>number[]</code> - their MIDI note numbers, in the order they went down |
| <code>noteName(note: number): string</code> | A note's name, as the keys are named for assistive technology. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>note</code></td><td><code>number</code></td><td>the MIDI note number (60 = C4)</td></tr></table> <b>Returns</b> <code>string</code> - its name: the letter, a sharp sign (U+266F) for a black key, the octave - C4, F sharp 2 |

### Events

| Event | Description |
|---|---|
| `keyboard-note` | Fires when a key goes down (on: true, its velocity) and when it is let go (on: false). <code>detail</code>: <code>KeyboardNoteDetail</code> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>note</code></td><td><code>number</code></td><td>the MIDI note number, 0 to 127 (60 = C4)</td></tr><tr><td><code>velocity</code></td><td><code>number</code></td><td>how hard it was struck, 1 to 127; 0 when it is let go</td></tr><tr><td><code>on</code></td><td><code>boolean</code></td><td>true when the key goes down, false when it is let go</td></tr><tr><td><code>source</code></td><td><code>KeyboardSource</code></td><td>what played it: a pointer, a computer key, a click without a press (assistive technology), the API</td></tr></table> |

### Types

| Type | Description |
|---|---|
| `KeyboardConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>notes?</code></td><td><code>number[]</code></td><td>the notes held down now (MIDI note numbers, 60 = C4) - setState presses the ones missing and lets the others go</td></tr><tr><td><code>highlight?</code></td><td><code>number[]</code></td><td>the keys lit from outside (the notes an instrument plays back, a scale) - they make no sound</td></tr><tr><td><code>octave?</code></td><td><code>number</code></td><td>the computer keys' octave, -3 to 3: 0 plays C4 on A</td></tr></table> |
| `KeyboardNoteDetail` | What keyboard-note carries. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>note</code></td><td><code>number</code></td><td>the MIDI note number, 0 to 127 (60 = C4)</td></tr><tr><td><code>velocity</code></td><td><code>number</code></td><td>how hard it was struck, 1 to 127; 0 when it is let go</td></tr><tr><td><code>on</code></td><td><code>boolean</code></td><td>true when the key goes down, false when it is let go</td></tr><tr><td><code>source</code></td><td><code>KeyboardSource</code></td><td>what played it: a pointer, a computer key, a click without a press (assistive technology), the API</td></tr></table> |
| `KeyboardSource` | What pressed or let go a key. = <code>'pointer' \| 'key' \| 'click' \| 'api'</code> |

## Notes

- The keyboard knows no MIDI, audio or instrument: a page turns `keyboard-note` into whatever it plays (Web MIDI, a
  Web Audio voice, an emulator's key scan) and lights what the instrument reports with `highlight()`.
- Notes the computer keys play outside the drawn range sound too (`keyboard-note`) - nothing is lit for them.
- A lost focus (or, with `global`, a window that loses focus) lets the keys go; a key is never left sounding.
