// The example card's custom element: one entity's name and state.
//
// It is the smallest card that does everything an Instrument card does, and the place
// to start a new one from. It builds its HTML as text (render.ts) and makes the nodes
// in its shadow root match that text (morph.ts), so a part that did not change stays
// the node it was. It draws again only when an entity it read has changed (watch.ts).
// It loads nothing from the network.

import { morphInto } from "../shared/morph";
import { readThemeColors, SchemeWatch } from "../shared/scheme";
import { touched, watching } from "../shared/watch";
import { type ExampleConfig, parseConfig, type RawConfig, TAG } from "./config";
import { configForm } from "./editor";
import { type HaState, renderCard } from "./render";
import { STYLES } from "./styles";

export { TAG };

/** Set by the bundler to the release's version; absent when the source runs unbundled. */
declare const __CARD_VERSION__: string | undefined;

/**
 * The attributes that say which part a node is: its class, and the entity a tap on it
 * opens. A node is kept across a redraw only for the same part, so a press that began
 * on one part never ends on another.
 */
const PARTS = ["class", "data-entity"];

type States = Record<string, HaState | undefined>;

/** The part of Home Assistant's `hass` object this card reads. */
interface Hass {
  states: States;
  themes?: { darkMode?: boolean; theme?: string };
}

class InstrumentExampleCard extends HTMLElement {
  #config?: ExampleConfig;
  #hass?: Hass;
  #mount?: HTMLDivElement;
  /** A hidden element the theme's colors are read from. */
  #probe?: HTMLSpanElement;
  /** The states the last drawing was made from, and the entities it read. */
  #drawn?: { states: States; read: Set<string> };
  /** Keeps dark or light current from the theme's own colors (scheme.ts). */
  readonly #watch = new SchemeWatch(
    () => (this.#probe && this.isConnected ? readThemeColors(this.#probe) : null),
    (fn) => requestAnimationFrame(fn),
    () => this.#paintTheme(),
  );

  setConfig(raw: RawConfig) {
    this.#config = parseConfig(raw);
    this.#drawn = undefined;
    this.#render();
  }

  set hass(hass: Hass) {
    this.#hass = hass;
    this.#render();
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = STYLES;
      // Home Assistant's own card frame. On a page without it, the stylesheet draws one.
      const frame = document.createElement("ha-card");
      this.#mount = document.createElement("div");
      this.#mount.className = "ec-mount";
      this.#mount.addEventListener("click", (event) => this.#open(event));
      this.#mount.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        // Space would scroll the page; the key is a press on the card instead.
        if (this.#open(event)) event.preventDefault();
      });
      frame.append(this.#mount);
      this.#probe = document.createElement("span");
      this.#probe.hidden = true;
      shadow.append(style, frame, this.#probe);
    }
    this.#drawn = undefined;
    // A card can come back under another view's theme: read the colors again.
    this.#watch.reset();
    this.#render();
  }

  /** The card's height for a masonry view, in rows of about 50 pixels. */
  getCardSize() {
    return 2;
  }

  /** The card's place in a sections view: half a section, two rows high. */
  getGridOptions() {
    return { columns: 6, rows: 2, min_columns: 3, min_rows: 2 };
  }

  static getStubConfig(hass: Hass): RawConfig {
    const id = Object.keys(hass.states).find((k) => k.startsWith("sensor."));
    return { entity: id ?? "sensor.example" };
  }

  /** The card's visual editor: a form Home Assistant draws (editor.ts). */
  static getConfigForm() {
    return configForm();
  }

  /**
   * A tap or a key press on a part that names an entity: ask Home Assistant to open
   * that entity's dialog. True when the event landed on such a part.
   */
  #open(event: Event): boolean {
    // What was pressed is an element inside the card: a word or the part itself.
    const pressed = event.target as Element | null;
    const entityId = pressed?.closest<HTMLElement>("[data-entity]")?.dataset.entity;
    if (!entityId) return false;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }),
    );
    return true;
  }

  /** Dark or light, set on the host for the CSS. */
  #paintTheme() {
    if (!this.isConnected) return;
    const mode = this.#watch.current(this.#hass?.themes);
    if (this.dataset.mode !== mode) this.dataset.mode = mode;
  }

  #render() {
    const config = this.#config;
    const hass = this.#hass;
    const mount = this.#mount;
    if (!this.isConnected || !config || !hass || !mount) return;
    this.#paintTheme();
    // Every state change in the house sets `hass`; most touch nothing this card read.
    const drawn = this.#drawn;
    if (drawn && !touched(drawn.read, drawn.states, hass.states)) return;
    const seen = watching(hass.states);
    // renderCard escapes every string that came from the config or from Home Assistant.
    morphInto(mount, renderCard(config, seen.states), PARTS);
    this.#drawn = { states: hass.states, read: seen.read };
  }
}

if (!customElements.get(TAG)) {
  customElements.define(TAG, InstrumentExampleCard);
  const w = window as Window & { customCards?: Record<string, unknown>[] };
  w.customCards ??= [];
  w.customCards.push({
    type: TAG,
    name: "Instrument Example",
    description: "One entity's name and state.",
    preview: true,
    documentationURL: "https://github.com/markmalek/instrument-card-template",
  });
  const version = typeof __CARD_VERSION__ === "string" ? __CARD_VERSION__ : "dev";
  console.info(`${TAG} ${version}`);
}
