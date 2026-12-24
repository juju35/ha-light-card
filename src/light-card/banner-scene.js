// ---------------------------------------------------------------------------
// The banner of a light: its wall, its floor, its fixture and what it lights
// ---------------------------------------------------------------------------
import { fixtureScene } from "./scene-fixtures.js";
import { decorSvg } from "./scene-furniture.js";
import { WALLS, countIds, floorSvg, scenePalette, wallSvg } from "./scene-kit.js";

// The wall behind each fixture.
export const LC_PLACES = { floor: "warm", pendant: "warm", cluster: "warm", chandelier: "warm", ceiling: "peach", desk: "ice", bulb: "warm", filament: "peach", strip: "lilac", garland: "warm", tree: "warm", spot: "sky" };

// The walls are the same whatever the light does: drawn once by place, day and night.
const drawnWalls = new Map();
const lcWalls = (place, k) => {
  const key = `${place} ${k.n}`;
  if (!drawnWalls.has(key)) {
    countIds("w");
    drawnWalls.set(key, tidyNumbers(wallSvg(k, place) + floorSvg(k, place)));
  }
  return drawnWalls.get(key);
};

// Half a hundredth of a pixel is enough.
const tidyNumbers = (svg) => svg.replace(/-?\d*\.\d{3,}/g, (v) => String(Number(Number(v).toFixed(2))));

// The whole banner as one picture, right-aligned whatever the card's width: the light fills the room from wall to wall.
// The fixture stands on a `.stage`, smaller on a narrow card. No light chosen yet: the room alone.
export const lcScene = ({ kind, parts, night, uid, animate, label }) => {
  const place = LC_PLACES[kind] || "warm";
  const k = scenePalette(WALLS[place], night);
  const walls = lcWalls(place, k);
  countIds("s");
  const art = parts ? fixtureScene(k, kind, parts, animate && parts.some((p) => p.on), uid) : decorSvg(k, "living", -4);
  return `<svg class="room" width="100%" height="90" role="img" aria-label="${label}"><svg x="100%" overflow="visible"><g transform="translate(-456 0)">${walls}<g class="stage">${tidyNumbers(art)}</g></g></svg></svg>`;
};
