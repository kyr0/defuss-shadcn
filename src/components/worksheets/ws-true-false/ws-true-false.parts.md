<!-- The individual examples of True / False: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="True / False"
<section class="ws-true-false">
  <header class="ws-task-head">
    <span class="ws-task-number">3</span>
    <h2 class="ws-task-title">Richtig oder falsch?</h2>
    <p class="ws-task-instruction">Lesen Sie die Aussagen und kreuzen Sie an.</p>
  </header>
  <table class="ws-true-false-table">
    <thead
      ><tr><th scope="col">Aussage</th><th scope="col">richtig</th><th scope="col">falsch</th></tr></thead
    >
    <tbody>
      <tr
        ><td>Ein anderes Wort für die Bundesregierung ist „Bundeskabinett“.</td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tf1" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice"><input type="radio" name="tf1" aria-label="falsch" /></label></td
      ></tr>
      <tr
        ><td>Der Bundespräsident oder die Bundespräsidentin leitet die Bundesregierung.</td
        ><td
          ><label class="ws-choice"><input type="radio" name="tf2" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tf2" aria-label="falsch" /></label></td
      ></tr>
      <tr
        ><td>In der Bundesversammlung sitzen nur die Abgeordneten des Bundestags.</td
        ><td
          ><label class="ws-choice"><input type="radio" name="tf3" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tf3" aria-label="falsch" /></label></td
      ></tr>
      <tr
        ><td>Der Bundeskanzler oder die Bundeskanzlerin schlägt die Bundesministerinnen und Bundesminister vor.</td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tf4" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice"><input type="radio" name="tf4" aria-label="falsch" /></label></td
      ></tr>
      <tr
        ><td>Die Mitglieder des Bundesrats werden direkt vom Volk gewählt.</td
        ><td
          ><label class="ws-choice"><input type="radio" name="tf5" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tf5" aria-label="falsch" /></label></td
      ></tr>
    </tbody>
  </table>
</section>
```

```html example part label="True / False (zebra)"
<section class="ws-true-false" data-variant="zebra">
  <header class="ws-task-head" data-variant="large">
    <span class="ws-task-number">7</span>
    <p class="ws-task-instruction">Lesen Sie noch einmal. Richtig oder falsch?</p>
  </header>
  <table class="ws-true-false-table">
    <thead
      ><tr
        ><th scope="col"><span class="sr-only">Aussage</span></th
        ><th scope="col">richtig</th><th scope="col">falsch</th></tr
      ></thead
    >
    <tbody>
      <tr
        ><td>Pavel weiß, wie die Landtagswahl funktioniert.</td
        ><td
          ><label class="ws-choice"><input type="radio" name="tz1" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tz1" aria-label="falsch" /></label></td
      ></tr>
      <tr
        ><td>Der Landtag wählt den Ministerpräsidenten oder die Ministerpräsidentin.</td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tz2" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice"><input type="radio" name="tz2" aria-label="falsch" /></label></td
      ></tr>
      <tr
        ><td>Nach einer Landtagswahl kann sich die Mehrheit im Bundesrat ändern.</td
        ><td
          ><label class="ws-choice" data-correct><input type="radio" name="tz3" aria-label="richtig" /></label></td
        ><td
          ><label class="ws-choice"><input type="radio" name="tz3" aria-label="falsch" /></label></td
      ></tr>
    </tbody>
  </table>
</section>
```
