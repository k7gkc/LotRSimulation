/**
 * Eigener Hintergrund-Prozess für hires_water.js: Ufer, Meer und Flussenden entstehen neben den Zeichnungen
 * aus hires_worker.js, damit die Berge und Wälder nicht darauf warten.
 *
 * Eingang: { origin }
 * Ausgang: { urls: { coastline, "lake-shore", sea, rivers } } | { urls: null } ohne ground.bin | { error }
 */

import { loadGround } from "./hires_details.js";
import { joinWater } from "./hires_water.js";

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} für ${url}`);
  return res.json();
}

const toBlobUrl = (features) => URL.createObjectURL(new Blob([JSON.stringify({ type: "FeatureCollection", features })], { type: "application/json" }));

onmessage = async ({ data: { origin } }) => {
  try {
    const [ground, coastline, lakes, rivers] = await Promise.all([
      loadGround(`${origin}/data/ground.bin`),
      ...["coastline", "lakes", "rivers"].map((name) => getJSON(`${origin}/data/${name}.geojson`)),
    ]);
    if (!ground) { postMessage({ urls: null }); return; }
    const { coast, lakeShore, sea, rivers: ended } = joinWater(coastline, lakes, rivers, ground);
    postMessage({ urls: { coastline: toBlobUrl(coast), "lake-shore": toBlobUrl(lakeShore), sea: toBlobUrl(sea), rivers: toBlobUrl(ended) } });
  } catch (err) {
    postMessage({ error: String(err?.message || err) });
  }
};
