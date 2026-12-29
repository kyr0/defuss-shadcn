<!-- The individual examples of Worksheet: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Worksheet (fit)"
<article class="worksheet" data-size="fit" lang="de" aria-label="Übung">
  <div class="worksheet-body">
    <section class="ws-grammar" data-variant="boxed">
      <div class="ws-grammar-body">
        <p><b>Passiv:</b> werden + Partizip II. Wer etwas macht, steht mit von + Dativ.</p>
        <ul class="ws-grammar-examples">
          <li
            ><b>Der Bundestag wählt die Bundeskanzlerin.</b
            ><span class="ws-grammar-gloss">→ Die Bundeskanzlerin wird vom Bundestag gewählt.</span></li
          >
        </ul>
      </div>
    </section>
  </div>
</article>
```

```html example part label="Worksheet (classic, fit)"
<article class="worksheet" data-size="fit" data-variant="classic" lang="de" aria-label="Übung">
  <div class="worksheet-body">
    <section class="ws-writing">
      <header class="ws-task-head" data-variant="plain">
        <span class="ws-task-number">6</span>
        <p class="ws-task-instruction">Schreib über deine Familie.</p>
      </header>
      <p class="ws-writing-situation">Wer ist in deiner Familie? Wie heißen sie? Wo wohnen sie?</p>
      <div class="ws-write-lines" data-variant="dotted" aria-hidden="true"
        ><span></span><span></span><span></span><span></span
      ></div>
    </section>
  </div>
</article>
```

```html example part label="Worksheet (modern, fit)"
<article class="worksheet" data-size="fit" data-variant="modern" lang="de" aria-label="Übung">
  <div class="worksheet-body">
    <section class="ws-gap-text" data-variant="dialogue">
      <header class="ws-task-head">
        <span class="ws-task-number">5</span>
        <p class="ws-task-instruction">Ergänzen Sie das Gespräch.</p>
      </header>
      <dl class="ws-gap-text-dialogue">
        <dt>Ana</dt><dd>Woher <span class="ws-gap" data-solution="kommst" data-example></span> du?</dd> <dt>Tarek</dt
        ><dd>Ich <span class="ws-gap" data-solution="komme"></span> aus Syrien. Und du?</dd> <dt>Ana</dt
        ><dd>Aus Brasilien. Wo <span class="ws-gap" data-solution="wohnst"></span> du jetzt?</dd> <dt>Tarek</dt
        ><dd>Ich <span class="ws-gap" data-solution="wohne"></span> in Leipzig.</dd>
      </dl>
    </section>
  </div>
</article>
```

```html example part label="Worksheet (primer, fit)"
<article class="worksheet" data-size="fit" data-variant="primer" lang="de" aria-label="Übung">
  <div class="worksheet-body">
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
  </div>
</article>
```

```html example part label="Worksheet (a5)"
<article
  class="worksheet"
  data-page="right"
  data-size="a5"
  data-tone="teal"
  lang="de"
  aria-label="Seite mit Griffregister 1"
>
  <p class="ws-thumb" style="--ws-thumb-index: 1; --ws-thumb-count: 4"
    ><span class="ws-thumb-number">1</span> <span class="ws-thumb-name">Ich</span></p
  >
  <div class="worksheet-body"></div>
  <footer class="ws-page-footer">
    <p class="ws-page-footer-topic">Ich</p>
    <p class="ws-page-number">13</p>
  </footer>
</article>
```

```html example part label="Worksheet (primer, a5)"
<article
  class="worksheet"
  data-page=""
  data-variant="primer"
  data-size="a5"
  data-tone="orange"
  lang="de"
  aria-label="Seite 13: Wörter mit M"
>
  <header class="ws-page-header" data-variant="board">
    <span class="ws-page-header-unit">M</span>
    <p class="ws-page-header-topic">Wörter mit M</p>
    <p class="ws-page-header-label">Deutsch · Klasse 1</p>
  </header>
  <div class="worksheet-body">
    <section class="ws-draw-grid">
      <header class="ws-task-head" data-variant="rule">
        <p class="ws-task-instruction">Lies und male.</p>
      </header>
      <ul class="ws-draw-grid-cells">
        <li><p class="ws-draw-grid-prompt">Male einen Mond.</p></li>
        <li><p class="ws-draw-grid-prompt">Male eine Maus.</p></li>
      </ul>
    </section>
    <section class="ws-writing">
      <header class="ws-task-head" data-variant="rule">
        <p class="ws-task-instruction">Schreibe die Wörter.</p>
      </header>
      <div class="ws-write-lines" data-variant="school" aria-hidden="true"><span></span><span></span></div>
    </section>
  </div>
  <footer class="ws-page-footer" data-variant="trail">
    <p class="ws-page-footer-topic">Das M</p>
    <ol class="ws-page-footer-trail" aria-label="Seiten der Lektion"
      ><li>10</li
      ><li>11</li
      ><li>12</li
      ><li aria-current="page"><span class="ws-page-number">13</span></li
      ><li>14</li
      ><li>15</li
      ><li>16</li
      ><li>17</li></ol
    >
  </footer>
</article>
```
