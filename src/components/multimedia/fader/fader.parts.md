<!-- The individual examples of Fader: one instance of each kind (variant, size, native state) the docs examples use - not shown on the docs pages; the Studio's library lists them first on the component's page (AGENTS.md "Individual examples"). -->

```html example part label="Fader (sm)"
<div class="fader" data-size="sm" data-color="orange">
  <label class="fader-label" for="fd-sm">Small</label>
  <input class="fader-input" type="range" id="fd-sm" min="0" max="10" step="1" value="5" />
</div>
```

```html example part label="Fader (lg)"
<div class="fader" data-size="lg" data-color="primary" data-readout="hover">
  <label class="fader-label" for="fd-lg">Large</label>
  <input class="fader-input" type="range" id="fd-lg" min="0" max="10" step="1" value="5" />
  <output class="fader-value" for="fd-lg">5</output>
</div>
```
