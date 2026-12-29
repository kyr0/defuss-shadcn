<!-- The individual examples of Picture Gaps: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Picture Gaps"
<section class="ws-picture-gaps">
  <header class="ws-task-head" data-variant="large">
    <span class="ws-task-number">12</span>
    <p class="ws-task-instruction">Was passt? Ergänzen Sie das Adjektiv.</p>
  </header>
  <ul class="ws-word-bank" aria-label="Adjektive">
    <li data-state="used">lang</li
    ><li>heiß</li
    ><li>alt</li
    ><li>groß</li
    ><li>klein</li
    ><li data-distractor>neu</li>
  </ul>
  <ol class="ws-picture-gaps-items">
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="green"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Langer Weg">
          <path d="M0 46h100v54H0z" fill="#d7ecd0" />
          <path
            d="M44 46h12l30 54H14z"
            fill="#d6d6d6"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M50 52v8M50 68v10M50 86v12" stroke="#fff" stroke-width="3" />
          <path
            d="M0 46h100"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg></figure
      ><p class="ws-picture-gaps-text"
        >Der Weg ist <span class="ws-gap" data-solution="lang" data-example></span>.</p
      ></li
    >
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="rose"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Tasse Tee">
          <path
            d="M22 46h46v18a20 20 0 0 1-20 20h-6a20 20 0 0 1-20-20z"
            fill="#f0e2d0"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M68 52h6a9 9 0 0 1 0 18h-8"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M36 36q-6-8 0-16M48 36q-6-8 0-16M60 36q-6-8 0-16"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg></figure
      ><p class="ws-picture-gaps-text">Der Tee ist <span class="ws-gap" data-solution="heiß"></span>.</p></li
    >
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="yellow"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Altes Haus">
          <path
            d="M18 48 50 18l32 30v42H18z"
            fill="#e3d2b8"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M28 56h14v14H28zM58 56h14v14H58z"
            fill="#fff"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M28 56l14 14M72 56 58 70" stroke="currentColor" stroke-width="2" />
          <path
            d="M44 90V76h12v14"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M30 34l6 4M64 30l-4 6" stroke="currentColor" stroke-width="2" /></svg></figure
      ><p class="ws-picture-gaps-text">Das Haus ist <span class="ws-gap" data-solution="alt"></span>.</p></li
    >
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="blue"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Baum und Busch">
          <path d="M30 92V60" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <circle
            cx="30"
            cy="38"
            r="24"
            fill="#8fcf8f"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <ellipse
            cx="74"
            cy="80"
            rx="16"
            ry="12"
            fill="#a8d8a8"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M6 92h88"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg></figure
      ><p class="ws-picture-gaps-text"
        >Der Baum ist <span class="ws-gap" data-solution="groß"></span>, der Busch ist
        <span class="ws-gap" data-solution="klein"></span>.</p
      ></li
    >
  </ol>
</section>
```

```html example part label="Picture Gaps (grid)"
<section class="ws-picture-gaps" data-variant="grid">
  <header class="ws-task-head" data-variant="square">
    <span class="ws-task-number">3</span>
    <p class="ws-task-instruction">Was passt? Ergänzen Sie das Adjektiv.</p>
  </header>
  <ul class="ws-word-bank" aria-label="Adjektive">
    <li data-state="used">lang</li
    ><li>heiß</li
    ><li>alt</li
    ><li>groß</li
    ><li>klein</li
    ><li data-distractor>neu</li>
  </ul>
  <ol class="ws-picture-gaps-items">
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="green"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Langer Weg">
          <path d="M0 46h100v54H0z" fill="#d7ecd0" />
          <path
            d="M44 46h12l30 54H14z"
            fill="#d6d6d6"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M50 52v8M50 68v10M50 86v12" stroke="#fff" stroke-width="3" />
          <path
            d="M0 46h100"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg></figure
      ><p class="ws-picture-gaps-text"
        >Der Weg ist <span class="ws-gap" data-solution="lang" data-example></span>.</p
      ></li
    >
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="rose"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Tasse Tee">
          <path
            d="M22 46h46v18a20 20 0 0 1-20 20h-6a20 20 0 0 1-20-20z"
            fill="#f0e2d0"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M68 52h6a9 9 0 0 1 0 18h-8"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M36 36q-6-8 0-16M48 36q-6-8 0-16M60 36q-6-8 0-16"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg></figure
      ><p class="ws-picture-gaps-text">Der Tee ist <span class="ws-gap" data-solution="heiß"></span>.</p></li
    >
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="yellow"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Altes Haus">
          <path
            d="M18 48 50 18l32 30v42H18z"
            fill="#e3d2b8"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M28 56h14v14H28zM58 56h14v14H58z"
            fill="#fff"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M28 56l14 14M72 56 58 70" stroke="currentColor" stroke-width="2" />
          <path
            d="M44 90V76h12v14"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path d="M30 34l6 4M64 30l-4 6" stroke="currentColor" stroke-width="2" /></svg></figure
      ><p class="ws-picture-gaps-text">Das Haus ist <span class="ws-gap" data-solution="alt"></span>.</p></li
    >
    <li
      ><figure class="ws-picture" data-variant="illustration" data-tone="blue"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Baum und Busch">
          <path d="M30 92V60" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <circle
            cx="30"
            cy="38"
            r="24"
            fill="#8fcf8f"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <ellipse
            cx="74"
            cy="80"
            rx="16"
            ry="12"
            fill="#a8d8a8"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M6 92h88"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg></figure
      ><p class="ws-picture-gaps-text"
        >Der Baum ist <span class="ws-gap" data-solution="groß"></span>, der Busch ist
        <span class="ws-gap" data-solution="klein"></span>.</p
      ></li
    >
  </ol>
</section>
```
