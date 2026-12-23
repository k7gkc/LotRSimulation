/**
 * Wasser ohne Nahtstellen (hires_water.js, läuft in hires_worker.js). Im Export sind breite Flüsse Seen und
 * die Mündungen Meer, beide mit eigener Uferlinie quer durch den Strom. Hier fallen die Linien weg, auf deren
 * beiden Seiten Wasser liegt, und das Meer bekommt eine eigene Fläche in der Farbe der Seen und Flüsse.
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

/** Liefert { coast, lakeShore, sea } als Feature-Listen für die gleichnamigen Quellen in map_styles.js. */
export function joinWater(coastline, lakes, ground) {
  const land = coastline.features.filter((f) => f.properties.kind === "land");
  const coast = [...coastline.features.filter((f) => f.properties.kind !== "land"), shoreFeature(land.map((f) => f.geometry), { kind: "land" }, ground)];
  const polys = land.flatMap((f) => polygonsOf(f.geometry));
  const frame = [[0, 0], [DATA_W, 0], [DATA_W, DATA_H], [0, DATA_H], [0, 0]].map((q) => dataToLngLat(...q));
  const sea = [[frame, ...polys.map((p) => p[0])], ...polys.flatMap((p) => p.slice(1).map((hole) => [hole]))];
  return {
    coast,
    lakeShore: [shoreFeature(lakes.features.map((f) => f.geometry), {}, ground)],
    sea: sea.map((coordinates) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates } })),
  };
}
