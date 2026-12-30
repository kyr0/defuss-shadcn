---
name: Model Answer
type: ATM
section: worksheets
why: The solution of an open task, hidden on the learner's sheet and printed in the key - or always visible as a printed key at the end of a sheet.
when: After an open task (a text to write, a sentence to explain). The answer of a gap, a box or an option is on that element.
where: dist/components/ws-model-answer/ws-model-answer.css
supportedStates: default
---

# Pattern: Model Answer

## Native basis

A `<div class="ws-model-answer">` with an optional `.ws-model-answer-title` and paragraphs.

---

## Native Web APIs
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor
- [`break-inside`](https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside) - an exercise never splits across pages
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<div class="ws-model-answer">
  <p class="ws-model-answer-title">Lösungsvorschlag</p>
  <p>Der Bundesrat ist ein Verfassungsorgan des Bundes, aber in ihm sitzen Vertreterinnen und Vertreter der Länder.</p>
</div>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `bar` (default), `boxed`, `key` | hidden until the key, then a solution-colour bar; hidden until the key, then a Lösung pill above the text; or always visible (a printed key) |

## Sizes

The text size.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-model-answer` | - | `display: none` on the learner's sheet - not read; in the key it is read in order |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **key** - for sheets whose key is printed at the end (self-study): use `data-variant="key"` and place it last.
