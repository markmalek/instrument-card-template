// The YAML a dashboard gives the card: its shape, its defaults and its checks.
// parseConfig throws a sentence naming the option at fault; Home Assistant shows it
// on the card.

/** The card's name: its custom element tag and the start of its error messages. */
export const TAG = "instrument-example-card";

/** What a tap on the card does. */
export type TapAction = "more-info" | "none";

/** The YAML as written. */
export interface RawConfig {
  type?: string;
  entity?: string;
  name?: string;
  /** `{ action: more-info }` or `{ action: none }`, as Home Assistant's own cards write it. */
  tap_action?: { action?: string };
}

/** The YAML checked and filled in. */
export interface ExampleConfig {
  entity: string;
  name?: string;
  tap: TapAction;
}

const TAP_ACTIONS: TapAction[] = ["more-info", "none"];

const fail = (message: string): never => {
  throw new Error(`${TAG}: ${message}`);
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** A tap opens the entity's more-info dialog unless the config turns that off. */
function tapOf(value: unknown): TapAction {
  if (value === undefined || value === null) return "more-info";
  const action = isObject(value) ? value.action : undefined;
  return TAP_ACTIONS.includes(action as TapAction)
    ? (action as TapAction)
    : fail(`tap_action must be { action: ${TAP_ACTIONS.join(" | ")} }`);
}

/** Check and fill in a dashboard config. Throws with a message Home Assistant shows. */
export function parseConfig(raw: RawConfig | undefined): ExampleConfig {
  if (!raw || typeof raw !== "object") throw new Error(`${TAG} needs a config`);
  const entity = raw.entity;
  if (typeof entity !== "string" || !/^[^.\s]+\.[^\s]+$/.test(entity)) {
    return fail(`"${JSON.stringify(entity)}" is not an entity id`);
  }
  if (raw.name !== undefined && raw.name !== null && typeof raw.name !== "string") {
    fail("name must be text");
  }
  const config: ExampleConfig = { entity, tap: tapOf(raw.tap_action) };
  if (raw.name) config.name = raw.name;
  return config;
}
