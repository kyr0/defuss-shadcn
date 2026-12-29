<!-- The individual examples of Draw Grid: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Draw Grid"
<section class="ws-draw-grid">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Lies und male.</p>
    <svg
      class="ws-task-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M16 3l5 5L9 20l-6 1 1-6z" />
      <path d="M14 5l5 5" />
    </svg>
  </header>
  <ul class="ws-draw-grid-cells">
    <li><p class="ws-draw-grid-prompt">Male ein Ei.</p></li>
    <li><p class="ws-draw-grid-prompt">Male einen Mond.</p></li>
    <li><p class="ws-draw-grid-prompt">Male eine Maus.</p></li>
    <li><p class="ws-draw-grid-prompt">Male eine Melone.</p></li>
  </ul>
</section>
```

```html example part label="Draw Grid (cards, sm)"
<section class="ws-draw-grid" data-variant="cards" data-columns="3" data-size="sm">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Male und schreibe.</p>
    <svg
      class="ws-task-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M16 3l5 5L9 20l-6 1 1-6z" />
      <path d="M14 5l5 5" />
    </svg>
  </header>
  <ul class="ws-draw-grid-cells">
    <li
      ><p class="ws-draw-grid-prompt">Male ein Ei.</p
      ><div class="ws-write-lines" data-variant="school" data-size="sm" aria-hidden="true"><span></span></div
    ></li>
    <li
      ><p class="ws-draw-grid-prompt">Male einen Mond.</p
      ><div class="ws-write-lines" data-variant="school" data-size="sm" aria-hidden="true"><span></span></div
    ></li>
    <li
      ><p class="ws-draw-grid-prompt">Male eine Maus.</p
      ><div class="ws-write-lines" data-variant="school" data-size="sm" aria-hidden="true"><span></span></div
    ></li>
    <li
      ><p class="ws-draw-grid-prompt">Male eine Melone.</p
      ><div class="ws-write-lines" data-variant="school" data-size="sm" aria-hidden="true"><span></span></div
    ></li>
  </ul>
</section>
```

```html example part label="Draw Grid (lg)"
<section class="ws-draw-grid" data-size="lg">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Male dein Zimmer.</p>
  </header>
  <ul class="ws-draw-grid-cells">
    <li><p class="ws-draw-grid-prompt">So ist mein Zimmer.</p></li>
    <li><p class="ws-draw-grid-prompt">So soll es sein.</p></li>
  </ul>
</section>
```

```html example part label="Draw Grid (cards)"
<section class="ws-draw-grid" data-variant="cards">
  <header class="ws-task-head" data-variant="circle">
    <span class="ws-task-number">3</span>
    <p class="ws-task-instruction">Draw what you see.</p>
  </header>
  <ul class="ws-draw-grid-cells">
    <li><p class="ws-draw-grid-prompt">After one minute</p></li>
    <li><p class="ws-draw-grid-prompt">After ten minutes</p></li>
  </ul>
</section>
```
