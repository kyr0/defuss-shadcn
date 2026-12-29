<!-- The individual examples of Picture Search: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Picture Search"
<section class="ws-picture-search">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Kreuze die Dinge im Bild an.</p>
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
  <div class="ws-picture-search-body">
    <ul class="ws-word-bank" data-variant="cards" aria-label="Wörter">
      <li data-state="used">Haus</li
      ><li>H<span data-tone="muted">erz</span></li
      ><li>H<span data-tone="muted">ase</span></li
      ><li>H<span data-tone="muted">und</span></li
      ><li>H<span data-tone="muted">ut</span></li
      ><li data-distractor>H<span data-tone="muted">ose</span></li>
    </ul>
    <figure class="ws-picture"
      ><svg
        viewBox="0 -20 400 300"
        role="img"
        aria-label="Ein Park: ein Haus mit einem Herz, ein Hase, ein Hund und ein Hut auf dem Weg"
      >
        <rect y="-20" width="400" height="170" fill="#cfe8fb" />
        <rect y="150" width="400" height="130" fill="#bfe3b0" />
        <path d="M0 225q120-30 220 0t180 0v55H0z" fill="#efe3c6" />
        <ellipse cx="300" cy="40" rx="34" ry="14" fill="#fff" />
        <path
          d="M52 150V102l40-34 40 34v48z"
          fill="#f6dd7a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M44 106 92 64l48 42"
          fill="#e5735b"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M82 150v-26h18v26"
          fill="#c98b5a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M118 70c-6-8-18-2-12 8l12 12 12-12c6-10-6-16-12-8z"
          fill="#e0607e"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M228 150v-30" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <circle
          cx="228"
          cy="96"
          r="30"
          fill="#7cc47c"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M352 150v-24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <ellipse
          cx="352"
          cy="104"
          rx="22"
          ry="30"
          fill="#a6d48c"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M30 200q-2-28 6-40M40 200q4-28 0-40"
          fill="#d9b48a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <ellipse
          cx="38"
          cy="208"
          rx="14"
          ry="16"
          fill="#d9b48a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="34" cy="204" r="2" fill="currentColor" />
        <path
          d="M150 218q20-22 60-12l24-6-4 16q-10 14-40 14h-30z"
          fill="#b07a4f"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M222 196l14-12 4 14"
          fill="#8a5a36"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="226" cy="204" r="2.5" fill="currentColor" />
        <path
          d="M160 228l-10 14M200 230l6 14"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <ellipse
          cx="300"
          cy="232"
          rx="30"
          ry="8"
          fill="#e9c46a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M282 230q2-20 18-20t18 20"
          fill="#e9c46a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M283 226h34" stroke="#3a7d44" stroke-width="5" />
      </svg>
      <span class="ws-picture-mark" data-example style="--ws-picture-x: 23%; --ws-picture-y: 43%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 29.5%; --ws-picture-y: 33%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 9.5%; --ws-picture-y: 75%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 47.5%; --ws-picture-y: 77%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 75%; --ws-picture-y: 82%"></span>
    </figure>
  </div>
</section>
```

```html example part label="Picture Search (side)"
<section class="ws-picture-search" data-variant="side">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Kreuze die Dinge im Bild an.</p>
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
  <div class="ws-picture-search-body">
    <ul class="ws-word-bank" data-variant="cards" aria-label="Wörter">
      <li data-state="used">Haus</li
      ><li>H<span data-tone="muted">erz</span></li
      ><li>H<span data-tone="muted">ase</span></li
      ><li>H<span data-tone="muted">und</span></li
      ><li>H<span data-tone="muted">ut</span></li
      ><li data-distractor>H<span data-tone="muted">ose</span></li>
    </ul>
    <figure class="ws-picture"
      ><svg
        viewBox="0 -20 400 300"
        role="img"
        aria-label="Ein Park: ein Haus mit einem Herz, ein Hase, ein Hund und ein Hut auf dem Weg"
      >
        <rect y="-20" width="400" height="170" fill="#cfe8fb" />
        <rect y="150" width="400" height="130" fill="#bfe3b0" />
        <path d="M0 225q120-30 220 0t180 0v55H0z" fill="#efe3c6" />
        <ellipse cx="300" cy="40" rx="34" ry="14" fill="#fff" />
        <path
          d="M52 150V102l40-34 40 34v48z"
          fill="#f6dd7a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M44 106 92 64l48 42"
          fill="#e5735b"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M82 150v-26h18v26"
          fill="#c98b5a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M118 70c-6-8-18-2-12 8l12 12 12-12c6-10-6-16-12-8z"
          fill="#e0607e"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M228 150v-30" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <circle
          cx="228"
          cy="96"
          r="30"
          fill="#7cc47c"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M352 150v-24" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <ellipse
          cx="352"
          cy="104"
          rx="22"
          ry="30"
          fill="#a6d48c"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M30 200q-2-28 6-40M40 200q4-28 0-40"
          fill="#d9b48a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <ellipse
          cx="38"
          cy="208"
          rx="14"
          ry="16"
          fill="#d9b48a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="34" cy="204" r="2" fill="currentColor" />
        <path
          d="M150 218q20-22 60-12l24-6-4 16q-10 14-40 14h-30z"
          fill="#b07a4f"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M222 196l14-12 4 14"
          fill="#8a5a36"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="226" cy="204" r="2.5" fill="currentColor" />
        <path
          d="M160 228l-10 14M200 230l6 14"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <ellipse
          cx="300"
          cy="232"
          rx="30"
          ry="8"
          fill="#e9c46a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M282 230q2-20 18-20t18 20"
          fill="#e9c46a"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path d="M283 226h34" stroke="#3a7d44" stroke-width="5" />
      </svg>
      <span class="ws-picture-mark" data-example style="--ws-picture-x: 23%; --ws-picture-y: 43%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 29.5%; --ws-picture-y: 33%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 9.5%; --ws-picture-y: 75%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 47.5%; --ws-picture-y: 77%"></span>
      <span class="ws-picture-mark" style="--ws-picture-x: 75%; --ws-picture-y: 82%"></span>
    </figure>
  </div>
</section>
```
