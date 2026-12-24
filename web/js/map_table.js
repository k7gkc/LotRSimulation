/**
 * Der Schreibtisch in Beutelsend, auf dem die Karte liegt: Kacheln aus tools/tisch_zeichnen.py mit
 * einem Loch für die Karte, darüber der gedruckte Zierrahmen als scharfe Vektoren.
 * Die Ebene liegt über der Karte und deckt alles ab, was über deren Rand hinausragt.
 */

import { DATA_W, DATA_H, dataToLngLat } from "./proj.js";

/** Fläche des Tisches und des Kartenblatts in Daten-Pixeln: [x0, y0, x1, y1]. */
const TABLE = [-5120, -4096, 13312, 9728];
export const SHEET = [-420, -420, DATA_W + 420, DATA_H + 420];

export function boundsOf([x0, y0, x1, y1]) {
  const [w, n] = dataToLngLat(x0, y0), [e, s] = dataToLngLat(x1, y1);
  return [[w, s], [e, n]];
}
export const TABLE_BOUNDS = boundsOf(TABLE);

const LOOK = {
  papier: { ink: "#3d2814", pale: "#ead9b2", accent: "#8a3b22", paint: { "raster-saturation": -0.06 } },
  farbe: { ink: "#3a2513", pale: "#ecdcb6", accent: "#93381f", paint: {} },
  nacht: { ink: "#1a110a", pale: "#8d7a58", accent: "#6b2b1c", paint: { "raster-brightness-max": 0.52, "raster-saturation": -0.12 } },
};

/** Zierrahmen: Haarlinie an der Karte, Maßstabsleiste, kräftige Linie, Sterne in den Ecken. */
function frameFeatures() {
  const out = [];
  const add = (c, rings) => out.push({
    type: "Feature",
    properties: { c },
    geometry: { type: "Polygon", coordinates: rings.map((r) => [...r, r[0]].map(([x, y]) => dataToLngLat(x, y))) },
  });
  const box = (d) => [[-d, -d], [DATA_W + d, -d], [DATA_W + d, DATA_H + d], [-d, DATA_H + d]];
  const band = (c, a, b) => add(c, [box(b), box(a).reverse()]);
  const rect = (c, x0, y0, x1, y1) => add(c, [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]);
  const star = (c, x, y, r, inner, n = 8, turn = 0) => add(c, [Array.from({ length: n * 2 }, (_, i) => {
    const a = turn + (i * Math.PI) / n, k = i % 2 ? inner : i % 4 === 0 ? r : r * 0.66;
    return [x + Math.sin(a) * k, y - Math.cos(a) * k];
  })]);

  band("ink", -4, 5);
  band("ink", 26, 31);
  band("pale", 31, 57);
  band("ink", 57, 62);
  band("ink", 84, 100);
  band("ink", 112, 116);
  // Maßstabsleiste: abwechselnd dunkel, in der Mitte geteilt wie bei alten Landkarten
  const nx = 64, ny = 44, sx = DATA_W / nx, sy = DATA_H / ny;
  for (let i = 0; i < nx; i++) {
    const [a, b] = i % 2 ? [31, 44] : [44, 57];
    rect("ink", i * sx, -b, (i + 1) * sx, -a);
    rect("ink", i * sx, DATA_H + a, (i + 1) * sx, DATA_H + b);
  }
  for (let i = 0; i < ny; i++) {
    const [a, b] = i % 2 ? [31, 44] : [44, 57];
    rect("ink", -b, i * sy, -a, (i + 1) * sy);
    rect("ink", DATA_W + a, i * sy, DATA_W + b, (i + 1) * sy);
  }
  for (const [x, y] of [[-70, -70], [DATA_W + 70, -70], [-70, DATA_H + 70], [DATA_W + 70, DATA_H + 70]]) {
    rect("ink", x - 82, y - 82, x + 82, y + 82);
    rect("pale", x - 74, y - 74, x + 74, y + 74);
    star("ink", x, y, 68, 17);
    star("accent", x, y, 40, 11);
    star("pale", x, y, 13, 6);
  }
  // Rauten in der Mitte jeder Seite
  for (const [x, y] of [[DATA_W / 2, -92], [DATA_W / 2, DATA_H + 92], [-92, DATA_H / 2], [DATA_W + 92, DATA_H / 2]]) {
    star("ink", x, y, 62, 24, 4);
    star("pale", x, y, 48, 17, 4);
    star("accent", x, y, 30, 9, 4);
  }
  return { type: "FeatureCollection", features: out };
}

export function addTable(sources, layers, origin, style) {
  const look = LOOK[style] || LOOK.papier;
  const [[w, s], [e, n]] = TABLE_BOUNDS;
  sources.tisch = {
    type: "raster", tiles: [`${origin}/assets/tisch/{z}/{x}/{y}.webp`], tileSize: 512, minzoom: 1, maxzoom: 5, bounds: [w, s, e, n],
  };
  sources.kartenrahmen = { type: "geojson", data: frameFeatures(), tolerance: 0 };
  layers.push(
    { id: "tisch", type: "raster", source: "tisch", paint: { "raster-fade-duration": 0, ...look.paint } },
    {
      id: "kartenrahmen", type: "fill", source: "kartenrahmen",
      paint: { "fill-antialias": false, "fill-color": ["match", ["get", "c"], "ink", look.ink, "accent", look.accent, look.pale] },
    },
  );
}
