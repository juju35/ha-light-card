// The ha-* charter: no filled button. The power button, the presets and the effect / scene chips are outlined on a
// see-through face; on, they show the light's colour as outline and icon, never a filled background (a light tint on
// hover only). Colour swatches keep their colour. Tiles with a 10 px radius.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = readFileSync(new URL("../src/light-card/card.js", import.meta.url), "utf8");
const CSS = source.replace(/\/\*[\s\S]*?\*\//g, "");
const RULES = [...CSS.matchAll(/([^{}`;]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim().replace(/\s+/g, " "), m[2]]);
const rule = (sel) => RULES.filter(([s]) => s.split(",").map((x) => x.trim()).includes(sel)).map(([, d]) => d).join(";");
const FILLED = /background(?:-color)?:\s*(?!\s|transparent|none|color-mix\(in srgb, var\([^)]*\)\s*(?:[0-8]|10)%, transparent\))[^;]+/;
const OUTLINE = /border: 1px solid color-mix\(in srgb, var\(--primary-text-color[^)]*\) 18%, transparent\)/;

test("charter: no filled button, tiles with a 10 px radius", () => {
  const buttons = RULES.filter(([s]) => /\.(pw|gb|chip)\b/.test(s) && !/focus|\.pw-chip|\.r\b/.test(s));
  assert.ok(buttons.length, "button rules found");
  for (const [sel, decl] of buttons) assert.doesNotMatch(decl, FILLED, sel);
  for (const sel of [".pw", ".gb", ".chip"]) {
    assert.match(rule(sel), /background: transparent/, sel);
    assert.match(rule(sel), OUTLINE, sel);
  }
  for (const sel of [".pw.on", ".gb.on", ".chip.on"]) assert.match(rule(sel), /border-color: color-mix\(in srgb, var\(--c\) 60%, transparent\)/, sel);
  assert.match(rule(".mt"), /border-radius: 10px/);
});
