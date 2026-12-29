---
name: Exercise Reference
type: ATM
section: worksheets
why: Points at another exercise inside running text in the same look as its number - never a literal [3].
when: In an instruction or a note that refers to another exercise (Benutzen Sie die Wörter aus 3 a). The head of the exercise itself is a Task Head.
where: dist/components/ws-ref/ws-ref.css
supportedStates: default
---

# Pattern: Exercise Reference

## Native basis

A `<span class="ws-ref">` with the number; the sub-level letter follows as plain text.

---

## Native Web APIs
- [`Custom properties`](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) - the sheet's private --_ws-* palette, read with theme-token fallbacks
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<p>Korrigieren Sie die falschen Aussagen aus <span class="ws-ref">3</span> a).</p>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `square` (default), `circle`, `plain` | match the task head's look: a small square, a circle, or the bare number |

## Sizes

0.8em of the text it sits in; `plain` is the text size.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-ref` | - | plain text: screen readers read the number in the sentence |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Match the heads** - use the same `data-variant` as the sheet's task heads.
