// The card's HTML, as text: the element writes it into its shadow root. Shapes carry
// classes, and styles.ts colors them.
//
// Every string that came from the YAML or from Home Assistant goes through esc().

import type { ExampleConfig } from "./config";

/** The part of a Home Assistant state the card reads. */
export interface HaState {
  state: string;
  attributes?: Record<string, unknown>;
}

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Text made safe to put into HTML, in an element or in an attribute. */
export const esc = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]);

const text = (value: unknown): string | undefined =>
  typeof value === "string" && value !== "" ? value : undefined;

/** States that mean the entity has nothing to show. */
const NOTHING = new Set(["unavailable", "unknown", ""]);

/** The card's whole HTML for one entity. */
export function renderCard(
  config: ExampleConfig,
  states: Record<string, HaState | undefined>,
): string {
  const state = states[config.entity];
  const name = config.name ?? text(state?.attributes?.friendly_name) ?? config.entity;
  const off = !state || NOTHING.has(state.state);
  const unit = text(state?.attributes?.unit_of_measurement);
  const value = off ? "Unavailable" : state.state;
  // A part that opens its entity is a button for the keyboard and for a screen reader.
  const tap =
    config.tap === "more-info"
      ? ` data-entity="${esc(config.entity)}" role="button" tabindex="0" aria-label="${esc(`${name} ${value}${!off && unit ? ` ${unit}` : ""}`)}"`
      : "";
  return (
    `<div class="ec"${tap}${off ? ' data-off="true"' : ""}>` +
    `<span class="ec-name">${esc(name)}</span>` +
    `<span class="ec-value">${esc(value)}${!off && unit ? `<span class="ec-unit">${esc(unit)}</span>` : ""}</span>` +
    "</div>"
  );
}
