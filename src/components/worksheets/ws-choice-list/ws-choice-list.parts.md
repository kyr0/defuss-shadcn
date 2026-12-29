<!-- The individual examples of Choice List: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Choice List"
<section class="ws-choice-list">
  <header class="ws-task-head">
    <span class="ws-task-number">1</span>
    <h2 class="ws-task-title">Ein Chat vor der Landtagswahl</h2>
    <p class="ws-task-instruction">Was ist richtig? Kreuzen Sie an. Nur eine Antwort ist richtig.</p>
  </header>
  <ol class="ws-choice-list-items">
    <li>
      <p class="ws-choice-list-question">Bei der Landtagswahl wählen die Wahlberechtigten …</p>
      <fieldset class="ws-choice-list-options">
        <label class="ws-choice"
          ><input type="radio" name="cs1" /> den Ministerpräsidenten oder die Ministerpräsidentin.</label
        >
        <label class="ws-choice" data-correct><input type="radio" name="cs1" /> die Abgeordneten des Landtags.</label>
        <label class="ws-choice"><input type="radio" name="cs1" /> die Mitglieder des Bundesrats.</label>
      </fieldset>
    </li>
    <li>
      <p class="ws-choice-list-question">Den Ministerpräsidenten oder die Ministerpräsidentin wählt …</p>
      <fieldset class="ws-choice-list-options">
        <label class="ws-choice"><input type="radio" name="cs2" /> der Bundestag.</label>
        <label class="ws-choice" data-correct><input type="radio" name="cs2" /> der Landtag.</label>
        <label class="ws-choice"><input type="radio" name="cs2" /> die Bundesversammlung.</label>
      </fieldset>
    </li>
    <li>
      <p class="ws-choice-list-question">Eine Landtagswahl ist auch für die Bundespolitik wichtig, weil …</p>
      <fieldset class="ws-choice-list-options">
        <label class="ws-choice"
          ><input type="radio" name="cs3" /> der Landtag die Gesetze für ganz Deutschland beschließt.</label
        >
        <label class="ws-choice" data-correct
          ><input type="radio" name="cs3" /> sich danach die Mehrheit im Bundesrat ändern kann.</label
        >
        <label class="ws-choice"><input type="radio" name="cs3" /> der Landtag den Bundeskanzler wählt.</label>
      </fieldset>
    </li>
  </ol>
</section>
```

```html example part label="Choice List (columns)"
<section class="ws-choice-list" data-variant="columns">
  <header class="ws-task-head" data-variant="circle">
    <span class="ws-task-number">1</span>
    <p class="ws-task-instruction">Kreuzen Sie an. Manchmal sind zwei Antworten richtig.</p>
  </header>
  <ol class="ws-choice-list-items">
    <li data-multi
      ><p class="ws-choice-list-question">Zur Legislative im Bund gehören …</p
      ><fieldset class="ws-choice-list-options"
        ><label class="ws-choice" data-correct data-variant="circle"
          ><input type="checkbox" name="cc1" /> der Bundestag.</label
        ><label class="ws-choice" data-correct data-variant="circle"
          ><input type="checkbox" name="cc1" /> der Bundesrat.</label
        ><label class="ws-choice" data-variant="circle"
          ><input type="checkbox" name="cc1" /> die Bundesregierung.</label
        ></fieldset
      ></li
    >
    <li
      ><p class="ws-choice-list-question">Das Staatsoberhaupt ist …</p
      ><fieldset class="ws-choice-list-options"
        ><label class="ws-choice" data-variant="circle"><input type="radio" name="cc2" /> der Bundeskanzler.</label
        ><label class="ws-choice" data-correct data-variant="circle"
          ><input type="radio" name="cc2" /> der Bundespräsident.</label
        ><label class="ws-choice" data-variant="circle"
          ><input type="radio" name="cc2" /> der Bundestagspräsident.</label
        ></fieldset
      ></li
    >
    <li
      ><p class="ws-choice-list-question">Das Bundesverfassungsgericht hat seinen Sitz in …</p
      ><fieldset class="ws-choice-list-options"
        ><label class="ws-choice" data-variant="circle"><input type="radio" name="cc3" /> Berlin.</label
        ><label class="ws-choice" data-variant="circle"><input type="radio" name="cc3" /> Bonn.</label
        ><label class="ws-choice" data-correct data-variant="circle"
          ><input type="radio" name="cc3" /> Karlsruhe.</label
        ></fieldset
      ></li
    >
    <li
      ><p class="ws-choice-list-question">Die Bundesregierung heißt auch …</p
      ><fieldset class="ws-choice-list-options"
        ><label class="ws-choice" data-correct data-variant="circle"
          ><input type="radio" name="cc4" /> Bundeskabinett.</label
        ><label class="ws-choice" data-variant="circle"><input type="radio" name="cc4" /> Bundesrat.</label
        ><label class="ws-choice" data-variant="circle"
          ><input type="radio" name="cc4" /> Bundesversammlung.</label
        ></fieldset
      ></li
    >
  </ol>
</section>
```

```html example part label="Choice List (inline)"
<section class="ws-choice-list" data-variant="inline">
  <header class="ws-task-head">
    <span class="ws-task-number">4</span>
    <h2 class="ws-task-title">Was passt?</h2>
    <p class="ws-task-instruction">Lesen Sie die Sätze und kreuzen Sie die richtige Ergänzung an.</p>
  </header>
  <ol class="ws-choice-list-items">
    <li
      >Der Bundespräsident oder die Bundespräsidentin wird
      <label class="ws-choice" data-correct data-variant="pill"
        ><input type="radio" name="ci1" /> von der Bundesversammlung gewählt.</label
      >
      <label class="ws-choice" data-variant="pill"
        ><input type="radio" name="ci1" /> direkt vom Volk gewählt.</label
      ></li
    >
    <li
      >Die Bundesversammlung trifft sich normalerweise
      <label class="ws-choice" data-variant="pill"><input type="radio" name="ci2" /> jedes Jahr.</label>
      <label class="ws-choice" data-correct data-variant="pill"
        ><input type="radio" name="ci2" /> alle fünf Jahre.</label
      ></li
    >
    <li
      >Neue Gesetze für ganz Deutschland
      <label class="ws-choice" data-correct data-variant="pill"
        ><input type="radio" name="ci3" /> kann die Bundesregierung vorschlagen.</label
      >
      <label class="ws-choice" data-variant="pill"
        ><input type="radio" name="ci3" /> beschließt das Bundesverfassungsgericht.</label
      ></li
    >
  </ol>
</section>
```

```html example part label="Choice List (row)"
<section class="ws-choice-list" data-variant="row">
  <header class="ws-task-head" data-variant="plain">
    <span class="ws-task-number">2</span>
    <p class="ws-task-instruction">Welcher Artikel passt? Kreuze an.</p>
  </header>
  <ol class="ws-choice-list-items">
    <li
      ><p class="ws-choice-list-question">Tisch</p
      ><fieldset class="ws-choice-list-options"
        ><label class="ws-choice" data-correct data-example><input type="radio" name="cr1" /> der</label>
        <label class="ws-choice"><input type="radio" name="cr1" /> die</label>
        <label class="ws-choice"><input type="radio" name="cr1" /> das</label></fieldset
      ></li
    >
    <li
      ><p class="ws-choice-list-question">Lampe</p
      ><fieldset class="ws-choice-list-options"
        ><label class="ws-choice"><input type="radio" name="cr2" /> der</label>
        <label class="ws-choice" data-correct><input type="radio" name="cr2" /> die</label>
        <label class="ws-choice"><input type="radio" name="cr2" /> das</label></fieldset
      ></li
    >
    <li
      ><p class="ws-choice-list-question">Buch</p
      ><fieldset class="ws-choice-list-options"
        ><label class="ws-choice"><input type="radio" name="cr3" /> der</label>
        <label class="ws-choice"><input type="radio" name="cr3" /> die</label>
        <label class="ws-choice" data-correct><input type="radio" name="cr3" /> das</label></fieldset
      ></li
    >
  </ol>
</section>
```
