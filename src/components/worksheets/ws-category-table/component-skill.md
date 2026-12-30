---
name: Category Table
type: MOL
section: worksheets
why: Sort or complete by category - headed columns with gaps in the cells, a column tinted by one col element - tinted, ruled or boxed.
when: Bund | Land, der | die | das, a verb paradigm. Words to connect are Matching; one form per word is Word Forms.
where: dist/components/ws-category-table/ws-category-table.css
supportedStates: default
---

# Pattern: Category Table

## Native basis

A `<section class="ws-category-table">`: head, optional bank, then `<table class="ws-category-table-table">` with an optional `<caption>` (a dark bar), `<colgroup>` of `<col data-tone="1-5">`, row heads and gap cells.

---

## Native Web APIs
- [`<table>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table) - statements, columns and categories as a real table
- [`<col>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/col) - a whole column tinted by one element
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - tints and coloured labels survive printing
- [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) - the hue literals of the palette in light and dark

---

## Structure

```html
<section class="ws-category-table">
  <header class="ws-task-head">
    <span class="ws-task-number">2</span>
    <h2 class="ws-task-title">Bund und Land im Vergleich</h2>
    <p class="ws-task-instruction">Ergänzen Sie die Tabelle. Ein Wort passt nicht.</p>
  </header>
  <ul class="ws-word-bank" aria-label="Wörter">
    <li data-state="used">der Bundestag</li><li>der Landtag</li><li>die Bundesregierung</li><li>die Landesregierung</li><li>der/die Bundeskanzler/in</li><li>der/die Ministerpräsident/in</li><li data-distractor>der Bundesrat</li>
  </ul>
  <table class="ws-category-table-table">
    <colgroup><col /><col data-tone="1" /><col data-tone="2" /></colgroup>
    <thead><tr><th scope="col"><span class="sr-only">Organ</span></th><th scope="col">im Bund</th><th scope="col">im Bundesland</th></tr></thead>
    <tbody>
      <tr><th scope="row">das Parlament</th><td><span class="ws-gap" data-solution="der Bundestag" data-example></span></td><td><span class="ws-gap" data-solution="der Landtag"></span></td></tr>
      <tr><th scope="row">die Regierung</th><td><span class="ws-gap" data-solution="die Bundesregierung"></span></td><td><span class="ws-gap" data-solution="die Landesregierung"></span></td></tr>
      <tr><th scope="row">Chef/in der Regierung</th><td><span class="ws-gap" data-solution="der/die Bundeskanzler/in"></span></td><td><span class="ws-gap" data-solution="der/die Ministerpräsident/in"></span></td></tr>
    </tbody>
  </table>
</section>
```


Composes: Task Head (`ws-task-head`), Word Bank (`ws-word-bank`), Gap (`ws-gap`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `tinted` (default), `lined`, `boxed` | tinted columns and rules between the rows, rules only, or every cell framed |
| `col data-tone` | `1`-`5` | green, yellow, blue, rose, grey (`tinted` only) |

## Sizes

0.95em text; row heads 30% wide.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `th` | `scope` | col for the categories, row for the row heads |
| `caption` | - | names the table |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Tints** - hue literals in the component CSS (the token boundary), light and dark via `light-dark()`; they print (`print-color-adjust: exact`).
