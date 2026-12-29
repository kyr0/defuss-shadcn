<!-- The individual examples of Category Table: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Category Table"
<section class="ws-category-table">
  <header class="ws-task-head">
    <span class="ws-task-number">2</span>
    <h2 class="ws-task-title">Bund und Land im Vergleich</h2>
    <p class="ws-task-instruction">Ergänzen Sie die Tabelle. Ein Wort passt nicht.</p>
  </header>
  <ul class="ws-word-bank" aria-label="Wörter">
    <li data-state="used">der Bundestag</li
    ><li>der Landtag</li
    ><li>die Bundesregierung</li
    ><li>die Landesregierung</li
    ><li>der/die Bundeskanzler/in</li
    ><li>der/die Ministerpräsident/in</li
    ><li data-distractor>der Bundesrat</li>
  </ul>
  <table class="ws-category-table-table">
    <colgroup><col /><col data-tone="1" /><col data-tone="2" /></colgroup>
    <thead
      ><tr
        ><th scope="col"><span class="sr-only">Organ</span></th
        ><th scope="col">im Bund</th><th scope="col">im Bundesland</th></tr
      ></thead
    >
    <tbody>
      <tr
        ><th scope="row">das Parlament</th
        ><td><span class="ws-gap" data-solution="der Bundestag" data-example></span></td
        ><td><span class="ws-gap" data-solution="der Landtag"></span></td
      ></tr>
      <tr
        ><th scope="row">die Regierung</th><td><span class="ws-gap" data-solution="die Bundesregierung"></span></td
        ><td><span class="ws-gap" data-solution="die Landesregierung"></span></td
      ></tr>
      <tr
        ><th scope="row">Chef/in der Regierung</th
        ><td><span class="ws-gap" data-solution="der/die Bundeskanzler/in"></span></td
        ><td><span class="ws-gap" data-solution="der/die Ministerpräsident/in"></span></td
      ></tr>
    </tbody>
  </table>
</section>
```

```html example part label="Category Table (boxed)"
<section class="ws-category-table" data-variant="boxed">
  <header class="ws-task-head" data-variant="large">
    <span class="ws-task-number">9</span>
    <p class="ws-task-instruction">Ergänzen Sie die Formen von „sein“.</p>
  </header>
  <table class="ws-category-table-table">
    <caption>sein</caption>
    <tbody>
      <tr
        ><th scope="row">ich</th><td><span class="ws-gap" data-solution="bin" data-example data-size="sm"></span></td
        ><th scope="row">wir</th><td><span class="ws-gap" data-solution="sind" data-size="sm"></span></td
      ></tr>
      <tr
        ><th scope="row">du</th><td><span class="ws-gap" data-solution="bist" data-size="sm"></span></td
        ><th scope="row">ihr</th><td><span class="ws-gap" data-solution="seid" data-size="sm"></span></td
      ></tr>
      <tr
        ><th scope="row">er / sie / es</th><td><span class="ws-gap" data-solution="ist" data-size="sm"></span></td
        ><th scope="row">sie / Sie</th><td><span class="ws-gap" data-solution="sind" data-size="sm"></span></td
      ></tr>
    </tbody>
  </table>
</section>
```

```html example part label="Category Table (lined)"
<section class="ws-category-table" data-variant="lined">
  <header class="ws-task-head" data-variant="plain">
    <span class="ws-task-number">3</span>
    <p class="ws-task-instruction">Ordne die Nomen: der, die oder das?</p>
  </header>
  <ul class="ws-word-bank" data-variant="plain" aria-label="Nomen">
    <li>Tisch</li
    ><li>Lampe</li
    ><li>Buch</li
    ><li>Stuhl</li
    ><li>Tasche</li
    ><li>Fenster</li>
  </ul>
  <table class="ws-category-table-table">
    <thead
      ><tr><th scope="col">der</th><th scope="col">die</th><th scope="col">das</th></tr></thead
    >
    <tbody>
      <tr
        ><td><span class="ws-gap" data-solution="Tisch"></span></td
        ><td><span class="ws-gap" data-solution="Lampe"></span></td
        ><td><span class="ws-gap" data-solution="Buch"></span></td
      ></tr>
      <tr
        ><td><span class="ws-gap" data-solution="Stuhl"></span></td
        ><td><span class="ws-gap" data-solution="Tasche"></span></td
        ><td><span class="ws-gap" data-solution="Fenster"></span></td
      ></tr>
    </tbody>
  </table>
</section>
```
