<!-- The individual examples of Self-Check: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Self-Check"
<section class="ws-self-check">
  <header class="ws-task-head">
    <span class="ws-task-number">6</span>
    <h2 class="ws-task-title">Jetzt kann ich …</h2>
  </header>
  <ul class="ws-self-check-items">
    <li
      ><span>die Verfassungsorgane des Bundes nennen und ihre Aufgaben erklären.</span>
      <fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
        <label><input type="radio" name="sc1" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
        <label
          ><input type="radio" name="sc1" aria-label="es geht" /><span class="ws-face" data-face="ok"></span
        ></label>
        <label
          ><input type="radio" name="sc1" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span
        ></label> </fieldset
    ></li>
    <li
      ><span>sagen, wer den Bundeskanzler, den Bundespräsidenten und den Ministerpräsidenten wählt.</span>
      <fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
        <label><input type="radio" name="sc2" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
        <label
          ><input type="radio" name="sc2" aria-label="es geht" /><span class="ws-face" data-face="ok"></span
        ></label>
        <label
          ><input type="radio" name="sc2" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span
        ></label> </fieldset
    ></li>
    <li
      ><span>Sätze im Passiv bilden: Die Kanzlerin wird vom Bundestag gewählt.</span>
      <fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
        <label><input type="radio" name="sc3" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
        <label
          ><input type="radio" name="sc3" aria-label="es geht" /><span class="ws-face" data-face="ok"></span
        ></label>
        <label
          ><input type="radio" name="sc3" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span
        ></label> </fieldset
    ></li>
  </ul>
</section>
```

```html example part label="Self-Check (table)"
<section class="ws-self-check" data-variant="table">
  <header class="ws-task-head" data-variant="large">
    <span class="ws-task-number">10</span>
    <p class="ws-task-instruction">Das kann ich jetzt. Kreuzen Sie an.</p>
  </header>
  <p class="ws-self-check-legend" aria-hidden="true"><span>gut</span><span>es geht</span><span>noch nicht</span></p>
  <ul class="ws-self-check-items">
    <li
      ><span>Dinge mit Adjektiven beschreiben</span>
      <fieldset class="ws-face-scale" data-variant="traffic" aria-label="Wie gut kann ich das?">
        <label><input type="radio" name="st1" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
        <label
          ><input type="radio" name="st1" aria-label="es geht" /><span class="ws-face" data-face="ok"></span
        ></label>
        <label
          ><input type="radio" name="st1" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span
        ></label> </fieldset
    ></li>
    <li
      ><span>sagen, was groß und was klein ist</span>
      <fieldset class="ws-face-scale" data-variant="traffic" aria-label="Wie gut kann ich das?">
        <label><input type="radio" name="st2" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
        <label
          ><input type="radio" name="st2" aria-label="es geht" /><span class="ws-face" data-face="ok"></span
        ></label>
        <label
          ><input type="radio" name="st2" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span
        ></label> </fieldset
    ></li>
  </ul>
</section>
```
