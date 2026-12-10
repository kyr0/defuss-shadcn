---
name: Synth Panel
type: ORG
section: multimedia
why: Pure CSS - the surface, the titled sections and the printed lettering an instrument's controls sit on, and the look it hands down: one data-variant on the panel styles every Knob, Fader, Haptic Button, LED, LCD, Keyboard, Lever and Ribbon inside.
when: Laying out an instrument or a device front panel - a synthesizer, a drum machine, an effect - in one of the synth looks or the theme's. A plain group of form controls is a Card or a Fieldset.
where: dist/components/synth-panel/synth-panel.css
supportedStates: default
---

# Pattern: Synth Panel

## Native basis

A `<section class="synth-panel">` (named by `aria-label` or a heading) with sections, rows and groups of controls -
plain elements laid out by CSS. `data-variant` on the panel picks a look and passes it to every control inside: each
component's stylesheet styles it in the look of the nearest element that names one, unless the control names its own.

## Native Web APIs
- [`<section>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/section) - a named region per panel and per section
- [Flexbox](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout) - rows that wrap on a narrow screen
- [`clip-path`](https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path) - the JL-8000's title tabs
- [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-contrast`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast)

## Structure

```html
<section class="synth-panel" data-variant="jl8000" aria-label="Front panel">
  <div class="synth-panel-brand"><span>defuss</span><span>JL-8000</span></div>
  <section class="synth-panel-section" aria-labelledby="sp-filter">
    <h3 class="synth-panel-title" id="sp-filter">Filter</h3>
    <div class="synth-panel-row">
      <!-- knobs, faders, haptic buttons, LEDs -->
    </div>
  </section>
  <div class="synth-panel-group">
    <span class="synth-panel-group-title">Ribbon controller</span>
    <div class="synth-panel-row"><!-- controls --></div>
  </div>
</section>
```

The keyboard with the performance controls on its left:

```html
<div class="synth-panel-keybed">
  <div class="synth-panel-group">
    <span class="synth-panel-group-title">Performance</span>
    <div class="synth-panel-row">
      <div class="lever" data-orientation="vertical" role="group" aria-label="Bender"><!-- lever-x, lever-y --></div>
      <div class="ribbon" data-orientation="vertical" data-size="sm"><!-- ribbon-input --></div>
    </div>
  </div>
  <div class="keyboard" data-low="36" data-keys="37" role="group" aria-label="Keyboard"></div>
</div>
```

| Part | Does |
|---|---|
| `.synth-panel` | The panel: its surface, lettering and look - `data-variant` |
| `.synth-panel-section` | A titled box of controls (LFO, Filter, Envelope) |
| `.synth-panel-title` | A section's title |
| `.synth-panel-row` | Controls side by side, on their tops, wrapping |
| `.synth-panel-group` + `.synth-panel-group-title` | Controls under a title set between two rules |
| `.synth-panel-keybed` | The keyboard with controls on its left - a group of an upright Lever and Ribbon (`data-orientation="vertical"`): a row across the panel, the keys as long as the row is high |
| `.synth-panel-legend` | A printed legend; `data-variant="inverted"` swaps the panel's colours (a shifted function) |
| `.synth-panel-brand` | The maker's and the model's name - the last child large |

## Variants

| Attribute | Does |
|---|---|
| default | The theme: a card with muted sections |
| `data-variant="jl8000"` | JL-8000: a dark blue panel in a lighter case, white lettering, orange section titles on dark tabs |
| `data-variant="vaccine-b"` | Vaccine B: a near-black panel between wooden cheeks, red sections with a title tab, rounded white lettering |
| `data-variant="ls101"` | LS-101: brushed grey aluminium, sections parted by grooves, titles centred over a groove |

What each look does to the controls - the knobs, faders, keys, lamps, display, keyboard, lever and ribbon - is written
in their own skills: [Knob](../knob/component-skill.md), [Fader](../fader/component-skill.md),
[Haptic Button](../haptic-button/component-skill.md), [LED](../led/component-skill.md),
[LCD](../lcd/component-skill.md), [Keyboard](../keyboard/component-skill.md), [Lever](../lever/component-skill.md),
[Ribbon](../ribbon/component-skill.md).

## Sizes

None: the panel is as large as its controls. `--synth-panel-gap` sets the room between its parts,
`--synth-panel-label-size` and `--synth-panel-label-weight` its lettering - one size for the labels of every
control inside (knobs, faders, keys, lamp lists), as a panel prints them.

## ARIA

| Element | Role / attribute | Notes |
|---|---|---|
| `section.synth-panel` | `region` (with a name) | `aria-label` names the instrument |
| `section.synth-panel-section` | `region` | `aria-labelledby` its title |
| `.synth-panel-legend`, `.synth-panel-brand` | none | Printed text; a control's name belongs on the control |

## Notes

- The sections and groups of a row share its width out between them, so no row ends in an empty stretch, and the
  controls sit centred in the room under a section's title. A Keyboard inside lies in its own bed across the whole
  panel, as the last row - alone, or in a `.synth-panel-keybed` with the performance controls on its left (below
  them on a narrow panel). The Vaccine B and LS-101 panels stand their lever and ribbon up there.
- The looks are the components' own: a control works in a look without a panel (its own `data-variant`), and a panel
  without a look gives the theme's surface to the theme's controls.
- The look comes from the nearest element that names one only when looks are not nested in each other; a control
  that must keep a look names it itself.
- The JL-8000, Vaccine B and LS-101 looks are defuss designs after the three defuss synthesizers' panels.
