/**
 * Hintergrund-Prozess für die Vektor-Kunst: lädt die Symbol-Positionen, wählt die Objekte im
 * Kartenausschnitt, lässt hires_art.js und hires_small.js die Polygone zeichnen und zerlegt sie in
 * Dreiecke. Die fertigen Puffer gehen ohne Kopie an hires_layer.js, die Oberfläche bleibt frei.
 *
 * Eingang: { type: "init", origin, peaks, labels, cities } | { type: "build", id, quick, box: [x0, y0, x1, y1], zoom, tower, day, k }
 *          quick = kleinerer Kasten ohne Rand, der vorab fertig wird, oder nichts
 *        | { type: "stamps", style } | { type: "cover" } (nur Schaukasten: Sichtbarkeit der Entdeckungen)
 * Ausgang: { type: "places", url, count, extents, details, dayEdges } | { type: "ready", count }
 *        | { type: "labels", cities, rivers, spots } (fester Platz jeder Schrift, hires_labels.js)
 *        | { type: "stamps", style, url, images } (Übersichts-Bilder, siehe hires_stamps.js)
 *        | { type: "cover", rows: [{ id, seen, by, place, mountain }] } (mountain = Abstand zum nächsten Berg)
 *        | { type: "built", id, box, verts, index, features, ms } | { type: "error", message }
 */

import { dataToLngLat, lngLatToData } from "./proj.js";
import { BARAD_DUR_POS, buildHero, buildObject, hashXY, isVectorSprite, MOUNT_DOOM_CRATER, MTN_FOOT, TONE } from "./hires_art.js";
import { loadRegions, paletteRow, regionOf, rowAt } from "./regions.js";
import { offset } from "./hires_kit.js";
import { triangulate } from "./triangulate.js";
import { buildPlace, isPlace, placeBox, placeExtents, placeFrames, placeHits } from "./hires_places.js";
import { buildSmall, duneWind, isSmallSprite } from "./hires_small.js";
import { ELVEN_WIDTH, isElven } from "./hires_elves.js";
import { folkVillage } from "./hires_peoples.js";
import { DETAILS, SCATTER, SMALL_BY_AREA } from "./areas/index.js";
import { areaAt } from "./areas/list.js";
import { clearedBy, detailBox, detailHits, detailObjects, inDays, loadGround, scatterObjects, STAGE_ZOOM } from "./hires_details.js";
import { visibility } from "./hires_cover.js";
import { growForest } from "./hires_forest.js";
import { chooseLooks, paintLooks } from "./hires_stamps.js";
import { rangeAt } from "./ranges.js";
import { shoreShift } from "./shore.js";
import { roadObjects, readRoads } from "./hires_roads.js";
import { placeLabels } from "./hires_labels.js";
import { shipObjects } from "./hires_ships.js";

const CELL = 96;
const BRIDGE_SORT = 7000; // Brücken liegen über den Wegen (hires_roads.js), beides über Feldern
const WASTE_RADIUS = 60; // Umkreis um Mordor-Symbole, in dem nichts Grünes wächst
/** Der Dunkle Turm braucht freien Himmel: Kasten, in dem keine Berge stehen. */
const TOWER_SKY = [BARAD_DUR_POS[0] - 24, BARAD_DUR_POS[1] - 48, BARAD_DUR_POS[0] + 24, BARAD_DUR_POS[1] + 16];
/**
 * Ergänzte Berge, wo der Mod eine Lücke lässt: [x, Fuß, Höhe] in Daten-Pixeln. Das Morgultal ist ein enger Einschnitt
 * im Schattengebirge, der Weg darin bleibt frei: Die Nordwand steht hinter ihm, die Südwand mit den Gipfeln darunter.
 */
const EXTRA_MOUNTAINS = [
  [4184, 1845, 15], [4191, 1850, 18], [4216, 1846, 20], [4224, 1843, 22], [4245, 1846, 19], [4252, 1843, 15], // Nordwand
  [4183, 1879, 14], [4192, 1877, 17], [4212, 1882, 12], [4227, 1874, 17], [4238, 1880, 14], [4250, 1882, 15], [4262, 1876, 15], // Südwand
  [4257, 1849, 14], [4267, 1867, 14], // Riegel nach Gorgoroth, dazwischen führt der Pfad hinaus
];
const mountainFeature = ([x, foot, tall], i) => {
  const scale = tall / 34.2, y = foot - 38 * scale * MTN_FOOT;
  return { type: "Feature", geometry: { type: "Point", coordinates: dataToLngLat(x, y) }, properties: { sprite: `mtn_mordor_${(i * 3) % 8}`, cat: "mountain", tier: 1, min_zoom_k: 0.75, max_zoom_k: 12, scale, priority: 64, sort_key: 20000 + Math.round(foot) } };
};
/** Höhenzüge, die einen Namen tragen, im Mod aber flach sind: [x, y, Maßstab] in Daten-Pixeln. */
const EXTRA_HILLS = [
  [3322, 1030, 1], [3307, 1021, 1.15], [3318, 1008, 1.2], [3303, 996, 1], [3316, 984, 1.25], [3304, 970, 1.1], [3314, 957, 0.95], [3302, 945, 0.85], // Wetterberge
  [3136, 1052, 0.85], [3158, 1056, 0.95], [3145, 1090, 0.9], [3168, 1088, 1], [3186, 1074, 0.8], [3126, 1084, 0.75], // Hügelgräberhöhen
  [2884, 1044, 0.85], [2876, 1058, 0.75], [2930, 1038, 0.75], // Weiße Höhen
  [3040, 1070, 0.75], [3052, 1079, 0.8], [3010, 1088, 0.75], [3030, 1112, 0.8], // Grüne Hügel
  [3494, 984, 0.95], [3484, 996, 0.85], [3542, 976, 1.05], [3560, 984, 0.9], [3500, 1014, 0.9], [3536, 1016, 1.05], [3556, 1006, 0.9], // Trollhöhen
  [3392, 1918, 1], [3408, 1910, 1.15], [3426, 1908, 1.2], [3444, 1914, 1.05], [3400, 1946, 0.95], [3420, 1950, 1.1], [3440, 1944, 1], [3460, 1930, 0.9], // Pinnath Gelin
  [4140, 1910, 0.85], [4156, 1905, 1.05], [4146, 1938, 0.9], [4163, 1941, 1], [4153, 1950, 0.85], // Emyn Arnen
];
const hillFeature = ([x, y, scale], i) => (
  { type: "Feature", geometry: { type: "Point", coordinates: dataToLngLat(x, y) }, properties: { sprite: `hill_${(i * 3) % 8}`, cat: "terrain", tier: 1, min_zoom_k: 0.75, max_zoom_k: 12, scale, green: true, priority: 36, sort_key: 20000 + Math.round(y) } });
/** Was unmittelbar hinter und neben einem Ort nur stört. Bäume weichen knapp, Netze und Trümmer weit. */
const NOISY = [[/^(tree|dead_tree|bush|detail_tall_pine|detail_.*tree)/, 1.12], [/^(spiderweb|ruin_)/, 2.7], [/^(marsh_|rock|mordor_|orc_camp|hill)/, 1.55]];
/** Schlachtebenen, auf denen kein Laub steht: [x, y, rx, ry]. Einzelne Bäume bleiben als tote Stämme. */
const DEAD_LANDS = [[4392, 1622, 180, 86]];
const MAX_OBJECTS = 40000;
/** Liegt flach am Boden. Alles andere steht aufrecht und wird nach seinem Fußpunkt gestapelt. */
const FLAT = /^(field_patch|vineyard|marsh|dune|ice_floe|oasis|mordor_|detail_stone_bridge|grass)/;
const footDy = (sprite, h) => (/^(mtn_|detail_alpine)/.test(sprite) ? h * MTN_FOOT : /^(hill|desert_mesa)/.test(sprite) ? h * 0.38 : /tree|pine|oak|mallorn/.test(sprite) ? h * 0.45 : 3);
/** Schatten, Nebel und Glut haben nie einen harten Rand. */
const SOFT_TONES = new Set([TONE.SHADOW, TONE.MIST, TONE.GLOW, TONE.SMOKE]);
const SOFT = { soft: true };
const VERTEX_BYTES = 16; // x, y, dann Ton, Stufe, Deckkraft, Abstand über dem Fuß, Farbzeile
const KEEP_PARTS = 100000; // so viele fertige Flächen bleiben für den nächsten Ausschnitt liegen
const FOOT_STEPS = 40; // Stufen je Auslauf-Länge, der Shader rechnet damit zurück
const scratch = new Uint32Array(4096);
const grid = new Map();
let looks = [];         // Vertreter für die Übersichts-Bilder
let overviewUrl = null; // Symbol-Daten, die auf diese Bilder zeigen
const cellKey = (cx, cy) => cx * 4096 + cy;

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} für ${url}`);
  return res.json();
}

function toBlobUrl(features) {
  return URL.createObjectURL(new Blob([JSON.stringify({ type: "FeatureCollection", features })], { type: "application/json" }));
}

async function init(origin, peaks, names) {
  const [, ground, dims, roads, ...files] = await Promise.all([
    loadRegions(),
    loadGround(`${origin}/data/ground.bin`),
    getJSON(`${origin}/sprites/papier/sprite@2x.json`), // Maße sind in allen Stilen gleich
    getJSON(`${origin}/data/roads.geojson`),
    getJSON(`${origin}/data/symbols.geojson`),
    getJSON(`${origin}/data/symbols_detail.geojson`),
  ]);
  const mordor = [];
  const dunes = [];
  const objects = [];
  const places = [];
  const heroes = {}; // Platz für die Schrift über und unter den großen Bergen
  const cleared = clearedBy(DETAILS);
  const gone = new Set();
  files[0].features.push(...EXTRA_MOUNTAINS.map(mountainFeature), ...EXTRA_HILLS.map(hillFeature));
  const all = files.flatMap((gj) => gj.features);
  const crowds = crowding(all);
  const settled = movedPlaces(all); // Orte, die ans Ufer gerückt sind
  for (const f of all) {
    const p = f.properties;
    const [x, y] = lngLatToData(...f.geometry.coordinates);
    if (/^(mtn_mordor|mordor_)/.test(p.sprite)) {
      mordor.push([x, y]);
    }
    if (/^dune/.test(p.sprite)) dunes.push([x, y]);
    if (isPlace(p)) {
      const [dx, dy] = shoreShift(p.name_en);
      places.push({ f, x: x + dx, y: y + dy, scale: p.scale, props: p, moved: Boolean(dx || dy) });
    }
    if (p.sprite === "mtn_volcano" && p.name_de) heroes[p.name_de] = { up: y - MOUNT_DOOM_CRATER[1] + 3, down: -4 };
    const dim = dims[p.sprite];
    const small = isSmallSprite(p.sprite);
    if (!dim || !(small || isVectorSprite(p.sprite))) continue;
    const size = (p.scale || 1) / (dim.pixelRatio || 2);
    let sprite = folkVillage(x, y, p.sprite);
    if (/^(tree_|bush|grass)/.test(sprite) && DEAD_LANDS.some(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry) < 1)) {
      if (hashXY(x, y) % 4 || sprite.startsWith("grass")) { gone.add(f); continue; }
      sprite = `dead_tree_${1 + (hashXY(x, y) >> 3) % 2}`;
    }
    const elven = isElven(sprite); // wer hier wirklich wohnt
    if (p.cat === "hero_mountain" && p.name_de) heroes[p.name_de] = { up: dim.height * size * 0.5 + 2, down: 3 };
    if (/^(village|elven)/.test(p.sprite) && settled.some(({ box: [x0, y0, x1, y1] }) => x > x0 && x < x1 && y > y0 && y < y1)) { gone.add(f); continue; }
    if (crowds(x, y, p, dim.width * size, dim.height * size)) { gone.add(f); continue; }
    if (cleared({ x, y, sprite: p.sprite, w: dim.width * size, h: dim.height * size })) { gone.add(f); continue; }
    objects.push({
      f, x, y, small, elven, sprite, own: small ? SMALL_BY_AREA[areaAt(x, y)] : undefined, scale: p.scale, dir: p.dir, side: p.side, span: p.span, ring: p.ring, crop: p.crop, w: elven ? ELVEN_WIDTH : dim.width * size, h: dim.height * size,
      sort: Math.round(FLAT.test(p.sprite) ? y : 20000 + y + footDy(p.sprite, dim.height * size)), tier: p.tier, big: p.cat === "hero_mountain",
    });
  }
  places.sort((a, b) => a.y - b.y).forEach((q, rank) => objects.push({ ...q, sprite: q.props.sprite, tier: 0, draw: buildPlace, rank, sort: 60000 + rank * 8 }));
  for (const [x, y] of peaks) objects.push({ x, y, sprite: "icon_beacon_peak", tier: 0, draw: buildHero });
  const [vx, vy] = MOUNT_DOOM_CRATER;
  objects.push({ x: vx, y: vy, sprite: "mtn_volcano", tier: 0, draw: buildHero, volcano: true });
  objects.push({ x: BARAD_DUR_POS[0], y: BARAD_DUR_POS[1], sprite: "landmark_barad_dur", tier: 0, draw: buildHero, tower: true });
  const frames = placeFrames(places);
  for (const [name, { up, down }] of Object.entries(heroes)) frames[name] = [0, -up, 0, down, 0];
  for (const c of names.cities || []) if (c.kind === "beacon_peak") frames[c.name_de] = [0, -7, 0, 6.5, 0]; // Name auf die Flanke, der Holzstoß bleibt frei
  const extents = { ...placeExtents(places), ...heroes };
  postMessage({ type: "places", url: toBlobUrl([...placeHits(places), ...detailHits(DETAILS)]), count: places.length, details: DETAILS.length, dayEdges: DETAILS.flatMap((d) => d.days ?? []), extents, frames });
  settleMountains(objects.filter((o) => /^(mtn_|detail_alpine)/.test(o.sprite)), places);
  const close = (list, o, r) => list.some(([x, y]) => Math.abs(x - o.x) < r && Math.hypot(x - o.x, y - o.y) < r);
  if (ground) {
    const taken = occupied(objects, places), streu = scatterObjects(SCATTER, ground, taken);
    const crowded = occupied(streu.filter((o) => !o.d.under).map((o) => ({ ...o, w: (o.d.half ?? 2) * 2 * o.scale, h: (o.d.up ?? 3) * o.scale })), []);
    const free = (x, y, r) => [-r, 0, r].every((d) => ground(x + d, y) === 0) && !taken(x, y, r) && !crowded(x, y, r);
    for (const t of growForest(objects, free)) objects.push({ ...t, sort: Math.round(20000 + t.y + footDy(t.sprite, t.h)), late: 2 + t.stage });
    objects.push(...streu);
  } else if (SCATTER.length) console.warn("[hires_details] ground.bin fehlt, Streu-Elemente entfallen. Abhilfe: tools/web_export/export_ground.py");
  for (const o of objects) if (o.sprite === "detail_stone_bridge") o.sort = BRIDGE_SORT + Math.round(o.y);
  const ways = readRoads(roads.features);
  objects.push(...detailObjects(DETAILS), ...roadObjects(ways, ground), ...shipObjects());
  if (ground && names.labels) postMessage({ type: "labels", ...placeLabels({ ...names, objects, places: places.map(({ x, y, props }) => { const [dx, dy] = shoreShift(props.name_en), f = frames[props.name_de]; return [x - dx + f[0], y - dy + f[1], x - dx + f[2], y - dy + f[3]]; }), frames, ways, ground }) });
  for (const o of objects) {
    // Bäume bleiben grün: die stehen nicht in Mordor, sondern am Rand in Ithilien
    if (/^(hill|bush|grass|rock)/.test(o.sprite)) {
      o.wasteland = !o.f?.properties.green && close(mordor, o, WASTE_RADIUS); // Emyn Arnen bleibt grün
      o.arid = !o.wasteland && /^(hill|bush|grass)/.test(o.sprite) && close(dunes, o, WASTE_RADIUS);
    }
    if (/^marsh_\d/.test(o.sprite) && close(mordor, o, WASTE_RADIUS * 0.6)) continue; // keine Seerosen in Mordor
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(o);
  }
  for (const o of objects) o.row = rowAt(o.x, o.y);
  const overview = files[0].features.filter((f) => !gone.has(f));
  const inOverview = new Set(overview);
  looks = chooseLooks(objects.filter((o) => o.f && inOverview.has(o.f)), lookGroup);
  const drawn = new Map(objects.filter((o) => o.look).map((o) => [o.f, o]));
  overviewUrl = toBlobUrl(overview.map((f) => {
    const o = drawn.get(f);
    return o ? { ...f, geometry: o.moved ? { type: "Point", coordinates: dataToLngLat(o.x, o.y) } : f.geometry, properties: { ...f.properties, sprite: o.look.lookId, scale: o.scale / o.look.scale, sort_key: o.sort } } : f;
  }));
  postMessage({ type: "ready", count: objects.length });
}

/** Drängt sich ein Symbol so dicht hinter oder neben einen benannten Ort, dass man ihn schlechter erkennt? */
function crowding(features) {
  const cells = new Map();
  for (const f of features) {
    if (!isPlace(f.properties)) continue;
    const [x, y] = lngLatToData(...f.geometry.coordinates), [dx, dy] = shoreShift(f.properties.name_en), box = placeBox(f.properties, x + dx, y + dy);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const k = cellKey(Math.floor(x / CELL) + i, Math.floor(y / CELL) + j);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(box);
    }
  }
  const [tx0, ty0, tx1, ty1] = TOWER_SKY;
  return (x, y, p, w, h) => {
    if (p.name_de && p.name_de !== "Dol Guldur" || isPlace(p)) return false; // Ruinen eines Ortes gehören dazu, nur vor Dol Guldur stehen helle Elbenbögen falsch
    if (/^mtn_/.test(p.sprite)) return x + w * 0.4 > tx0 && x - w * 0.4 < tx1 && y + h * 0.4 > ty0 && y - h * 0.4 < ty1;
    const reach = NOISY.find(([kind]) => kind.test(p.sprite))?.[1];
    if (!reach) return false;
    return (cells.get(cellKey(Math.floor(x / CELL), Math.floor(y / CELL))) || []).some(([x0, y0, x1, y1]) => {
      const cx = (x0 + x1) / 2, hw = ((x1 - x0) / 2) * reach + w * 0.3, top = y1 - (y1 - y0) * reach;
      return Math.abs(x - cx) < hw && y + h * 0.4 > top && y - h * 0.45 < y1 + (reach > 2 ? 14 : 0);
    });
  };
}

/** Orte, die laut shore.js ans Ufer rücken: alter Platz, Versatz und neuer Kasten der Zeichnung. */
function movedPlaces(features) {
  return features.filter((f) => isPlace(f.properties)).flatMap((f) => {
    const [dx, dy] = shoreShift(f.properties.name_en), [x, y] = lngLatToData(...f.geometry.coordinates);
    return dx || dy ? [{ x, y, dx, dy, box: placeBox(f.properties, x + dx, y + dy).map((v, i) => v + (i < 2 ? -6 : 6)) }] : [];
  });
}

/** Dichte Berge wachsen zusammen. Wer vor einem Ort steht, wird so niedrig, dass der Ort frei über ihm liegt. */
function settleMountains(mountains, places) {
  const boxes = places.map(({ x, y, props }) => placeBox(props, x, y));
  const cells = new Map();
  for (const o of mountains) {
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(o);
  }
  const neighbours = (o) => {
    const cx = Math.floor(o.x / CELL), cy = Math.floor(o.y / CELL);
    let n = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of cells.get(cellKey(cx + i, cy + j)) || []) if (q !== o && Math.abs(q.x - o.x) < o.w * 0.8 && Math.abs(q.y - o.y) < o.h * 0.5) n++;
    return n;
  };
  for (const o of mountains) o.joined = !o.big && neighbours(o) > 2;
  for (const o of mountains) {
    if (o.big || !o.w) continue; // Schicksalsberg und Leuchtfeuer haben eigene Maße und bleiben stehen
    const foot = o.y + o.h * MTN_FOOT, hw = o.w * 0.4;
    for (const [x0, , x1, y1] of boxes) {
      const free = foot - y1; // Platz zwischen dem Fuß des Ortes und dem des Berges
      if (free <= 0 || free > o.h * 0.9 || o.x + hw < x0 || o.x - hw > x1) continue;
      const k = Math.max(0.35, (free + o.h * 0.12) / (o.h * 0.9));
      if (k >= 1) continue;
      Object.assign(o, { scale: o.scale * k, w: o.w * k, h: o.h * k, y: foot - o.h * k * MTN_FOOT, moved: true });
    }
  }
}

/** Steht an einer Stelle schon ein Berg, ein Haus, ein Baum, ein Ort oder eine Entdeckung? */
function occupied(objects, places) {
  const cells = new Map();
  const put = (x0, y0, x1, y1) => {
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
      for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
        const k = cellKey(cx, cy);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push([x0, y0, x1, y1]);
      }
    }
  };
  for (const o of objects) {
    if (!o.w || /^(grass|marsh|dune|ice_floe)/.test(o.sprite)) continue;
    const foot = o.y + footDy(o.sprite, o.h), hw = o.w * (/tree/.test(o.sprite) ? 0.22 : 0.42);
    put(o.x - hw, foot - o.h * (/tree/.test(o.sprite) ? 0.45 : 0.85), o.x + hw, foot + (o.elven ? 10 : 1)); // davor bleibt frei, sonst verdeckt der Wald die Hütten
  }
  const size = placeExtents(places);
  for (const { x, y, props } of places) { const s = size[props.name_de]; put(x - s.up * 0.9, y + 8 - s.up, x + s.up * 0.9, y + 8 + s.down); }
  for (const d of DETAILS) put(...detailBox(d));
  return (x, y, r) => (cells.get(cellKey(Math.floor(x / CELL), Math.floor(y / CELL))) || []).some(([x0, y0, x1, y1]) => x + r > x0 && x - r < x1 && y > y0 && y - r < y1);
}

/** Was in der Übersicht verschieden aussieht, bekommt eigene Vertreter: Sorte, Gegend, Boden, Windrichtung. */
function lookGroup(o) {
  if (o.big || o.draw || o.elven || /^ruin_elven/.test(o.sprite)) return `einzeln ${o.x} ${o.y}`;
  const kind = o.sprite.replace(/_?\d+$/, "");
  const wind = kind === "dune" ? Math.round(duneWind(o.x, o.y) * 4) : 0;
  if (/^(mordor_|elven_spire|spiderweb)/.test(kind)) return `${kind} ${hashXY(o.x, o.y) % 3}`; // viele auf engem Raum, also mehr Vertreter
  const range = /^mtn_/.test(kind) ? rangeAt(o.x, o.y, kind).name : "";
  return [kind, range, o.wasteland ? "m" : o.arid ? "a" : "", regionOf(o.row), o.joined ? "v" : "", wind].join("|");
}

const drawInto = (o, out) => (o.draw ?? (o.small ? buildSmall : buildObject))(o, out);

/** Ruft visit(Reihenfolge, Fläche, Verschiebung x, y, Maßstab, Farbzeile) für jede Fläche eines Objekts auf. */
function eachPart(o, visit) {
  if (o.look) { // dieselbe Zeichnung wie in der Übersicht, an diesen Ort geschoben
    const q = o.look, k = o.scale / q.scale, up = (o.sort - q.sort) * 1024;
    q.parts ??= collectParts(q);
    for (const p of q.parts) visit(p.sk + up, p, o.x - q.x * k, o.y - q.y * k, k, q.row ?? o.row);
  } else {
    for (const p of o.d ? (o.parts ??= collectParts(o)) : ownParts(o)) visit(p.sk, p, 0, 0, 1, o.row);
  }
}

const kept = new Map(); // Objekt -> Nummer des Ausschnitts, der es zuletzt brauchte
let keptParts = 0, turn = 0;

/** Flächen eines Einzelstücks. Beim Verschieben der Karte bleibt das meiste im Bild und muss nicht neu entstehen. */
function ownParts(o) {
  if (!kept.has(o)) { o.parts = collectParts(o); keptParts += o.parts.length; }
  kept.set(o, turn);
  return o.parts;
}

function forgetParts() {
  if (keptParts <= KEEP_PARTS) return;
  for (const [o, last] of kept) {
    if (last === turn) continue;
    keptParts -= o.parts.length;
    o.parts = undefined;
    kept.delete(o);
  }
}

const COVER_REACH = 260; // so weit reichen die größten Berge (Daten-Pixel)

/** Wie viel ist von jeder Entdeckung zu sehen, wenn ganz hineingezoomt ist? */
function cover() {
  const near = (d) => {
    const out = [];
    for (let cx = Math.floor((d.x - COVER_REACH) / CELL); cx <= Math.floor((d.x + COVER_REACH) / CELL); cx++) {
      for (let cy = Math.floor((d.y - COVER_REACH) / CELL); cy <= Math.floor((d.y + COVER_REACH) / CELL); cy++) {
        for (const o of grid.get(cellKey(cx, cy)) || []) {
          const days = o.d?.days, mine = d.d.days;
          if (o === d || o.sort < d.sort || (days && mine && (days[0] >= mine[1] || mine[0] >= days[1]))) continue;
          if (o.w && (Math.abs(o.x - d.x) > o.w + 20 || Math.abs(o.y - d.y) > o.h + 30)) continue;
          out.push(o);
        }
      }
    }
    return out;
  };
  const mountains = [...grid.values()].flat().filter((o) => /^mtn_/.test(o.sprite));
  const rows = [];
  for (const cell of grid.values()) {
    for (const o of cell) {
      if (o.sprite !== "entdeckung") continue;
      const { seen, by } = visibility(o, near(o), eachPart);
      const mountain = mountains.reduce((m, q) => Math.min(m, Math.hypot(q.x - o.x, q.y - o.y)), Infinity);
      rows.push({ id: o.d.id, mountain, seen, by: by && (by.d?.id ?? by.props?.name_de ?? by.sprite), place: by?.props?.name_en });
    }
  }
  postMessage({ type: "cover", rows });
}

/** Fläche mit weichem Rand, Größe und (bei Bedarf) Dreiecken. */
function makePart(sk, tone, ring, f) {
  let ax = Infinity, ay = Infinity, bx = -Infinity, by = -Infinity;
  for (const [x, y] of ring) { if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
  return { sk, tone, ring, f, size: Math.max(bx - ax, by - ay), rim: undefined, tris: null };
}

function finishPart(p) {
  if (p.tris) return;
  p.rim = p.f && (p.f.soft || p.f.feather) ? rimOf(p.ring, p.f) : null;
  const n = triangulate(p.rim ? p.rim.core : p.ring, scratch, 0, 0);
  p.tris = scratch.slice(0, n);
}

/** Flächen eines einzelnen Objekts in Zeichenreihenfolge. */
function collectParts(o) {
  const parts = [];
  drawInto(o, { raw: (sk, tone, polys, f = SOFT_TONES.has(tone) ? SOFT : null) => { for (const ring of polys) parts.push(makePart(sk, tone, ring, f)); } });
  return parts.sort((a, b) => a.sk - b.sk);
}

const pause = () => new Promise((r) => setTimeout(r));

async function stamps(style) {
  const images = await paintLooks(looks, collectParts, (o) => paletteRow(style, o.row), pause);
  postMessage({ type: "stamps", style, url: overviewUrl, images }, images.map((im) => im.data.buffer));
}

/** Weicher Rand: core ist die volle Fläche, zum gleich langen Ring edge läuft die Farbe aus. */
function rimOf(ring, f) {
  if (f.soft) {
    let cx = 0, cy = 0;
    for (const [x, y] of ring) { cx += x / ring.length; cy += y / ring.length; }
    const at = (k) => ring.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
    return { core: at(0.35), edge: at(1.2) };
  }
  const edge = offset(ring, f.feather);
  return edge.length === ring.length ? { core: ring, edge } : null;
}

/** Zeichnet alle Objekte im Kasten: verts = je Ecke x, y (Float32, ab Kasten-Ecke) und
 * Ton, Stufe, Deckkraft, Abstand über dem Fuß, Farbzeile (Bytes). */
function build(id, [x0, y0, x1, y1], zoom, tower, day, k) {
  const t0 = performance.now();
  turn++;
  let list = [];
  for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
    for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
      for (const o of grid.get(cellKey(cx, cy)) || []) {
        if (o.tower && !tower) continue; // nach Saurons Fall
        const stage = o.d?.stage ?? o.stage;
        if (stage && (STAGE_ZOOM[stage - 1] > k * 1.9 || (o.d && !inDays(o.d, day)))) continue; // kommt erst näher dran oder an anderen Tagen
        if (o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1 && (o.tier < 4 || zoom > 6.6)) list.push(o);
      }
    }
  }
  if (list.length > MAX_OBJECTS) list = list.sort((a, b) => a.tier - b.tier).slice(0, MAX_OBJECTS);

  // Was am Bildschirm kleiner als ein knapper Bildpunkt wäre, bleibt weg
  const minSize = 0.8 / (Math.pow(2, zoom + 0.6) / 72);
  const parts = []; // [Reihenfolge, Fläche, Verschiebung x, y, Maßstab, Stufe, Farbzeile]
  let nV = 0, nI = 0;
  const place = (sk, p, ox, oy, k, late, row) => {
    if (p.size * k < minSize) return;
    finishPart(p);
    const m = p.ring.length;
    nV += m * (p.rim ? 2 : 1);
    nI += p.tris.length + (p.rim ? m * 6 : 0);
    parts.push([sk, p, ox, oy, k, late, row]);
  };
  for (const o of list) {
    const late = o.late ?? (o.tier >= 4 ? 2 : o.tier === 3 ? 1 : 0);
    eachPart(o, (sk, p, ox, oy, k, row) => place(sk, p, ox, oy, k, late, row));
  }
  parts.sort((a, b) => a[0] - b[0]);

  const buf = new ArrayBuffer(nV * VERTEX_BYTES);
  const f32 = new Float32Array(buf), u8 = new Uint8Array(buf);
  const index = new Uint32Array(nI);
  let v = 0, n = 0;
  for (const [, { ring, rim, f, tone, tris }, ox, oy, k, late, row] of parts) {
    const first = v, m = ring.length, a = Math.round((f?.a ?? 1) * 255), foot = f?.foot;
    const vertex = (q, alpha) => {
      const x = q[0], y = q[1], b = v * VERTEX_BYTES;
      f32[v * 4] = ox + x * k - x0; f32[v * 4 + 1] = oy + y * k - y0;
      u8[b + 8] = tone; u8[b + 9] = late; u8[b + 10] = alpha;
      u8[b + 11] = foot ? Math.max(0, Math.min(254, ((foot.y - y) / foot.len) * FOOT_STEPS)) : 255;
      u8[b + 12] = row;
      v++;
    };
    for (const q of rim ? rim.core : ring) vertex(q, a);
    for (let i = 0; i < tris.length; i++) index[n++] = first + tris[i];
    if (!rim) continue;
    for (const q of rim.edge) vertex(q, 0);
    for (let i = 0; i < m; i++) {
      const i1 = (i + 1) % m;
      index[n++] = first + i; index[n++] = first + i1; index[n++] = first + m + i;
      index[n++] = first + i1; index[n++] = first + m + i1; index[n++] = first + m + i;
    }
  }
  const used = index.slice(0, n);
  postMessage({
    type: "built", id, box: [x0, y0, x1, y1], verts: buf, index: used.buffer, features: parts.length,
    ms: Math.round(performance.now() - t0),
  }, [buf, used.buffer]);
  forgetParts();
}

let ready = null;
let latest = 0;
onmessage = async ({ data }) => {
  try {
    if (data.type === "init") ready = init(data.origin, data.peaks || [], { labels: data.labels, cities: data.cities });
    if (data.type === "build") latest = data.id;
    await ready;
    if (data.type === "build") {
      for (const box of [data.quick, data.box]) {
        if (!box) continue;
        await pause(); // neuere Anfragen vorlassen
        if (data.id === latest) build(data.id, box, data.zoom, data.tower, data.day, data.k);
      }
    }
    if (data.type === "stamps") await stamps(data.style);
    if (data.type === "cover") cover();
  } catch (err) {
    postMessage({ type: "error", message: String(err?.message || err) });
  }
};
