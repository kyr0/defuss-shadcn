<!-- The individual examples of Gap Text: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Gap Text"
<section class="ws-gap-text">
  <header class="ws-task-head">
    <span class="ws-task-number">2</span>
    <h2 class="ws-task-title">Der Bundestag</h2>
    <p class="ws-task-instruction">Lesen Sie den Text und ergänzen Sie die Wörter. Ein Wort passt nicht.</p>
  </header>
  <ul class="ws-word-bank" aria-label="Wörter">
    <li data-state="used">Abgeordnete</li
    ><li>vier</li
    ><li>Fraktion</li
    ><li>beschließt</li
    ><li>wählt</li
    ><li>kontrolliert</li
    ><li>Berlin</li
    ><li data-distractor>fünf</li>
  </ul>
  <p class="ws-gap-text-body"
    >Der Bundestag ist das Parlament für ganz Deutschland. Seine Mitglieder heißen
    <span class="ws-gap" data-solution="Abgeordnete" data-example></span>. Die Bürgerinnen und Bürger wählen sie alle
    <span class="ws-gap" data-solution="vier" data-size="sm"></span> Jahre. Die Abgeordneten einer Partei bilden
    zusammen eine <span class="ws-gap" data-solution="Fraktion"></span>. Der Bundestag
    <span class="ws-gap" data-solution="beschließt"></span> die Gesetze für ganz Deutschland. Er
    <span class="ws-gap" data-solution="wählt"></span> den Bundeskanzler oder die Bundeskanzlerin und er
    <span class="ws-gap" data-solution="kontrolliert"></span> die Bundesregierung. Der Bundestag hat seinen Sitz in
    <span class="ws-gap" data-solution="Berlin"></span>.</p
  >
</section>
```

```html example part label="Gap Text (dialogue)"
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
```

```html example part label="Gap Text (hint)"
<section class="ws-gap-text" data-variant="hint">
  <header class="ws-task-head" data-variant="plain">
    <h2 class="ws-task-title">Nominativ</h2>
    <span class="ws-task-number">3</span>
    <p class="ws-task-instruction">Ergänze das Nomen mit dem richtigen Artikel.</p>
  </header>
  <p class="ws-gap-text-example"
    ><span class="ws-gap-text-example-label">Beispiel:</span>
    <span class="ws-gap" data-solution="Das Kind" data-example data-size="lg"></span>
    <span class="ws-gap-text-hint">(Kind)</span> spielt im Garten.</p
  >
  <ol class="ws-gap-text-items">
    <li
      ><span class="ws-gap" data-solution="Der Mann" data-size="lg"></span>
      <span class="ws-gap-text-hint">(Mann)</span> schreibt einen Brief.</li
    >
    <li
      ><span class="ws-gap" data-solution="Die Frau" data-size="lg"></span>
      <span class="ws-gap-text-hint">(Frau)</span> kauft Brot.</li
    >
    <li
      ><span class="ws-gap" data-solution="Der Lehrer" data-size="lg"></span>
      <span class="ws-gap-text-hint">(Lehrer)</span> erklärt die Aufgabe.</li
    >
    <li
      ><span class="ws-gap" data-solution="Die Lampe" data-size="lg"></span>
      <span class="ws-gap-text-hint">(Lampe)</span> ist neu.</li
    >
    <li
      ><span class="ws-gap" data-solution="Das Auto" data-size="lg"></span>
      <span class="ws-gap-text-hint">(Auto)</span> ist rot.</li
    >
  </ol>
</section>
```

```html example part label="Gap Text (sentences)"
<section class="ws-gap-text" data-variant="sentences">
  <header class="ws-task-head">
    <span class="ws-task-number">2</span>
    <h2 class="ws-task-title">Wer wählt wen? Wer macht was?</h2>
    <p class="ws-task-instruction"
      >Ergänzen Sie die Verben in der richtigen Form. Manche Verben brauchen Sie mehrmals.</p
    >
  </header>
  <ul class="ws-word-bank" data-variant="box" aria-label="Verben">
    <li>wählen</li
    ><li>ernennen</li
    ><li>schicken</li
    ><li>beschließen</li
    ><li>kontrollieren</li>
  </ul>
  <ol class="ws-gap-text-items">
    <li>Das Volk <span class="ws-gap" data-solution="wählt" data-example></span> den Bundestag und die Landtage.</li>
    <li
      >Der Bundespräsident oder die Bundespräsidentin <span class="ws-gap" data-solution="ernennt"></span> die
      Bundesministerinnen und Bundesminister.</li
    >
    <li
      >Die Landesregierungen <span class="ws-gap" data-solution="schicken"></span> Vertreterinnen und Vertreter in den
      Bundesrat.</li
    >
    <li>Der Bundestag <span class="ws-gap" data-solution="beschließt"></span> die Gesetze für ganz Deutschland.</li>
    <li
      >Das Bundesverfassungsgericht <span class="ws-gap" data-solution="kontrolliert"></span>, ob die Gesetze zum
      Grundgesetz passen.</li
    >
  </ol>
</section>
```
