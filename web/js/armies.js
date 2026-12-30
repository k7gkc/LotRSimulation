/**
 * Heere auf dem Marsch (armies.js): eine Kolonne aus kleinen Kriegern hinter ihrem Bannerträger, darunter der
 * Weg, den sie schon hinter sich haben, als breiter Pinselstrich mit Spitze. Die Krieger haben auf dem Bildschirm
 * eine feste Größe wie die Zeichen der Reisenden. Je näher man herangeht, desto länger wird die Kolonne.
 *
 * Hat ein Heer Anführer auf der Karte (lead), folgt es genau deren Weg und Zeit und marschiert dicht hinter ihrem
 * Zeichen. Sonst gilt der gleichmäßige Marsch aus world.battles.marches.
 *
 * Jedes Volk hat mehrere verschiedene Krieger (CREW), damit keine Reihe wie kopiert aussieht.
 *
 * Ab SOLID_ZOOM stehen die Krieger als Körper im Gelände (army_layer.js). Weiter draußen und ohne Gelände malt sie drawArmies
 * auf die Leinwand über der Karte, im selben Moment wie die Karte. musterArmies stellt sie für beide auf.
 */

import { appState } from "./bus.js";
import { paintParts } from "./map_tokens.js";
import { cssPxPerDataUnit, dataToLngLat } from "./proj.js";
import { dirOf, leanTo, turn } from "./view_dir.js";
import { PHONE } from "./device.js";
import { ringRadius, sizeAt as tokenSize } from "./map_groups.js";
import { MUSTER } from "./film_times.js";
import { WAR_LANDS, coveredAt, groundAt, hasGround, tooSteep, waveAt } from "./army_ground.js";
import { COMPANY_ZOOM, companySpots } from "./company_layer.js";
import { DEEP, SITES } from "./solid_sites.js";

// Schwarzes Tor: Straße von Carach Angren durch Udûn, danach schließt sich der Ring um das Heer des Westens
const RING = { at: [4200, 1684], turn: 1.2, arc: 3.14, south: 1701, press: 0.12, from: 181.85, to: 182.5, rout: [185.02, 185.6], exit: [4215.6, 1710], run: 62, share: 1 };
/**
 * kind: Truppe, ranks/files: längste Kolonne und Reihen nebeneinander, after: so viele Tage steht das Heer noch in der Schlacht.
 * lead: Name der Reisegruppe oder id des Weges, dem das Heer folgt, from/to: in welchen Tagen, heads: so viele Zeichen reiten vorn.
 * points: eigener Weg [x, y] statt eines Weges aus den Daten.
 * camp: Das Heer belagert den Ort at in Bögen, Halbmesser r (Karteneinheiten), turn = Richtung der Mitte. from..to: Aufmarsch.
 *   arc: halber Bogen in Bogenmaß, out: Blick nach außen, south: weiter südlich steht niemand, press: So weit rücken die Bögen
 *   bis zum Ende zusammen, quiet: ohne Namen.
 *   flight: eigener Fluchtweg ab exit statt des Anmarschwegs.
 *   rout: In dieser Zeit fliehen sie auf dem Weg zurück, den das Heer gekommen ist. exit: Dort erreichen sie ihn, run: so weit
 *   kommen sie, share: dieser Anteil entkommt einem Angriff.
 */
const ARMIES = {
  isengard_to_hornburg: { kind: "isengard", ranks: 24, files: 5, from: 163.28, to: 163.72, after: 0.75, battle: "hornburg", camp: { at: [3570, 1643], r: [6, 42], turn: -1.05, arc: 0.8, from: 163.67, to: 163.8, rout: [163.95, 164.5], exit: [3584, 1610], flight: [[3584, 1610], [3591, 1602], [3597, 1594], [3602, 1585], [3606, 1577]], run: 60, share: 0.4 } },
  rohirrim_to_pelennor: { kind: "rohan", ranks: 18, files: 4, after: 1.2, battle: "pelennor", lead: "theoden_eowyn", from: MUSTER, to: 173.72, heads: 3 },
  riders_of_eomer: { kind: "rohan", ranks: 6, files: 3, after: 0, battle: "hornburg", lead: "eomer", from: 157.3, to: 168.25, heads: 1, name: { de: "Éomers Reiter", en: "Éomer's riders" } },
  host_of_the_west: { kind: "gondor", ranks: 20, files: 5, after: 3.6, battle: "morannon", lead: "Aragorn, Legolas & Gimli", from: 178, to: 181.8, heads: 5, camp: { at: [4200, 1684], r: [4, 12], turn: -1.57, arc: 3.14, out: true, south: 1701, from: 181.6, to: 182 } },
  morgul_host: { kind: "morgul", ranks: 24, files: 5, after: 0.4, battle: "osgiliath_rammas", lead: "morgul_host", from: 170, to: 174.72, heads: 2, camp: { at: [4104, 1881], r: [10, 40], turn: -0.12, arc: 1.3, from: 172, to: 172.6, battle: "pelennor", rout: [174.48, 174.98], exit: [4126.3, 1880.1], run: 76, share: 0.4 }, name: { de: "Heer von Minas Morgul", en: "Host of Minas Morgul" } },
  uruk_hai: { kind: "isengard", ranks: 7, files: 3, after: 0, battle: "amon_hen", lead: "uruk_hai", heads: 1, name: { de: "Uruk-hai Isengarts", en: "Uruk-hai of Isengard" } },
  // Sauron zieht seine Heere aus Gorgoroth und Udûn am Tor zusammen. Die Ebene ist leer, wenn Frodo zum Schicksalsberg geht
  host_of_barad_dur: { kind: "mordor", ranks: 15, files: 7, from: 178, to: 180.6, after: 5, battle: "morannon", points: [[4380.0, 1808.0], [4380.3, 1813.6], [4379.7, 1816.3], [4377.4, 1817.8], [4373.2, 1818.9], [4370.1, 1818.8], [4368.8, 1818.1], [4364.8, 1813.8], [4362.1, 1806.8], [4355.4, 1801.7], [4348.6, 1798.4], [4346.3, 1794.9], [4342.2, 1791.2], [4339.7, 1787.7], [4335.0, 1784.7], [4331.4, 1780.2], [4328.1, 1777.5], [4325.3, 1773.9], [4324.0, 1773.3], [4315.0, 1772.2], [4310.4, 1772.7], [4303.1, 1768.4], [4298.5, 1764.5], [4292.9, 1763.6], [4288.9, 1762.1], [4284.7, 1761.8], [4280.7, 1760.1], [4277.8, 1760.1], [4265.3, 1763.6], [4263.9, 1763.5], [4256.7, 1760.2], [4251.3, 1759.9], [4245.6, 1760.3], [4240.3, 1758.7], [4238.1, 1755.2], [4237.6, 1746.9], [4236.0, 1743.1], [4234.3, 1741.2], [4230.0, 1737.8], [4227.5, 1733.7], [4223.1, 1731.5], [4217.6, 1726.9], [4216.8, 1725.6], [4216.6, 1715.6], [4215.6, 1710.1]], camp: { ...RING, r: [16, 23] }, name: { de: "Heere Mordors", en: "Armies of Mordor" } },
  host_of_gorgoroth: { kind: "mordor", ranks: 15, files: 7, from: 176.9, to: 179.3, after: 6.3, battle: "morannon", points: [[4352, 1886], [4346, 1875.3], [4341.5, 1866.3], [4336.9, 1855.8], [4331, 1846.7], [4326.5, 1837.8], [4322.0, 1828.8], [4314.8, 1828.0], [4302.2, 1827.7], [4292.6, 1825.3], [4289.8, 1825.8], [4283.7, 1828.1], [4282.2, 1827.8], [4278.5, 1825.2], [4272.9, 1822.9], [4271.7, 1821.7], [4270.6, 1818.6], [4270.2, 1815.7], [4272.9, 1808.0], [4272.6, 1806.6], [4270.1, 1802.9], [4267.9, 1796.2], [4267.2, 1790.6], [4266.5, 1789.3], [4261.8, 1785.4], [4259.2, 1779.1], [4258.1, 1772.9], [4253.7, 1769.2], [4249.9, 1765.0], [4243.9, 1761.3], [4239.3, 1757.7], [4238.1, 1755.2], [4237.3, 1745.5], [4236.0, 1743.1], [4234.3, 1741.2], [4230.0, 1737.8], [4227.5, 1733.7], [4223.1, 1731.5], [4217.6, 1726.9], [4216.6, 1724.1], [4216.6, 1715.6], [4215.6, 1710.1]], camp: { ...RING, turn: 2.5, r: [23.5, 30], quiet: true }, name: { de: "Heer aus Gorgoroth", en: "Host of Gorgoroth" } },
  garrison_of_udun: { kind: "mordor", ranks: 12, files: 4, from: 179.6, to: 180.9, after: 4.7, battle: "morannon", points: [[4194, 1756], [4201.4, 1750.5], [4207.6, 1743.5], [4215, 1738.2], [4223, 1739.5], [4227.1, 1733.4], [4223.1, 1731.5], [4217.6, 1726.9], [4216.8, 1725.6], [4216.6, 1715.6], [4215.6, 1710.1]], camp: { ...RING, turn: 3.7, r: [30.5, 36], quiet: true }, name: { de: "Besatzung von Udûn", en: "Garrison of Udûn" } },
  // Auf den Schiffen von Pelargir an ist das Geisterheer nicht zu sehen
  army_of_the_dead: { kind: "dead", ranks: 16, files: 4, after: 0, battle: "pelargir", lead: "Aragorn, Legolas & Gimli", from: 172.66, to: 172.95, heads: 1, name: { de: "Heer der Toten", en: "Army of the Dead" } },
};
/**
 * Angriffe: Eine breite Linie zieht von way[0] nach way[1] und überrennt das Lager des Heeres over. from..to: Angriff,
 * gone: die Linie löst sich auf. of: Kolonne, die sich dafür auffächert. Die Anführer reiten denselben Weg (film_times.js).
 */
const CHARGES = [
  { kind: "rohan", over: "morgul_host", of: "rohirrim_to_pelennor", way: [[4111, 1848], [4118, 1873]], from: 173.72, to: 174.15, gone: [174.72, 174.95], width: 40, deep: 17, battle: "pelennor" },
  { kind: "dead", over: "morgul_host", way: [[4112, 1894], [4125, 1884]], from: 174.48, to: 174.7, gone: [174.74, 174.95], width: 28, deep: 13, battle: "pelennor", name: { de: "Heer der Toten", en: "Army of the Dead" } },
  { kind: "rohan", over: "isengard_to_hornburg", of: "riders_of_eomer", way: [[3624, 1616], [3588, 1622]], from: 163.9, to: 164.08, gone: [164.14, 164.3], width: 30, deep: 9, battle: "hornburg" },
];
/** Westufer des Anduin vor Minas Tirith, von Norden nach Süden. Auf den Pelennor-Feldern steht niemand im Strom oder dahinter. */
const WEST_BANK = [[4124, 1820], [4130.5, 1834], [4131, 1842], [4130, 1860], [4131, 1873], [4130.5, 1884], [4129, 1890], [4123.5, 1894], [4112, 1894.6], [4104, 1897.5], [4098, 1903], [4094, 1915], [4096, 1932], [4103, 1948]];
function onPelennor(x, y) {
  if (Math.hypot(x - 4102, (y - 1880) / 0.9) < 9) return false; // die Stadt selbst bleibt frei
  return within([...WEST_BANK, [3900, 1948], [3900, 1820]], x, y);
}
// Helms Klamm: das Klammtal zwischen Wall und Damm und die Ebene davor bis zur Straße. Auf dem Fels und auf dem Damm steht niemand
const VALE = [[3566.5, 1641], [3563.5, 1637], [3560, 1634], [3556, 1626], [3557, 1612], [3570, 1600], [3600, 1598], [3626, 1606], [3626, 1630], [3606, 1640], [3594, 1634], [3585.5, 1637], [3580, 1640.4], [3575, 1642]];
const DIKE = [[3561.6, 1632.3], [3565, 1631.7], [3569, 1631.9], [3573.4, 1632.9], [3577.4, 1634.8], [3581, 1637.6]], BROOK = DEEP.brook.slice(8);
const beside = (line, x, y, d) => line.some(([x1, y1], i) => {
  if (!i) return false;
  const [x0, y0] = line[i - 1], dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x0 + dx * t - x, y0 + dy * t - y) < d;
});
const inVale = (x, y) => within(VALE, x, y) && !beside(BROOK, x, y, 0.7) && !beside(DIKE, x, y, 0.9);
/** Darf an diesem Platz jemand stehen? Schlachten ohne Eintrag haben keine Grenze. */
const FIELDS = { pelennor: onPelennor, hornburg: inVale };
const onFields = (battle, x, y) => !FIELDS[battle] || FIELDS[battle](x, y);
function within(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[i], [x1, y1] = ring[j];
    if (y0 > y !== y1 > y && x < x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)) inside = !inside;
  }
  return inside;
}
/** Ausschnitt [x0, y0, x1, y1] einer solchen Schlacht: das ganze Feld, während eines Angriffs nur dieser. Sonst null. */
export function battleFrame(id, day) {
  const around = (points, r) => [Math.min(...points.map((p) => p[0])) - r, Math.min(...points.map((p) => p[1])) - r, Math.max(...points.map((p) => p[0])) + r, Math.max(...points.map((p) => p[1])) + r];
  const lines = CHARGES.filter((c) => c.battle === id), now = lines.find((c) => day >= c.from && day < c.gone[0]);
  if (now) return { box: around(now.way, now.width / 3), charge: true };
  const boxes = [...lines.map((c) => around(c.way, c.width / 3)), ...Object.values(ARMIES).filter((a) => a.camp && (a.camp.battle || a.battle) === id).map((a) => around([a.camp.at], a.camp.r[1]))];
  return boxes.length ? { box: [0, 1, 2, 3].map((i) => Math[i < 2 ? "min" : "max"](...boxes.map((b) => b[i]))), charge: false } : null;
}
const COLOR = { isengard: "#54405f", rohan: "#4c7a3a", gondor: "#3d5f8c", morgul: "#4d6b58", dead: "#7fb79b", mordor: "#5a2f29" };
/** Zoom, Größe eines Kriegers. Aus der Nähe bleibt er klein: Dann passt er zu Häusern und Bäumen, und das Land ringsum bleibt zu sehen. */
const SIZE = [[3.5, 0.24], [5.2, 0.28], [6.5, 0.29], [7.5, 0.26], [9.6, 0.25]];
/** Krieger als Körper: ab dieser Zoomstufe, Höhe in Bildpunkten je Zoom. An der Schwelle so groß wie die gezeichneten. */
const SOLID_ZOOM = 6.3, SOLID_TALL = [[6.3, 8.6], [7.5, 11], [9.6, 16.5]], DRAWN_TALL = 30;
/** Auf dem kleinen Bildschirm des Handys kleiner, sonst überragen die Krieger Berge und Städte. Der Abstand bleibt, damit es nicht mehr werden. */
const SMALL = PHONE ? 0.58 : 1;
const BANNER = 1.6; // so viel größer ist der Bannerträger, damit man das Wappen erkennt
const COMPANY = 8; // nach so vielen Reihen folgt das nächste Banner
const RANK = { foot: 4.5, horse: 6.4 }; // Länge einer Reihe auf der Karte. So bleibt das Heer bei jedem Zoom gleich lang
const LANE = 2.1; // Breite einer Reihe auf der Karte
const ADVANCE = 120; // so weit rückt eine Kolonne vor, während sie sich im Lager oder zum Angriff verteilt
const GRID = 0.25; // feinster Abstand zweier Krieger in Karteneinheiten
/** Engster Abstand in Daten-Pixeln, sonst stünden aus der Nähe Zehntausende auf dem Feld: Reihe zu Fuß und zu Pferd, Nebenmann, Bogen im Lager. */
const TIGHT = { foot: 1.1, horse: 1.6, side: 0.72, ring: 1.15 };
/** Höfe, Gräber und kleine Orte bleiben frei: Das Lager steht um sie herum. */
const YARDS = Object.values(SITES).filter(({ at: [x, y], clear }) => clear <= 7 && x > WAR_LANDS[0] && x < WAR_LANDS[2] && y > WAR_LANDS[1] && y < WAR_LANDS[3]).map(({ at, clear }) => [...at, clear * 0.62]);
const inYard = (x, y) => YARDS.some(([a, b, r]) => Math.abs(x - a) < r && Math.abs(y - b) < r && Math.hypot(x - a, y - b) < r);
const FADE = 0.3; // Tage zum Ein- und Ausblenden
const STEP_MS = 190; // schneller wechselt kein Krieger den Schritt, auch wenn der Film rast

export const ARMY_UNITS = "army-units";
/** Heere, deren Weg schon als Route ihrer Anführer eingezeichnet ist. */
export const LED_MARCHES = new Set(Object.keys(ARMIES).filter((id) => ARMIES[id].lead));

/* ---------------------------------------------------------------- Zeichnungen, Blick nach rechts, Fuß bei y = 30 */
const INK = "#2f2219";
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const f = (d, fill, more) => ({ d, fill, fine: true, ...more });
const flat = (d, fill) => ({ d, fill, flat: true });
const line = (d, color, w, edge = false) => ({ d, line: color, w, edge, fine: true });

/** Zwei Schrittbilder zu Fuß. */
const LEGS = [
  "M8.200 20L4.800 25L2.600 29L4 30L7.200 26.200L10.800 21.500L13.600 25.300L15.400 30H18.200L17 28.700L15.900 24.600L13.200 19.500Z",
  "M8.600 20L8.200 25L7.200 29.500L8.600 30L10.600 25.600L11.400 21.500L11.700 25.500L11.400 30H14.200L13.300 28.700L13.800 24.500L13.200 19.500Z",
];
const spear = (x, top, lean = 0) => [line(`M${x - lean} 28L${x + lean} ${top + 4}`, "#76563a", 1.1, true), f(`M${x + lean} ${top}L${x + lean + 1.5} ${top + 3.800}L${x + lean} ${top + 5.200}L${x + lean - 1.5} ${top + 3.800}Z`, "#c4cac6")];

const uruk = (step) => [ // Uruk mit Pike, eiserner Haube und dem Schild der Weißen Hand
  ...spear(18.2, -5, 0.4),
  f(LEGS[step], "#54443b"),
  f("M7 9.800C9.500 8.200 13.200 8.300 15 10.300L15.200 21.500L11.500 20.600L6.200 21.800Z", "#6a5a50"),
  flat("M12 9C13.500 9 14.300 9.500 15 10.300L15.200 21.500L12.300 20.800Z", "#4d413b"),
  f("M8.600 7.800C8 4.200 10 1.800 12.400 2.200C14.700 2.600 15.700 4.800 15.300 7.900L13.700 9H10Z", "#82796f"),
  flat("M12.200 5.300H15.400L15.200 7.900L13.700 8.800L12.300 7.300Z", "#8b6b52"),
  line("M9 5L15.500 4.800", "#8d8682", 0.8),
  f("M3.800 11.200L8 10L12.400 11.200V18.500L8 23.800L3.800 18.500Z", "#2d2624"),
  flat("M6.300 16H9.900V18.400C9.900 20.300 6.300 20.300 6.300 18.400Z", "#e9e2cf"),
  line("M6.700 16.500V13.500M7.700 16.500V12.700M8.700 16.500V12.700M9.600 16.500V13.500", "#e9e2cf", 0.85),
];
const orc = (step) => [ // gebückter Ork aus Morgul mit krummer Klinge
  line("M16.500 17L20.500 9.500C22 7 21.800 5 20.600 2.800", "#a9b0a6", 1.7, true),
  f(LEGS[step], "#524c3d"),
  f("M5.500 13C7.500 9.800 12 9.300 15 12L15.800 17L14.600 22L10.500 20.800L5.800 22.200Z", "#6b6a52"),
  flat("M11.500 10C13 10.300 14.300 11 15 12L15.800 17L14.600 22L12 21.200Z", "#505040"),
  f("M10.200 11C9 7.800 10.800 5.300 13.600 5.600C16.300 5.900 17.500 8 17 10.300L14.300 12.300Z", "#6d7458"),
  f("M9.800 8.200C10 4.700 12 3.200 14 3.500L15.200 1L15.700 4.200C17 5 17.300 6.300 17.200 7.500Z", "#5a5753"),
  f(disc(6.6, 17, 4.3), "#4f5a4e"),
  line("M8.300 14.400A3 3 0 1 0 8.300 19.600", "#c3d2ae", 1),
];
const guard = (step) => [ // Krieger Gondors: hoher Helm, schwarzer Schild mit dem Weißen Baum
  ...spear(18.4, -6),
  f(LEGS[step], "#59616a"),
  f("M7 10C9.500 8.600 13 8.600 14.800 10.200L15.200 21.800L11.300 20.700L6 22.200Z", "#343c47"),
  flat("M12 9C13.300 9.200 14.200 9.600 14.800 10.200L15.200 21.800L12.200 21Z", "#262d36"),
  flat("M10 5.500H14.400L14 8.300L12 9.400L10.300 8.300Z", "#d2ab86"),
  f("M8.800 7.500C8.600 3 10 0.300 12.200 -1.300C14.200 0.300 15.200 2.800 15 5.400L11.300 5.700L10.800 8.700Z", "#c0c7c8"),
  line("M9.200 3.500C8.300 2 8 0.500 8.300 -1.200", "#e8e8e0", 0.9),
  f("M3.500 11.500C5 12 6.500 11.700 8 10.800C9.500 11.700 11 12 12.500 11.500V17C12.500 20.500 10.500 22.700 8 24C5.500 22.700 3.500 20.500 3.500 17Z", "#23282f"),
  line("M8 21.500V15.200M8 18L5.900 16M8 18L10.100 16M8 15.800L6.700 13.800M8 15.800L9.300 13.800", "#ece8da", 0.75),
];

/** Pferd im Galopp, zwei Bilder. Kasten 34 breit. */
const HOOVES = [
  ["M22.500 19L28 21.200L31.200 25.800L29.800 26.600L26 23.500L20.500 21.500Z M20 20L24 24L23.600 29.300L22 29.400L21.900 25.300L17.500 21Z", "M9.500 18.500L5 23L1.200 26L2.300 27.300L7 25.200L12.500 21Z M11.500 20L10 25L6.300 28.600L7.600 29.800L12.200 26L15 20.800Z"],
  ["M22.500 19L25.800 22.800L23.300 26.600L21.800 25.900L23 23.200L19.500 21Z M20 20L21.200 24.600L17.500 27.800L16.500 26.600L18.700 24L17 21Z", "M9 18.500L10.300 23L14.300 26.200L13.200 27.600L8.200 24.600L6.500 19.500Z M12 20L13.600 24.500L18 28.300L16.900 29.700L11.300 25.800L9.500 20.500Z"],
];
const horse = (step, coat, dark, mane) => [
  f("M6.500 15.500C3.800 14.600 1.600 16.500 0 20.800C2.200 19.700 4.200 19.600 6.500 19Z", mane),
  f(HOOVES[step][1], dark),
  f(HOOVES[step][0], dark),
  f("M6 17C7.500 14.300 12.500 14.700 16.500 15C20 15.200 22.300 13.500 23.800 10.800L25.500 7.200L27 4.800L28 7.200L32.600 11.200L31.400 13.300L28 12.300C27 15.300 26.300 17.700 24.500 19.700C20.500 21.800 12.500 21.800 8.200 20.600C6.200 20 5.200 18.700 6 17Z", coat),
  flat("M7 19.300C12 20 20 20 25.600 18C25.200 18.700 24.900 19.300 24.500 19.700C20.500 21.800 12.500 21.800 8.200 20.600C7.700 20.400 7.300 19.900 7 19.300Z", dark),
  f("M26.800 5C24.300 6 22 9.500 20.500 14.200C22.300 13.400 23.600 11.800 24.300 10L26 7.300Z", mane),
];
const rider = (step) => [ // Reiter der Mark: grüner Mantel, Helm mit Rossschweif, Speer
  ...horse(step, "#c9b48c", "#a68a5f", "#ece2c6"),
  line("M9.500 15.500L31 -2", "#76563a", 1.1, true), f("M33.500 -4L32.300 0.200L30.500 -0.200L29.900 -2.200Z", "#c4cac6"),
  f("M15.500 4.500C11.500 6.500 8.800 10.300 4.800 11.600C7.500 14.600 11.800 15.500 15 14.300Z", "#4f7340"),
  f("M14.500 5.500C16.500 4.200 19 4.600 19.800 6.300L20 15.500L21.800 20.300L19.600 21.200L16.800 16.300H13.900Z", "#6d5a3d"),
  flat("M16 2.500H20L19.600 5L17.500 5.600Z", "#d2ab86"),
  f("M15.200 3.600C15 0.300 16.500 -1.600 18.200 -1.600C20 -1.600 21 0 20.900 1.800L17.600 2.200L17.200 4.600Z", "#b8a05e"),
  line("M17.500 -1.500C14.500 -2.500 12.500 -0.500 12.200 3", "#efe6cc", 1.3),
  f(disc(14.8, 11.300, 3.1), "#4f7340"), flat(disc(14.8, 11.300, 1.1), "#dcc07a"),
];
const knight = (step) => [ // Reiter Gondors, in der Mitte des Heeres
  ...horse(step, "#6d6660", "#4d4743", "#3a3532"),
  line("M9.500 15.500L31 -2", "#76563a", 1.1, true), f("M33.500 -4L32.300 0.200L30.500 -0.200L29.900 -2.200Z", "#c4cac6"),
  f("M15.500 4.500C11.500 6.500 8.800 10.300 4.800 11.600C7.500 14.600 11.800 15.500 15 14.300Z", "#35506f"),
  f("M14.500 5.500C16.500 4.200 19 4.600 19.800 6.300L20 15.500L21.800 20.300L19.600 21.200L16.800 16.300H13.900Z", "#a9b1b3"),
  flat("M16 2.500H20L19.600 5L17.500 5.600Z", "#d2ab86"),
  f("M15.200 3.600C15 0 16.200 -2.400 18.200 -3.500C20 -2.400 21 0 20.900 1.800L17.600 2.200L17.200 4.600Z", "#c0c7c8"),
];
const troll = (step) => [ // Troll im Morgul-Heer
  line("M20 14L25 -1", "#5b4636", 2.6, true), f(disc(25.4, -2.5, 3), "#5d5a57"),
  f(step ? "M7 18L5.500 30H11L12.500 22L15 30H20.500L18.500 18Z" : "M7 18L3.500 30H9L12.500 22L17.500 30H23L18.500 18Z", "#5b6054"),
  f("M4.500 9C6.500 2.500 17 1.500 20.500 7.500C22 11 21 16 19.500 20.500C15 22.500 9.500 22.500 6 20.500C4 17 3.500 13 4.500 9Z", "#737968"),
  flat("M15 3.700C17.500 4.300 19.500 5.700 20.500 7.500C22 11 21 16 19.500 20.500C18 21.200 16.500 21.600 15 21.800Z", "#575d50"),
  f("M14 4.500C13.500 0.500 16 -2 19 -1.500C22 -1 23 2 22 4.800L18 7.500Z", "#6b715f"),
  f("M5.500 17H20.500L19.800 21.500L13 23.500L6 21.500Z", "#4a3b30"),
];

/** Krieger der Toten von Dunharg: dieselbe Gestalt wie ein Krieger, bleich und grün wie Nebel. */
const pale = (parts) => parts.map((p) => {
  const c = p.fill || p.line, light = (parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16)) / 765;
  const tone = light > 0.7 ? "#e6f7ea" : light > 0.45 ? "#bfe3cd" : light > 0.27 ? "#94c6ab" : "#6fa389";
  return p.fill ? { ...p, fill: tone } : { ...p, line: tone };
});

/** Banner: Tuch hinter dem Träger, Wappen in der Mitte bei (6.5, -12). */
const DEVICE = {
  isengard: [flat("M4 -11H9.200V-8C9.200 -5.200 4 -5.200 4 -8Z", "#e9e2cf"), line("M4.600 -10.500V-15M6 -10.500V-16.300M7.400 -10.500V-16.300M8.700 -10.500V-15M4.300 -8L2.200 -11", "#e9e2cf", 1.15)],
  rohan: [flat("M1 -7.500C1.500 -11.500 5 -12.500 8 -12.300L10 -17L11 -15.500L13.300 -13L12.300 -11.800L10.800 -12.200C10.500 -10 9.800 -8.700 11.500 -6L10.300 -5.500L8 -9H5L3 -5.200L1.800 -5.700L3 -9.500Z", "#f0ead6")],
  gondor: [line("M6.500 -5V-13.500M6.500 -8.500L3 -11.800M6.500 -8.500L10 -11.800M6.500 -12L4 -15.500M6.500 -12L9 -15.500M4.300 -5C5.500 -5.800 7.500 -5.800 8.700 -5", "#f0ecdf", 1.1), flat(disc(6.5, -18.300, 0.7) + disc(3, -17.300, 0.6) + disc(10, -17.300, 0.6) + disc(1.2, -14.500, 0.6) + disc(11.800, -14.500, 0.6), "#f0ecdf")],
  mordor: [flat("M0.500 -12C3.500 -17 10 -17 13 -12C10 -7.500 3.500 -7.500 0.500 -12Z", "#b8321f"), flat("M6.700 -15.600L7.900 -12L6.700 -8.600L5.500 -12Z", "#1c1012")],
  dead: [f("M1.500 -8L0.800 -15.500L3.800 -12L6.500 -17L9.200 -12L12.200 -15.500L11.500 -8Z", "#eaf8ee")],
  morgul: [flat("M9 -17.500A6 6 0 1 0 9 -6.500A7.200 7.200 0 0 1 9 -17.500Z", "#cfe0b6")],
};
const CLOTH = { isengard: ["#332b2c", "#241e20"], rohan: ["#4f7a3d", "#3c602f"], gondor: ["#23282f", "#171b21"], morgul: ["#43524a", "#303c36"], dead: ["#8fbfa6", "#6fa389"], mordor: ["#2a2022", "#1c1517"] };
const banner = (kind) => [
  line("M17.800 28V-23", "#6b4d33", 1.6, true),
  f("M17.800 -28L19.500 -24L17.800 -21.500L16.100 -24Z", "#c9b06a"),
  f("M17 -21C11 -22.500 5 -19.500 -4 -21.500L-1.500 -12L-5 -2.500C4 -1 10 -4.500 17 -3Z", CLOTH[kind][0]),
  flat("M17 -8C10 -9 4 -5.500 -3.600 -6.500L-5 -2.500C4 -1 10 -4.500 17 -3Z", CLOTH[kind][1]),
  ...DEVICE[kind],
];

const IMAGES = {};
/* ---------------------------------------------------------------- Verschiedene Krieger je Volk
 * Jede Zeile einer Liste ist ein eigener Krieger: Waffe, Schild, Helm, Farbe, dazu Haltung (lean, Grad) und Größe (tall).
 * Wer an welchem Platz steht, hängt nur vom Platz ab (someone), damit niemand beim Zoomen die Gestalt wechselt. */
const WOOD = "#76563a", STEEL = "#c4cac6";
const arm = (d, color) => line(d, color, 2.3, true);
const sword = (x, y, tx, ty, color = STEEL) => [line(`M${x} ${y}L${tx} ${ty}`, color, 1.6, true), line(`M${x - 1.6} ${y - 1.9}L${x + 2} ${y - 0.5}`, "#5a4630", 1.1)];
const axe = (x, top) => [line(`M${x - 0.6} 24L${x} ${top}`, WOOD, 1.3, true), f(`M${x} ${top + 0.5}C${x + 3} ${top - 1} ${x + 5} ${top + 0.5} ${x + 5.5} ${top + 3.5}C${x + 4} ${top + 5} ${x + 2} ${top + 4.5} ${x} ${top + 4.2}Z`, "#9ba19c")];
const halberd = (x, top) => [line(`M${x - 0.8} 28L${x} ${top + 3}`, WOOD, 1.2, true), f(`M${x} ${top - 2}L${x + 1.2} ${top + 2}C${x + 4} ${top + 1.5} ${x + 5} ${top + 4} ${x + 4.6} ${top + 7}L${x + 0.6} ${top + 6}L${x - 2.6} ${top + 7.2}L${x - 0.8} ${top + 3}Z`, "#aab0ab")];
const bow = (x, color) => [line(`M${x} 4C${x + 5.5} 8 ${x + 5.5} 17 ${x} 21.500`, color, 1.3, true), line(`M${x} 4L${x - 2.5} 12.700L${x} 21.500`, "#d9d2bd", 0.45), line(`M${x - 3} 12.700H${x + 6}`, WOOD, 0.8)];
const quiver = (cloth) => [line("M5 7L6 11M6.500 6L7 11M3.700 8.500L5.500 11.500", "#d8d0b8", 0.8), f("M4 10.500L7.400 9.500L9.500 18L6.800 19Z", cloth)];

const urukBody = (step, plate, dark, bare) => [
  f(LEGS[step], "#54443b"),
  f("M7 9.800C9.500 8.200 13.200 8.300 15 10.300L15.200 21.500L11.500 20.600L6.200 21.800Z", plate),
  flat("M12 9C13.500 9 14.300 9.500 15 10.300L15.200 21.500L12.300 20.800Z", dark),
  ...(bare
    ? [f("M8.800 8C8.200 4.500 10 2.300 12.300 2.500C14.600 2.700 15.600 4.800 15.200 7.700L13.600 9.200H10Z", "#8b6b52"), f("M7 10C6.200 6 7.600 2 11 1.300C13 1 14.500 1.800 15 3.300C12.500 3 10.700 4.500 10.200 8Z", "#2a2220")]
    : [f("M8.600 7.800C8 4.200 10 1.800 12.400 2.200C14.700 2.600 15.700 4.800 15.300 7.900L13.700 9H10Z", "#6f675f"), flat("M12.200 5.300H15.400L15.200 7.900L13.700 8.800L12.300 7.300Z", "#8b6b52"), line("M10 2.600C11.300 0.900 13 0.900 14.300 2.200", "#8d8682", 1)]),
];
const URUKS = [
  { parts: uruk },
  { tall: 1.05, lean: 4, parts: (s) => [arm("M13.500 11.500L18 8.500", "#7b5c48"), ...sword(18, 8.500, 22, -2.500), f("M20.500 0.500L24.500 -1.200L22 -3.200Z", STEEL), ...urukBody(s, "#5d5048", "#443935"), f("M2.800 12L7.500 10.200L11.800 12.500L11 20.500L7 24.500L3 19.500Z", "#3b3029"), line("M4.500 13L10 21M10.200 13.200L4.500 20.500", "#6e5b4b", 0.9)] },
  { tall: 0.96, parts: (s) => [...quiver("#4a382b"), ...urukBody(s, "#73624f", "#55483b"), line("M12 13.500H22.500", "#5a4231", 1.9, true), line("M20 8.500C22.800 11 22.800 16 20 18.500", "#8d8682", 1.2, true), line("M20 8.500L15.500 13.500L20 18.500", "#d9d2bd", 0.45), arm("M9.500 12L14.500 14.500", "#7b5c48")] },
  { tall: 1.1, lean: 6, parts: (s) => [line("M13.500 13L23 -3", "#b3b9b4", 2.3, true), line("M12.300 14.500L14.500 11.500", "#4a382b", 1.8, true), ...urukBody(s, "#8b6b52", "#6f5441", true), line("M8 12L13.500 19.500M13.500 11.500L8 18.500", "#e2dac5", 0.8), arm("M8.500 11.500L13 15", "#8b6b52")] },
  { tall: 1.03, lean: -2, parts: (s) => [...halberd(18, -6), ...urukBody(s, "#4c4644", "#393433"), arm("M9.500 12L17 15.500", "#5d5048"), line("M7 17.500H15", "#8d8682", 0.9)] },
];

const orcBody = (step, cloth, dark, skin, cap) => [
  f(LEGS[step], "#4a4438"),
  f("M5.500 13C7.500 9.800 12 9.300 15 12L15.800 17L14.600 22L10.500 20.800L5.800 22.200Z", cloth),
  flat("M11.500 10C13 10.300 14.300 11 15 12L15.800 17L14.600 22L12 21.200Z", dark),
  f("M10.200 11C9 7.800 10.800 5.300 13.600 5.600C16.300 5.900 17.500 8 17 10.300L14.300 12.300Z", skin),
  ...cap,
];
const CAP = {
  spike: [f("M9.800 8.200C10 4.700 12 3.200 14 3.500L15.200 1L15.700 4.200C17 5 17.300 6.300 17.200 7.500Z", "#5a5753")],
  hood: [f("M7.500 13C7 7.500 9.500 3.800 13.500 3.800C16 4 17.300 5.700 17.300 7.300L14 7.200L12.800 12Z", "#4b3f33")],
  bald: [line("M10.500 7L8 5.300M12 5.600C13 4.700 14.500 4.800 15.500 5.600", "#4e553f", 1)],
  pot: [f("M9.500 9.500V5.500C10 3 16.500 3 17.300 5.500V8.200L13.600 7.700L13 10.500Z", "#77706a"), line("M9.600 6.300H17.200", "#4a4541", 0.8)],
};
const ORCS = [
  { parts: orc },
  { tall: 0.94, lean: 5, parts: (s) => [...spear(19.5, -1, 1.8), ...orcBody(s, "#5e4e3e", "#46392d", "#7b7a58", CAP.bald), f("M2.500 13L7.500 11.500L11 14L9.800 21.500L6 24L4.500 20L2.800 19Z", "#5d4634"), line("M4 15L9.500 19.500M8.700 13.500L5.500 21", "#37291f", 0.8)] },
  { tall: 0.98, parts: (s) => [...quiver("#5b4431"), ...orcBody(s, "#58604c", "#434a3a", "#656c50", CAP.hood), ...bow(17.5, "#4e3a2a"), arm("M9 13.500L18 13", "#656c50")] },
  { tall: 1.06, lean: 3, parts: (s) => [...axe(18.5, 0.5), ...orcBody(s, "#4b4543", "#383332", "#73694f", CAP.pot), arm("M9 14L18 16", "#73694f"), line("M6.500 17.500L15.300 16.700", "#8c8276", 1)] },
  { tall: 1.12, parts: (s) => [...halberd(19, -4.5), ...orcBody(s, "#5c5f5d", "#454847", "#5f6a52", CAP.pot), f("M2.800 12.500C5 11 8.500 11 10.800 12.500L10 22.500L6.800 26L3.600 22.500Z", "#33423b"), line("M8.700 14.800A3.300 3.300 0 1 0 8.700 21", "#c3d2ae", 0.95)] },
  { tall: 0.9, lean: 9, parts: (s) => [line("M16 17.500L21 7", WOOD, 1.5, true), f(disc(21.700, 5.500, 2.700), "#6a5d50"), line("M18.700 3.500L17.500 2M22 2.500L22.500 0.700M24.500 4.800L26.300 4", "#a9b0a6", 1), ...orcBody(s, "#6f5c40", "#54452f", "#7a7f5a", CAP.bald), f(disc(6.4, 17.500, 3.600), "#6d5038"), flat(disc(6.4, 17.500, 1.200), "#a49a86")] },
];
const EASTERLING = { tall: 1.08, parts: (s) => [ // Ostlinge vor dem Schwarzen Tor
  ...halberd(18.500, -7), f(LEGS[s], "#5a4327"), f("M6.800 10C9.500 8.500 13 8.500 15 10.200L15.800 23.500L11 22L5.200 23.800Z", "#8f6f35"), flat("M12 9C13.400 9.200 14.300 9.600 15 10.200L15.800 23.500L12 22.300Z", "#6d5227"),
  f("M8.800 9.300C8.200 5 9.500 2.500 12 -0.500C14.500 2 15.800 4.500 15.400 9L13.500 10H10Z", "#b08b45"), flat("M12.300 5.400H15.500V7H12.300Z", "#231a16"), f("M3 11.500H11.500V21L7.200 25L3 21Z", "#7a2f26"), line("M5 13.500H9.500V20.300L7.200 22.300L5 20.300Z", "#d0ab58", 0.8)] };

const guardBody = (step, coat, dark, helm, cape) => [
  ...(cape ? [f("M8.500 9.500C5.500 12 4 18 2.200 25.500L9.500 26.500L12.500 12Z", cape)] : []),
  f(LEGS[step], "#59616a"),
  f("M7 10C9.500 8.600 13 8.600 14.800 10.200L15.200 21.800L11.300 20.700L6 22.200Z", coat),
  flat("M12 9C13.300 9.200 14.200 9.600 14.800 10.200L15.200 21.800L12.200 21Z", dark),
  flat("M10 4.500H14.500L14.100 8.300L12 9.400L10.300 8.300Z", "#d2ab86"),
  ...helm,
];
const HELM = {
  high: [f("M8.800 7.500C8.600 3 10 0.300 12.200 -1.300C14.200 0.300 15.200 2.800 15 5.400L11.300 5.700L10.800 8.700Z", "#c0c7c8")],
  round: [f("M8.700 7.800C8.400 3.800 10 1.300 12.200 1.300C14.400 1.300 15.500 3.300 15.300 5.300L11.300 5.500L10.700 8.700Z", "#9aa3a6"), line("M9 4.800L15.200 4.500", "#6f787c", 0.7)],
  hood: [f("M7.500 11C7 5.500 8.500 1.500 12 1.500C14.300 1.500 15.300 3.200 15.200 5L11.800 5L11.300 9.800Z", "#4c5b41")],
  hair: [f("M8.700 8.500C8 4 9.600 1.600 12.200 1.700C14.300 1.800 15.200 3.300 15 5L11.700 4.600L10.600 9.200Z", "#4a3526")],
};
const TREE = line("M7.500 20.800V14.800M7.500 17.500L5.700 15.700M7.500 17.500L9.300 15.700M7.500 15.300L6.300 13.500M7.500 15.300L8.700 13.500", "#ece8da", 0.7);
const GUARDS = [
  { parts: guard },
  { lean: 4, parts: (s) => [arm("M13 11.500L17.700 9", "#a9b1b3"), ...sword(17.700, 9, 21.500, -2), ...guardBody(s, "#7f888c", "#626b70", HELM.high, "#2f4058"), f("M3 11.200H12V17C12 20.500 10 22.700 7.500 24C5 22.700 3 20.500 3 17Z", "#23282f"), TREE] },
  { tall: 0.97, parts: (s) => [...quiver("#5b4431"), ...guardBody(s, "#56684a", "#415038", HELM.hood, "#46553c"), ...bow(17, "#6b4a2f"), arm("M9 12.500L17.500 12.700", "#56684a")] },
  { tall: 1.04, parts: (s) => [...spear(18, -7.500, -0.700), ...guardBody(s, "#8a9396", "#6b7478", HELM.round, "#5a2f2c"), arm("M10 12L17.500 15", "#8a9396"), line("M7 17.500H15", "#4a3a2a", 1)] },
  { tall: 0.98, lean: -3, parts: (s) => [...halberd(18.200, -4), ...guardBody(s, "#3f5673", "#2f425a", HELM.hair), arm("M10 12L17.300 15.500", "#3f5673"), f(disc(7, 16.800, 4), "#8a9396"), flat(disc(7, 16.800, 1.300), "#4c5559")] },
];

/** Reiter: Pferd, Mantel, Helm und Waffe je Mann verschieden. */
const mounted = (step, { coat, cloak, mail, helm, weapon, shield, boss = "#dcc07a", tail, hair }) => [
  ...horse(step, ...coat),
  ...(weapon === "lance" ? [line("M9.500 15.500L31 -2", WOOD, 1.1, true), f("M33.500 -4L32.300 0.200L30.500 -0.200L29.900 -2.200Z", STEEL)] : []),
  ...(weapon === "upright" ? [line("M20.500 17L22.500 -9", WOOD, 1.1, true), f("M22.700 -13L24.200 -9L22.500 -7.500L21 -9.200Z", STEEL), ...(tail ? [f("M22.500 -8C19 -9 17.500 -6 14 -7L15.500 -3C18 -2.500 20 -4.500 22.300 -4Z", tail)] : [])] : []),
  ...(weapon === "sword" ? [arm("M18.500 6.500L23 2.500", mail), line("M23 2.500L28 -8", STEEL, 1.6, true), line("M21.500 1.200L24.700 2.800", "#5a4630", 1.1)] : []),
  ...(weapon === "axe" ? [arm("M18.500 6.500L22.500 2", mail), line("M21.500 5L25 -6", WOOD, 1.3, true), f("M24.500 -6C27.500 -7.500 30 -5.500 30 -2.500C27.800 -2.800 25.800 -2.500 23.800 -2.500Z", "#9ba19c")] : []),
  f("M15.500 4.500C11.500 6.500 8.800 10.300 4.800 11.600C7.500 14.600 11.800 15.500 15 14.300Z", cloak),
  f("M14.500 5.500C16.500 4.200 19 4.600 19.800 6.300L20 15.500L21.800 20.300L19.600 21.200L16.800 16.300H13.900Z", mail),
  flat("M16 1.500H20.300L19.600 5L17.500 5.600Z", "#d2ab86"),
  ...(helm ? [f("M15.200 3.600C15 0.300 16.500 -1.600 18.200 -1.600C20 -1.600 21 0 20.900 1.800L17.600 2.200L17.200 4.600Z", helm)] : []),
  ...(hair ? [f("M15.300 3C14.800 0 16.300 -1.500 18.200 -1.400C19.900 -1.300 20.700 -0.200 20.600 1L17.600 1.200L16.500 6.500L13.500 8Z", hair)] : []),
  ...(weapon === "bow" ? [line("M23 -1.500C27.500 2 27.500 8.500 23 12", "#6b4a2f", 1.3, true), line("M23 -1.500L20 5.300L23 12", "#d9d2bd", 0.45), arm("M16.500 7L23.500 5.300", mail)] : []),
  ...(shield ? [f(disc(14.8, 11.300, 3.3), shield), line("M14.800 8.500V14.100M12 11.300H17.600", boss, 0.7), flat(disc(14.8, 11.300, 1), boss)] : []),
];
const DUN = ["#c9b48c", "#a68a5f", "#ece2c6"], CHESTNUT = ["#8f5b38", "#6d4228", "#c89a62"], GREY = ["#b9b7ae", "#918f87", "#e6e3d8"], BAY = ["#6d4630", "#4f3122", "#2c201a"], DARK = ["#4e443e", "#38302c", "#231d1a"], WHITE = ["#ddd8cb", "#b5afa0", "#f1ede2"];
const RIDERS = [
  { parts: rider },
  { tall: 1.04, parts: (s) => mounted(s, { coat: CHESTNUT, cloak: "#3f5f38", mail: "#8b8d86", helm: "#9d9a8f", weapon: "upright", tail: "#4f7a3d", shield: "#8a3d2c" }) },
  { lean: 3, parts: (s) => mounted(s, { coat: GREY, cloak: "#5d6b3b", mail: "#6d5a3d", helm: "#b8a05e", weapon: "sword", shield: "#4f7340" }) },
  { tall: 0.96, parts: (s) => mounted(s, { coat: BAY, cloak: "#6b5236", mail: "#7a6a4a", hair: "#c79f55", weapon: "bow" }) },
  { tall: 1.02, lean: 2, parts: (s) => mounted(s, { coat: DARK, cloak: "#4f7340", mail: "#7d7f79", helm: "#8a7a52", weapon: "axe", shield: "#c2a25a", boss: "#5b4326" }) },
  { tall: 0.98, lean: -2, parts: (s) => mounted(s, { coat: WHITE, cloak: "#36543a", mail: "#6d5a3d", hair: "#9a6b38", weapon: "lance", shield: "#5b4326" }) },
];
const KNIGHTS = [
  { parts: knight },
  { tall: 1.03, parts: (s) => mounted(s, { coat: BAY, cloak: "#2b3a50", mail: "#a9b1b3", helm: "#c0c7c8", weapon: "sword", shield: "#23282f", boss: "#ece8da" }) },
  { parts: (s) => mounted(s, { coat: GREY, cloak: "#35506f", mail: "#8a9396", helm: "#9aa3a6", weapon: "upright", tail: "#ece8da", shield: "#35506f", boss: "#ece8da" }) },
];
const TROLLS = [
  { parts: troll },
  { tall: 1.08, lean: 4, parts: (s) => [line("M18 15L24 -5", "#4d3a2c", 2.2, true), f("M20 -10.500L29 -8L27.500 -2.500L18.700 -5Z", "#77736c"), ...troll(s).slice(2)] },
];
/* Weitere Krieger aus Bausteinen: Körper, Waffe und Schild. back liegt hinter dem Körper, front davor. */
const WEAPON = {
  none: () => ({}),
  spear: (c) => ({ back: spear(18.4, -5), front: [arm("M10 12.500L17.600 15", c)] }),
  pike: (c) => ({ back: spear(18, -14, -0.4), front: [arm("M10 12.500L17.600 15", c)] }),
  low: (c) => ({ front: [line("M4 18L29 9", WOOD, 1.1, true), f("M33 7.500L29.600 10.800L28.400 7.600Z", STEEL), arm("M10 12.500L17 14", c)] }),
  sword: (c) => ({ back: [arm("M13.500 11.500L18 9", c), ...sword(18, 9, 21.500, -2)] }),
  falchion: (c) => ({ back: [arm("M13.500 12L18 11", c), line("M18 11L19 8.500", "#4a382b", 1.6, true), f("M18.200 8.500L20.500 -1.500L24 1.500L20.500 9.300Z", "#a5aca4")] }),
  twin: (c) => ({ back: [arm("M13 12L18 9.500", c), ...sword(18, 9.500, 23.500, 2.500)], front: [arm("M9 13L16.500 17", c), ...sword(16.500, 17, 23.500, 13.500)] }),
  great: (c) => ({ back: [line("M14 13L23.500 -4", "#b3b9b4", 2.3, true), line("M12.200 11.200L16.200 13.700", "#5a4630", 1.2)], front: [arm("M9 12L14 14", c)] }),
  axe: (c) => ({ back: axe(18.500, 0.500), front: [arm("M9.500 13L18 15.500", c)] }),
  halberd: (c) => ({ back: halberd(18.500, -5), front: [arm("M9.500 13L18 15.500", c)] }),
  mace: (c) => ({ back: [arm("M13 12.500L17 12", c), line("M17 13.500L20.500 2.500", WOOD, 1.4, true), f(disc(21, 1.500, 2.500), "#77716a"), line("M18.300 0L17 -1M21.200 -1.300V-3M23.700 0.500L25.300 -0.500", STEEL, 1)] }),
  bow: (c) => ({ back: quiver("#5b4431"), front: [...bow(17.500, "#5a4230"), arm("M9 13L18 12.800", c)] }),
  javelins: (c) => ({ back: [line("M5 24L10.500 -3M7.500 24L13 -2", WOOD, 1, true), f("M10.800 -5.500L12 -2.200L10 -2.500Z", STEEL), f("M13.300 -4.500L14.500 -1.200L12.500 -1.500Z", STEEL), line("M15 11L23 1", WOOD, 1.1, true), f("M25 -1.500L24.200 2L22 0.200Z", STEEL)], front: [arm("M12.500 12.500L18 7.500", c)] }),
  torch: (c) => ({ back: [arm("M13 12.500L17.500 11", c), line("M17 14L19 3", WOOD, 1.6, true), f("M19 3.500C15.500 1.500 18 -1.500 18.500 -4.500C21 -2.500 23.500 0.500 19 3.500Z", "#e08a2e"), flat("M19 2.800C17.500 1.500 18.800 0 19 -1.800C20.500 -0.300 21 1.500 19 2.800Z", "#f6d56a")] }),
  horn: (c) => ({ front: [f("M14.500 7C17.500 6.800 20 5 21.500 0.500L25.500 2.500C23.500 7 19 9.300 14.500 8.500Z", "#dccda4"), line("M18 5.500L19 8", "#8a6424", 0.9), arm("M9.500 13L17.500 8.500", c)] }),
  drum: (c) => ({ front: [f("M10 13.500L20 12V20.500L10 22.500Z", "#6d3f2c"), f("M20 12C22 12 22.500 20 20 20.500C18.500 20 18.500 12.500 20 12Z", "#dccda4"), line("M10 13.500L20 20.500M10 22.500L20 12", "#c9b48c", 0.6), line("M15 9.500L22.500 13.500", WOOD, 1.1, true), arm("M9 12.500L15 9.500", c)] }),
};
const SHIELD = {
  none: () => [],
  round: (c, m) => [f(disc(6.800, 17, 4.300), c), line("M6.800 13.500V20.500M3.300 17H10.300", m, 0.7), flat(disc(6.800, 17, 1.300), m)],
  boss: (c, m) => [f(disc(6.800, 17, 4), c), flat(disc(6.800, 17, 2.700), m), flat(disc(6.800, 17, 1.300), c)],
  kite: (c, m) => [f("M3 11.500C5.500 10 9 10 11.500 11.500C11.500 17.500 10 22 7.200 25C4.500 22 3 17.500 3 11.500Z", c), line("M7.200 11.500V23M4 15H10.500", m, 0.8)],
  tower: (c, m) => [f("M2.800 10.500H11.300V24L7 25.500L2.800 24Z", c), line("M4.300 12.300H9.800V22.800H4.300Z", m, 0.7), flat(disc(7, 17.500, 1.200), m)],
  hide: (c, m) => [f("M2.500 13L6 10.500L10.500 11.500L11.500 17L9.500 22.500L5 24L3.500 20Z", c), line("M4 14L9.500 20M9.500 13L5 21", m, 0.8)],
  spiked: (c, m) => [f("M7 9.500L9 13L12.500 15L10.500 18L10 22.500L7 21.500L3.500 23L3.800 18.500L1.500 15L5 13Z", c), flat(disc(7, 17, 1.500), m)],
};
/** Ein Krieger: body(step) und dazu [Waffe, Schild, Schildfarbe, Zeichen]. */
const fighter = (body, skin, weapon, shield = "none", color = "#4a3a2e", mark = "#c9b48c", more = {}) => ({
  ...more,
  parts: (step) => { const w = WEAPON[weapon](skin); return [...(w.back || []), ...body(step), ...(w.front || []), ...SHIELD[shield](color, mark)]; },
});

const HAND = flat("M12.600 5.200H14.800V7C14.800 8.200 12.600 8.200 12.600 7Z", "#e9e2cf"); // Weiße Hand im Gesicht
const FIN = f("M8.500 4.500C8.500 0 11 -2 15 -1C13 0 12.500 1.500 13 2.500Z", "#2a2220"), FACE = line("M12.300 4.500V8M9.500 3.500L15 3.300", "#8d8682", 1.1);
const URUK_LOOKS = [
  (s) => urukBody(s, "#6a5a50", "#4d413b"), (s) => [...urukBody(s, "#57504c", "#403a37"), FIN], (s) => [...urukBody(s, "#7a5f48", "#5a4635", true), HAND],
  (s) => [...urukBody(s, "#4a4342", "#363130"), FACE], (s) => [...urukBody(s, "#6b6460", "#4e4845"), HAND],
];
const MORE_URUKS = [
  ["pike", "tower", "#2d2624", "#e9e2cf", 1.04], ["falchion", "kite", "#3a2d28", "#e9e2cf", 1], ["bow", "none", "", "", 0.95], ["axe", "round", "#4a2f28", "#8d8682", 1.02], ["mace", "hide", "#54402f", "#2a2220", 1.06],
  ["torch", "none", "", "", 1.02, 6], ["horn", "none", "", "", 0.98], ["low", "kite", "#2d2624", "#e9e2cf", 1, 5], ["twin", "none", "", "", 1.05, 7], ["drum", "none", "", "", 1],
].map(([w, sh, c, m, tall, lean = 0], i) => fighter(URUK_LOOKS[(i * 2 + 1) % 5], "#7b5c48", w, sh, c || undefined, m || undefined, { tall, lean }));

Object.assign(CAP, {
  horns: [f("M9.800 8.500C10 5 12 3.500 14 3.800C16.200 4.200 17.300 5.800 17.200 7.500Z", "#6b635a"), f("M10.500 5C8 4.500 7 2.500 7.500 0C8.800 2 10.500 2.500 12 3.800Z", "#d6cba9"), f("M15.500 4.200C17.500 3.500 18.500 1.500 17.800 -0.800C16.500 1 15.200 1.800 14.200 3.300Z", "#d6cba9")],
  mane: [f("M9.500 12C7 9 7.500 4.500 11 3.500C10.500 2 12.500 1.800 14.500 3.800L12 5.800L10.800 10Z", "#2c2620")],
  bone: [f("M9.600 9.500C9 5.500 11 3 14 3.200C16.800 3.500 17.800 5.800 17.300 8L14 7.300L13 10.300Z", "#cfc4a4"), flat(disc(15, 6, 0.9), "#2c2620")],
  wrap: [f("M9.500 9C9 5 11 3.200 13.800 3.400C16.500 3.600 17.500 5 17.300 6.500L10.500 7.500L8 13L6.500 12Z", "#7a3b2c")],
});
const ORC_CLOTH = [["#6b4a38", "#513628"], ["#5a5b4a", "#434437"], ["#4a4a4f", "#36363a"], ["#76663f", "#5a4d2f"], ["#3f4a45", "#2e3733"]], ORC_SKIN = ["#6d7458", "#8a7a5a", "#5a6350", "#7b6a58"];
const MORE_ORCS = [
  ["spear", "spiked", "#4a4442", "#a9b0a6", "horns", 1.04], ["falchion", "none", "", "", "mane", 0.95, 6], ["pike", "none", "", "", "bone", 1], ["mace", "tower", "#4d3b2c", "#a49a86", "pot", 1.08], ["bow", "none", "", "", "wrap", 0.93],
  ["torch", "none", "", "", "spike", 0.96, 5], ["twin", "none", "", "", "bald", 0.98, 8], ["drum", "none", "", "", "hood", 1], ["axe", "round", "#33423b", "#c3d2ae", "bone", 1.05], ["horn", "none", "", "", "horns", 1.02],
  ["low", "hide", "#5d4634", "#37291f", "wrap", 0.92, 7], ["javelins", "none", "", "", "mane", 0.9], ["sword", "boss", "#7a3b2c", "#a49a86", "pot", 1.02],
].map(([w, sh, c, m, cap, tall, lean = 0], i) => {
  const [cloth, dark] = ORC_CLOTH[i % 5], skin = ORC_SKIN[(i * 3) % 4];
  return fighter((s) => orcBody(s, cloth, dark, skin, CAP[cap]), skin, w, sh, c || undefined, m || undefined, { tall, lean });
});

/** Ostlinge und Haradrim. */
const eastBody = (robe, dark, helm) => (s) => EASTERLING.parts(s).slice(2, -2).map((p) => (p.fill === "#8f6f35" ? { ...p, fill: robe } : p.fill === "#6d5227" ? { ...p, fill: dark } : p.fill === "#b08b45" ? { ...p, fill: helm } : p));
const EAST = [
  EASTERLING,
  fighter(eastBody("#7a2f26", "#5a211b", "#b08b45"), "#8f6f35", "pike", "tower", "#8f6f35", "#5a211b", { tall: 1.06 }),
  fighter(eastBody("#6d5227", "#523d1c", "#8a7a52"), "#6d5227", "sword", "boss", "#7a2f26", "#d0ab58", { tall: 1.03, lean: 3 }),
];
const haradBody = (robe, dark, wrap) => (s) => [
  f(LEGS[s], "#6b4b33"), f("M7 10C9.500 8.600 13 8.600 14.800 10.200L15.800 23L11 21.700L5.200 23.500Z", robe), flat("M12 9C13.300 9.200 14.200 9.600 14.800 10.200L15.800 23L12.200 22Z", dark),
  line("M7 17H15.300", "#d0ab58", 1.2), flat("M10 3.500H15V8.300L12.500 9.600L10.300 8.300Z", "#7a5236"), f("M8.700 6.500C8 2.500 10 0.500 12.300 0.500C14.800 0.500 16 2.500 15.500 4.500L10.800 5L9.800 11L7.300 12.500Z", wrap), line("M10.500 7L15 6.800", wrap, 1.8),
];
const HARAD = [
  ["javelins", "boss", "#d0ab58", "#7a2f26", "#8a2f25", "#66211a", "#d9c79a"], ["bow", "none", "", "", "#a0522d", "#7a3d20", "#5a2f29"], ["falchion", "round", "#7a2f26", "#d0ab58", "#4a3540", "#35262e", "#a03a2a"], ["spear", "kite", "#d0ab58", "#4a2a1c", "#b0672f", "#874c20", "#3a2c2a"],
].map(([w, sh, c, m, robe, dark, wrap], i) => fighter(haradBody(robe, dark, wrap), "#7a5236", w, sh, c || undefined, m || undefined, { tall: 0.98 + 0.03 * i }));

Object.assign(HELM, {
  winged: [...HELM.high, f("M10 3.500L6 -1.500L6.800 2L5.500 2L9 6Z", "#ece8da")],
  open: [f("M8.800 6C8.600 2.500 10 0.800 12.200 0.800C14.300 0.800 15.400 2.500 15.200 4.500L10.500 4.800L10 8.500L8.800 8.500Z", "#7f888c"), line("M12.200 0.800V-1.500", "#c0c7c8", 1)],
  grey: [f("M8.700 8.500C8 4 9.600 1.600 12.200 1.700C14.300 1.800 15.200 3.300 15 5L11.700 4.600L10.600 9.200Z", "#a9a39a"), f("M12 7.500H14.800L13.500 11.500Z", "#a9a39a")],
});
const MORE_GUARDS = [
  ["sword", "kite", "#23282f", "#ece8da", "#343c47", "#262d36", "winged", "#1f262e", 1.05], ["bow", "none", "", "", "#4a5a68", "#374551", "open", "", 0.96], ["pike", "none", "", "", "#6f777b", "#545c60", "high", "", 1], ["axe", "round", "#6b5236", "#c9b48c", "#6b5236", "#523e28", "hair", "", 1.03],
  ["spear", "tower", "#35506f", "#ece8da", "#8a9396", "#6b7478", "open", "#35506f", 1.02], ["horn", "none", "", "", "#3f5673", "#2f425a", "round", "#5a2f2c", 0.98], ["great", "none", "", "", "#7f888c", "#626b70", "grey", "#46553c", 1.04], ["low", "kite", "#23282f", "#ece8da", "#59616a", "#444b53", "round", "", 1, 5],
  ["twin", "none", "", "", "#56684a", "#415038", "hood", "#3a4632", 0.97, 5], ["halberd", "none", "", "", "#7a3b34", "#5a2b26", "open", "", 1.01],
].map(([w, sh, c, m, coat, dark, helm, cape, tall, lean = 0]) => fighter((s) => guardBody(s, coat, dark, HELM[helm], cape), coat, w, sh, c || undefined, m || undefined, { tall, lean }));

const COATS = [DUN, CHESTNUT, GREY, BAY, DARK, WHITE, ["#a8743f", "#80552c", "#3a2a20"], ["#8d8780", "#6c6761", "#3b3734"]];
const MORE_RIDERS = [
  ["#5a3a2c", "#8b8d86", "helm", "sword", "#c2a25a", "#3f5f38"], ["#4f7340", "#6d5a3d", "hair", "upright", "#4f7340", "#dcc07a", "#efe6cc"], ["#2f4a36", "#7a6a4a", "helm", "lance", "#8a3d2c", "#efe6cc"], ["#7a6a3b", "#5d4c33", "hair", "axe", "#5b4326", "#c2a25a"],
  ["#3f5f38", "#9a9a90", "helm", "bow", "", ""], ["#6b5236", "#8b8d86", "helm", "upright", "#36543a", "#efe6cc", "#8a3d2c"], ["#4f7340", "#7d7f79", "helm", "sword", "#efe6cc", "#4f7340"], ["#5d6b3b", "#6d5a3d", "hair", "lance", "#36543a", "#c2a25a"], ["#36543a", "#a8a07c", "helm", "axe", "#4f7340", "#efe6cc"],
].map(([cloak, mail, top, weapon, shield, boss, tail], i) => ({
  tall: 0.95 + 0.02 * ((i * 4) % 6), lean: ((i * 2) % 5) - 2,
  parts: (s) => mounted(s, { coat: COATS[(i * 3 + 6) % 8], cloak, mail, weapon, shield, boss, tail, ...(top === "helm" ? { helm: ["#b8a05e", "#9d9a8f", "#8a7a52"][i % 3] } : { hair: ["#c79f55", "#9a6b38", "#d8c08a", "#6b4a2c"][i % 4] }) }),
}));
KNIGHTS.push(
  { tall: 0.98, parts: (s) => mounted(s, { coat: WHITE, cloak: "#23282f", mail: "#c0c7c8", helm: "#c0c7c8", weapon: "lance", shield: "#23282f", boss: "#ece8da" }) },
  { tall: 1.02, parts: (s) => mounted(s, { coat: DARK, cloak: "#4f6f8a", mail: "#8a9396", hair: "#3a2a20", weapon: "axe", shield: "#4f6f8a", boss: "#ece8da" }) },
);
TROLLS.push(
  { tall: 1.04, lean: -3, parts: (s) => [line("M19 17L27 -1", "#77736c", 2, true), f("M24 -8L31 -4L28.500 3L22.500 0.500Z", "#8d8a83"), ...troll(s).slice(2), f("M5.500 8C8 4 17 3.500 20 8.500L19 13L7 13.500Z", "#55504c"), line("M7 10.500L19.500 10", "#8d8682", 1), f("M14 2.500C14 -1.500 17 -3 19.500 -2.300C22 -1.800 23 0.300 22.300 2.300Z", "#55504c")] },
  { tall: 0.96, lean: 5, parts: (s) => [...troll(s).slice(2).map((p) => (p.fill === "#737968" ? { ...p, fill: "#82765f" } : p.fill === "#575d50" ? { ...p, fill: "#655b49" } : p.fill === "#6b715f" ? { ...p, fill: "#786c56" } : p)), line("M12 12L24 17", "#82765f", 3.6, true), line("M24 17V24", "#3c3835", 1.2), f(disc(24, 26, 3), "#5d5a57")] },
);

/** Mûmak der Haradrim mit Kriegsturm. */
const mumak = (s) => [
  f(s ? "M9 18L8 30H12.500L14 20Z M23 18L22 30H26.500L27 19Z" : "M10 18L6.500 30H11L15 20Z M23 18L24.500 30H29L27 19Z", "#5d5248"),
  f("M5 14C5 6 12 3.500 19 4C25 3.500 30 5 32 9C35 9 37.500 12 37 16C36.800 20 38.500 23 41 24.500L39.500 26.500C35.500 25.500 33.800 21.500 33.500 18C31.500 18.500 30 18 29 16.500L28 20H8C5.500 18.500 5 16.500 5 14Z", "#83766a"),
  f(s ? "M7 17L9.500 30H14.500L14 19Z M20 18L23.500 30H28.500L27.500 17Z" : "M7 17L3.500 30H8.500L13.500 19Z M20 18L18 30H23L27.500 17Z", "#75695e"),
  flat("M7 17C14 20 22 20 28 18L28 20H8C7 19 7 18 7 17Z", "#665b51"), line("M5 13C3 15 3 18 3.500 20.500", "#665b51", 1.2, true),
  f("M34 17.500C38 20 42 18 43 12.500C43.500 18.500 39 23 33.500 20.500Z", "#eee3c4"), f("M29 7C25.500 7.500 24.500 13 27 17C30 16.500 32 11 29 7Z", "#6d6157"), flat(disc(34, 12, 0.7), "#1c1512"),
  f("M9 5H24L25 13L22 15.500L11 15.500L8 13Z", "#8a2f25"), line("M9 12.500H24.500", "#d0ab58", 1.2),
  f("M9 5V-6H23.500V5Z", "#7a5a3a"), line("M12.500 5V-6M16.200 5V-6M20 5V-6M9 -0.500H23.500", "#523a24", 0.8), f("M7.500 -6H25L22 -12H10.500Z", "#a0522d"), line("M16.200 -12V-20", WOOD, 1, true), f("M16.200 -20L25 -17.500L16.200 -14.500Z", "#8a2f25"),
];
const deadMen = [...GUARDS, ...MORE_GUARDS].map((g) => ({ ...g, parts: (s) => pale(g.parts(s)) }));
const CREW = {
  isengard: [...URUKS, ...MORE_URUKS], morgul: [...ORCS, ...MORE_ORCS], mordor: [...ORCS, ...MORE_ORCS, ...EAST, ...EAST, ...EAST], harad: HARAD, gondor: [...GUARDS, ...MORE_GUARDS],
  rohan: [...RIDERS, ...MORE_RIDERS], knight: KNIGHTS, troll: TROLLS, dead: deadMen, mumak: [{ parts: mumak }],
};
/** Bannerträger: je Volk mehrere, zu Fuß ohne eigene Waffe. */
const bearer = (kind, body) => ({ parts: (s) => [...body(s), ...banner(kind)] });
const horseman = (look) => ({ parts: (s) => [...banner("rohan"), ...mounted(s, { weapon: "none", ...look })] });
Object.assign(CREW, {
  isengard_banner: [0, 1, 3].map((i) => bearer("isengard", URUK_LOOKS[i])),
  morgul_banner: ["pot", "horns", "bone"].map((cap, i) => bearer("morgul", (s) => orcBody(s, ...ORC_CLOTH[i + 1], ORC_SKIN[i], CAP[cap]))),
  mordor_banner: [bearer("mordor", (s) => orcBody(s, ...ORC_CLOTH[2], ORC_SKIN[0], CAP.horns)), bearer("mordor", eastBody("#7a2f26", "#5a211b", "#b08b45")), bearer("mordor", (s) => orcBody(s, ...ORC_CLOTH[0], ORC_SKIN[2], CAP.pot))],
  gondor_banner: [["#343c47", "#262d36", "high", "#1f262e"], ["#8a9396", "#6b7478", "winged", "#35506f"], ["#3f5673", "#2f425a", "round", ""]].map(([c, d, h, cape]) => bearer("gondor", (s) => guardBody(s, c, d, HELM[h], cape))),
  dead_banner: ["high", "open", "grey"].map((h) => ({ parts: (s) => [...pale(guardBody(s, "#6b7478", "#4c5559", HELM[h], "#46553c")), ...banner("dead")] })),
  rohan_banner: [{ coat: WHITE, cloak: "#4f7340", mail: "#8b8d86", helm: "#b8a05e" }, { coat: CHESTNUT, cloak: "#36543a", mail: "#6d5a3d", hair: "#c79f55" }, { coat: DARK, cloak: "#6b5236", mail: "#9a9a90", helm: "#9d9a8f", shield: "#4f7340" }].map(horseman),
});
const POSE = {};
for (const [kind, men] of Object.entries(CREW)) men.forEach(({ parts, lean = 0, tall = 1 }, i) => {
  for (const step of [0, 1]) {
    IMAGES[`${kind}~${i}_${step}`] = parts(step);
    POSE[`${kind}~${i}_${step}`] = { lean: (lean * Math.PI) / 180, tall };
  }
});
/** Kleiner Unterschied im Wuchs. */
const growth = (seed) => 0.93 + 0.14 * noise(seed + 61);
/** Der Krieger an einem festen Platz. */
const someone = (kind, seed) => `${kind}~${Math.floor(noise(seed * 1.37 + 0.71) * CREW[kind].length)}`;

const TOP = 32, W = 54, H = 68, FOOT_Y = 30; // Kasten: x von -10 bis 44, y von -32 bis 36, Fuß bei (11, 30)

/** Fertige Bilder je Größe: scharf in jeder Zoomstufe, weil sie nicht verkleinert werden. */
let stamps = new Map(), stampStyle = "", latest = new Map(), fresh = 0; // latest: letzte Größe je Bild, fresh: neue Bilder in diesem Durchgang
function stamp(name, side, size, ratio) {
  const scale = Math.pow(1.1, Math.round(Math.log(size * ratio) / Math.log(1.1)));
  if (stampStyle !== appState.style || stamps.size > 1500) { stamps = new Map(); latest = new Map(); stampStyle = appState.style; }
  const key = `${name}|${side}|${scale.toFixed(3)}`;
  let canvas = stamps.get(key);
  if (!canvas && fresh > 24 && latest.has(`${name}|${side}`)) return latest.get(`${name}|${side}`); // beim Zoomen nicht alle Größen auf einmal malen
  if (!canvas) {
    fresh++;
    canvas = document.createElement("canvas");
    canvas.width = Math.ceil(W * scale); canvas.height = Math.ceil(H * scale);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(side * scale, 0, 0, scale, (W / 2 - side * 11) * scale, TOP * scale);
    const pose = POSE[name];
    if (pose) { // Schatten am Boden, damit niemand schwebt
      ctx.fillStyle = appState.style === "nacht" ? "rgba(6, 8, 14, 0.4)" : "rgba(38, 28, 16, 0.3)";
      ctx.beginPath(); ctx.ellipse(12, FOOT_Y - 0.3, /^(rohan|knight)/.test(name) ? 15 : 8.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (pose) { // Haltung und Größe um den Fuß bei (11, 30)
      ctx.translate(11, FOOT_Y); ctx.rotate(pose.lean); ctx.scale(pose.tall, pose.tall); ctx.translate(-11, -FOOT_Y);
    }
    paintParts(ctx, IMAGES[name], appState.style, size < 0.45 ? { seam: 4.6, ink: 0.5, dim: false } : { seam: 3.4, ink: 1.3, dim: false });
    stamps.set(key, canvas); latest.set(`${name}|${side}`, canvas);
  }
  return canvas;
}

/* ---------------------------------------------------------------- Wege */
let armies = [], tracks = [], preparedFor = null;

function measure(points) {
  const s = [0];
  for (let i = 1; i < points.length; i++) s.push(s[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return s;
}

/** paths: alle vorbereiteten Wege { key, dense: [{ d, x, y }] } der Reisenden (routes_follow.js). */
export function prepareArmies(world, paths) {
  if (preparedFor === world) return;
  preparedFor = world;
  armies = []; tracks = paths;
  for (const [id, conf] of Object.entries(ARMIES)) {
    const march = (world?.battles?.marches || []).find((m) => m.id === id), base = { id, name: march?.name, ...conf };
    if (conf.lead) {
      const all = paths.find((p) => p.key === conf.lead)?.dense || [];
      const way = all.filter((q) => q.d >= (conf.from ?? -Infinity) && q.d <= (conf.to ?? Infinity));
      if (way.length > 1) armies.push({ ...base, points: way.map((q) => [q.x, q.y]), days: way.map((q) => q.d), from: way[0].d, to: way[way.length - 1].d });
    } else if (conf.points) armies.push({ ...base, days: null });
    else if (march?.points_1x?.length > 1) armies.push({ from: Number(march.start_day), to: Number(march.end_day), ...base, points: march.points_1x, days: null });
  }
  for (const a of armies) Object.assign(a, { s: measure(a.points), stride: 0, walked: null, at: 0, place: 0 });
}

/** Für Prüfungen: die vorbereiteten Heere und ein Punkt auf ihrem Weg. */
export const armiesNow = () => armies;
export const tracksNow = () => tracks;
export const wayAt = (a, s, span) => along(a, s, span);

/** Zurückgelegte Strecke am Tag `day`. */
function marched(a, day) {
  const total = a.s[a.s.length - 1];
  if (!a.days) return total * Math.max(0, Math.min(1, (day - a.from) / Math.max(0.2, a.to - a.from)));
  if (day <= a.days[0]) return 0;
  const i = a.days.findIndex((d) => d >= day);
  if (i < 0) return total;
  const t = (day - a.days[i - 1]) / Math.max(1e-6, a.days[i] - a.days[i - 1]);
  return a.s[i - 1] + (a.s[i] - a.s[i - 1]) * t;
}

/** Punkt bei Strecke s und Laufrichtung, über `span` geglättet, damit die Kolonne in Kurven nicht zuckt. */
function along(a, s, span) {
  const at = (v) => {
    const x = Math.max(0, Math.min(a.s[a.s.length - 1], v));
    let lo = 0, hi = a.s.length - 1;
    while (lo + 1 < hi) { const mid = (lo + hi) >> 1; if (a.s[mid] <= x) lo = mid; else hi = mid; }
    const t = (x - a.s[lo]) / Math.max(1e-6, a.s[hi] - a.s[lo]);
    return [a.points[lo][0] + (a.points[hi][0] - a.points[lo][0]) * t, a.points[lo][1] + (a.points[hi][1] - a.points[lo][1]) * t];
  };
  const p = at(s - span), q = at(s + span), m = at(s), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return { x: m[0] * 0.5 + (p[0] + q[0]) * 0.25, y: m[1] * 0.5 + (p[1] + q[1]) * 0.25, ux: (q[0] - p[0]) / l, uy: (q[1] - p[1]) / l };
}

/**
 * Rückzug eines Kriegers: um den belagerten Ort herum zum Ausgang (exit), dann auf dem Anmarschweg des Heeres zurück, also auf
 * Straßen, Brücken und durch Tore. t: 0 bis 1, width: halbe Breite des Zuges. Rückgabe: Ort und Richtung nach rechts oder links.
 */
function retreat(a, x, y, t, seed, width) {
  const { at, exit, run } = a.camp, polar = (px, py) => [Math.hypot(px - at[0], (py - at[1]) / 0.85), Math.atan2((py - at[1]) / 0.85, px - at[0])];
  const [r0, a0] = polar(x, y), [r1, a1] = polar(...exit), turn = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
  const near = Math.abs(r1 - r0) + (Math.abs(turn) * (r0 + r1)) / 2, gone = t * (near + run * (0.65 + 0.35 * noise(seed + 31)));
  const lane = (noise(seed + 41) - 0.5) * 2 * Math.min(1.6, width);
  if (gone < near) {
    const k = gone / near, r = r0 + (r1 - r0) * k, w = a0 + turn * k;
    const nx = at[0] + Math.cos(w) * r, ny = at[1] + Math.sin(w) * r * 0.85;
    return [nx, ny + lane * k, Math.cos(a1) * r1 - Math.cos(w) * r, (Math.sin(a1) * r1 - Math.sin(w) * r) * 0.85];
  }
  if (a.camp.flight) { // eigener Fluchtweg
    if (!a.flight) a.flight = { points: a.camp.flight, s: a.camp.flight.reduce((sum, p, i, all) => [...sum, i ? sum[i - 1] + Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) : 0], []) };
    const q = along(a.flight, gone - near, 1);
    return [q.x - q.uy * lane, q.y + q.ux * lane, q.ux, q.uy];
  }
  if (a.exitAt == null) a.exitAt = a.s[a.points.reduce((best, p, i) => (Math.hypot(p[0] - exit[0], p[1] - exit[1]) < Math.hypot(a.points[best][0] - exit[0], a.points[best][1] - exit[1]) ? i : best), 0)];
  const q = along(a, Math.max(0, a.exitAt - (gone - near)), 1);
  return [q.x - q.uy * lane, q.y + q.ux * lane, -q.ux, -q.uy];
}

const sizeAt = (zoom, SIZES = SIZE) => {
  const i = SIZES.findIndex(([z]) => zoom <= z);
  if (i === 0) return SIZES[0][1];
  if (i < 0) return SIZES[SIZES.length - 1][1];
  const [[z0, a], [z1, b]] = [SIZES[i - 1], SIZES[i]];
  return a + ((b - a) * (zoom - z0)) / (z1 - z0);
};
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const smooth = (t) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };

/** Pinselstrich von der Herkunft bis zur Spitze, hinten schmal, vorn mit Pfeil. px: Bildpunkte je Karteneinheit. */
function trail(a, end, width, px) {
  const head = Math.min(end, (width * 1.5) / px), n = Math.max(4, Math.min(160, Math.ceil((end * px) / 7)));
  const left = [], right = [], neck = end - head;
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = along(a, neck * t, 5 / px), w = ((0.2 + 0.8 * Math.sqrt(t)) * width * (0.46 + 0.05 * Math.sin(neck * t * 0.7))) / px;
    left.push([q.x - q.uy * w, q.y + q.ux * w]); right.push([q.x + q.uy * w, q.y - q.ux * w]);
  }
  const b = along(a, neck, 5 / px), tip = along(a, end, 1 / px), w = width / px;
  return [...left, [b.x - b.uy * w - b.ux * w * 0.25, b.y + b.ux * w - b.uy * w * 0.25], [tip.x, tip.y], [b.x + b.uy * w - b.ux * w * 0.25, b.y - b.ux * w - b.uy * w * 0.25], ...right.reverse()];
}

/**
 * Abstand der Reihen, fest auf der Karte verankert: Beim Zoomen bleibt jeder Krieger auf seinem Platz stehen, nur jeder zweite
 * blendet ein oder aus, wenn sonst zu wenig oder zu viel Platz wäre. need: kleinster Abstand in Karteneinheiten.
 * Rückgabe: jeder wievielte Platz besetzt ist und wie sichtbar die Plätze dazwischen sind.
 */
function lattice(need, base = GRID) {
  const n = Math.log2(need / base), level = Math.max(0, Math.ceil(n));
  return { every: 2 ** level, gap: base * 2 ** level, odd: smooth((level - n) / 0.3) };
}
const shown = ({ every, odd }, i) => ((i / every) % 2 === 0 ? 1 : odd);

/* ---------------------------------------------------------------- Zeichnen */
let drawn = [];

/** Schlacht zum Heer unter dem Zeiger oder null. */
export function hitArmy(point, pad = 0) {
  return drawn.find(([x, y, w, h]) => Math.abs(point.x - x) < w / 2 + pad && point.y > y - h - pad && point.y < y + pad)?.[4] ?? null;
}

let last = { key: "" };
/** Stellt alle Heere des Tages auf. Beide Zeichner fragen im selben Bild danach, gerechnet wird einmal. */
export function musterArmies(map) {
  const day = Number(appState.day) || 0, now = appState.layers.battles ? armies.filter((a) => day >= a.from - FADE && day <= a.to + a.after + FADE) : [];
  if (!now.length) return null;
  const zoom = map.getZoom(), c = map.getCenter(), solid = Boolean(appState.relief) && hasGround() && appState.layers?.symbols !== false && zoom >= SOLID_ZOOM;
  const spaces = solid ? companySpots(zoom) : [];
  const key = [day, zoom, c.lng, c.lat, map.getBearing(), map.getPitch(), solid, map.getContainer().clientWidth, map.getContainer().clientHeight, spaces.flat().join()].join("|");
  if (last.key === key && !(last.moving && performance.now() - last.time > 12)) return last;
  return (last = { ...lineUp(map, day, now, solid, spaces), key });
}

function lineUp(map, day, now, solid, spaces) {
  // Gedreht und geneigt wird hier selbst: Der Boden wird flacher, Höhen und Krieger bleiben gleich hoch
  const zoom = map.getZoom(), px = cssPxPerDataUnit(zoom), size = SMALL * (solid ? sizeAt(zoom, SOLID_TALL) / DRAWN_TALL : sizeAt(zoom)), zero = map.project(dataToLngLat(0, 0)), dir = dirOf(map.getBearing()), flat = 1 / leanTo(map.getPitch());
  const room = (solid ? 1 + 0.45 * smooth((zoom - SOLID_ZOOM) / 1.1) : 1) / SMALL; // Körper brauchen mehr Platz als Bildchen, sonst sieht man nur noch Köpfe
  const landAt = (x, y) => groundAt(x, y) || (solid ? waveAt(x, y) : 0);
  const sx = (x, y) => zero.x + turn(dir, x, y)[0] * px, sy = (x, y) => zero.y + (turn(dir, x, y)[1] * flat - landAt(x, y)) * px; // was am Hang steht, rückt mit dem Boden nach oben
  const names = [], time = performance.now(), units = [], trails = [];
  let moving = false;
  /** So stark schreitet dieses Heer gerade aus: 0 steht, 1 marschiert. Läuft weich an und aus. */
  const gaitOf = (a, s) => {
    if (a.seenAt == null || Math.abs(s - a.seenAt) > 1e-5) { if (a.seenAt != null) a.movedAt = time; a.seenAt = s; }
    const goal = time - (a.movedAt ?? -1e9) < 260 ? 1 : 0, dt = Math.min(100, time - (a.gaitAt ?? time));
    a.gait = (a.gait ?? 0) + Math.max(-dt / 320, Math.min(dt / 320, goal - (a.gait ?? 0))); a.gaitAt = time;
    moving ||= a.gait > 0 || goal > 0;
    return a.gait;
  };
  const put = (x, y, kind, { to, gait = 0, ...o }) => {
    const seed = o.seed ?? 0, unit = { x: sx(x, y), y: sy(x, y), kind, tall: size * (o.flag ? BANNER : o.grow), pace: 0, facing: 1, lie: 0, uy: 0, ...o };
    if (solid) {
      for (const [cx, cy, r] of spaces) unit.alpha *= smooth((Math.hypot(x - cx, y - cy) - r * 0.85) / (r * 0.2)); // Platz für die Reisenden, sie stehen selbst darin
      if (!o.flag && unit.alpha < 0.98) unit.alpha = smooth((unit.alpha - noise(seed + 83) * 0.8) / 0.2); // einer nach dem anderen kommt dazu oder verschwindet, statt alle halb durchsichtig
      Object.assign(unit, { wx: x, wy: y, z: landAt(x, y), high: (DRAWN_TALL * size * (o.flag ? 1.12 : kind.startsWith("mumak") ? 0.62 : o.grow)) / px, angle: Math.atan2(to[1], to[0]) + (noise(seed + 17) - 0.5) * 0.3, phase: time / 105 + noise(seed + 29) * 6.28, gait, shade: 0.86 + 0.28 * noise(seed + 53) });
    } else unit.under = coveredAt(x, y, groundAt(x, y), dir) * px;
    units.push(unit);
  };
  const walk = (a, s) => { // Schrittwechsel nach zurückgelegtem Weg, aber nie schneller als STEP_MS
    if (a.walked == null || (Math.abs(s - a.walked) * px > 9 * size && time - a.at > STEP_MS)) { a.stride = (a.stride || 0) + 1; a.walked = s; a.at = time; }
    return a.stride;
  };
  const charges = CHARGES.filter((c) => day >= c.from && day < c.gone[1]).map((c) => {
    const [[x0, y0], [x1, y1]] = c.way, len = Math.hypot(x1 - x0, y1 - y0), t = Math.min(1, (day - c.from) / (c.to - c.from));
    return { c, ux: (x1 - x0) / len, uy: (y1 - y0) / len, x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, run: len * t, alpha: 1 - smooth((day - c.gone[0]) / (c.gone[1] - c.gone[0])) };
  });

  for (const a of now) {
    const alpha = Math.min(1, (day - a.from + FADE) / FADE, (a.to + a.after + FADE - day) / FADE);
    const s = marched(a, day), riders = a.kind === "rohan", total = a.s[a.s.length - 1], stride = walk(a, s), gait = solid ? gaitOf(a, s) : 0;
    const step = Math.max(((riders ? (solid ? 42 : 34) : 24) * size * room) / px, riders ? TIGHT.horse : TIGHT.foot);
    const camp = a.camp ? smooth((day - a.camp.from) / (a.camp.to - a.camp.from)) : 0;
    const attack = CHARGES.find((c) => c.of === a.id && day >= c.from && day < c.gone[1]);
    // Die Kolonne zieht nach vorn ins Lager oder in die Angriffslinie, danach sammelt sie sich wieder
    const spread = attack ? Math.min(smooth((day - attack.from) / (0.45 * (attack.to - attack.from))), a.to > attack.gone[1] ? 1 - smooth((day - attack.gone[0]) / (attack.gone[1] - attack.gone[0])) : 1) : a.id === "rohirrim_to_pelennor" && day > a.to + 1 ? 1 : camp;
    const calm = (1 - spread * 0.6) * (1 - 0.72 * smooth((zoom - 6.3) / 1.6)); // aus der Nähe nur noch zertretenes Land, kein Pfeil
    const head = a.lead && !(solid && zoom > COMPANY_ZOOM[0]) ? ((ringRadius(a.heads) + 4) * tokenSize(zoom)) / px : 0, battle = camp > 0.5 && a.camp.battle ? a.camp.battle : a.battle;
    // Länge und Breite liegen auf der Karte fest: Wer näher heranzoomt, sieht mehr Krieger. Weit draußen bleibt ein kleiner Trupp
    const rank = riders ? RANK.horse : RANK.foot, most = a.camp ? Infinity : total * 0.6, full = Math.min(a.ranks * rank, most);
    const long = Math.max(full, Math.min(head + 2.5 * step, most)), grid = lattice(step * 0.78), lane = Math.max(((riders ? 15 : 13) * size * room) / px, TIGHT.side);
    // Der Strich zeigt den Weg bis zum Heer. Unter Körpern hört er dahinter auf, sonst läge er über ihnen
    const tail = solid ? s - Math.min(s, long) * (1 - spread) - 0.5 * step : s;
    if (tail * px > 14) trails.push({ color: COLOR[a.kind], alpha: alpha * calm, line: 1 - smooth((zoom - 6.3) / 1.2), ring: trail(a, tail, (riders ? 26 : 24) * size, px).map(([x, y]) => [sx(x, y), sy(x, y)]) });
    const files = Math.max(a.files | 1, (a.files * LANE) / lane), wing = Math.ceil((files - 1) / 2);
    const row = (depth, k, seen, flag) => {
      const at = depth - spread * ADVANCE;
      seen *= 1 - smooth((spread - 0.7) / 0.3);
      if (at < 0 || s - at < 0 || seen <= 0.02) return null;
      const q = along(a, s - at, 2.5), way = along(a, s - at, 9), near = flag ? 0 : step * 0.5;
      for (let j = flag ? 0 : -wing; j <= (flag ? 0 : wing); j++) {
        const seat = flag ? 1 : smooth(((files + 1) / 2 - Math.abs(j) - 0.3) / 0.4); // äußere Reihen kommen beim Heranzoomen dazu
        if (seat <= 0.02) continue;
        const n = j + 20, seed = k * 7 + n * 3 + a.id.length, who = k * 31 + n * 17 + a.id.length, off = (noise(who + 4) - 0.5) * near; // etwas vor oder hinter der Reihe
        const side = flag ? 0 : j * lane + ((noise(who + 9) - 0.5) * 6 * size) / px;
        const kind = flag ? `${a.kind}_banner` : a.kind === "gondor" && k % 5 === 2 ? "knight" : (a.kind === "morgul" || a.kind === "mordor") && k % 6 === 4 && j === 1 ? "troll" : a.kind;
        // Quer zum Weg, in der Senkrechten gestaucht, weil die Karte schräg von oben gezeichnet ist
        put(q.x - q.uy * side + q.ux * off, q.y + q.ux * side * 0.8 + q.uy * off, someone(kind, who), { grow: growth(who), flag, pace: (stride + (seed % 2)) % 2, facing: turn(dir, way.ux, way.uy)[0] < 0 ? -1 : 1, alpha: alpha * seen * seat, battle, uy: turn(dir, q.ux, q.uy)[1], to: [way.ux, way.uy], gait, seed: who });
      }
      return units[units.length - 1];
    };
    for (let k = 0; k * GRID <= long; k += grid.every) row(k * GRID + (noise(k) - 0.5) * 0.3, k, shown(grid, k) * Math.min(1, (long - k * GRID) / grid.gap), false);
    // Banner stehen fest im Heer. Wird es eng, blendet jedes zweite aus, das mittlere bleibt. Hinter den Zeichen der Anführer keines
    const gap = COMPANY * rank, poles = lattice((56 * size) / px, gap), first = a.lead ? full * 0.55 : 2;
    let banner = null;
    for (let n = -Math.floor((first - 2) / gap); first + n * gap < full; n++) {
      if (n % poles.every) continue;
      const d = first + n * gap, seen = shown(poles, n) * (head ? smooth((d - head * 0.85) / (head * 0.15)) : 1);
      const bearer = row(d, n + 40, seen, true);
      if (seen > 0.5) banner = banner || bearer;
    }
    if (!banner) banner = row(Math.min(long, head + step), 3, 0.03, false); // nur für den Namen
    if (banner && spread < 0.6) names.push([a, banner, alpha * (1 - spread)]);

    // Lager: Bögen um die Stadt. Wer von einem Angriff erreicht wird, fällt
    if (camp > 0) {
      const { at, r: [r0, r1], turn, arc = 1.05, out, south = Infinity, press = 0, rout, exit, run, share } = a.camp, rings = lattice(Math.max((17 * size * room) / px, TIGHT.ring)), top = { y: Infinity };
      const restless = rout && day > rout[0] && day < rout[1] ? gaitOf((a.flee ??= {}), day) : 0;
      const waves = charges.concat(CHARGES.filter((c) => day >= c.gone[1]).map((c) => ({ c, done: true }))).filter(({ c }) => c.over === a.id);
      const place = (r, angle, seed, seen, flag, beast) => {
        // Haradrim und Mûmakil kommen erst dazu, wenn Rohan schon auf dem Feld ist
        const southron = a.id === "morgul_host" && !flag && (beast || noise(seed + 71) > 0.84);
        if (southron) seen *= smooth((day - 173.95) / 0.12);
        const lucky = rout && !beast && noise(seed + 21) < share, flee = lucky ? Math.max(0, Math.min(1, ((day - rout[0]) / (rout[1] - rout[0])) * 1.35 - noise(seed + 11) * 0.35)) : 0;
        const closed = 1 + press * (0.5 - smooth((day - a.camp.to) / (a.to + a.after - a.camp.to)));
        let x = at[0] + Math.cos(turn + angle) * r * closed, y = at[1] + Math.sin(turn + angle) * r * closed * 0.85, dx = 0, dy = 0;
        if (y > south || !onFields(a.camp.battle || a.battle, x, y) || tooSteep(x, y) || inYard(x, y)) return;
        if (flee) [x, y, dx, dy] = retreat(a, x, y, flee, seed, 9 * size / px);
        const come = Math.min(1, Math.max(0, camp * 1.25 - noise(seed + 3)) * 4);
        let hit = 0;
        for (const w of waves) {
          if (lucky) break;
          if (w.done) { hit = 1; break; }
          const past = (w.x - x) * w.ux + (w.y - y) * w.uy - Math.abs((x - w.x) * w.uy - (y - w.y) * w.ux) * 0.18;
          hit = Math.max(hit, smooth((past + 2) / 9));
        }
        const see = alpha * seen * come * (1 - smooth((hit - 0.35) / 0.65)) * (1 - smooth((flee - 0.82) / 0.18));
        if (see <= 0.02) return;
        const kind = flag ? `${a.kind}_banner` : beast || southron ? beast || "harad" : (a.kind === "morgul" || a.kind === "mordor") && noise(seed + 5) > 0.97 ? "troll" : a.kind;
        put(x, y, someone(kind, seed), { grow: growth(seed) * (beast ? 1.7 : 1), flag, facing: flee ? (dx < 0 ? -1 : 1) : (Math.cos(turn + angle) > 0) === Boolean(out) ? 1 : -1, alpha: see, lie: Math.min(1, hit * 2.2) * (noise(seed) > 0.5 ? 1 : -1), pace: flee ? Math.floor(flee * 40 + seed) & 1 : hit > 0 ? 1 : 0, battle, to: flee ? [dx, dy] : [(at[0] - x) * (out ? -1 : 1), (at[1] - y) * (out ? -1 : 1)], gait: flee && flee < 1 ? restless : 0, seed });
        const u = units[units.length - 1];
        if (flag && u.y < top.y) Object.assign(top, u);
      };
      for (let i = 0; r0 + i * GRID <= r1; i += rings.every) {
        const r = r0 + i * GRID, slots = lattice(Math.max((12 * size * room) / px, TIGHT.side)), half = Math.floor((r * arc) / GRID / slots.every) * slots.every;
        for (let j = -half; j <= half; j += slots.every) place(r + (noise(i * 3 + j) - 0.5) * 1.4, (j * GRID + (noise(i * 5 + j * 2 + 1) - 0.5) * 0.8) / r, i * 31 + j * 17 + 900, shown(rings, i) * shown(slots, j), false);
      }
      if (a.id === "morgul_host") for (const [r, angle] of [[23, -0.3], [21, 0.3], [27, -0.02]]) place(r, angle, 1500 + r, 1, false, "mumak");
      const flags = [[0.55, -0.72], [0.8, 0.7], [0.9, -0.2], [0.35, 0.25]].map(([share, angle]) => [share, angle * (arc > 2 ? 2.6 : 1)]);
      for (const [share, angle] of flags.slice(0, r1 > 30 ? 4 : 2)) place(r0 + (r1 - r0) * share, angle, 40 + share * 100, 1, true);
      if (camp > 0.6 && top.alpha > 0.3 && !a.camp.quiet) names.push([a, top, top.alpha * (1 - smooth(Math.max(0, ...waves.map((w) => (w.done ? 1 : (w.run || 0) / 12)))))]);
    }
  }

  // Angriffslinien, in der Mitte vorn wie ein Keil
  for (const { c, ux, uy, x: fx, y: fy, run, alpha } of charges) {
    const riders = c.kind === "rohan", open = 0.25 + 0.75 * smooth((day - c.from) / (0.5 * (c.to - c.from))), stride = walk(c, run), in_ = Math.min(1, (day - c.from) / 0.06), gait = solid ? gaitOf(c, run) : 0;
    const cols = lattice(Math.max(((riders ? 19 : 12) * size * room) / px, TIGHT.side)), rows = lattice(Math.max(((riders ? (solid ? 34 : 20) : 17) * size * room) / px, TIGHT.ring)), half = Math.floor(c.width / 2 / GRID / cols.every) * cols.every;
    let first = null;
    const place = (side, back, seed, seen, flag) => {
      const depth = back + Math.abs(side) * 0.18;
      const x = fx - uy * side - ux * depth, y = fy + ux * side - uy * depth;
      if (seen <= 0.02 || !onFields(c.battle, x, y)) return;
      put(x, y, someone(flag ? `${c.kind}_banner` : c.kind, seed), { grow: growth(seed), flag, facing: ux < -0.3 ? -1 : 1, pace: (stride + (Math.floor(noise(seed) * 2))) % 2, alpha: seen * alpha * in_, battle: c.battle, uy, to: [ux, uy], gait, seed });
      if (flag && !first) first = units[units.length - 1];
    };
    for (let i = 0; i * GRID <= c.deep; i += rows.every) for (let j = -half; j <= half; j += cols.every) {
      const seed = i * 13 + j * 7 + 500;
      place((j * GRID + (noise(seed) - 0.5) * 0.9) * open, i * GRID + (noise(seed + 1) - 0.5) * 1.1, seed, shown(rows, i) * shown(cols, j), false);
    }
    for (const share of [-0.62, 0.62]) place((c.width / 2) * share * open, c.deep * 0.35, 77 + share * 10, 1, true);
    if (first && !names.some(([a]) => a.id === c.of && c.of)) names.push([{ ...c, name: c.name || armies.find((a) => a.id === c.of)?.name, tag: c }, first, alpha * in_]);
  }

  return { units, names, trails, solid, moving, time };
}

/** Fläche unter den Kriegern im Gelände: [x, y, Halbmesser quer, hoch] auf dem Bildschirm. Dort lichtet sich Mordors Schatten. */
export function armyGround(map) {
  const m = musterArmies(map), wide = map.getContainer().clientWidth, high = map.getContainer().clientHeight;
  if (!m?.solid) return [];
  if (m.ground) return m.ground;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const u of m.units) if (u.alpha > 0.3 && u.x > -60 && u.x < wide + 60 && u.y > -60 && u.y < high + 60) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); y0 = Math.min(y0, u.y); y1 = Math.max(y1, u.y); }
  return (m.ground = x1 < x0 ? [] : [[(x0 + x1) / 2, (y0 + y1) / 2 - 10, (x1 - x0) * 0.75 + 70, (y1 - y0) * 0.75 + 60]]);
}

/** Zeichnet Wege und Namen der Heere, weit draußen auch die Krieger, bei jedem Bild der Karte und über Mordors Schatten (overlay_fx.js). ctx in Bildpunkten, ratio = Pixeldichte. */
export function drawArmies(map, ctx, ratio, wide, high) {
  const muster = musterArmies(map), boxes = [];
  drawn = []; fresh = 0;
  appState.armyBoxes = boxes; // Ortsnamen weichen aus (overlay_fx.js)
  if (!muster) return;
  const { units, names, trails, solid } = muster, spots = (appState.sealSpots || []).map(({ lngLat, r }) => { const p = map.project(lngLat); return [p.x, p.y, r]; });
  ctx.save();
  // Zeichen der Reisenden liegen vor dem Heer
  ctx.beginPath();
  ctx.rect(0, 0, wide, high);
  if (!solid) for (const [x, y, r] of spots) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2, true); }
  ctx.clip();
  for (const { color, alpha, line, ring } of trails) {
    ctx.beginPath();
    ring.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = color; ctx.globalAlpha = alpha * 0.42; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.lineJoin = "round"; ctx.globalAlpha = alpha * 0.55 * line; ctx.stroke();
  }
  if (solid) for (const u of units) { if (u.alpha > 0.3) drawn.push([u.x, u.y, Math.max(12, 18 * u.tall), Math.max(14, 34 * u.tall), u.battle]); }
  else for (const u of [...units].sort((p, q) => p.y - q.y)) {
    if (u.x < -40 || u.x > wide + 40 || u.y < -10 || u.y > high + 70) continue;
    ctx.globalAlpha = Math.max(0, u.alpha) * (u.kind.startsWith("dead") ? 0.86 : 1);
    const clear = FOOT_Y + TOP - u.under / u.tall; // was ein Berg davor verdeckt, wird unten abgeschnitten
    if (clear < 6) continue;
    const image = stamp(`${u.kind}_${u.pace}`, u.facing, u.tall, ratio);
    if (u.lie) {
      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.rotate(u.lie * 1.35);
      ctx.drawImage(image, -(W / 2) * u.tall, -(TOP + FOOT_Y) * u.tall, W * u.tall, H * u.tall);
      ctx.restore();
    } else if (u.under > 0.5) ctx.drawImage(image, 0, 0, image.width, (image.height * clear) / H, u.x - (W / 2) * u.tall, u.y - (TOP + FOOT_Y) * u.tall, W * u.tall, clear * u.tall);
    else ctx.drawImage(image, u.x - (W / 2) * u.tall, u.y - (TOP + FOOT_Y) * u.tall, W * u.tall, H * u.tall);
    drawn.push([u.x, u.y, Math.max(12, 18 * u.tall), Math.max(14, 34 * u.tall), u.battle]);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Namen: über dem Banner, auf steilen Wegen daneben. Ein gewählter Platz bleibt, solange er frei ist
  ctx.font = '600 italic 13px "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  const taken = [];
  for (const [a, b, alpha] of names) {
    const text = a.name[appState.lang === "en" ? "en" : "de"], half = ctx.measureText(text).width / 2 + 5, tall = b.tall, off = half + 20 * tall;
    const places = [[0, -58 * tall - 11], [off, -34 * tall], [-off, -34 * tall], [off, 12], [-off, 12]];
    const free = ([dx, dy]) => !spots.some(([x, y, r]) => Math.abs(x - b.x - dx) < half + r && Math.abs(y - b.y - dy) < 10 + r)
      && !taken.some(([x0, y0, x1, y1]) => b.x + dx - half < x1 && b.x + dx + half > x0 && b.y + dy - 10 < y1 && b.y + dy + 10 > y0);
    const keep = a.tag || a;
    if (!free(places[keep.place ?? 0])) {
      const order = Math.abs(b.uy) > 0.6 ? [1, 2, 3, 4, 0] : [0, 2, 1, 4, 3];
      keep.place = order.find((i) => free(places[i])) ?? keep.place ?? 0;
    }
    const [dx, dy] = places[keep.place ?? 0], x = b.x + dx, y = b.y + dy;
    taken.push([x - half, y - 10, x + half, y + 10]);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = appState.style === "nacht" ? "rgba(14, 18, 28, 0.9)" : "rgba(243, 233, 206, 0.92)"; ctx.lineWidth = 3.4; ctx.strokeText(text, x, y);
    ctx.fillStyle = appState.style === "nacht" ? "#efe2bd" : "#33231a"; ctx.fillText(text, x, y);
    const at = map.unproject([b.x, b.y]), lngLat = [at.lng, at.lat];
    boxes.push({ lngLat, box: [dx - half, dy - 10, dx + half, dy + 10] }, { lngLat, box: [-16 * tall, -58 * tall, 16 * tall, 0] });
  }
  ctx.globalAlpha = 1;
}
