---
name: Self-Check
type: MOL
section: worksheets
why: Jetzt kann ich ... - can-do statements, each with a face scale, as an arrow list or ruled rows under a legend.
when: At the end of a sheet or a unit. A quiz with right answers is a Choice List.
where: dist/components/ws-self-check/ws-self-check.css
supportedStates: default
---

# Pattern: Self-Check

## Native basis

A `<section class="ws-self-check">`: head, optional `<p class="ws-self-check-legend">`, then `<ul class="ws-self-check-items">` - each `<li>` a `<span>` statement and a `fieldset.ws-face-scale`.

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`<fieldset>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset) - groups the options of one item
- [`<input type="radio">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio) - one right answer per group (same name)

---

## Structure

```html
<section class="ws-self-check">
  <header class="ws-task-head">
    <span class="ws-task-number">6</span>
    <h2 class="ws-task-title">Jetzt kann ich …</h2>
  </header>
  <ul class="ws-self-check-items">
    <li><span>die Verfassungsorgane des Bundes nennen und ihre Aufgaben erklären.</span>
        <fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
          <label><input type="radio" name="sc1" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
          <label><input type="radio" name="sc1" aria-label="es geht" /><span class="ws-face" data-face="ok"></span></label>
          <label><input type="radio" name="sc1" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span></label>
        </fieldset></li>
    <li><span>sagen, wer den Bundeskanzler, den Bundespräsidenten und den Ministerpräsidenten wählt.</span>
        <fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
          <label><input type="radio" name="sc2" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
          <label><input type="radio" name="sc2" aria-label="es geht" /><span class="ws-face" data-face="ok"></span></label>
          <label><input type="radio" name="sc2" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span></label>
        </fieldset></li>
    <li><span>Sätze im Passiv bilden: Die Kanzlerin wird vom Bundestag gewählt.</span>
        <fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
          <label><input type="radio" name="sc3" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
          <label><input type="radio" name="sc3" aria-label="es geht" /><span class="ws-face" data-face="ok"></span></label>
          <label><input type="radio" name="sc3" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span></label>
        </fieldset></li>
  </ul>
</section>
```


Composes: Task Head (`ws-task-head`), Face Scale (`ws-face-scale`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `list` (default), `table` | arrow bullets, or ruled rows without bullets |

## Sizes

The faces 1.3em.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `fieldset.ws-face-scale` | `aria-label` | Wie gut kann ich das? |

---

## Notes

- **Statements** - write them as can-do sentences that complete Jetzt kann ich ...
