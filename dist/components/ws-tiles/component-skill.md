---
name: Tiles
type: ATM
section: worksheets
why: The scrambled words of one sentence as tiles - shaded, dashed to cut out, raised, or split by slashes.
when: Inside a sentence-building item. The words for a whole exercise are a Word Bank.
where: dist/components/ws-tiles/ws-tiles.css
supportedStates: default
---

# Pattern: Tiles

## Native basis

A `<ul class="ws-tiles">` of `<li>` words, in scrambled order.

---

## Native Web APIs
- [`<ul>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul) - the words, phrases and items as a list
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<ul class="ws-tiles" aria-label="Wörter">
  <li>gewählt</li>
  <li>vom Landtag</li>
  <li>wird</li>
  <li>die Ministerpräsidentin</li>
</ul>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `tile` (default), `outline`, `card`, `slash` | shaded tiles, dashed white tiles (to cut out), raised cards with a shadow, or words with slashes between them |

## Sizes

The tiles take the text size.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-tiles` | `aria-label` | names the list; the order is the scrambled order |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Order** - scramble the words by hand; the solved sentence goes on the write line's `data-solution`.
