---
name: LCD
type: ATM
section: multimedia
why: The display's text stays an <output> of lines - read by assistive technology and tests, plain text without the runtime - while the runtime draws it dot by dot on a canvas in the display's colours, with eight glyphs a page defines itself.
when: The character display of an instrument or a device - a patch name, a parameter and its value, a bar graph of custom glyphs. A terminal session is the Terminal, a code listing the Code mockup.
where: dist/components/lcd/lcd.css + dist/components/lcd/lcd.js
supportedStates: default, off
---

# Pattern: LCD

## Native basis

A `<div class="lcd">` around an `<output class="lcd-text">` with a `.lcd-line` per row: the text is in the page.
The runtime puts a `<canvas class="lcd-screen">` before it and draws every row cell by cell - 5 x 8 dots from the
component's own character font, lit or a faint ghost - and keeps the output's lines equal to what it draws (out of
sight once the canvas shows). Without the runtime the lines show as text in the display's colours.

## Native Web APIs
- [`<output>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output) - the display's text for assistive technology and tests
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) - the dots, at the device's pixel ratio
- [`requestAnimationFrame()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) - one redraw per frame however often the text changes
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - the text out of sight once the canvas draws
- [`color-mix()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix) - the default colours from the theme
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast)

## Structure

```html
<div class="lcd" data-cols="16" role="group" aria-label="Display">
  <output class="lcd-text">
    <span class="lcd-line">A12 Dual Saws</span>
    <span class="lcd-line">Cutoff     64</span>
  </output>
</div>
```

| Part | Does |
|---|---|
| `.lcd` | The display in its frame - `data-cols` the characters per row (default 16), `data-off` the backlight off |
| `output.lcd-text` | The text: a `.lcd-line` per row - as many rows as lines; hidden while the display is off |
| `.lcd-line` | A row's text - the runtime writes it, trailing spaces dropped, custom glyphs as a middle dot |
| `canvas.lcd-screen` | Drawn by the runtime before the text: the dots |

### Characters

The font covers ASCII (space to `~`) and `→ ← ↑ ↓ ° · █ ♪`; any other character draws as a hollow cell. Eight custom
glyphs - each eight rows of five dots, `df$.shadcn.lcd.glyph()` - draw where U+E000 ... U+E007 (or U+0000 ...
U+0007) stand in the text: bar graphs, arrows, a logo.

## Variants

| Attribute | Does |
|---|---|
| `data-variant="jl8000"` | JL-8000: a negative display - green dots on black, in a black frame |
| `data-variant="vaccine-b"` | Vaccine B: a positive display - dark dots on a yellow-green backlight |
| `data-variant="ls101"` | LS-101: amber dots on smoked glass, in a dark frame |

The colours are custom properties - `--lcd-back`, `--lcd-dot`, `--lcd-ghost` (the dots that are not set) and the
same with `-off-` for the backlight off, `--lcd-frame` - so any colour set works (theme tokens, `color-mix()`); the
default derives them from the theme. A look set on any element around the display - a
[Synth Panel](../synth-panel/component-skill.md) - applies when the display has no `data-variant` of its own.

## Sizes

| Size | Widest |
|---|---|
| `data-size="sm"` | 16rem |
| default | 26rem |
| `data-size="lg"` | 40rem |

The display fills its container's width up to that and keeps its proportions.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `.lcd` | `role="group"` + `aria-label` | Names the display |
| `output.lcd-text` | `status` (native) | The text - read by assistive technology, polite; the runtime writes it at most once per frame |
| `canvas.lcd-screen` | `aria-hidden="true"` | Drawn by the runtime - the output is what is read |

## States

| State | Meaning |
|---|---|
| `default` | Lit: the backlight on, the lines drawn dot by dot. |
| `off` | Off: the backlight and the dots out - the lines are kept for when it comes on again; the text is hidden. |

Every state takes `{ lines, glyphs }`, merged into the current config: the text of each row (cut or padded to the
columns) and the eight custom glyphs. `getState()` reports what the display shows - also what `write()` put there.

```js
const lcd = document.querySelector('#display');
lcd.api.setState('default', { lines: ['A12 Dual Saws', 'Cutoff     64'] });
df$.shadcn.lcd.write(lcd, '100', { row: 1, col: 13 });
const bar = df$.shadcn.lcd.glyph(lcd, 0, [31, 31, 31, 31, 31, 31, 31, 0]);
df$.shadcn.lcd.write(lcd, bar.repeat(8), { row: 1 });
lcd.api.setState('off');
```

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type LcdState = 'default' | 'off'</code> - `setState(name, config)` takes the config of the state it names (`LcdStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | Lit: the backlight on, the lines drawn dot by dot. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>lines?</code></td><td><code>string[]</code></td><td>the text of each row, cut or padded to the columns; U+E000 ... U+E007 (or U+0000 ... U+0007) draw the custom glyphs</td></tr><tr><td><code>glyphs?</code></td><td><code>number[][]</code></td><td>the custom glyphs 0 to 7, each eight rows of five dots (bit 4 the left dot, bit 0 the right)</td></tr></table> |
| `off` | Off: the backlight and the dots out - the lines are kept for when it comes on again. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>lines?</code></td><td><code>string[]</code></td><td>the text of each row, cut or padded to the columns; U+E000 ... U+E007 (or U+0000 ... U+0007) draw the custom glyphs</td></tr><tr><td><code>glyphs?</code></td><td><code>number[][]</code></td><td>the custom glyphs 0 to 7, each eight rows of five dots (bit 4 the left dot, bit 0 the right)</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends LcdState&gt;(name: S, config?: LcdStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>LcdStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: LcdState; config: LcdStateConfigs[LcdState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.lcdApi.setState&lt;S extends LcdState&gt;(el: HTMLElement, name: S, config?: LcdStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>LcdStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.lcdApi.getState(el: HTMLElement): { name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.lcdApi.render(state: { name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: LcdState; config: LcdStateConfigs[LcdState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.lcdApi.store(el: HTMLElement): Store&lt;{ name: LcdState; config: LcdStateConfigs[LcdState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: LcdState; config: LcdStateConfigs[LcdState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.lcdApi.commit&lt;S extends LcdState&gt;(el: HTMLElement, name: S, config?: LcdStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>LcdStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.lcdStates: LcdState[]</code> | The declared states, 'default' first: <code>default</code>, <code>off</code>. |

### `df$.shadcn.lcd`

| Member | Description |
|---|---|
| <code>write(target: string \| HTMLElement, text: string \| string[], at?: LcdPosition): string[]</code> | Write text into the display at a position, over what is there - a "\n" goes on at the start of the next row. The whole display at once: an array of lines. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .lcd element or a selector of it</td></tr><tr><td><code>text</code></td><td><code>string \| string[]</code></td><td>the text (U+0000 ... U+0007 or U+E000 ... U+E007 for the custom glyphs), or every line as an array</td></tr><tr><td><code>at?</code></td><td><code>LcdPosition</code></td><td>where a text starts: { row, col } (default the top left)</td></tr></table> <b>Returns</b> <code>string[]</code> - the lines now; an empty array for an unknown element |
| <code>clear(target: string \| HTMLElement): void</code> | Blank every row. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .lcd element or a selector of it</td></tr></table> |
| <code>glyph(target: string \| HTMLElement, index: number, rows: number[]): string</code> | Define a custom glyph, dot by dot - the text draws it where its character stands. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .lcd element or a selector of it</td></tr><tr><td><code>index</code></td><td><code>number</code></td><td>the glyph, 0 to 7</td></tr><tr><td><code>rows</code></td><td><code>number[]</code></td><td>eight rows of five dots, bit 4 the left dot and bit 0 the right (0b10001 = the two outer dots)</td></tr></table> <b>Returns</b> <code>string</code> - the glyph's character to write (U+E000 + index); "" for an unknown element or index |
| <code>text(target: string \| HTMLElement): string[]</code> | The display as text: a line per row, trailing spaces dropped, custom glyphs as a middle dot. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .lcd element or a selector of it</td></tr></table> <b>Returns</b> <code>string[]</code> - the rows' text; an empty array for an unknown element or one that is off |

### Types

| Type | Description |
|---|---|
| `LcdConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>lines?</code></td><td><code>string[]</code></td><td>the text of each row, cut or padded to the columns; U+E000 ... U+E007 (or U+0000 ... U+0007) draw the custom glyphs</td></tr><tr><td><code>glyphs?</code></td><td><code>number[][]</code></td><td>the custom glyphs 0 to 7, each eight rows of five dots (bit 4 the left dot, bit 0 the right)</td></tr></table> |
| `LcdPosition` | Where write() starts. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>row?</code></td><td><code>number</code></td><td>the row, from 0 (default 0)</td></tr><tr><td><code>col?</code></td><td><code>number</code></td><td>the column, from 0 (default 0)</td></tr></table> |

## Notes

- The font is this component's own: 5 x 8 cells drawn for it (MIT, like the rest of the system).
- A page that mirrors a device writes its character codes as text: `String.fromCharCode(...codes)` - the codes 0 to
  7 are the custom glyphs.
- The colours are resolved once and again on a theme change (`defuss-theme-change`, a class or style change on
  `<html>`), so theme tokens in `--lcd-*` follow the theme.
