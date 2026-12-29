---
name: Grammar
type: MOL
section: worksheets
why: A rule with its examples - the explanation, bold example sentences with italic glosses, an optional track for the recording - plain, in a Merke box or with a paradigm table.
when: The grammar box of a learning page. A one-line rule beside a task is a Note; a table to fill is a Category Table.
where: dist/components/ws-grammar/ws-grammar.css
supportedStates: default
---

# Pattern: Grammar

## Native basis

A `<section class="ws-grammar">`: an optional `span.ws-track`, then `.ws-grammar-body` with paragraphs, `<ul class="ws-grammar-examples">` (`<b>` example + `.ws-grammar-gloss`) and an optional `<table class="ws-grammar-table">`.

---

## Native Web APIs
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - the layout follows the parts that are present
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`<table>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table) - statements, columns and categories as a real table
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - tints and coloured labels survive printing

---

## Structure

```html
<section class="ws-grammar">
  <span class="ws-track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2.5" y="14" width="5" height="7" rx="1.5"/><rect x="16.5" y="14" width="5" height="7" rx="1.5"/></svg><span class="ws-track-number">TR. 43</span></span>
  <div class="ws-grammar-body">
    <header class="ws-task-head" data-variant="large">
      <span class="ws-task-number">11</span>
      <h2 class="ws-task-title">Adjektive nach „sein“</h2>
    </header>
    <p>Nach „sein“ hat das Adjektiv keine Endung. Es ist im Singular und im Plural gleich.</p>
    <ul class="ws-grammar-examples">
      <li><b>Der Tee ist heiß.</b><span class="ws-grammar-gloss">The tea is hot.</span></li>
      <li><b>Die Häuser sind alt.</b><span class="ws-grammar-gloss">The houses are old.</span></li>
    </ul>
  </div>
</section>
```


Composes: Track (`ws-track`), Task Head (`ws-task-head`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `plain` (default), `boxed`, `table` | a textbook explanation, a tinted box with an accent bar, or the explanation with a paradigm table |

## Sizes

The text size; the track column is as wide as its icon.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-grammar-gloss` | - | a `<span>` in the example's `<li>`; set `lang` on it when it is another language (`lang="en"`) |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Glosses** - mark a translation with its language: `<span class="ws-grammar-gloss" lang="en">`.
