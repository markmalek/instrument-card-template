import assert from "node:assert/strict";
import { test } from "node:test";
import { parseConfig, type RawConfig } from "./config";
import { configForm, SCHEMA } from "./editor";

test("the form's fields are options the card reads", () => {
  assert.deepEqual(
    SCHEMA.map((field) => field.name),
    ["entity", "name", "tap_action"],
  );
});

test("what the form writes is a config the card accepts", () => {
  // One value per field, as Home Assistant's controls would write them.
  const written: RawConfig = {
    entity: "sensor.level",
    name: "Level",
    tap_action: { action: "none" },
  };
  const { assertConfig } = configForm();
  assert.doesNotThrow(() => assertConfig(written));
  assert.deepEqual(parseConfig(written), { entity: "sensor.level", name: "Level", tap: "none" });
});

test("fields carry labels and a few carry help", () => {
  const { computeLabel, computeHelper } = configForm();
  for (const field of SCHEMA) assert.ok(computeLabel({ name: String(field.name) }));
  assert.match(computeHelper({ name: "name" }) ?? "", /entity's own name/);
  // No help is undefined, so Home Assistant draws none.
  assert.equal(computeHelper({ name: "entity" }), undefined);
});
