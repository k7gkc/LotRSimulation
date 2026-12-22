/**
 * Bindet die Vektor-Kunst in die Karte ein: fragt beim Hintergrund-Prozess (hires_worker.js) den
 * sichtbaren Ausschnitt plus Rand an und setzt das Ergebnis in die Quelle "hires-art". Die benannten
 * Orte (hires_places.js) kommen einmal beim Start in die Quelle "hires-landmarks".
 */

import { lngLatToData } from "./proj.js";
import { HIRES_MIN_ZOOM } from "./map_styles.js";

const PAD = 0.35;          // Rand je Seite, damit kleines Schieben nichts Neues braucht
const PRELOAD_ZOOM = 0.4;  // etwas vor dem Einblenden rechnen

export function initHiresLayer(map) {
  const worker = new Worker(new URL("./hires_worker.js", import.meta.url), { type: "module" });
  let requestId = 0;
  let requested = null; // { box, zoom } der letzten Anfrage
  let url = null;
  let placesUrl = null;
  const stats = { objects: 0, places: 0, features: 0, ms: 0, placeExtents: null, error: null };

  function viewBox(pad) {
    const b = map.getBounds();
    const [x0, y0] = lngLatToData(b.getWest(), b.getNorth());
    const [x1, y1] = lngLatToData(b.getEast(), b.getSouth());
    const px = (x1 - x0) * pad, py = (y1 - y0) * pad;
    return [x0 - px, y0 - py, x1 + px, y1 + py];
  }

  function refresh() {
    const zoom = map.getZoom();
    if (zoom < HIRES_MIN_ZOOM - PRELOAD_ZOOM) return;
    const v = viewBox(0);
    const r = requested;
    // Beim Hineinzoomen neu rechnen, sobald der alte Ausschnitt viel zu groß ist
    if (r && zoom - r.zoom < 1.5 && v[0] >= r.box[0] && v[1] >= r.box[1] && v[2] <= r.box[2] && v[3] <= r.box[3]) return;
    requested = { box: viewBox(PAD), zoom };
    worker.postMessage({ type: "build", id: ++requestId, box: requested.box });
  }

  function push() {
    if (url) map.getSource("hires-art")?.setData(url);
  }

  function pushPlaces() {
    if (placesUrl) map.getSource("hires-landmarks")?.setData(placesUrl);
  }

  worker.onmessage = ({ data }) => {
    if (data.type === "places") {
      placesUrl = data.url;
      stats.places = data.count;
      stats.placeExtents = data.extents;
      pushPlaces();
    } else if (data.type === "ready") {
      stats.objects = data.count;
    } else if (data.type === "built") {
      if (data.id !== requestId) {
        URL.revokeObjectURL(data.url); // schon überholt
        return;
      }
      const old = url;
      url = data.url;
      stats.features = data.features;
      stats.ms = data.ms;
      push();
      if (old) setTimeout(() => URL.revokeObjectURL(old), 10000);
    } else if (data.type === "error") {
      stats.error = data.message;
      requested = null;
      console.warn("[hires_art] Vektor-Kunst nicht verfügbar:", data.message);
    }
  };
  worker.onerror = (e) => {
    stats.error = e.message || "Worker-Fehler";
    console.warn("[hires_art] Hintergrund-Prozess fehlgeschlagen:", stats.error);
  };

  worker.postMessage({ type: "init", origin: window.location.origin });
  map.on("moveend", refresh);
  map.on("load", refresh);
  map.on("style.load", () => { push(); pushPlaces(); }); // Stilwechsel legt die Quelle neu an, die Geometrie bleibt gleich
  return stats;
}
