---
name: Picture Choice
type: MOL
section: worksheets
why: A picture and its options - a first reader's syllable choice (moon - Ma / Mo / Mi) or a word to pick for a photo - in a grid of items.
when: Initial sounds, syllables, words for pictures. Questions without pictures are a Choice List; things to find in one picture are Picture Search.
where: dist/components/ws-picture-choice/ws-picture-choice.css
supportedStates: default
---

# Pattern: Picture Choice

## Native basis

A `<section class="ws-picture-choice">`: head, then `<ul class="ws-picture-choice-items">` - each `<li>` a `figure.ws-picture` and a `<fieldset class="ws-picture-choice-options">`.

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`<fieldset>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset) - groups the options of one item
- [`<input type="radio">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio) - one right answer per group (same name)
- [`Container queries`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) - columns collapse on a narrow sheet

---

## Structure

```html
<section class="ws-picture-choice">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Welcher Anfang passt? Kreuze an.</p>
    <svg class="ws-task-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3l5 5L9 20l-6 1 1-6z"/><path d="M14 5l5 5"/></svg>
  </header>
  <ul class="ws-picture-choice-items">
    <li>
      <figure class="ws-picture" data-variant="illustration"><svg viewBox="0 0 100 100" role="img" aria-label="Mond"><path d="M64 14a36 36 0 1 0 22 62A31 31 0 0 1 64 14z" fill="#f6d55c" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="44" r="2.6" fill="currentColor"/><path d="M52 60q6 5 13 1" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc1" /> Ma</label>
        <label class="ws-choice" data-correct data-example data-variant="syllable"><input type="radio" name="pc1" /> Mo</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc1" /> Mi</label>
      </fieldset>
    </li>
    <li>
      <figure class="ws-picture" data-variant="illustration" data-tone="yellow"><svg viewBox="0 0 100 100" role="img" aria-label="Milch"><path d="M40 10h20v12l9 13v51a5 5 0 0 1-5 5H36a5 5 0 0 1-5-5V35l9-13z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 50h38v22H31z" fill="#9cc9e8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 22h20" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc2" /> Mo</label>
        <label class="ws-choice" data-correct data-variant="syllable"><input type="radio" name="pc2" /> Mi</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc2" /> Mu</label>
      </fieldset>
    </li>
    <li>
      <figure class="ws-picture" data-variant="illustration" data-tone="blue"><svg viewBox="0 0 100 100" role="img" aria-label="Maus"><rect x="30" y="30" width="40" height="58" rx="20" fill="#e8e8ee" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 30v20M30 50h40" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 30C50 18 60 16 66 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-correct data-variant="syllable"><input type="radio" name="pc3" /> Ma</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc3" /> Me</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc3" /> Mu</label>
      </fieldset>
    </li>
    <li>
      <figure class="ws-picture" data-variant="illustration" data-tone="rose"><svg viewBox="0 0 100 100" role="img" aria-label="Muschel"><path d="M50 86 14 46a40 40 0 0 1 72 0z" fill="#f3d9b1" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 86 30 32M50 86 50 26M50 86 70 32M50 86 22 40M50 86 78 40" fill="none" stroke="currentColor" stroke-width="2"/><path d="M42 86h16" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc4" /> Mi</label>
        <label class="ws-choice" data-correct data-variant="syllable"><input type="radio" name="pc4" /> Mu</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc4" /> Mo</label>
      </fieldset>
    </li>
  </ul>
</section>
```


Composes: Task Head (`ws-task-head`), Picture (`ws-picture`), Choice (`ws-choice`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `syllable` (default), `words` | large circles and large text (use `ws-choice data-variant="syllable"`), or ordinary options under a wider picture |
| `data-columns` | `1`, `2` (default), `3`, `4` | items per row (one column below 110mm) |

## Sizes

The picture is at most 30mm wide (`words`: 38mm).

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `fieldset` | `aria-label` | names the item (Anfang, Tier 1) |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Photos** - hosted photos only (`images/photos/...`).
