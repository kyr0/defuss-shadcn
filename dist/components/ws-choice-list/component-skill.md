---
name: Choice List
type: MOL
section: worksheets
why: Multiple choice - numbered questions with options under them, in a row, in two columns, or inside the sentence - with the key crossed in the solution colour.
when: Comprehension questions, which article, which ending. Statements with richtig / falsch are True / False; options under pictures are Picture Choice.
where: dist/components/ws-choice-list/ws-choice-list.css
supportedStates: default
---

# Pattern: Choice List

## Native basis

A `<section class="ws-choice-list">`: head, then `<ol class="ws-choice-list-items">` - each `<li>` a `.ws-choice-list-question` and a `<fieldset class="ws-choice-list-options">` of `label.ws-choice`; the inline variant puts the options in the sentence.

---

## Native Web APIs
- [`<fieldset>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset) - groups the options of one item
- [`<input type="radio">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio) - one right answer per group (same name)
- [`<input type="checkbox">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox) - several right answers; ticked on screen, empty in print
- [`CSS counters`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_counter_styles/Using_CSS_counters) - item numbers without hand-written digits
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`Container queries`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) - columns collapse on a narrow sheet

---

## Structure

```html
<section class="ws-choice-list">
  <header class="ws-task-head">
    <span class="ws-task-number">1</span>
    <h2 class="ws-task-title">Ein Chat vor der Landtagswahl</h2>
    <p class="ws-task-instruction">Was ist richtig? Kreuzen Sie an. Nur eine Antwort ist richtig.</p>
  </header>
  <ol class="ws-choice-list-items">
    <li>
      <p class="ws-choice-list-question">Bei der Landtagswahl wählen die Wahlberechtigten …</p>
      <fieldset class="ws-choice-list-options">
        <label class="ws-choice"><input type="radio" name="cs1" /> den Ministerpräsidenten oder die Ministerpräsidentin.</label>
        <label class="ws-choice" data-correct><input type="radio" name="cs1" /> die Abgeordneten des Landtags.</label>
        <label class="ws-choice"><input type="radio" name="cs1" /> die Mitglieder des Bundesrats.</label>
      </fieldset>
    </li>
    <li>
      <p class="ws-choice-list-question">Den Ministerpräsidenten oder die Ministerpräsidentin wählt …</p>
      <fieldset class="ws-choice-list-options">
        <label class="ws-choice"><input type="radio" name="cs2" /> der Bundestag.</label>
        <label class="ws-choice" data-correct><input type="radio" name="cs2" /> der Landtag.</label>
        <label class="ws-choice"><input type="radio" name="cs2" /> die Bundesversammlung.</label>
      </fieldset>
    </li>
    <li>
      <p class="ws-choice-list-question">Eine Landtagswahl ist auch für die Bundespolitik wichtig, weil …</p>
      <fieldset class="ws-choice-list-options">
        <label class="ws-choice"><input type="radio" name="cs3" /> der Landtag die Gesetze für ganz Deutschland beschließt.</label>
        <label class="ws-choice" data-correct><input type="radio" name="cs3" /> sich danach die Mehrheit im Bundesrat ändern kann.</label>
        <label class="ws-choice"><input type="radio" name="cs3" /> der Landtag den Bundeskanzler wählt.</label>
      </fieldset>
    </li>
  </ol>
</section>
```

- One radio group (`name`) per question; checkboxes when several options are right (announce it in the instruction).

Composes: Task Head (`ws-task-head`), Choice (`ws-choice`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `stacked` (default), `row`, `columns`, `inline` | options under the question, options side by side, two columns of questions (one below 110mm), or the options as pills inside the sentence |

## Sizes

Questions 0.8em apart; the options take the text size.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-choice-list-options` | `<fieldset>` | groups one question's options; add `aria-label` or a `<legend>` when the question is not right before it |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
