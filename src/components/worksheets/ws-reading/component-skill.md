---
name: Reading
type: MOL
section: worksheets
why: Short texts of different types, labelled A, B, C, and statements that point at them with an answer box or a gap.
when: Reading for detail across several short texts. One text with true / false statements is a Text Card plus True / False.
where: dist/components/ws-reading/ws-reading.css
supportedStates: default
---

# Pattern: Reading

## Native basis

A `<section class="ws-reading">`: head, `<div class="ws-reading-texts">` of text cards, then `<ol class="ws-reading-statements">` - each `<li>` a statement `<span>` and an answer box or gap.

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`CSS counters`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_counter_styles/Using_CSS_counters) - item numbers without hand-written digits
- [`Container queries`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) - columns collapse on a narrow sheet

---

## Structure

```html
<section class="ws-reading">
  <header class="ws-task-head">
    <span class="ws-task-number">1</span>
    <h2 class="ws-task-title">Nachrichten aus dem Land</h2>
    <p class="ws-task-instruction">Lesen Sie die Texte. Welcher Text passt? Schreiben Sie A, B oder C.</p>
  </header>
  <div class="ws-reading-texts">
    <article class="ws-text-card" data-variant="news">
      <span class="ws-text-card-label">A</span>
      <div class="ws-text-card-body"><h3>Neue Ministerpräsidentin gewählt</h3><p>Der Landtag hat am Dienstag eine neue Ministerpräsidentin gewählt. Sie stellt ihre Regierung nächste Woche vor.</p></div>
    </article>
    <article class="ws-text-card" data-variant="forum">
      <span class="ws-text-card-label">B</span>
      <div class="ws-text-card-body"><p class="ws-text-card-meta">lena_aus_kiel</p><p>Ich gehe am Sonntag zum ersten Mal wählen. Meine Wahlbenachrichtigung ist gestern gekommen.</p></div>
    </article>
    <article class="ws-text-card" data-variant="notice">
      <span class="ws-text-card-label">C</span>
      <div class="ws-text-card-body"><h3>Wahllokal</h3><p>Am Sonntag ist das Wahllokal in der Schule von 8 bis 18 Uhr geöffnet.</p></div>
    </article>
  </div>
  <ol class="ws-reading-statements">
    <li><span>Eine Person wählt zum ersten Mal.</span><span class="ws-answer-box" data-key="B" data-example></span></li>
    <li><span>Hier steht, wann man wählen kann.</span><span class="ws-answer-box" data-key="C"></span></li>
    <li><span>Der Landtag hat eine Person gewählt.</span><span class="ws-answer-box" data-key="A"></span></li>
  </ol>
</section>
```


Composes: Task Head (`ws-task-head`), Text Card (`ws-text-card`), Answer Box (`ws-answer-box`), Gap (`ws-gap`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `stacked` (default), `columns` | the texts under each other, or in two columns (one below 110mm) |

## Sizes

Statements: number | text | answer.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `article.ws-text-card` | heading / `aria-label` | each text named |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Long texts** - give the exercise `data-break="allow"` on a sheet so it may break between the texts.
