<!-- The individual examples of Task Head: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Task Head"
<header class="ws-task-head">
  <span class="ws-task-number">6</span>
  <h2 class="ws-task-title">Jetzt kann ich …</h2>
</header>
```

```html example part label="Task Head (lg)"
<header class="ws-task-head" data-size="lg">
  <span class="ws-task-number">1</span>
  <p class="ws-task-instruction">Hören Sie und sprechen Sie nach.</p>
</header>
```

```html example part label="Task Head (sm)"
<header class="ws-task-head" data-size="sm">
  <span class="ws-task-number">1</span>
  <p class="ws-task-instruction">Hören Sie und sprechen Sie nach.</p>
</header>
```

```html example part label="Task Head (circle)"
<header class="ws-task-head" data-variant="circle">
  <span class="ws-task-number">1</span>
  <p class="ws-task-instruction">Kreuzen Sie an. Manchmal sind zwei Antworten richtig.</p>
</header>
```

```html example part label="Task Head (large)"
<header class="ws-task-head" data-variant="large">
  <span class="ws-task-number">11</span>
  <h2 class="ws-task-title">Adjektive nach „sein“</h2>
</header>
```

```html example part label="Task Head (plain)"
<header class="ws-task-head" data-variant="plain">
  <span class="ws-task-number">6</span>
  <p class="ws-task-instruction">Schreib über deine Familie.</p>
</header>
```

```html example part label="Task Head (rule)"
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
```

```html example part label="Task Head (square)"
<header class="ws-task-head" data-variant="square">
  <span class="ws-task-number">3</span>
  <p class="ws-task-instruction">Was passt? Ergänzen Sie das Adjektiv.</p>
</header>
```
