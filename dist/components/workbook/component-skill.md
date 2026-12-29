---
name: Workbook
type: TPL
section: worksheets
why: A textbook or practice book as HTML - pages that number themselves, facing pages that scale like an open book, one sheet of paper per page in print - made of worksheets with a Page Header and a Page Footer.
when: Several designed pages that belong together: a unit of a textbook, a practice book, a booklet. One exercise sheet that flows over as many pages as it needs is a Worksheet; a research text is a Paper.
where: dist/components/workbook/workbook.css
supportedStates: default
---

# Pattern: Workbook

## Native basis

A `<div class="workbook">` (or an `<ol>`) with one `.workbook-page` per page. The page is an `<article class="worksheet" data-page="left">` or `"right"`: its header, an optional Thumb Index (`ws-thumb`), the `.worksheet-body` with the exercises, its footer. The place of a page among its siblings is its number; `@page` prints each on its own sheet without page margins.

---

## Native Web APIs
- [`sibling-index()`](https://developer.mozilla.org/en-US/docs/Web/CSS/sibling-index) - the place of a page in the book gives its number
- [CSS counters](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_counter_styles/Using_CSS_counters) - an empty page number counts the pages of the workbook
- [`@page`](https://developer.mozilla.org/en-US/docs/Web/CSS/@page) - one page is one sheet of A4 or A5 without margins, so the art reaches the edge
- [Container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) - two facing pages where the book is wide enough
- [`zoom`](https://developer.mozilla.org/en-US/docs/Web/CSS/zoom) - a page of a spread is laid out at paper width and scaled like a picture
- [`calc()` with units divided](https://developer.mozilla.org/en-US/docs/Web/CSS/calc) - the scale is the half book width divided by the page width
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - the coloured art survives printing

---

## Structure

```html
<div class="workbook" data-layout="spread" style="--workbook-start: 42">
  <div class="workbook-page">
    <article class="worksheet" data-page="left" data-tone="teal" lang="de" aria-label="Seite 42: Wohnen">
      <header class="ws-page-header" data-variant="corner">
        <span class="ws-page-header-unit"><small>Lektion</small> 4</span>
        <p class="ws-page-header-topic">Wohnen</p>
      </header>
      <div class="worksheet-body">
        <section class="ws-gap-text">...</section>
      </div>
      <footer class="ws-page-footer" data-variant="corner">
        <p class="ws-page-footer-topic">Lektion 4 · Wohnen</p>
        <p class="ws-page-number"></p>
      </footer>
    </article>
  </div>
  <div class="workbook-page">...</div>
</div>
```

The `data-*` attributes of the Worksheet (`worksheet`) work per page: `data-variant` (the style), `data-tone` (the unit), `data-size="a5"`, `data-answers="shown"` (the key).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-layout` | `stack` (default), `spread` | one page below the other; two facing pages side by side where the book is at least 280mm wide, one below the other on a narrower screen |
| `--workbook-start` | an integer, default 1 | the number of the first page |

## Sizes

A page is A4 (210mm wide at most) or A5 with `data-size="a5"` on its sheet. In a spread a page keeps its paper proportions and is scaled to half the width of the book, up to 1.2 times its paper size.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.worksheet` | `aria-label` | names the page (Seite 42: Wohnen); each page is an `<article>` |
| `.ws-page-number` | CSS counter | the number is generated content; browsers expose it to assistive technology |

---

## Notes

- **One page, one sheet** - the content of a page has to fit its paper. A page with too much content grows on screen and runs onto a second sheet in print: move an exercise to the next page. The docs check it by printing: VERIFIED: (workbook.e2e, Chromium PDF) the two examples print on two A4 pages each, the numbers 42, 43 and 18, 19 in their footers.
- **A right first page** - with `data-page="right"` on the first page a spread leaves the left side empty, as in a bound book.
- **Scaling** - a spread divides lengths in `calc()` to get its scale. A browser without it shows the two pages side by side without scaling.
- **Numbering** - a page's number is `--workbook-start` plus its place in the book (`sibling-index()`); a browser without it uses a plain CSS counter, which an older Safari cannot read inside a sheet. A number in the markup (`<p class="ws-page-number">42</p>`) is printed as written everywhere.
- **The answer key** - `data-answers="shown"` on the workbook prints the key of every page.
- **Page margins** - 14mm, 4mm more at the spine. The art of the header and the footer reaches the paper edge; a desktop printer leaves a blank border of 3 to 5mm there.
