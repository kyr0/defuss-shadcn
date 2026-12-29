---
name: Word Bank
type: ATM
section: worksheets
why: The words an exercise offers as a list - word chips, a dashed word box, a first reader's word cards or a plain line - with the used example struck through.
when: Above a gap text, a table, a picture search - wherever the learner picks from given words. Scrambled words of one sentence are Tiles; one large word is a Word Card.
where: dist/components/ws-word-bank/ws-word-bank.css
supportedStates: default
---

# Pattern: Word Bank

## Native basis

A `<ul class="ws-word-bank">` of `<li>` words. `<span data-tone="muted">` greys part of a word (a first reader shows the known letters dark).

---

## Native Web APIs
- [`<ul>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul) - the words, phrases and items as a list
- [`linear-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/linear-gradient) - a cross or a rule drawn without an image
- [`color-mix()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix) - rules and tints derived from the ink
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<ul class="ws-word-bank" aria-label="Wörter">
  <li data-state="used">Abgeordnete</li>
  <li>vier</li>
  <li data-distractor>fünf</li>
</ul>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `chips` (default), `box`, `cards`, `plain` | green chips, a dashed word box with white pills, a grid of framed word cards (the used one struck through diagonally), or a plain line with dots between the words |
| `li data-state` | `used` | the example's word, struck through |
| `li data-distractor` | (boolean) | a word no gap needs - no visual difference |

## Sizes

The words take the text size; `cards` sets them to 1.3em.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-word-bank` | `aria-label` | names the list (Wörter) |
| `li[data-state=used]` | - | the strike-through is visual; the word stays readable |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Distractors** - say in the instruction how many words do not fit (Ein Wort passt nicht.).
