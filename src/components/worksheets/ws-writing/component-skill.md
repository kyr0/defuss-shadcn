---
name: Writing Task
type: MOL
section: worksheets
why: A writing task - a situation, the points to cover, phrases, lines and a model answer for the key - plain, as an incoming message or in the exam look.
when: Messages, e-mails, short texts. A sentence per item is Sentence Building; a supporting box is a Note.
where: dist/components/ws-writing/ws-writing.css
supportedStates: default
---

# Pattern: Writing Task

## Native basis

A `<section class="ws-writing">`: head, `<p class="ws-writing-situation">` (or a `ws-text-card`), optional `<ul class="ws-writing-meta">` (time, length) and `<ul class="ws-writing-points">`, then phrases, lines and a model answer.

---

## Native Web APIs
- [`<ul>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul) - the words, phrases and items as a list
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<section class="ws-writing" data-variant="message">
  <header class="ws-task-head">
    <span class="ws-task-number">5</span>
    <h2 class="ws-task-title">Eine Nachricht an Mariam</h2>
    <p class="ws-task-instruction">Antworten Sie Mariam. Schreiben Sie circa 60 Wörter.</p>
  </header>
  <p class="ws-writing-situation">Ich habe die letzte Stunde verpasst. Was ist eigentlich der Unterschied zwischen dem Bundestag und dem Bundesrat?</p>
  <ul class="ws-writing-points">
    <li>Wer sitzt im Bundestag und wer im Bundesrat?</li>
    <li>Werden die Mitglieder gewählt?</li>
    <li>Nennen Sie eine Aufgabe von jedem Organ.</li>
  </ul>
  <div class="ws-phrases">
    <p class="ws-phrases-title">So können Sie schreiben</p>
    <ul><li>Im Bundestag sitzen …</li><li>Die Abgeordneten werden … gewählt.</li></ul>
    <ul><li>Im Bundesrat sitzen dagegen …</li><li>Ein wichtiger Unterschied ist, dass …</li></ul>
  </div>
  <div class="ws-write-lines" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>
  <div class="ws-model-answer">
    <p class="ws-model-answer-title">Lösungsvorschlag</p>
    <p>Hallo Mariam, gute Besserung! Im Bundestag sitzen die Abgeordneten. Sie werden alle vier Jahre vom Volk gewählt. Der Bundestag beschließt die Gesetze. Im Bundesrat sitzen dagegen Vertreterinnen und Vertreter der 16 Landesregierungen. Sie werden nicht direkt gewählt. Der Bundesrat kontrolliert den Bundestag und kann Gesetze stoppen. Viele Grüße</p>
  </div>
</section>
```


Composes: Task Head (`ws-task-head`), Phrases (`ws-phrases`), Write Lines (`ws-write-lines`), Model Answer (`ws-model-answer`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `plain` (default), `message`, `exam` | a paragraph, a message bubble, or dark meta chips and square bullets |

## Sizes

Lines per the expected length: about 10 words per 8.5mm line.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-writing-points` | `<ul>` | the points to cover |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Length** - the instruction's word count and the number of lines should agree.
