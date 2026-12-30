---
name: Draw Grid
type: MOL
section: worksheets
why: Draw what a sentence asks for - a grid of empty cells with the prompt at the top of each, optionally a line to write the word.
when: Reading comprehension for beginners (Male ein Ei.), vocabulary drawing. Writing only is Write Lines.
where: dist/components/ws-draw-grid/ws-draw-grid.css
supportedStates: default
---

# Pattern: Draw Grid

## Native basis

A `<section class="ws-draw-grid">`: head, then `<ul class="ws-draw-grid-cells">` - each `<li>` a `<p class="ws-draw-grid-prompt">` and optionally `.ws-write-lines` (pushed to the bottom).

---

## Native Web APIs
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`Custom properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) - the sheet's private --_ws-* palette, read with theme-token fallbacks
- [`break-inside`](https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside) - an exercise never splits across pages
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<section class="ws-draw-grid">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Lies und male.</p>
    <svg class="ws-task-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3l5 5L9 20l-6 1 1-6z"/><path d="M14 5l5 5"/></svg>
  </header>
  <ul class="ws-draw-grid-cells">
    <li><p class="ws-draw-grid-prompt">Male ein Ei.</p></li>
    <li><p class="ws-draw-grid-prompt">Male einen Mond.</p></li>
    <li><p class="ws-draw-grid-prompt">Male eine Maus.</p></li>
    <li><p class="ws-draw-grid-prompt">Male eine Melone.</p></li>
  </ul>
</section>
```


Composes: Task Head (`ws-task-head`), Trace (`ws-trace`), Write Lines (`ws-write-lines`).

A path to draw over goes after the prompt:

```html
<li>
  <p class="ws-draw-grid-prompt">Male ein Ei.</p>
  <div class="ws-trace" data-size="sm"><svg viewBox="0 0 100 100" role="img" aria-label="Ei"><path d="M50 10C68 10 84 48 84 72A34 34 0 0 1 16 72C16 48 32 10 50 10Z"/></svg></div>
</li>
```

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `grid` (default), `cards` | one ruled table of cells, or separate rounded cards |
| `data-columns` | `2` (default), `3` | cells per row |
| `data-size` | `sm`, `md` (default), `lg` | the cell height: 35mm, 55mm, 80mm |

## Sizes

Cell heights are printed sizes: 35, 55 (default) and 80mm.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-draw-grid-cells` | `<ul>` | one item per drawing |

---

## Notes

- **Page fit** - four 55mm cells take about half an A4 page.
