<!-- The individual examples of Face Scale: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Face Scale"
<fieldset class="ws-face-scale" aria-label="Wie gut kann ich das?">
  <label><input type="radio" name="sc1" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
  <label><input type="radio" name="sc1" aria-label="es geht" /><span class="ws-face" data-face="ok"></span></label>
  <label><input type="radio" name="sc1" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span></label>
</fieldset>
```

```html example part label="Face Scale (lg)"
<fieldset class="ws-face-scale" data-size="lg" aria-label="groß">
  <label><input type="radio" name="f4" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
  <label><input type="radio" name="f4" aria-label="es geht" /><span class="ws-face" data-face="ok"></span></label>
  <label><input type="radio" name="f4" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span></label>
</fieldset>
```

```html example part label="Face Scale (sm)"
<fieldset class="ws-face-scale" data-size="sm" aria-label="klein">
  <label><input type="radio" name="f3" aria-label="gut" /><span class="ws-face" data-face="good"></span></label>
  <label><input type="radio" name="f3" aria-label="es geht" /><span class="ws-face" data-face="ok"></span></label>
  <label><input type="radio" name="f3" aria-label="noch nicht" /><span class="ws-face" data-face="bad"></span></label>
</fieldset>
```
