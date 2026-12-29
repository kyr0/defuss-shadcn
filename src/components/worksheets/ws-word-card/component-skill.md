---
name: Word Card
type: ATM
section: worksheets
why: One word on a card - a first reader's matching halves, a label under a picture - with part of the word greyed or stressed.
when: A single word that is a thing to match or to read aloud. A row of words to pick from is a Word Bank.
where: dist/components/ws-word-card/ws-word-card.css
supportedStates: default
---

# Pattern: Word Card

## Native basis

A `<span class="ws-word-card">` with the word.

---

## Native Web APIs
- [`Custom properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) - the sheet's private --_ws-* palette, read with theme-token fallbacks
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<span class="ws-word-card">Ma<span data-tone="muted">ma</span></span>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `card` (default), `outline`, `chip` | a pastel card, a framed white card, or a small inline chip |
| `data-size` | `sm`, `lg` | 1.1em / 2em instead of 1.5em |

## Sizes

1.5em of the text by default (a first reader's reading size); `sm` 1.1em, `lg` 2em.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-word-card` | - | plain text; the muted part is visual only |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
