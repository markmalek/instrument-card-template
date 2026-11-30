import assert from "node:assert/strict";
import { test } from "node:test";
import { BUILT_IN, STYLES, THEMED } from "./styles";

const rules = STYLES.split("/* card */")[1];

test("every color is a variable that reads the theme first", () => {
  assert.deepEqual(Object.keys(BUILT_IN.dark).sort(), Object.keys(BUILT_IN.light).sort());
  assert.deepEqual(Object.keys(THEMED).sort(), Object.keys(BUILT_IN.dark).sort());
  assert.match(
    STYLES,
    /--example-strong: var\(--instrument-strong, var\(--primary-text-color, #f1f5f9\)\);/,
  );
  for (const key of Object.keys(BUILT_IN.dark)) {
    assert.ok(rules.includes(`var(--example-${key})`), `--example-${key} is used`);
  }
});

test("the card's own rules use no raw color", () => {
  assert.ok(rules, "the card rules follow a /* card */ marker");
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(rules), false);
});

test("the frame is Home Assistant's ha-card, with a stand-in where there is none", () => {
  const inner = rules.match(/\.ec \{[^}]*\}/)?.[0] ?? "";
  for (const property of ["background", "border", "box-shadow"]) {
    assert.equal(new RegExp(`[ ;]${property}:`).test(inner), false, `.ec sets no ${property}`);
  }
  assert.match(rules, /ha-card \{[^}]*height: 100%;/);
  assert.match(rules, /ha-card:not\(:defined\) \{[^}]*background: var\(--ha-card-background,/);
});

test("sizes, spacing, corners and fonts read Home Assistant's tokens", () => {
  assert.match(rules, /\.ec \{[^}]*padding: var\(--ha-space-4, 16px\) var\(--ha-space-5, 20px\);/);
  assert.match(rules, /\.ec-value \{[^}]*font-size: var\(--ha-font-size-3xl, 28px\);/);
  assert.match(STYLES, /--example-mono: var\(--ha-font-family-code, /);
  assert.equal(/font-size: [\d.]+px/.test(rules), false);
});

test("a part that opens its entity can be reached by key and by finger", () => {
  assert.match(rules, /\[data-entity\]:focus-visible \{[^}]*outline: 2px solid/);
  assert.match(rules, /\.ec \{[^}]*min-height: 44px;/);
  // Nothing on the card depends on a pointer hovering over it.
  assert.equal(rules.includes(":hover"), false);
});
