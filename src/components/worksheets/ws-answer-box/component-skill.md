---
name: Answer Box
type: ATM
section: worksheets
why: A box for one letter or number - the answer row of a matching, a position in an ordering - that carries its key.
when: Wherever the learner writes a single letter or number - matching, ordering, which text a statement belongs to. A word or a phrase goes in a Gap.
where: dist/components/ws-answer-box/ws-answer-box.css
supportedStates: default
---

# Pattern: Answer Box

## Native basis

An empty `<span class="ws-answer-box" data-key="e">`; `::after` prints the key or the example.

---

## Native Web APIs
- [`attr()`](https://developer.mozilla.org/en-US/docs/Web/CSS/attr) - the answer is the element's own data attribute, printed by ::after - one source for sheet and key
- [`::before / ::after`](https://developer.mozilla.org/en-US/docs/Web/CSS/::after) - the reserve (an invisible copy of the answer) and the printed answer
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<span class="ws-answer-box" data-key="e"></span>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `box` (default), `circle`, `line` | a square, a circle, or a short line |
| `data-example` | (boolean) | prints the key by hand in the example colour |
| `data-size` | `sm`, `lg` | 1.4em / 2.3em instead of 1.75em |

## Sizes

1.75em square by default (relative to the text): `sm` 1.4em, `lg` 2.3em.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-answer-box` | - | empty on the learner's sheet; name the row it belongs to in the text before it (1.) |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
