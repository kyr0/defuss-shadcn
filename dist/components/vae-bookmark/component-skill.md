---
name: VAE Bookmark
type: BLK
section: website
why: One link styled as a satin ribbon - clip-path cuts the notch, gradients paint the seams and the sheen, a transition pulls it down on hover and focus; no script.
when: A "Built with VAE" mark for a site made with Verified Agentic Engineering, fixed in the top-right corner. Credits in the page flow belong in the site-footer; news is announcement.
where: dist/components/vae-bookmark/vae-bookmark.css
supportedStates: default
---

# Pattern: VAE Bookmark

## Native basis
One `<a>` fixed to the top edge of the viewport: inside it a ribbon body cut by `clip-path` into a bookmark with a notched end, an icon, the words "Built with" and an `<abbr>` that expands VAE. Hover and keyboard focus pull it down with a transition; it unfurls once on page load through `@starting-style`.

---

## Native Web APIs
- [`clip-path`](https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path) - cuts the ribbon and its notched end
- [`@starting-style`](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style) - the ribbon unfurls from above the edge when the page loads
- [`color-mix()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix) - the satin sheen and the seams derive from the theme's primary color
- [`filter: drop-shadow()`](https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/drop-shadow) - the shadow sits on the link, outside the clipped ribbon
- [`writing-mode`](https://developer.mozilla.org/en-US/docs/Web/CSS/writing-mode) - the slim ribbon sets its words vertically
- [`:focus-visible`](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible) - keyboard focus pulls it down like hover and draws a ring
- [`<abbr>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/abbr) - expands VAE to Verified Agentic Engineering
- [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) - no slide, no unfurl
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) - the ribbon is painted in the system link color

---

## Structure

```html
<a class="mk-vae-bookmark" href="https://github.com/kyr0/defuss-vae" target="_blank" rel="noopener">
  <span class="mk-vae-bookmark-body">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
    <span class="mk-vae-bookmark-kicker">Built with</span>
    <abbr class="mk-vae-bookmark-mark" title="Verified Agentic Engineering">VAE</abbr>
  </span>
</a>
```

---

## Variants

| Attribute | Behavior |
|-----------|----------|
| Default | A ribbon in the theme's primary color, fixed in the top-right corner (top-left in a right-to-left page) |
| `data-variant="gold"` | A gold ribbon, the same in every theme |
| `data-variant="slim"` | A narrow ribbon (2.25rem) in the primary color; the words run down it |
| `data-variant="paper"` | A card-paper bookmark with a primary stripe and icon, a cord and a tassel that swings on hover and focus |
| `data-side="start"` | Fixed in the top-left corner instead (top-right in a right-to-left page) |

---

## ARIA

| Element | Attribute | Notes |
|---------|-----------|-------|
| root | `<a href>` | Its name is its text: "Built with VAE" |
| icon | `<svg aria-hidden="true">` | Decoration only |
| mark | `<abbr title>` | Expands the abbreviation for readers who hover it |

---

## Notes
- Put it once per page, directly in `<body>`: it is fixed to the viewport, above a sticky Site Header (`z-index: 55` against the header's 50) and below the Cookie Consent banner (60). Any ancestor with a `transform` or `filter` becomes its containing block - the docs examples use that to keep it inside a frame.
- The icon is inline SVG (Lucide's badge-check), so the block needs no icon library.
- It is hidden in print.
- The variants share one markup: slim and paper restyle the same body, kicker and mark (the paper's cord and tassel are its `::after`).
- It is 4.5rem wide (slim 2.25rem, paper 4rem): leave that room at the end of a site header's actions, or use `data-side="start"` when the header ends in a menu button.
