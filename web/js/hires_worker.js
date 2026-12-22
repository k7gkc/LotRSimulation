/**
 * Hintergrund-Prozess für die Vektor-Kunst: lädt die Symbol-Positionen, wählt die Objekte im
 * Kartenausschnitt und lässt hires_art.js und hires_small.js die Polygone zeichnen. Das Ergebnis geht als Blob-URL
 * zurück, die MapLibre in seinem eigenen Worker lädt. Die Oberfläche bleibt so frei.
 *
 * Eingang: { type: "init", origin } | { type: "build", id, box: [x0, y0, x1, y1] }
 * Ausgang: { type: "places", url, count, extents } | { type: "ready", count } | { type: "built", id, url, features, ms } | { type: "error", message }
 */

import { lngLatToData } from "./proj.js";
import { buildObject, isVectorSprite } from "./hires_art.js";
import { buildPlaces, isPlace, placeExtents } from "./hires_places.js";
import { buildSmall, isSmallSprite } from "./hires_small.js";

const CELL = 96;
const WASTE_RADIUS = 60; // Umkreis um Mordor-Symbole, in dem nichts Grünes wächst
const MAX_OBJECTS = 9000;
const TREE_SCALE = 0.68; // Bäume neben Häusern, im Verhältnis zur Größe der alten Sprites
const LOG_SCALE = 0.3; // Umgestürzte Stämme
const isTree = (sprite) => /^(tree_|dead_tree|detail_tall_pine|detail_gnarled_oak|detail_mallorn_flet)/.test(sprite);
/** Freier Platz um Siedlungen und Felder: [halbe Breite, nach oben, nach unten] in Daten-Pixeln. */
const CLEARING = [[/^village_/, 15, 6, 13], [/^(field_patch|vineyard)/, 14, 8, 11]];
const grid = new Map();
const cellKey = (cx, cy) => cx * 4096 + cy;

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} für ${url}`);
  return res.json();
}

function toBlobUrl(features) {
  return URL.createObjectURL(new Blob([JSON.stringify({ type: "FeatureCollection", features })], { type: "application/json" }));
}

async function init(origin) {
  const [dims, ...files] = await Promise.all([
    getJSON(`${origin}/sprites/papier/sprite@2x.json`), // Maße sind in allen Stilen gleich
    getJSON(`${origin}/data/symbols.geojson`),
    getJSON(`${origin}/data/symbols_detail.geojson`),
  ]);
  const mordor = [];
  const objects = [];
  const places = [];
  for (const f of files.flatMap((gj) => gj.features)) {
    const p = f.properties;
    const [x, y] = lngLatToData(...f.geometry.coordinates);
    if (/^(mtn_mordor|mordor_)/.test(p.sprite)) {
      mordor.push([x, y]);
    }
    if (isPlace(p)) places.push({ x, y, props: p });
    const dim = dims[p.sprite];
    const small = isSmallSprite(p.sprite);
    if (!dim || !(small || isVectorSprite(p.sprite))) continue;
    const size = ((p.scale || 1) * (isTree(p.sprite) ? TREE_SCALE : p.sprite === "detail_fallen_log" ? LOG_SCALE : 1)) / (dim.pixelRatio || 2);
    objects.push({
      x, y, small, sprite: p.sprite, scale: p.scale, dir: p.dir, side: p.side, span: p.span, w: dim.width * size, h: dim.height * size,
      sort: p.sort_key ?? Math.round(y), tier: p.tier, big: p.cat === "hero_mountain",
    });
  }
  // Benannte Orte gibt es einmal für die ganze Karte
  postMessage({ type: "places", url: toBlobUrl(buildPlaces(places)), count: places.length, extents: placeExtents(places) });
  const clearings = new Map();
  for (const o of objects) {
    const c = CLEARING.find(([re]) => re.test(o.sprite));
    if (!c) continue;
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!clearings.has(k)) clearings.set(k, []);
    clearings.get(k).push([o.x, o.y, c[1], c[2], c[3]]);
  }
  const inClearing = ({ x, y }) => {
    const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      for (const [cx, cy, w, up, down] of clearings.get(cellKey(gx + i, gy + j)) || []) {
        if (Math.abs(x - cx) < w && y > cy - up && y < cy + down) return true;
      }
    }
    return false;
  };
  for (const o of objects) {
    if (isTree(o.sprite) && inClearing(o)) continue;
    // Bäume bleiben grün: die stehen nicht in Mordor, sondern am Rand in Ithilien
    o.wasteland = /^(hill|bush|grass|rock)/.test(o.sprite)
      && mordor.some(([mx, my]) => Math.hypot(mx - o.x, my - o.y) < WASTE_RADIUS);
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(o);
  }
  postMessage({ type: "ready", count: objects.length });
}

function build(id, [x0, y0, x1, y1]) {
  const t0 = performance.now();
  let list = [];
  for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
    for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
      for (const o of grid.get(cellKey(cx, cy)) || []) {
        if (o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1) list.push(o);
      }
    }
  }
  if (list.length > MAX_OBJECTS) {
    list = list.sort((a, b) => a.tier - b.tier).slice(0, MAX_OBJECTS);
  }
  const features = [];
  for (const o of list) (o.small ? buildSmall : buildObject)(o, features);
  postMessage({
    type: "built", id, url: toBlobUrl(features), features: features.length,
    ms: Math.round(performance.now() - t0),
  });
}

let ready = null;
onmessage = async ({ data }) => {
  try {
    if (data.type === "init") ready = init(data.origin);
    await ready;
    if (data.type === "build") build(data.id, data.box);
  } catch (err) {
    postMessage({ type: "error", message: String(err?.message || err) });
  }
};
