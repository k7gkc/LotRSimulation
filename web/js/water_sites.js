/**
 * Maße des räumlichen Wassers (water_sites.js) in Daten-Pixeln, gemeinsam für water_layer.js und bed_worker.js. PITS: Umrisse
 * von Gruben, in denen ein Körper mit `pit` steht, etwa ein Wasserfall mit seiner Schlucht.
 */

export const TILE = 128, FINE = 2, FAR = 16, NEAR = 3; // Seite einer Kachel, Bildpunkte der Uferkarte je Daten-Pixel, weiteste Entfernung vom Ufer darin auf dem Wasser und an Land
export const DEEP = 0.5;                     // so tief liegt der Spiegel von Meer, Seen und breiten Flüssen unter dem Land
export const bedWidth = (w) => 0.1 + 0.32 * w; // Breite eines Bachs, wie streamWidth() in map_styles.js ihn aus der Nähe zeichnet
/** Kein Bach hat überall dieselbe Breite: Zuschlag für ein Ufer, side 1 oder -1. */
const dice = (i, j) => { let n = Math.imul(i + 65536, 1597334673) ^ Math.imul(j + 65536, 3812015801 | 0); n = Math.imul(n ^ (n >>> 15), 2246822519 | 0); return ((n ^ (n >>> 13)) & 65535) / 65535; };
const soft = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (dice(i, j) * (1 - a) + dice(i + 1, j) * a) * (1 - b) + (dice(i, j + 1) * (1 - a) + dice(i + 1, j + 1) * a) * b; };
export const bankAt = (x, y, side) => 0.95 + 0.85 * Math.max(0, soft(x * 0.42 + side * 50, y * 0.42) * 0.75 + soft(x * 1.7 + side * 90, y * 1.7) * 0.35 - 0.12);
export const bedDepth = (width) => Math.min(DEEP, 0.04 + 0.26 * width);

/** Rauros: Kante am Südufer des Nen Hithoel von West nach Ost, dann der Rand der Schlucht im Osten nach Süden und im Westen zurück. */
export const RAUROS = {
  at: [4028, 1660], lip: [[4019.6, 1653.5], [4021.5, 1655.4], [4024.2, 1657.0], [4026.5, 1658.2], [4028.5, 1658.0], [4031.0, 1656.7], [4034.5, 1654.6], [4036.4, 1653.3]],
  east: [[4036.4, 1653.3], [4039.0, 1656.0], [4040.2, 1661.0], [4039.8, 1667.0], [4039.4, 1673.0], [4039.0, 1679.0], [4038.2, 1685.0], [4038.5, 1690.0], [4039.1, 1695.0]],
  west: [[4019.6, 1653.5], [4017.2, 1656.2], [4016.2, 1661.0], [4017.2, 1667.0], [4019.8, 1673.0], [4022.6, 1679.0], [4025.4, 1685.0], [4026.8, 1690.0], [4028.0, 1695.0]],
  fall: 8.2, // Fallhöhe
};
export const PITS = [{ box: [4014, 1650, 4042, 1697], ring: [...RAUROS.lip, ...RAUROS.east.slice(1), ...[...RAUROS.west].reverse().slice(0, -1)] }];
