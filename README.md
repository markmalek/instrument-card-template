<!-- This is the README a new Instrument card starts from. Its links and images point at
     a repository named after the example card, which does not exist: they work once the
     name is replaced. To start a card, read TEMPLATE.md in this repository. -->

# Instrument Example Card

A Home Assistant dashboard card that shows one entity's name and state. It is the
smallest Instrument card: the [template](https://github.com/markmalek/instrument-card-template)
the others start from.

- One entity, with its name, state and unit.
- Follows your theme in light and dark, and sits in the same frame as the built-in cards.
- A visual editor, so you can set it up without YAML.
- One JavaScript file with no dependencies. It makes no network request.

[![Open your Home Assistant instance and open this repository inside the Marketplace or HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=markmalek&repository=instrument-example-card&category=plugin)

## Screenshots

<img width="49%" alt="The card in dark mode" src="https://raw.githubusercontent.com/markmalek/instrument-example-card/main/assets/card-dark.png" /> <img width="49%" alt="The card in light mode" src="https://raw.githubusercontent.com/markmalek/instrument-example-card/main/assets/card-light.png" />

These are the card under Home Assistant's default theme, on a made-up home. Try it in
your browser: [live demo](https://markmalek.github.io/instrument-example-card/).

## What it needs

- **Home Assistant 2026.5 or later.** It is tested on 2026.5 and 2026.11; the
  Marketplace and HACS do not offer it to an older version.
- **Entities:** any entity.
- **No integration** and no other card.

## Install

### With the Marketplace or HACS

1. Click the button above, or add the repository by hand:
   - **Home Assistant 2026.11 and later (Marketplace):** Marketplace → **Add from
     link**, and paste `https://github.com/markmalek/instrument-example-card`.
   - **HACS:** ⋮ menu → **Custom repositories**, add the same link with the type
     **Dashboard**.
2. Open **Instrument Example Card** and install it. The dashboard resource is added for
   you.
3. Reload the browser tab.

### By hand

1. Download `instrument-example-card.js` from the
   [latest release](https://github.com/markmalek/instrument-example-card/releases/latest).
2. Copy it to the `www` folder next to your `configuration.yaml`.
3. Add a dashboard resource (Settings → Dashboards → ⋮ → Resources) with the URL
   `/local/instrument-example-card.js` and the type **JavaScript module**.

## Add it to a dashboard

Edit a dashboard, choose **Add card** and search for **Instrument Example**. The form
covers every option; **Show code editor** takes the same options as YAML.

```yaml
type: custom:instrument-example-card
entity: sensor.water_tank_level
name: Water tank
```

## Options

| Option | Default | What it does |
|---|---|---|
| `entity` | | The entity to show. Required |
| `name` | the entity's name | The card's label |
| `tap_action` | `{ action: more-info }` | What a tap on the card does: `more-info` opens the entity's dialog, `none` does nothing |

An entity that is missing, unavailable or unknown shows "Unavailable", in gray.

## Taps and the keyboard

A tap on the card opens the entity's more-info dialog. The card is a button: Tab reaches
it, and Enter or Space opens it. `tap_action: { action: none }` turns this off.

## Size

- **Sections view:** half a section wide and two rows high, and no narrower than a
  quarter of a section.
- **Masonry view:** about 100 pixels high.

## Colors and themes

The card's frame is Home Assistant's own, so its background, border, corners and shadow
come from your theme as they do for the built-in cards. Spacing, text sizes, corners
and fonts read Home Assistant's design tokens.

Each color the card draws with reads, in order:

1. an `--instrument-*` variable, if your theme sets it (the
   [Instrument](https://github.com/markmalek/ha-instrument-theme) theme sets them all);
2. a standard Home Assistant theme variable;
3. a built-in value for dark or light.

| The card's color | `--instrument-*` | Home Assistant variable |
|---|---|---|
| The state | `strong` | `--primary-text-color` |
| The name and the unit | `muted` | `--secondary-text-color` |
| The keyboard focus ring | `ac` | `--ha-color-focus`, then `--primary-color` |
| The frame on a page without Home Assistant | `card`, `line` | `--card-background-color`, `--divider-color` |

To point the card at a color of your own, set the `--instrument-*` name in your theme
(without the leading dashes, as themes write variables):

```yaml
My theme:
  instrument-strong: "#b91c1c"
```

Dark or light is judged from the theme's own colors: text lighter than the card means
dark.

## Help

- Something looks wrong, or an idea:
  [open an issue](https://github.com/markmalek/instrument-example-card/issues/new/choose).
- A question, or a dashboard to show:
  [Discussions](https://github.com/markmalek/instrument-example-card/discussions).
- After an update the card looks unchanged: reload the browser tab, or clear the
  companion app's frontend cache (Settings → Companion app → Debugging).

<!-- ha-marketplace:exclude-start -->

## Contributing

See [CONTRIBUTING.md](https://github.com/markmalek/instrument-example-card/blob/main/CONTRIBUTING.md)
for how to build the card, run it against a local Home Assistant and send a change, and
[CHANGELOG.md](https://github.com/markmalek/instrument-example-card/blob/main/CHANGELOG.md)
for what each release changed.

<!-- ha-marketplace:exclude-end -->

## License

[MIT](https://github.com/markmalek/instrument-example-card/blob/main/LICENSE)
