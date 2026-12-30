---
name: Gap
type: ATM
section: worksheets
why: One blank that carries its own answer - as wide as the answer plus room for handwriting, so the answer key never overflows the line.
when: Every fill-in blank - in a sentence, a table cell, a word list. A whole line to write on is Write Lines; a box for one letter is an Answer Box.
where: dist/components/ws-gap/ws-gap.css
supportedStates: default
---

# Pattern: Gap

## Native basis

An empty `<span class="ws-gap" data-solution="...">`. `::before` holds an invisible copy of the answer in bold - the widest face it can print in - so the gap is always wide enough; `::after` prints the answer in the key or in the example. Line, box, dotted rule or shade.

---

## Native Web APIs
- [`attr()`](https://developer.mozilla.org/en-US/docs/Web/CSS/attr) - the answer is the element's own data attribute, printed by ::after - one source for sheet and key
- [`::before / ::after`](https://developer.mozilla.org/en-US/docs/Web/CSS/::after) - the reserve (an invisible copy of the answer) and the printed answer
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor
- [`Custom properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) - the sheet's private --_ws-* palette, read with theme-token fallbacks
- [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) - the hue literals of the palette in light and dark
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<p>Der Bundestag <span class="ws-gap" data-solution="beschließt"></span> die Gesetze.</p>
```

- Leave the span empty - the answer is the attribute.
- `data-example` on the first gap shows the solved model in handwriting.
- A gap without `data-solution` (an open answer) keeps its minimum width.

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `line` (default), `box`, `dotted`, `shade` | a rule under the gap, a framed box, a dotted rule, or a shaded field without a rule |
| `data-example` | (boolean) | prints the answer in the example colour in a handwriting face |
| `data-size` | `sm`, `md` (default), `lg`, `xl`, `end` | the minimum width: 3em, 7em, 12em, 18em, or a word ending (1.6em: trink_e) |

## Sizes

The width is the larger of the size's minimum and the answer in bold. `end` is for an ending inside a word, without side padding.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-gap` | - | empty to assistive technology on the learner's sheet; for an on-screen exercise use a text input |
| `.ws-gap::after` | - | the answer in the key is generated content and is read out |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Width** - the reserve is the answer in bold, so the key never overflows; for a learner who writes large, add `data-size="lg"`.
- **Checkers** - a word bank's words should each be the `data-solution` of a gap (or a distractor); a script can check that from the markup.
