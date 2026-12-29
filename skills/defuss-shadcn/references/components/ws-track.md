---
name: Track
type: ATM
section: worksheets
why: The marker of a listening text - headphones and the track number of the audio - above the number, as a pill or as bare text.
when: Beside an exercise or a grammar box that has a recording. A link to the audio itself is a link or an Audio Player.
where: dist/components/ws-track/ws-track.css
supportedStates: default
---

# Pattern: Track

## Native basis

A `<span class="ws-track">` with an inline `<svg>` (headphones, `aria-hidden`) and a `.ws-track-number`.

---

## Native Web APIs
- [`<svg>`](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/svg) - a drawing inline - prints sharp at every size
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<span class="ws-track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2.5" y="14" width="5" height="7" rx="1.5"/><rect x="16.5" y="14" width="5" height="7" rx="1.5"/></svg><span class="ws-track-number">TR. 43</span></span>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `icon` (default), `pill`, `plain` | the icon above the number, a dark pill in the line, or the number alone |

## Sizes

0.75em text; the icon is 2.6em of that (1.3em in the pill).

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `svg` | `aria-hidden="true"` | decoration |
| `.ws-track-number` | - | write it out for screen readers if TR. is unclear: Track 43 |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
