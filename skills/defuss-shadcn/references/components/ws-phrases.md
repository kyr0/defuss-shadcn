---
name: Phrases
type: ATM
section: worksheets
why: The phrases (Redemittel) a speaking or writing task offers, in columns - between round brackets, on a card or as a list.
when: Beside a writing or speaking task. Single words to insert are a Word Bank; a rule is a Note.
where: dist/components/ws-phrases/ws-phrases.css
supportedStates: default
---

# Pattern: Phrases

## Native basis

A `<div class="ws-phrases">` with an optional `.ws-phrases-title` and one `<ul>` per column; the brackets are its `::before` / `::after`.

---

## Native Web APIs
- [`<ul>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul) - the words, phrases and items as a list
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<div class="ws-phrases">
  <p class="ws-phrases-title">So können Sie schreiben</p>
  <ul><li>Im Bundestag sitzen …</li><li>Die Abgeordneten werden … gewählt.</li></ul>
  <ul><li>Im Bundesrat sitzen dagegen …</li><li>Ein wichtiger Unterschied ist, dass …</li></ul>
</div>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `bracket` (default), `card`, `list` | italic phrases between round brackets, a framed card with a shaded title, or a list with arrow bullets |

## Sizes

The text size; the columns are at least 13em wide and wrap.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-phrases-title` | - | a `<p>`: use a heading element if the phrases are a section of their own |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Columns** - one `<ul>` per column (by function: begin / argue / end); they wrap below 26em.
