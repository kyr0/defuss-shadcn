---
name: Banner
type: ATM
section: worksheets
why: The head of a section of a sheet - 4 zum Üben, Wiederholung - as a coloured label with a curved end and a dotted line, a full band or a tab.
when: Above a group of exercises (practice, revision, a learning page). The head of one exercise is a Task Head; the sheet's title is the Worksheet head.
where: dist/components/ws-banner/ws-banner.css
supportedStates: default
---

# Pattern: Banner

## Native basis

A `<header class="ws-banner">` with an `<h2 class="ws-banner-label">` (optional `.ws-banner-number` inside); the dotted line is its `::after`.

---

## Native Web APIs
- [`radial-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient) - dotted rules, eyes of a face
- [`print-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/print-color-adjust) - tints and coloured labels survive printing
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<header class="ws-banner">
  <h2 class="ws-banner-label"><span class="ws-banner-number">4</span> zum Üben</h2>
</header>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `swoosh` (default), `band`, `tab` | a label with a curved end and a dotted line to the edge, a full-width band, or a tab on an underline |

## Sizes

1.05em label, 2em number.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-banner-label` | `<h2>` | a section heading; the exercises below use `<h3>` titles when a banner groups them |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Print** - inside a `.worksheet` the sheet prints black on white with `print-color-adjust: exact`; the part keeps its tints and its solution colour in the key.
