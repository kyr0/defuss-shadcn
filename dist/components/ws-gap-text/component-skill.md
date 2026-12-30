---
name: Gap Text
type: MOL
section: worksheets
why: A whole fill-in exercise - task head, word bank and the text with gaps - as running text, numbered sentences, base-form hints or a dialogue, with room for handwriting.
when: Cloze texts, verb forms, articles with a hint in brackets, a dialogue to complete. Gaps beside pictures are Picture Gaps; a table of forms is Word Forms.
where: dist/components/ws-gap-text/ws-gap-text.css
supportedStates: default
---

# Pattern: Gap Text

## Native basis

A `<section class="ws-gap-text">`: the head, the bank, then `<p class="ws-gap-text-body">` (prose), `<ol class="ws-gap-text-items">` (sentences, hints) or `<dl class="ws-gap-text-dialogue">` (dialogue). `.ws-gap-text-example` holds the solved model, `.ws-gap-text-hint` the base form.

---

## Native Web APIs
- [`<ol>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol) - numbered items
- [`<dl>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl) - speaker / line and label / value pairs
- [`::marker`](https://developer.mozilla.org/en-US/docs/Web/CSS/::marker) - the numbers of an ordered list in the accent style
- [`break-inside`](https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside) - an exercise never splits across pages
- [`text-wrap`](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap) - balanced titles, no orphans in instructions

---

## Structure

```html
<section class="ws-gap-text">
  <header class="ws-task-head">
    <span class="ws-task-number">2</span>
    <h2 class="ws-task-title">Der Bundestag</h2>
    <p class="ws-task-instruction">Lesen Sie den Text und ergänzen Sie die Wörter. Ein Wort passt nicht.</p>
  </header>
  <ul class="ws-word-bank" aria-label="Wörter">
    <li data-state="used">Abgeordnete</li><li>vier</li><li>Fraktion</li><li>beschließt</li><li>wählt</li><li>kontrolliert</li><li>Berlin</li><li data-distractor>fünf</li>
  </ul>
  <p class="ws-gap-text-body">Der Bundestag ist das Parlament für ganz Deutschland. Seine Mitglieder heißen <span class="ws-gap" data-solution="Abgeordnete" data-example></span>. Die Bürgerinnen und Bürger wählen sie alle <span class="ws-gap" data-solution="vier" data-size="sm"></span> Jahre. Die Abgeordneten einer Partei bilden zusammen eine <span class="ws-gap" data-solution="Fraktion"></span>. Der Bundestag <span class="ws-gap" data-solution="beschließt"></span> die Gesetze für ganz Deutschland. Er <span class="ws-gap" data-solution="wählt"></span> den Bundeskanzler oder die Bundeskanzlerin und er <span class="ws-gap" data-solution="kontrolliert"></span> die Bundesregierung. Der Bundestag hat seinen Sitz in <span class="ws-gap" data-solution="Berlin"></span>.</p>
</section>
```

- Every word of the bank is the `data-solution` of a gap, or `data-distractor`.
- The first gap is usually the solved example (`data-example`, its word `data-state="used"` in the bank).

Composes: Task Head (`ws-task-head`), Word Bank (`ws-word-bank`), Gap (`ws-gap`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `prose` (default), `sentences`, `hint`, `dialogue` | running text, numbered sentences, lines that start with the gap and give the base form in brackets (no numbers), or speaker | line rows |

## Sizes

Line height 2.05 (prose) / 1.95 (lists) - room for handwriting at 11pt.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-gap-text` | `<section>` | the exercise; its task title names it |
| `.ws-gap-text-items` | `<ol>` | numbered sentences |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Breaks** - the exercise never splits across pages (`break-inside: avoid`).
