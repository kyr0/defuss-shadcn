---
name: Page Header
type: ATM
section: worksheets
why: The running head every textbook page has - unit, topic, section, steps - as one header whose art (band, bookmark, quarter disc, wave, ribbon, spiral binding, chalkboard, unit opener) is CSS in the unit's colour and mirrors for left and right pages.
when: At the top of a book page (a worksheet with data-page), on every page of a workbook. The Name / Date head of a single sheet is the worksheet's own head (worksheet-head); a heading between exercises is a Banner.
where: dist/components/ws-page-header/ws-page-header.css
supportedStates: default
---

# Pattern: Page Header

## Native basis

A `<header class="ws-page-header">` with a `.ws-page-header-unit` (the number, an optional `<small>` word before it), the `.ws-page-header-topic` and optionally a `.ws-page-header-label` (the section of the book), an `<ol class="ws-page-header-steps">`, and in the opener a `.ws-page-header-goals` list and a `.ws-page-header-art` picture. All art is drawn by CSS.

---

## Native Web APIs
- [`<header>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/header) - the head of the page it belongs to
- [`aria-current`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current) - the current step of the unit, the current page of the trail
- [`mask`](https://developer.mozilla.org/en-US/docs/Web/CSS/mask) - waves, spiral binding and the ruler scale are masks filled with the unit's colour
- [`clip-path`](https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path) - the notch of the ribbon, the tip of the pencil
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - a picture in the opener opens a column of its own
- [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) - the unit colours in light and dark
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - the coloured art survives printing
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - system colours, the art dropped

---

## Structure

```html
<header class="ws-page-header" data-variant="tab">
  <span class="ws-page-header-unit"><small>Lektion</small> 4</span>
  <p class="ws-page-header-topic">Wohnen</p>
  <p class="ws-page-header-label">Übungen</p>
  <ol class="ws-page-header-steps" aria-label="Schritte der Lektion"><li>A</li><li aria-current="step">B</li><li>C</li></ol>
</header>
```

The opener adds the goals and a picture after the topic: `<ul class="ws-page-header-goals">` and an `<img>` or `<svg>` with the class `ws-page-header-art`; its topic is the page's heading (`<h1>` or `<h2>`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `line` (default), `band`, `tab`, `corner`, `wave`, `ribbon`, `notebook`, `board`, `opener` | a rule under a number square; a full bar with the number in a circle that hangs below it; a bookmark from the top edge; a quarter disc in the outer corner; a bar with a wavy edge; a notched ribbon from the outer edge; a spiral binding with a handwritten topic; a chalkboard; the first page of a unit with a display number, goals and a picture |
| `data-tone` | `teal`, `blue`, `violet`, `rose`, `red`, `orange`, `green` | the colour of the unit; on the sheet (`data-tone` on the Worksheet (`worksheet`)) it colours the whole page |
| `data-side` | `left`, `right` | the side of the page when the header stands alone; on a book page the sheet's `data-page="left"` or `"right"` sets it |

## Sizes

The header scales with the font size of the page: 11pt on a sheet, 14pt on a primer sheet.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-page-header` | `<header>` | inside the page's `<article>` it is that page's header, not a page banner |
| `.ws-page-header-topic` | `<p>`; `<h1>` or `<h2>` in the opener | a running head repeats on every page, so it is no heading; the opener's title is one |
| `.ws-page-header-steps` | `aria-label` + `aria-current="step"` | names the list and marks the current step |
| `.ws-page-header-art` | `alt`, or `role="img"` + `aria-label` | describes the picture of the opener; an empty `alt` when it only decorates |

---

## Notes

- **Palette** - inside a sheet the colour is the sheet's `--_ws-accent`; alone it falls back to `--primary`. `data-tone` sets a literal hue, as the token boundary rule asks. The chalkboard has its own literal colours.
- **Bleed** - on a page with `data-page` the header spans the paper and pads itself with the page margin (`--_ws-margin`); on an ordinary sheet it stays inside the padding.
- **Print** - the art prints in colour (`print-color-adjust: exact`). Desktop printers leave an unprinted border of 3 to 5mm; the text sits inside the page margin, so nothing readable is cut.
- **Fonts** - `notebook` and `board` set the topic in the sheet's handwriting (`--_ws-hand`), a system script face.
