// ── Editor ───────────────────────────────────────────────────────────────────
import { LightCard } from "./card.js";

export const lcSchema = (booleans) => (lang) => [
  { name: "entity", selector: { entity: { domain: ["light", "switch"] } } },
  { name: "power_entity", selector: { entity: { domain: "sensor", device_class: "power" } } },
  { name: "entities", selector: { entity: { domain: "light", multiple: true } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "tap_action", selector: { ui_action: { default_action: "toggle" } } },
  { name: "hold_action", selector: { ui_action: { default_action: "more-info" } } },
  { name: "kind", selector: { select: { mode: "dropdown", options: ["auto", ...LC_KINDS].map((value) => ({ value, label: rcT(LC_I18N, lang, `k_${value}`) })) } } },
  { name: "scenes", selector: { entity: { domain: "scene", multiple: true } } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(LC_I18N, lang, `ed_theme_${value}`) })) } },
  },
  {
    name: "room_type",
    selector: { select: { mode: "dropdown", options: ["auto", "none", ...LC_ROOM_TYPES].map((value) => ({ value, label: rcT(LC_I18N, lang, `room_${value}`) })) } },
  },
  ...rcAdvanced(LC_I18N, lang, "colors", "language"),
];

export const LC_HELPERS = ["tap_action", "hold_action", "entity", "power_entity", "entities", "title", "room_type", "scenes", "colors", "zoom", "language"];

export const LightCardEditor = rcEditor({
  card: LightCard,
  helpers: LC_HELPERS,
  schema: lcSchema(["show_title", "illustration", "show_colors", "show_effects", "show_members", "animations", "show_controls"]),
});

rcRegister(
  LightCard,
  LightCardEditor,
  "Light Card",
  "A light illustrated by its fixture, glowing in its colour and brightness: the fixture is the slider; colour temperature, colours, effects, scenes and the lights of a group",
);
