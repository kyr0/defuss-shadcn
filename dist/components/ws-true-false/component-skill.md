---
name: True / False
type: MOL
section: worksheets
why: Numbered statements in a table with a richtig and a falsch column - two radios per row, the key on the right one.
when: Comprehension checks after a text or a listening. Questions with more than two options are a Choice List.
where: dist/components/ws-true-false/ws-true-false.css
supportedStates: default
---

# Pattern: True / False

## Native basis

A `<section class="ws-true-false">`: head, then `<table class="ws-true-false-table">` - a header row (Aussage / richtig / falsch) and one row per statement, numbered by a CSS counter.

---

## Native Web APIs
- [`<table>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table) - statements, columns and categories as a real table
- [`<input type="radio">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio) - one right answer per group (same name)
- [`CSS counters`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_counter_styles/Using_CSS_counters) - item numbers without hand-written digits
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - tints and coloured labels survive printing

---

## Structure

```html
<section class="ws-true-false">
  <header class="ws-task-head">
    <span class="ws-task-number">3</span>
    <h2 class="ws-task-title">Richtig oder falsch?</h2>
    <p class="ws-task-instruction">Lesen Sie die Aussagen und kreuzen Sie an.</p>
  </header>
  <table class="ws-true-false-table">
    <thead><tr><th scope="col">Aussage</th><th scope="col">richtig</th><th scope="col">falsch</th></tr></thead>
    <tbody>
      <tr><td>Ein anderes Wort für die Bundesregierung ist „Bundeskabinett“.</td><td><label class="ws-choice" data-correct><input type="radio" name="tf1" aria-label="richtig" /></label></td><td><label class="ws-choice"><input type="radio" name="tf1" aria-label="falsch" /></label></td></tr>
      <tr><td>Der Bundespräsident oder die Bundespräsidentin leitet die Bundesregierung.</td><td><label class="ws-choice"><input type="radio" name="tf2" aria-label="richtig" /></label></td><td><label class="ws-choice" data-correct><input type="radio" name="tf2" aria-label="falsch" /></label></td></tr>
      <tr><td>In der Bundesversammlung sitzen nur die Abgeordneten des Bundestags.</td><td><label class="ws-choice"><input type="radio" name="tf3" aria-label="richtig" /></label></td><td><label class="ws-choice" data-correct><input type="radio" name="tf3" aria-label="falsch" /></label></td></tr>
      <tr><td>Der Bundeskanzler oder die Bundeskanzlerin schlägt die Bundesministerinnen und Bundesminister vor.</td><td><label class="ws-choice" data-correct><input type="radio" name="tf4" aria-label="richtig" /></label></td><td><label class="ws-choice"><input type="radio" name="tf4" aria-label="falsch" /></label></td></tr>
      <tr><td>Die Mitglieder des Bundesrats werden direkt vom Volk gewählt.</td><td><label class="ws-choice"><input type="radio" name="tf5" aria-label="richtig" /></label></td><td><label class="ws-choice" data-correct><input type="radio" name="tf5" aria-label="falsch" /></label></td></tr>
    </tbody>
  </table>
</section>
```


Composes: Task Head (`ws-task-head`), Choice (`ws-choice`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `table` (default), `zebra` | rules between the rows, or shaded odd rows without rules |

## Sizes

The answer columns are 4.6em wide.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `th` | `scope="col"` | the column heads name the radios' meaning; each input also has `aria-label` (richtig / falsch) |
| `td:first-child` | - | the statement |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Corrections** - a follow-up (Korrigieren Sie die falschen Aussagen.) is a second exercise with Write Lines (`ws-write-lines`) carrying `data-solution`.
