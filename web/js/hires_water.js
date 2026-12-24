/**
 * Wasser und Grenzen (hires_water.js, läuft in water_worker.js). Das Wasser der Karte kommt fertig aus
 * tools/web_export/wasser.py (water.geojson). Fehlt die Datei, etwa bei einer älteren Kartendaten-ZIP, baut
 * plainWater() aus den alten Dateien dieselben Merkmale ohne Verlauf und Schattenseite.
 */

import { lngLatToData } from "./proj.js";

const polygonsOf = ({ type, coordinates }) => (type === "MultiPolygon" ? coordinates : [coordinates]);
const linesOf = ({ type, coordinates }) => (type === "MultiLineString" ? coordinates : [coordinates]);
const feature = (properties, type, coordinates) => ({ type: "Feature", properties, geometry: { type, coordinates } });

/** Ersatz für water.geojson aus den Dateien des Exports. Das Meer zeigen dann nur die Kacheln. */
export function plainWater(coastline, lakes, rivers) {
  const rings = (list) => list.flatMap((f) => polygonsOf(f.geometry).flat());
  return [
    ...lakes.features.map((f) => ({ ...f, properties: { kind: f.properties.kind } })),
    feature({ kind: "shore", t: 1, s: 0.5 }, "MultiLineString", rings(coastline.features.filter((f) => f.properties.kind === "land"))),
    feature({ kind: "shore", t: 0, s: 0.5 }, "MultiLineString", rings(lakes.features)),
    ...rivers.features.map((f) => feature({ kind: "stream", tier: f.properties.width_tier, w: f.properties.width_tier, c: 0.6 }, "MultiLineString", linesOf(f.geometry))),
  ];
}

const HOLE = 800; // Umfang, bis zu dem ein einseitiger Ring als Loch gilt

/**
 * Grenzen ohne Kringel: Seen und unbewohnte Berge sind im Export Löcher im Reich und bekommen dort eine eigene
 * Grenze. Ein Ring bleibt, wenn auf der anderen Seite ein zweites Reich liegt oder das Gebiet groß genug ist. Die
 * Freien Völker sind kein Reich, ihre Linie zählt nur dort, wo ein anderes anschließt.
 */
export function cleanBorders(borders) {
  const span = (l) => [0, 1].flatMap((i) => { const v = l.map((q) => q[i]); return [Math.min(...v), Math.max(...v)]; });
  const close = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.03);
  const lines = borders.features.flatMap((f) => f.geometry.coordinates.map((l) => ({ phase: f.properties.phase_idx, faction: f.properties.faction, box: span(l) })));
  return borders.features.map((f) => {
    const { phase_idx: phase, faction } = f.properties;
    const coordinates = f.geometry.coordinates.filter((l) => {
      if (!isRing(l) && faction !== "free") return true;
      const pts = l.map((q) => lngLatToData(...q));
      let around = 0;
      for (let i = 1; i < pts.length; i++) around += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (around > HOLE && faction !== "free") return true;
      const box = span(l);
      return lines.some((r) => r.phase === phase && r.faction !== faction && close(r.box, box));
    });
    return { ...f, geometry: { type: "MultiLineString", coordinates } };
  });
}
const isRing = (l) => l.length > 3 && Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]) < 0.01;
