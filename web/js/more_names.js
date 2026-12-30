/**
 * Namen, die in world_data.json fehlen (dort stehen nur die Namen, die auch die Pygame-Karte zeigt), und Berge,
 * deren Name seit dem neuen Gelände auf den Gipfel rückt. Koordinaten in Daten-Pixeln, Felder wie in world_data.json.
 */
import { placeFindSpots } from "./find_spots.js";

const MORE = [
  { text: "Celebdil", en: "Celebdil", x: 3667, y: 1312, size: 11, typ: "gebirge", angle: 0, min_zoom: 4 },
  { text: "Fanuidhol", en: "Fanuidhol", x: 3752, y: 1254, size: 11, typ: "gebirge", angle: 0, min_zoom: 4 },
  { text: "Carnen", en: "Carnen", x: 4590, y: 1050, size: 12, typ: "fluss", angle: 70, min_zoom: 2.25 },
];
const MOVED = { "Methedras (Letzter Berg)": [3553, 1488], "Graue Berge": [4040, 624], "„woher die Großen Würmer kamen“": [4500, 800] };
/** Reiche, die heißen wie ihre Stadt, stünden sonst zweimal gleich nebeneinander. */
const RENAMED = { Thal: { text: "Königreich Thal", en: "Kingdom of Dale" } };

/** Dörfer ohne Ortszeichen in den Kartendaten, sie stehen nur als Körper da (orte/breeland.js), dazu der Hügel des Hörens (orte/natur.js). key: eigener Schlüssel, denn eine Schlucht gibt es auch im Auenland. */
const VILLAGES = [
  { key: "Schlucht (Breeland)", name_de: "Schlucht", name_en: "Combe", x: 3233.8, y: 1031.6, tier: 3, size: 1 },
  { key: "Archet", name_de: "Archet", name_en: "Archet", x: 3241.2, y: 1023.6, tier: 3, size: 1 },
  { key: "Amon Lhaw", name_de: "Amon Lhaw", name_en: "Amon Lhaw", x: 4048.3, y: 1646.6, tier: 3, size: 1 },
];

export function moreNames(world) {
  const labels = (world.labels || []).map((l) => (MOVED[l.text] ? { ...l, x: MOVED[l.text][0], y: MOVED[l.text][1] } : l)).map((l) => (l.typ === "region" && RENAMED[l.text] ? { ...l, ...RENAMED[l.text] } : l));
  world.labels = labels.concat(MORE.filter((m) => !labels.some((l) => l.text === m.text)));
  world.cities = (world.cities || []).concat(VILLAGES);
  placeFindSpots(world);
  return world;
}
