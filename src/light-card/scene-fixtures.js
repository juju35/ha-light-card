// ---------------------------------------------------------------------------
// The light fixtures of the banner: off, on, light by light
// ---------------------------------------------------------------------------
import { LC_FESTIVE, LC_LOOP } from "./core.js";
import { lcDefs, lcFixture, lcTwinkle } from "./fixtures.js";
import { decorSvg } from "./scene-furniture.js";
import { cloudSvg, dotSvg, fadeSvg, fadedIn, glowSvg, mixHex, muted, nextId, pairs, pathSvg, rectSvg, seq, shadowSvg, treeSvg, tuftSvg } from "./scene-kit.js";

// The colour the light gives the whole room; the dark of an unlit one.
export const roomWash = (c, op) =>
  rectSvg(-1200, -120, 1656, 200, c, 0, `opacity="${op}"`);

// What a light gives off: it follows its brightness (--lv), live with the slider.
export const litBy = (p, inner) =>
  p.on ? `<g class="glow" style="--lv:${p.level}">${inner}</g>` : "";
export const darkRoom = (k) =>
  roomWash(k("#5d6470", "#000000"), k(0.16, 0.28));
export const sofaSvg = (k, x) =>
  decorSvg(k, "living", x > 240 ? Math.floor((x - 226) / 2) : -4);
export const lampshade = (cx, top, w1, w2, h, on, c, k) => {
  let i;
  const off = k("#f7f3ea", "#6a7182");
  const f = on ? c : off;
  const d = mixHex(f, "#5a3a10", on ? 0.34 : 0.24);
  const n = 7;
  const xa = (t, b_) => cx - (b_ ? w2 : w1) / 2 + (b_ ? w2 : w1) * t;
  let o = pathSvg(`M${cx - w1 / 2} ${top}H${cx + w1 / 2}L${cx + w2 / 2} ${top + h}H${cx - w2 / 2}Z`, f);
  if (on) {
    i = nextId();
    o += `<radialGradient id="${i}" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".5" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
      pathSvg(`M${cx - w1 / 2} ${top}H${cx + w1 / 2}L${cx + w2 / 2} ${top + h}H${cx - w2 / 2}Z`, `url(#${i})`);
  }
  o += pathSvg(seq(1, n).map((t) => `M${xa(t / n, 0)} ${top}L${xa(t / n, 1)} ${top + h}`).join(""), "none", d, 0.8, 'opacity=".45"');
  o += pathSvg(`M${cx - w1 / 2} ${top}H${cx + w1 / 2}`, "none", d, 2) + pathSvg(`M${cx - w2 / 2} ${top + h}H${cx + w2 / 2}`, "none", d, 2.4) +
    pathSvg(`M${cx - w2 / 2 + 1} ${top + h - 3}H${cx + w2 / 2 - 1}`, "none", mixHex(f, "#ffffff", 0.45), 1);
  if (h > 22) {
    o += pathSvg(`M${cx + w2 * 0.24} ${top + h + 1}v7`, "none", k("#8d98a6", "#aab4c4"), 0.9) + dotSvg((cx + w2 * 0.24), top + h + 9.4, 1.7, "#d9b45c");
  }
  return o;
};
export const tableSvg = (k) =>
  decorSvg(k, "dining", 58, undefined, [344, 28, 70, 34]);
export const pendant = (cx, ln, p, k, s_) => {
  const c = p.color;
  const m = k("#39424e", "#8a93a3");
  const l = mixHex(m, "#ffffff", 0.3);
  let o = rectSvg(cx - 0.9, -40, 1.8, ln + 40, m) + rectSvg(cx - 5 * s_, -1, 10 * s_, 3.4, m, 1.2);
  o += litBy(p, glowSvg(cx, ln + 15 * s_, 52 * s_, c, k(0.85, 0.7)) + fadeSvg(`M${cx - 17 * s_} ${ln + 16 * s_}H${cx + 17 * s_}L${cx + 30 * s_} 80H${cx - 30 * s_}Z`, c, 0.6, 0.05));
  o += rectSvg(cx - 3.4 * s_, ln - 3 * s_, 6.8 * s_, 4.4 * s_, l, 1) + pathSvg(`M${cx - 19 * s_} ${ln + 16 * s_}q0 ${-16 * s_} ${19 * s_} ${-16 * s_}t${19 * s_} ${16 * s_}Z`, m);
  o += pathSvg(`M${cx - 14.5 * s_} ${ln + 12 * s_}q2 ${-8 * s_} ${9 * s_} ${-9.6 * s_}`, "none", l, 1.7 * s_) + pathSvg(`M${cx - 17 * s_} ${ln + 11.6 * s_}q${17 * s_} ${4 * s_} ${34 * s_} 0`, "none", mixHex(m, "#000000", 0.25), 0.9);
  o += `<ellipse cx="${cx}" cy="${ln + 16 * s_}" rx="${19 * s_}" ry="${4.6 * s_}" fill="${mixHex(m, "#000000", 0.25)}"/><ellipse cx="${cx}" cy="${ln + 16.2 * s_}" rx="${17 * s_}" ry="${3.7 * s_}" fill="${p.on ? mixHex(c, "#ffffff", 0.25) : k("#c9c4ba", "#4b5260")}"/>`;
  return o + (p.on ? dotSvg(cx, ln + 17 * s_, 6.4 * s_, mixHex(c, "#ffffff", 0.75), 'opacity=".6"') + dotSvg(cx, ln + 17 * s_, 4 * s_, "#ffffff") : dotSvg(cx, ln + 17 * s_, 3.4 * s_, k("#eef1f4", "#66708a"), 'stroke="#9aa5b3" stroke-width=".6"'));
};
export const plantSvg = (k, x, m = 0.42, z = 1) =>
  muted(k, `<g transform="translate(${x} 80) scale(${z})"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="#4aa564"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="#2f8048" stroke-width=".8" fill="none"/><path d="M-7 -11H7L5 0H-5Z" fill="#d0744a"/><rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="#e08a5e"/><path d="M-5.6 -6H5.6" stroke="#a8532f" stroke-width=".8"/></g>`, m);
export const sheenSvg = (x, y, w, h, rx = 0, a = 0.3, b = 0.16) => {
  const i = nextId();
  return `<linearGradient id="${i}"><stop offset="0" stop-color="#fff" stop-opacity="${a}"/><stop offset=".22" stop-color="#fff" stop-opacity="${a * 0.35}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${b}"/></linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${i})"/>`;
};
export const whiteOf = (k) => k("#ffffff", "#9aa6b8");
export const edgeOf = (k) =>
  mixHex(whiteOf(k), "#5b6778", 0.4);

// The garden seen through an opening, in its frame.
export const outdoorsView = (x, y, w, h, k) => {
  const i = nextId();
  const [sx, sy] = [x + w * 0.7, y + h * 0.25];
  const r = Math.max(3, Math.min(h * 0.1, 8));
  const g = y + h;
  let o = `<clipPath id="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${i})">` +
    rectSvg(x, y, w, h, k("#9fd6fa", "#182c50")) + fadeSvg(`M${x} ${y}h${w}v${h}h${-w}Z`, !k.n ? "#ffffff" : "#3b5a94", 0, k(0.55, 0.5));
  if (k.n) {
    o += [[0.14, 0.12, 0.9], [0.34, 0.3, 0.7], [0.5, 0.1, 0.8], [0.9, 0.4, 0.7], [0.22, 0.42, 0.5]].map(([a, b_, c]) => dotSvg(x + w * a, y + h * b_, 0.7, "#fff", `opacity="${c}"`)).join("");
  }
  o += dotSvg(sx, sy, r * 2.1, k("#ffe58a", "#dfe8ff"), `opacity="${k(0.42, 0.14)}"`) + dotSvg(sx, sy, r, k("#ffb91f", "#f4eed3")) +
    (k.n ? dotSvg(sx - r * 0.3, sy - r * 0.2, r * 0.22, "#d9cfa4") + dotSvg(sx + r * 0.3, sy + r * 0.25, r * 0.3, "#d9cfa4") : "");
  const z = Math.min(w, h) / 60;
  o += cloudSvg(x + w * 0.3, y + h * 0.26, Math.max(0.24, 0.42 * z), k);
  o += pathSvg(`M${x} ${y + h * 0.62}q${w * 0.25} ${-h * 0.13} ${w * 0.52} ${-h * 0.03}t${w * 0.48} ${-h * 0.03}V${g}H${x}Z`, k("#a4d58e", "#234a45")) +
    pathSvg(`M${x} ${y + h * 0.72}q${w * 0.35} ${-h * 0.1} ${w * 0.6} ${-h * 0.02}t${w * 0.4} 0V${g}H${x}Z`, k("#74bd55", "#27573f"));
  o += treeSvg(x + w * 0.16, y + h * 0.76, Math.max(0.4, 0.8 * z), k) + treeSvg(x + w * 0.88, y + h * 0.74, Math.max(0.34, 0.62 * z), k, 1);
  o += pathSvg(`M${x + w * 0.3} ${g}l${w * 0.14} ${-h * 0.27}h${w * 0.1}l${w * 0.2} ${h * 0.27}Z`, k("#ecdfc4", "#8b8272")) +
    pathSvg(`M${x + w * 0.37} ${g - h * 0.08}h${w * 0.27}M${x + w * 0.41} ${g - h * 0.16}h${w * 0.17}`, "none", k("#d3c19c", "#6f685b"), 0.8);
  if (h > 40) {
    o += [[0.08, "#ff6f91"], [0.17, "#ffd166"], [0.83, "#ff8a5c"], [0.93, "#b48cff"]].map(([a, c]) => pathSvg(`M${x + w * a} ${g - h * 0.03}v-3`, "none", k("#3f8f36", "#3d7a55"), 0.8) + dotSvg((x + w * a), (g - h * 0.03 - 4), 1.5, c)).join("");
  }
  return `${o}</g>`;
};

// How far the furniture of a room moves, when it is not as the others; easy to recognise beside the fixture.
const ROOM_SHIFT = { none: -12 };
export const roomDecor = (k, room) => decorSvg(k, room, ROOM_SHIFT[room] ?? 0, k(0.3, 0.34), null);

// The fixture of the banner, large and in front, lighting the room in its own colour. `parts`: one { on, color, level } per light;
// `room`: the room of the light, null for the place that suits the fixture (`place`).
export const fixtureScene = (k, t, parts, moving, nid, room = null) => {
  const place = (draw) => (room ? roomDecor(k, room) : draw());
  let o, br, h, gl, many, f, g, x, s_, y, q, b_;
  const p = parts[0];
  const on = [...parts].some((q) => q.on);
  let lp = p;
  let c = p.color;
  const pale = mixHex(c, "#ffffff", 0.72);
  for (const q of [...parts]) {
    if (q.on) {
      lp = q;
    }
  }
  c = !p.on ? lp.color : c;
  const m = k("#39424e", "#8a93a3");
  const off = k("#efeae0", "#66708a");
  const x0 = 340;
  const wash = ["ceiling", "pendant", "chandelier", "desk", "bulb", "filament"].includes(t) ? roomWash(c, k(0.17, 0.12)) : "";
  const air = on ? litBy(lp, wash) : "";
  const pre = on || ["spot", "garland", "tree"].includes(t) ? "" : darkRoom(k);
  if (t === "floor") {
    o = place(() => sofaSvg(k, 236)) + pre + litBy(lp, roomWash(c, k(0.26, 0.19))) + (on ? litBy(p, `${glowSvg(356, 28, 220, c, k(0.85, 0.72), 120) + fadeSvg("M322 40H390L432 80H280Z", c, 0.65, 0.08)}<ellipse cx="356" cy="85" rx="110" ry="4.5" fill="${c}" opacity=".6"/>`) : shadowSvg(356, 20, k));
    return o + rectSvg(354.5, 38, 3, 40, m) + rectSvg(340, 77, 32, 3.5, m, 1.7) + lampshade(356, 4, 38, 64, 35, on, mixHex(c, "#ffb74d", 0.12), k);
  }
  if (t === "pendant") {
    return place(() => tableSvg(k)) + pre + air + pendant(x0, 6, p, k, 1.9);
  }
  if (t === "cluster") {
    return place(() => tableSvg(k)) + pre + pairs([[288, 8], [338, 20], [388, 8]]).map(([i, [x, y]]) => pendant(x, y, parts[i % parts.length], k, 1.15)).join("");
  }
  if (t === "ceiling") {
    o = place(() => sofaSvg(k, 300)) + pre + air + litBy(p, glowSvg(x0, 14, 190, c, k(0.95, 0.7), 95) + fadeSvg(`M${x0 - 48} 20H${x0 + 48}L${x0 + 104} 80H${x0 - 104}Z`, c, 0.55, 0.05));
    return o + rectSvg(x0 - 42, -10, 84, 16, m, 2) + rectSvg(x0 - 40, 1, 80, 1.2, mixHex(m, "#ffffff", 0.35), 0.6) +
      pathSvg(`M${x0 - 50} 6h100q-4 24 -50 24t-50 -24Z`, on ? pale : off, mixHex(off, "#5a3a10", 0.2), 1.4) + (on ? pathSvg(`M${x0 - 30} 10h60q-4 12 -30 12t-30 -12Z`, "#ffffff") : "") +
      pathSvg(`M${x0 - 46} 13q8 10 26 13`, "none", "#ffffff", 1.8, 'opacity=".8"') + pathSvg(`M${x0 - 50} 6h100`, "none", "#d9b45c", 2.2) +
      dotSvg(x0, 30.6, 2.2, "#d9b45c");
  }
  if (t === "chandelier") {
    o = place(() => tableSvg(k)) + pre + air + rectSvg(x0 - 1.2, -40, 2.4, 58, m);
    br = k("#b8862f", "#d3a24a");
    o += litBy(p, glowSvg(x0, 30, 140, c, k(0.85, 0.65), 75));
    o += pathSvg(`M${x0 - 62} 34Q${x0 - 56} 52 ${x0} 48Q${x0 + 56} 52 ${x0 + 62} 34M${x0 - 36} 32Q${x0 - 30} 46 ${x0} 44Q${x0 + 30} 46 ${x0 + 36} 32M${x0} 18V48`, "none", br, 3) +
      dotSvg(x0, 22, 6, br) + dotSvg(x0, 48, 4.5, br);
    o += [[-48, 50], [-22, 52], [22, 52], [48, 50]].map(([dx, y]) => pathSvg(`M${x0 + dx} ${y}l2.4 4.4l-2.4 4.4l-2.4 -4.4Z`, on ? mixHex(c, "#ffffff", 0.55) : k("#c6d2dd", "#77839a"))).join("");
    for (const [i, [dx, y]] of pairs([[-62, 34], [-36, 32], [0, 30], [36, 32], [62, 34]])) {
      o += rectSvg(x0 + dx - 3, y - 12, 6, 12, on || !k.n ? "#fffaf0" : off) + rectSvg(x0 + dx - 6, y - 1, 12, 3, br, 1.5) +
        litBy(p, glowSvg(x0 + dx, y - 17, 15, c, 0.95)) + (on ? `<path d="M${x0 + dx} ${y - 25}q6 7 0 13q-6 -6 0 -13Z" fill="${pale}" stroke="${c}" stroke-width="1.2">${lcTwinkle(moving, i * LC_LOOP / 5)}</path>` : "");
    }
    return o;
  }
  if (t === "desk") {
    o = place(() => decorSvg(k, "office", 0, undefined, null)) + (room ? muted(k, pathSvg("M326 60v20", "none", "#a57a4e", 3), k(0.45, 0.5)) : "") + muted(k, rectSvg(320, 56, 96, 4, "#c99a68", 1) + pathSvg("M410 60v20", "none", "#a57a4e", 3) + rectSvg(330, 48, 18, 3, "#4f86c6", 0.6) + rectSvg(332, 45, 15, 3, "#e2574c", 0.6) + rectSvg(331, 51, 18, 5, "#f2b03d", 0.6), k(0.45, 0.5)) +
      pre + air;
    o += litBy(p, fadeSvg("M366 24L330 34L286 57H398Z", c, 0.85, 0.25) + glowSvg(345, 34, 70, c, k(0.7, 0.6)));
    h = k("#d9483b", "#e2685c");
    return o + `<ellipse cx="389" cy="56.4" rx="20" ry="2.4" fill="#000" opacity=".2"/>` + rectSvg(372, 51, 34, 5.4, m, 2.6) +
      rectSvg(374, 51.8, 30, 1.4, mixHex(m, "#ffffff", 0.35), 0.7) + pathSvg("M389 51L402 30L372 14", "none", m, 3.6) +
      pathSvg("M390 47L401 30.4L376 17", "none", mixHex(m, "#ffffff", 0.4), 1) + pathSvg("M392 49L404 31", "none", "#aab4c1", 1.1, 'stroke-dasharray="1.4 1"') +
      dotSvg(402, 30, 4.6, m) + dotSvg(402, 30, 1.8, "#dfe5eb") + dotSvg(372, 14, 3.4, m) + dotSvg(372, 14, 1.3, "#dfe5eb") +
      '<g transform="rotate(-24 356 20)">' + pathSvg("M344 8h26q3 0 3 4l6 18h-44l6 -18q0 -4 3 -4Z", h) + pathSvg("M344 10q-4 8 -6.4 17", "none", mixHex(h, "#ffffff", 0.55), 2) +
      pathSvg("M335.6 27h42.8", "none", mixHex(h, "#000000", 0.25), 1.4) + seq(4).map((j) => rectSvg(350 + j * 4, 12, 1.8, 6, mixHex(h, "#000000", 0.3), 0.9)).join("") +
      `<ellipse cx="357" cy="30" rx="21" ry="5" fill="${on ? pale : off}"/></g>`;
  }
  if (t === "nightlight") {
    // On a bedside table, beside the bed
    o = place(() => decorSvg(k, "kids", -12)) + pre + litBy(p, roomWash(c, k(0.14, 0.1)) + glowSvg(x0, 30, 130, c, k(0.75, 0.65), 80));
    o += shadowSvg(x0, 34, k) + rectSvg(x0 - 32, 56, 64, 5, k("#c99a68", "#8a6642"), 1.5) + rectSvg(x0 - 28, 61, 56, 19, k("#b98655", "#76563a"), 1) + rectSvg(x0 - 24, 64, 48, 11, k("#c99a68", "#8a6642"), 1) + dotSvg(x0, 69.5, 1.8, "#e8c07a");
    return `${o}<svg x="${x0 - 32}" y="-6" width="64" height="64" viewBox="0 0 100 100" overflow="visible">${lcDefs(parts, nid)}${lcFixture(t, { parts, uid: nid, night: k.n, moving })}</svg>`;
  }
  if (t === "spot") {
    o = fadedIn([212, 252].map((x) => muted(k, pathSvg(`M${x} 80V60q9 -12 18 0t18 0t18 0V80Z`, "#5f9e58") + [8, 17, 26, 35, 46].map((q) => dotSvg(x + q, 62 + q % 3 * 4, 2.4, "#7fbe70")).join(""), k(0.25, 0.35))).join(""), 200, 236);
    o += litBy(p, fadeSvg("M394 64L376 56L292 0H372Z", c, 0.95, 0.25)) + pathSvg("M316 80V34q22 -40 44 0V80Z", on ? mixHex(k("#8fd069", "#7fc25a"), c, 0.12) : k("#7fb56b", "#28503f")) +
      litBy(p, glowSvg(338, 30, 60, mixHex(c, "#ffffff", 0.3), 0.75));
    return o + [[326, 40], [340, 32], [350, 46], [330, 56], [344, 62], [352, 70], [326, 70]].map(([q, w_]) => dotSvg(q, w_, 2.6, mixHex(k("#5f9e58", "#2f6a4c"), "#ffffff", 0.18), 'opacity=".7"')).join("") +
      rectSvg(320, 76, 36, 5, "#a5623c", 1) + pathSvg("M384 80q-16 5 -40 3", "none", "#2b3139", 1.4) + [374, 380, 396, 404].map((q) => tuftSvg(q, 81, k("#4d9438", "#4f9a6c"))).join("") +
      rectSvg(384, 66, 4, 14, m) + `<g transform="rotate(35 386 60)">${rectSvg(374, 50, 24, 17, m, 4)}${rectSvg(370, 48, 6, 21, on ? pale : off, 2)}</g>`;
  }
  if (["filament", "bulb"].includes(t)) {
    o = place(() => decorSvg(k, t === "bulb" ? "none" : "bedroom", -4, undefined, [344, 40, 70, 42])) + pre + air + litBy(p, glowSvg(x0, 44, 150, c, k(0.9, 0.7), 90));
    o += rectSvg(x0 - 1, -40, 2, 50, m) + rectSvg(x0 - 8, 9, 16, 13, t === "filament" ? k("#b8862f", "#d3a24a") : m, 3);
    gl = on ? mixHex(c, "#ffffff", 0.35) : k("#eef1f4", "#4a5160");
    o += pathSvg(`M${x0 - 7} 22q-17 9 -17 27a24 25 0 0 0 48 0q0 -18 -17 -27Z`, gl, mixHex(gl, on ? "#6b4a1a" : "#5b6778", 0.4), 1.6, `opacity="${t === "filament" ? 0.85 : 1}"`);
    if (t === "filament") {
      o += pathSvg(`M${x0 - 9} 60V38l5 14l4 -14l4 14l5 -14V60`, "none", on ? "#fff6d8" : k("#8d98a6", "#8592a5"), 2.6);
    } else {
      if (on) {
        o += dotSvg(x0, 48, 12, "#ffffff", 'opacity=".9"');
      } else {
        o += pathSvg(`M${x0 - 4} 28v14q-6 4 0 9q4 4 8 0q6 -5 0 -9v-14`, "none", "#aab4c1", 1.3);
      }
    }
    return o + pathSvg(`M${x0 - 19} 43q2 -10 10 -14`, "none", "#ffffff", 2.4, 'opacity=".85"') + dotSvg(x0 - 18, 50, 1.3, "#ffffff", 'opacity=".8"') +
      seq(3).map((j) => rectSvg(x0 - 8, 11.5 + j * 3.6, 16, 1.1, "#000000", 0.5, 'opacity=".22"')).join("");
  }
  if (t === "strip") {
    o = place(() => decorSvg(k, "none", -12, undefined, [342, 38, 92, 44])) + (room ? "" : plantSvg(k, 438)) + pre + rectSvg(262, 34, 160, 40, k("#2a323d", "#0c1118"), 3) +
      litBy(p, glowSvg(342, 36, 130, c, k(0.75, 0.75), 60)) + rectSvg(276, 8, 132, 56, k("#1d242e", "#0a0e14"), 3) + rectSvg(280, 12, 124, 48, on ? "#33475f" : k("#33404f", "#1a212b"), 1.5);
    if (on) {
      o += pathSvg("M280 48l28 -20l22 14l26 -22l48 30V60H280Z", "#4d6a8c") + rectSvg(272, 66, 140, 4, pale, 2) + litBy(p, fadeSvg("M272 70H412L430 80H254Z", c, 0.9, 0.2)) +
        sheenSvg(276, 8, 132, 56, 3, 0.08, 0.1);
    } else {
      o += rectSvg(272, 66, 140, 4, off, 2);
    }
    return o;
  }
  if (t === "garland") {
    many = parts.length > 1 || p.festive;
    f = whiteOf(k);
    g = edgeOf(k);
    o = place(() => decorSvg(k, "d_room", -6, undefined, null)) + (room ? "" : plantSvg(k, 434)) + rectSvg(286, 2, 122, 68, g, 2) + rectSvg(287, 3, 120, 66, f, 2) +
      outdoorsView(293, 9, 51, 54, k) + outdoorsView(350, 9, 51, 54, k) + rectSvg(280, 70, 134, 5, f, 1) + rectSvg(280, 74, 134, 1.4, g) +
      dotSvg(302, 68, 2.6, "#ff8a5c") + rectSvg(299, 66, 6, 5, "#d0744a", 0.8) + rectSvg(384, 64, 5, 7, "#f6efe2", 0.6) +
      pathSvg("M386.4 64v-3", "none", "#ff9f2e", 1.3);
    if (on) {
      o += litBy(lp, glowSvg(346, 24, 120, many ? "#ffd98a" : c, k(0.35, 0.4), 50));
    }
    o += pathSvg("M280 5Q347 58 414 5", "none", k("#2f5d3a", "#6fae7c"), 2.4);
    for (const i of seq(9)) {
      x = 286 + i * 15.2;
      s_ = (x - 280) / 134;
      y = 5 + 2 * s_ * (1 - s_) * 53;
      q = parts[i % parts.length];
      b_ = many ? LC_FESTIVE[i % LC_FESTIVE.length] : q.color;
      o += litBy(q, glowSvg(x, y + 3, 13, b_, 0.95)) + `<circle cx="${x}" cy="${y + 3}" r="5.4" fill="${q.on ? b_ : mixHex(b_, k("#c9ccd2", "#4b5260"), 0.75)}">${q.on ? lcTwinkle(moving, i * LC_LOOP / 9) : ""}</circle>` +
        (q.on ? dotSvg(x - 1.4, y + 1.6, 1.7, "#ffffff") : "");
    }
    return o;
  }
  o = place(() => sofaSvg(k, 214)) + litBy(lp, roomWash("#ffd766", k(0.1, 0.07))) + shadowSvg(348, 34, k);
  return `${o}<svg x="299" y="-3" width="86" height="86" viewBox="0 0 100 100" overflow="visible">${lcDefs(parts, nid)}${lcFixture("tree", { parts: parts, uid: nid, night: k.n, moving: moving })}</svg>`;
};
