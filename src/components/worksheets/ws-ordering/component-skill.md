---
name: Ordering
type: MOL
section: worksheets
why: Put events or steps in order - lettered sentences in scrambled order and an answer row of boxes, or a box before each sentence for its position.
when: Story events, a process, a daily routine. Two lists to connect are Matching; words of one sentence are Sentence Building.
where: dist/components/ws-ordering/ws-ordering.css
supportedStates: default
---

# Pattern: Ordering

## Native basis

A `<section class="ws-ordering">`: head, `<ul class="ws-ordering-items">` (each `<li>` a `.ws-ordering-label` and the sentence; in `numbered` an answer box first), then `<ol class="ws-ordering-answers">` (`boxes`).

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`<ul>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul) - the words, phrases and items as a list
- [`attr()`](https://developer.mozilla.org/en-US/docs/Web/CSS/attr) - the answer is the element's own data attribute, printed by ::after - one source for sheet and key
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor

---

## Structure

```html
<section class="ws-ordering">
  <header class="ws-task-head">
    <span class="ws-task-number">3</span>
    <h2 class="ws-task-title">Nach der Landtagswahl: Was passiert im Bundesrat?</h2>
    <p class="ws-task-instruction">In welcher Reihenfolge passiert das? Schreiben Sie die Buchstaben in die Kästchen.</p>
  </header>
  <ul class="ws-ordering-items">
    <li><span class="ws-ordering-label">A</span> Die Mehrheit im Bundesrat ändert sich.</li>
    <li><span class="ws-ordering-label">B</span> Die Bürgerinnen und Bürger wählen einen neuen Landtag.</li>
    <li><span class="ws-ordering-label">C</span> Das Regieren wird für die Bundesregierung schwieriger.</li>
    <li><span class="ws-ordering-label">D</span> Die neue Landesregierung schickt andere Vertreterinnen und Vertreter in den Bundesrat.</li>
    <li><span class="ws-ordering-label">E</span> Der Landtag wählt eine neue Ministerpräsidentin.</li>
  </ul>
  <ol class="ws-ordering-answers">
    <li>1. <span class="ws-answer-box" data-key="B" data-example></span></li><li>2. <span class="ws-answer-box" data-key="E"></span></li><li>3. <span class="ws-answer-box" data-key="D"></span></li><li>4. <span class="ws-answer-box" data-key="A"></span></li><li>5. <span class="ws-answer-box" data-key="C"></span></li>
  </ol>
</section>
```


Composes: Task Head (`ws-task-head`), Answer Box (`ws-answer-box`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `boxes` (default), `numbered` | an answer row of boxes below the sentences, or a position box before each sentence |

## Sizes

The label column is 1.7em.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-ordering-items` | `<ul>` | unordered - the order is the task |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
