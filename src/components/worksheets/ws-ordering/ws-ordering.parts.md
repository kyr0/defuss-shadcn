<!-- The individual examples of Ordering: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Ordering"
<section class="ws-ordering">
  <header class="ws-task-head">
    <span class="ws-task-number">3</span>
    <h2 class="ws-task-title">Nach der Landtagswahl: Was passiert im Bundesrat?</h2>
    <p class="ws-task-instruction"
      >In welcher Reihenfolge passiert das? Schreiben Sie die Buchstaben in die Kästchen.</p
    >
  </header>
  <ul class="ws-ordering-items">
    <li><span class="ws-ordering-label">A</span> Die Mehrheit im Bundesrat ändert sich.</li>
    <li><span class="ws-ordering-label">B</span> Die Bürgerinnen und Bürger wählen einen neuen Landtag.</li>
    <li><span class="ws-ordering-label">C</span> Das Regieren wird für die Bundesregierung schwieriger.</li>
    <li
      ><span class="ws-ordering-label">D</span> Die neue Landesregierung schickt andere Vertreterinnen und Vertreter in
      den Bundesrat.</li
    >
    <li><span class="ws-ordering-label">E</span> Der Landtag wählt eine neue Ministerpräsidentin.</li>
  </ul>
  <ol class="ws-ordering-answers">
    <li>1. <span class="ws-answer-box" data-key="B" data-example></span></li
    ><li>2. <span class="ws-answer-box" data-key="E"></span></li
    ><li>3. <span class="ws-answer-box" data-key="D"></span></li
    ><li>4. <span class="ws-answer-box" data-key="A"></span></li
    ><li>5. <span class="ws-answer-box" data-key="C"></span></li>
  </ol>
</section>
```

```html example part label="Ordering (numbered)"
<section class="ws-ordering" data-variant="numbered">
  <header class="ws-task-head" data-variant="plain">
    <span class="ws-task-number">5</span>
    <p class="ws-task-instruction">Was macht Tom am Morgen? Nummeriere.</p>
  </header>
  <ul class="ws-ordering-items">
    <li><span class="ws-answer-box" data-key="3"></span> <span class="ws-ordering-label">A</span> Er frühstückt.</li>
    <li
      ><span class="ws-answer-box" data-key="1" data-example></span> <span class="ws-ordering-label">B</span> Er steht
      auf.</li
    >
    <li
      ><span class="ws-answer-box" data-key="4"></span> <span class="ws-ordering-label">C</span> Er fährt zur
      Arbeit.</li
    >
    <li><span class="ws-answer-box" data-key="2"></span> <span class="ws-ordering-label">D</span> Er duscht.</li>
  </ul>
</section>
```
