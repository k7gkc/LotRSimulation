/**
 * Gemeinsame Koordinaten-Bridge (8192 x 5632 <-> Web-Mercator Lng/Lat für MapLibre GL JS).
 *
 * Exakt synchron zu tools/web_export/proj.py!
 * Mercator-X und Mercator-Y sind streng linear in (x, y) -> exakt quadratische Pixel,
 * verzerrungsfreie Abstände/Winkel und pixelgenaue Überlagerung von Relief-XYZ-Kacheln,
 * GeoJSON-Vektoren, Sprites und dem synchronisierten Overlay-Canvas.
 */

export const DATA_W = 8192.0;
export const DATA_H = 5632.0;

export const LNG_SPAN = 80.0;
export const MERC_SPAN = LNG_SPAN / 360.0;            // 2 / 9
export const DATA_PER_WORLD = DATA_W / MERC_SPAN;     // 36864.0
export const DATA_PER_TILE_Z0 = DATA_PER_WORLD / 512.0; // 72.0

export const JOURNEY_CX = 3630.0;
export const JOURNEY_CY = 1480.0;
export const JOURNEY_SPAN_W = 2210.0;

export const REF_VIEW_W = 1126.0;
export const STYLE_Z_AT_1X = 5.2;

export const MIN_KARTE_ZOOM = 0.3;
export const MAX_KARTE_ZOOM = 12.0;

const TWO_PI = 2.0 * Math.PI;
const RAD2DEG = 180.0 / Math.PI;
const DEG2RAD = Math.PI / 180.0;

export function dataToMerc(x, y) {
  const mx = 0.5 + (x - DATA_W * 0.5) / DATA_PER_WORLD;
  const my = 0.5 + (y - DATA_H * 0.5) / DATA_PER_WORLD;
  return [mx, my];
}

export function mercToData(mx, my) {
  const x = DATA_W * 0.5 + (mx - 0.5) * DATA_PER_WORLD;
  const y = DATA_H * 0.5 + (my - 0.5) * DATA_PER_WORLD;
  return [x, y];
}

export function dataToLngLat(x, y) {
  const [mx, my] = dataToMerc(x, y);
  const lng = (mx - 0.5) * 360.0;
  const lat = Math.atan(Math.sinh(TWO_PI * (0.5 - my))) * RAD2DEG;
  return [lng, lat];
}

export function lngLatToData(lng, lat) {
  const mx = (lng + 180.0) / 360.0;
  const latRad = lat * DEG2RAD;
  const my = 0.5 - Math.log(Math.tan(Math.PI * 0.25 + latRad * 0.5)) / TWO_PI;
  return mercToData(mx, my);
}

export function worldBoundsLngLat() {
  const [w, n] = dataToLngLat(0, 0);
  const [e, s] = dataToLngLat(DATA_W, DATA_H);
  return [[w, s], [e, n]];
}

export function kToStyleZ(k) {
  return STYLE_Z_AT_1X + Math.log2(Math.max(0.05, k));
}

export function styleZToK(z) {
  return Math.pow(2.0, z - STYLE_Z_AT_1X);
}

export function karteZoomToMapZoom(k, viewW = REF_VIEW_W) {
  const w = Math.max(240, viewW || REF_VIEW_W);
  return Math.log2(Math.max(0.05, k) * (DATA_PER_TILE_Z0 * w / JOURNEY_SPAN_W));
}

export function mapZoomToKarteZoom(z, viewW = REF_VIEW_W) {
  const w = Math.max(240, viewW || REF_VIEW_W);
  return (Math.pow(2.0, z) / DATA_PER_TILE_Z0) * (JOURNEY_SPAN_W / w);
}

/**
 * Daten-Pixel (1x) pro CSS-Pixel bei gegebener MapLibre-Zoomstufe z.
 * Da MapLibre 512px-Weltkacheln verwendet, ist scaleCss = (512 * 2^z) / DATA_PER_WORLD = 2^z / 72.
 */
export function cssPxPerDataUnit(mapZoom) {
  return Math.pow(2.0, mapZoom) / DATA_PER_TILE_Z0;
}
