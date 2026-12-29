// ── Fixtures ─────────────────────────────────────────────────────────────────
// Each fixture is drawn in a 100 × 100 box, hanging from its top (y = 0) or standing on its bottom (y = 100). `parts`:
// one { on, color, level } per light it shows (a cluster's pendants, a garland's bulbs take them in turn). Its glows
// carry the class `glow` and the variable --lv (the brightness, 0 to 1), so that the slider lights them up live.
import { LC_FESTIVE, LC_LOOP, lcMix } from "./core.js";
import { LC_TREE_BULBS, LC_TREE_WIRE, lcTreeSvg } from "./tree.js";

export const lcGlow = (cx, cy, r, i, uid, part) =>
  part.on ? `<circle class="glow" cx="${cx}" cy="${cy}" r="${r}" fill="url(#lg${uid}-${i})" style="--lv:${part.level.toFixed(2)}"/>` : "";
export const lcDefs = (parts, uid) =>
  `<defs>${parts
    .map(
      (p, i) =>
        `<radialGradient id="lg${uid}-${i}"><stop offset="0" stop-color="${p.color}" stop-opacity=".9"/><stop offset=".45" stop-color="${p.color}" stop-opacity=".35"/><stop offset="1" stop-color="${p.color}" stop-opacity="0"/></radialGradient><linearGradient id="lc${uid}-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.color}" stop-opacity=".55"/><stop offset="1" stop-color="${p.color}" stop-opacity="0"/></linearGradient>`,
    )
    .join("")}</defs>`;
// A twinkle: the opacity of an element going down and up once per loop, from its own phase.
export const lcTwinkle = (moving, phase) =>
  moving ? `<animate attributeName="opacity" values="1;.35;1" dur="${LC_LOOP}s" begin="${phase.toFixed(2)}s" repeatCount="indefinite"/>` : "";

export const lcFixture = (kind, { parts, uid, night, moving, framed = false }) => {
  const p = (i) => parts[i % parts.length];
  const lit = (i, off = "#d9dde2") => (p(i).on ? p(i).color : off);
  const metal = night ? "#8c96a3" : "#6b6560";
  const shade = night ? "#2c2a28" : "#3f3a35";
  const cone = (i, d) => (p(i).on ? `<path class="glow" d="${d}" fill="url(#lc${uid}-${i})" style="--lv:${p(i).level.toFixed(2)}"/>` : "");
  switch (kind) {
    case "filament":
      return `${lcGlow(50, 62, 48, 0, uid, p(0))}<path d="M50 0V36" stroke="${metal}" stroke-width="1.6"/><rect x="44" y="34" width="12" height="10" rx="2" fill="#b08a4a"/>
        <circle cx="50" cy="62" r="17" fill="${p(0).on ? lcMix(p(0).color, "#ffffff", 0.35) : "#eef1f4"}" fill-opacity=".85" stroke="#c9b48a" stroke-width="1.4"/>
        <path d="M44 66l2-9 2 9 2-9 2 9 2-9 2 9" stroke="${p(0).on ? "#ffb347" : "#b9a07a"}" stroke-width="1.4" fill="none"/>`;
    case "pendant":
      return `${cone(0, "M28 52L6 100H94L72 52Z")}${lcGlow(50, 54, 30, 0, uid, p(0))}<path d="M50 0V30" stroke="${metal}" stroke-width="1.6"/>
        <path d="M24 52Q24 28 50 28Q76 28 76 52Z" fill="${shade}"/><ellipse cx="50" cy="52" rx="12" ry="4" fill="${lit(0)}"/>`;
    case "cluster":
      return [
        [24, 44, 0],
        [50, 62, 1],
        [76, 36, 2],
      ]
        .map(
          ([x, y, i]) =>
            `${lcGlow(x, y + 6, 22, i % parts.length, uid, p(i))}<path d="M${x} 0V${y - 8}" stroke="${metal}" stroke-width="1.4"/><path d="M${x - 11} ${y + 4}a11 11 0 0 1 22 0z" fill="${shade}"/><circle cx="${x}" cy="${y + 5}" r="5" fill="${lit(i)}"/>`,
        )
        .join("");
    case "chandelier": {
      const arms = [18, 34, 66, 82]
        .map((x) => `<path d="M50 32Q${x} 52 ${x} 42" stroke="${night ? "#b9a07a" : "#a8874f"}" stroke-width="2" fill="none"/>`)
        .join("");
      const candles = [18, 34, 50, 66, 82]
        .map((x, k) => {
          const y = x === 50 ? 26 : 34;
          const flame = p(0).on ? `<ellipse cx="${x}" cy="${y - 4}" rx="2.6" ry="4.2" fill="${lcMix(p(0).color, "#ffffff", 0.7)}">${lcTwinkle(moving, (k * LC_LOOP) / 5)}</ellipse>` : "";
          return `<rect x="${x - 2.5}" y="${y}" width="5" height="9" rx="1" fill="#f6f1e6"/>${flame}`;
        })
        .join("");
      const drops = [26, 42, 58, 74].map((x) => `<path d="M${x} 50l2 4-2 4-2-4z" fill="${p(0).on ? lcMix(p(0).color, "#ffffff", 0.5) : "#d9e2ea"}" opacity=".9"/>`).join("");
      return `${lcGlow(50, 36, 50, 0, uid, p(0))}<path d="M50 0V24" stroke="${metal}" stroke-width="2"/><circle cx="50" cy="30" r="5" fill="#a8874f"/>${arms}${candles}${drops}`;
    }
    case "ceiling":
      return `${cone(0, "M22 12L2 100H98L78 12Z")}${lcGlow(50, 14, 40, 0, uid, p(0))}<path d="M18 0h64v4q0 12-32 12T18 4z" fill="${night ? "#d5dbe1" : "#f6f7f9"}" stroke="#c9d1d8"/>
        <path d="M24 6q26 12 52 0" stroke="${lit(0, "#e3e7ec")}" stroke-width="3" fill="none"/>`;
    case "floor":
      return `${lcGlow(50, 24, 46, 0, uid, p(0))}<ellipse cx="50" cy="98" rx="14" ry="3" fill="${shade}"/><path d="M50 98V34" stroke="${shade}" stroke-width="2.6"/>
        <path d="M32 8h36l9 28H23z" fill="${p(0).on ? lcMix(p(0).color, "#fff8ec", 0.45) : "#f3ede2"}" stroke="#d9cbb5"/><path d="M28 34h44" stroke="${lit(0, "#d9cbb5")}" stroke-width="2"/>`;
    case "desk":
      return `${cone(0, "M70 56L56 100H100L94 54Z")}${lcGlow(78, 54, 30, 0, uid, p(0))}<ellipse cx="26" cy="98" rx="15" ry="3" fill="${shade}"/>
        <path d="M26 96L38 58L66 40" stroke="${shade}" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="38" cy="58" r="3.4" fill="${metal}"/>
        <path d="M62 34L88 46L80 60L56 46Z" fill="${shade}"/><path d="M70 56L86 52" stroke="${lit(0, "#59616b")}" stroke-width="3" stroke-linecap="round"/>`;
    case "nightlight": {
      // A sleeping moon on its wooden foot, a star beside it
      const moon = "M58 14A34 34 0 1 0 84 62A28 28 0 1 1 58 14Z";
      // Unlit on a dark card, it must not shine
      const body = p(0).on ? lcMix(p(0).color, "#ffffff", 0.45) : night ? "#56606f" : "#e9ecf1";
      const line = p(0).on ? lcMix(p(0).color, "#5a3a10", 0.45) : night ? "#8792a3" : "#9aa5b3";
      return `${lcGlow(46, 50, 50, 0, uid, p(0))}<ellipse cx="50" cy="98.5" rx="28" ry="2.5" fill="#000" opacity=".16"/><rect x="26" y="86" width="48" height="12" rx="6" fill="${night ? "#8a6642" : "#c0905e"}"/><rect x="30" y="88" width="40" height="2" rx="1" fill="#ffffff" opacity=".35"/>
        <path d="M44 78h18l3 10H41z" fill="${night ? "#74553a" : "#a87a4c"}"/><path d="${moon}" fill="${body}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M23 52q4 4 8 1M27 66q4 3 7-1" stroke="${line}" stroke-width="2.2" stroke-linecap="round" fill="none"/>
        <path d="M70 30l2.600 5.300 5.900.9-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.300-4.100 5.900-.9z" fill="${p(0).on ? lcMix(p(0).color, "#ffffff", 0.7) : night ? "#56606f" : "#d3d9e0"}" stroke="${line}" stroke-width="1" stroke-linejoin="round">${p(0).on ? lcTwinkle(moving, 0) : ""}</path>`;
    }
    case "spot":
      return `${cone(0, "M44 62L0 0H52L58 58Z")}${lcGlow(48, 60, 22, 0, uid, p(0))}<path d="M46 100V78h8v22" fill="${shade}"/>
        <rect x="38" y="58" width="22" height="14" rx="3" fill="${shade}" transform="rotate(-35 49 65)"/><ellipse cx="42" cy="58" rx="4" ry="7" fill="${lit(0, "#59616b")}" transform="rotate(-35 42 58)"/>
        <path d="M20 100q4-12 8 0M30 100q3-9 6 0M62 100q4-12 8 0M74 100q3-8 6 0" stroke="#5f9e55" stroke-width="2.4" fill="none"/>`;
    case "tree": {
      // 200 × 300, standing on the box's bottom. Its bulbs have no halo: rays in their colour light the needles around.
      const multi = parts.length > 1 || p(0).festive;
      const ray = (a, r) => `${(r * Math.cos(a)).toFixed(1)} ${(r * 1.1 * Math.sin(a)).toFixed(1)}`;
      const rays = Array.from({ length: 9 }, (_, j) => (Math.PI * 2 * j) / 9 + 0.2)
        .map((a, j) => `M${ray(a, 6)}L${ray(a, j % 2 ? 9.2 : 8)}`)
        .join("");
      const glass = "M0 -5.5q4.6 3.4 4 7.6q-1.2 3.7-4 5q-2.8-1.3-4-5q-.6-4.2 4-7.600z";
      const flash = "M0 -15L1.5 -1.5L13 0L1.5 1.5L0 15L-1.5 1.5L-13 0L-1.5 -1.5z";
      const bulbs = LC_TREE_BULBS.map(([x, y], k) => {
        const { on, color, level } = p(k);
        const c = multi ? LC_FESTIVE[k % LC_FESTIVE.length] : color;
        // Scattered over the tree, a third of them twice as fast: each bulb swells, and a star of light flashes from it.
        const dur = k % 3 ? LC_LOOP : LC_LOOP / 2;
        const twinkle = (values, times) =>
          moving ? `<animate attributeName="opacity" values="${values}" keyTimes="${times}" dur="${dur}s" begin="-${((((k * 7) % 20) / 20) * dur).toFixed(2)}s" repeatCount="indefinite"/>` : "";
        const lv = `style="--lv:${level.toFixed(2)}"`;
        return `<g transform="translate(${x} ${y}) scale(1.55)">${
          on
            ? `<g><path class="glow" d="${rays}" stroke="${c}" stroke-width="1.5" stroke-linecap="round" ${lv}/><path d="${glass}" fill="${c}"/><path d="M0 0v2" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>${twinkle("1;.3;1", "0;.5;1")}</g><g opacity="${k % 3 ? 0 : 1}"><path class="glow" d="${flash}" fill="${lcMix(c, "#ffffff", 0.72)}" ${lv}/>${twinkle("1;0;0;1", "0;.22;.78;1")}</g>`
            : `<path d="${glass}" fill="#7d8790"/>`
        }</g>`;
      }).join("");
      const facets = ["M100 18L100 0L105.3 11.7ZM100 18L118 13L108.5 21.6ZM100 18L111.2 34L100 27.6ZM100 18L88.8 34L91.5 21.6ZM100 18L82 13L94.7 11.7Z", "M100 18L105.3 11.7L118 13ZM100 18L108.5 21.6L111.2 34ZM100 18L100 27.6L88.8 34ZM100 18L91.5 21.6L82 13ZM100 18L94.7 11.7L100 0Z"];
      const sparkles = p(0).on ? `<path class="glow" d="M80 0q.7 4.3 5 5q-4.3.7-5 5q-.7-4.3-5-5q4.3-.7 5-5zM121 2q.6 3.4 4 4q-3.4.6-4 4q-.6-3.4-4-4q3.4-.6 4-4zM118 27q.4 2.6 3 3q-2.6.4-3 3q-.4-2.6-3-3q2.6-.4 3-3z" fill="#ffd34d" style="--lv:${p(0).level.toFixed(2)}"/>` : "";
      return `<g transform="translate(16.7 0) scale(.3333)"${parts.some((x) => x.on) ? "" : ' opacity=".6"'}>${lcTreeSvg(uid)}<path d="${LC_TREE_WIRE}" stroke="#05170b" stroke-width="3" stroke-linejoin="round" fill="none"/><path d="${LC_TREE_WIRE}" stroke="#a9cfae" stroke-width="1.1" stroke-linejoin="round" fill="none"/>${bulbs}${sparkles}<path d="M100 0L105.3 11.7L118 13L108.5 21.6L111.2 34L100 27.6L88.8 34L91.5 21.6L82 13L94.7 11.7Z" fill="${p(0).on ? "#ffd34d" : "#c9b48a"}" stroke="#a86f00" stroke-width=".8"/>
        <path d="${facets[0]}" fill="#ffffff" opacity=".35"/><path d="${facets[1]}" fill="#b07a00" opacity=".3"/></g>`;
    }
    case "garland": {
      const xs = [4, 15, 26, 37, 48, 59, 70, 81, 92];
      const y = (x) => 14 + 12 * Math.sin((x / 100) * Math.PI * 2) ** 2;
      const multi = parts.length > 1 || p(0).festive;
      const bulbs = xs
        .map((x, k) => {
          const on = p(k).on;
          const c = multi ? LC_FESTIVE[k % LC_FESTIVE.length] : p(k).color;
          const glow = on ? `<circle class="glow" cx="${x}" cy="${y(x) + 4}" r="9" fill="${c}" fill-opacity=".22" style="--lv:${p(k).level.toFixed(2)}"/>` : "";
          return `${glow}<path d="M${x} ${y(x)}v2" stroke="#4a4440" stroke-width="1.2"/><ellipse cx="${x}" cy="${y(x) + 5}" rx="2.6" ry="3.6" fill="${on ? c : "#c9d1d8"}">${on ? lcTwinkle(moving, (k * LC_LOOP) / xs.length) : ""}</ellipse>`;
        })
        .join("");
      // On its own (the big fixture, a group's tile), the garland hangs across a window; the banner has its own.
      const pane = night ? "#0d1a30" : "#cfe3f5";
      const win = framed ? `<rect x="2" y="6" width="96" height="90" rx="2" fill="${pane}" stroke="${night ? "#3a3632" : "#ffffff"}" stroke-width="3"/><path d="M50 6v90M2 51h96" stroke="${night ? "#3a3632" : "#ffffff"}" stroke-width="2"/>` : "";
      return `${win}<path d="${xs.map((x, k) => `${k ? "L" : "M"}${x} ${y(x).toFixed(1)}`).join("")}" stroke="#4a4440" stroke-width="1.2" fill="none"/>${bulbs}`;
    }
    case "strip":
      return `${p(0).on ? `<ellipse class="glow" cx="50" cy="64" rx="52" ry="26" fill="url(#lg${uid}-0)" style="--lv:${p(0).level.toFixed(2)}"/>` : ""}
        <rect x="6" y="70" width="88" height="7" rx="1" fill="${night ? "#5a4636" : "#b98a5e"}"/><rect x="9" y="77" width="82" height="2.4" rx="1.2" fill="${lit(0, "#9aa3ae")}"/>
        <rect x="16" y="56" width="20" height="14" rx="1" fill="${shade}"/><rect x="62" y="60" width="10" height="10" rx="5" fill="#7fb47a"/><path d="M67 60c-6-8-2-14 0-16 2 2 6 8 0 16z" fill="#6fae6a"/>`;
    default:
      return `${lcGlow(50, 62, 48, 0, uid, p(0))}<path d="M50 0V34" stroke="${metal}" stroke-width="1.6"/><rect x="44" y="34" width="12" height="9" rx="2" fill="${shade}"/>
        <path d="M45 43h10v3c7 3 11 9 11 16a16 16 0 1 1-32 0c0-7 4-13 11-16z" fill="${p(0).on ? lcMix(p(0).color, "#ffffff", 0.75) : "#eef1f4"}" stroke="#c9d1d8"/>
        ${p(0).on ? `<circle cx="50" cy="62" r="8" fill="#ffffff" opacity=".7"/>` : ""}`;
  }
};
