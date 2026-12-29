<!-- The individual examples of Picture: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Picture"
<figure class="ws-picture"
  ><img src="images/photos/1003-600x600.webp" alt="Ein junges Reh im Wald." width="600" height="600"
/></figure>
```

```html example part label="Picture (lg)"
<figure class="ws-picture" data-size="lg" data-tone="mono">
  <img src="images/photos/1084-800x600.webp" alt="Walrosse liegen am Strand." width="800" height="600" />
  <span class="ws-picture-label">B</span>
</figure>
```

```html example part label="Picture (framed)"
<figure class="ws-picture" data-variant="framed"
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
    <path d="M6 92h88" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
  <span class="ws-picture-mark" data-example style="--ws-picture-x: 35%; --ws-picture-y: 38%"></span>
  <span class="ws-picture-mark" style="--ws-picture-x: 68%; --ws-picture-y: 79%"></span>
</figure>
```

```html example part label="Picture (illustration)"
<figure class="ws-picture" data-variant="illustration"
  ><svg viewBox="0 0 100 100" role="img" aria-label="Mond">
    <path
      d="M64 14a36 36 0 1 0 22 62A31 31 0 0 1 64 14z"
      fill="#f6d55c"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle cx="60" cy="44" r="2.6" fill="currentColor" />
    <path
      d="M52 60q6 5 13 1"
      fill="none"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    /></svg
></figure>
```

```html example part label="Picture (illustration, lg)"
<figure class="ws-picture" data-variant="illustration" data-size="lg"
  ><svg viewBox="0 0 100 100" role="img" aria-label="Ei">
    <ellipse
      cx="50"
      cy="54"
      rx="26"
      ry="34"
      fill="#fff6e0"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    /></svg
></figure>
```

```html example part label="Picture (illustration, md)"
<figure class="ws-picture" data-variant="illustration" data-size="md"
  ><svg viewBox="0 0 100 100" role="img" aria-label="Ei">
    <ellipse
      cx="50"
      cy="54"
      rx="26"
      ry="34"
      fill="#fff6e0"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    /></svg
></figure>
```

```html example part label="Picture (illustration, sm)"
<figure class="ws-picture" data-variant="illustration" data-size="sm"
  ><svg viewBox="0 0 100 100" role="img" aria-label="Ei">
    <ellipse
      cx="50"
      cy="54"
      rx="26"
      ry="34"
      fill="#fff6e0"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    /></svg
></figure>
```
