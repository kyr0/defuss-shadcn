---
name: Text Card
type: ATM
section: worksheets
why: A short text to read set as the text type it is - chat, e-mail, news item, forum post, notice or plain card - with a letter label statements can point at.
when: The texts of a reading task. A rule with examples is Grammar; a supporting fact is a Note.
where: dist/components/ws-text-card/ws-text-card.css
supportedStates: default
---

# Pattern: Text Card

## Native basis

An `<article class="ws-text-card">` with an optional `.ws-text-card-label` and a `.ws-text-card-body`; a chat is a `<dl>` of speaker / line pairs, a mail and a forum post start with a `.ws-text-card-meta` line.

---

## Native Web APIs
- [`<dl>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl) - speaker / line and label / value pairs
- [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - the layout follows the parts that are present
- [`CSS Grid`](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) - number | text columns that keep their alignment
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - boxes, marks and labels in system colours

---

## Structure

```html
<article class="ws-text-card">
  <span class="ws-text-card-label">A</span>
  <div class="ws-text-card-body">
    <h3>Neue Regierung im Land</h3>
    <p>Der Landtag hat am Dienstag eine neue Ministerpräsidentin gewählt.</p>
  </div>
</article>
```


---

## Variants

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-variant` | `card` (default), `chat`, `mail`, `news`, `forum`, `notice` | a paper card, speaker / message rows, an e-mail with a head line, a news item under a heavy rule in a serif face, a forum post with a browser bar, or a notice with a pin through its dashed top edge |

## Sizes

The text size; the label is 1.5em square.

---

## ARIA

| Element | Attribute | Notes |
| --- | --- | --- |
| `.ws-text-card` | `<article>` | a self-contained text; its heading or `aria-label` names it |
| `dl` | - | a chat: `<dt>` speaker, `<dd>` message |

---

## Notes

- **Palette** - inside a `.worksheet` the colours come from the sheet's private `--_ws-*` properties, so one `data-variant` on the sheet restyles every part; outside a sheet they fall back to theme tokens (`--card-foreground`, `--muted`, `--primary`). The hues without a token (solution green, example blue, mark red, chip green) are literals in the component CSS, as the token boundary rule asks.
- **Labels** - the letter label is what statements refer to (Text A); keep the order of the cards and the labels the same.
