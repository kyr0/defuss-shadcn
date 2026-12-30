---
name: Worksheet
type: ORG
section: worksheets
why: One <article> that is an exercise sheet for language lessons - a sheet at paper scale on screen, an A4 or A5 page in print with page n of m - whose palette restyles every exercise (textbook, photocopy, first reader, modern) and whose answer key is one attribute away.
when: Exercise sheets, revision sheets, tests and first-reader pages to print or to show on a tablet. Designed textbook pages that belong together are a Workbook. A business letter is a Letter; a research text is a Paper; a quiz that is graded online is a Form.
where: dist/components/worksheet/worksheet.css
supportedStates: default
---

# Pattern: Worksheet

## Native basis

One `<article class="worksheet">`: a `<header class="worksheet-head">` with the kicker (`.worksheet-kicker` with `.worksheet-level`), the title (`<h1 class="worksheet-title">`, its `.worksheet-answers-label` shows in the key), an optional subtitle and the Name / Datum fields (`<dl class="worksheet-fields">`); then `.worksheet-body` with the exercises; then `<footer class="worksheet-footer">` (screen only - in print its label goes in the page margin). On screen the article is a sheet at A4 (A5) scale; in print CSS Paged Media (`@page worksheet` / `worksheet-a5`) gives the size, the margins and the page counter. The sheet sets the private `--_ws-*` palette every `ws-*` part reads.

---

## Native Web APIs
- [`@page`](https://developer.mozilla.org/en-US/docs/Web/CSS/@page) - the A4 and A5 page profiles with the page margin boxes
- [`page`](https://developer.mozilla.org/en-US/docs/Web/CSS/page) - the sheet prints on its named page
- [`counter(page) / counter(pages)`](https://developer.mozilla.org/en-US/docs/Web/CSS/@page#page-margin_boxes) - Seite 2 von 3 in the page margin
- [`:lang()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:lang) - the page label follows the sheet's language
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - the layout follows the parts that are present
- [`Custom properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) - the sheet's private --_ws-* palette, read with theme-token fallbacks
- [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) - the hue literals of the palette in light and dark
- [`Container queries`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) - columns collapse on a narrow sheet
- [`column-count`](https://developer.mozilla.org/en-US/docs/Web/CSS/column-count) - a two-column test sheet
- [`aspect-ratio`](https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio) - the screen sheet is at least A4 (A5) tall
- [`break-inside`](https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside) - an exercise never splits across pages
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - tints and coloured labels survive printing
- [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast) - ink-coloured rules and instructions
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<article class="worksheet" lang="de" aria-label="Arbeitsblatt: Die Verfassungsorgane des Bundes">
  <header class="worksheet-head">
    <div>
      <p class="worksheet-kicker"><span class="worksheet-level">B1</span> Politik in der Demokratie</p>
      <h1 class="worksheet-title">Die Verfassungsorgane des Bundes <span class="worksheet-answers-label">Lösungen</span></h1>
      <p class="worksheet-subtitle">Wiederholung: Bundestag, Bundesrat und Bundesregierung</p>
    </div>
    <dl class="worksheet-fields">
      <div><dt>Name</dt><dd></dd></div>
      <div><dt>Datum</dt><dd></dd></div>
    </dl>
  </header>
  <div class="worksheet-body">
    <section class="ws-gap-text">...</section>
    <section class="ws-true-false">...</section>
  </div>
  <footer class="worksheet-footer"><span>DaF · B1 · Verfassungsorgane</span></footer>
</article>
```

- The body holds the exercises (`ws-*` molecules), Banners (`ws-banner`), Notes (`ws-note`) and Model Answers (`ws-model-answer`), one rhythm (`--_ws-space`) between them.
- The print footer label is `--_worksheet-footer` on the root (`<html style="--_worksheet-footer: 'DaF · B1'">`): a page inherits from the root element, not from the sheet.
- Two sheets in one document print each from a new page (the second may be the key: the same sheet with `data-answers="shown"`).

Composes: Gap Text (`ws-gap-text`), Picture Gaps (`ws-picture-gaps`), Choice List (`ws-choice-list`), True / False (`ws-true-false`), Matching (`ws-matching`), Picture Choice (`ws-picture-choice`), Picture Search (`ws-picture-search`), Draw Grid (`ws-draw-grid`), Word Forms (`ws-word-forms`), Sentence Building (`ws-sentence-build`), Category Table (`ws-category-table`), Ordering (`ws-ordering`), Writing Task (`ws-writing`), Self-Check (`ws-self-check`), Grammar (`ws-grammar`), Reading (`ws-reading`), Banner (`ws-banner`), Note (`ws-note`), Model Answer (`ws-model-answer`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `textbook` (default), `classic`, `primer`, `modern` | the palette and the type of every part: teal instructions, black squares and green chips; ink only, bold instructions, 11.5pt (the photocopy style); large rounded type at 14pt, orange dotted rules and pastel cards (a first reader); green display numbers, chips and banners |
| `data-answers` | `shown` | the answer key: every gap, box, choice, line and model answer prints its answer in the solution colour, the title shows the Lösungen label |
| `data-size` | `a4` (default), `a5`, `fit` | an A4 sheet, an A5 sheet (prints on A5), or as tall as its content (one exercise in a web page) |
| `data-page` | no value, `left`, `right` | a book page: one sheet is one page of paper without padding of its own, so a Page Header (`ws-page-header`) and a Page Footer (`ws-page-footer`) reach the paper edge; `left` and `right` mirror them and widen the margin at the spine. The pages of a Workbook (`workbook`) |
| `data-tone` | `teal`, `blue`, `violet`, `rose`, `red`, `orange`, `green` | the colour of the unit: instructions, word chips, tints, dots and the page's head and foot |
| `data-columns` | `2` | the body in two columns with a rule between (a test sheet); every exercise stays in one column |
| `lang` | any | the page label in print: `de` prints Seite 2 von 3, every other language Page 2 of 3 |

## Sizes

The sheet is set at paper scale: 210mm wide (A5 148mm), 11pt text (`classic` 11.5pt, `primer` 14pt), 7mm between exercises (`primer` 10mm). Each exercise is an inline-size container, so a molecule's columns collapse in a narrow column of a two-column sheet.

---

## Pick the exercise

| The learner should ... | Component | Variants |
| --- | --- | --- |
| fill words into a text | `ws-gap-text` | `prose`, `sentences`, `hint` (base form in brackets), `dialogue` |
| write the word a picture shows | `ws-picture-gaps` | `rows`, `grid` |
| choose one or more answers | `ws-choice-list` | `stacked`, `row`, `columns`, `inline` |
| decide whether a statement is right | `ws-true-false` | `table`, `zebra` |
| connect terms and explanations | `ws-matching` | `list`, `cards`, `across` |
| pick the word for a picture | `ws-picture-choice` | `syllable`, `words` |
| find things in a scene | `ws-picture-search` | `stacked`, `side` |
| draw what a sentence says | `ws-draw-grid` | `grid`, `cards` |
| inflect single words | `ws-word-forms` | `prefix`, `pairs`, `table` |
| build or rewrite a sentence | `ws-sentence-build` | `tiles`, `transform` |
| sort into categories | `ws-category-table` | `tinted`, `lined`, `boxed` |
| put events in order | `ws-ordering` | `boxes`, `numbered` |
| write a text | `ws-writing` | `plain`, `message`, `exam` |
| judge their own progress | `ws-self-check` | `list`, `table` |
| read a rule | `ws-grammar` | `plain`, `boxed`, `table` |
| read several short texts | `ws-reading` | `stacked`, `columns` |

Solve the first item as the example (`data-example`) and strike its word in the bank (`data-state="used"`); say how many words do not fit and mark them `data-distractor`; one answer per gap; the answer is always an attribute, never text on the learner's sheet.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.worksheet` | `aria-label` | names the sheet (Arbeitsblatt: ...); `lang` is its language |
| `.worksheet-title` | `<h1>` | the sheet's heading - the exercises use `<h2>`; in a page with its own `<h1>` use an `<h2>` with the same class |
| `.worksheet-fields` | `<dl>` | Name / Datum label - value pairs, each in a `<div>`; the values are empty lines to write on |
| `.worksheet-answers-label` | - | `display: none` until the key - then it is read with the title |

---

## Notes

- **Palette** - the sheet sets `--_ws-ink`, `--_ws-muted`, `--_ws-accent`, `--_ws-number-bg/-fg`, `--_ws-chip`, `--_ws-info`, `--_ws-paper`, `--_ws-solution`, `--_ws-example`, `--_ws-mark`, `--_ws-dots`, `--_ws-rule`, `--_ws-font`, `--_ws-hand`, `--_ws-radius` and `--_ws-space`. Ink, muted and the fonts come from theme tokens; the hues that no token has are `light-dark()` literals here, as the token boundary rule asks. A school can set any of them on its sheets.
- **Answer key** - the answer lives on the element (`data-solution` / `data-key` / `data-correct`). `data-answers="shown"` on the sheet or any ancestor prints it in the solution colour; the learner's sheet and the key are the same markup. `data-example` shows it by hand on the solved first item.
- **Print** - one sheet per document prints with its own page profile; the page label and the counter are set on the root (`:root:has(.worksheet:lang(de))`), because a page inherits from the root element. VERIFIED: (Chrome 159 PDF, 2026-12-19) the textbook example prints on three A4 pages with Seite 1 von 3 ... Seite 3 von 3 and the root label bottom left, the A5 sheet on one A5 page, the primer sheet on two pages, no exercise split.
- **Fonts** - `primer` asks for Andika, Sassoon Primary or Comic Neue and falls back to the theme's sans; the handwriting of the examples is a system script face (Segoe Print, Bradley Hand, Chalkboard SE). Self-host a font for a predictable print.
- **A flowing sheet or designed pages** - without `data-page` one sheet flows over as many printed pages as it needs, with the label and the page counter in the page margins. With `data-page` one sheet is one page: its content has to fit the paper.
- **On screen** - the sheet has no script of its own. The class `ws-practice` beside `worksheet` makes it solvable with a finger, a mouse and the keyboard, and checks it (see [Practice](../ws-practice/component-skill.md)); without it choices and face scales are native inputs and gaps are for a pen.
