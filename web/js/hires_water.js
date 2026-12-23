/**
 * Wasser ohne Nahtstellen (hires_water.js, läuft in hires_worker.js). Im Export sind breite Flüsse Seen und
 * die Mündungen Meer, beide mit eigener Uferlinie quer durch den Strom. Hier fallen die Linien weg, auf deren
 * beiden Seiten Wasser liegt, und das Meer bekommt eine eigene Fläche in der Farbe der Seen und Flüsse.
 * Flüsse enden an der Küste, im Export laufen sie als Strich ins Meer weiter.
 */

import { DATA_H, DATA_W, dataToLngLat, lngLatToData } from "./proj.js";

const STEP = 3; // Länge der geprüften Uferstücke in Daten-Pixeln
const REACH = [-5, -2.5, 0, 2.5, 5]; // so weit wird quer zum Ufer geprüft

/** Zerlegt eine Uferlinie in Stücke, an denen wirklich Land liegt. */
function openShore(ring, ground, out) {
  let line = [];
  const cut = () => { if (line.length > 1) out.push(line); line = []; };
  for (let i = 1; i < ring.length; i++) {
    const [ax, ay] = lngLatToData(...ring[i - 1]), [bx, by] = lngLatToData(...ring[i]);
    const len = Math.hypot(bx - ax, by - ay);
    if (!len) continue;
    const n = Math.ceil(len / STEP), nx = -(by - ay) / len, ny = (bx - ax) / len;
    for (let j = 0; j < n; j++) {
      const at = (t) => [ax + (bx - ax) * t, ay + (by - ay) * t];
      const [mx, my] = at((j + 0.5) / n);
      const inside = REACH.every((r) => { const c = ground(mx + nx * r, my + ny * r); return c === 1 || c === 2; });
      if (inside) { cut(); continue; }
      if (!line.length) line.push(dataToLngLat(...at(j / n)));
      line.push(dataToLngLat(...at((j + 1) / n)));
    }
  }
  cut();
}

const polygonsOf = ({ type, coordinates }) => (type === "MultiPolygon" ? coordinates : [coordinates]);
const shoreFeature = (geometries, properties, ground) => {
  const lines = [];
  for (const g of geometries) for (const poly of polygonsOf(g)) for (const ring of poly) openShore(ring, ground, lines);
  return { type: "Feature", properties, geometry: { type: "MultiLineString", coordinates: lines } };
};

const BAND = 8; // Höhe der Streifen, nach denen die Küstenlinien sortiert sind

/** Baut (x, y) => liegt der Punkt auf Land. Zählt, wie viele Küstenlinien rechts davon liegen. */
function landTest(polys) {
  const bands = Array.from({ length: Math.ceil(DATA_H / BAND) + 1 }, () => []);
  for (const poly of polys) for (const ring of poly) {
    const pts = ring.map((q) => lngLatToData(...q));
    for (let i = 1; i < pts.length; i++) {
      const edge = [...pts[i - 1], ...pts[i]], lo = Math.min(edge[1], edge[3]), hi = Math.max(edge[1], edge[3]);
      for (let b = Math.max(0, Math.floor(lo / BAND)); b <= Math.min(bands.length - 1, Math.floor(hi / BAND)); b++) bands[b].push(edge);
    }
  }
  return (x, y) => {
    let land = false;
    for (const [ax, ay, bx, by] of bands[Math.floor(y / BAND)] ?? []) if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) land = !land;
    return land;
  };
}

/** Schneidet die Teile der Flüsse weg, die im Meer liegen. */
function endAtCoast(rivers, isLand) {
  return rivers.features.flatMap((f) => {
    const pts = f.geometry.coordinates.map((q) => lngLatToData(...q)), lines = [];
    let line = isLand(...pts[0]) ? [f.geometry.coordinates[0]] : [], whole = line.length > 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let j = 1; j <= n; j++) {
        const x = ax + ((bx - ax) * j) / n, y = ay + ((by - ay) * j) / n, land = isLand(x, y);
        if (land && (j === n || !line.length)) line.push(j === n ? f.geometry.coordinates[i] : dataToLngLat(x, y));
        if (land) continue;
        whole = false;
        if (line.length) { line.push(dataToLngLat(x, y)); lines.push(line); line = []; } // reicht höchstens einen Pixel ins Wasser
      }
    }
    if (whole) return [f];
    if (line.length > 1) lines.push(line);
    return lines.map((coordinates) => ({ ...f, geometry: { type: "LineString", coordinates } }));
  });
}

/** Liefert { coast, lakeShore, sea, rivers } als Feature-Listen für die gleichnamigen Quellen in map_styles.js. */
export function joinWater(coastline, lakes, rivers, ground) {
  const land = coastline.features.filter((f) => f.properties.kind === "land");
  const coast = [...coastline.features.filter((f) => f.properties.kind !== "land"), shoreFeature(land.map((f) => f.geometry), { kind: "land" }, ground)];
  const polys = land.flatMap((f) => polygonsOf(f.geometry));
  const frame = [[0, 0], [DATA_W, 0], [DATA_W, DATA_H], [0, DATA_H], [0, 0]].map((q) => dataToLngLat(...q));
  const sea = [[frame, ...polys.map((p) => p[0])], ...polys.flatMap((p) => p.slice(1).map((hole) => [hole]))];
  return {
    coast,
    lakeShore: [shoreFeature(lakes.features.map((f) => f.geometry), {}, ground)],
    rivers: endAtCoast(rivers, landTest(polys)),
    sea: sea.map((coordinates) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates } })),
  };
}
