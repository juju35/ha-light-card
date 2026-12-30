// ── Overview ─────────────────────────────────────────────────────────────────
// The lights of a room, or of the home, one tile each: the fixture lit in its colour, a button that switches the light, the
// bar that dims it, a tap on the rest unfolds the full card.
import { LightCard } from "./card.js";
import { LC_SVG, lcIcon } from "./icons.js";
import { lcDefs, lcFixture } from "./fixtures.js";

// A kind of fixture alone, lit or not.
export const lcArt = (kind, parts, uid, night) =>
  `<svg viewBox="-2 -2 104 104" preserveAspectRatio="${LC_HANGING.has(kind) ? "xMidYMin" : "xMidYMid"} meet" aria-hidden="true">${lcDefs(parts, uid)}${lcFixture(kind, { parts, uid, night, moving: false, framed: true })}</svg>`;

export class LightOverviewCard extends rcOverview(LightCard) {
  static tag = "light-overview-card";
  static defaults = { illustration: true, illustration_theme: "auto", room_type: "auto", columns: 2, sort: "config", animations: true };
  static styles = `${LightCard.styles}${OV_STYLES}
    ha-card.lvl-on { --c: #f59f00; }
    /* A plate behind the fixture: an unlit one, of dark metal, still shows on a dark card. */
    .fxt, .lone .pic { box-sizing: border-box; padding: 4px; border-radius: 10px; background: color-mix(in srgb, var(--primary-text-color, #212121) 9%, transparent); }
    .fxt { flex: none; width: 56px; height: 56px; }
    .fxt svg, .lone .pic svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .fxt .glow, .pic .glow { opacity: calc(.25 + .75 * var(--lv, 1)); }
    .lone .pic { flex: none; width: 60px; height: 60px; }`;

  // The drawings a device of `entities` can have, for a page that lets them be chosen (see the editor).
  static pictures(asked) {
    return LightOverviewCardEditor.pictures(asked);
  }

  static getStubConfig() {
    return {};
  }

  _cols() {
    return Math.min(4, Math.max(1, Math.round(Number(this._config.columns)) || 2));
  }

  // The lights of `area`, else of the home; a group would show its lights twice.
  _entryIds() {
    const h = this._hass;
    const area = this._config.area;
    return rcMemo((this._memo ||= {}), "found", [h.entities, h.devices, area, Object.keys(h.states).length], () => {
      const at = (id) => h.areas?.[this._areaOf(id)]?.name || "\uffff";
      const ids = lcLights(h).filter((id) => !Array.isArray(h.states[id].attributes.entity_id) && !h.states[id].attributes.is_hue_group && (!area || this._areaOf(id) === area));
      return ids.sort((a, b) => at(a).localeCompare(at(b)) || String(h.states[a].attributes.friendly_name || a).localeCompare(String(h.states[b].attributes.friendly_name || b)));
    });
  }

  // The light as the full card reads it, with its own options.
  _model(conf) {
    const { name, hidden, ...own } = conf;
    const self = Object.create(this);
    self._config = { ...LightCard.defaults, ...own, title: name };
    self._memo = (this._models ||= {})[conf.entity] ||= {};
    return LightCard.prototype._collect.call(self);
  }

  _item(conf) {
    const m = this._model(conf);
    const area = this._hass.areas?.[this._areaOf(conf.entity)];
    const night = this._dark();
    const uid = `o${this._id()}${conf.entity.replace(/\W/g, "")}`;
    const pic = lcArt(m.kind, m.parts, uid, night);
    const watts = this._hass.states[m.powerId];
    const on = m.state === "on";
    const tone = this._tone(m);
    const name = conf.name || m.name;
    return {
      id: conf.entity,
      conf,
      m,
      name,
      area,
      on,
      na: m.state === "offline",
      kind: m.kind,
      kindName: this._t(`k_${m.kind}`),
      pic,
      art: `<span class="fxt">${pic}</span>`,
      state: m.state === "offline" ? this._t("st_offline") : on ? (m.caps.dim ? [this._pct(m.level), m.effect || (m.caps.color && !m.kelvin ? tone : "")].filter(Boolean).join(" · ") : this._t("st_on")) : this._t("st_off"),
      tone: on ? m.color : "var(--rc-idle)",
      level: m.caps.dim && m.state !== "offline" ? m.level : null,
      levelName: this._t("brightness"),
      watts: on && m.power ? Number(watts?.state) * (watts?.attributes.unit_of_measurement === "kW" ? 1000 : 1) : 0,
    };
  }

  // In one room, its name goes from the tiles: the header says it.
  _collect() {
    const items = super._collect();
    const room = this._sharedArea(items);
    if (room) for (const x of items) if (!x.conf.name) x.name = rcCleanName(x.name, room.name, "", "");
    // What is drawn of each light, as it is drawn: its other attributes never draw the card again.
    for (const x of items) {
      const { m } = x;
      x.button = this._button(x);
      x.sig = [x.name, x.area?.name, x.on, x.na, x.kind, x.pic, x.state, x.tone, x.level == null ? null : Math.round(x.level * 100), Math.round(x.watts * 10), m.power, this._status(m), this._tone(m), this._icon(m)];
    }
    return items;
  }

  _button(x, cls = "pw") {
    if (x.na) return "";
    const verb = rcEsc(`${this._t(x.on ? "turn_off" : "turn_on")} · ${x.name}`);
    return `<button class="ova ${cls}${x.on ? " on" : ""}" data-k="a-${rcEsc(x.id)}" aria-pressed="${x.on}" title="${verb}" aria-label="${verb}">${lcIcon(LC_SVG.power)}</button>`;
  }

  _look() {
    return [this._night(), this._dark()];
  }

  _icon(m) {
    return m.overview ? "mdi:lightbulb-group" : super._icon(m);
  }

  // The room the lights share, if they do.
  _sharedArea(items) {
    const first = items[0]?.area;
    return first && items.every((x) => x.area === first) ? first : null;
  }

  _title(items) {
    const c = this._config;
    return c.title || (c.area && this._hass.areas?.[c.area]?.name) || this._sharedArea(items)?.name || this._t("lights");
  }

  // The header: the first light that is on stands in the room, else the first one.
  _header(items, chevron = "") {
    const lit = items.filter((x) => x.on);
    const dims = lit.filter((x) => x.level != null);
    const watts = items.reduce((s, x) => s + (x.watts || 0), 0);
    const num = (v, digits) => new Intl.NumberFormat(this._lang(), { maximumFractionDigits: digits }).format(v);
    const one = items.length === 1 && items[0];
    // A list of one: its state and its name, its button being on its tile
    const sub = one ? one.name : [
      dims.length ? this._t("ov_average", { p: this._pct(dims.reduce((s, x) => s + x.level, 0) / dims.length) }) : "",
      watts ? (watts < 1000 ? `${num(watts, watts < 10 ? 1 : 0)} W` : `${num(watts / 1000, 1)} kW`) : "",
    ].filter(Boolean).join(" · ");
    const status = one ? this._status(one.m) : lit.length ? this._t("group_on", { n: lit.length, t: items.length }) : this._t("st_off");
    const show = (lit[0] || items[0]).m;
    const off = lit.length && !one ? `<button class="ovall" data-k="all" title="${rcEsc(this._t("turn_all_off"))}" aria-label="${rcEsc(this._t("turn_all_off"))}">${lcIcon(LC_SVG.power)}<span>${rcEsc(this._t("turn_all_off"))}</span></button>` : "";
    return this._top({ ...show, overview: true, none: false, name: this._title(items), area: this._sharedArea(items), sub: "", raw: "", state: lit.length ? "on" : "off" }, sub, status, off + chevron);
  }

  // The illustrated header, or the plain one, with its button.
  _top(m, sub, status, button = "") {
    const line = sub ? `<div class="subt">${rcEsc(sub)}</div>` : "";
    if (this._config.illustration !== false) return this._banner(m, line, this._night(), status).replace('<div class="ground">', () => `${button}<div class="ground">`);
    return `<div class="head"><div class="badge"><ha-icon icon="${this._icon(m)}"></ha-icon></div>
      <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${status ? `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>` : ""}</div>${line}</div>${button}</div>`;
  }

  _none() {
    return `${this._top({ overview: true, none: true, name: this._title([]), kind: "bulb", state: "off", area: this._hass.areas?.[this._config.area] }, "", "")}<div class="none">${rcEsc(this._t("no_light"))}</div>`;
  }

  // One light: its own header, its switch and its bar.
  _single(x) {
    const m = x.m;
    const open = this._opened === x.id;
    const sub = [x.area?.name, this._powerOn(m) ? m.power : "", this._tone(m)].filter(Boolean).slice(0, 2).join(" · ");
    const status = this._status(m);
    const hit = `<button class="hit" data-k="o-${rcEsc(x.id)}" aria-expanded="${open}" aria-label="${rcEsc(`${x.name} · ${status}`)}"></button>`;
    const bar = x.level == null ? "" : this._ovBar(x);
    const wrap = (html) => `<div class="lone" data-id="${rcEsc(x.id)}" style="--t:${rcEsc(x.tone)}">${html}</div>`;
    if (this._config.illustration !== false) {
      return wrap(`${this._top({ ...m, name: x.conf.name || m.name, sub: "" }, sub, status, hit + this._button(x, "ovall"))}${bar ? `<div class="lonebar">${bar}</div>` : ""}`);
    }
    return wrap(`${hit}<div class="ovr"><span class="pic">${x.pic}</span>
      <span class="ovx"><span class="trow"><span class="title">${rcEsc(x.name)}</span><span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span></span>${sub ? `<span class="subt">${rcEsc(sub)}</span>` : ""}</span>${this._button(x)}</div>${bar}`);
  }

  _full({ conf, name }) {
    const { hidden, name: own, ...rest } = conf;
    const { language, animations } = this._config;
    return ["light-card", { ...rest, title: own || name, illustration: false, animations, ...(language ? { language } : {}) }];
  }

  _act(x) {
    const domain = x.m.domain === "light" ? "light" : "homeassistant";
    rcCall(this._hass, domain, x.on ? "turn_off" : "turn_on", { entity_id: x.id });
  }

  _setLevel(x, level) {
    rcCall(this._hass, "light", "turn_on", { entity_id: x.id, brightness_pct: Math.round(level * 100) });
  }

  _all() {
    const ids = this._items.filter((x) => x.on).map((x) => x.id);
    if (ids.length) rcCall(this._hass, "homeassistant", "turn_off", { entity_id: ids });
  }
}

const choice = (lang, values, prefix) => ({ select: { mode: "dropdown", options: values.map((value) => ({ value, label: rcT(LC_I18N, lang, `${prefix}${value}`) })) } });

export const LightOverviewCardEditor = rcOverviewEditor({
  card: LightOverviewCard,
  helpers: ["area", "room_type", "language"],
  domains: ["light", "switch"],
  option: "kind",
  choices: (card, item, lang) => LC_KINDS.map((value) => ({ value, label: rcT(LC_I18N, lang, `k_${value}`), art: lcArt(value, item.m.parts, `p${value}`, card._dark()) })),
  fields: (lang) => [
    { name: "title", selector: { text: {} } },
    { name: "area", selector: { area: {} } },
    { name: "sort", selector: choice(lang, ["config", "name", "state", "power"], "sort_") },
    { name: "columns", selector: { number: { min: 1, max: 4, mode: "slider" } } },
    { type: "grid", name: "", schema: ["illustration", "animations"].map((name) => ({ name, selector: { boolean: {} } })) },
    { name: "illustration_theme", selector: choice(lang, ["auto", "day", "night"], "ed_theme_") },
    { name: "room_type", selector: choice(lang, ["auto", "none", ...LC_ROOM_TYPES], "room_") },
    ...rcAdvanced(LC_I18N, lang, "language"),
  ],
});

rcRegister(
  LightOverviewCard,
  LightOverviewCardEditor,
  "Light Overview",
  "The lights of a room or of the home, one illustrated tile each: switched and dimmed on their tile, unfolded into their full card",
);
