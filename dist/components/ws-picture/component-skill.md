---
name: Picture
type: ATM
section: worksheets
why: An image as an exercise needs it - photo, drawing on a pastel blob, framed print, grey copy - with a letter label and marks that cross things in the picture for the example and the key.
when: Every picture on a sheet - beside a gap sentence, in a matching, in a picture search. A decorative icon in a head is the Task Head's icon.
where: dist/components/ws-picture/ws-picture.css
supportedStates: default
---

# Pattern: Picture

## Native basis

A `<figure class="ws-picture">` with an `<img>` (or `<picture>`, or an inline `<svg role="img">`), an optional `.ws-picture-label`, marks and a `<figcaption>`. The image fills a 4:3 frame (`object-fit: cover`); an illustration is square and contained.

---

## Native Web APIs
- [`<figure>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure) - a picture with its caption
- [`<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) - a photo with its alt text
- [`<svg>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/svg) - a drawing inline - prints sharp at every size
- [`object-fit`](https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit) - a photo fills its frame
- [`filter: grayscale()`](https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/grayscale) - a photo in grey for a black-and-white copy
- [`Custom properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) - the sheet's private --_ws-* palette, read with theme-token fallbacks
- [`:where()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:where) - the answer view is a zero-specificity ancestor match - data-answers on any ancestor

---

## Structure

```html
<figure class="ws-picture">
  <img src="images/photos/1025-800x600.webp" alt="Ein Hund sitzt in einer Decke im Wald." width="800" height="600" />
  <span class="ws-picture-label">A</span>
  <figcaption>der Hund</figcaption>
</figure>
```

- Marks: `<span class="ws-picture-mark" style="--ws-picture-x: 23%; --ws-picture-y: 43%"></span>` - `data-example` shows one on the learner's sheet.
- Positions are percentages of the figure - leave out the caption on a picture with marks, or place the marks for the figure with its caption.

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `photo` (default), `illustration`, `framed` | a photo in a 4:3 frame, a drawing on a pastel blob (square, contained), or a print with a white frame and a shadow |
| `data-tone` | `mono` · `green` (default), `yellow`, `blue`, `rose`, `none` | a grey photo for a black-and-white copy; the blob colour of an illustration |
| `data-ratio` | `wide` | a 16:9 picture: a scene, a diagram, a map |
| `data-size` | `sm`, `md`, `lg` | 22mm, 34mm or 52mm wide instead of the full width |

## Sizes

The picture fills its column by default; `sm` (22mm), `md` (34mm) and `lg` (52mm) fix the width - printed sizes, so they are in millimetres.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `img` | `alt` | describe what the exercise needs from the picture (not: Bild 1) |
| `svg` | `role="img"` + `aria-label` | an inline drawing |
| `.ws-picture-mark` | - | visual only; the key's text says what is to be found |

---

## Notes

- **Photos** - use the hosted photos (`images/photos/<id>-<w>x<h>.webp`), never a third-party image host.
- **Drawings** - an inline SVG prints sharp; draw in `currentColor` for lines so it follows the ink.
- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **On screen** - inside an element with the class `ws-practice` a learner solves it with touch, mouse or keyboard and has it checked ([Practice](../ws-practice/component-skill.md)).
