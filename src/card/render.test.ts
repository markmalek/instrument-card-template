import assert from "node:assert/strict";
import { test } from "node:test";
import { parseConfig, type RawConfig } from "./config";
import { type HaState, renderCard } from "./render";

const STATES: Record<string, HaState> = {
  "sensor.level": {
    state: "71",
    attributes: { friendly_name: "Tank level", unit_of_measurement: "%" },
  },
  "sensor.bare": { state: "on" },
  "sensor.gone": { state: "unavailable", attributes: { unit_of_measurement: "%" } },
};
const render = (raw: RawConfig) => renderCard(parseConfig(raw), STATES);

test("the card shows the entity's name, state and unit", () => {
  const html = render({ entity: "sensor.level" });
  assert.match(html, /<span class="ec-name">Tank level<\/span>/);
  assert.match(html, /<span class="ec-value">71<span class="ec-unit">%<\/span><\/span>/);
  // A name from the config wins, and an entity with no name shows its id.
  assert.match(render({ entity: "sensor.level", name: "Tank" }), /class="ec-name">Tank</);
  assert.match(render({ entity: "sensor.bare" }), /class="ec-name">sensor\.bare</);
  assert.equal(render({ entity: "sensor.bare" }).includes("ec-unit"), false);
});

test("an entity with nothing to show says so and is marked", () => {
  for (const entity of ["sensor.gone", "sensor.missing"]) {
    const html = render({ entity });
    assert.match(html, /data-off="true"/);
    assert.match(html, /class="ec-value">Unavailable<\/span>/);
  }
});

test("with taps on the card is a button that names its entity, and with taps off it is not", () => {
  assert.match(
    render({ entity: "sensor.level" }),
    /<div class="ec" data-entity="sensor\.level" role="button" tabindex="0" aria-label="Tank level 71 %">/,
  );
  const off = render({ entity: "sensor.level", tap_action: { action: "none" } });
  assert.equal(off.includes("data-entity"), false);
  assert.equal(off.includes('role="button"'), false);
});

test("text from a config or from Home Assistant is escaped", () => {
  const html = renderCard(parseConfig({ entity: 'sensor.a"><b>', name: "<i>x</i>" }), {
    'sensor.a"><b>': { state: "<script>", attributes: { unit_of_measurement: "&" } },
  });
  assert.equal(/<(b|i|script)>/.test(html), false);
  assert.match(html, /data-entity="sensor\.a&quot;&gt;&lt;b&gt;"/);
  assert.match(html, /&lt;script&gt;<span class="ec-unit">&amp;</);
});
