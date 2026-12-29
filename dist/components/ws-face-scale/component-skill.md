---
name: Face Scale
type: ATM
section: worksheets
why: A learner's self-assessment of one can-do statement - three radios drawn as faces or traffic lights in CSS.
when: After each statement of a Self-Check. A rating of a product is Rating.
where: dist/components/ws-face-scale/ws-face-scale.css
supportedStates: default
---

# Pattern: Face Scale

## Native basis

A `<fieldset class="ws-face-scale">` with three `<label>`s, each an `<input type="radio">` and a `<span class="ws-face" data-face="good|ok|bad">`.

---

## Native Web APIs
- [`<fieldset>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset) - groups the options of one item
- [`<input type="radio">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio) - one right answer per group (same name)
- [`radial-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient) - dotted rules, eyes of a face
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - the layout follows the parts that are present
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
  <label><input type="radio" name="s1" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
  <label><input type="radio" name="s1" aria-label="es geht" /><span class="ws-face" data-face="ok"></span></label>
  <label><input type="radio" name="s1" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span></label>
</fieldset>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `faces` (default), `traffic` | line-drawn faces, or green / amber / red dots |
| `data-size` | `sm`, `lg` | 0.85em / 1.3em |

## Sizes

A face is 1.3em; `sm` and `lg` scale the scale.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-face-scale` | `<fieldset>` + `aria-label` | the question (Wie gut kann ich das?) |
| `input` | `aria-label` | gut / es geht / noch nicht - the face is drawn, not text |

---

## Notes

- **Print** - the faces print empty; the traffic colours keep their colour (`print-color-adjust: exact`).
- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
