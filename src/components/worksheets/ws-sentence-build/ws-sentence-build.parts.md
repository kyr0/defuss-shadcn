<!-- The individual examples of Sentence Building: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Sentence Building"
<section class="ws-sentence-build">
  <header class="ws-task-head" data-level="sub">
    <span class="ws-task-number">a</span>
    <p class="ws-task-instruction">Bilden Sie Sätze im Passiv.</p>
  </header>
  <ol class="ws-sentence-build-items">
    <li>
      <ul class="ws-tiles" aria-label="Wörter"
        ><li>gewählt</li
        ><li>vom Landtag</li
        ><li>wird</li
        ><li>die Ministerpräsidentin</li></ul
      >
      <div class="ws-write-lines"
        ><span data-solution="Die Ministerpräsidentin wird vom Landtag gewählt." data-example></span
      ></div>
    </li>
    <li>
      <ul class="ws-tiles" aria-label="Wörter"
        ><li>ernannt</li
        ><li>werden</li
        ><li>die Bundesminister</li
        ><li>vom Bundespräsidenten</li></ul
      >
      <div class="ws-write-lines"
        ><span data-solution="Die Bundesminister werden vom Bundespräsidenten ernannt."></span
      ></div>
    </li>
    <li>
      <ul class="ws-tiles" aria-label="Wörter"
        ><li>alle vier Jahre</li
        ><li>der Bundestag</li
        ><li>gewählt</li
        ><li>wird</li></ul
      >
      <div class="ws-write-lines"><span data-solution="Der Bundestag wird alle vier Jahre gewählt."></span></div>
    </li>
  </ol>
</section>
```

```html example part label="Sentence Building (transform)"
<section class="ws-sentence-build" data-variant="transform">
  <header class="ws-task-head" data-level="sub">
    <span class="ws-task-number">b</span>
    <p class="ws-task-instruction">Schreiben Sie die Sätze im Passiv.</p>
  </header>
  <ol class="ws-sentence-build-items">
    <li>
      <p class="ws-sentence-build-prompt">Die Bundesversammlung wählt die Bundespräsidentin.</p>
      <div class="ws-write-lines"
        ><span data-solution="Die Bundespräsidentin wird von der Bundesversammlung gewählt."></span
      ></div>
    </li>
    <li>
      <p class="ws-sentence-build-prompt">Der Bundestag beschließt die Gesetze.</p>
      <div class="ws-write-lines"><span data-solution="Die Gesetze werden vom Bundestag beschlossen."></span></div>
    </li>
    <li>
      <p class="ws-sentence-build-prompt">Der Bundesrat kontrolliert den Bundestag.</p>
      <div class="ws-write-lines"><span data-solution="Der Bundestag wird vom Bundesrat kontrolliert."></span></div>
    </li>
  </ol>
</section>
```
