---
name: Thumb Index
type: ATM
section: worksheets
why: The thumb index of a printed textbook - a tab at the outer page edge, one step lower per unit - so a learner finds a unit in the closed book by its colour and position.
when: On every page of a workbook with several units. The head of the page is a Page Header; a tab that opens a panel on screen is Tabs.
where: dist/components/ws-thumb/ws-thumb.css
supportedStates: default
---

# Pattern: Thumb Index

## Native basis

A `<p class="ws-thumb">` with a `.ws-thumb-number` and a `.ws-thumb-name`, set vertically. `--ws-thumb-index` and `--ws-thumb-count` place it on the page (tab 4 of 8).

---

## Native Web APIs
- [`writing-mode`](https://developer.mozilla.org/en-US/docs/Web/CSS/writing-mode) - the unit name runs down the edge
- [`text-combine-upright`](https://developer.mozilla.org/en-US/docs/Web/CSS/text-combine-upright) - the number stands upright in the vertical text
- [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) - the unit colours in light and dark
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - the coloured art survives printing
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - system colours, the art dropped

---

## Structure

```html
<p class="ws-thumb" style="--ws-thumb-index: 4; --ws-thumb-count: 8"><span class="ws-thumb-number">4</span> <span class="ws-thumb-name">Wohnen</span></p>
```

A direct child of the sheet, after its Page Header (`ws-page-header`).

---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `solid` (default), `outline`, `cut` | a filled tab; a framed one; a half-round notch with the number only, as cut into a dictionary |
| `data-tone` | `teal`, `blue`, `violet`, `rose`, `red`, `orange`, `green` | the colour of the unit; on the sheet it colours the whole page |
| `data-side` | `left`, `right` | the edge it belongs to when it stands alone; on a book page the sheet's `data-page` sets it |
| `--ws-thumb-index`, `--ws-thumb-count` | integers | the unit and the number of units: the tabs step down between 12 % and 88 % of the page |

## Sizes

0.8em of the page's text, at least 7em tall; a longer name makes a longer tab.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-thumb-name` | text | in the `cut` variant the name is hidden visually and still read |

---

## Notes

- **Palette** - inside a sheet the colour is the sheet's `--_ws-accent`; alone it falls back to `--primary`.
- **Print** - the tab touches the paper edge. A desktop printer leaves a blank border of 3 to 5mm there; a print shop needs bleed, which a browser PDF does not have.
- **Room** - the tab lies in the page margin (14mm), outside the text; in a page narrower than a phone it stays readable beside the text.
