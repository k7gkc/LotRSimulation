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
import { buildHero, buildObject, isVectorSprite, MOUNT_DOOM_CRATER, MTN_FOOT, TONE } from "./hires_art.js";
import { offset } from "./hires_kit.js";
import { triangulate } from "./triangulate.js";
import { buildPlace, isPlace, placeExtents, placeHits } from "./hires_places.js";
import { buildSmall, isSmallSprite } from "./hires_small.js";

const CELL = 96;
const WASTE_RADIUS = 60; // Umkreis um Mordor-Symbole, in dem nichts Grünes wächst
const MAX_OBJECTS = 24000;
/** Liegt flach am Boden. Alles andere steht aufrecht und wird nach seinem Fußpunkt gestapelt. */
const FLAT = /^(field_patch|vineyard|marsh|dune|ice_floe|oasis|mordor_|detail_stone_bridge|grass)/;
const footDy = (sprite, h) => (/^(mtn_|detail_alpine)/.test(sprite) ? h * MTN_FOOT : /^(hill|desert_mesa)/.test(sprite) ? h * 0.38 : /tree|pine|oak|mallorn/.test(sprite) ? h * 0.45 : 3);
/** Schatten, Nebel und Glut haben nie einen harten Rand. */
const SOFT_TONES = new Set([TONE.SHADOW, TONE.MIST, TONE.GLOW, TONE.SMOKE]);
const SOFT = { soft: true };
const FOOT_STEPS = 40; // Stufen je Auslauf-Länge, der Shader rechnet damit zurück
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

async function init(origin, peaks) {
  const [dims, ...files] = await Promise.all([
    getJSON(`${origin}/sprites/papier/sprite@2x.json`), // Maße sind in allen Stilen gleich
    getJSON(`${origin}/data/symbols.geojson`),
    getJSON(`${origin}/data/symbols_detail.geojson`),
  ]);
  const mordor = [];
  const dunes = [];
  const objects = [];
  const places = [];
  const heroes = {}; // Platz für die Schrift über und unter den großen Bergen
  for (const f of files.flatMap((gj) => gj.features)) {
    const p = f.properties;
    const [x, y] = lngLatToData(...f.geometry.coordinates);
    if (/^(mtn_mordor|mordor_)/.test(p.sprite)) {
      mordor.push([x, y]);
    }
    if (/^dune/.test(p.sprite)) dunes.push([x, y]);
    if (isPlace(p)) places.push({ x, y, props: p });
    const dim = dims[p.sprite];
    const small = isSmallSprite(p.sprite);
    if (!dim || !(small || isVectorSprite(p.sprite))) continue;
    const size = (p.scale || 1) / (dim.pixelRatio || 2);
    if (p.cat === "hero_mountain" && p.name_de) heroes[p.name_de] = { up: dim.height * size * 0.92, down: 3 };
    objects.push({
      x, y, small, sprite: p.sprite, scale: p.scale, dir: p.dir, side: p.side, span: p.span, ring: p.ring, crop: p.crop, w: dim.width * size, h: dim.height * size,
      sort: Math.round(FLAT.test(p.sprite) ? y : 20000 + y + footDy(p.sprite, dim.height * size)), tier: p.tier, big: p.cat === "hero_mountain",
    });
  }
  places.sort((a, b) => a.y - b.y).forEach((q, rank) => objects.push({ x: q.x, y: q.y, sprite: q.props.sprite, tier: 0, draw: buildPlace, props: q.props, rank }));
  for (const [x, y] of peaks) objects.push({ x, y, sprite: "icon_beacon_peak", tier: 0, draw: buildHero });
  const [vx, vy] = MOUNT_DOOM_CRATER;
  objects.push({ x: vx, y: vy, sprite: "mtn_volcano", tier: 0, draw: buildHero, volcano: true });
  postMessage({ type: "places", url: toBlobUrl(placeHits(places)), count: places.length, extents: { ...placeExtents(places), ...heroes } });
  const close = (list, o, r) => list.some(([x, y]) => Math.abs(x - o.x) < r && Math.hypot(x - o.x, y - o.y) < r);
  for (const o of objects) {
    // Bäume bleiben grün: die stehen nicht in Mordor, sondern am Rand in Ithilien
    if (/^(hill|bush|grass|rock)/.test(o.sprite)) {
      o.wasteland = close(mordor, o, WASTE_RADIUS);
      o.arid = !o.wasteland && /^(hill|bush|grass)/.test(o.sprite) && close(dunes, o, WASTE_RADIUS);
    }
    if (/^marsh_\d/.test(o.sprite) && close(mordor, o, WASTE_RADIUS * 0.6)) continue; // keine Seerosen in Mordor
    const k = cellKey(Math.floor(o.x / CELL), Math.floor(o.y / CELL));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(o);
  }
  postMessage({ type: "ready", count: objects.length });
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
 * Ton, Stufe, Deckkraft, Abstand über dem Fuß (Bytes). */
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
    raw(sk, tone, polys, f = SOFT_TONES.has(tone) ? SOFT : null) {
      for (const ring of polys) {
        let ax = Infinity, ay = Infinity, bx = -Infinity, by = -Infinity;
        for (const [x, y] of ring) { if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
        if (bx - ax < minSize && by - ay < minSize) continue;
        parts.push({ sk, tone, ring, late, f, rim: f && (f.soft || f.feather) ? rimOf(ring, f) : null });
      }
    },
  };
  for (const o of list) {
    late = o.tier >= 4 ? 1 : 0;
    (o.draw ?? (o.small ? buildSmall : buildObject))(o, out);
  }
  parts.sort((a, b) => a.sk - b.sk);

  let nV = 0, nI = 0;
  for (const { ring, rim } of parts) {
    nV += ring.length * (rim ? 2 : 1);
    nI += (ring.length - 2 + (rim ? ring.length * 2 : 0)) * 3;
  }
  const buf = new ArrayBuffer(nV * 12);
  const f32 = new Float32Array(buf), u8 = new Uint8Array(buf);
  const index = new Uint32Array(nI);
  let v = 0, n = 0;
  for (const { ring, rim, f, tone, late: l } of parts) {
    const first = v, m = ring.length, a = Math.round((f?.a ?? 1) * 255), foot = f?.foot;
    const vertex = ([x, y], alpha) => {
      f32[v * 3] = x - x0; f32[v * 3 + 1] = y - y0;
      u8[v * 12 + 8] = tone; u8[v * 12 + 9] = l; u8[v * 12 + 10] = alpha;
      u8[v * 12 + 11] = foot ? Math.max(0, Math.min(254, ((foot.y - y) / foot.len) * FOOT_STEPS)) : 255;
      v++;
    };
    for (const q of rim ? rim.core : ring) vertex(q, a);
    n = triangulate(rim ? rim.core : ring, index, n, first);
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
}

let ready = null;
let latest = 0;
onmessage = async ({ data }) => {
  try {
    if (data.type === "init") ready = init(data.origin, data.peaks || []);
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
