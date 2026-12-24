/**
 * Eigener Hintergrund-Prozess für hires_water.js: Ufer, Meer, Flussenden und Grenzen entstehen neben den Zeichnungen
 * aus hires_worker.js, damit die Berge und Wälder nicht darauf warten.
 *
 * Eingang: { origin }
 * Ausgang: { urls: { coastline, lakes, "lake-shore", sea, rivers, war_borders } }, ohne ground.bin nur war_borders | { error }
 */

import { loadGround } from "./hires_details.js";
import { cleanBorders, joinWater } from "./hires_water.js";

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} für ${url}`);
  return res.json();
}

const toBlobUrl = (features) => URL.createObjectURL(new Blob([JSON.stringify({ type: "FeatureCollection", features })], { type: "application/json" }));

onmessage = async ({ data: { origin } }) => {
  try {
    const [ground, coastline, lakes, rivers, borders] = await Promise.all([
      loadGround(`${origin}/data/ground.bin`),
      ...["coastline", "lakes", "rivers", "war_borders"].map((name) => getJSON(`${origin}/data/${name}.geojson`)),
    ]);
    const war = toBlobUrl(cleanBorders(borders));
    if (!ground) { postMessage({ urls: { war_borders: war } }); return; }
    const { coast, lakes: wide, lakeShore, sea, rivers: ended } = joinWater(coastline, lakes, rivers, ground);
    postMessage({ urls: { coastline: toBlobUrl(coast), lakes: toBlobUrl(wide), "lake-shore": toBlobUrl(lakeShore), sea: toBlobUrl(sea), rivers: toBlobUrl(ended), war_borders: war } });
  } catch (err) {
    postMessage({ error: String(err?.message || err) });
  }
};
