// The overview: which lights, in which order and drawn as what (in the sandbox), then its taps, its bar, its unfolded
// card and its editor in a real page. The last ones need Chromium (`npx playwright install chromium`).
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { makeHass } from "./hass.mjs";
import { load } from "./load.mjs";

const lc = load();
const json = (v) => JSON.parse(JSON.stringify(v));
const make = (config = {}, hass = makeHass()) => {
  const card = new lc.cards["light-overview-card"]();
  card.setConfig({ type: "custom:light-overview-card", ...config });
  card.hass = hass;
  return card;
};
const ids = (card) => json(card._items.map((x) => x.id));
const html = (card) => card.shadowRoot.innerHTML;

test("the lights of the home by room, a group left out, those of one room with `area`", () => {
  assert.deepEqual(ids(make()), ["light.dining_center", "light.dining_left", "light.dining_right", "light.floor_lamp", "light.window_garland"]);
  assert.deepEqual(ids(make({ area: "living" })), ["light.floor_lamp", "light.window_garland"]);
  assert.deepEqual(ids(make({ area: "living", exclude: ["light.floor_lamp"] })), ["light.window_garland"]);
  assert.match(html(make({ area: "living" })), />Living room</);
});

test("`entities`: the order written, names and fixtures of their own, the hidden and the unknown ones left out", () => {
  const card = make({ entities: ["light.window_garland", { entity: "light.floor_lamp", name: "Corner <lamp>", kind: "chandelier" }, { entity: "light.dining_left", hidden: true }, "light.nowhere", null, "switch.reading_lamp"] });
  assert.deepEqual(ids(card), ["light.window_garland", "light.floor_lamp", "switch.reading_lamp"]);
  assert.equal(card._items[1].kind, "chandelier");
  assert.match(html(card), />Corner &lt;lamp&gt;</);
  assert.deepEqual(json(card._full(card._items[1])), ["light-card", { entity: "light.floor_lamp", kind: "chandelier", title: "Corner <lamp>", illustration: false, animations: true }]);
  assert.throws(() => make({ entities: "light.floor_lamp" }), /must be a list/);
});

test("sorted by name, by state or by power", () => {
  const entities = ["light.window_garland", "light.dining_right", "light.floor_lamp"];
  assert.deepEqual(ids(make({ entities, sort: "name" })), ["light.dining_right", "light.floor_lamp", "light.window_garland"]);
  assert.deepEqual(ids(make({ entities: ["light.dining_right", "light.floor_lamp"], sort: "state" })), ["light.floor_lamp", "light.dining_right"]);
});

test("the header: illustrated unless told otherwise, how many are on, their average, and a button only when one is on", () => {
  const card = make({ area: "dining" });
  assert.match(html(card), /class="banner/);
  assert.match(html(card), /2 of 3 on/);
  assert.match(html(card), /45 % on average/);
  assert.match(html(card), /class="ovall"/);
  card._all();
  assert.deepEqual(json(card._hass.calls), [["homeassistant", "turn_off", { entity_id: ["light.dining_center", "light.dining_left"] }]]);
  const plain = make({ area: "dining", illustration: false });
  assert.doesNotMatch(html(plain), /class="banner/);
  assert.doesNotMatch(html(make({ entities: ["light.dining_right", "switch.reading_lamp"] })), /class="ovall"/);
});

test("the last tile takes the row when it would leave a gap", () => {
  assert.equal(lc.ovWide(3, 2), 2);
  assert.equal(lc.ovWide(4, 2), -1);
  assert.equal(lc.ovWide(3, 3), -1);
  assert.equal((html(make({ area: "dining" })).match(/ovt[^"]* wide/g) || []).length, 1);
});

test("a single light is its own card: no tile, its name in the header, its switch and its bar", () => {
  for (const illustration of [true, false]) {
    const card = make({ entities: ["light.floor_lamp"], illustration });
    assert.doesNotMatch(html(card), /class="ovt/);
    assert.match(html(card), />Floor lamp</);
    assert.match(html(card), /class="ova /);
    assert.match(html(card), /class="ovb" role="slider"/);
  }
  assert.doesNotMatch(html(make({ entities: ["light.window_garland"] })), /role="slider"/);
  const gone = make({ entities: ["light.floor_lamp"] }, makeHass({ lamp: "unavailable" }));
  assert.doesNotMatch(html(gone), /class="ova /);
});

test("no light: says so", () => {
  assert.match(html(make({}, makeHass({ states: {}, entities: {} }))), /No light found/);
});

// ── In a page ──
let harness;
try {
  harness = await import("../scripts/screenshots/harness.mjs");
} catch {}
const browser = await harness?.launch().catch(() => null);
after(() => browser?.close());

const live = (name, tag, config, run) =>
  test(name, { skip: !browser && "no Chromium" }, async () => {
    const page = await harness.openPage(browser, { theme: "light", width: 430 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const { callService, calls, ...hass } = makeHass();
    await harness.mountCard(page, { tag, hass, config: { type: `custom:${tag}`, area: "dining", ...config } });
    await page.evaluate((t) => {
      const el = document.querySelector("#root").querySelector(t);
      Object.assign(window, { el, calls: [], sent: [] });
      window.push = () => {
        el.hass = { ...el._hass, callService: async (...a) => void window.calls.push(a) };
      };
      window.push();
      el.addEventListener("config-changed", (ev) => window.sent.push(ev.detail.config));
    }, tag);
    try {
      await run(page, () => page.evaluate(() => window.calls.splice(0)), () => page.evaluate(() => window.sent.at(-1)));
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

live("the fixture switches the light, the bar dims it once released, and neither unfolds it", "light-overview-card", {}, async (page, calls) => {
  await page.locator(".ova").first().click();
  assert.deepEqual(await calls(), [["light", "turn_off", { entity_id: "light.dining_center" }]]);
  const bar = await page.locator(".ovb").first().boundingBox();
  await page.mouse.move(bar.x + bar.width * 0.9, bar.y + 4);
  await page.mouse.down();
  await page.mouse.move(bar.x + bar.width * 0.3, bar.y + 4, { steps: 5 });
  assert.deepEqual(await calls(), []);
  await page.mouse.up();
  assert.deepEqual(await calls(), [["light", "turn_on", { entity_id: "light.dining_center", brightness_pct: 30 }]]);
  assert.equal(await page.locator(".ovp").count(), 0);
});

live("a tap unfolds the full card, kept through the updates; the cross, a second tap or a click elsewhere folds it back", "light-overview-card", {}, async (page) => {
  const hit = page.locator(".hit").nth(1);
  await hit.click();
  await page.evaluate(() => (window.card = window.el.shadowRoot.querySelector(".ovp light-card")));
  await page.evaluate(() => window.push());
  assert.equal(await page.evaluate(() => window.card === window.el.shadowRoot.querySelector(".ovp light-card") && window.card._config.entity), "light.dining_left");
  assert.equal(await page.evaluate(() => window.el.shadowRoot.querySelector(".ovp").parentNode.className), "grid");
  await page.locator(".ovclose").click();
  assert.equal(await page.locator(".ovp").count(), 0);
  await hit.click();
  await hit.click();
  assert.equal(await page.locator(".ovp").count(), 0);
  // From the keyboard, and from a screen reader (a click without any press).
  await hit.press("Enter");
  assert.equal(await page.locator(".ovp").count(), 1);
  await page.mouse.click(900, 1500);
  assert.equal(await page.locator(".ovp").count(), 0);
  await hit.evaluate((el) => el.click());
  assert.equal(await page.locator(".ovp").count(), 1);
});

live("the editor: moved with the keyboard and the mouse, drawn otherwise, hidden, then automatic again", "light-overview-card-editor", {}, async (page, _calls, sent) => {
  const grip = page.locator(".grip").first();
  await grip.press("ArrowDown");
  assert.deepEqual((await sent()).entities, ["light.dining_left", "light.dining_center", "light.dining_right"]);
  const from = await grip.boundingBox();
  const last = await page.locator(".row").nth(2).boundingBox();
  await page.mouse.move(from.x + 10, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, last.y + last.height, { steps: 10 });
  await page.mouse.up();
  assert.deepEqual((await sent()).entities, ["light.dining_center", "light.dining_right", "light.dining_left"]);
  await page.locator('[data-act="pick"]').first().click();
  await page.locator('[data-value="chandelier"]').click();
  await page.locator('[data-act="eye"]').nth(1).click();
  assert.deepEqual((await sent()).entities, [{ entity: "light.dining_center", kind: "chandelier" }, { entity: "light.dining_right", hidden: true }, "light.dining_left"]);
  await page.locator('[data-act="pick"]').first().click();
  await page.locator(".auto").click();
  assert.equal((await sent()).entities[0], "light.dining_center");
  await page.locator(".reset").click();
  assert.deepEqual(await sent(), { type: "custom:light-overview-card-editor", area: "dining" });
});

live("a tile near the end of the page unfolds under its row: the page never goes up, nor when it is folded back", "light-overview-card", { area: undefined }, async (page) => {
  await page.setViewportSize({ width: 1000, height: 420 });
  await page.evaluate(() => {
    // As in Safari, nothing keeps in place what is on screen.
    document.documentElement.style.overflowAnchor = "none";
    for (const where of ["afterbegin", "beforeend"]) document.body.insertAdjacentHTML(where, '<div style="height: 900px"></div>');
  });
  const id = await page.locator(".ovt").last().getAttribute("data-id");
  const tile = page.locator(`.ovt[data-id="${id}"]`);
  const at = () => page.evaluate((id) => {
    const root = window.el.shadowRoot;
    const of = (n) => n?.getBoundingClientRect();
    return { y: Math.round(window.scrollY), tile: of(root.querySelector(`.ovt[data-id="${id}"]`)).bottom, panel: of(root.querySelector(".ovp"))?.top };
  }, id);
  await page.evaluate((id) => {
    const box = window.el.shadowRoot.querySelector(`.ovt[data-id="${id}"]`).getBoundingClientRect();
    window.scrollTo(0, window.scrollY + box.bottom - 300);
  }, id);
  const before = await at();
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(700);
  const open = await at();
  assert.ok(open.y >= before.y, `${before.y} -> ${open.y}`);
  assert.ok(open.panel >= open.tile && open.panel - open.tile < 40, JSON.stringify(open));
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(100);
  const folded = await at();
  assert.equal(folded.panel, undefined);
  assert.equal(folded.y, open.y);
  assert.ok(Math.abs(folded.tile - open.tile) < 1);
});

live("the button of a tile is round and its icon in its middle, on a phone too", "light-overview-card", {}, async (page) => {
  const seen = await page.evaluate(async () => {
    const out = [];
    for (const width of [800, 440, 360]) {
      document.querySelector("#root").style.width = document.body.style.width = `${width}px`;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const b of window.el.shadowRoot.querySelectorAll(".ova.pw")) {
        const [box, icon] = [b, b.querySelector("svg, ha-icon")].map((n) => n.getBoundingClientRect());
        out.push([box.width, box.height, Math.abs(icon.x + icon.width / 2 - box.x - box.width / 2) < 1, Math.abs(icon.y + icon.height / 2 - box.y - box.height / 2) < 1].join());
      }
    }
    return out;
  });
  assert.ok(seen.length >= 3);
  assert.deepEqual([...new Set(seen)], ["40,40,true,true"]);
});

live("the drawings of a device, for a page that lets them be chosen: those of the editor, whatever is set", "light-overview-card", {}, async (page) => {
  const r = await page.evaluate((entity) => {
    const el = document.querySelector("#root").firstElementChild;
    const read = (more) => el.constructor.pictures({ hass: el._hass, entry: { entity, name: "Here", ...more }, language: "en" });
    const { options, auto, list } = read();
    return { options, auto, list, same: read({ kind: list.at(-1).value }).auto };
  }, "light.floor_lamp");
  assert.deepEqual(r.options, ["kind"]);
  assert.ok(r.auto);
  assert.equal(r.same, r.auto, "the one it has by itself, whatever is set");
  assert.ok(r.list.length > 5 && r.list.every((x) => r.options.includes(x.option) && x.value && x.label && /<(svg|img)/.test(x.art)));
});
