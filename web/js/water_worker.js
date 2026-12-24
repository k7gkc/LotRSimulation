/**
 * Eigener Hintergrund-Prozess für hires_water.js: bereinigt die Grenzen neben den Zeichnungen aus hires_worker.js,
 * damit die Berge und Wälder nicht darauf warten, und springt ein, wenn water.geojson fehlt.
 *
 * Eingang: { origin }
 * Ausgang: { urls: { war_borders, water? } } | { error }
 */

import { cleanBorders, plainWater } from "./hires_water.js";

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} für ${url}`);
  return res.json();
}

const toBlobUrl = (features) => URL.createObjectURL(new Blob([JSON.stringify({ type: "FeatureCollection", features })], { type: "application/json" }));

onmessage = async ({ data: { origin } }) => {
  try {
    const get = (name) => getJSON(`${origin}/data/${name}.geojson`);
    const urls = { war_borders: toBlobUrl(cleanBorders(await get("war_borders"))) };
    if (!(await fetch(`${origin}/data/water.geojson`, { method: "HEAD" })).ok) {
      urls.water = toBlobUrl(plainWater(...await Promise.all(["coastline", "lakes", "rivers"].map(get))));
    }
    postMessage({ urls });
  } catch (err) {
    postMessage({ error: String(err?.message || err) });
  }
};
