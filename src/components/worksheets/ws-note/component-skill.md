---
name: Note
type: ATM
section: worksheets
why: One supporting box beside a task - the fact it needs, a learning tip, a rule to remember or a learner's handwritten notes - with its label in markup.
when: Background a task needs (Info), a strategy (Tipp), a grammar rule in short (Merke), group notes. A rule with example sentences is Grammar; phrases to use are Phrases.
where: dist/components/ws-note/ws-note.css
supportedStates: default
---

# Pattern: Note

## Native basis

An `<aside class="ws-note">` with a `.ws-note-label` and paragraphs or a list.

---

## Native Web APIs
- [`<aside>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/aside) - supporting content beside the task
- [`linear-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/linear-gradient) - a cross or a rule drawn without an image
- [`rotate`](https://developer.mozilla.org/en-US/docs/Web/CSS/rotate) - a note pinned slightly askew
- [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) - no tilted notes
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<aside class="ws-note">
  <span class="ws-note-label">Info</span>
  <p>Im Bundesrat sitzen keine gewählten Abgeordneten.</p>
</aside>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `info` (default), `tip`, `rule`, `hand` | a tinted box with a folded corner and a pill, a tilted white note with a red tag, a bar with the label as heading, or handwriting on paper |

## Sizes

0.93em of the text (`hand` 1em).

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-note` | `<aside>` | complementary content; give it `aria-label` when a page has several |
| `.ws-note-label` | - | read as the first word |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Motion** - `tip` and `hand` are tilted by 0.6-0.8deg; `prefers-reduced-motion` sets them straight.
