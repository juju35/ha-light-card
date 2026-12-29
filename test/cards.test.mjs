import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const lc = load();
const { cards } = lc;
const json = (v) => JSON.parse(JSON.stringify(v));

// A card whose shadow root answers every selector with nodes recording their listeners.
const make = (tag, config, hass = makeHass()) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  card.shadowRoot.querySelector = (s) => (nodes[s] ||= fakeNode());
  card._nodes = nodes;
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  return card;
};
const click = (card, sel) => card._nodes[sel].listeners.click({ stopPropagation() {} });
const LAMP = { entity: "light.floor_lamp" };

test("the cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["light-card", "light-mini-card", "light-overview-card"]) {
    assert.ok(lc.customElements.get(tag), tag);
    assert.ok(lc.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(lc.window.customCards.map((c) => c.type)), ["light-card", "light-mini-card", "light-overview-card"]);
});

test("discovery: dimmable lights first, groups last, hidden ones never", () => {
  const found = json(lc.lcLights(makeHass()));
  assert.equal(found[0], "light.floor_lamp");
  assert.equal(found.at(-1), "light.dining_pendants");
  assert.ok(!found.includes("light.hidden"));
  assert.deepEqual(json(cards["light-card"].getStubConfig(makeHass())), LAMP);
});

test("fixtures from the name, in several languages", () => {
  const cases = {
    "Floor lamp": "floor",
    Lampadaire: "floor",
    Lustre: "chandelier",
    "Suspensions salle à manger": "cluster",
    "Suspension cuisine": "pendant",
    Plafonnier: "ceiling",
    "Lampe de bureau": "desk",
    "Lampe de chevet": "desk",
    Veilleuse: "nightlight",
    "Kids night light": "nightlight",
    Nachtlicht: "nightlight",
    Nachttischlampe: "desk",
    "Spot jardin": "spot",
    "Sapin de Noël": "tree",
    "Guirlande fenêtre": "garland",
    "Ruban LED TV": "strip",
    "Ampoule Edison": "filament",
    "Ampoule salon": "bulb",
    Weihnachtsbaum: "tree",
    Stehlampe: "floor",
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(lc.lcKindOf(name), kind, name);
  // A word inside another one says nothing
  for (const name of ["Entrée", "light.entree Entrée", "Street", "Bradford", "Patrio", "Kontakt"]) assert.equal(lc.lcKindOf(name), "bulb", name);
  for (const name of ["Tree", "Árbol tree", "Trees", "Bradul", "sapin"]) assert.equal(lc.lcKindOf(name), "tree", name);
  for (const k of lc.LC_KINDS) assert.ok(lc.LC_I18N.en[`k_${k}`], `k_${k}`);
});

test("colours: the colour temperature as RGB, the light's own colour, its capabilities", () => {
  assert.deepEqual(json(lc.lcKelvin(6600)), [255, 255, 255]);
  const warm = lc.lcKelvin(2700);
  assert.ok(warm[0] === 255 && warm[2] < 200, String(warm));
  const h = makeHass();
  assert.equal(lc.lcColorOf(h.states["light.floor_lamp"]).slice(0, 3), "#ff");
  assert.equal(lc.lcColorOf(makeHass({ mode: "hs" }).states["light.floor_lamp"]), "#ab47bc");
  assert.deepEqual(json(lc.lcCaps(h.states["light.floor_lamp"])), { dim: true, ct: true, color: true, effects: ["None", "Candle", "Fireplace"] });
  assert.deepEqual(json(lc.lcCaps(h.states["light.window_garland"])), { dim: false, ct: false, color: false, effects: [] });
});

test("full card: the fixture as the slider, the brightness, the tone, colour temperature and colours", () => {
  const hass = makeHass();
  const card = make("light-card", { ...LAMP, scenes: ["scene.relax"] }, hass);
  const m = card._items;
  assert.equal(m.state, "on");
  assert.equal(m.kind, "floor");
  assert.equal(Math.round(m.level * 100), 70);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner">\s*<svg class="room" width="100%"/);
  assert.match(html, /<span class="bpt">On · 70 %<\/span>/);
  assert.match(html, /<div class="fx dim" tabindex="0" role="slider"[^>]*aria-valuenow="70"/);
  assert.match(html, /<span class="big">70<\/span>/);
  assert.match(html, /2,700 K · Warm white/);
  assert.match(html, /class="ct"/);
  assert.match(html, /data-kelvin="2700"/);
  assert.match(html, /data-rgb="#ef5350"/);
  assert.match(html, /data-effect="Candle"/);
  assert.doesNotMatch(html, /data-effect="None"/);
  assert.match(html, /data-scene="scene.relax"/);
  // The power button and the presets.
  click(card, ".pw");
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_off", { entity_id: "light.floor_lamp" }]);
  click(card, '[data-k="night"]');
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_on", { entity_id: "light.floor_lamp", brightness_pct: 10 }]);
});

test("states: off, a colour, an effect, offline; a switch only toggles", () => {
  const off = make("light-card", LAMP, makeHass({ lamp: "off" }));
  assert.equal(off._items.state, "off");
  assert.match(off.shadowRoot.innerHTML, /<span class="bpt">Off<\/span>/);
  const color = make("light-card", LAMP, makeHass({ mode: "hs" }));
  assert.equal(color._items.color, "#ab47bc");
  assert.match(color.shadowRoot.innerHTML, /Colour/);
  const fx = make("light-card", LAMP, makeHass({ effect: "Candle" }));
  assert.equal(fx._items.effect, "Candle");
  assert.match(fx.shadowRoot.innerHTML, /class="chip on" data-effect="Candle"/);
  const gone = make("light-card", LAMP, makeHass({ lamp: "unavailable" }));
  assert.equal(gone._items.state, "offline");
  assert.doesNotMatch(gone.shadowRoot.innerHTML, /class="pw/);
  const hass = makeHass();
  const sw = make("light-card", { entity: "switch.reading_lamp", kind: "desk" }, hass);
  assert.equal(sw._items.caps.dim, false);
  assert.match(sw.shadowRoot.innerHTML, /role="switch"/);
  click(sw, ".pw");
  assert.deepEqual(json(hass.calls.at(-1)), ["homeassistant", "turn_on", { entity_id: "switch.reading_lamp" }]);
});

test("groups: a light group's members as tiles and as the cluster's pendants; a list of lights as one", () => {
  const card = make("light-card", { entity: "light.dining_pendants" });
  const m = card._items;
  assert.equal(m.kind, "cluster");
  assert.equal(m.members.length, 3);
  assert.deepEqual(json(m.members.map((x) => x.name)), ["Left", "Center", "Right"]);
  assert.deepEqual(json(m.parts.map((p) => p.on)), [true, true, false]);
  assert.match(card.shadowRoot.innerHTML, /<span class="bpt">2 of 3 on<\/span>/);
  assert.match(card.shadowRoot.innerHTML, /data-member="light.dining_right"/);
  const hass = makeHass();
  const list = make("light-card", { entities: ["light.dining_left", "light.dining_right"], title: "Pendants", kind: "cluster" }, hass);
  assert.equal(list._items.state, "on");
  click(list, ".pw");
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_off", { entity_id: ["light.dining_left", "light.dining_right"] }]);
});

test("groups: a light of `entities` shows the name given to it", () => {
  const entities = [{ entity: "light.dining_left", name: "Tree <20 m>" }, "light.dining_right", { entity: "light.dining_center" }];
  const card = make("light-card", { entities, title: "Pendants", kind: "cluster" });
  const [left, right, center] = card._items.members.map((x) => x.name);
  assert.equal(left, "Tree <20 m>");
  // Without a name of its own, the entity's: as in a plain list of ids.
  const plain = make("light-card", { entities: entities.map((e) => e.entity || e), title: "Pendants", kind: "cluster" });
  assert.deepEqual([right, center], json(plain._items.members.slice(1).map((x) => x.name)));
  assert.match(card.shadowRoot.innerHTML, /<span class="mn">Tree &lt;20 m&gt;<\/span>/);
  // A light group's members can be named too.
  const group = make("light-card", { entity: "light.dining_pendants", entities });
  assert.equal(group._items.members[0].name, "Tree <20 m>");
});

test("editor: the lights of `entities` as ids in the form, their names kept in the YAML", () => {
  for (const tag of ["light-card", "light-mini-card"]) {
    const ed = new (lc.customElements.get(`${tag}-editor`))();
    const sent = [];
    ed.appendChild = () => {};
    ed.dispatchEvent = (ev) => sent.push(ev);
    const named = { entity: "light.dining_left", name: "Tree, 20 m" };
    ed.setConfig({ type: `custom:${tag}`, entities: [named, "light.dining_right"] });
    ed.hass = makeHass();
    assert.deepEqual(json(ed._form.data.entities), ["light.dining_left", "light.dining_right"]);
    ed._form.listeners["value-changed"]({ detail: { value: { ...ed._form.data, entities: ["light.dining_right", "light.dining_left", "light.dining_center"] } } });
    assert.deepEqual(json(sent.at(-1).detail.config.entities), ["light.dining_right", named, "light.dining_center"]);
  }
});

test("no light: says so", () => {
  const card = make("light-card", {}, makeHass({ states: {}, entities: {} }));
  assert.match(card.shadowRoot.innerHTML, /No light found/);
});

test("mini card: the banner with the state and the tone", () => {
  const card = make("light-mini-card", LAMP);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="lvl-on bn"/);
  assert.match(html, /<span class="bpt">On · 70 %<\/span>/);
  assert.match(html, /<span>2,700 K · Warm white<\/span>/);
});

test("power (#28): power_entity, else the power sensor of the light's device; shown while the light is on", () => {
  const plug = (lamp = "on", state = "8.4") => {
    const hass = makeHass({ lamp });
    hass.entities["light.floor_lamp"] = { ...hass.entities["light.floor_lamp"], device_id: "lamp" };
    hass.entities["sensor.floor_lamp_energy"] = { device_id: "lamp", platform: "hue" };
    hass.entities["sensor.floor_lamp_power"] = { device_id: "lamp", platform: "hue" };
    hass.states["sensor.floor_lamp_energy"] = { entity_id: "sensor.floor_lamp_energy", state: "1.2", attributes: { device_class: "energy", unit_of_measurement: "kWh" } };
    hass.states["sensor.floor_lamp_power"] = { entity_id: "sensor.floor_lamp_power", state, attributes: { device_class: "power", unit_of_measurement: "W" } };
    hass.states["sensor.desk_power"] = { entity_id: "sensor.desk_power", state: "12", attributes: { device_class: "power", unit_of_measurement: "W" } };
    return hass;
  };
  // Found on the device: last chip of the mini card's line, under the tone on the full card; a tap opens the sensor
  const mini = make("light-mini-card", LAMP, plug());
  assert.match(mini.shadowRoot.innerHTML, /2,700 K · Warm white<\/span><\/button><button class="r pill dim pw-chip" data-id="sensor.floor_lamp_power" title="8.4 W"><span>8.4 W<\/span>/);
  const full = make("light-card", LAMP, plug());
  assert.match(full.shadowRoot.innerHTML, /<button class="pwv" data-id="sensor.floor_lamp_power"[^>]*>.*<span>8.4 W<\/span><\/button>/);
  assert.ok(full._nodes[".pwv"].listeners.click);
  // power_entity wins over the device's sensor
  assert.equal(make("light-card", { ...LAMP, power_entity: "sensor.desk_power" }, plug())._items.power, "12 W");
  // Off, unknown, or no sensor: nothing
  assert.doesNotMatch(make("light-mini-card", LAMP, plug("off", "0.3")).shadowRoot.innerHTML, /W<\/span>/);
  assert.doesNotMatch(make("light-card", LAMP, plug("on", "unavailable")).shadowRoot.innerHTML, /class="pwv"/);
  assert.equal(make("light-card", LAMP)._items.power, null);
  // Two power sensors on the device (a two-channel relay): which one is the light's is not known, power_entity decides
  const twin = plug();
  twin.entities["sensor.floor_lamp_power_2"] = { device_id: "lamp", platform: "hue" };
  twin.states["sensor.floor_lamp_power_2"] = { entity_id: "sensor.floor_lamp_power_2", state: "40", attributes: { device_class: "power", unit_of_measurement: "W" } };
  assert.equal(make("light-card", LAMP, twin)._items.power, null);
  // A sensor whose state (and device class) comes after the first draw is found then
  const late = plug();
  const loading = late.states["sensor.floor_lamp_power"];
  late.states["sensor.floor_lamp_power"] = { entity_id: "sensor.floor_lamp_power", state: "unavailable", attributes: {} };
  const card = make("light-card", LAMP, late);
  assert.equal(card._items.power, null);
  card.hass = { ...late, states: { ...late.states, "sensor.floor_lamp_power": loading } };
  assert.equal(card._items.power, "8.4 W");
});

test("mini card: a tap switches the light, a hold opens its dialog, its buttons keep their click (#9)", () => {
  const hass = makeHass();
  const card = make("light-mini-card", { entity: "light.floor_lamp", zoom: false }, hass);
  const zone = card._nodes[".banner"];
  assert.equal(zone.attrs.role, "switch");
  assert.equal(zone.attrs["aria-checked"], "true");
  const press = (target) => {
    zone.listeners.pointerdown({ button: 0, clientX: 0, clientY: 0, target });
    zone.listeners.pointerup({ clientX: 0, clientY: 0, target });
  };
  press(zone);
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_off", { entity_id: "light.floor_lamp" }]);
  const before = hass.calls.length;
  press({ closest: (s) => (s === "button" ? {} : null) });
  assert.equal(hass.calls.length, before);
  zone.listeners.keydown({ key: "Enter", target: zone, preventDefault() {} });
  assert.equal(hass.calls.length, before + 1);
  // A switch too (the tree on a plug), and the classic two-line mini card.
  const sw = make("light-mini-card", { entity: "switch.reading_lamp", kind: "desk", illustration: false }, hass);
  sw._nodes[".mini"].listeners.keydown({ key: " ", target: sw._nodes[".mini"], preventDefault() {} });
  assert.deepEqual(json(hass.calls.at(-1)), ["homeassistant", "turn_on", { entity_id: "switch.reading_lamp" }]);
  // With navigation_path, the header navigates: only the badge switches the light.
  const nav = make("light-mini-card", { ...LAMP, navigation_path: "/lights" }, hass);
  assert.equal(nav._nodes[".banner"]?.attrs, undefined);
  assert.equal(nav._nodes[".banner .badge"].attrs.role, "switch");
  // Unavailable: nothing to switch.
  const gone = make("light-mini-card", LAMP, makeHass({ lamp: "unavailable" }));
  assert.equal(gone._nodes[".banner"]?.attrs, undefined);
});

test("mini card: a tap turns every light of a group off when any is on, all on when all are off", () => {
  const tap = (zone) => {
    zone.listeners.pointerdown({ button: 0, clientX: 0, clientY: 0, target: zone });
    zone.listeners.pointerup({ clientX: 0, clientY: 0, target: zone });
  };
  const ids = ["light.dining_left", "light.dining_center", "light.dining_right"];
  const config = { entity: "light.dining_pendants", entities: ids, zoom: false };
  const hass = makeHass();
  const card = make("light-mini-card", config, hass);
  tap(card._nodes[".banner"]);
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_off", { entity_id: ids }]);
  assert.equal(card._nodes[".banner"].attrs["aria-checked"], "true");
  // All off: every light turns on.
  const off = makeHass();
  for (const id of ["light.dining_pendants", ...ids]) off.states[id] = { ...off.states[id], state: "off" };
  const offCard = make("light-mini-card", config, off);
  tap(offCard._nodes[".banner"]);
  assert.deepEqual(json(off.calls.at(-1)), ["light", "turn_on", { entity_id: ids }]);
  assert.equal(offCard._nodes[".banner"].attrs["aria-checked"], "false");
});

test("full card: a tap on a group's fixture turns all its lights off when any is on", () => {
  const hass = makeHass();
  const card = make("light-card", { entity: "light.dining_pendants" }, hass);
  const fx = card._nodes[".fx"];
  fx.listeners.pointerdown({ button: 0, clientY: 100 });
  fx.listeners.pointerup({ clientY: 100 });
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_off", { entity_id: "light.dining_pendants" }]);
});

test("translations: every language has every key of English, with the same placeholders", () => {
  const LANGS = ["en", "fr", "de", "es", "sr", "sr-Latn", "it", "nl", "pt", "pl", "ro", "da", "sv", "bg", "ru", "uk", "hu", "sk", "cs", "sl", "lv", "el"];
  const vars = (s) => s.match(/\{\w+\}/g)?.sort() ?? [];
  for (const [name, table] of [["shared", lc.RC_I18N], ["lc", lc.LC_I18N]]) {
    assert.deepEqual(json(Object.keys(table)), LANGS, name);
    const ref = json(Object.keys(table.en)).sort();
    for (const lang of LANGS) {
      const keys = json(Object.keys(table[lang])).filter((k) => !["open_f", "closed_f"].includes(k) && !k.endsWith("_few"));
      assert.deepEqual(keys.sort(), ref, `${name}.${lang}`);
      for (const k of ref) assert.deepEqual(json(vars(table[lang][k])), json(vars(table.en[k])), `${name}.${lang}.${k}`);
    }
  }
  const fr = make("light-card", { ...LAMP, language: "fr" });
  assert.match(fr.shadowRoot.innerHTML, /Allumée · 70 %/);
});

test("editors: defaults stay out of the YAML, every field has a label", () => {
  const flat = (schema) => schema.flatMap((f) => (f.schema ? flat(f.schema) : [f]));
  for (const tag of ["light-card", "light-mini-card"]) {
    const ed = new (lc.customElements.get(`${tag}-editor`))();
    ed.appendChild = () => {};
    ed.setConfig({ type: `custom:${tag}`, ...LAMP });
    ed.hass = makeHass();
    const names = flat(ed._form.schema).map((f) => f.name);
    for (const n of ["entity", "entities", "kind", "scenes", "colors", "show_colors", "show_effects", "show_members", "illustration_theme", "language"]) assert.ok(names.includes(n), `${tag}: ${n}`);
    for (const f of flat(ed._form.schema)) {
      assert.notEqual(ed._form.computeLabel(f), `ed_${f.name}`, `${tag}: no label for ${f.name}`);
      const helper = ed._form.computeHelper(f);
      if (helper !== undefined) assert.notEqual(helper, `ed_${f.name}_helper`, `${tag}: no helper for ${f.name}`);
    }
    let out;
    ed.dispatchEvent = (e) => (out = e.detail.config);
    ed._form.listeners["value-changed"]({ detail: { value: { type: `custom:${tag}`, ...LAMP, kind: "auto", show_colors: true } } });
    assert.deepEqual(json(out), { type: `custom:${tag}`, ...LAMP });
  }
});

test("a Christmas tree on a switch: switched by a tap, its bulbs in many colours", () => {
  const hass = makeHass();
  hass.states["switch.christmas_tree"] = { entity_id: "switch.christmas_tree", state: "on", attributes: { friendly_name: "Christmas tree" }, last_changed: "" };
  const card = make("light-card", { entity: "switch.christmas_tree" }, hass);
  const m = card._items;
  assert.equal(m.kind, "tree");
  assert.equal(m.state, "on");
  assert.equal(m.parts[0].festive, true);
  assert.match(card.shadowRoot.innerHTML, /role="switch"/);
  assert.match(card.shadowRoot.innerHTML, /fill="#ff5a5f"/);
  assert.match(card.shadowRoot.innerHTML, /class="glow" d="[^"]+" stroke="#ff5a5f"/);
  assert.match(card.shadowRoot.innerHTML, /<animate attributeName="opacity"/);
  assert.doesNotMatch(make("light-card", { entity: "switch.christmas_tree", animations: false }, hass).shadowRoot.innerHTML, /<animate /);
  const off = makeHass();
  off.states["switch.christmas_tree"] = { ...hass.states["switch.christmas_tree"], state: "off" };
  assert.doesNotMatch(make("light-card", { entity: "switch.christmas_tree" }, off).shadowRoot.innerHTML, /#ff5a5f|class="glow"/);
  click(card, ".pw");
  assert.deepEqual(json(hass.calls.at(-1)), ["homeassistant", "turn_off", { entity_id: "switch.christmas_tree" }]);
});

test("colour temperature from the keyboard: the steps add up and are sent once, when the keys rest", async () => {
  const hass = makeHass();
  const card = make("light-card", LAMP, hass);
  const bar = card._nodes[".ct"];
  bar.querySelector = () => fakeNode();
  const before = hass.calls.length;
  for (let i = 0; i < 3; i++) bar.listeners.keydown({ key: "ArrowRight", preventDefault() {} });
  assert.equal(hass.calls.length, before);
  await new Promise((r) => setTimeout(r, 450));
  assert.equal(hass.calls.length, before + 1);
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_on", { entity_id: "light.floor_lamp", color_temp_kelvin: 3450 }]);
});

test("the editor sets its schema and labels again once the language's translations are in", () => {
  // Until its file has loaded, a language reads the English texts (scripts/i18n-split.mjs).
  const saved = [lc.RC_I18N, lc.LC_I18N].map((t) => [t, { ...t.fr }]);
  for (const [t] of saved) for (const k of Object.keys(t.fr)) t.fr[k] = t.en[k] ?? t.fr[k];
  try {
    const ed = new (lc.customElements.get("light-card-editor"))();
    ed.appendChild = () => {};
    const config = { type: "custom:light-card", ...LAMP, language: "fr" };
    ed.setConfig(config);
    ed.hass = makeHass();
    const form = ed._form;
    const [schema, label] = [form.schema, form.computeLabel];
    assert.equal(label({ name: "show_title" }), lc.RC_I18N.en.ed_show_title ?? lc.LC_I18N.en.ed_show_title);
    for (const [t, fr] of saved) Object.assign(t.fr, fr);
    // The redraw the translations loader asks for once the file is in.
    ed.setConfig(config);
    assert.notEqual(form.schema, schema);
    assert.notEqual(form.computeLabel, label);
    assert.equal(form.computeLabel({ name: "show_title" }), "Afficher le titre");
  } finally {
    for (const [t, fr] of saved) Object.assign(t.fr, fr);
  }
});

test("the banner draws every fixture with clean markup, its own ids, and lights only with the light", () => {
  for (const kind of ["floor", "pendant", "cluster", "chandelier", "ceiling", "desk", "nightlight", "bulb", "filament", "strip", "garland", "tree", "spot"]) {
    for (const dark of [false, true]) {
      const [on, off] = ["on", "off"].map((state) => {
        const h = makeHass();
        h.themes = { darkMode: dark };
        h.states["light.floor_lamp"] = { ...h.states["light.floor_lamp"], state };
        return make("light-mini-card", { entity: "light.floor_lamp", kind }, h).shadowRoot.innerHTML;
      });
      for (const html of [on, off]) {
        const room = html.slice(html.indexOf('<svg class="room"'), html.indexOf('class="ground"'));
        assert.doesNotMatch(room, /undefined|NaN|null/, kind);
        const ids = [...room.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
        assert.equal(new Set(ids).size, ids.length, kind);
        for (const [, ref] of room.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), `${kind}: ${ref}`);
      }
      assert.match(on, /class="glow"/, kind);
      assert.doesNotMatch(off, /class="glow"/, kind);
    }
  }
});

test("room_type: the light's area, the chosen room, the fixture's place when nothing tells it", () => {
  const art = (config, name) => {
    const h = makeHass();
    h.entities = { ...h.entities, "light.floor_lamp": { entity_id: "light.floor_lamp", area_id: "a_room" } };
    h.areas = name ? { a_room: { area_id: "a_room", name } } : {};
    const card = make("light-mini-card", { ...LAMP, kind: "pendant", ...config }, h);
    const { area } = card._model?.() ?? {};
    return lc.lcRoomType(card._config, area ?? h.areas.a_room);
  };
  assert.equal(art({}, "Cuisine"), "kitchen");
  assert.equal(art({ room_type: "attic" }, "Cuisine"), "attic");
  assert.equal(art({ room_type: "none" }, "Cuisine"), "none");
  assert.equal(art({}, "Zone 3"), null);
  for (const [name, type] of [["Jardin", "garden"], ["Terrasse", "terrace"], ["Piscine", "pool"], ["Loggia", "loggia"], ["Balcon", "loggia"], ["Balkon", "loggia"]]) assert.equal(art({}, name), type, name);
  assert.equal(art({}), null);
  const h = makeHass();
  h.entities = { ...h.entities, "light.floor_lamp": { entity_id: "light.floor_lamp", area_id: "a_room" } };
  const drawn = ["Cuisine", "Chambre", "Zone 3"].map((name) => {
    h.areas = { a_room: { area_id: "a_room", name } };
    return make("light-card", LAMP, { ...h }).shadowRoot.innerHTML.match(/<svg class="room"[\s\S]*?class="ground"/)[0].replace(/b[a-z0-9]{6}/g, "");
  });
  assert.equal(new Set(drawn.map((s) => s.replace(/aria-label="[^"]*"/, ""))).size, 3, "the card draws its area's room");
});

test("every fixture stands in every room, clean markup, a picture for each; the spotlight stays in the garden", () => {
  const part = { on: true, color: "#ffb35c", level: 0.8 };
  for (const kind of lc.LC_KINDS)
    for (const night of [false, true]) {
      const drawn = [null, "none", ...lc.LC_ROOM_TYPES].map((room) => {
        const svg = lc.lcScene({ kind, parts: [part, part], night, uid: "u", animate: false, label: "x", room });
        assert.doesNotMatch(svg, /undefined|NaN|null/, `${kind} ${room}`);
        const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
        assert.equal(new Set(ids).size, ids.length, `${kind} ${room}: ids`);
        for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), `${kind} ${room}: ${ref}`);
        return svg;
      });
      assert.equal(new Set(drawn).size, kind === "spot" ? 1 : drawn.length, kind);
    }
});

test("tap_action / hold_action: on/off and dialog by default, none, another action handed to Home Assistant (#32)", () => {
  const press = (card, hold) => {
    const zone = card._nodes[".banner"];
    zone.listeners.pointerdown({ button: 0, clientX: 0, clientY: 0, target: zone });
    if (hold) card._runAction("hold");
    else zone.listeners.pointerup({ clientX: 0, clientY: 0, target: zone });
  };
  const hass = makeHass();
  const def = make("light-mini-card", { ...LAMP, zoom: false }, hass);
  press(def);
  assert.deepEqual(json(hass.calls.at(-1)), ["light", "turn_off", { entity_id: "light.floor_lamp" }]);
  assert.equal(def._nodes[".banner"].attrs.role, "switch");
  // none: nothing called; the zone is a button, not a switch
  const h2 = makeHass();
  const none = make("light-mini-card", { ...LAMP, zoom: false, tap_action: { action: "none" } }, h2);
  press(none);
  assert.equal(h2.calls.length, 0);
  assert.equal(none._nodes[".banner"].attrs.role, "button");
  // navigate: handed to Home Assistant as a hass-action event
  const h3 = makeHass();
  const nav = make("light-mini-card", { ...LAMP, zoom: false, hold_action: { action: "navigate", navigation_path: "/lights" } }, h3);
  const events = [];
  nav.dispatchEvent = (ev) => events.push(ev);
  press(nav, true);
  assert.equal(events[0]?.type, "hass-action");
  assert.equal(events[0].detail.action, "hold");
  assert.equal(events[0].detail.config.hold_action.navigation_path, "/lights");
  assert.equal(h3.calls.length, 0);
});

test("a night light that changes colour, with a range of whites no eye tells apart, named as its kind", () => {
  const hass = makeHass();
  const id = "light.night";
  const states = { ...hass.states, [id]: { entity_id: id, state: "on", attributes: { friendly_name: "Night light", supported_color_modes: ["color_temp", "hs"], color_mode: "hs", brightness: 150, rgb_color: [171, 71, 188], min_color_temp_kelvin: 1000, max_color_temp_kelvin: 40000 } } };
  const card = make("light-card", { entity: id }, { ...hass, states });
  const m = card._collect();
  assert.deepEqual([m.kind, m.color, m.minK, m.maxK, m.sub], ["nightlight", "#ab47bc", 1500, 10000, ""]);
  const picture = (rgb) => make("light-overview-card", { entities: [id] }, { ...hass, states: { ...states, [id]: { ...states[id], attributes: { ...states[id].attributes, rgb_color: rgb } } } })._item({ entity: id }).pic;
  assert.notEqual(picture([171, 71, 188]).replace(/o\d+\w*/g, ""), picture([66, 165, 245]).replace(/o\d+\w*/g, ""));
});
