---
name: Picture Gaps
type: MOL
section: worksheets
why: Sentences completed with the help of pictures - one picture and one numbered sentence with a gap per item - beside or under each picture.
when: Adjectives, nouns, verbs that a picture shows (Der Tee ist heiß.). Pictures to tick are Picture Choice; a gap text without pictures is Gap Text.
where: dist/components/ws-picture-gaps/ws-picture-gaps.css
supportedStates: default
---

# Pattern: Picture Gaps

## Native basis

A `<section class="ws-picture-gaps">`: head, optional bank, then `<ol class="ws-picture-gaps-items">` - each `<li>` a `figure.ws-picture` and a `<p class="ws-picture-gaps-text">` numbered by a CSS counter.

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`CSS counters`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_counter_styles/Using_CSS_counters) - item numbers without hand-written digits
- [`Container queries`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) - columns collapse on a narrow sheet
- [`break-inside`](https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside) - an exercise never splits across pages

---

## Structure

```html
<section class="ws-picture-gaps">
  <header class="ws-task-head" data-variant="large">
    <span class="ws-task-number">12</span>
    <p class="ws-task-instruction">Was passt? Ergänzen Sie das Adjektiv.</p>
  </header>
  <ul class="ws-word-bank" aria-label="Adjektive">
    <li data-state="used">lang</li><li>heiß</li><li>alt</li><li>groß</li><li>klein</li><li data-distractor>neu</li>
  </ul>
  <ol class="ws-picture-gaps-items">
    <li><figure class="ws-picture" data-variant="illustration" data-tone="green"><svg viewBox="0 0 100 100" role="img" aria-label="Langer Weg"><path d="M0 46h100v54H0z" fill="#d7ecd0"/><path d="M44 46h12l30 54H14z" fill="#d6d6d6" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 52v8M50 68v10M50 86v12" stroke="#fff" stroke-width="3"/><path d="M0 46h100" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></figure><p class="ws-picture-gaps-text">Der Weg ist <span class="ws-gap" data-solution="lang" data-example></span>.</p></li>
    <li><figure class="ws-picture" data-variant="illustration" data-tone="rose"><svg viewBox="0 0 100 100" role="img" aria-label="Tasse Tee"><path d="M22 46h46v18a20 20 0 0 1-20 20h-6a20 20 0 0 1-20-20z" fill="#f0e2d0" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 52h6a9 9 0 0 1 0 18h-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 36q-6-8 0-16M48 36q-6-8 0-16M60 36q-6-8 0-16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></figure><p class="ws-picture-gaps-text">Der Tee ist <span class="ws-gap" data-solution="heiß"></span>.</p></li>
    <li><figure class="ws-picture" data-variant="illustration" data-tone="yellow"><svg viewBox="0 0 100 100" role="img" aria-label="Altes Haus"><path d="M18 48 50 18l32 30v42H18z" fill="#e3d2b8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 56h14v14H28zM58 56h14v14H58z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 56l14 14M72 56 58 70" stroke="currentColor" stroke-width="2"/><path d="M44 90V76h12v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 34l6 4M64 30l-4 6" stroke="currentColor" stroke-width="2"/></svg></figure><p class="ws-picture-gaps-text">Das Haus ist <span class="ws-gap" data-solution="alt"></span>.</p></li>
    <li><figure class="ws-picture" data-variant="illustration" data-tone="blue"><svg viewBox="0 0 100 100" role="img" aria-label="Baum und Busch"><path d="M30 92V60" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="38" r="24" fill="#8fcf8f" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="74" cy="80" rx="16" ry="12" fill="#a8d8a8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 92h88" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></figure><p class="ws-picture-gaps-text">Der Baum ist <span class="ws-gap" data-solution="groß"></span>, der Busch ist <span class="ws-gap" data-solution="klein"></span>.</p></li>
  </ol>
</section>
```


Composes: Task Head (`ws-task-head`), Word Bank (`ws-word-bank`), Picture (`ws-picture`), Gap (`ws-gap`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `rows` (default), `grid` | the picture (20-26mm) beside the sentence, or two columns with the sentence under the picture (at most 42mm; one column below 110mm) |

## Sizes

The picture column is 20-26mm (printed sizes); in `grid` a picture is at most 42mm wide. Sentence line height 2.1.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `figure` | - | the picture's `alt` / `aria-label` names what the sentence needs |

---

## Notes

- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
