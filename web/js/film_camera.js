/**
 * Fahrten der Filmkamera: Bei jedem Szenenwechsel steigt sie im Bogen auf und kommt am neuen Schauplatz wieder herunter,
 * je weiter der Weg, desto höher. Nur wer schon fast am Ziel ist, gleitet hinüber.
 * Schlachten zeigen zuerst das ganze Feld, beim Angriff geht die Kamera näher heran.
 */

import { battleFrame } from "./armies.js";
import { cssPxPerDataUnit, dataToLngLat, karteZoomToMapZoom, lngLatToData } from "./proj.js";

const NEAR = 0.12;         // bis zu so vielen Bildbreiten Entfernung gleitet die Kamera, ohne aufzusteigen
const RISE = 0.75;         // so viele Zoomstufen steigt sie bei jedem anderen Wechsel mindestens auf
const PEAK = 0.45;         // oben im Bogen liegen Start und Ziel höchstens so viele Bildbreiten auseinander
const CLOSEST = { field: 6.8, charge: 9.5 }; // näher geht es an kein Schlachtfeld und keinen Angriff heran (Zoom der Karte)
const GLIDE = [1100, 1700]; // ms
const FLIGHT = [1900, 4200];
const HURRY = 0.55;        // im Zeitraffer sind alle Fahrten kürzer
const smooth = (u) => u * u * (3 - 2 * u);

let landing = 0;
/** Wann die letzte Fahrt ankommt (performance.now). Danach richtet sich im Zeitraffer die Uhr (scenePace). */
export const flightLanding = () => landing;

/** Fährt die Karte zum Ziel und gibt die Dauer in ms zurück. live: Echtzeit neben dem Film. */
export function travel(map, lngLat, zoom, live) {
  const box = map.getContainer(), wide = box.clientWidth || 1126, high = box.clientHeight || 700, from = map.getCenter();
  const [ax, ay] = lngLatToData(from.lng, from.lat), [bx, by] = lngLatToData(lngLat[0], lngLat[1]);
  const px = cssPxPerDataUnit(Math.min(zoom, map.getZoom()));
  const far = Math.hypot(((bx - ax) * px) / wide, ((by - ay) * px) / high), pace = live ? 1 : HURRY;
  if (far <= NEAR) {
    const duration = (GLIDE[0] + (GLIDE[1] - GLIDE[0]) * (far / NEAR)) * pace;
    landing = performance.now() + duration;
    map.easeTo({ center: lngLat, zoom, duration, easing: smooth });
    return duration;
  }
  const duration = Math.min(FLIGHT[1], FLIGHT[0] + 750 * Math.max(0, Math.log2(far / 0.7))) * pace;
  const top = Math.max(map.getMinZoom(), Math.min(zoom, map.getZoom()) - Math.max(RISE, Math.log2(far / PEAK)));
  landing = performance.now() + duration;
  map.flyTo({ center: lngLat, zoom, duration, minZoom: top, easing: smooth });
  return duration;
}

/** Bildausschnitt einer Schlacht mit eigenen Heeren: { key, lngLat, zoom } oder null. */
export function battleView(map, id, day) {
  const frame = battleFrame(id, day);
  if (!frame) return null;
  const { box: [x0, y0, x1, y1], charge } = frame, el = map.getContainer();
  const px = Math.min(((el.clientWidth || 1126) * 0.82) / (x1 - x0), ((el.clientHeight || 700) * 0.66) / (y1 - y0));
  return {
    key: charge ? `${id}:angriff` : id,
    lngLat: dataToLngLat((x0 + x1) / 2, (y0 + y1) / 2),
    zoom: Math.min(karteZoomToMapZoom(charge ? CLOSEST.charge : CLOSEST.field, el.clientWidth), Math.log2(px / cssPxPerDataUnit(0))),
  };
}
