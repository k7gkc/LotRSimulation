/** Blaue Berge: kleine Dinge am Hang. Kiefern im Seewind auf der Westseite, Heide und Schutt im Osten, Eis im Norden. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, offset, oval, shape } from "../../hires_kit.js";
import { HALB, HAUCH, bloecke, windkiefer } from "./motive_teile.js";

const NORD = [[2625, 800, 40, 130], [2632, 955, 42, 80]], SUED = [[2690, 1210, 40, 80], [2735, 1310, 45, 35]], WEST = [[2585, 850, 30, 170], [2605, 1030, 36, 26]], SUEDWEST = [[2645, 1275, 36, 50], [2700, 1130, 26, 26]];

function schuttzunge(p) { // Steinschlag, bergab breiter und gröber
  bloecke(p, -0.4, -2.6, 0.9, 1.6, 5, 0.4); bloecke(p, 0.2, 0, 2.8, 0.8, 8, 0.75);
}
function rippe(p) { // gebrochene Felsbank in der Farbe des Hangs, nur die Oberkante schaut heraus
  const s = p.rng() < 0.5 ? -1 : 1, n = 3 + Math.floor(p.rng() * 2), hell = T.ROCK_D, dunkel = T.SHADOW, licht = T.ROCK_M;
  p.group();
  for (let i = 0; i < n; i++) {
    const x = (i - n / 2 + 0.5) * 1.9 + (p.rng() - 0.5) * 0.6, y = (i - n / 2) * 0.45 * s + (p.rng() - 0.5) * 0.4, w = 1 + p.rng() * 0.6, h = 0.6 + p.rng() * 0.7;
    const r = [[x - w, y + 0.7], [x - w * 0.9, y - h * 0.5], [x - w * 0.2, y - h], [x + w * 0.7, y - h * 0.85], [x + w, y - h * 0.2], [x + w * 1.1, y + 0.7]];
    p.add(i * 4, T.INK, offset(r, 0.05), fx({ foot: { y: y + 0.6, len: 1.4 }, a: 0.4 })); p.add(i * 4 + 1, hell, r, fx({ foot: { y: y + 0.7, len: 1.2 }, a: 0.75 }));
    p.add(i * 4 + 2, licht, [r[1], r[2], r[3], [x + w * 0.4, y - h * 0.5], [x - w * 0.5, y - h * 0.2]], HALB); p.add(i * 4 + 3, dunkel, [r[3], r[4], r[5], [x + w * 0.3, y + 0.6], [x + w * 0.4, y - h * 0.4]], fx({ foot: { y: y + 0.7, len: 1.2 }, a: 0.7 }));
  }
}
function heide(p) { // flache Polster, verblüht an den Rändern
  p.flat(() => { p.group(); p.add(0, T.MOSS, chaikin(blob(0, 0.1, 3, 0.8, 12, p.rng, 0.3), 1), HAUCH); }); p.group();
  for (let i = 0; i < 6; i++) {
    const x = -2.5 + p.rng() * 5, y = -0.3 + p.rng() * 0.9, w = 0.5 + p.rng() * 0.6;
    p.add(1, i % 3 ? T.HILL_D : T.LEAF_D, blob(x, y, w, w * 0.42, 9, p.rng, 0.3), HALB);
    for (let k = 0; k < 5; k++) p.add(2, k % 2 ? T.ROOF_RD : T.EARTH, oval(x + (p.rng() - 0.5) * w * 1.7, y - p.rng() * w * 0.4, 0.13, 0.09, 6), HALB);
  }
}
function wollgras(p) { // Moor im Kar
  p.flat(() => { p.group(); p.add(0, T.WATER, chaikin(blob(0, 0.2, 2, 0.5, 10, p.rng, 0.2), 1), fx({ feather: 0.35, a: 0.7 })); }); p.group();
  for (let i = 0; i < 9; i++) { const x = -2.2 + p.rng() * 4.4, y = 0.1 + p.rng() * 0.6, h = 1.1 + p.rng() * 0.9; line(p, 1, T.HILL_D, [[x, y], [x + 0.25, y - h]], 0.13, 0.05); if (i % 2) p.add(2, T.WHITE, oval(x + 0.32, y - h - 0.05, 0.22, 0.17, 7)); }
}
function geroell(p) { // Kiesbank am Bach: vom Wasser gerundet und nach Größe sortiert, ein Büschel Gras dahinter
  p.group(); p.add(0, T.STONE_L, chaikin(blob(0, 0, 2.8, 0.7, 12, p.rng, 0.25), 1), HAUCH);
  for (let i = 0; i < 13; i++) { const x = -2.6 + p.rng() * 5.2, y = (p.rng() - 0.5) * 1, r = 0.16 + (x + 2.6) * 0.045 + p.rng() * 0.1; p.add(1, T.SHADOW, oval(x + r * 0.4, y + r * 0.3, r, r * 0.4, 7)); p.add(2, i % 3 ? T.STONE : T.WHITE_D, oval(x, y, r, r * 0.62, 7)); }
  for (let i = 0; i < 5; i++) { const x = -2.4 + p.rng() * 1.6; line(p, 3, T.HILL_D, [[x, -0.4], [x + 0.2, -1.4 - p.rng() * 0.5]], 0.12, 0.04); }
}
function platten(p) { // zersprungene Schieferplatten, wild durcheinander
  p.group();
  const n = 3 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) {
    const x = -1.7 + i * 0.8 + (p.rng() - 0.5) * 0.6, y = (p.rng() - 0.5) * 0.8, w = 0.55 + p.rng() * 0.5, d = (p.rng() - 0.5) * 0.7, h = 0.3 + p.rng() * 0.5;
    const o = [[x - w, y - h * 0.5 + d * 0.5], [x - w * 0.2, y - h - 0.1 + d * 0.2], [x + w, y - h * 0.7 - d * 0.5], [x + w * 0.35, y - h * 0.1 - d * 0.2]];
    p.add(i * 3, T.SHADOW, oval(x + 0.2, y + 0.15, w * 1.1, 0.22, 8)); shape(p, i * 3, T.ROCK_D, [o[0], o[3], o[2], [o[2][0], o[2][1] + 0.3], [o[3][0], o[3][1] + 0.35], [o[0][0], o[0][1] + 0.3]], 0.05); p.add(i * 3 + 2, i % 2 ? T.STONE : T.SNOW_S, o);
  }
}
function enzian(p) {
  p.group();
  for (let i = 0; i < 6; i++) { const x = -1.1 + p.rng() * 2.2, y = p.rng() * 0.5; line(p, 0, T.LEAF_D, [[x - 0.3, y - 0.1], [x, y], [x + 0.3, y - 0.12]], 0.14, 0.08); line(p, 1, T.LEAF_D, [[x, y], [x, y - 0.4]], 0.09, 0.07); p.add(2, i % 3 ? T.ROOF_BD : T.ROOF_B, [[x - 0.08, y - 0.35], [x - 0.24, y - 0.8], [x, y - 0.68], [x + 0.24, y - 0.82], [x + 0.08, y - 0.35]]); }
}

const S = (kurz, stage, every, scale, half, up, shapes, draw, mehr = {}) => ({ id: `gebirge-blaue_berge-${kurz}`, stage, every, scale, half, up, shapes, draw, apart: true, wood: true, ...mehr });

export const SCATTER = [
  S("windkiefer", 3, 14, 0.6, 5, 7, [...WEST, ...SUEDWEST], (p) => windkiefer(p, -1, 0.1, 5 + p.rng() * 1.6)),
  S("schuttzunge", 3, 16, 0.65, 3.4, 5, [...NORD, ...SUED, [2735, 612, 90, 34]], schuttzunge),
  S("rippe", 4, 17, 0.6, 5.2, 3.2, [...NORD, ...SUED, ...SUEDWEST], rippe),
  S("geroell", 5, 6, 0.5, 3, 2, [[2657, 961, 8, 4], [2664, 936, 8, 6], [2676, 861, 8, 7], [2602, 985, 8, 5], [2590, 926, 8, 5], [2589, 808, 8, 8], [2640, 1246, 4, 9], [2706, 1318, 6, 9], [2692, 1176, 9, 4], [2736, 1180, 9, 4], [2732, 652, 5, 12]], geroell, { flat: true }),
  S("heide", 4, 11, 0.6, 3.6, 1.4, [[2672, 850, 26, 150], [2672, 1000, 22, 26]], heide),
  S("wollgras", 5, 6, 0.5, 2.6, 2.4, [[2576, 722, 20, 12], [2600, 768, 14, 12], [2636, 1215, 16, 12]], wollgras),
  S("platten", 5, 7, 0.5, 2.4, 2, [[2630, 860, 24, 60], [2634, 985, 22, 36], [2612, 1050, 24, 14], [2690, 1215, 22, 40]], platten),
  S("enzian", 6, 5, 0.5, 1.6, 1.1, [[2632, 884, 14, 12], [2648, 868, 12, 10], [2612, 958, 14, 10], [2672, 1244, 14, 10], [2628, 794, 14, 8]], enzian),
];
