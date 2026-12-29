<!-- The individual examples of Word Forms: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Word Forms"
<section class="ws-word-forms">
  <header class="ws-task-head" data-variant="plain">
    <h2 class="ws-task-title">Genus</h2>
    <span class="ws-task-number">1</span>
    <p class="ws-task-instruction">Schreibe den Artikel: der, die oder das?</p>
  </header>
  <p class="ws-word-forms-example"
    ><span class="ws-word-forms-example-label">Beispiel:</span>
    <span class="ws-gap" data-solution="der" data-example data-size="sm"></span> Tisch</p
  >
  <ul class="ws-word-forms-items">
    <li><span class="ws-gap" data-solution="die" data-size="sm"></span> Lampe</li>
    <li><span class="ws-gap" data-solution="das" data-size="sm"></span> Buch</li>
    <li><span class="ws-gap" data-solution="der" data-size="sm"></span> Stuhl</li>
    <li><span class="ws-gap" data-solution="das" data-size="sm"></span> Fenster</li>
    <li><span class="ws-gap" data-solution="die" data-size="sm"></span> Tasche</li>
    <li><span class="ws-gap" data-solution="der" data-size="sm"></span> Schlüssel</li>
  </ul>
</section>
```

```html example part label="Word Forms (pairs)"
<section class="ws-word-forms" data-variant="pairs">
  <header class="ws-task-head" data-variant="plain">
    <h2 class="ws-task-title">Plural</h2>
    <span class="ws-task-number">2</span>
    <p class="ws-task-instruction">Schreibe den Plural.</p>
  </header>
  <p class="ws-word-forms-example"
    ><span class="ws-word-forms-example-label">Beispiel:</span> das Kind –
    <span class="ws-gap" data-solution="die Kinder" data-example></span
  ></p>
  <ul class="ws-word-forms-items">
    <li>der Tisch – <span class="ws-gap" data-solution="die Tische"></span></li>
    <li>die Lampe – <span class="ws-gap" data-solution="die Lampen"></span></li>
    <li>das Buch – <span class="ws-gap" data-solution="die Bücher"></span></li>
    <li>der Stuhl – <span class="ws-gap" data-solution="die Stühle"></span></li>
    <li>das Auto – <span class="ws-gap" data-solution="die Autos"></span></li>
    <li>die Frau – <span class="ws-gap" data-solution="die Frauen"></span></li>
  </ul>
</section>
```

```html example part label="Word Forms (table)"
<section class="ws-word-forms" data-variant="table">
  <header class="ws-task-head">
    <span class="ws-task-number">4</span>
    <h2 class="ws-task-title">Der, die oder das?</h2>
    <p class="ws-task-instruction">Ergänzen Sie den Artikel und den Plural.</p>
  </header>
  <table class="ws-word-forms-table">
    <thead
      ><tr><th scope="col">Singular</th><th scope="col">Plural</th></tr></thead
    >
    <tbody>
      <tr
        ><td><span class="ws-gap" data-solution="der" data-size="sm" data-example></span> Landtag</td
        ><td><span class="ws-gap" data-solution="die Landtage" data-example></span></td
      ></tr>
      <tr
        ><td><span class="ws-gap" data-solution="die" data-size="sm"></span> Fraktion</td
        ><td><span class="ws-gap" data-solution="die Fraktionen"></span></td
      ></tr>
      <tr
        ><td><span class="ws-gap" data-solution="das" data-size="sm"></span> Parlament</td
        ><td><span class="ws-gap" data-solution="die Parlamente"></span></td
      ></tr>
      <tr
        ><td><span class="ws-gap" data-solution="die" data-size="sm"></span> Regierung</td
        ><td><span class="ws-gap" data-solution="die Regierungen"></span></td
      ></tr>
    </tbody>
  </table>
</section>
```
