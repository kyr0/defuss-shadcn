---
name: Write Lines
type: ATM
section: worksheets
why: Exactly the lines a task asks for - one element per line - ruled, dotted, a first reader's four-line ruling or a framed area, each line able to carry its solved sentence.
when: Wherever the learner writes a sentence or a text - corrections, transformations, a message. A single word goes in a Gap.
where: dist/components/ws-write-lines/ws-write-lines.css
supportedStates: default
---

# Pattern: Write Lines

## Native basis

A `<div class="ws-write-lines">` with one empty `<span>` per line (display: block, 8.5mm high, a rule at the bottom). The school ruling draws its four lines with gradients on each line.

---

## Native Web APIs
- [`linear-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/linear-gradient) - a cross or a rule drawn without an image
- [`attr()`](https://developer.mozilla.org/en-US/docs/Web/CSS/attr) - the answer is the element's own data attribute, printed by ::after - one source for sheet and key
- [`::before / ::after`](https://developer.mozilla.org/en-US/docs/Web/CSS/::after) - the reserve (an invisible copy of the answer) and the printed answer
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<div class="ws-write-lines">
  <span data-solution="Die Bundespräsidentin wird von der Bundesversammlung gewählt."></span>
  <span></span>
</div>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `ruled` (default), `dotted`, `school`, `box` | a rule per line, a dotted rule, the four-line ruling of a first reader (13mm), or the lines inside a frame |
| `data-size` | `sm`, `lg` | 6.5mm / 11mm per line instead of 8.5mm |

## Sizes

Line heights are in millimetres (printed handwriting): 6.5, 8.5 (default), 11 and 13mm (`school`).

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-write-lines` | `aria-hidden="true"` | on the learner's sheet the lines are decoration; leave it off in the key, so the solutions are read |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Count** - one span per line: the instruction (Schreiben Sie circa 60 Wörter) and the lines should agree (about 10 words per line).
