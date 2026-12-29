<!-- The individual examples of Matching: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Matching"
<section class="ws-matching">
  <header class="ws-task-head">
    <span class="ws-task-number">1</span>
    <h2 class="ws-task-title">Wichtige Begriffe</h2>
    <p class="ws-task-instruction"
      >Was bedeuten die Wörter? Verbinden Sie und schreiben Sie die Buchstaben in die Kästchen. Eine Erklärung passt
      nicht.</p
    >
  </header>
  <div class="ws-matching-columns">
    <ol class="ws-matching-left">
      <li><span class="ws-matching-key">1</span> die Fraktion</li>
      <li><span class="ws-matching-key">2</span> der/die Abgeordnete</li>
      <li><span class="ws-matching-key">3</span> die Legislative</li>
      <li><span class="ws-matching-key">4</span> das Staatsoberhaupt</li>
    </ol>
    <ul class="ws-matching-right">
      <li><span class="ws-matching-key">a</span> die höchste Vertreterin oder der höchste Vertreter des Staates</li>
      <li><span class="ws-matching-key">b</span> Hier arbeitet der Bundeskanzler oder die Bundeskanzlerin meistens.</li>
      <li><span class="ws-matching-key">c</span> die Abgeordneten einer Partei im Parlament</li>
      <li
        ><span class="ws-matching-key">d</span> ein Mitglied in einem Parlament, das die Bürgerinnen und Bürger gewählt
        haben</li
      >
      <li
        ><span class="ws-matching-key">e</span> Sie macht die Gesetze. Im Bund gehören der Bundestag und der Bundesrat
        dazu.</li
      >
    </ul>
  </div>
  <ol class="ws-matching-answers">
    <li>1. <span class="ws-answer-box" data-key="c" data-example></span></li>
    <li>2. <span class="ws-answer-box" data-key="d"></span></li>
    <li>3. <span class="ws-answer-box" data-key="e"></span></li>
    <li>4. <span class="ws-answer-box" data-key="a"></span></li>
  </ol>
</section>
```

```html example part label="Matching (across)"
<section class="ws-matching" data-variant="across">
  <header class="ws-task-head">
    <span class="ws-task-number">4</span>
    <p class="ws-task-instruction">Was passt zusammen? Verbinde.</p>
  </header>
  <div class="ws-matching-columns">
    <ol class="ws-matching-left">
      <li><span class="ws-matching-key">1</span> der Bundestag</li>
      <li><span class="ws-matching-key">2</span> der Bundesrat</li>
      <li><span class="ws-matching-key">3</span> die Bundesregierung</li>
    </ol>
    <ul class="ws-matching-right">
      <li><span class="ws-matching-key">a</span> schlägt Gesetze vor</li>
      <li><span class="ws-matching-key">b</span> beschließt die Gesetze</li>
      <li><span class="ws-matching-key">c</span> vertritt die Länder</li>
    </ul>
  </div>
  <ol class="ws-matching-answers">
    <li>1. <span class="ws-answer-box" data-key="b"></span></li>
    <li>2. <span class="ws-answer-box" data-key="c"></span></li>
    <li>3. <span class="ws-answer-box" data-key="a"></span></li>
  </ol>
</section>
```

```html example part label="Matching (cards)"
<section class="ws-matching" data-variant="cards">
  <header class="ws-task-head" data-variant="rule">
    <p class="ws-task-instruction">Gleiche Wörter: Verbinde.</p>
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
  <div class="ws-matching-columns">
    <ul class="ws-matching-left">
      <li data-key="Mama"
        ><figure class="ws-picture" data-variant="illustration" data-tone="none"
          ><svg viewBox="0 0 100 100" role="img" aria-label="Mama">
            <circle
              cx="50"
              cy="52"
              r="26"
              fill="#f6d2b8"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M24 48q4-26 26-26t26 26q-8-12-26-12T24 48z"
              fill="#8b5a2b"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path d="M76 40q14 6 8 22" fill="none" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round" />
            <circle cx="41" cy="52" r="2.5" fill="currentColor" />
            <circle cx="59" cy="52" r="2.5" fill="currentColor" />
            <path
              d="M42 64q8 7 16 0"
              fill="#e57373"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M34 84q16 10 32 0"
              fill="#f6c945"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg></figure
        ><span class="ws-word-card">Ma<span data-tone="muted">ma</span></span></li
      >
      <li data-key="Oma"
        ><figure class="ws-picture" data-variant="illustration" data-tone="none"
          ><svg viewBox="0 0 100 100" role="img" aria-label="Oma">
            <circle
              cx="50"
              cy="54"
              r="26"
              fill="#f6d2b8"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M22 52q0-30 28-30t28 30q-6-16-28-16T22 52z"
              fill="#c8c8c8"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="41" cy="54" r="6" fill="none" stroke="currentColor" stroke-width="2.2" />
            <circle cx="59" cy="54" r="6" fill="none" stroke="currentColor" stroke-width="2.2" />
            <path d="M47 54h6" stroke="currentColor" stroke-width="2.2" />
            <path
              d="M42 67q8 6 16 0"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M32 86q18 8 36 0"
              fill="#d9534f"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg></figure
        ><span class="ws-word-card">O<span data-tone="muted">ma</span></span></li
      >
      <li data-key="Mia"
        ><figure class="ws-picture" data-variant="illustration" data-tone="none"
          ><svg viewBox="0 0 100 100" role="img" aria-label="Mia">
            <circle
              cx="50"
              cy="54"
              r="25"
              fill="#e8b98f"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M20 56q-6-34 30-34t30 34q-4-10-10-12-2-8-20-8T30 44q-6 2-10 12z"
              fill="#5a3b22"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="41" cy="55" r="2.5" fill="currentColor" />
            <circle cx="59" cy="55" r="2.5" fill="currentColor" />
            <path
              d="M42 66q8 7 16 0"
              fill="#e57373"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M34 86q16 8 32 0"
              fill="#f4a3a3"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg></figure
        ><span class="ws-word-card">Mi<span data-tone="muted">a</span></span></li
      >
      <li data-key="Mimi"
        ><figure class="ws-picture" data-variant="illustration" data-tone="none"
          ><svg viewBox="0 0 100 100" role="img" aria-label="Katze Mimi">
            <path
              d="M26 40 30 14l16 16h8l16-16 4 26"
              fill="#bdbdbd"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <ellipse
              cx="50"
              cy="56"
              rx="28"
              ry="24"
              fill="#bdbdbd"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle
              cx="40"
              cy="52"
              r="4"
              fill="#f6d55c"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle
              cx="60"
              cy="52"
              r="4"
              fill="#f6d55c"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path d="M46 62h8l-4 4z" fill="currentColor" />
            <path
              d="M50 66v4M28 64l-12-2M28 68l-12 4M72 64l12-2M72 68l12 4"
              stroke="currentColor"
              stroke-width="2"
            /></svg></figure
        ><span class="ws-word-card">Mi<span data-tone="muted">mi</span></span></li
      >
    </ul>
    <svg
      class="ws-matching-example"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      style="grid-row: 1 / 3"
    >
      <path d="M2 25 C 45 25, 55 75, 98 75" />
    </svg>
    <ul class="ws-matching-right">
      <li><span class="ws-word-card" data-variant="outline">Mia</span></li>
      <li><span class="ws-word-card" data-variant="outline">Mama</span></li>
      <li><span class="ws-word-card" data-variant="outline">Mimi</span></li>
      <li><span class="ws-word-card" data-variant="outline">Oma</span></li>
    </ul>
  </div>
</section>
```
