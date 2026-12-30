<!-- The individual examples of Trace: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Trace (sm)"
<div class="ws-trace" data-size="sm"
  ><svg viewBox="0 0 100 100" role="img" aria-label="Kreis"><circle cx="50" cy="50" r="38" /></svg
></div>
```

```html example part label="Trace (lg)"
<div class="ws-trace" data-size="lg"
  ><svg viewBox="0 0 100 100" role="img" aria-label="Dreieck"><polygon points="50,12 90,84 10,84" /></svg
></div>
```

```html example part label="Trace (frame)"
<div class="ws-trace" data-variant="frame">
  <svg viewBox="0 0 100 100" role="img" aria-label="Die andere Hälfte vom Haus">
    <path
      data-decor=""
      d="M50 12L14 44V88H50"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <path d="M50 12L86 44V88H50" />
  </svg>
</div>
```

```html example part label="Trace (ruled, fill)"
<div class="ws-trace" data-variant="ruled" data-size="fill">
  <svg viewBox="0 0 300 100" role="img" aria-label="M m i">
    <path data-decor="" d="M0 45H300" fill="none" stroke="currentColor" stroke-opacity="0.25" stroke-dasharray="6 5" />
    <path
      d="M30 85V15L60 60L90 15V85M130 85V45M130 60C133 42 157 42 157 60V85M157 60C160 42 184 42 184 60V85M230 45V85M230 27V29"
    />
  </svg>
</div>
```

```html example part label="Trace"
<div class="ws-trace">
  <svg viewBox="0 0 100 100" role="img" aria-label="Ei">
    <path d="M50 10C68 10 84 40 84 60A34 32 0 0 1 16 60C16 40 32 10 50 10Z" />
  </svg>
</div>
```
