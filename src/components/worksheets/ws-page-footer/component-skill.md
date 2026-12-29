---
name: Page Footer
type: ATM
section: worksheets
why: The foot of a textbook page - topic, note, page number, the number in words - as one footer in ten looks (disc, corner, tab, band, wave, centimetre ruler, pencil, dog-ear, stepping stones) that counts the pages of a workbook by itself.
when: At the bottom of a book page (a worksheet with data-page), on every page of a workbook. A sheet that flows over several printed pages uses the worksheet's own footer label and page counter in the page margin.
where: dist/components/ws-page-footer/ws-page-footer.css
supportedStates: default
---

# Pattern: Page Footer

## Native basis

A `<footer class="ws-page-footer">` with the `.ws-page-footer-topic`, an optional `.ws-page-footer-note`, an optional `.ws-page-number-words` and the `.ws-page-number` - a number as written, or empty to count the pages of a workbook. The trail replaces the number with an `<ol class="ws-page-footer-trail">`, one item per page of the unit. All art is drawn by CSS.

---

## Native Web APIs
- [`<footer>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/footer) - the foot of the page it belongs to
- [CSS counters](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_counter_styles/Using_CSS_counters) - an empty page number counts the pages of the workbook
- [`mask`](https://developer.mozilla.org/en-US/docs/Web/CSS/mask) - waves, spiral binding and the ruler scale are masks filled with the unit's colour
- [`clip-path`](https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path) - the notch of the ribbon, the tip of the pencil
- [`aria-current`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current) - the current step of the unit, the current page of the trail
- [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) - the unit colours in light and dark
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - the coloured art survives printing
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - system colours, the art dropped

---

## Structure

```html
<footer class="ws-page-footer" data-variant="corner">
  <p class="ws-page-footer-topic">Lektion 4 · Wohnen</p>
  <p class="ws-page-footer-note">Grammatik: Seite 118</p>
  <p class="ws-page-number-words">zweiundvierzig</p>
  <p class="ws-page-number">42</p>
</footer>
```

In a Workbook (`workbook`) leave the number empty (`<p class="ws-page-number"></p>`): it prints the page's own number. The trail: `<ol class="ws-page-footer-trail" aria-label="Seiten der Lektion"><li>40</li><li aria-current="page"><span class="ws-page-number">41</span></li><li>42</li></ol>`.

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `line` (default), `circle`, `corner`, `tab`, `band`, `wave`, `ruler`, `pencil`, `dogear`, `trail` | a rule; the number in a disc on a dotted rule; a quarter disc in the outer corner; a tab that rises from the bottom edge; a full bar; a bar with a wavy edge; a centimetre scale; a pencil that points at the number; a folded corner; the pages of the unit as stepping stones |
| `data-tone` | `teal`, `blue`, `violet`, `rose`, `red`, `orange`, `green` | the colour of the unit; on the sheet (`data-tone` on the Worksheet (`worksheet`)) it colours the whole page |
| `data-side` | `left`, `right` | the side of the page when the footer stands alone; on a book page the sheet's `data-page="left"` or `"right"` sets it |

## Sizes

0.85em of the page's text; the ruler is set in millimetres and does not scale.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-page-footer` | `<footer>` | inside the page's `<article>` it is that page's footer |
| `.ws-page-number` | text or CSS counter | a counted number is generated content; browsers expose it to assistive technology |
| `.ws-page-footer-trail` | `aria-label` + `aria-current="page"` | names the list and marks the current page; the other numbers are read, not shown |

---

## Notes

- **Counting** - an empty `.ws-page-number` prints the counter `ws-page` that a Workbook (`workbook`) keeps. A footer outside a workbook carries its number in the markup.
- **Ruler** - the scale is an SVG in millimetres: printed at 100 % one centimetre on it is one centimetre. Printing with "fit to page" scales it. VERIFIED: (ws-page-footer.e2e) the mask is 200mm wide for 20cm.
- **Palette** - inside a sheet the colour is the sheet's `--_ws-accent`; alone it falls back to `--primary`. The pencil's wood and the ruler's body are literals.
- **Print** - the art prints in colour (`print-color-adjust: exact`) and the texts stay inside the page margin, clear of the border a desktop printer leaves blank.
