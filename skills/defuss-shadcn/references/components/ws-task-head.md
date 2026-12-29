---
name: Task Head
type: ATM
section: worksheets
why: The head of one exercise - its number, an optional title and the instruction - in five looks (number square, circle, plain photocopy style, display number, a first reader's dotted rule) from one markup.
when: At the top of every exercise on a worksheet - a ws-* molecule starts with it. A section heading above several exercises is a Banner; a rule box is a Note.
where: dist/components/ws-task-head/ws-task-head.css
supportedStates: default
---

# Pattern: Task Head

## Native basis

A `<header class="ws-task-head">` with the number (`.ws-task-number`), an optional title (`<h2 class="ws-task-title">`) and the instruction (`<p class="ws-task-instruction">`). A grid: the number beside the title, the instruction below - without a title the instruction takes its place. An optional `svg.ws-task-icon` (a pencil, headphones) sits at the end.

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - the layout follows the parts that are present
- [`radial-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient) - dotted rules, eyes of a face
- [`Custom properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) - the sheet's private --_ws-* palette, read with theme-token fallbacks
- [`text-wrap`](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap) - balanced titles, no orphans in instructions
- [`Logical properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values) - inline / block sides - right-to-left works
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<header class="ws-task-head">
  <span class="ws-task-number">2</span>
  <h2 class="ws-task-title">Der Bundestag</h2>
  <p class="ws-task-instruction">Lesen Sie den Text und ergänzen Sie die Wörter. Ein Wort passt nicht.</p>
</header>
```

- The title is optional; without it the instruction sits beside the number.
- In `data-variant="plain"` the title becomes the small section label above the line (Nominativ, Plural).
- `svg.ws-task-icon` (aria-hidden) is optional; the rule variant shows it on the dotted line.

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `square` (default), `circle`, `plain`, `large`, `rule` | the number as a black square, a circle in the accent colour, `3.` in bold with a bold instruction (photocopy style), a display number in the accent colour, or a first reader's instruction right-aligned on a dotted rule |
| `data-level` | `sub` | a second-level head: the number prints as `a)` |
| `data-size` | `sm`, `lg` | 0.9em / 1.15em of the surrounding text |

## Sizes

The head scales with the text around it (em-based). `data-size="sm"` and `"lg"` step it down and up; the large variant's number is 2.6em.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-task-title` | `<h2>` | the exercise's heading - the sheet's title is the `<h1>` |
| `.ws-task-number` | - | plain text, read with the title |
| `svg.ws-task-icon` | `aria-hidden="true"` | decoration |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Instructions** - write them as imperative + product (Lesen Sie den Text und kreuzen Sie an.); the instruction is a `<p>`, so it wraps and balances like text.
- **Numbering** - the number is markup, not a counter: a sheet may skip or restart, and a reference (Exercise Reference (`ws-ref`)) can point at it.
