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
 *        | { type: "built", id, tower, day, box, verts, index, features, ms } | { type: "error", message }
 */

import { dataToLngLat, lngLatToData } from "./proj.js";
import { BARAD_DUR_FOOT_DY, BARAD_DUR_POS, DOOM_FOOT, buildHero, buildObject, hashXY, isVectorSprite, MOUNT_DOOM_CRATER, MTN_FOOT, TONE } from "./hires_art.js";
import { isBarren, loadRegions, nameAt, paletteRow, regionOf, rowAt } from "./regions.js";
import { offset } from "./hires_kit.js";
import { triangulate } from "./triangulate.js";
import { buildPlace, isPlace, nestle, placeAxis, placeBox, placeExtents, placeFrames, placeHits } from "./hires_places.js";
import { buildSmall, duneWind, isSmallSprite } from "./hires_small.js";
import { ELVEN_WIDTH, isElven } from "./hires_elves.js";
import { folkVillage } from "./hires_peoples.js";
import { DEEP, SITES, besideSite, breakBridge, leadBrook, leadToGate, leadToValley, underMountain, wallBesideRoad, withSpur } from "./solid_sites.js";
import { pathsToHalls, roadToHavens } from "./orte/elbenhaefen.js";
import { roadToPelargir } from "./orte/gondor.js";
import { DOOM_GROW, FIGURES, HERD, clearOf, figureGrow, growAt, growOf, hiddenUntil } from "./far_marks.js";
import { DETAILS, SCATTER, SMALL_BY_AREA } from "./areas/index.js";
import { areaAt } from "./areas/list.js";
import { clearedBy, detailBox, detailHits, detailObjects, inDays, loadGround, scatterObjects, STAGE_ZOOM } from "./hires_details.js";
import { visibility } from "./hires_cover.js";
import { contactOf } from "./hires_fine.js";
import { growForest } from "./hires_forest.js";
import { chooseLooks, paintLooks } from "./hires_stamps.js";
import { rangeAt } from "./ranges.js";
import { shoreShift } from "./shore.js";
import { BEACH, coastVillage, INLAND, QUAY } from "./areas/gondor/villages.js";
import { brookMask, moorAt, nearest, openMouths, tideLines, waterMask, wavesWithLand } from "./hires_coast.js";
import { PATH, roadObjects, readRoads } from "./hires_roads.js";
import { placeLabels } from "./hires_labels.js";
import { SH, SW, swellAt } from "./swell.js";
import { FROZEN } from "./hires_marsh.js";
import { shipObjects } from "./hires_ships.js";
import { belongs, footpaths, groundingOf, isBuilt } from "./hires_grounding.js";
import { buildSpring, springFeatures, springsOf } from "./hires_springs.js";
import { flowing, raiseSprings, turnSprings } from "./hires_flow.js";
import { isReplaced, makePlanter } from "./field_sites.js";
import { SPRING_BROOK } from "./orte/quellen.js";
import { FALL_FINDS, MILL_FINDS, waterWorks } from "./field_water.js";
import { drawnFrom, back, dirOf, turn as turnTo } from "./view_dir.js";
import { onlyFar, shireFeatures } from "./hires_overview.js";
import { PASS, ROAMED, STEP, WAR_LANDS, WAVE_STEP } from "./army_ground.js";
import { sight } from "./hires_space.js";
import { DOOM_AXIS } from "./hires_doom.js";
import { FEET, buildLandmark } from "./hires_heroes.js";
import { HEROES, PEAKS } from "./gebirge/index.js";

const CELL = 96;
const BRIDGE_SORT = 7000; // Brücken liegen über den Wegen (hires_roads.js), beides über Feldern
const BURNT_RADIUS = 24; // so nah steht ein Bauwerk selbst auf Asche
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
/** Eigene Gipfel der Gebirge (PEAKS): [x, Fuß, Höhe, Sprite]. Sie bleiben immer stehen. */
const peakFeature = ([x, foot, tall, sprite = "mtn_sharp_0"]) => {
  const f = mountainFeature([x, foot, tall], 0);
  Object.assign(f.properties, { sprite, keep: true });
  return f;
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
/** Orte auf einem Gipfel [x, y am Boden], ihr Berg steht in export_gebirge.py. */
const SUMMITS = { Weathertop: [3330, 1071] };
const PLACE_FOOT = 8; // GROUND_DY in hires_places.js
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
const VERTEX_BYTES = 28; // x, y, dann Ton, Stufe, Deckkraft, Abstand über dem Fuß, Farbzeile, Höhe des Fußes, sein y (16 Bit), sein x (16 Bit), Art, Stauchung und Drehachse, Platz im Grundriss neben dem Fuß (2 x 16 Bit)
const GROUND_PAD = 64; // Der Fuß darf so weit außerhalb des Kastens liegen, siehe step in build()
const KEEP_PARTS = 100000; // so viele fertige Flächen bleiben für den nächsten Ausschnitt liegen
const FOOT_STEPS = 40; // Stufen je Auslauf-Länge, der Shader rechnet damit zurück
let wet = () => false;  // liegt hier Wasser?
let brook = () => false; // oder ein Bach?
let facing = [1, 0];     // Blickrichtung, siehe view_dir.js
sight.dir = drawnFrom(facing);
let settled = [1, 0];    // Blickrichtung, für die Wasser und Klickflächen zuletzt gelegt wurden
let streams = null;      // Wasserläufe für eine Blickrichtung
let frameOf = null;      // (Orte) => Kästen ihrer Zeichnungen, wie sie aus der Blickrichtung aussehen
let lateLabels = null;
let towns = [], southFrames = {}, turnedFrames = null; // turnedFrames: { dir, frames } der letzten Drehung
let clicks = null;       // Klickflächen der Orte für eine Blickrichtung
let sources = [];        // Quellen
let rockHeight = null;   // wie hoch liegt hier Fels über dem Tal? 0 bis 1
let lift = () => 0;      // so hoch liegen Berge und Hügel hier, in Daten-Pixeln. Danach richtet sich, was wo stehen darf
let rise = () => 0;      // so weit rückt der Boden nach oben: lift und dazu die sanften Wellen der Ebenen (swell.js)
const scratch = new Uint32Array(4096);
const grid = new Map();
let figures = [];       // Entdeckungen, die in der Ferne für ihre Gegend stehen
let farMarks = [];      // Wahrzeichen der Übersicht: x, y des Fußes, Vergrößerung bei 1x, freier Umkreis
let looks = [];         // Vertreter für die Übersichts-Bilder
let overviewUrl = () => null; // (Achtel) => Symbol-Daten, die auf diese Bilder zeigen
const cellKey = (cx, cy) => cx * 4096 + cy;

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} für ${url}`);
  return res.json();
}

/** Fünf Stellen reichen: Das ist ein Tausendstel Daten-Pixel und halbiert die Texte, die jeder Hintergrund-Prozess einliest. */
const brief = (_, v) => (typeof v === "number" ? Math.round(v * 1e5) / 1e5 : v);
function toBlobUrl(features) {
  return URL.createObjectURL(new Blob([JSON.stringify({ type: "FeatureCollection", features }, brief)], { type: "application/json" }));
}

let gotHeights;
const heightFile = new Promise((ok) => { gotHeights = ok; }); // Auszug aus gebirge.bin, geladen von relief_worker.js
/** Hängt ganze Listen an. Nicht mit push(...liste): Safari bricht in einem Hintergrundprozess bei langen Listen mit einem Stapelüberlauf ab. */
function append(to, ...lists) { for (const list of lists) for (const one of list) to.push(one); }

async function init(origin, peaks, names) {
  const [, heights, ground, dims, roads, water, ...files] = await Promise.all([
    loadRegions(),
    heightFile.then(loadLift),
    loadGround(`${origin}/data/ground.bin`),
    getJSON(`${origin}/sprites/papier/sprite@2x.json`), // Maße sind in allen Stilen gleich
    getJSON(`${origin}/data/roads.geojson`),
    getJSON(`${origin}/data/water.geojson`).catch(() => null), // fehlt in alten Kartendaten, dann ohne Quellen
    getJSON(`${origin}/data/symbols.geojson`),
    getJSON(`${origin}/data/symbols_detail.geojson`),
  ]);
  if (heights) { lift = heights; rise = heights.rise; sight.hills = heights(DOOM_AXIS[0], DOOM_AXIS[1] - 6) > 12; // neues Gelände: Hügel, Wetterspitze und Schicksalsberg stehen darin
    rockHeight = (x, y) => { const h = lift(x, y) / 13; return h > 0.03 ? Math.min(1, h) : 0; }; }
  if (ground) wet = (x, y) => { const g = ground(Math.round(x), Math.round(y)); return g === 1 || g === 2; };
  if (water && rockHeight) water.features = leadBrook(water.features, lngLatToData, dataToLngLat);
  if (water && heights) { // Bach aus der Morthondhöhle, er mündet genau an einer Stützstelle der Karte
    const [mx, my] = SPRING_BROOK.at(-1), joint = water.features.filter((f) => f.properties.kind === "stream").flatMap((f) => f.geometry.coordinates.flat()).map((c) => lngLatToData(...c)).reduce((m, p) => (Math.hypot(p[0] - mx, p[1] - my) < Math.hypot(m[0] - mx, m[1] - my) ? p : m), [0, 0]), run = [...SPRING_BROOK.slice(0, -1), joint];
    run.slice(1).forEach((q, i) => water.features.push({ type: "Feature", properties: { kind: "stream", tier: 1, c: 0.5, w: 0.7 }, geometry: { type: "MultiLineString", coordinates: [[run[i], q].map((p) => dataToLngLat(...p))] } }));
  }
  if (water && heights) DEEP.brook.slice(1).forEach((q, i) => water.features.push({ type: "Feature", properties: { kind: "stream", tier: 1, c: 0.4, w: 0.3 + i * 0.02 }, geometry: { type: "MultiLineString", coordinates: [[DEEP.brook[i], q].map((p) => dataToLngLat(...p))] } })); // der Klammbach, siehe solid_helmsdeep.js
  if (water) {
    brook = brookMask(water.features);
    wet = waterMask(water.features); // die gezeichnete Uferlinie, genauer als das Bodenraster
    const open = wavesWithLand(clouded(openMouths(water.features, wet).features), wet), tides = tideLines(water.features, wet);
    streams = (dir) => {
      postMessage({ type: "water", url: toBlobUrl([...(rockHeight ? flowing(open, lift, dir) : open), ...tides]) });
    };
    streams(facing);
    const low = (c) => !rockHeight || lift(...lngLatToData(...c)) < 0.12; // Betten nur in der Ebene, im Gebirge hebt flowing() den Bach
    const level = (l) => { const runs = [[]]; l.forEach((c, i) => { const p = l[i - 1], mid = p && [(p[0] + c[0]) / 2, (p[1] + c[1]) / 2]; if (p && !(low(c) && low(p) && low(mid))) runs.push([]); if (low(c)) runs.at(-1).push(c); }); return runs.filter((r) => r.length > 1); };
    const beds = open.filter((f) => f.geometry.type === "Polygon" || f.properties.kind === "stream").map((f) => (f.properties.kind === "stream" ? { ...f, geometry: { ...f.geometry, coordinates: f.geometry.coordinates.flatMap(level) } } : f));
    postMessage({ type: "beds", url: toBlobUrl(beds) });
  }
  const mordor = [];
  const dunes = [];
  const objects = [];
  const places = [];
  const heroes = {}; // Platz für die Schrift über und unter den großen Bergen
  const cleared = clearedBy(DETAILS);
  const gone = new Set();
  files[0].features.push(...EXTRA_MOUNTAINS.map(mountainFeature), ...PEAKS.map(peakFeature), ...EXTRA_HILLS.map(hillFeature), ...shireFeatures());
  const all = files.flatMap((gj) => gj.features);
  const nestled = nestle(DETAILS, all), details = rockHeight ? placeFinds(nestled, all) : nestled;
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
    if (p.sprite === "mtn_volcano" && p.name_de) heroes[p.name_de] = { up: y - MOUNT_DOOM_CRATER[1] + 3, down: 1 };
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
    if (!p.onlyFar && crowds(x, y, p, dim.width * size, dim.height * size)) { gone.add(f); continue; }
    if (!p.onlyFar && cleared({ x, y, sprite: p.sprite, w: dim.width * size, h: dim.height * size })) { gone.add(f); continue; }
    objects.push({
      f, x, y, small, elven, sprite, own: small ? SMALL_BY_AREA[areaAt(x, y)] : undefined, scale: p.scale, dir: p.dir, side: p.side, span: p.span, ring: p.ring, crop: p.crop, w: elven ? ELVEN_WIDTH : dim.width * size, h: dim.height * size,
      sort: Math.round(FLAT.test(p.sprite) ? y : 20000 + y + footDy(p.sprite, dim.height * size)), tier: p.tier, big: p.cat === "hero_mountain",
    });
  }
  if (rockHeight) settleValleys(objects, places);
  if (water) {
    const sites = objects.filter((o) => /^(village|marsh_|ruin|vineyard|field)/.test(o.sprite)).concat(places);
    for (const o of objects) { // Fischerorte ans Ufer: Kaimauer, sonst Bootsstrand. Ohne Wasser in der Nähe ein Dorf wie im Binnenland
      const kind = coastVillage(o), free = (x, y) => !sites.some((s) => s !== o && Math.abs(s.x - x) < 20 && Math.abs(s.y - y) < 11);
      if (kind === null) continue;
      let to = kind === QUAY ? moorAt(wet, brook, free, o.x, o.y, 8.8, 2.6, 6.6) : null;
      o.coast = to ? QUAY : kind === QUAY ? BEACH : kind;
      to ??= moorAt(wet, brook, free, o.x, o.y, 8.8, 7, 10.5, 3);
      if (!to) { o.coast = INLAND; continue; }
      settle(o, to); o.moored = true;
    }
    drain(objects);
  }
  for (const q of places) { // steht oben auf seinem Berg: Der Ort rückt mit dem Gelände hoch und merkt sich seinen Platz am Boden
    const top = sight.hills && SUMMITS[q.props.name_en];
    if (top) Object.assign(q, { x: top[0], ground: top[1], y: top[1] - lift(...top) - PLACE_FOOT, moved: true });
  }
  // Orte mit echtem Körper zeichnet solid_layer.js
  const bodyOf = (q) => (rockHeight ? SITES[q.props.name_en] : undefined);
  const wide = placeFrames(places);
  for (const q of places) {
    const [x0, top, x1, low] = bodyOf(q)?.frame ?? wide[q.props.name_de], grow = growOf(q.props.name_en, x1 - x0, low - top);
    if (grow <= 1) continue;
    const body = bodyOf(q), at = body ? body.at : [q.x, q.y + placeAxis(q.props, q.x, q.y)];
    farMarks.push({ name: q.props.name_de, x: at[0], y: at[1], grow, r: body ? body.ring : clearOf(x1 - x0) });
    if (!body) q.far = { y: at[1], grow, mark: farMarks.length };
  }
  if (rockHeight) farMarks.push({ name: "Barad-dûr", x: BARAD_DUR_POS[0], y: BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY, grow: growOf("Barad-dûr", 19, 21), r: 8 });
  if (sight.hills) farMarks.push({ name: "Schicksalsberg", x: DOOM_AXIS[0], y: DOOM_AXIS[1], grow: DOOM_GROW, r: 20 });
  const like = DETAILS.find((d) => d.id === HERD.like);
  figures = [...details.filter((d) => FIGURES[d.id]), ...(like ? [{ ...like, ...HERD, ground: undefined }] : [])].map((d) => {
    const k = d.scale ?? 1, w = 2 * d.half * k, h = (d.up + (d.down ?? 0)) * k, grow = figureGrow(FIGURES[d.id], w, h), ground = d.ground ?? d.y;
    farMarks.push({ x: d.x, y: ground, grow, r: clearOf(w), wide: w, high: h });
    return { d, far: { y: d.y, ground, grow, mark: farMarks.length } };
  });
  places.sort((a, b) => a.y - b.y).forEach((q, rank) => bodyOf(q) || objects.push({ ...q, sprite: q.props.sprite, tier: 0, draw: buildPlace, rank, sort: 60000 + rank * 8 }));
  const summits = peaks.map(([x, y]) => summitUnder(x, y));
  if (!rockHeight) peaks.forEach(([x, y], i) => objects.push({ x, y, base: summits[i], sprite: "icon_beacon_peak", tier: 0, draw: buildHero }));
  const [vx, vy] = MOUNT_DOOM_CRATER;
  if (!sight.hills) objects.push({ x: vx, y: vy, sprite: "mtn_volcano", tier: 0, draw: buildLandmark, volcano: true, foot: DOOM_FOOT[1] });
  if (!rockHeight) objects.push({ x: BARAD_DUR_POS[0], y: BARAD_DUR_POS[1], sprite: "landmark_barad_dur", tier: 0, draw: buildLandmark, tower: true, foot: BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY });
  frameOf = (list) => {
  const frames = placeFrames(list);
  for (const [name, { up, down }] of Object.entries(heroes)) frames[name] = [0, -up, 0, down, 0];
  if (sight.hills && frames.Wetterspitze) frames.Wetterspitze = [-14, -13, 14, 17, 0]; // Name unter den Fuß des Bergs
  if (rockHeight) frames["Barad-dûr"] = [-8, -11, 8, 12, 0]; // Name unter den Felssockel des Körpers
  if (rockHeight) for (const { props } of list) if (SITES[props.name_en]) frames[props.name_de] = SITES[props.name_en].frame;
  if (rockHeight) for (const c of names.cities || []) if (c.key && SITES[c.name_en]) frames[c.key] = SITES[c.name_en].frame; // Dörfer aus more_names.js
  if (rockHeight && frames.Caradhras) frames.Caradhras = [14, -36, 32, 14, 23]; // der Gipfel steht rechts vom Punkt des Mods
  for (const c of names.cities || []) if (c.kind === "beacon_peak") frames[c.name_de] = [0, -4, 0, 5, 0]; // Name auf die Flanke, der Holzstoß bleibt frei
  return frames;
  };
  const frames = frameOf(places);
  towns = places;
  southFrames = frames;
  // Um diesen Punkt dreht sich die Zeichnung, wenn die Karte sich dreht: Abstand vom Punkt des Ortes
  const pivots = { Caradhras: [23, -10] };
  for (const [name, [x, y]] of Object.entries(FEET)) { const c = (names.cities || []).find((e) => e.name_de === name); if (c) pivots[name] = [x - c.x, y - c.y]; }
  for (const q of places) q.axis = bodyOf(q) ? bodyOf(q).at[1] - q.y : placeAxis(q.props, q.x, q.y);
  for (const q of places) { const { props, y, ground, axis } = q, x = bodyOf(q)?.at[0] ?? q.x, name = props.name_de, c = (names.cities || []).find((e) => e.name_de === name); if (c) pivots[name] = [x - c.x, (ground === undefined ? y : ground - PLACE_FOOT) + axis - c.y]; }
  for (const c of names.cities || []) if (c.kind === "beacon_peak") { const i = peaks.findIndex(([x, y]) => Math.hypot(x - c.x, y - c.y) < 9); if (i >= 0) pivots[c.name_de] = [summits[i][0] - c.x, summits[i][1] - c.y]; }
  const extents = { ...placeExtents(places), ...heroes };
  const onBody = (q) => { const [dx, dy] = bodyOf(q)?.hit ?? [0, 0]; return dx || dy ? { ...q, x: q.x + dx, y: q.y + dy } : q; }; // die Klickfläche rückt mit dem Körper
  const hits = [...placeHits(places.map(onBody), (q) => bodyOf(q)?.tip), ...detailHits(details.map((d) => (rockHeight && BUILT_IN.get(d.id)?.box ? { ...d, box: BUILT_IN.get(d.id).box } : d)))], feet = [...places.map((q) => { const y = q.y + q.axis; return [bodyOf(q)?.at[0] ?? q.x, y, y]; }), ...details.map((d) => [d.x, d.y, d.ground ?? d.y])];
  clicks = (dir) => toBlobUrl(hits.map((f, i) => ({ ...f, geometry: { ...f.geometry, coordinates: f.geometry.coordinates.map((ring) => ring.map((p) => turnedPoint(p, feet[i], dir))) } })));
  postMessage({ type: "places", url: toBlobUrl(hits), count: places.length, details: DETAILS.length, dayEdges: DETAILS.flatMap((d) => d.days ?? []), extents, frames, pivots, summits, far: farMarks });
  if (rockHeight) { thinMountains(objects, gone); clearSlopes(objects, gone); }
  settleMountains(objects.filter((o) => /^(mtn_|detail_alpine)/.test(o.sprite)), places);
  if (water) mountainsAshore(objects);
  const read = readRoads(roads.features), ways = rockHeight ? withSpur(read).flatMap(breakBridge).flatMap((w) => wallBesideRoad(w, read)).flatMap(leadToValley).flatMap(underMountain).map((w) => (w.props.kind === "path" ? { ...w, kind: PATH } : w)).flatMap(pathsToHalls).map(roadToHavens).flatMap(roadToPelargir).filter((w) => w.props.kind !== "fort_wall" || !/rammas|causeway/.test(w.props.name)) : read;
  if (rockHeight) for (const w of ways) if (w.kind) w.pts = leadToGate(w.pts);
  const close = (list, o, r) => list.some(([x, y]) => Math.abs(x - o.x) < r && Math.hypot(x - o.x, y - o.y) < r);
  if (ground) {
    const taken = occupied(objects, places), strewn = scatterObjects(SCATTER, ground, taken, occupied(objects.filter((o) => !/tree/.test(o.sprite)), places));
    const streu = strewn.filter(belongs([...objects, ...strewn], ways));
    const crowded = occupied(streu.filter((o) => !o.d.under).map((o) => ({ ...o, w: (o.d.half ?? 2) * 2 * o.scale, h: (o.d.up ?? 3) * o.scale })), []);
    const free = (x, y, r) => [-r, 0, r].every((d) => ground(x + d, y) === 0 && !(rockHeight?.(Math.round(x + d), Math.round(y)) > TREE_LINE * 0.7)) && !taken(x, y, r) && !crowded(x, y, r);
    const young = growForest(objects.filter((o) => !onlyFar(o)), free).filter((t) => !(rockHeight && besideSite(t.x, t.y))).map((t) => ({ ...t, sort: Math.round(20000 + t.y + footDy(t.sprite, t.h)), late: 2 + t.stage }));
    if (water) { drain(young); drain(streu); }
    append(objects, young, streu);
  } else if (SCATTER.length) console.warn("[hires_details] ground.bin fehlt, Streu-Elemente entfallen. Abhilfe: tools/web_export/export_ground.py");
  for (const o of objects) if (o.sprite === "detail_stone_bridge") o.sort = BRIDGE_SORT + Math.round(o.y);
  if (rockHeight) liftObjects(objects, gone, details);
  const found = detailObjects(details).filter((o) => !(rockHeight && (BUILT_IN.get(o.d.id)?.solid || FALL_FINDS[o.d.id] || MILL_FINDS.has(o.d.id)))), herd = figures.find((g) => g.d.id === HERD.id);
  if (herd) append(found, detailObjects([herd.d]));
  for (const { d, far } of figures) { // von Anfang an zu sehen, erst als Bild, dann als Zeichnung
    const o = found.find((q) => q.d === d); if (!o) continue; // steht als Körper da
    const f = { type: "Feature", geometry: { type: "Point", coordinates: dataToLngLat(d.x, d.y) }, properties: { cat: "landmark", tier: 1, sprite: "" } };
    Object.assign(o, { far, f, late: 0 });
    files[0].features.push(f);
  }
  append(objects, found, roadObjects(ways, ground), shipObjects());
  let works = null; // Bäche und Quellen für Brücken, Fälle und Mühlen (field_water.js)
  if (water) {
    const lines = water.features.filter((f) => f.properties.kind === "stream").flatMap((f) => f.geometry.coordinates.map((l) => ({ pts: l.map((c) => lngLatToData(...c)), props: f.properties })));
    const springs = springsOf(lines, wet).filter((s) => !(rockHeight && [...BUILT_IN.values()].some((f) => f.solid && Math.hypot(f.x - s.x, f.ground - s.y) < 1.5))); // Wasser, das aus einem Körper tritt, hat keine Quelle am Hang
    if (rockHeight) raiseSprings(springs, lift);
    if (rockHeight) works = { lines: lines.map(({ pts, props }) => ({ pts, w: props.w })), springs };
    sources = springs;
    if (!rockHeight) for (const s of springs) objects.push({ ...s, sprite: "quelle", tier: 0, sort: 5700, draw: buildSpring });
    postMessage({ type: "springs", url: toBlobUrl(springFeatures(turnSprings(springs, facing))) });
  }
  if (ground && names.labels) lateLabels = () => postMessage({ type: "labels", ...placeLabels({ ...names, objects, places: places.map(({ x, y, props }) => { const [dx, dy] = shoreShift(props.name_en), f = frames[props.name_de]; return [x - dx + f[0], y - dy + f[1], x - dx + f[2], y - dy + f[3]]; }), frames, ways, ground }) });
  for (const o of objects) {
    if (rockHeight && isReplaced(o)) continue;
    // Bäume bleiben grün: die stehen nicht in Mordor, sondern am Rand in Ithilien
    if (/^(hill|bush|grass|rock)/.test(o.sprite)) {
      o.wasteland = !o.f?.properties.green && close(mordor, o, WASTE_RADIUS); // Emyn Arnen bleibt grün
      o.arid = !o.wasteland && /^(hill|bush|grass)/.test(o.sprite) && close(dunes, o, WASTE_RADIUS);
    }
    if (/^(quelle|mordor_|entdeckung|streu)/.test(o.sprite) || isBuilt(o)) o.burnt = close(mordor, o, BURNT_RADIUS);
    if (/^marsh_\d/.test(o.sprite) && close(mordor, o, WASTE_RADIUS * 0.6)) continue; // keine Seerosen in Mordor
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(o);
  }
  for (const o of objects) o.row = rowAt(o.x, o.y);
  if (rockHeight) { // die Landschaft steht als Körper (field_layer.js), ihre Bilder gelten nur für die Übersicht
    const keep = peaks.map(([x, y]) => [x, y, 3, 3]);
    keep.push([BARAD_DUR_POS[0], BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY, 11, 9]);
    for (const { at, clear, ring } of Object.values(SITES)) if (at) keep.push([...at, (ring ?? clear ?? 3) + 1, (ring ?? clear ?? 3) + 1]);
    for (const q of places) if (!bodyOf(q)) { const [x0, top, x1, low] = frames[q.props.name_de]; keep.push([q.x + (x0 + x1) / 2, q.y + (top + low) / 2 + 1, (x1 - x0) / 2, (low - top) / 2 + 1.5]); }
    for (const o of objects) if (!isReplaced(o)) { const b = BASE.find(([k]) => k.test(o.sprite)); if (b) keep.push([o.x, (o.ground ?? o.y) + (b[2] + b[3]) / 2, b[1], (b[3] - b[2]) / 2 + 2]); }
    planter = makePlanter({ works: works ? waterWorks({ ...works, objects, details, ways, wet: (x, y) => wet(x, y) || brook(x, y), lift }) : [], lift, rise, bog: lift.bog, wet: (x, y) => wet(x, y) || brook(x, y), ways, details, replaced: objects.filter((o) => isReplaced(o) && !onlyFar(o)), keep, nameOf: nameAt, rowOf: rowAt, barren: (x, y) => isBarren(rowAt(x, y)) || close(mordor, { x, y }, BURNT_RADIUS) });
  }
  const rock = occupied(objects.filter((o) => /^(mtn_|detail_alpine)/.test(o.sprite)), []);
  for (const o of roadObjects(footpaths(objects, ways, (x, y) => !wet(x, y) && !rock(x, y, 0.5) && !(rockHeight?.(Math.round(x), Math.round(y)) > 0.12)), ground)) {
    o.row = rowAt(o.x, o.y);
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(o);
  }
  const bodies = new Set(places.filter(bodyOf).map((q) => q.f)); // stehen als Körper im Gelände, auch in der Ferne
  const overview = files[0].features.filter((f) => !gone.has(f) && !bodies.has(f));
  const inOverview = new Set(overview);
  looks = chooseLooks(objects.filter((o) => o.f && inOverview.has(o.f)), lookGroup);
  shareLooks(objects);
  const drawn = new Map(objects.filter((o) => o.look && o.f).map((o) => [o.f, o]));
  const urls = [];
  overviewUrl = (eighth) => (urls[eighth] ??= toBlobUrl(overview.map((f) => {
    const o = drawn.get(f), dir = dirOf(eighth * 45);
    const [fx, fy] = o ? [o.x, o.ground ?? o.y] : lngLatToData(...f.geometry.coordinates), until = o?.far ? 0 : hiddenUntil(farMarks, fx, fy);
    if (!o) return until ? { ...f, properties: { ...f.properties, until } } : f;
    const properties = { ...f.properties, sprite: lookName(o.look, eighth), scale: o.scale / o.look.scale, sort_key: o.sort };
    if (until) properties.until = until;
    if (o.far) properties.grow = o.far.grow;
    if (!eighth) return { ...f, geometry: o.far ? { type: "Point", coordinates: dataToLngLat(o.x, o.far.y) } : o.moved ? { type: "Point", coordinates: dataToLngLat(o.x, o.y) } : f.geometry, properties };
    const foot = o.ground ?? o.y, [dx, dy] = back(dir, 0, o.y - foot); // steht am Fuß und ragt zum oberen Bildrand
    properties.sort_key = Math.round((o.rank === undefined ? o.sort - foot : 80000) + turnTo(dir, o.x, foot)[1]);
    return { ...f, geometry: { type: "Point", coordinates: o.far && !o.far.ground ? dataToLngLat(o.x, o.far.y) : dataToLngLat(o.x + dx, foot + dy) }, properties };
  })));
  postMessage({ type: "ready", count: objects.length, ms: Math.round(performance.now()) });
  if (planter) setTimeout(() => { const t0 = performance.now(), floor = planter.floor(); postMessage({ type: "floor", floor, ms: Math.round(performance.now() - t0) }, [floor.buffer]); }, 1200); // erst, wenn die Karte steht
  if (water) {
    const sea = await getJSON(`${origin}/data/coastline.geojson`).catch(() => null);
    if (sea) postMessage({ type: "coastline", url: toBlobUrl(wavesWithLand(sea.features, wet)) });
  }
}

const ON_LAND = /^(tree_|dead_tree|bush|grass|rock|village|ruin|barrow|field|vineyard|marsh_|detail_standing|detail_tall_pine|detail_gnarled|detail_mallorn|orc_camp|elven_spire|mordor_|oasis|dune|ice_floe)/;
/** Halbe Breite und Reihen [von, bis] unter der Mitte, auf denen ein Bauwerk oder Tümpel steht. */
const BASE = [[/^village/, 11, 0, 7], [/^(marsh_|mordor_|oasis|dune)/, 11, -4, 4.5], [/^(field|vineyard)/, 10, -4, 5], [/^(ruin|barrow|orc_camp|elven_spire|detail_standing)/, 6.5, 0, 4.5]];

function settle(o, [dx, dy]) {
  if (dx || dy) { o.x += dx; o.y += dy; o.sort += Math.round(dy); o.moved = true; }
}

const moved = []; // gerückte Dörfer: Dort fällt der Wald, auch der später gewachsene

/** Was im Wasser oder auf einem Bach stünde, rückt daneben. Findet sich kein Platz, entfällt es. Benannte Orte bleiben. */
function drain(list) {
  const soggy = (x, y) => wet(x, y) || brook(x, y);
  const sites = [];
  for (const o of list) { const b = BASE.find(([k]) => k.test(o.sprite)); if (b) sites.push([o, b[1] * 0.85]); }
  let n = 0;
  for (const o of list) {
    const strewn = o.sprite === "streu", tree = /tree|pine|oak|mallorn/.test(o.sprite), base = BASE.find(([k]) => k.test(o.sprite));
    if (o.moored) { if (!moved.includes(o)) moved.push(o); list[n++] = o; continue; } // liegt schon am Ufer
    if (strewn ? o.d.on === "water" || o.d.under : !ON_LAND.test(o.sprite) || o.f?.properties.name_de) { list[n++] = o; continue; }
    let to;
    if (o.sprite.startsWith("ice_floe")) { // Eis treibt im Wasser, nicht auf dem Strand
      const r = Math.max(6, o.w * 0.62);
      to = nearest((dx, dy) => [0.55, 1.1].every((k) => TURN8.every(([a, b]) => wet(o.x + dx + a * r * k, o.y + dy + b * r * k * 0.7))), 21);
    } else if (base) {
      const [, half, y0, y1] = base, stand = (test) => (dx, dy) => {
        for (let k = -4; k <= 4; k++) for (let j = 0; j <= 3; j++) if (test(o.x + dx + (k / 4) * half, o.y + dy + y0 + ((y1 - y0) * j) / 3)) return false;
        return true;
      };
      if (stand(soggy)(0, 0)) to = [0, 0];
      else {
        const near = sites.filter(([s]) => Math.abs(s.x - o.x) < 45 && Math.abs(s.y - o.y) < 32), alone = (dx, dy) => !near.some(([s, r]) => s !== o && Math.abs(s.x - o.x - dx) < half + r && Math.abs(s.y - o.y - dy) < 9);
        const [dry, onland] = [stand(soggy), stand(wet)];
        to = nearest((dx, dy) => dry(dx, dy) && alone(dx, dy), 22) ?? nearest((dx, dy) => onland(dx, dy) && alone(dx, dy), 22);
      }
      if (to && (to[0] || to[1]) && /^village/.test(o.sprite)) moved.push(o);
    } else {
      const foot = o.y + (tree ? o.h * 0.45 : strewn ? 0 : 2.5), half = tree ? o.w * 0.1 : strewn ? (o.d.half ?? 2) * o.scale * 0.8 : o.w * 0.34;
      const dry = (dx, dy) => [-1, -0.5, 0, 0.5, 1].every((k) => !soggy(o.x + dx + k * half, foot + dy)) && !soggy(o.x + dx, foot + dy + 0.8) && !soggy(o.x + dx, foot + dy - 0.8);
      const crown = (dx, dy) => TURN8.filter(([a, b]) => wet(o.x + dx + a * o.w * 0.42, o.y + dy + b * o.h * 0.4)).length < 3; // auch die Krone hängt nicht über dem Wasser
      const beach = (dx, dy) => [1.5, 3, 4.5].some((d) => wet(o.x + dx, foot + dy + d) || wet(o.x + dx - d, foot + dy) || wet(o.x + dx + d, foot + dy)); // Strandgut liegt am Spülsaum
      to = nearest(tree ? (dx, dy) => dry(dx, dy) && crown(dx, dy) : strewn && o.d.shore ? (dx, dy) => dry(dx, dy) && beach(dx, dy) : dry, strewn && o.d.shore ? 24 : 15);
    }
    if (!to) continue;
    settle(o, to);
    list[n++] = o;
  }
  list.length = n;
  if (!moved.length) return;
  n = 0; // wohin ein Dorf gerückt ist, fällt der Wald
  for (const o of list) if (!/tree|^bush|^rock/.test(o.sprite) || !moved.some((v) => Math.abs(o.x - v.x) < 11 && o.y + o.h * 0.45 > v.y - 3 && o.y + o.h * 0.45 < v.y + 12)) list[n++] = o;
  list.length = n;
}
const TURN8 = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);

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

/** Eckpunkt einer Klickfläche, die sich mit ihrer Zeichnung zum Betrachter dreht. foot: x, y der Zeichnung, y am Boden. */
function turnedPoint(p, [fx, fy, ground], dir) {
  const [x, y] = lngLatToData(...p), [dx, dy] = back(dir, x - fx, y - ground);
  return dataToLngLat(fx + dx, ground + dy);
}

/** Andere Blickrichtung: Bäche und Quellen rücken neu nach oben. Alles Gebaute und die Wasserfälle stehen fest (field_water.js). */
function face(bearing, turning) {
  const dir = dirOf(bearing), same = dir[0] === facing[0] && dir[1] === facing[1];
  if (!same) {
    facing = dir;
    sight.dir = drawnFrom(dir);
    forgetDrawn();
  }
  const off = dir[0] * settled[0] + dir[1] * settled[1];
  if (off > 0.999999 || (turning && off > 0.5)) return; // das Wasser neu zu legen dauert, mitten im Drehen nur alle 60 Grad
  settled = dir;
  if (clicks) postMessage({ type: "hits", url: clicks(dir) });
  if (!streams || !rockHeight) return;
  streams(dir);
  postMessage({ type: "springs", url: toBlobUrl(springFeatures(turnSprings(sources, dir))) });
}

/** Ein Leuchtfeuer steht im Bild auf einem Gipfel. Der Berg darunter liegt weiter südlich auf der Karte: Um diesen Punkt dreht es sich. */
const BEACON_FOOT = 15;
function summitUnder(x, y) {
  if (rockHeight && lift(x, y + BEACON_FOOT) > 8) return [x, y + BEACON_FOOT]; // eigener Berg aus dem Gelände, siehe leuchtberge in export_gebirge.py
  let best = [x, y], most = 0;
  if (rockHeight) for (let dx = -8; dx <= 8; dx += 2) for (let h = 3; h <= 30; h++) {
    const off = Math.abs(lift(x + dx, y + h) - h), score = h - 1.5 * Math.abs(dx) - 2 * off;
    if (off < 2.5 && score > most) { most = score; best = [x + dx, y + h]; }
  }
  return best;
}

/** Namen stehen an der Seite, die man jetzt sieht: Kästen der sichtbaren Orte aus der Blickrichtung, in kleinen Portionen. */
async function faceNames(box, id) {
  if (!frameOf || (facing[1] === 0 && !turnedFrames)) return;
  if (facing[1] === 0 && facing[0] === 1) { turnedFrames = null; postMessage({ type: "frames", frames: southFrames }); return; }
  if (turnedFrames?.dir !== facing) turnedFrames = { dir: facing, frames: {}, seen: new Set() };
  const now = turnedFrames, todo = towns.filter((q) => !now.seen.has(q) && q.x > box[0] && q.y > box[1] && q.x < box[2] && q.y < box[3]);
  for (let i = 0; i < todo.length; i += 4) {
    await pause();
    if (id !== latest || now !== turnedFrames || now.dir !== facing) return;
    const part = todo.slice(i, i + 4), names = new Set(part.map((q) => q.props.name_de));
    for (const [name, frame] of Object.entries(frameOf(part))) if (names.has(name)) now.frames[name] = frame;
    part.forEach((q) => now.seen.add(q));
  }
  if (todo.length) postMessage({ type: "frames", frames: { ...southFrames, ...now.frames } });
}

/** Fuß eines Objekts auf der Karte: [x, y, Höhe]. Wege liegen flach und haben keinen. */
function footOf(o) {
  if (o.sprite === "weg") return null;
  if (o.base) return [...o.base, 0];
  const at = o.ground ?? o.d?.ground;
  if (at !== undefined) return [o.x, at, lift(o.x, at)];
  return [o.x, o.foot ?? o.y + (o.draw ? 0 : footDy(o.sprite, o.h ?? 0)), 0];
}

/** Höhe des Geländes in Daten-Pixeln, aus tools/web_export/export_gebirge.py. Fehlt sie, bleiben die gezeichneten Berge. */
function loadLift(ground) {
  if (!ground) { console.warn("[hires_worker] gebirge.bin fehlt, die Gebirge bleiben gezeichnet. Abhilfe: tools/web_export/export_gebirge.py"); return null; }
  const W = 4096, H = 2816, { lift: a, rise: swells, wet: bog } = ground;
  const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : a[j * W + i]);
  const wave = swells ? swellAt(swells) : () => 0;
  const high = (x, y) => { const u = x / 2 - 0.5, v = y / 2 - 0.5, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; return ((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g) / 8; };
  high.rise = (x, y) => { const h = high(x, y), w = wave(x, y); return w < 0.02 ? h : h + w; };
  high.bog = (x, y) => (bog ? bog[Math.max(0, Math.min(SH - 1, Math.floor(y / 4))) * SW + Math.max(0, Math.min(SW - 1, Math.floor(x / 4)))] / 255 : 0);
  return high;
}

/** Verdeckt ein Berg weiter vorn diese Stelle? up: so hoch ragt auf, was hier steht. Verdeckt heißt: auch davon ist nichts zu sehen. */
function hidden(x, y, up = 1.5) {
  const top = lift(x, y) + up;
  for (let t = 2; t <= 30; t += 2) if (lift(x, y + t) - t > top) return true;
  return false;
}

/** Steiler Fels, auf dem nichts stehen kann. */
const cliffy = (x, y) => Math.max(Math.abs(lift(x + 2, y) - lift(x - 2, y)), Math.abs(lift(x, y + 2) - lift(x, y - 2))) > 2.2;
const RINGS = Array.from({ length: 13 }, (_, i) => 2 + i * 2);

/** Nächste Stelle am Fuß eines Bergs oder in einem Tal, von vorn zu sehen und trocken. Lieber vor dem Berg als daneben. */
function standing(x0, y0, reach, side = 2, free = () => true) {
  return place(x0, y0, reach, side, true, free) ?? place(x0, y0, reach, side, false, free);
}

/** Steht (x, y) auf einem Grat oder genau über dem Gipfel eines vorderen Bergs? Dann sähe es aus wie obenauf gesetzt. */
function perched(x, y) {
  const h = lift(x, y);
  if (h > 2 && lift(x, y - 4) < h - 1 && lift(x, y + 4) < h - 1) return true;
  for (let t = 6; t <= 30; t += 3) if (lift(x, y + t) > 5 && lift(x, y + t) - t > h - 5) return true;
  return false;
}

function place(x0, y0, reach, side, strict, free) {
  const good = (x, y) => !(strict && perched(x, y)) && !cliffy(x, y) && !cliffy(x - side, y) && !cliffy(x + side, y) && !hidden(x, y) && !wet(x, y) && !brook(x, y) && free(x, y);
  if (good(x0, y0)) return [x0, y0];
  for (const r of RINGS) {
    if (r > reach) break;
    for (const a of [1.57, 0.98, 2.16, 0.39, 2.75, -0.2, 3.34, -0.98, 4.12, -1.57]) {
      const x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r;
      if (good(x, y)) return [x, y];
    }
  }
  return null;
}

const BIG_TREE = /^(tree_|dead_tree|detail_tall_pine|detail_gnarled)/;
/** Entdeckungen, die an einem Gewässer hängen, behalten ihre Größe: Sonst passen Becken und Bach nicht mehr zusammen. */
const AT_WATER = /quelle|fall|see|bach|bruecke|furt|steg|gletscher|teich|hafen|boot|treibgut|insel/;
const BUILT_IN = new Map(Object.values(SITES).flatMap((s) => Object.entries(s.finds))); // stecken in einem Körper
/** Maßstab neben Bergen: Je höher der Fels im Umkreis, desto kleiner steht etwas davor. 1 in der Ebene. */
function besideRock(x, y) {
  let top = lift(x, y);
  for (const r of [7, 14]) for (let i = 0; i < 8; i++) top = Math.max(top, lift(x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r));
  const t = Math.max(0, Math.min(1, (top - 2) / 8));
  return 1 - 0.38 * t * t * (3 - 2 * t);
}
/** Neigung des Hangs nach Osten und Süden, in Vierzigsteln für ein Byte. */
const slopeAt = (x, y) => (lift(x, y) < 0.3 ? [0, 0] : [lift(x + 3, y) - lift(x - 3, y), lift(x, y + 3) - lift(x, y - 3)].map((d) => Math.max(-127, Math.min(127, Math.round((d / 6) * 40)))));

/**
 * Entdeckungen stehen am Berg, nicht auf ihm: Jede rückt an die nächste Stelle, an der man wirklich stehen kann. Was
 * bleiben darf, bleibt. Wer ausweicht, setzt sich nicht auf einen Ort oder eine andere Entdeckung.
 */
function placeFinds(finds, features) {
  const list = finds.map((d) => { const k = AT_WATER.test(d.id) || BUILT_IN.has(d.id) ? 1 : besideRock(d.x, d.ground ?? d.y); return k < 0.98 ? { ...d, scale: (d.scale ?? 1) * k } : d; });
  const taken = [], out = [];
  const box = (d, x, y) => { const k = d.scale ?? 1, w = (d.half ?? 4) * k; return [x - w, y - lift(x, y) - (d.up ?? 6) * k, x + w, y - lift(x, y) + (d.down ?? 1) * k]; };
  const area = (b) => (b[2] - b[0]) * (b[3] - b[1]);
  const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  for (const f of features) if (isPlace(f.properties)) { const b = placeBox(f.properties, ...lngLatToData(...f.geometry.coordinates)); if (b) taken.push(b); }
  const side = (d) => Math.min(6, (d.half ?? 4) * (d.scale ?? 1) * 0.6), movers = [];
  list.forEach((d, i) => {
    const to = standing(d.x, d.y, 26, side(d));
    if (to && (to[0] !== d.x || to[1] !== d.y)) movers.push([d, i]); else { out[i] = [d.x, d.y]; taken.push(box(d, d.x, d.y)); }
  });
  for (const [d, i] of movers) {
    const free = (x, y) => { const b = box(d, x, y), a = area(b); return !taken.some((t) => over(b, t) > 0.25 * Math.min(a, area(t))); };
    out[i] = standing(d.x, d.y, 26, side(d), free) ?? standing(d.x, d.y, 26, side(d));
    taken.push(box(d, ...out[i]));
  }
  return list.map((d, i) => {
    if (BUILT_IN.has(d.id)) { const { x, ground, high } = BUILT_IN.get(d.id); return { ...d, x, y: ground - high, ground }; } // steckt in einem Körper
    const [x, y] = out[i], h = d.flat ? lift(x, y) : rise(x, y);
    return h < 0.3 && x === d.x && y === d.y ? { ...d, ground: y } : { ...d, x, y: y - h, ground: y };
  });
}

/** Streu, die am Hang fremd wirkt: Reihen roter Halden, Birken über der Waldgrenze. */
const NOT_ON_ROCK = /geroell|erzhalde|birken/;
/**
 * Alles steht im Gelände: Es rückt mit dem Boden nach oben und merkt sich, wo es steht (`ground`). Beim Zeichnen
 * verdeckt dann jeder Berg, was hinter ihm liegt. Auf steilem Fels steht nichts, dort rückt es an den Fuß oder fällt weg.
 */
function liftObjects(objects, gone, details) {
  let n = 0;
  // Bäume, die mit dem Hang nach oben rücken, dürfen keiner Entdeckung im Weg stehen
  const finds = new Map(), near = (x, y) => `${Math.floor(x / 40)},${Math.floor(y / 40)}`;
  for (const o of details) {
    const k = o.scale ?? 1, w = (o.half ?? 4) * k, box = [o.x - w, o.y - (o.up ?? 6) * k, o.x + w, o.y];
    for (const a of new Set([-40, 0, 40].flatMap((i) => [-40, 0, 40].map((j) => near(o.x + i, o.y + j))))) finds.set(a, [...(finds.get(a) ?? []), box]);
  }
  const blocks = (o) => (finds.get(near(o.x, o.y)) ?? []).some(([x0, y0, x1, y1]) => o.x + o.w * 0.35 > x0 && o.x - o.w * 0.35 < x1 && o.y + o.h * 0.5 > y1 && o.y - o.h * 0.5 < y1 && o.y + o.h * 0.5 > y0);
  for (const o of objects) {
    if (BIG_TREE.test(o.sprite) && !o.draw && o.h > 4.5 && !o.f?.properties.name_de) { // Neben einem Gipfel wäre ein Baum in Kartengröße ein Riese
      const foot = o.y + footDy(o.sprite, o.h), k = besideRock(o.x, foot);
      if (k < 0.98) { o.scale *= k; o.w *= k; o.h *= k; o.y = foot - footDy(o.sprite, o.h); o.moved = true; }
    }
    const fixed = o.draw && o.sprite !== "streu", dy = o.draw ? 0 : footDy(o.sprite, o.h ?? 0) * 0.8;
    if (!fixed && !o.big) {
      const tree = /tree|pine|oak|mallorn/.test(o.sprite), named = o.f?.properties.name_de;
      let foot = o.y + dy, keep = true;
      if (!tree && !named && cliffy(o.x, foot)) {
        const to = standing(o.x, foot, 12);
        if (to && !(o.d && (NOT_ON_ROCK.test(o.d.id) || (hashXY(o.x, foot) & 7) > 2))) { o.x = to[0]; foot = to[1]; o.moved = true; } else keep = false;
      }
      const h = lift(o.x, foot);
      if (keep && !named) keep = !hidden(o.x, foot, o.draw ? 2 : (o.h ?? 4) * 0.7) && !(tree && h > 5) && !(o.d && NOT_ON_ROCK.test(o.d.id) && (h > 3 || hashXY(o.x, foot) & 3));
      if (!keep) { if (o.f) gone.add(o.f); continue; }
      const up = rise(o.x, foot);
      o.y = foot - dy - (up > 0.1 ? up : 0);
      if (h > 0.3) o.moved = true;
      o.ground = foot;
      if (tree && !named && o.w && blocks(o)) { if (o.f) gone.add(o.f); continue; }
    }
    objects[n++] = o;
  }
  objects.length = n;
}

/** Ragt ein gezeichneter Findling ins Gelände? Es zeigt dort selbst Fels, das Symbol sähe aufgesetzt aus. */
function onRidge(o) {
  const foot = o.y + footDy(o.sprite, o.h ?? 0), hw = (o.w ?? 6) * 0.45;
  for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [0, 0.5, 1]) {
    const x = o.x + a * hw, y = foot - b * (o.h ?? 6) * 0.6;
    if (lift(x, y) > 0.8) return true;
  }
  return false;
}

/** Ragt aus der Grundfläche eines grünen Hügels an mehreren Stellen Fels? Dann steht dort schon Gebirge. */
function amidRock(o) {
  let rock = 0;
  for (const a of [-0.35, -0.17, 0, 0.17, 0.35]) for (const dy of [-6, -2, 2, 6, 10]) if (lift(o.x + a * (o.w ?? 20), o.y + dy) > 0.8) rock++;
  return rock > 3;
}

/** Dörfer und Ruinen auf steilem Hang rücken an die nächste flache, trockene Stelle, meist hinunter ins Tal. */
function settleValleys(objects, places) {
  const steep = (x, y) => { let lo = 99, hi = 0; for (const a of [-9, 0, 9]) for (const b of [0, 6]) { const h = lift(x + a, y + b); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
  const sites = objects.filter((o) => /^(village|ruin|orc_camp|oasis)/.test(o.sprite)).concat(places);
  for (const o of sites) {
    if (o.props || o.f?.properties.name_de || steep(o.x, o.y) < 3) continue;
    const near = sites.filter((s) => s !== o && Math.abs(s.x - o.x) < 75 && Math.abs(s.y - o.y) < 65);
    const to = nearest((dx, dy) => {
      const x = o.x + dx, y = o.y + dy;
      return steep(x, y) < 1.2 && !hidden(x, y + 4) && [-10, 0, 10].every((a) => [0, 6].every((b) => !wet(x + a, y + b) && !brook(x + a, y + b))) && !near.some((s) => Math.abs(s.x - x) < 22 && Math.abs(s.y - y) < 13);
    }, 48);
    if (to) settle(o, to);
  }
}

/** Der Bach, der im Südosten aus dem Gebirge nach Mordor fließt, ist so trüb wie der Fluss, in den er mündet. */
const CLOUDED = [4850, 1932, 4896, 2010];
function clouded(features) {
  const [x0, y0, x1, y1] = CLOUDED, add = [];
  const inside = (line) => line.every((q) => { const [x, y] = lngLatToData(...q); return x > x0 && y > y0 && x < x1 && y < y1; });
  const rest = features.map((f) => {
    if (f.properties.kind !== "stream" || f.properties.bitter || f.geometry.type !== "MultiLineString") return f;
    const [a, b] = [f.geometry.coordinates.filter(inside), f.geometry.coordinates.filter((l) => !inside(l))];
    if (!a.length) return f;
    add.push({ ...f, properties: { ...f.properties, bitter: true }, geometry: { ...f.geometry, coordinates: a } });
    return { ...f, geometry: { ...f.geometry, coordinates: b } };
  });
  return rest.concat(add);
}

const TREE_LINE = 0.42; // darüber wächst kein Baum
/** Am Ostufer des Núrnen-Meers und am Rand der Lithlad ist der Boden grün, dort gräbt niemand. */
const NO_PITS = [[4610, 1870, 4702, 1962], [4836, 1905, 4902, 1972]];
/** Gruben und Risse brauchen ebenen Boden: Reicht ein Hang in ihren Umkreis, läge das Loch im Fels. */
function diggable({ x, y }) {
  if (NO_PITS.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)) return false;
  let steep = 0;
  for (let dx = -12; dx <= 12; dx += 4) for (let dy = -10; dy <= 10; dy += 5) if (lift(x + dx, y + dy) > 0.6) steep++;
  return steep < 9; // von 35
}
/** Auf den Hängen: kein Wald über der Baumgrenze, keine Hügel, Felder und Sümpfe im Fels. */
function clearSlopes(objects, gone) {
  let n = 0;
  for (const o of objects) {
    const h = o.draw || o.f?.properties.name_de ? 0 : rockHeight(Math.round(o.x), Math.round(o.y + footDy(o.sprite, o.h ?? 0)));
    const symbol = !o.draw && !o.f?.properties.name_de && (/^desert_mesa/.test(o.sprite) || (/^rock/.test(o.sprite) && onRidge(o)) || (/^hill/.test(o.sprite) && (sight.hills || amidRock(o)))); // Tafelberge sind Gelände, siehe huegel() in export_gebirge.py
    const off = symbol || (/tree|pine|oak|mallorn|^bush|^grass/.test(o.sprite) && h > TREE_LINE * (0.75 + (hashXY(o.x, o.y) & 255) / 510)) || (/^(hill|desert_mesa|field|vineyard|marsh|dune)/.test(o.sprite) && h > 0.06) || (/^mordor_(pit|crack)/.test(o.sprite) && !diggable(o));
    if (off || (/tree|pine|oak|^(hill|ruin)/.test(o.sprite) && !o.draw && besideSite(o.x, o.y))) { if (o.f) gone.add(o.f); } else objects[n++] = o;
  }
  objects.length = n;
}

/**
 * Das Gelände (relief_layer.js) zeigt Kämme und Täler. Gezeichnete Berge bleiben als Gipfel darauf: die größten zuerst,
 * mit Abstand `gap` (Anteil ihrer Breite) aus dem Aussehen des Gebirges. Ohne `gap` steht dort nur das Gelände.
 * Benannte Berge und PEAKS bleiben.
 */
function thinMountains(objects, gone) {
  const list = objects.filter((o) => /^(mtn_|detail_alpine)/.test(o.sprite) && !o.big && !o.draw && !o.f?.properties.name_de && !o.f?.properties.keep), cells = new Map();
  const out = new Set(objects.filter((o) => o.big && HEROES[o.sprite]?.hide)); // steht als Gelände da, siehe TERRAIN
  for (const o of out) if (o.f) gone.add(o.f);
  list.sort((a, b) => b.h - a.h || a.x - b.x);
  for (const o of list) {
    const gap = rangeAt(o.x, o.y, o.sprite).style.gap, cx = Math.floor(o.x / CELL), cy = Math.floor(o.y / CELL);
    let free = gap !== undefined;
    for (let i = -1; free && i <= 1; i++) for (let j = -1; free && j <= 1; j++) free = !(cells.get(cellKey(cx + i, cy + j)) || []).some((q) => Math.hypot(q.x - o.x, (q.y - o.y) * 1.5) < gap * (q.w + o.w) / 2);
    if (!free) { out.add(o); if (o.f) gone.add(o.f); continue; }
    const k = cellKey(cx, cy);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(o);
  }
  let n = 0;
  for (const o of objects) if (!out.has(o)) objects[n++] = o;
  objects.length = n;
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

/** Berge stehen auf dem Land: Auf einer kleinen Insel wird der Berg kleiner, bis sein Fuß darauf passt. Sonst entfällt er. */
function mountainsAshore(objects) {
  let n = 0;
  for (const o of objects) {
    if (!/^(mtn_|detail_alpine|hill|desert_mesa)/.test(o.sprite) || o.big || !o.w || o.f?.properties.name_de) { objects[n++] = o; continue; }
    const at = footDy(o.sprite, o.h) / o.h, foot = o.y + o.h * at;
    const stands = (k) => (dx, dy) => {
      let sea = 0;
      for (const a of [-0.46, -0.3, -0.15, 0, 0.15, 0.3, 0.46]) for (const b of [0, 0.14]) if (wet(o.x + dx + a * o.w * k, foot + dy - b * o.h * k)) sea++;
      return sea < 2;
    };
    let k = 1, to = null;
    for (; k > 0.3 && !to; k -= 0.15) to = nearest(stands(k), 9);
    if (!to) continue;
    k += 0.15;
    if (k < 0.99) { const y = foot - o.h * k * at; Object.assign(o, { scale: (o.scale ?? 1) * k, w: o.w * k, h: o.h * k, y, moved: true }); }
    settle(o, to);
    objects[n++] = o;
  }
  objects.length = n;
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
  return [kind, range, o.wasteland ? "m" : o.arid ? "a" : "", regionOf(o.row), o.joined ? "v" : "", wind, kind === "marsh" && o.y < FROZEN ? "eis" : ""].join("|");
}

/** Pflanzen und Steine, die erst in der Nähe dazukommen, übernehmen die Zeichnung eines Vertreters derselben Sorte. */
function shareLooks(objects) {
  const groups = new Map();
  for (const q of looks) { const k = lookGroup(q); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); }
  for (const o of objects) {
    if (o.look || o.draw || o.d || !/^(tree_|dead_tree|bush|grass|rock)/.test(o.sprite)) continue;
    const list = groups.get(lookGroup(o));
    if (list) o.look = list[hashXY(o.x, o.y, 0x51ed) % list.length];
  }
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

/** Nach einer Drehung zeigen Bauten eine andere Seite. Bäume und Berge behalten ihre Flächen. */
function forgetDrawn() {
  const drawn = (o) => o.draw || o.small;
  for (const o of kept.keys()) if (drawn(o)) { keptParts -= o.parts.length; o.parts = undefined; kept.delete(o); }
  for (const cell of grid.values()) for (const o of cell) { if (o.d) o.parts = undefined; if (o.look && drawn(o.look)) o.look.parts = undefined; }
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
function cover(part = 0, parts = 1, ids = null) { // parts: auf mehrere Prozesse aufgeteilt, ids: nur diese Entdeckungen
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
  let n = 0;
  for (const cell of grid.values()) {
    for (const o of cell) {
      if (o.sprite !== "entdeckung" || (ids && !ids.includes(o.d.id)) || n++ % parts !== part) continue;
      const { seen, by } = visibility(o, near(o), eachPart);
      const mountain = rockHeight && [-8, 0, 8].some((dx) => [-8, 0, 8].some((dy) => rockHeight(Math.round(o.x + dx), Math.round(o.y + dy)) > 0)) ? 0 : mountains.reduce((m, q) => Math.min(m, Math.hypot(q.x - o.x, q.y - o.y)), Infinity);
      rows.push({ id: o.d.id, mountain, seen, by: by && (by.d?.id ?? by.props?.name_de ?? by.sprite), place: by?.props?.name_en });
    }
  }
  postMessage({ type: "cover", rows });
}

/** Fläche mit weichem Rand, Größe und (bei Bedarf) Dreiecken. */
function makePart(sk, tone, ring, f, place) {
  let ax = Infinity, ay = Infinity, bx = -Infinity, by = -Infinity;
  for (const [x, y] of ring) { if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
  return { sk, tone, ring, f, place, size: Math.max(bx - ax, by - ay), rim: undefined, tris: null };
}

function finishPart(p) {
  if (p.tris) return;
  p.rim = p.f && (p.f.soft || p.f.feather) ? rimOf(p.ring, p.f, p.tone === TONE.SHADOW) : null;
  const n = triangulate(p.rim ? p.rim.core : p.ring, scratch, 0, 0);
  p.tris = scratch.slice(0, n);
}

/** Umriss kleiner Pflanzen in der Ferne: jeder zweite oder dritte Punkt reicht. size in Bildpunkten. */
function coarser(p, size) {
  const step = size < 14 ? 3 : size < 40 ? 2 : 1;
  if (step === 1 || p.ring.length < 12 || p.f?.soft) return p;
  return (p.coarse ??= [])[step] ??= makePart(p.sk, p.tone, p.ring.filter((_, i) => i % step === 0), p.f, p.place);
}

/** Flächen eines einzelnen Objekts in Zeichenreihenfolge. */
function collectParts(o) { // in Mordor wird aus Lehm Asche, sonst leuchtet er auf dem dunklen Boden
  const parts = [];
  drawInto(o, { raw: (sk, t, polys, own, place) => { const f = own ?? (SOFT_TONES.has(t) ? SOFT : null), tone = o.burnt && t === TONE.EARTH ? TONE.ASH : t; for (const ring of polys) parts.push(makePart(sk, tone, ring, f, place)); } });
  parts.sort((a, b) => a.sk - b.sk);
  if (parts.length && isBuilt(o)) {
    for (const p of groundingOf(o, parts, wet)) parts.push(makePart(...p));
    parts.sort((a, b) => a.sk - b.sk);
  }
  const placed = parts.find((p) => p.place?.at)?.place;
  if (placed) for (const p of parts) { // aus der Ansicht an den Platz im Grundriss, der Shader dreht von dort aus
    p.place ??= { at: placed.origin, move: [0, 0] };
    if (p.place.at) { const [mx, my] = p.place.move; const base = p.place.base; p.ring = p.ring.map(([x, y, a = base?.[0] ?? 0, b = base?.[1] ?? 0]) => [x + mx, y + my, a, b]); if (p.f?.foot) p.f = { ...p.f, foot: { ...p.f.foot, y: p.f.foot.y + my } }; }
  }
  return parts;
}

const pause = () => new Promise((r) => setTimeout(r));

/** Nur Bauten sehen von jeder Seite anders aus, Bäume und Berge behalten ihr Bild. */
const lookName = (o, eighth) => (eighth && (o.draw || o.small || isBuilt(o)) ? `${o.lookId}@${eighth}` : o.lookId);

/** Bilder der Übersicht für eine Blickrichtung in Achteln (0 = nach Norden). */
async function stamps(style, eighth = 0) {
  const t0 = performance.now(), dir = dirOf(eighth * 45);
  if (eighth !== wantedEighth) return; // inzwischen weitergedreht
  const collect = (o) => {
    const was = sight.dir;
    sight.dir = drawnFrom(dir);
    try { return eighth ? collectParts(o).map((p) => faceOn(p, o, dir)) : collectParts(o); } finally { sight.dir = was; }
  };
  const chosen = eighth ? looks.filter((o) => lookName(o, eighth) !== o.lookId) : looks;
  const images = await paintLooks(chosen, collect, (o) => paletteRow(style, o.row), pause, (o) => lookName(o, eighth));
  postMessage({ type: "stamps", style, eighth, url: overviewUrl(eighth), images, ms: Math.round(performance.now() - t0) }, images.map((im) => im.data.buffer));
}

/** Fläche, wie sie auf dem Bildschirm steht. Sonst rückt und dreht erst der Shader sie dorthin. */
function faceOn(p, o, dir) {
  const q = p.place;
  if (!q) return p;
  if (o.far) { // alles dreht sich um den Fuß, er ist die Bildmitte
    const [u, v] = q.flat ? [0, 0] : turnTo(dir, q.at[0] - o.x, q.at[1] - o.far.y);
    const put = q.flat ? ([x, y]) => { const [a, b] = turnTo(dir, x - o.x, y - o.far.y); return [o.x + a, o.far.y + b]; } : ([x, y]) => [x - q.at[0] + o.x + u, y - q.at[1] + o.far.y + v];
    return { ...p, ring: p.ring.map(put), f: p.f?.foot && !q.flat ? { ...p.f, foot: { ...p.f.foot, y: put([0, p.f.foot.y])[1] } } : p.f };
  }
  if (q.flat) return { ...p, ring: p.ring.map(([x, y]) => { const [u, v] = turnTo(dir, x - o.x, y - o.y); return [o.x + u, o.y + v]; }) };
  // Der Platz auf der Karte dreht sich mit ihr, die Zeichnung steht aufrecht darauf
  const [ax, ay] = [q.at[0] - (q.origin ?? q.at)[0], q.at[1] - (q.origin ?? q.at)[1]], [u, v] = turnTo(dir, ax, ay), [mx, my] = [ax - u, ay - v];
  return { ...p, ring: p.ring.map(([x, y]) => [x - mx, y - my]), f: p.f?.foot ? { ...p.f, foot: { ...p.f.foot, y: p.f.foot.y - my } } : p.f };
}

/** Weicher Rand: core ist die volle Fläche, zum gleich langen Ring edge läuft die Farbe aus. */
function rimOf(ring, f, shadow) {
  if (f.soft && shadow) { // am dunkelsten am Fuß, sonst schwebt, was ihn wirft
    const [cx, cy] = contactOf(ring), at = (k) => ring.map(([x, y, ...fixed]) => [cx + (x - cx) * k, cy + (y - cy) * k, ...fixed]);
    return { core: at(0.5), edge: at(1.12) };
  }
  if (f.soft) {
    let cx = 0, cy = 0;
    for (const [x, y] of ring) { cx += x / ring.length; cy += y / ring.length; }
    const at = (k) => ring.map(([x, y, ...fixed]) => [cx + (x - cx) * k, cy + (y - cy) * k, ...fixed]);
    return { core: at(0.35), edge: at(1.2) };
  }
  const edge = offset(ring, f.feather);
  return edge.length === ring.length ? { core: ring, edge } : null;
}

const fixed = (v, k) => (v === undefined ? 0 : Math.max(-32767, Math.min(32767, Math.round(v * k * 200))));

/** Zeichnet alle Objekte im Kasten: verts = je Ecke x, y (Float32, ab Kasten-Ecke) und
 * Ton, Stufe, Deckkraft, Abstand über dem Fuß, Farbzeile (Bytes). */
function build(id, [x0, y0, x1, y1], zoom, tower, day, k, budget) {
  const t0 = performance.now();
  turn++;
  let list = [];
  for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
    for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
      for (const o of grid.get(cellKey(cx, cy)) || []) {
        if (o.tower && !tower) continue; // nach Saurons Fall
        const stage = o.d?.stage ?? o.stage;
        if (stage && !o.far && (STAGE_ZOOM[stage - 1] > k * 1.9 || (o.d && !inDays(o.d, day)))) continue; // kommt erst näher dran oder an anderen Tagen
        if (o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1 && (o.tier < 4 || zoom > 6.6)) list.push(o);
      }
    }
  }
  if (list.length > MAX_OBJECTS) list = list.sort((a, b) => a.tier - b.tier).slice(0, MAX_OBJECTS);

  // Was am Bildschirm kleiner als ein knapper Bildpunkt wäre, bleibt weg
  let px = 72 / Math.pow(2, zoom + 0.6);
  const parts = []; // [Reihenfolge, Fläche, Verschiebung x, y, Maßstab, Stufe, Farbzeile]
  let nV = 0, nI = 0;
  const turned = facing[1] !== 0 || facing[0] < 0, mid = [(x0 + x1) / 2, (y0 + y1) / 2], step = (Math.max(x1 - x0, y1 - y0) + GROUND_PAD * 2) / 65535, clamp16 = (v) => Math.max(0, Math.min(65535, Math.round((v + GROUND_PAD) / step)));
  const place = (sk, whole, ox, oy, k, late, row, plant, ground, far) => {
    if (whole.size * k * growAt(far?.grow, zoom) < (whole.f?.min ?? 0.8) * px) return;
    const p = plant ? coarser(whole, (whole.size * k) / px) : whole;
    finishPart(p);
    const m = p.ring.length;
    nV += m * (p.rim ? 2 : 1);
    nI += p.tris.length + (p.rim ? m * 6 : 0);
    const q = p.place; // eigener Platz eines Bauteils, sonst steht es am Fuß des ganzen Objekts
    const own = !q ? ground : q.flat ? [ground[0], ground[1], ground[2], ground[2] ? 3 : 0, 0, ground[5], ground[6]] : [clamp16(ox + q.at[0] * k - x0), clamp16(oy + q.at[1] * k - y0 + ground[2] / 8), ground[2], ground[3] + (q.solid ? 3 : 0), Math.max(1, Math.round(q.squash * 200)), ground[5], ground[6]];
    let rise = 0; // Am Hang steht jedes Bauteil so hoch wie der Boden unter ihm
    if (q && !q.flat && ground[3] === 2 && (ground[5] || ground[6])) {
      rise = Math.max(-5, Math.min(5, (ground[5] * (own[0] - ground[0]) + ground[6] * (own[1] - ground[1])) * step / 40));
      own[2] = Math.max(0, Math.min(255, Math.round(own[2] + rise * 8)));
    }
    parts.push([sk, p, ox, oy - rise, k, late, row, own, far?.mark ?? 0]);
  };
  const ranks = new Map(turned ? list.filter((o) => o.rank !== undefined).map((o) => [o, turnTo(facing, o.x, o.y)[1]]).sort((a, b) => a[1] - b[1]).map(([o], i) => [o, i]) : []);
  const collect = () => { for (const o of list) {
    const late = o.late ?? (o.tier >= 4 ? 2 : o.tier === 3 ? 1 : 0);
    const plant = /^(tree_|bush)/.test(o.sprite), foot = footOf(o);
    // Fuß: x, y, Höhe, Art (0 flach, 1 steht vor allem, 2 kann hinter einem Berg stehen)
    const low = foot?.[2];
    const ground = foot ? [clamp16(foot[0] - x0), clamp16(foot[1] - y0), Math.max(0, Math.min(255, Math.round(low * 8))), (o.ground ?? o.d?.ground) === undefined ? 1 : 2, 0, ...((o.ground ?? o.d?.ground) === undefined ? [0, 0] : (o.slope ??= slopeAt(foot[0], foot[1])))] : [0, 0, 0, 0];
    // Gedreht ist vorn etwas anderes: Die Reihenfolge folgt der neuen Tiefe
    const shift = o.rank !== undefined && turned ? (ranks.get(o) - o.rank) * 8 * 1024 : turned && foot && o.sprite !== "quelle" ? Math.round(turnTo(facing, foot[0] - mid[0], foot[1] - mid[1])[1] - (foot[1] - mid[1])) * 1024 : 0;
    eachPart(o, (sk, p, ox, oy, k, row) => place(sk + shift, p, ox, oy, k, late, row, plant, ground, o.far));
  } };
  collect();
  for (let i = 0; i < 8 && nI > budget * 3; i++) { // zu viel für den Speicher: gröber zeichnen
    px *= 1.35; parts.length = nV = nI = 0;
    collect();
  }
  parts.sort((a, b) => a[0] - b[0]);

  const buf = new ArrayBuffer(nV * VERTEX_BYTES);
  const f32 = new Float32Array(buf), u8 = new Uint8Array(buf), u16 = new Uint16Array(buf), i16 = new Int16Array(buf), i8 = new Int8Array(buf);
  const index = new Uint32Array(nI);
  let v = 0, n = 0;
  for (const [, { ring, rim, f, tone, tris }, ox, oy, k, late, row, ground, mark] of parts) {
    const first = v, m = ring.length, a = Math.round((f?.a ?? 1) * 255), foot = f?.foot;
    const vertex = (q, alpha) => {
      const x = q[0], y = q[1], b = v * VERTEX_BYTES;
      f32[v * 7] = ox + x * k - x0; f32[v * 7 + 1] = oy + y * k - y0;
      u8[b + 8] = tone; u8[b + 9] = late; u8[b + 10] = alpha;
      u8[b + 11] = foot ? Math.max(0, Math.min(254, ((foot.y - y) / foot.len) * FOOT_STEPS)) : 255;
      u8[b + 12] = row;
      u8[b + 13] = ground[2]; u16[v * 14 + 7] = ground[1]; u16[v * 14 + 8] = ground[0]; u8[b + 18] = ground[3];
      u8[b + 19] = ground[4] ?? 0; i16[v * 14 + 10] = fixed(q[2], k); i16[v * 14 + 11] = fixed(q[3], k); i8[b + 24] = ground[5] ?? 0; i8[b + 25] = ground[6] ?? 0; u8[b + 26] = mark;
      v++;
    };
    for (const q of rim ? rim.core : ring) vertex(q, a);
    const src = rim ? rim.core : ring;
    for (let i = 0; i < tris.length; i += 3) { // einheitlicher Umlauf: Kehrt er sich beim Drehen um, sieht man die Wand von hinten
      const [a, b, c] = [src[tris[i]], src[tris[i + 1]], src[tris[i + 2]]], turnedBack = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
      index[n++] = first + tris[i]; index[n++] = first + tris[i + (turnedBack ? 2 : 1)]; index[n++] = first + tris[i + (turnedBack ? 1 : 2)];
    }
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
    type: "built", facing: facing.join(), step, id, tower, day, box: [x0, y0, x1, y1], verts: buf, index: used.buffer, features: parts.length,
    ms: Math.round(performance.now() - t0),
  }, [buf, used.buffer]);
  forgetParts();
}

let ready = null;
let latest = 0;
let planter = null, beds = null; // Landschaft: Pflanzplan und bestellte Kacheln, die wichtigsten zuerst
async function plantBeds() {
  while (beds?.length) {
    const { id, level, i, j } = beds.shift();
    await pause(); // Zeichnungen und neue Bestellungen vorlassen
    const { counts, data } = planter(level, i, j);
    postMessage({ type: "planted", id, counts, data }, [data.buffer]);
  }
  beds = null;
}
let turnedTo = null; // neueste Blickrichtung, die noch nicht übernommen ist. Überholte entfallen, sonst stauen sie sich
function catchUp() {
  if (!turnedTo) return;
  const { bearing, turning } = turnedTo;
  turnedTo = null;
  face(bearing, turning);
}
/** Bodenhöhen für die Heere (army_ground.js), einmal nach dem Start. */
function sendArmyGround() {
  const [x0, y0, x1, y1] = WAR_LANDS, wide = (x1 - x0) / STEP + 1, tall = (y1 - y0) / STEP + 1, out = new Uint16Array(wide * tall);
  for (let j = 0; j < tall; j++) for (let i = 0; i < wide; i++) out[j * wide + i] = Math.max(0, Math.min(65535, rise(x0 + i * STEP, y0 + j * STEP) * 1000));
  const [a0, b0, a1, b1] = ROAMED, w = (a1 - a0) / WAVE_STEP + 1, t = (b1 - b0) / WAVE_STEP + 1, waves = new Uint16Array(w * t);
  for (let j = 0; j < t; j++) for (let i = 0; i < w; i++) { const x = a0 + i * WAVE_STEP, y = b0 + j * WAVE_STEP; waves[j * w + i] = Math.max(0, (rise(x, y) - (x > PASS[0] && y > PASS[1] && x < PASS[2] && y < PASS[3] ? 0 : lift(x, y))) * 1000); }
  postMessage({ type: "armyGround", grid: out, waves }, [out.buffer, waves.buffer]);
}
let wantedEighth = 0; // zuletzt verlangte Blickrichtung der Übersicht
onmessage = async ({ data }) => {
  try {
    if (data.type === "raw") { gotHeights(data.ground); return; }
    if (data.type === "init") ready = init(data.origin, data.peaks || [], { labels: data.labels, cities: data.cities });
    if (data.type === "build") latest = data.id;
    if (data.type === "face") turnedTo = data;
    if (data.type === "stamps") wantedEighth = data.eighth ?? 0;
    await ready;
    if (data.type === "init" && lateLabels) { await pause(); await pause(); lateLabels(); lateLabels = null; }
    if (data.type === "init" && rockHeight) { await pause(); sendArmyGround(); } // erst das Bild, dann die beste Seite für jeden Namen
    if (data.type === "build") {
      for (const box of [data.quick, data.box]) {
        if (!box) continue;
        await pause(); // neuere Anfragen vorlassen
        if (data.id !== latest) continue;
        catchUp();
        build(data.id, box, data.zoom, data.tower, data.day, data.k, data.budget);
      }
      if (data.id === latest && data.k > 2.5) await faceNames(data.box, data.id);
    }
    if (data.type === "face") { await pause(); if (turnedTo === data) catchUp(); }
    if (data.type === "stamps") await stamps(data.style, data.eighth);
    if (data.type === "plant" && planter) { const idle = !beds; beds = data.tiles; if (idle) await plantBeds(); }
    if (data.type === "cover") cover(data.part, data.parts, data.ids);
  } catch (err) {
    postMessage({ type: "error", message: String(err?.message || err) });
  }
};
