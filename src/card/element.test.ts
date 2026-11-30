// The card on a page: what it draws, what a tap does, and that an update which touched
// nothing it read changes nothing.

import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";

// The element reads these as globals, as it does in a browser.
const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  HTMLElement: dom.window.HTMLElement,
  customElements: dom.window.customElements,
  // The page's own event class: Node has one too, which a page's node will not carry.
  CustomEvent: dom.window.CustomEvent,
  getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
  requestAnimationFrame: (fn: () => void) => setTimeout(fn, 0),
});

interface State {
  state: string;
  attributes?: Record<string, unknown>;
}
type States = Record<string, State>;
type Card = HTMLElement & {
  setConfig(raw: unknown): void;
  hass: { states: States };
  getCardSize(): number;
  getGridOptions(): Record<string, unknown>;
};

const level = (value: string): State => ({
  state: value,
  attributes: { unit_of_measurement: "%", friendly_name: "Tank level" },
});
const STATES: States = { "sensor.level": level("71"), "sensor.other": { state: "400" } };
const settle = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

async function mounted(raw: Record<string, unknown>): Promise<Card> {
  await import("./element");
  const card = document.createElement("instrument-example-card") as Card;
  card.setConfig(raw);
  card.hass = { states: STATES };
  document.body.append(card);
  return card;
}

test("the card is drawn inside Home Assistant's own frame", async () => {
  const card = await mounted({ entity: "sensor.level" });
  const frame = card.shadowRoot?.querySelector("ha-card");
  assert.ok(frame?.querySelector(".ec-mount > .ec"), "the card is inside an ha-card");
  assert.match(frame?.textContent ?? "", /Tank level71%/);
  card.remove();
});

test("a state that changes is changed where it is, and another entity's change is nothing", async () => {
  const card = await mounted({ entity: "sensor.level" });
  const mount = card.shadowRoot?.querySelector(".ec-mount");
  assert.ok(mount);
  const nodes = [...mount.querySelectorAll("*")];
  const seen: MutationRecord[] = [];
  const observer = new dom.window.MutationObserver((records) => seen.push(...records));
  observer.observe(mount, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true,
  });

  const changed: States = { ...STATES, "sensor.level": level("72") };
  card.hass = { states: changed };
  await settle();
  seen.push(...observer.takeRecords());
  assert.match(mount.textContent ?? "", /72/);
  assert.ok(
    [...mount.querySelectorAll("*")].every((node, i) => node === nodes[i]),
    "every node is the one it was",
  );

  // Home Assistant keeps an entity that did not change as the same object.
  seen.length = 0;
  card.hass = { states: { ...changed, "sensor.other": { state: "401" } } };
  await settle();
  seen.push(...observer.takeRecords());
  observer.disconnect();
  assert.equal(seen.length, 0);
  card.remove();
});

test("a tap, Enter or Space asks for the entity's dialog, and tap_action: none turns it off", async () => {
  const opened = (card: Card, act: () => void) => {
    const ids: string[] = [];
    const listen = (event: Event) => ids.push((event as CustomEvent).detail.entityId);
    // On the page, not the card: the request has to leave the card's shadow root.
    document.body.addEventListener("hass-more-info", listen);
    act();
    document.body.removeEventListener("hass-more-info", listen);
    card.remove();
    return ids;
  };
  const card = await mounted({ entity: "sensor.level" });
  const value = card.shadowRoot?.querySelector<HTMLElement>(".ec-value");
  const press = (key: string) => {
    const event = new dom.window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    value?.dispatchEvent(event);
    return event.defaultPrevented;
  };
  let prevented: boolean[] = [];
  const ids = opened(card, () => {
    value?.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    prevented = [press("Enter"), press(" "), press("a")];
  });
  assert.deepEqual(ids, ["sensor.level", "sensor.level", "sensor.level"]);
  // Space must not also scroll the page.
  assert.deepEqual(prevented, [true, true, false]);

  const quiet = await mounted({ entity: "sensor.level", tap_action: { action: "none" } });
  const none = opened(quiet, () => {
    quiet.shadowRoot
      ?.querySelector(".ec")
      ?.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  });
  assert.deepEqual(none, []);
});

interface CardClass {
  getStubConfig(hass: { states: States }): Record<string, unknown>;
  getConfigForm(): { schema: unknown[] };
}

test("the views and the card picker get what they ask for", async () => {
  const card = await mounted({ entity: "sensor.level" });
  assert.equal(card.getCardSize(), 2);
  // Every width is a multiple of three columns.
  assert.deepEqual(card.getGridOptions(), { columns: 6, rows: 2, min_columns: 3, min_rows: 2 });
  card.remove();

  const cards = (dom.window as unknown as { customCards: Record<string, unknown>[] }).customCards;
  const entry = cards.find((item) => item.type === "instrument-example-card");
  assert.equal(entry?.name, "Instrument Example");
  assert.match(String(entry?.documentationURL), /^https:\/\/github\.com\//);

  const cardClass = customElements.get("instrument-example-card") as unknown as CardClass;
  assert.deepEqual(cardClass.getStubConfig({ states: STATES }), { entity: "sensor.level" });
  assert.deepEqual(cardClass.getStubConfig({ states: {} }), { entity: "sensor.example" });
  assert.ok(cardClass.getConfigForm().schema.length > 0);
});
