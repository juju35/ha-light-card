// Renders the light cards with mock lights and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/light.mjs
import { pair, shoot } from "./harness.mjs";
import { setup } from "./mock.mjs";

// Stills: animations: false keeps the twinkles and flames at a fixed moment, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const scenes = ["floor", "pendants", "chandelier", "color", "tree", "desk", "strip", "garland", "off", "offline"].flatMap((scene) => still(scene, { scene }));
await shoot({
  prefix: "lc",
  tag: "light-card",
  shots: [...scenes, ...still("garden-night", { scene: "garden", night: true }), ...still("pendants-night", { scene: "pendants", night: true })],
  setup,
});
// The same pendant in other rooms (`room_type`): lc-room-kitchen, lc-room-nursery, lc-room-office, lc-room-cellar and
// lc-room-none.
await shoot({
  prefix: "lc",
  tag: "light-mini-card",
  shots: ["kitchen", "nursery", "office", "cellar", "none"].flatMap((room_type) => still(`room-${room_type}`, { scene: "color", config: { kind: "pendant", room_type } })),
  setup,
});
await shoot({
  prefix: "lc-mini",
  tag: "light-mini-card",
  shots: [...still("floor", { scene: "floor" }), ...still("tree", { scene: "tree", night: true }), ...still("zoom", { scene: "floor", open: ".zoom" })],
  setup,
});
// The overview: a room (lc-overview-room), its plain header (lc-overview-plain), a light unfolded (lc-overview-open), a
// room with a single light (lc-overview-single, lc-overview-single-plain).
await shoot({
  prefix: "lc-overview",
  tag: "light-overview-card",
  shots: [
    ...still("room", { scene: "room" }),
    ...still("plain", { scene: "room", config: { illustration: false } }),
    ...still("open", { scene: "room", open: '[data-k="o-light.floor_lamp"]' }),
    ...still("single", { scene: "lone" }),
    ...still("single-plain", { scene: "lone", config: { illustration: false } }),
  ],
  setup,
});
