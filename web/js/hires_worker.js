/**
 * Hintergrund-Prozess für die Vektor-Kunst: lädt die Symbol-Positionen, wählt die Objekte im
 * Kartenausschnitt, lässt hires_art.js und hires_small.js die Polygone zeichnen und zerlegt sie in
 * Dreiecke. Die fertigen Puffer gehen ohne Kopie an hires_layer.js, die Oberfläche bleibt frei.
 *
 * Eingang: { type: "init", origin } | { type: "build", id, box: [x0, y0, x1, y1], zoom }
 * Ausgang: { type: "places", url, count, extents } | { type: "ready", count }
 *        | { type: "built", id, box, verts, index, features, ms } | { type: "error", message }
 */

import { lngLatToData } from "./proj.js";
import { buildObject, isVectorSprite, MTN_FOOT } from "./hires_art.js";
import { triangulate } from "./triangulate.js";
import { buildPlaces, isPlace, placeExtents } from "./hires_places.js";
import { buildSmall, isSmallSprite } from "./hires_small.js";

const CELL = 96;
const WASTE_RADIUS = 60; // Umkreis um Mordor-Symbole, in dem nichts Grünes wächst
const MAX_OBJECTS = 24000;
/** Liegt flach am Boden. Alles andere steht aufrecht und wird nach seinem Fußpunkt gestapelt. */
const FLAT = /^(field_patch|vineyard|marsh|dune|ice_floe|oasis|mordor_|detail_stone_bridge|grass)/;
const footDy = (sprite, h) => (/^(mtn_|detail_alpine)/.test(sprite) ? h * MTN_FOOT : /^(hill|desert_mesa)/.test(sprite) ? h * 0.38 : /tree|pine|oak|mallorn/.test(sprite) ? h * 0.45 : 3);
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
  const heroes = {}; // Platz für die Schrift über und unter den großen Bergen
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
    const size = (p.scale || 1) / (dim.pixelRatio || 2);
    if (p.cat === "hero_mountain" && p.name_de) heroes[p.name_de] = { up: dim.height * size * 0.92, down: 3 };
    objects.push({
      x, y, small, sprite: p.sprite, scale: p.scale, dir: p.dir, side: p.side, span: p.span, w: dim.width * size, h: dim.height * size,
      sort: Math.round(FLAT.test(p.sprite) ? y : 20000 + y + footDy(p.sprite, dim.height * size)), tier: p.tier, big: p.cat === "hero_mountain",
    });
  }
  // Benannte Orte gibt es einmal für die ganze Karte
  postMessage({ type: "places", url: toBlobUrl(buildPlaces(places)), count: places.length, extents: { ...placeExtents(places), ...heroes } });
  for (const o of objects) {
    // Bäume bleiben grün: die stehen nicht in Mordor, sondern am Rand in Ithilien
    o.wasteland = /^(hill|bush|grass|rock)/.test(o.sprite)
      && mordor.some(([mx, my]) => Math.hypot(mx - o.x, my - o.y) < WASTE_RADIUS);
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(o);
  }
  postMessage({ type: "ready", count: objects.length });
}

/** Zeichnet alle Objekte im Kasten: verts = je Ecke x, y (Float32, ab Kasten-Ecke) und Ton, Stufe (Bytes). */
function build(id, [x0, y0, x1, y1], zoom) {
  const t0 = performance.now();
  let list = [];
  for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
    for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
      for (const o of grid.get(cellKey(cx, cy)) || []) {
        if (o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1 && (o.tier < 4 || zoom > 6.6)) list.push(o);
      }
    }
  }
  if (list.length > MAX_OBJECTS) list = list.sort((a, b) => a.tier - b.tier).slice(0, MAX_OBJECTS);

  // Was am Bildschirm kleiner als ein knapper Bildpunkt wäre, bleibt weg
  const minSize = 0.8 / (Math.pow(2, zoom + 0.6) / 72);
  const parts = [];
  let late = 0;
  const out = {
    raw(sk, tone, polys) {
      for (const ring of polys) {
        let ax = Infinity, ay = Infinity, bx = -Infinity, by = -Infinity;
        for (const [x, y] of ring) { if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
        if (bx - ax < minSize && by - ay < minSize) continue;
        parts.push({ sk, tone, ring, late });
      }
    },
  };
  for (const o of list) {
    late = o.tier >= 4 ? 1 : 0;
    (o.small ? buildSmall : buildObject)(o, out);
  }
  parts.sort((a, b) => a.sk - b.sk);

  let nV = 0;
  for (const p of parts) nV += p.ring.length;
  const buf = new ArrayBuffer(nV * 12);
  const f32 = new Float32Array(buf), u8 = new Uint8Array(buf);
  const index = new Uint32Array(Math.max(0, (nV - 2 * parts.length) * 3));
  let v = 0, n = 0;
  for (const { ring, tone, late: l } of parts) {
    const first = v;
    for (const [x, y] of ring) {
      f32[v * 3] = x - x0; f32[v * 3 + 1] = y - y0;
      u8[v * 12 + 8] = tone; u8[v * 12 + 9] = l;
      v++;
    }
    n = triangulate(ring, index, n, first);
  }
  const used = index.slice(0, n);
  postMessage({
    type: "built", id, box: [x0, y0, x1, y1], verts: buf, index: used.buffer, features: parts.length,
    ms: Math.round(performance.now() - t0),
  }, [buf, used.buffer]);
}

let ready = null;
let latest = 0;
onmessage = async ({ data }) => {
  try {
    if (data.type === "init") ready = init(data.origin);
    if (data.type === "build") latest = data.id;
    await ready;
    if (data.type === "build") {
      await new Promise((r) => setTimeout(r)); // neuere Anfragen vorlassen
      if (data.id === latest) build(data.id, data.box, data.zoom);
    }
  } catch (err) {
    postMessage({ type: "error", message: String(err?.message || err) });
  }
};
