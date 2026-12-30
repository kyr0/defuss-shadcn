---
name: Practice
type: ORG
section: worksheets
why: One class makes a printed worksheet solvable on a phone, a tablet and a desktop - the runtime reads the answer key the markup already carries, so paper, screen and key stay one source.
when: Any worksheet, workbook, exercise or paragraph with gaps that a learner answers on screen. A sheet that is only printed does not need it; a branching form with steps is a Questionnaire.
where: dist/components/ws-practice/ws-practice.css + dist/components/ws-practice/ws-practice.js
supportedStates: default, checked, solution
---

# Pattern: Practice

## Native basis

The class `ws-practice` on a worksheet, a workbook, one exercise or any element with worksheet parts inside. The runtime lays native controls over the CSS-only parts - an `<input>` over each gap and box, a `<textarea>` over the lines, an SVG to draw in - and uses the radios and checkboxes the sheet already has. A bar with Check, Show solution and Start over goes to the end of the element. The outermost `ws-practice` owns everything inside it. A single part (a Gap, Write Lines, a Trace) takes an element with the class around it, not the class on itself.

---

## Native Web APIs
- [`<input>` / `<textarea>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input) - typing, the on-screen keyboard, copy and paste stay the browser's; `enterkeyhint` and `inputmode` set the keyboard
- [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) + [`setPointerCapture()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) - one path for finger, pen and mouse: strokes, matching lines, words dragged into a gap
- [`getCoalescedEvents()`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getCoalescedEvents) - every point of a fast stroke
- [`SVGGeometryElement.getPointAtLength()`](https://developer.mozilla.org/en-US/docs/Web/API/SVGGeometryElement/getPointAtLength) - the expected path measured in equal steps
- [`touch-action`](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action) - a drawing does not scroll the page, a matching still does
- [`field-sizing`](https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing) - a line grows with its text
- [`<output>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output) - the score is announced
- [`@media (pointer: coarse)`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer) - larger targets for a finger

---

## Structure

```html
<div class="ws-practice" lang="de">
  <p>Die Kanzlerin wird vom <span class="ws-gap" data-solution="Bundestag"></span> gewählt.</p>
</div>
```

On a whole sheet the class stands beside the sheet's own:

```html
<article class="worksheet ws-practice" lang="de" aria-label="Arbeitsblatt">
  <div class="worksheet-body">
    <section class="ws-gap-text">...</section>
    <section class="ws-matching">...</section>
  </div>
</article>
```

### What becomes solvable

| In the sheet | The learner | Checked against |
|---|---|---|
| `.ws-gap` | types, or taps / drags a word of the bank | `data-solution`, `data-accept` |
| `.ws-answer-box` | types; the next box takes over when it is full | `data-key` |
| `.ws-write-lines` | writes; lines with a `data-solution` each are a field each, others one text | `data-solution` |
| `.ws-tiles` | taps the tiles in order; the sentence builds itself on the line | the line's `data-solution` |
| `.ws-choice`, `.ws-face-scale` | ticks | `data-correct` (faces are not graded) |
| `.ws-matching` | taps two items, or draws a line from one to the other | the boxes' `data-key`, in `cards` the item's |
| `.ws-ordering-items` | taps the items in order, or types | the boxes' `data-key` |
| `.ws-picture` with marks | crosses things in the picture | the `.ws-picture-mark` positions |
| `.ws-trace` | draws over the dotted path | the path itself |
| `.ws-draw-grid-cells > li` | draws freely | not graded |
| `.worksheet-fields dd` | writes name and date | not graded |

An answer without a key is kept but not graded. `data-example` items stay solved and are not fields.

---

## Attributes

| Attribute | On | Does |
|---|---|---|
| `data-check="live"` | `.ws-practice` | Checks an answer when it is finished, not only on Check |
| `data-reveal="none"` | `.ws-practice` | No Show solution button |
| `data-bar="none"` | `.ws-practice` | No bar - the page calls `df$.shadcn.wsPractice` |
| `data-persist="local"` / `"none"` | `.ws-practice` | Keeps the answers across visits / not at all (default: for the session); `data-persist-key`, `data-persist-prefix` name the entry |
| `data-accept="a\|b"` | gap, box, line | Further right answers |
| `data-tolerance` | `.ws-trace`, `.ws-picture` | How far off still counts, in percent (6 of the drawing, 8 of the picture's width) |
| `data-pass` | `.ws-trace` | The closeness in percent that counts as right (default 65); up to 5 below it is almost right |

The bar and the labels are German inside `lang="de"`, else English.

The variants and sizes stay those of the parts. A field takes the look of what it lies on:

| Part | Variants and sizes | The field |
|---|---|---|
| Write Lines | `ruled`, `dotted`, `box`, `school`; `sm`, `lg` | text on the ruling, one line step per row; in `school` one large line each |
| Matching | `across` | the lines run from row to row instead of from column to column |

---

## States

| State | Meaning |
|---|---|
| `default` | Solving: the fields take answers |
| `checked` | Every answer shows its result, the bar the points; an edit takes that answer's mark away |
| `solution` | The key shows (`data-answers="shown"`); the answers are kept |

```js
const sheet = document.querySelector('.ws-practice');
sheet.api.setState('default', { answers: { 'gap-1': 'Bundestag' } });
sheet.api.setState('checked');
sheet.api.getState().config.answers;
```

Field ids count per kind in reading order: `gap-1`, `box-1`, `line-1`, `text-1`, `choice-1`, `face-1`, `match-1`, `picture-1`, `trace-1`, `draw-1`, `note-1`. A choice's answer is the index of the ticked option (`0,2` for several), a picture's the crosses in percent (`23,43 50,60`), a drawing's its strokes as path data.

---

## API

<!-- generated from the source by `bun run api-docs` - edit the JSDoc and the types in the .ts, not this section -->

### States

<code>type WsPracticeState = 'default' | 'checked' | 'solution'</code> - `setState(name, config)` takes the config of the state it names (`WsPracticeStateConfigs[name]`).

| State | Description |
|---|---|
| `default` | Solving: the fields take answers; no result shows (with data-check="live" the finished ones do). <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>answers?</code></td><td><code>Record&lt;string, string&gt;</code></td><td>the learner's answers by field id (gap-1, box-2, choice-1, match-3, picture-1, trace-1, draw-1 ...); a field left out is empty</td></tr><tr><td><code>marks?</code></td><td><code>string[]</code></td><td>the ids of the fields whose result shows; left out: none in default, every one in checked (the solution shows none)</td></tr></table> |
| `checked` | Checked: every answer is marked right, almost right, wrong or missing, and the bar counts. An edit takes that field's mark away. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>answers?</code></td><td><code>Record&lt;string, string&gt;</code></td><td>the learner's answers by field id (gap-1, box-2, choice-1, match-3, picture-1, trace-1, draw-1 ...); a field left out is empty</td></tr><tr><td><code>marks?</code></td><td><code>string[]</code></td><td>the ids of the fields whose result shows; left out: none in default, every one in checked (the solution shows none)</td></tr></table> |
| `solution` | Solution: the answer key shows (data-answers="shown"); the answers are kept for the way back. <b>config</b> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>answers?</code></td><td><code>Record&lt;string, string&gt;</code></td><td>the learner's answers by field id (gap-1, box-2, choice-1, match-3, picture-1, trace-1, draw-1 ...); a field left out is empty</td></tr><tr><td><code>marks?</code></td><td><code>string[]</code></td><td>the ids of the fields whose result shows; left out: none in default, every one in checked (the solution shows none)</td></tr></table> |

### Every element

| Member | Description |
|---|---|
| <code>el.api.setState&lt;S extends WsPracticeState&gt;(name: S, config?: WsPracticeStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>WsPracticeStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (or await settled()) |
| <code>el.api.getState(): { name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <b>Returns</b> <code>{ name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>el.api.render(state?: { name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state?</code></td><td><code>{ name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }</code></td><td>a state as getState() returns it (default: the current one)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>el.api.settled(): Promise&lt;void&gt;</code> | Wait for the last state's DOM work (async states: a diagram rendering, a chart mounting). <b>Returns</b> <code>Promise&lt;void&gt;</code> - resolves when nothing is pending |
| <code>el.store: Store&lt;{ name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState] }&gt;</code> | A defuss-store store of the element's state - subscribe to follow every change (also the user's), set it to drive the component. |

### Registry

| Member | Description |
|---|---|
| <code>df$.shadcn.wsPracticeApi.setState&lt;S extends WsPracticeState&gt;(el: HTMLElement, name: S, config?: WsPracticeStateConfigs[S]): unknown</code> | Enter a state: the DOM work runs (also when it is the current state), the store records it. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>a declared state (an unknown name throws)</td></tr><tr><td><code>config?</code></td><td><code>WsPracticeStateConfigs[S]</code></td><td>that state's config (merged into the stored one when the component merges)</td></tr></table> <b>Returns</b> <code>unknown</code> - what the state's DOM work returned - a Promise for an async state (await it, or el.api.settled()) |
| <code>df$.shadcn.wsPracticeApi.getState(el: HTMLElement): { name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }</code> | The state the element shows now - read back from the DOM, so it includes what the user changed. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>{ name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }</code> - the state's name, its config and the authored markup model render() starts from |
| <code>df$.shadcn.wsPracticeApi.render(state: { name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }): string</code> | The element's markup in a state - the authored markup with that state applied; a pure function of the state. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>state</code></td><td><code>{ name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState]; model?: ElementModel }</code></td><td>a state as getState() returns it (with its model)</td></tr></table> <b>Returns</b> <code>string</code> - the element's outer HTML in that state |
| <code>df$.shadcn.wsPracticeApi.store(el: HTMLElement): Store&lt;{ name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState] }&gt;</code> | The element's store (bindComponent made it). <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr></table> <b>Returns</b> <code>Store&lt;{ name: WsPracticeState; config: WsPracticeStateConfigs[WsPracticeState] }&gt;</code> - a defuss-store store of { name, config } - subscribe to follow every change, set it to drive the component |
| <code>df$.shadcn.wsPracticeApi.commit&lt;S extends WsPracticeState&gt;(el: HTMLElement, name: S, config?: WsPracticeStateConfigs[S]): void</code> | Record a state the element reached on its own (no DOM work) - for a component's own handlers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>el</code></td><td><code>HTMLElement</code></td><td>the component's element</td></tr><tr><td><code>name</code></td><td><code>S</code></td><td>the state it is in</td></tr><tr><td><code>config?</code></td><td><code>WsPracticeStateConfigs[S]</code></td><td>its config</td></tr></table> |
| <code>df$.shadcn.wsPracticeStates: WsPracticeState[]</code> | The declared states, 'default' first: <code>default</code>, <code>checked</code>, <code>solution</code>. |

### `df$.shadcn.wsPractice`

| Member | Description |
|---|---|
| <code>check(target: string \| HTMLElement): WsPracticeScore \| null</code> | Check the answers, as the bar's button does: every field shows its result, ws-practice-check fires. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .ws-practice element, anything inside it, or a selector of either</td></tr></table> <b>Returns</b> <code>WsPracticeScore \| null</code> - the points and every field's result; null for an unknown element |
| <code>score(target: string \| HTMLElement): WsPracticeScore \| null</code> | The points now, without showing anything. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .ws-practice element, anything inside it, or a selector of either</td></tr></table> <b>Returns</b> <code>WsPracticeScore \| null</code> - the points and every field's result; null for an unknown element |
| <code>reveal(target: string \| HTMLElement, on: boolean = true): void</code> | Show the answer key, or go back to the answers. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .ws-practice element, anything inside it, or a selector of either</td></tr><tr><td><code>on</code></td><td><code>boolean</code> = <code>true</code></td><td>true shows the key (the default), false hides it</td></tr></table> |
| <code>reset(target: string \| HTMLElement): void</code> | Remove every answer and every mark, without asking. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>target</code></td><td><code>string \| HTMLElement</code></td><td>the .ws-practice element, anything inside it, or a selector of either</td></tr></table> |
| <code>traceScore(expected: string, drawn: string, options?: WsPracticeTraceOptions): WsPracticeTraceScore</code> | Compare a drawing with the path it should follow - what a Trace is graded by, usable for any drawing. <table><tr><th>Argument</th><th>Type</th><th>Description</th></tr><tr><td><code>expected</code></td><td><code>string</code></td><td>the expected path, as SVG path data</td></tr><tr><td><code>drawn</code></td><td><code>string</code></td><td>the drawing: absolute points as SVG path data, one M per stroke (`M10 10L20 15L30 18`)</td></tr><tr><td><code>options?</code></td><td><code>WsPracticeTraceOptions</code></td><td>the size of the drawing and the tolerance</td></tr></table> <b>Returns</b> <code>WsPracticeTraceScore</code> - coverage, accuracy, mean deviation, and the parts missed and strayed |

### Events

| Event | Description |
|---|---|
| `ws-practice-change` | Fires when an answer changes - while typing, too. <code>detail</code>: <code>WsPracticeChangeDetail</code> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>id</code></td><td><code>string</code></td><td>the field's id</td></tr><tr><td><code>value</code></td><td><code>string</code></td><td>its answer now ('' when emptied)</td></tr></table> |
| `ws-practice-check` | Fires when the answers are checked. <code>detail</code>: <code>WsPracticeScore</code> <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>right</code></td><td><code>number</code></td><td>points reached: one per gap, box, line, item, thing in a picture and traced drawing</td></tr><tr><td><code>total</code></td><td><code>number</code></td><td>points to reach</td></tr><tr><td><code>results</code></td><td><code>Record&lt;string, WsPracticeResult&gt;</code></td><td>the result of every graded field, by its id</td></tr></table> |

### Types

| Type | Description |
|---|---|
| `WsPracticeChangeDetail` | What ws-practice-change carries. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>id</code></td><td><code>string</code></td><td>the field's id</td></tr><tr><td><code>value</code></td><td><code>string</code></td><td>its answer now ('' when emptied)</td></tr></table> |
| `WsPracticeConfig` | The config every state takes. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>answers?</code></td><td><code>Record&lt;string, string&gt;</code></td><td>the learner's answers by field id (gap-1, box-2, choice-1, match-3, picture-1, trace-1, draw-1 ...); a field left out is empty</td></tr><tr><td><code>marks?</code></td><td><code>string[]</code></td><td>the ids of the fields whose result shows; left out: none in default, every one in checked (the solution shows none)</td></tr></table> |
| `WsPracticeResult` | How an answer compares with the key: close differs only in capitals, punctuation or ae / ss for ä / ß - or a drawing just misses. = <code>'right' \| 'close' \| 'wrong' \| 'missing'</code> |
| `WsPracticeScore` | The result of a check. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>right</code></td><td><code>number</code></td><td>points reached: one per gap, box, line, item, thing in a picture and traced drawing</td></tr><tr><td><code>total</code></td><td><code>number</code></td><td>points to reach</td></tr><tr><td><code>results</code></td><td><code>Record&lt;string, WsPracticeResult&gt;</code></td><td>the result of every graded field, by its id</td></tr></table> |
| `WsPracticeTraceOptions` | Options of a trace score. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>size?</code></td><td><code>number</code></td><td>the size of the drawing (the shorter side of its viewBox; default 100)</td></tr><tr><td><code>tolerance?</code></td><td><code>number</code></td><td>how far from the path still counts as on it, in percent of the size (default 6)</td></tr></table> |
| `WsPracticeTraceScore` | How close a drawing is to the path it should follow. <table><tr><th>Field</th><th>Type</th><th>Description</th></tr><tr><td><code>percent</code></td><td><code>number</code></td><td>the smaller of coverage and accuracy, 0 to 100</td></tr><tr><td><code>coverage</code></td><td><code>number</code></td><td>the share of the expected path the drawing covers, 0 to 1</td></tr><tr><td><code>accuracy</code></td><td><code>number</code></td><td>the share of the drawing that stays on the expected path, 0 to 1</td></tr><tr><td><code>deviation</code></td><td><code>number</code></td><td>the mean distance of the drawing from the path, in units of the drawing</td></tr><tr><td><code>missed</code></td><td><code>string</code></td><td>the parts of the expected path left out, as SVG path data</td></tr><tr><td><code>stray</code></td><td><code>string</code></td><td>the parts of the drawing off the path, as SVG path data</td></tr></table> |

---

## Results

| `data-result` | Means |
|---|---|
| `right` | As in the key; spaces and quote marks aside |
| `close` | Only capitals, punctuation or ae / ss for ä / ß differ; a part of several answers; a drawing within 20 points of passing |
| `wrong` | Something else |
| `missing` | No answer |

Only `right` earns the point. A drawing is compared with its path in equal steps: coverage is the share of the path with ink near it, accuracy the share of the ink near the path, and the smaller one is the closeness it shows. Missed parts are marked wide, strays in red.

---

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| fields | native text fields | named "Lücke 3" / "Gap 3"; `aria-invalid` after a check |
| words, tiles, items | `role="button"` in a `role="group"` | Tab, Enter or Space |
| matched items | `aria-description` | "connected to b"; Delete takes the line away, Escape the choice |
| drawing | `role="application"` | arrows move the pen (Shift further), Space puts it down and lifts it, Backspace removes a stroke |
| picture | `role="application"` | arrows move the pointer, Enter sets or removes a cross |
| result sign | `role="img"` + `aria-label` | right, almost right, wrong, missing - never colour alone |
| score | `<output>` | announced after a check |

---

## Notes

- **The key is in the page** - `data-solution` can be read in the source. This is practice, not an exam: a graded test keeps its key on a server and reads the answers from the state.
- **Print** - the bar and the tools stay off paper; what the learner wrote and drew prints.
- **Examples** - an example's radio group is locked, its word in the bank stays struck.
- **Pens** - once a stylus has drawn, a hand resting on the glass draws nothing.
