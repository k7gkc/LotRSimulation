/**
 * Die vier Bereiche der Karte: Jeder hat einen eigenen Ordner und kann für sich bearbeitet werden.
 * Umrisse in Daten-Pixeln, Nachbarn teilen sich dieselben Eckpunkte. Aufgabenteilung: siehe bereiche/.
 */

// Gemeinsame Grenzen, je von Nord nach Süd oder West nach Ost
const WEST_EAST = [[3580, 0], [3600, 700], [3640, 900], [3675, 1000], [3675, 1110], [3600, 1200], [3600, 1360], [3520, 1490]]; // Nebelgebirge
const NORTH_ROHAN = [[3520, 1490], [3760, 1480], [3960, 1480], [4020, 1530], [4140, 1530]]; // Fangorn bis Emyn Muil
const NORTH_MORDOR = [[4140, 1530], [4300, 1590], [4560, 1560], [4600, 1200], [4500, 1090], [4560, 980], [4950, 960], [5200, 700], [5300, 0]]; // Braune Lande bis Eisenberge
const DUNLAND = [[3520, 1490], [3485, 1530], [3485, 1690], [0, 1690]]; // Isen bis zum Meer
const ANDUIN = [[4140, 1530], [4140, 1690], [4185, 1690], [4185, 2160], [3900, 2200], [3000, 2400], [0, 2400]]; // Ithilien bis zum Meer
const back = (pts) => [...pts].reverse();

export const AREAS = Object.freeze([
  { id: "eriador", nr: 1, name_de: "Eriador", name_en: "Eriador", outline: [[0, 0], ...WEST_EAST, ...DUNLAND.slice(1)] },
  { id: "rhovanion", nr: 2, name_de: "Nebelgebirge und Rhovanion", name_en: "Misty Mountains and Rhovanion", outline: [...WEST_EAST, ...NORTH_ROHAN.slice(1), ...NORTH_MORDOR.slice(1)] },
  { id: "gondor", nr: 3, name_de: "Rohan und Gondor", name_en: "Rohan and Gondor", outline: [...NORTH_ROHAN, ...ANDUIN.slice(1), ...back(DUNLAND).slice(0, -1)] },
  { id: "mordor", nr: 4, name_de: "Mordor, Rhûn und Harad", name_en: "Mordor, Rhûn and Harad", outline: [...NORTH_MORDOR, [8192, 0], [8192, 5632], [0, 5632], ...back(ANDUIN).slice(0, -1)] },
]);

function inside(ring, x, y) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

/** Bereich eines Kartenpunkts: "eriador", "rhovanion", "gondor", "mordor" oder null außerhalb der Karte. */
export const areaAt = (x, y) => AREAS.find((a) => inside(a.outline, x, y))?.id ?? null;
