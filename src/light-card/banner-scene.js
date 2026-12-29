// ---------------------------------------------------------------------------
// The banner of a light: its wall, its floor, its fixture and what it lights
// ---------------------------------------------------------------------------
import { fixtureScene, roomDecor } from "./scene-fixtures.js";
import { decorSvg } from "./scene-furniture.js";
import { WALLS, countIds, floorSvg, scenePalette, wallSvg } from "./scene-kit.js";

// The wall behind each fixture.
export const LC_PLACES = { floor: "warm", pendant: "warm", cluster: "warm", chandelier: "warm", ceiling: "peach", desk: "ice", nightlight: "lilac", bulb: "warm", filament: "peach", strip: "lilac", garland: "warm", tree: "warm", spot: "sky" };

// The wall and the floor of each room, when the light is in one.
const LC_ROOM_PLACES = {
  none: ["warm", "parquet"],
  living: ["warm", "parquet"],
  kitchen: ["cool", "tiles"],
  dining: ["peach", "parquet"],
  bedroom: ["lilac", "parquet"],
  kids: ["peach", "parquet"],
  bathroom: ["aqua", "tiles"],
  toilets: ["mint", "tiles"],
  hallway: ["hall", "parquet"],
  entry: ["warm", "tiles"],
  office: ["ice", "parquet"],
  laundry: ["cool", "tiles"],
  loggia: ["deck", "deck"],
  garage: ["ice", "concrete"],
  nursery: ["mint", "parquet"],
  teen: ["ice", "parquet"],
  guest: ["warm", "parquet"],
  cinema: ["lilac", "parquet"],
  gym: ["aqua", "concrete"],
  games: ["peach", "parquet"],
  workshop: ["hall", "concrete"],
  cellar: ["stone", "concrete"],
  attic: ["attic", "parquet"],
  veranda: ["deck", "tiles"],
  terrace: ["deck", "deck"],
  garden: ["deck", "lawn"],
  pool: ["deck", "concrete"],
};
const LC_FLOORS = { parquet: "warm", tiles: "cool", concrete: "front", deck: "deck", lawn: "sky" };

// The walls are the same whatever the light does: drawn once by place, day and night.
const drawnWalls = new Map();
const lcWalls = (place, ground, k) => {
  const key = `${place} ${ground} ${k.n}`;
  if (!drawnWalls.has(key)) {
    countIds("w");
    drawnWalls.set(key, tidyNumbers(wallSvg(k, place) + floorSvg(k, ground)));
  }
  return drawnWalls.get(key);
};

// Half a hundredth of a pixel is enough.
const tidyNumbers = (svg) => svg.replace(/-?\d*\.\d{3,}/g, (v) => String(Number(Number(v).toFixed(2))));

// The whole banner as one picture, right-aligned whatever the card's width: the light fills the room from wall to wall.
// The fixture stands on a `.stage`, smaller on a narrow card. No light chosen yet: the room alone.
// `room`: the room of the light, null for the place that suits its fixture; a garden spotlight stays in the garden.
export const lcScene = ({ kind, parts, night, uid, animate, label, room = null }) => {
  const known = kind === "spot" ? null : LC_ROOM_PLACES[room];
  const place = known ? known[0] : LC_PLACES[kind] || "warm";
  const ground = known ? LC_FLOORS[known[1]] : place;
  const k = scenePalette([...WALLS[place].slice(0, 2), ...WALLS[ground].slice(2)], night);
  const walls = lcWalls(place, ground, k);
  countIds("s");
  const art = parts ? fixtureScene(k, kind, parts, animate && parts.some((p) => p.on), uid, known ? room : null) : known ? roomDecor(k, room) : decorSvg(k, "living", -4);
  return `<svg class="room" width="100%" height="90" role="img" aria-label="${label}"><svg x="100%" overflow="visible"><g transform="translate(-456 0)">${walls}<g class="stage">${tidyNumbers(art)}</g></g></svg></svg>`;
};
