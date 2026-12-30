/**
 * Mehr Leben im Auenland der Übersicht (1x bis 2.3x). Die Vorlage hat dort fast nichts, und die echten Körper (field_layer.js)
 * wachsen erst bei 2.3x aus dem Boden. Gezeichnet wird mit den vorhandenen Bildern, die dann Platz machen. Auf Wald und Dörfer
 * in der Nähe haben diese Punkte keinen Einfluss (onlyFar).
 */
import { dataToLngLat } from "./proj.js";

/** Wäldchen: [x, y, Halbmesser x, Halbmesser y, Anzahl]. Sie liegen dort, wo näher dran auch Bäume stehen. */
const WOODS = [
  [2989, 982, 34, 17, 22], [3102, 992, 22, 26, 20], [3090, 1112, 17, 17, 12], // Nordviertel, Ostrand, Alter Wald
  [2932, 1012, 26, 18, 7], [2955, 1112, 40, 14, 11], [3036, 1100, 24, 12, 8], [2940, 1066, 34, 16, 8], [3050, 1056, 24, 14, 6],
];
/** Dörfer: Michelbinge, Tuckbühl, Bockenburg, Grünfeld, Langgrund, Wegscheid. */
const HAMLETS = [[2914, 1084], [2989, 1085], [3074, 1081], [3027, 1002], [3040, 1114], [2944, 1050]];

const chance = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const feature = (x, y, cat, sprite, scale) => ({
  type: "Feature", geometry: { type: "Point", coordinates: dataToLngLat(x, y) },
  properties: { sprite, cat, tier: 1, min_zoom_k: 0.75, max_zoom_k: 12, scale, green: true, onlyFar: true, priority: 36, sort_key: 20000 + Math.round(y) },
});

/** Gehört nur zur Übersicht und ist kein Keim für Wald und Höfe in der Nähe. */
export const onlyFar = (o) => o.f?.properties.onlyFar === true;

/** Alle Bilder als Punkte wie in symbols.geojson. */
export function shireFeatures() {
  const out = HAMLETS.map(([x, y], i) => feature(x, y, "village", `village_shire_${1 + (i % 3)}`, 1.3));
  let n = 1;
  for (const [cx, cy, rx, ry, count] of WOODS) for (let i = 0; i < count; i++, n++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / count);
    out.push(feature(cx + Math.cos(a) * r * rx + (chance(n) - 0.5) * 7, cy + Math.sin(a) * r * ry + (chance(n + 500) - 0.5) * 5, "terrain", `tree_leaf_${n % 8}`, 0.62 + chance(n + 900) * 0.3));
  }
  return out;
}
