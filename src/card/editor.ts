// The card's visual editor: a form Home Assistant draws from this description, with
// the same controls its own cards use. The card ships no editor element of its own.
//
// Home Assistant keeps every key of the config the form does not show, so an option
// left out of the form survives an edit made in it. A config the form cannot show at
// all turns the form off, and Home Assistant opens its YAML editor instead
// (assertConfig).

import type { RawConfig } from "./config";

/** A field or a group of fields, as Home Assistant's form reads it. */
export type FormSchema = Record<string, unknown>;

export interface ConfigForm {
  schema: FormSchema[];
  /** The label for a field; undefined leaves Home Assistant's own. */
  computeLabel: (schema: { name: string }) => string | undefined;
  /** A longer text under a field. */
  computeHelper: (schema: { name: string }) => string | undefined;
  /** Throws for a config the form cannot show. */
  assertConfig: (config: RawConfig) => void;
}

export const SCHEMA: FormSchema[] = [
  { name: "entity", required: true, selector: { entity: {} } },
  { name: "name", selector: { text: {} } },
  {
    name: "tap_action",
    selector: { ui_action: { actions: ["more-info", "none"], default_action: "more-info" } },
  },
];

const LABELS: Record<string, string> = {
  entity: "Entity",
  name: "Name",
  tap_action: "Tap behavior",
};

const HELPERS: Record<string, string> = {
  name: "Shown in place of the entity's own name.",
};

/** Every config this card accepts is one the form can show. */
function assertConfig(_config: RawConfig): void {}

/** What Home Assistant asks the card for when it opens the card's editor. */
export function configForm(): ConfigForm {
  return {
    schema: SCHEMA,
    computeLabel: (schema) => LABELS[schema.name],
    computeHelper: (schema) => HELPERS[schema.name],
    assertConfig,
  };
}
