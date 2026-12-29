<!-- The individual examples of Picture Choice: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Picture Choice"
<section class="ws-picture-choice">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Welcher Anfang passt? Kreuze an.</p>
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
  <ul class="ws-picture-choice-items">
    <li>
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
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc1" /> Ma</label>
        <label class="ws-choice" data-correct data-example data-variant="syllable"
          ><input type="radio" name="pc1" /> Mo</label
        >
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc1" /> Mi</label>
      </fieldset>
    </li>
    <li>
      <figure class="ws-picture" data-variant="illustration" data-tone="yellow"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Milch">
          <path
            d="M40 10h20v12l9 13v51a5 5 0 0 1-5 5H36a5 5 0 0 1-5-5V35l9-13z"
            fill="#fff"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M31 50h38v22H31z"
            fill="#9cc9e8"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M40 22h20"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg
      ></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc2" /> Mo</label>
        <label class="ws-choice" data-correct data-variant="syllable"><input type="radio" name="pc2" /> Mi</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc2" /> Mu</label>
      </fieldset>
    </li>
    <li>
      <figure class="ws-picture" data-variant="illustration" data-tone="blue"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Maus">
          <rect
            x="30"
            y="30"
            width="40"
            height="58"
            rx="20"
            fill="#e8e8ee"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M50 30v20M30 50h40"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M50 30C50 18 60 16 66 10"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg
      ></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-correct data-variant="syllable"><input type="radio" name="pc3" /> Ma</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc3" /> Me</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc3" /> Mu</label>
      </fieldset>
    </li>
    <li>
      <figure class="ws-picture" data-variant="illustration" data-tone="rose"
        ><svg viewBox="0 0 100 100" role="img" aria-label="Muschel">
          <path
            d="M50 86 14 46a40 40 0 0 1 72 0z"
            fill="#f3d9b1"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M50 86 30 32M50 86 50 26M50 86 70 32M50 86 22 40M50 86 78 40"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          />
          <path
            d="M42 86h16"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg
      ></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Anfang">
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc4" /> Mi</label>
        <label class="ws-choice" data-correct data-variant="syllable"><input type="radio" name="pc4" /> Mu</label>
        <label class="ws-choice" data-variant="syllable"><input type="radio" name="pc4" /> Mo</label>
      </fieldset>
    </li>
  </ul>
</section>
```

```html example part label="Picture Choice (words)"
<section class="ws-picture-choice" data-variant="words" data-columns="3">
  <header class="ws-task-head">
    <span class="ws-task-number">1</span>
    <p class="ws-task-instruction">Welches Tier ist das? Kreuzen Sie an.</p>
  </header>
  <ul class="ws-picture-choice-items">
    <li>
      <figure class="ws-picture"
        ><img
          src="images/photos/1025-800x600.webp"
          alt="Ein Hund sitzt in einer Decke im Wald."
          width="800"
          height="600"
      /></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Tier 1"
        ><label class="ws-choice" data-correct data-example><input type="radio" name="pw1" /> der Hund</label
        ><label class="ws-choice"><input type="radio" name="pw1" /> die Katze</label
        ><label class="ws-choice"><input type="radio" name="pw1" /> das Pferd</label></fieldset
      >
    </li>
    <li>
      <figure class="ws-picture"
        ><img src="images/photos/1003-600x600.webp" alt="Ein junges Reh im Wald." width="600" height="600"
      /></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Tier 2"
        ><label class="ws-choice"><input type="radio" name="pw2" /> der Hase</label
        ><label class="ws-choice" data-correct><input type="radio" name="pw2" /> das Reh</label
        ><label class="ws-choice"><input type="radio" name="pw2" /> der Fuchs</label></fieldset
      >
    </li>
    <li>
      <figure class="ws-picture"
        ><img src="images/photos/1084-800x600.webp" alt="Walrosse liegen am Strand." width="800" height="600"
      /></figure>
      <fieldset class="ws-picture-choice-options" aria-label="Tier 3"
        ><label class="ws-choice"><input type="radio" name="pw3" /> der Wal</label
        ><label class="ws-choice"><input type="radio" name="pw3" /> der Pinguin</label
        ><label class="ws-choice" data-correct><input type="radio" name="pw3" /> das Walross</label></fieldset
      >
    </li>
  </ul>
</section>
```
