// The card's colors and CSS, as text for its shadow root.
//
// Every color the card draws with is an --example-* variable. Each one reads, in order:
//
//   1. an --instrument-* variable: the Instrument theme sets them, and any theme (or
//      card-mod) may set one to point the card at a color of its own;
//   2. a standard Home Assistant theme variable;
//   3. else the built-in value below for the card's mode.
//
// Home Assistant decides dark or light, so the card switches its built-in values with
// a `data-mode` attribute on its host.
//
// Sizes, spacing, corners and fonts read Home Assistant's design tokens (--ha-space-*,
// --ha-font-size-*, --ha-border-radius-*, --ha-font-family-*), each with the token's
// own default behind it for a version of Home Assistant that does not have it.

type Palette = Record<string, string>;

/** The built-in colors, used when no theme supplies one. */
export const BUILT_IN: { dark: Palette; light: Palette } = {
  dark: { card: "#10151f", line: "#1c2431", strong: "#f1f5f9", muted: "#8b96a8", ac: "#4c8dff" },
  light: { card: "#ffffff", line: "#d5dbe6", strong: "#0b1220", muted: "#55617a", ac: "#4c8dff" },
};

/** The theme variables each color reads before its built-in value. */
export const THEMED: Record<string, { instrument: string; ha: string }> = {
  card: { instrument: "card", ha: "--card-background-color" },
  line: { instrument: "line", ha: "--divider-color" },
  strong: { instrument: "strong", ha: "--primary-text-color" },
  muted: { instrument: "muted", ha: "--secondary-text-color" },
  ac: { instrument: "ac", ha: "--primary-color" },
};

const builtIn = (palette: Palette) =>
  Object.entries(palette)
    .map(([key, value]) => `  --example-${key}: ${value};`)
    .join("\n");

const themed = (palette: Palette) =>
  Object.entries(palette)
    .map(([key, value]) => {
      const { instrument, ha } = THEMED[key];
      return `  --example-${key}: var(--instrument-${instrument}, var(${ha}, ${value}));`;
    })
    .join("\n");

/** Home Assistant's spacing token for `steps` of 4 pixels. */
const space = (steps: number) => `var(--ha-space-${steps}, ${steps * 4}px)`;

const FONT_SIZES = { s: 12, "3xl": 28 } as const;
/** Home Assistant's font size token. */
const size = (name: keyof typeof FONT_SIZES) =>
  `var(--ha-font-size-${name}, ${FONT_SIZES[name]}px)`;

const RADII = { md: "8px", lg: "12px" } as const;
/** Home Assistant's corner token. */
const radius = (name: keyof typeof RADII) => `var(--ha-border-radius-${name}, ${RADII[name]})`;

const TOKENS = `
:host {
${builtIn(BUILT_IN.dark)}
  --example-mono: var(--ha-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace);
  --example-sans: var(--ha-font-family-body, system-ui, -apple-system, "Segoe UI", sans-serif);
}
:host([data-mode="light"]) {
${builtIn(BUILT_IN.light)}
}
:host {
${themed(BUILT_IN.dark)}
}
:host([data-mode="light"]) {
${themed(BUILT_IN.light)}
}
`;

const CARD = `
/* card */
/* Text styles inherit into a shadow root; the card sets its own, so it starts from none.
   height: 100% fills the cell a grid stretches to its row. */
:host { display: block; height: 100%; color-scheme: dark; text-transform: none; letter-spacing: normal; font-style: normal; line-height: normal; text-align: start; }
:host([data-mode="light"]) { color-scheme: light; }
/* The frame is Home Assistant's own ha-card: it draws the background, border, corners
   and shadow from the theme, as it does for the built-in cards. */
ha-card { display: block; box-sizing: border-box; height: 100%; }
/* On a page that is not Home Assistant there is no ha-card element. The frame is then
   drawn here, from the variables ha-card reads and with its defaults. */
ha-card:not(:defined) { background: var(--ha-card-background, var(--example-card)); border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--example-line)); border-radius: var(--ha-card-border-radius, ${radius("lg")}); box-shadow: var(--ha-card-box-shadow, none); }
.ec-mount { height: 100%; }

/* A whole card is far more than the 44 pixels a finger needs. */
.ec { box-sizing: border-box; height: 100%; min-height: 44px; display: flex; flex-direction: column; justify-content: center; gap: ${space(1)}; padding: ${space(4)} ${space(5)}; border-radius: ${radius("md")}; }
.ec-name { font-family: var(--example-sans); font-size: ${size("s")}; letter-spacing: 0.12em; text-transform: uppercase; color: var(--example-muted); overflow-wrap: anywhere; }
.ec-value { font-family: var(--example-mono); font-size: ${size("3xl")}; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--example-strong); overflow-wrap: anywhere; }
.ec-unit { margin-inline-start: ${space(1)}; font-size: ${size("s")}; color: var(--example-muted); }
/* An entity with nothing to show is gray. */
[data-off] .ec-value { color: var(--example-muted); }

/* A part that opens its entity. The outline shows for the keyboard only. */
[data-entity] { cursor: pointer; -webkit-tap-highlight-color: transparent; }
[data-entity]:focus-visible { outline: 2px solid var(--ha-color-focus, var(--example-ac)); outline-offset: -2px; }
[data-entity]:active { opacity: 0.7; }
`;

/** Everything the card's shadow root needs: the color variables, then the card's rules. */
export const STYLES = `${TOKENS}${CARD}`;
