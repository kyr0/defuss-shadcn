<!-- The individual examples of Writing Task: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Writing Task"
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
```

```html example part label="Writing Task (exam)"
<section class="ws-writing" data-variant="exam">
  <header class="ws-task-head" data-variant="large">
    <span class="ws-task-number">2</span>
    <p class="ws-task-instruction">Sie möchten zum ersten Mal wählen. Schreiben Sie eine E-Mail an das Bürgerbüro.</p>
  </header>
  <ul class="ws-writing-meta"
    ><li>20 Minuten</li
    ><li>circa 80 Wörter</li></ul
  >
  <ul class="ws-writing-points">
    <li>Wann ist die nächste Wahl?</li>
    <li>Wo ist Ihr Wahllokal?</li>
    <li>Welche Dokumente brauchen Sie?</li>
  </ul>
  <div class="ws-write-lines" data-variant="box" aria-hidden="true"
    ><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span
  ></div>
</section>
```

```html example part label="Writing Task (message)"
<section class="ws-writing" data-variant="message">
  <header class="ws-task-head">
    <span class="ws-task-number">5</span>
    <h2 class="ws-task-title">Eine Nachricht an Mariam</h2>
    <p class="ws-task-instruction">Antworten Sie Mariam. Schreiben Sie circa 60 Wörter.</p>
  </header>
  <p class="ws-writing-situation"
    >Ich habe die letzte Stunde verpasst. Was ist eigentlich der Unterschied zwischen dem Bundestag und dem
    Bundesrat?</p
  >
  <ul class="ws-writing-points">
    <li>Wer sitzt im Bundestag und wer im Bundesrat?</li>
    <li>Werden die Mitglieder gewählt?</li>
    <li>Nennen Sie eine Aufgabe von jedem Organ.</li>
  </ul>
  <div class="ws-phrases">
    <p class="ws-phrases-title">So können Sie schreiben</p>
    <ul
      ><li>Im Bundestag sitzen …</li
      ><li>Die Abgeordneten werden … gewählt.</li></ul
    >
    <ul
      ><li>Im Bundesrat sitzen dagegen …</li
      ><li>Ein wichtiger Unterschied ist, dass …</li></ul
    >
  </div>
  <div class="ws-write-lines" aria-hidden="true"
    ><span></span><span></span><span></span><span></span><span></span><span></span
  ></div>
  <div class="ws-model-answer">
    <p class="ws-model-answer-title">Lösungsvorschlag</p>
    <p
      >Hallo Mariam, gute Besserung! Im Bundestag sitzen die Abgeordneten. Sie werden alle vier Jahre vom Volk gewählt.
      Der Bundestag beschließt die Gesetze. Im Bundesrat sitzen dagegen Vertreterinnen und Vertreter der 16
      Landesregierungen. Sie werden nicht direkt gewählt. Der Bundesrat kontrolliert den Bundestag und kann Gesetze
      stoppen. Viele Grüße</p
    >
  </div>
</section>
```
