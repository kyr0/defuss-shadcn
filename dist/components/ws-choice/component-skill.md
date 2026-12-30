---
name: Choice
type: ATM
section: worksheets
why: One option to tick as a native checkbox or radio drawn like a printed box - a cross when ticked, the key crossed in the solution colour.
when: Every option of multiple choice, true / false and a first reader's syllable choice. A list of questions with options is a Choice List; a statement table is True / False.
where: dist/components/ws-choice/ws-choice.css
supportedStates: default
---

# Pattern: Choice

## Native basis

A `<label class="ws-choice">` around an `<input>` (`appearance: none`) and the option text. The cross is two `linear-gradient()`s on the input in `currentColor` - no image, no font.

---

## Native Web APIs
- [`<input type="checkbox">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox) - several right answers; ticked on screen, empty in print
- [`<input type="radio">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio) - one right answer per group (same name)
- [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label) - the whole option is the hit area
- [`appearance`](https://developer.mozilla.org/en-US/docs/Web/CSS/appearance) - the native control drawn as a printed box
- [`linear-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/linear-gradient) - a cross or a rule drawn without an image
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<label class="ws-choice" data-correct><input type="radio" name="q1" /> von der Bundesversammlung gewählt</label>
<label class="ws-choice"><input type="radio" name="q1" /> direkt vom Volk gewählt</label>
```

- Radios of one item share a `name`; checkboxes allow several right answers.
- `data-correct` goes on the label of each right option; `data-example` on the solved model.

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `box` (default), `circle`, `pill`, `syllable` | a square, a circle, an option inside a sentence in a shaded box, or a first reader's large circle with large text (the example crossed in red) |
| `data-correct` | (boolean) | the right option - crossed in the solution colour in the key |
| `data-example` | (boolean) | crossed in the example colour on the learner's sheet |
| `data-size` | `sm`, `lg` | 0.9em / 1.2em |

## Sizes

The box is 1em of the option text; `syllable` sets the text to 1.7em.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `input` | native | checkbox / radio semantics, keyboard and focus ring come from the input |
| `label` | - | the option text is the accessible name |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **On screen** - the inputs work: a learner can tick on a tablet; `checked` is drawn as a cross. Print shows what is ticked, so print an empty sheet.
- **Not a form control in a form** - the inputs are for ticking, not for submitting; a graded online quiz is a Form with its own validation.
