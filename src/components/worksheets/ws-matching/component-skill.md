---
name: Matching
type: MOL
section: worksheets
why: Connect the items of two lists - terms and explanations, pictures and words - as one grid whose rows line up, with an answer row of boxes or a first reader's drawn example line.
when: Vocabulary and definitions, pictures and words, the same word twice in a first reader. Putting items in order is Ordering; sorting into columns is Category Table.
where: dist/components/ws-matching/ws-matching.css
supportedStates: default
---

# Pattern: Matching

## Native basis

A `<section class="ws-matching">`: head, `<div class="ws-matching-columns">` with the left `<ol class="ws-matching-left">` and the right `<ul class="ws-matching-right">` (each `<li>` may start with a `.ws-matching-key`), then `<ol class="ws-matching-answers">`. In `cards` an optional `svg.ws-matching-example` in the middle column draws the solved first line.

---

## Native Web APIs
- [`display: contents`](https://developer.mozilla.org/en-US/docs/Web/CSS/display#contents) - two lists, one grid - their items share rows
- [`grid-auto-flow`](https://developer.mozilla.org/en-US/docs/Web/CSS/grid-auto-flow) - dense fills the left and the right column from the first row
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`<svg>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/svg) - a drawing inline - prints sharp at every size
- [`vector-effect`](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/vector-effect) - the example line keeps its width when the drawing stretches
- [`attr()`](https://developer.mozilla.org/en-US/docs/Web/CSS/attr) - the answer is the element's own data attribute, printed by ::after - one source for sheet and key
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor

---

## Structure

```html
<section class="ws-matching">
  <header class="ws-task-head">
    <span class="ws-task-number">1</span>
    <h2 class="ws-task-title">Wichtige Begriffe</h2>
    <p class="ws-task-instruction">Was bedeuten die Wörter? Verbinden Sie und schreiben Sie die Buchstaben in die Kästchen. Eine Erklärung passt nicht.</p>
  </header>
  <div class="ws-matching-columns">
    <ol class="ws-matching-left">
      <li><span class="ws-matching-key">1</span> die Fraktion</li>
      <li><span class="ws-matching-key">2</span> der/die Abgeordnete</li>
      <li><span class="ws-matching-key">3</span> die Legislative</li>
      <li><span class="ws-matching-key">4</span> das Staatsoberhaupt</li>
    </ol>
    <ul class="ws-matching-right">
      <li><span class="ws-matching-key">a</span> die höchste Vertreterin oder der höchste Vertreter des Staates</li>
      <li><span class="ws-matching-key">b</span> Hier arbeitet der Bundeskanzler oder die Bundeskanzlerin meistens.</li>
      <li><span class="ws-matching-key">c</span> die Abgeordneten einer Partei im Parlament</li>
      <li><span class="ws-matching-key">d</span> ein Mitglied in einem Parlament, das die Bürgerinnen und Bürger gewählt haben</li>
      <li><span class="ws-matching-key">e</span> Sie macht die Gesetze. Im Bund gehören der Bundestag und der Bundesrat dazu.</li>
    </ul>
  </div>
  <ol class="ws-matching-answers">
    <li>1. <span class="ws-answer-box" data-key="c" data-example></span></li>
    <li>2. <span class="ws-answer-box" data-key="d"></span></li>
    <li>3. <span class="ws-answer-box" data-key="e"></span></li>
    <li>4. <span class="ws-answer-box" data-key="a"></span></li>
  </ol>
</section>
```

- The right list may have one item more (a distractor); say so in the instruction.
- `svg.ws-matching-example` spans the rows it connects (`grid-row: 1 / 3` for row 1 to row 2), `viewBox="0 0 100 100"`, `preserveAspectRatio="none"`.
- In `cards`, the key is `data-key` on each left item (printed beside it in the key).

Composes: Task Head (`ws-task-head`), Answer Box (`ws-answer-box`), Picture (`ws-picture`), Word Card (`ws-word-card`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `list` (default), `cards`, `across` | framed items with dots at the inner edges and an answer row, a first reader's pictures and word cards with a wide gutter for the line, or the two lists as a top and a bottom row |

## Sizes

The gutter is 16mm (`cards`: 14-30mm, `across`: 12mm) - room to draw a line.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-matching-left / -right` | `<ol>` / `<ul>` | two lists in reading order: left first, then right |
| `svg.ws-matching-example` | `aria-hidden="true"` | the example line is visual |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Rows** - `grid-auto-flow: row dense` places the right items from row 1, beside the left ones; a long explanation makes its row taller on both sides.
