---
name: Sentence Building
type: MOL
section: worksheets
why: Put words in order or transform a sentence and write the result on a line that carries the solved sentence.
when: Word order, passive, perfect, subordinate clauses. Single forms are Word Forms; free writing is a Writing Task.
where: dist/components/ws-sentence-build/ws-sentence-build.css
supportedStates: default
---

# Pattern: Sentence Building

## Native basis

A `<section class="ws-sentence-build">`: head, then `<ol class="ws-sentence-build-items">` - each `<li>` `ul.ws-tiles` or `<p class="ws-sentence-build-prompt">`, then `.ws-write-lines`.

---

## Native Web APIs
- [`<ol>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol) - numbered items
- [`attr()`](https://developer.mozilla.org/en-US/docs/Web/CSS/attr) - the answer is the element's own data attribute, printed by ::after - one source for sheet and key
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor
- [`break-inside`](https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside) - an exercise never splits across pages

---

## Structure

```html
<section class="ws-sentence-build">
  <header class="ws-task-head" data-level="sub">
    <span class="ws-task-number">a</span>
    <p class="ws-task-instruction">Bilden Sie Sätze im Passiv.</p>
  </header>
  <ol class="ws-sentence-build-items">
    <li>
      <ul class="ws-tiles" aria-label="Wörter"><li>gewählt</li><li>vom Landtag</li><li>wird</li><li>die Ministerpräsidentin</li></ul>
      <div class="ws-write-lines"><span data-solution="Die Ministerpräsidentin wird vom Landtag gewählt." data-example></span></div>
    </li>
    <li>
      <ul class="ws-tiles" aria-label="Wörter"><li>ernannt</li><li>werden</li><li>die Bundesminister</li><li>vom Bundespräsidenten</li></ul>
      <div class="ws-write-lines"><span data-solution="Die Bundesminister werden vom Bundespräsidenten ernannt."></span></div>
    </li>
    <li>
      <ul class="ws-tiles" aria-label="Wörter"><li>alle vier Jahre</li><li>der Bundestag</li><li>gewählt</li><li>wird</li></ul>
      <div class="ws-write-lines"><span data-solution="Der Bundestag wird alle vier Jahre gewählt."></span></div>
    </li>
  </ol>
</section>
```


Composes: Task Head (`ws-task-head`), Tiles (`ws-tiles`), Write Lines (`ws-write-lines`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `tiles` (default), `transform` | scrambled tiles, or a sentence to rewrite (an arrow after the prompt) |

## Sizes

One 8.5mm line per item by default.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-tiles` | `aria-label` | Wörter |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
