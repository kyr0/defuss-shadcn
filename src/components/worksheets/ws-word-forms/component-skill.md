---
name: Word Forms
type: MOL
section: worksheets
why: A grid of words to inflect - the article before the noun, the plural after it, or a Singular | Plural table - with an underlined Beispiel line.
when: Genus, plural, verb forms, comparison - one word per item. Forms inside sentences are a Gap Text; a paradigm to fill is a Category Table.
where: dist/components/ws-word-forms/ws-word-forms.css
supportedStates: default
---

# Pattern: Word Forms

## Native basis

A `<section class="ws-word-forms">`: head, optional `<p class="ws-word-forms-example">`, then `<ul class="ws-word-forms-items">` (prefix, pairs) or `<table class="ws-word-forms-table">` (table).

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`<table>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table) - statements, columns and categories as a real table
- [`<ul>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul) - the words, phrases and items as a list

---

## Structure

```html
<section class="ws-word-forms">
  <header class="ws-task-head" data-variant="plain">
    <h2 class="ws-task-title">Genus</h2>
    <span class="ws-task-number">1</span>
    <p class="ws-task-instruction">Schreibe den Artikel: der, die oder das?</p>
  </header>
  <p class="ws-word-forms-example"><span class="ws-word-forms-example-label">Beispiel:</span> <span class="ws-gap" data-solution="der" data-example data-size="sm"></span> Tisch</p>
  <ul class="ws-word-forms-items">
    <li><span class="ws-gap" data-solution="die" data-size="sm"></span> Lampe</li>
    <li><span class="ws-gap" data-solution="das" data-size="sm"></span> Buch</li>
    <li><span class="ws-gap" data-solution="der" data-size="sm"></span> Stuhl</li>
    <li><span class="ws-gap" data-solution="das" data-size="sm"></span> Fenster</li>
    <li><span class="ws-gap" data-solution="die" data-size="sm"></span> Tasche</li>
    <li><span class="ws-gap" data-solution="der" data-size="sm"></span> Schlüssel</li>
  </ul>
</section>
```


Composes: Task Head (`ws-task-head`), Gap (`ws-gap`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `prefix` (default), `pairs`, `table` | the gap before the word, the gap after the word filling the rest of the cell, or a headed table |
| `data-columns` | `1`, `2` (default), `3`, `4` | items per row |

## Sizes

Line height 1.9; the gaps carry their own size (`sm` for an article).

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-word-forms-table th` | `scope="col"` | Singular / Plural |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
