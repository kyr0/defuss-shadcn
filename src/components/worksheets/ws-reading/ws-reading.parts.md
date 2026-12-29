<!-- The individual examples of Reading: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Reading"
<section class="ws-reading">
  <header class="ws-task-head">
    <span class="ws-task-number">1</span>
    <h2 class="ws-task-title">Nachrichten aus dem Land</h2>
    <p class="ws-task-instruction">Lesen Sie die Texte. Welcher Text passt? Schreiben Sie A, B oder C.</p>
  </header>
  <div class="ws-reading-texts">
    <article class="ws-text-card" data-variant="news">
      <span class="ws-text-card-label">A</span>
      <div class="ws-text-card-body"
        ><h3>Neue Ministerpräsidentin gewählt</h3
        ><p
          >Der Landtag hat am Dienstag eine neue Ministerpräsidentin gewählt. Sie stellt ihre Regierung nächste Woche
          vor.</p
        ></div
      >
    </article>
    <article class="ws-text-card" data-variant="forum">
      <span class="ws-text-card-label">B</span>
      <div class="ws-text-card-body"
        ><p class="ws-text-card-meta">lena_aus_kiel</p
        ><p>Ich gehe am Sonntag zum ersten Mal wählen. Meine Wahlbenachrichtigung ist gestern gekommen.</p></div
      >
    </article>
    <article class="ws-text-card" data-variant="notice">
      <span class="ws-text-card-label">C</span>
      <div class="ws-text-card-body"
        ><h3>Wahllokal</h3><p>Am Sonntag ist das Wahllokal in der Schule von 8 bis 18 Uhr geöffnet.</p></div
      >
    </article>
  </div>
  <ol class="ws-reading-statements">
    <li><span>Eine Person wählt zum ersten Mal.</span><span class="ws-answer-box" data-key="B" data-example></span></li>
    <li><span>Hier steht, wann man wählen kann.</span><span class="ws-answer-box" data-key="C"></span></li>
    <li><span>Der Landtag hat eine Person gewählt.</span><span class="ws-answer-box" data-key="A"></span></li>
  </ol>
</section>
```

```html example part label="Reading (columns)"
<section class="ws-reading" data-variant="columns">
  <header class="ws-task-head" data-variant="large">
    <span class="ws-task-number">3</span>
    <p class="ws-task-instruction">Lesen Sie die Nachrichten. Wer schreibt was? Ergänzen Sie den Namen.</p>
  </header>
  <div class="ws-reading-texts">
    <article class="ws-text-card" data-variant="mail" aria-label="E-Mail von Jana">
      <div class="ws-text-card-body"
        ><p class="ws-text-card-meta"><span>Von: Jana</span></p
        ><p>Unsere Wohnung ist klein, aber hell. Die Küche ist neu.</p></div
      >
    </article>
    <article class="ws-text-card" data-variant="mail" aria-label="E-Mail von Omid">
      <div class="ws-text-card-body"
        ><p class="ws-text-card-meta"><span>Von: Omid</span></p
        ><p>Mein Haus ist alt und groß. Der Garten ist sehr schön.</p></div
      >
    </article>
  </div>
  <ol class="ws-reading-statements">
    <li><span>Die Küche ist neu.</span><span class="ws-gap" data-solution="Jana" data-example></span></li>
    <li><span>Das Haus hat einen Garten.</span><span class="ws-gap" data-solution="Omid"></span></li>
  </ol>
</section>
```
