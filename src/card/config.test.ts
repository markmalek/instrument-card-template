import assert from "node:assert/strict";
import { test } from "node:test";
import { parseConfig } from "./config";

test("an entity is all a config needs", () => {
  const c = parseConfig({ type: "custom:instrument-example-card", entity: "sensor.level" });
  assert.deepEqual(c, { entity: "sensor.level", tap: "more-info" });
  assert.equal(parseConfig({ entity: "sensor.level", name: "Level" }).name, "Level");
});

test("a config with no entity, or one that is not an id, is refused by name", () => {
  assert.throws(() => parseConfig(undefined), /instrument-example-card needs a config/);
  for (const entity of [undefined, "level", "sensor. level", 4]) {
    assert.throws(() => parseConfig({ entity } as never), /is not an entity id/);
  }
  assert.throws(() => parseConfig({ entity: "sensor.a", name: 4 } as never), /name must be text/);
});

test("tap_action is more-info unless the config says none", () => {
  const tap = (tap_action: unknown) =>
    parseConfig({ entity: "sensor.a", tap_action: tap_action as never }).tap;
  assert.equal(tap(undefined), "more-info");
  assert.equal(tap({ action: "more-info" }), "more-info");
  assert.equal(tap({ action: "none" }), "none");
  // An action the card does not perform is refused, not ignored.
  for (const bad of [{ action: "toggle" }, "none", {}]) {
    assert.throws(() => tap(bad), /tap_action must be \{ action: more-info \| none \}/);
  }
});
