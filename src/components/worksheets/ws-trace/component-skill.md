---
name: Trace
type: ATM
section: worksheets
why: The expected drawing is one SVG path - printed as a light grey dotted line to draw over, and the same path is what a Practice checks the learner's strokes against.
when: Tracing letters, numbers and shapes, or a drawing with a model to follow. An empty cell for a free drawing is the Draw Grid alone.
where: dist/components/ws-trace/ws-trace.css
supportedStates: default
---

# Pattern: Trace

## Native basis

A `<div class="ws-trace">` around one inline `<svg>`. Its shapes (`path`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `rect`) are the expected drawing and print as a dotted line. Shapes with `data-decor` are background: guide lines, the finished half of a picture.

---

## Native Web APIs
- [`<svg>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/svg) - the drawing scales with its cell; `viewBox` sets its units
- [`stroke-dasharray`](https://developer.mozilla.org/en-US/docs/Web/CSS/stroke-dasharray) + [`stroke-linecap: round`](https://developer.mozilla.org/en-US/docs/Web/CSS/stroke-linecap) - dashes of no length are dots
- [`vector-effect`](https://developer.mozilla.org/en-US/docs/Web/CSS/vector-effect) - the dots keep their size at every scale
- [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast), [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - a darker line on request

---

## Structure

```html
<div class="ws-trace">
  <svg viewBox="0 0 100 100" role="img" aria-label="Ei"><path d="M50 12C70 12 82 42 82 60A32 30 0 0 1 18 60C18 42 30 12 50 12Z" /></svg>
</div>
```

- Name the drawing with `role="img"` and `aria-label`; a Practice turns it into a drawing area with the same name.
- One path may hold several strokes (`M ... M ...`); the order and the direction do not count.

---

## Variants

| `data-variant` | Look |
|---|---|
| - | The path alone |
| `frame` | A box around it |
| `ruled` | A line above and below - letters in a row |

---

## Sizes

| `data-size` | Width at most |
|---|---|
| `sm` | 30mm |
| `md` (default) | 60mm |
| `lg` | 90mm |
| `fill` | the whole cell |

---

## ARIA

| Element | Attribute | Notes |
|---|---|---|
| `svg` | `role="img"`, `aria-label` | what is to be drawn |

---

## Notes

- **Checked on screen** - inside a [Practice](../ws-practice/component-skill.md) the learner draws over the path with a finger, a pen, a mouse or the arrow keys; `data-tolerance` (percent of the shorter side, default 6) and `data-pass` (percent, default 65) set how strict it is.
- **Answer key** - `data-answers="shown"` on an ancestor draws the path solid in the solution colour.
- **viewBox** - the tolerance is measured in it: a row of letters needs its real proportions (`0 0 300 100`), not a stretched square.
- **Coordinates** - Practice reads the shapes in the units of the `viewBox`; a `transform` on a shape or its group is not applied to the check, so write the final coordinates.
