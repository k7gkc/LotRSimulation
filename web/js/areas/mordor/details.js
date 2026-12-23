/** Entdeckungen und Streu-Elemente, Bereich Mordor, Rhûn und Harad. Felder und Regeln: ../README.md. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, domeRing, flag, line, oval, rect, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { camel, dust, orc, ox, placed, prints, ruts, southron, thrall, tube } from "./wesen.js";

function mumak(p) {
  soil(p, 0, 0.4, 8, 1.4, T.SHADOW);
  p.group();
  for (const x of [-4.4, 2.6]) shape(p, 0, T.ROCK_D, [[x, -4], [x + 0.1, 0], [x + 2, 0], [x + 2.1, -4]], 0.26); // hintere Beine
  p.group();
  shape(p, 0, T.STONE, chaikin([[-6.6, -4.4], [-6, -8.2], [-2.6, -9.8], [2, -9.6], [5, -8.4], [5.6, -4.6], [3, -3], [-4, -3]], 2), 0.32);
  p.add(2, T.ROCK_D, chaikin([[-6.4, -4.6], [-2, -4.2], [3, -4.2], [5.4, -4.8], [3, -3], [-4, -3]], 1));
  for (const x of [-6, 1.4]) { shape(p, 2, T.STONE, [[x, -4.4], [x + 0.1, 0.4], [x + 2.4, 0.4], [x + 2.5, -4.4]], 0.28); for (let i = 0; i < 3; i++) p.add(4, T.WHITE_D, oval(x + 0.5 + i * 0.7, 0.2, 0.24, 0.2, 6)); }
  p.group();
  shape(p, 0, T.STONE, chaikin([[4.2, -9.4], [7.4, -10], [9.2, -8.2], [8.8, -5.8], [6.6, -5], [4.6, -6]], 2), 0.32);
  line(p, 2, T.INK, [[8.6, -6.6], [10, -4], [9.8, -1.6], [11, -0.8]], 1.7, 0.7); line(p, 3, T.STONE, [[8.6, -6.6], [10, -4], [9.8, -1.6], [11, -0.8]], 1.3, 0.45); // Rüssel
  for (const d of [0, 0.9]) { line(p, 4, T.INK, [[8, -5.6 + d], [10.4, -4 + d], [13, -4.8 + d]], 0.75, 0.2); line(p, 5, T.WHITE, [[8, -5.6 + d], [10.4, -4 + d], [12.8, -4.75 + d]], 0.5, 0.1); }
  shape(p, 4, T.ROCK_D, chaikin([[4.4, -9], [6.4, -9.2], [6.8, -6.4], [5.2, -5], [4, -6.8]], 2), 0.26); // Ohr
  p.add(6, T.INK, oval(7.8, -8, 0.24, 0.24, 7));
  p.group(); // Kriegsturm der Haradrim
  shape(p, 0, T.ROOF_R, [[-4.6, -9], [2.6, -9.2], [3, -6.4], [-5, -6.2]], 0.24);
  for (let i = 0; i < 6; i++) p.add(2, T.GOLD, [[-4.6 + i * 1.3, -6.7], [-4 + i * 1.3, -7.5], [-3.4 + i * 1.3, -6.7]]);
  shape(p, 2, T.BARK_L, rect(-3.8, -13, 1.8, -9.2), 0.28);
  for (let i = 0; i < 3; i++) line(p, 4, T.BARK_D, [[-3.8, -10.1 - i], [1.8, -10.1 - i]], 0.16);
  flag(p, 5, -1, -13, 4, T.ROOF_R);
}

function bones(p, v) {
  for (let i = 0; i < 4 + (v % 3); i++) line(p, 0, T.WHITE_D, [[-2 + i * 0.8, 0.3], [-2.2 + i * 0.8, -1], [-1.5 + i * 0.8, -1.7]], 0.3, 0.12); // Rippen
  line(p, 1, T.WHITE, [[-2.6, 0.3], [1.8, 0.2]], 0.34, 0.2);
  shape(p, 2, T.WHITE, chaikin([[1.6, 0.4], [1.8, -0.9], [2.8, -1.2], [3.8, -0.2], [3.4, 0.4]], 1), 0.16);
  p.add(4, T.INK, oval(2.6, -0.45, 0.2, 0.2, 6));
}

// ---------------------------------------------------------------------------------------------- Mordor
/** Scheibenrad aus drei Bohlen, wie es Knechte ohne Schmied bauen. */
function wheel(p, l, x, y, r) {
  shape(p, l, T.BARK, oval(x, y, r, r, 14), 0.16);
  p.add(l + 2, T.BARK_D, oval(x + r * 0.12, y + r * 0.1, r * 0.8, r * 0.82, 12)); p.add(l + 3, T.BARK, oval(x, y, r * 0.72, r * 0.74, 12));
  for (const d of [-0.3, 0.3]) line(p, l + 4, T.INK, [[x + d * r, y - r * 0.8], [x + d * r, y + r * 0.8]], 0.07);
  p.add(l + 5, T.INK, oval(x, y, r * 0.2, r * 0.2, 7));
}

/** Karren, fährt nach links. load: "sacks" | "straw" | "cage", men: Knechte ziehen statt der Ochsen */
function cart(p, x, y, load, men) {
  if (men) {
    p.group(); line(p, 0, T.BARK_D, [[x - 9, y - 1.9], [x - 2.6, y - 1.8]], 0.2);
    [[-8.8, -0.5, T.STONE], [-6.4, -0.6, T.SAND_D], [-7.8, 0.5, T.THATCH_D], [-5, 0.4, T.EARTH]].forEach(([dx, dy, tone], i) => thrall(p, x + dx, y + dy, 0.225 + (i % 2) * 0.012, -1, { tone }));
    p.group(); for (const d of [-7.9, -5.2]) line(p, 0, T.BARK, [[x + d, y - 0.9], [x + d + 1.6, y - 1.8], [x - 3, y - 1.9]], 0.09); // Stricke
  } else {
  ox(p, x - 6.6, y - 0.75, 0.25, -1, { coat: T.BARK_L, dark: T.BARK, horns: "draft", pose: "pull" });
  line(p, 0, T.BARK_D, [[x - 8.6, y - 2.6], [x - 2.6, y - 1.5]], 0.24); // Deichsel
  ox(p, x - 7.2, y + 0.1, 0.27, -1, { coat: load === "sacks" ? T.BARK : T.ROCK_D, horns: "draft", pose: "pull" });
  }
  p.group();
  wheel(p, 0, x - 1.7, y - 1.35, 1.1); wheel(p, 0, x + 2.5, y - 1.35, 1.1);
  p.group();
  if (load === "sacks") { // Säcke unter einer geflickten Plane, hinten offen
    for (const [dx, dy, r] of [[2.7, -3, 1.05], [1.5, -4, 1], [3, -4.3, 0.8]]) {
      shape(p, 0, T.SAND_D, blob(x + dx, y + dy, r, r * 0.78, 9, p.rng, 0.1), 0.13);
      p.add(2, T.EARTH, [[x + dx - r * 0.5, y + dy + r * 0.5], [x + dx + r * 0.8, y + dy - r * 0.2], [x + dx + r * 0.7, y + dy + r * 0.55]]);
    }
    shape(p, 3, T.STONE, chaikin([[x - 3.6, y - 1.9], [x - 3.3, y - 3.9], [x - 2, y - 5], [x - 0.4, y - 4.7], [x + 1, y - 5.2], [x + 1.7, y - 4.2], [x + 1.4, y - 2.9], [x + 2.1, y - 1.9]], 1), 0.15);
    p.add(5, T.ROCK_D, chaikin([[x - 0.2, y - 2], [x + 0.2, y - 3.6], [x + 0.9, y - 5], [x + 1.6, y - 4.2], [x + 1.3, y - 2.9], [x + 2, y - 2]], 1));
    p.add(5, T.THATCH_D, [[x - 2.4, y - 4], [x - 1.2, y - 4.2], [x - 1.1, y - 3.2], [x - 2.3, y - 3.1]]); // Flicken
    line(p, 6, T.INK, [[x - 3.4, y - 3], [x - 1, y - 2.6], [x + 1.6, y - 3.2]], 0.09);
  }
  if (load === "straw") {
    shape(p, 0, T.THATCH_D, chaikin([[x - 4, y - 1.9], [x - 3.2, y - 3.6], [x - 3.7, y - 4.3], [x - 2, y - 5.1], [x - 1.4, y - 5.8], [x + 0.6, y - 5.4], [x + 1.8, y - 5.7], [x + 3.2, y - 4.6], [x + 4, y - 4], [x + 3.6, y - 3.2], [x + 4.3, y - 1.8]], 1), 0.16);
    p.add(2, T.BARK, chaikin([[x + 0.8, y - 2.1], [x + 1.4, y - 4], [x + 1, y - 5.2], [x + 1.8, y - 5.6], [x + 3.2, y - 4.6], [x + 3.9, y - 4], [x + 3.5, y - 3.2], [x + 4.1, y - 1.9]], 1));
    p.add(2, T.THATCH, chaikin([[x - 3, y - 3.4], [x - 3, y - 4.2], [x - 1.4, y - 5.4], [x - 0.6, y - 4.8], [x - 1.6, y - 3.6]], 1));
    for (let i = 0; i < 9; i++) { const a = x - 3 + p.rng() * 6, b = y - 2.6 - p.rng() * 2; line(p, 3, T.HATCH, [[a, b], [a + 0.3, b - 0.8]], 0.1, 0.04); }
    line(p, 4, T.BARK_D, [[x - 0.7, y - 2.2], [x - 0.5, y - 5.5]], 0.16);
  }
  if (load === "cage") { // Verschleppte aus den tributpflichtigen Ländern
    p.add(0, T.SHADOW, rect(x - 2.9, y - 4.7, x + 3.1, y - 2));
    for (const [dx, h] of [[-1.7, 1.7], [-0.2, 2], [1.4, 1.6]]) { p.add(1, T.BARK_D, chaikin([[x + dx - 0.6, y - 2.1], [x + dx - 0.5, y - 1.7 - h * 0.7], [x + dx, y - 2 - h], [x + dx + 0.45, y - 1.8 - h * 0.7], [x + dx + 0.6, y - 2.1]], 1)); p.add(1, T.SAND_D, oval(x + dx - 0.08, y - 2.1 - h, 0.27, 0.33, 7)); }
    for (let i = 0; i <= 6; i++) line(p, 2, T.BARK_L, [[x - 2.9 + i, y - 2], [x - 2.9 + i + (p.rng() - 0.5) * 0.2, y - 4.9]], 0.17);
    shape(p, 3, T.BARK, [[x - 3.3, y - 4.7], [x + 3.5, y - 5], [x + 3.5, y - 4.6], [x - 3.3, y - 4.3]], 0.12);
  }
  p.group();
  shape(p, 0, T.STONE, [[x - 3.4, y - 2.5], [x + 3.7, y - 2.6], [x + 3.5, y - 1.5], [x - 3.2, y - 1.4]], 0.16); // Kasten aus grauem Holz
  p.add(2, T.ROCK_D, [[x - 3.3, y - 1.9], [x + 3.6, y - 2], [x + 3.5, y - 1.5], [x - 3.2, y - 1.4]]);
  for (const d of [-1.4, 0.8]) line(p, 3, T.INK, [[x + d, y - 2.5], [x + d, y - 1.5]], 0.07);
}

function grainTrain(p) {
  const road = (x) => -0.4 + x * 0.1 + Math.sin(x * 0.13 + 0.6) * 1.1; // steigt nach Nordwesten zur Lücke im Gebirge
  const xs = [-27, -20, -13, -6, 1, 8, 15, 22, 28];
  soil(p, 1, 0.4, 26, 2.4, T.EARTH);
  ruts(p, xs.map((x) => [x, road(x) + 0.3]), 1.2, 0.36); ruts(p, xs.map((x) => [x, road(x) + 0.9 + Math.sin(x * 0.3) * 0.5]), 1, 0.24);
  dust(p, -4, road(-4) - 1.6, 5, 1.7, T.SAND_D); dust(p, 12.6, road(12) - 1.8, 5, 1.9, T.SAND_D); dust(p, 25, road(25) - 1.4, 3.6, 1.6, T.SAND_D);
  orc(p, -21.4, road(-21) - 0.3, 0.26, -1, { spear: true });
  cart(p, -9.6, road(-9.6), "sacks");
  cart(p, 5, road(5), "cage");
  cart(p, 21, road(21), "straw", true);
  thrall(p, -19.2, road(-19) + 2.2, 0.23, -1, { sack: true });
  thrall(p, -16.7, road(-16) + 3.1, 0.24, -1, { sack: true, tone: T.STONE });
  thrall(p, -13.2, road(-13) + 2.5, 0.225, -1, { sack: true, tone: T.EARTH });
  orc(p, 9.4, road(9) + 2.6, 0.26, 1, { whip: true }); // treibt die Ziehenden an
  orc(p, -1.6, road(-1) + 2.9, 0.25, -1, { spear: true });
  thrall(p, 1.4, road(1) + 3.2, 0.23, -1, { tone: T.THATCH_D });
}

/** Schlackenpfeiler, auf dem ein geflügeltes Reittier der Nazgûl hockt. */
function fellBeast(p) {
  soil(p, 0, 1, 9, 1.8, T.ASH);
  prints(p, [[13, 2.6], [8, 1.8], [3.6, 1.6]], 0.9, 0.5, T.INK); // hierher geschleifte Beute
  p.group();
  const rock = [[-5.6, 1.2], [-4.6, -1.6], [-3.5, -2.4], [-3.2, -5.8], [-2.2, -6.4], [-1.8, -8.2], [1.6, -8.6], [2.4, -6.6], [3.4, -5.6], [3.6, -2.8], [5.2, -1.4], [6.2, 1.2], [2, 1.9], [-2, 1.8]];
  shape(p, 0, T.TOWER_M, rock, 0.36);
  p.add(2, T.MORD_D, [[0.4, 1.8], [1, -3], [0.2, -5.4], [0.8, -8.4], [1.6, -8.6], [2.4, -6.6], [3.4, -5.6], [3.6, -2.8], [5.2, -1.4], [6.2, 1.2], [2, 1.9]]);
  p.add(3, T.ASH, [[-3.3, -2.6], [-3, -5.6], [-2.1, -6.1], [-2.3, -3]]); p.add(3, T.ASH, [[-1.6, -7.8], [-0.2, -8.2], [-0.8, -5.2], [-1.4, -5.6]]);
  for (const c of [[[-2.4, -2.6], [-1.6, 0.8]], [[-0.4, -5], [-0.2, -1.4]], [[2.4, -4.8], [2.8, -0.4]]]) line(p, 4, T.INK, c, 0.24, 0.06);
  for (const [x, y, h] of [[-0.7, -7.6, 3.4], [0.35, -7.9, 4.6]]) line(p, 5, T.STONE, [[x, y], [x - 0.1, y + h]], 0.34, 0.05); // Kot
  const at = placed(0, -8.2, 1), hide = T.TOWER_M, skin = T.ROCK_D;
  // Hintere Schwinge, hoch aufgestellt
  p.group();
  const far = { root: [-1.6, -7.6], elbow: [-3.6, -11.4], wrist: [-1.8, -16.2], tips: [[-6.6, -18.4], [-10.2, -14.6], [-10.4, -10.8], [-7, -9.6]] };
  const near = { root: [-0.8, -7.4], elbow: [2.8, -11.2], wrist: [5.2, -15.4], tips: [[10.6, -13.4], [12.2, -8], [9.4, -3.2], [5.2, -1.6]] };
  const wing = (w, tone, dark, end) => {
    const sag = (a, b) => [0.2, 0.4, 0.6, 0.8].map((t) => { const pull = 0.28 * 4 * t * (1 - t); return [lerp(lerp(a[0], b[0], t), w.wrist[0], pull), lerp(lerp(a[1], b[1], t), w.wrist[1], pull)]; }); // die Haut hängt zwischen den Fingern durch
    const rim = [...w.tips, end];
    shape(p, 0, tone, at([w.root, w.elbow, w.wrist, ...rim.flatMap((b, i) => (i ? [...sag(rim[i - 1], b), b] : [b]))]), 0.3);
    for (const i of [0, 2]) p.add(2, dark, at([w.wrist, w.tips[i], ...sag(w.tips[i], w.tips[i + 1]).slice(0, 2)]));
    for (const t of w.tips) p.add(3, T.TOWER_D, at(tube([[...w.wrist, 0.5], [lerp(w.wrist[0], t[0], 0.5) + 0.3, lerp(w.wrist[1], t[1], 0.5) - 0.4, 0.34], [...t, 0.08]])));
    shape(p, 3, hide, at(tube([[...w.root, 1.7], [...w.elbow, 1], [...w.wrist, 0.6]])), 0.24);
    p.add(5, T.STONE_L, at(tube([[...w.wrist, 0.4], [w.wrist[0] - 0.7, w.wrist[1] - 1.1, 0.25], [w.wrist[0] - 0.3, w.wrist[1] - 1.9, 0.06]]))); // Daumenkralle
  };
  wing(far, T.MORD_M, T.MORD_D, [-2, -5]);
  // Schwanz, Rumpf, Hals
  p.group();
  shape(p, 0, hide, at(tube([[1.4, -2.6, 1.8], [3.6, -0.6, 1], [4.8, 2.2, 0.6], [4.2, 5, 0.35], [5, 7, 0.08]], 2)), 0.26);
  for (const d of [0.5, -1.3]) { shape(p, 0, hide, at(tube([[0.6 + d, -3.6, 2], [1 + d, -1.6, 1], [0 + d, -0.2, 0.7]])), 0.24); for (const c of [-0.55, 0.15]) shape(p, 2, hide, at(tube([[d + c * 0.6, -0.5, 0.5], [d + c, 0.1, 0.4], [d + c - 0.1, 0.9, 0.08]])), 0.12); }
  shape(p, 0, hide, at(tube([[1.9, -2.4, 1.6], [0.8, -4.2, 3.4], [-1, -6.6, 3.5], [-2.7, -8.2, 2.4], [-4.6, -9.6, 1.5], [-6.4, -9.2, 1.15], [-7.6, -7.8, 1.05], [-8.6, -6.8, 1.1]], 2)), 0.28);
  p.add(2, T.ROCK_M, at(tube([[-0.6, -4.2, 0.6], [-2.4, -6.6, 1], [-4.2, -8.8, 0.5], [-6.2, -8.7, 0.2]], 2))); // fahles Licht auf der nackten Haut
  shape(p, 3, hide, at([[-7.6, -7.9], [-6.8, -9.3], [-8.6, -8.3], [-9.6, -7.6], [-12.4, -5], [-10.4, -5.7], [-11.4, -4.2], [-9, -5.3], [-7.8, -6]]), 0.24); // Schnabelkopf mit Horn
  p.add(5, T.ROCK_M, at([[-9, -7.6], [-11.6, -5.5], [-9.4, -6.6]]));
  wing(near, skin, T.TOWER_M, [1.6, -3.4]);
  rubble(p, -4.4, 1.6, 2.4, 4, MAT.dark);
  p.group(); for (const [x, r] of [[5.4, 1], [6.3, 0.8], [7, 0.6]]) line(p, 0, T.WHITE_D, chaikin([[x, 1.7], [x - 0.5, 1.7 - r * 1.3], [x + 0.4, 1.6 - r * 1.8]], 1, false), 0.26, 0.08);
}

/** Bodenriss in der Ebene: Hier warfen Frodo und Sam alles Entbehrliche fort. */
function castOffGear(p) {
  soil(p, 0, 0, 6.4, 2.8, T.ROCK_D); soil(p, 0.4, -0.2, 4.6, 1.7, T.ROCK_M);
  prints(p, [[-6, -2.4], [-3.4, -1.6], [-1.4, -1.8]], 0.55, 0.26, T.INK); // zwei kommen, und gehen leichter weiter nach Süden
  prints(p, [[1.6, -1.5], [3.6, -0.7], [6.4, 0.9]], 0.62, 0.22, T.INK); prints(p, [[1.8, -2], [4, -1.3], [6.6, 0.3]], 0.62, 0.22, T.INK);
  p.group();
  const crack = [[-5.4, 1], [-3.6, 0.2], [-2, 0.5], [-0.6, -0.2], [1, 0.4], [2.6, 0], [4.8, 0.9], [3, 1.3], [1.4, 1.2], [0, 1.8], [-1.8, 1.4], [-3.4, 1.5]];
  shape(p, 0, T.MORD_D, crack, 0.2);
  p.add(2, T.INK, [[-4, 1], [-2, 0.8], [-0.4, 0.3], [1.2, 0.8], [3.4, 0.7], [1.4, 1.1], [0, 1.5], [-1.8, 1.2]]);
  line(p, 3, T.LAVA, [[-1.6, 1.1], [-0.2, 0.9], [1.2, 1]], 0.12, 0.05); // ferne Glut
  line(p, 3, T.STONE, [[-5.2, 0.9], [-3.6, 0.12], [-2, 0.4], [-0.6, -0.28]], 0.14, 0.08); line(p, 3, T.STONE, [[1, 0.32], [2.6, -0.08], [4.6, 0.8]], 0.14, 0.05);
  // Kettenhemd, achtlos hingeworfen: Rumpf, ein Ärmel ausgestreckt, der andere untergeschlagen
  p.group();
  const mail = chaikin([[-5.2, -0.5], [-4.7, -0.9], [-3.7, -0.9], [-3.3, -1.7], [-2.2, -1.9], [-1.5, -1.4], [-1.7, -0.6], [-1.1, -0.1], [-2.2, 0.4], [-3.4, 0.1], [-3.8, -0.4], [-4.9, -0.1]], 1);
  shape(p, 0, T.ROCK_D, mail, 0.16);
  p.add(2, T.TOWER_M, chaikin([[-2.4, -1.4], [-1.6, -1.3], [-1.8, -0.6], [-1.2, -0.1], [-2.2, 0.3], [-2.6, -0.5]], 1));
  for (const c of [[[-3.4, -0.2], [-3, -0.9], [-3.1, -1.5]], [[-2.9, 0], [-2.5, -0.8], [-2.6, -1.6]], [[-4.6, -0.4], [-3.9, -0.6]]]) line(p, 3, T.STONE, c, 0.16, 0.04); // Falten
  // Orkhelm liegt auf der Seite, davor ein Rundschild mit abgeplatzter Bemalung
  p.group();
  shape(p, 0, T.ROCK_D, chaikin([[-0.9, -1.1], [-0.7, -2.1], [0.3, -2.7], [1.2, -2.1], [1.4, -1.2], [0.6, -0.8], [-0.3, -0.8]], 1), 0.16); p.add(2, T.STONE_L, [[-0.5, -1.9], [0.2, -2.5], [0.4, -2.2], [-0.3, -1.6]]); p.add(2, T.INK, chaikin([[0.2, -1], [0.9, -1.7], [1.3, -1.3], [0.7, -0.9]], 1));
  shape(p, 2, T.TOWER_M, oval(3.3, -0.8, 1.6, 0.95, 16), 0.18); p.add(4, T.ROOF_RD, oval(3.2, -0.86, 1.15, 0.66, 12)); p.add(5, T.TOWER_M, [[2.3, -0.6], [3.2, -0.9], [3, -0.2]]); p.add(5, T.STONE, oval(3.25, -0.9, 0.36, 0.24, 8)); line(p, 5, T.STONE_L, [[1.9, -1.1], [2.6, -1.6], [3.6, -1.62]], 0.12, 0.03);
  // Sams Kochgeschirr: Der Topf kippt über die Kante, die Pfanne liegt noch davor
  p.group();
  shape(p, 0, T.BARK_L, tube([[1.3, 0.55, 0.22], [2.9, 0.15, 0.26]], 0), 0.12); shape(p, 0, T.STONE, oval(0.7, 0.62, 0.85, 0.48, 14), 0.15); p.add(2, T.TOWER_M, oval(0.72, 0.66, 0.62, 0.31, 12));
  line(p, 3, T.INK, chaikin([[-1.9, 0.4], [-2.2, -0.3], [-1.3, -0.5], [-0.7, 0.3]], 2, false), 0.13); // Henkel
  shape(p, 3, T.STONE, chaikin([[-1.95, 0.35], [-0.6, 0.3], [-0.35, 1], [-0.75, 1.5], [-1.6, 1.4], [-2, 0.9]], 1), 0.16); p.add(5, T.ROCK_D, [[-1, 0.45], [-0.6, 0.4], [-0.45, 1], [-0.8, 1.4], [-1.1, 1.4]]); p.add(5, T.TOWER_M, oval(-1.28, 0.42, 0.6, 0.2, 10));
}

/** Dornen des Morgai: niedrig, verfilzt, mit langen Stacheln. Drei Wuchsformen, dazu graues Büschelgras. */
function thorns(p, v) {
  const form = v % 3, n = [6, 4, 7][form], bark = v % 2 ? T.ASH : T.BARK;
  p.add(0, T.SHADOW, oval(0.3, 0.2, 3, 0.6, 9));
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, r = 1.4 + p.rng() * 1.5, h = [1.9, 3, 1.1][form] * (0.8 + p.rng() * 0.5), x = (p.rng() - 0.5) * 2.4;
    const arc = form === 1 ? [[x, 0.2], [x + s * 0.3, -h * 0.6], [x - s * 0.4, -h], [x + s * r * 0.5, -h * 1.15]] : [[x, 0.2], [x + s * r * 0.3, -h], [x + s * r * 0.8, -h * 0.9], [x + s * r * 1.2, 0.1]];
    const c = chaikin(arc, 1, false);
    line(p, 0, T.INK, c, 0.6, 0.22); line(p, 1, bark, c, 0.36, 0.1);
    c.slice(1).forEach(([cx, cy], k) => { const d = k % 2 ? 1 : -1; p.add(1, T.ROCK_M, [[cx - 0.09, cy], [cx + 0.09, cy], [cx + d * 0.4, cy - 0.55]]); });
  }
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.55 + (v % 2 ? 1.2 : -1.2), h = 0.6 + p.rng() * 0.6; line(p, 2, i % 2 ? T.ROCK_D : T.THATCH_D, [[x, 0.4], [x + (i - 2) * 0.16, 0.4 - h]], 0.14, 0.03); }
}

// ---------------------------------------------------------------------------------------------- Harad und Umbar
function wellOfTheSouth(p) {
  soil(p, 0, 0.6, 10, 2.6, T.SAND);
  prints(p, [[13, -2.2], [8, -0.4], [4, 0.8]], 0.7, 0.3, T.SAND_D); prints(p, [[-13, 3.2], [-8, 2.4], [-2, 2.2]], 0.7, 0.3, T.SAND_D);
  // Sonnendach auf Stangen, gestreift in Schwarz und Rot
  p.group();
  for (const [x, y] of [[-9.6, -0.8], [-4.4, -1]]) line(p, 0, T.BARK, [[x, y], [x + 0.1, y - 3.5]], 0.2);
  p.add(0, T.SHADOW, [[-10, -0.6], [-4, -0.8], [-2.8, 0.7], [-9, 0.9]]);
  southron(p, -7.9, 0.2, 0.22, 1, { pose: "sit", robe: T.EARTH, scarf: T.WHITE_D }); southron(p, -5.8, 0, 0.21, -1, { pose: "sit", robe: T.ROOF_RD, scarf: T.TOWER_M });
  p.group();
  for (const [x, y] of [[-10, 1], [-3.3, 0.7]]) line(p, 0, T.BARK_L, [[x, y], [x + 0.1, y - 3.4]], 0.22);
  const top = [[-9.7, -4.4], [-7, -4], [-4.1, -4.6]], low = [[-10.4, -2.3], [-6.8, -1.75], [-2.7, -2.7]], mix = (a, t) => (t < 0.5 ? [lerp(a[0][0], a[1][0], t * 2), lerp(a[0][1], a[1][1], t * 2)] : [lerp(a[1][0], a[2][0], t * 2 - 1), lerp(a[1][1], a[2][1], t * 2 - 1)]);
  shape(p, 1, T.ROOF_R, [...top, ...low.slice().reverse()], 0.18);
  for (let i = 0; i < 4; i++) { const a = 0.1 + i * 0.24; p.add(3, T.TOWER_M, [mix(top, a), mix(top, a + 0.09), mix(low, a + 0.09), mix(low, a)]); }
  for (let i = 0; i < 9; i++) { const [x, y] = mix(low, i / 8.6); p.add(3, T.GOLD, [[x, y - 0.05], [x + 0.5, y - 0.02], [x + 0.25, y + 0.5]]); }
  // Alte Brunneneinfassung aus Quadern Gondors, geflickt mit Lehm
  p.group();
  shape(p, 0, T.STONE, [...domeRing(2, -0.4, 1.7, 0.6, 10), ...domeRing(2, 0.7, 1.7, -0.6, 10).reverse()], 0.2);
  p.add(2, T.STONE_L, [[0.3, -0.4], [1.6, 0.18], [1.6, 1.28], [0.3, 0.7]]); p.add(2, T.SAND, [[2.6, 0.17], [3.3, -0.05], [3.3, 1.02], [2.6, 1.26]]);
  p.add(3, T.INK, oval(2, -0.4, 1.35, 0.42, 14)); p.add(4, T.WATER, oval(1.9, -0.28, 0.9, 0.18, 10));
  for (const x of [1, 1.7, 2.6]) line(p, 4, T.HATCH, [[x, 0.05], [x, 1.2]], 0.08);
  // Schwengel mit Gegengewicht
  p.group();
  shape(p, 0, T.BARK, tube([[5.2, 1, 0.5], [5, -4.4, 0.36]], 0), 0.14); shape(p, 0, T.BARK_L, tube([[8.4, -2.7, 0.42], [5, -4.4, 0.36], [1.9, -6.2, 0.2]], 0), 0.12);
  shape(p, 2, T.ROCK_D, blob(8.3, -2.4, 0.75, 0.6, 7, p.rng, 0.12), 0.14); line(p, 2, T.BARK_D, [[1.9, -6.2], [2, -0.9]], 0.1); shape(p, 3, T.BARK, [[1.6, -1.6], [2.4, -1.6], [2.3, -0.8], [1.7, -0.8]], 0.1);
  southron(p, 0, 0.3, 0.24, 1, { pose: "reach", robe: T.SAND_D, scarf: T.ROOF_R });
  // Tränke und Tiere
  camel(p, 12, -0.5, 0.25, 1, { pose: "stand", pack: T.ROOF_RD });
  camel(p, 8.6, 1.9, 0.25, -1, { pose: "drink", coat: T.SAND });
  p.group(); shape(p, 0, T.BARK, [[3.9, 1.5], [6.8, 1.5], [6.5, 2.4], [4.2, 2.4]], 0.14); p.add(2, T.WATER_L, [[4.1, 1.5], [6.6, 1.5], [6.4, 1.8], [4.3, 1.8]]);
  camel(p, -1.8, 3.3, 0.24, -1, { pose: "kneel", pack: T.EARTH });
  southron(p, 1.6, 3.3, 0.24, -1, { robe: T.ROOF_R, scarf: T.TOWER_M, spear: true });
}

/** Säule der Númenorer über dem Hafen: Stumpf, gestürzte Trommeln, zerschlagene Kristallkugel. */
function fallenPillar(p) {
  p.group();
  const knoll = fx({ foot: { y: 4, len: 3.4 }, a: 0.8 }); // höchste Kuppe der Landzunge
  p.add(0, T.SAND_D, chaikin([[-13, 4], [-10.4, 1.6], [-7, -0.2], [-1, -1], [5, -0.6], [9.6, 0.8], [13.4, 4]], 2), knoll);
  p.add(1, T.SAND, chaikin([[-12, 4], [-9.8, 1.8], [-6.4, 0.2], [-1, -0.6], [1.4, 0.4], [-1, 4]], 2), knoll);
  for (const [x, y, l] of [[-9.6, 2.8, 1.6], [9.4, 1.8, 1.8], [11, 3, 1.3], [-4, 3.1, 1.4]]) line(p, 2, T.HATCH, [[x - l, y + 0.5], [x, y], [x + l, y + 0.7]], 0.14, 0.04);
  tufts(p, 0, 2, 11, 1.8, T.MOSS);
  prints(p, [[12, 3.4], [7, 2.8], [2, 2.6]], 0.8, 0.3);
  // Drei runde Stufen, geborsten
  p.group();
  for (let i = 0; i < 3; i++) {
    const r = 5.4 - i * 1.1, y = 0.9 - i * 0.75, ring = [...domeRing(-2.4, y - 0.6, r, r * 0.2, 14), ...domeRing(-2.4, y, r, -r * 0.2, 14).reverse()];
    shape(p, i * 3, T.WHITE, ring, 0.2);
    p.add(i * 3 + 2, T.WHITE_D, [...domeRing(-2.4, y - 0.6, r, -r * 0.2, 14), ...domeRing(-2.4, y, r, -r * 0.2, 14).reverse()]);
    for (const a of [0.24, 0.42, 0.63, 0.8]) { const x = -2.4 - Math.cos(a * Math.PI) * r, b = Math.sin(a * Math.PI) * r * 0.2; line(p, i * 3 + 2, T.HATCH, [[x, y - 0.6 + b], [x + 0.05, y + b]], 0.1); }
  }
  p.group(); p.add(0, T.STONE, [[1.2, 1.7], [2, -0.2], [2.9, 0], [3, 1.2]]); p.add(1, T.MOSS, blob(-6.2, 0.9, 0.9, 0.3, 8, p.rng, 0.25)); // Bruch in den Stufen
  // Stumpf mit Kanneluren
  p.group();
  const stump = [[-4.1, -1.1], [-4, -6.2], [-3.6, -7.9], [-3.2, -7.4], [-2.9, -8.2], [-2.4, -6.9], [-1.9, -6.6], [-1.5, -5.4], [-0.8, -4.9], [-0.7, -1.1], [-2.4, -0.75]];
  shape(p, 0, T.WHITE, stump, 0.24); p.add(2, T.WHITE_D, [[-1.9, -0.8], [-1.85, -6.5], [-1.5, -5.4], [-0.8, -4.9], [-0.7, -1.1]]);
  for (const x of [-3.6, -3.1, -2.5, -1.9, -1.3]) line(p, 3, T.HATCH, [[x, -1.1], [x, x < -2 ? -6.4 : -4.8]], 0.12, 0.08);
  line(p, 3, T.INK, [[-3.2, -7.3], [-2.9, -5.4], [-3.2, -4.4], [-2.6, -2.6]], 0.2, 0.05); // Riss vom Sturz
  for (const [x, h] of [[-3.8, 2.6], [-3.1, 1.7], [-2.5, 2.2], [-1.6, 1.3]]) p.add(3, T.SHADOW, [[x - 0.4, -0.9], [x - 0.1, -0.9 - h], [x + 0.35, -0.85]]); // Ruß alter Feuer
  // Gestürzte Trommeln, im Fall auseinandergerissen
  const drum = (x, y, len, r, a) => {
    const c = Math.cos(a), s = Math.sin(a), g = (pts) => pts.map(([u, w]) => [x + u * c - w * s, y + u * s + w * c]);
    p.group(); p.add(0, T.SHADOW, oval(x + 0.4, y + r, len * 0.62, r * 0.4, 10));
    shape(p, 1, T.WHITE, g([[-len / 2, -r], [len / 2, -r], ...oval(len / 2, 0, r * 0.45, r, 12).slice(9), ...oval(len / 2, 0, r * 0.45, r, 12).slice(0, 4), [-len / 2, r]]), 0.2);
    p.add(3, T.WHITE_D, g([[-len / 2, r * 0.2], [len / 2, r * 0.2], [len / 2, r], [-len / 2, r]]));
    for (const w of [-0.6, -0.15, 0.35, 0.7]) line(p, 4, T.HATCH, g([[-len / 2, w * r], [len / 2, w * r]]), 0.1);
    shape(p, 4, T.STONE_L, g(oval(-len / 2, 0, r * 0.45, r, 12)), 0.14); p.add(6, T.STONE, g(oval(-len / 2 + 0.06, 0.1, r * 0.2, r * 0.45, 8)));
  };
  drum(3.6, -0.3, 3.4, 1.35, 0.16); drum(7.7, 0.9, 2.6, 1.3, -0.12); 
  // Die Kugel: eine Schale steht noch, Splitter fangen das Licht
  p.group();
  const [gx, gy] = [4.6, 3];
  p.add(0, T.SHADOW, oval(gx + 0.4, gy + 0.5, 2, 0.45, 10));
  shape(p, 1, T.WATER_L, [[gx - 1.6, gy + 0.2], [gx - 1.7, gy - 0.9], [gx - 1, gy - 1.9], [gx - 0.5, gy - 1.5], [gx - 0.2, gy - 0.7], [gx + 0.5, gy - 0.9], [gx + 1.2, gy - 0.4], [gx + 1.3, gy + 0.3], [gx, gy + 0.7]], 0.16);
  p.add(3, T.WATER, [[gx - 0.2, gy - 0.7], [gx + 0.5, gy - 0.9], [gx + 1.2, gy - 0.4], [gx + 1.3, gy + 0.3], [gx, gy + 0.7]]); p.add(4, T.FOAM, [[gx - 1.5, gy - 0.8], [gx - 1, gy - 1.6], [gx - 0.9, gy - 0.9], [gx - 1.3, gy]]);
  for (const [x, y, r] of [[2.2, 3.2, 0.5], [7, 3.3, 0.6], [8.3, 2.9, 0.4], [3, 2.4, 0.35]]) { shape(p, 5, T.FOAM, [[x - r, y], [x - r * 0.2, y - r * 1.4], [x + r * 0.7, y - r * 0.3], [x + r * 0.4, y + r * 0.2]], 0.1); p.add(7, T.WATER_L, [[x, y - r * 0.8], [x + r * 0.7, y - r * 0.3], [x + r * 0.4, y + r * 0.2]]); }
  southron(p, -7.4, 1.7, 0.24, -1, { robe: T.TOWER_M, scarf: T.ROOF_R, spear: true }); // Wache der Korsaren blickt aufs Meer
}

// ---------------------------------------------------------------------------------------------- Rhûn
function kineOfAraw(p) {
  prints(p, [[-17, 4], [-9, 2.8], [0, 3.4], [9, 2.4], [17, 3]], 1.1, 0.36); prints(p, [[-15, 0.4], [-4, 1.4], [8, 0.2]], 1.1, 0.3); // Herdenpfad, quer zu allen Straßen
  tufts(p, 0, 1, 15, 3.6);
  const white = { coat: T.WHITE, dark: T.WHITE_D };
  ox(p, 7.6, -2.2, 0.27, 1, { ...white, horns: "araw", pose: "graze" });
  ox(p, -7.2, -1.6, 0.28, -1, { ...white, horns: "araw", pose: "lie" });
  ox(p, 0.2, 0.4, 0.4, 1, { ...white, horns: "araw" }); // der Leitstier
  ox(p, -10.4, 2.6, 0.31, 1, { ...white, horns: "araw", pose: "graze" });
  ox(p, 9.2, 3, 0.31, -1, { ...white, horns: "araw", pose: "graze" });
  ox(p, 4.2, 3.4, 0.16, -1, { coat: T.WHITE_D, dark: T.STONE, horns: false }); // Kalb
  tufts(p, 0, 3.8, 13, 0.9);
}

export const DETAILS = [
  {
    id: "mordor-mumak", x: 4180, y: 2480, stage: 1, scale: 1, up: 18, down: 2, half: 13.5, clear: true,
    name_de: "Mûmak der Haradrim", name_en: "Mûmak of the Haradrim",
    text_de: "Die Kriegselefanten aus dem Süden tragen Türme voller Bogenschützen. Hobbits kennen sie nur als Olifanten aus alten Reimen.",
    text_en: "The war beasts of the South carry towers full of archers. Hobbits know them only as Oliphaunts from old rhymes.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4", draw: mumak,
  },
  {
    id: "mordor-kornzug", x: 4524, y: 1946, stage: 1, scale: 1.12, up: 8.5, down: 6, half: 30, clear: true, on: "any",
    name_de: "Kornzug aus Nurn", name_en: "Grain train from Nurn",
    text_de: "Die Heere in Gorgoroth essen, was Knechte auf den Feldern am bitteren Núrnen-Meer ernten. Auf denselben Straßen kommen Beute und neue Gefangene aus den unterworfenen Ländern.",
    text_en: "The armies in Gorgoroth eat what slaves harvest beside the bitter Sea of Núrnen. The same roads carry plunder and new captives from the conquered lands.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2", draw: grainTrain,
  },
  {
    id: "mordor-araws-rinder", x: 4893, y: 1484, stage: 2, scale: 0.95, up: 9, down: 5, half: 17.5, clear: true,
    name_de: "Araws weiße Rinder", name_en: "The Kine of Araw",
    text_de: "Wilde weiße Rinder am Meer von Rhûn. Man sagt, der Jäger Araw habe ihre Ahnen über das Meer gebracht. Aus einem ihrer Hörner ließ Vorondil das Horn machen, das zuletzt Boromir trug.",
    text_en: "Wild white oxen by the Sea of Rhûn. Araw the hunter is said to have brought their forebears over the sea. Vorondil had a horn made from one of theirs, last borne by Boromir.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1, und Anhang A", draw: kineOfAraw,
  },
  {
    id: "mordor-flugtier", x: 4406, y: 1825, stage: 2, scale: 0.74, up: 28, down: 3.5, half: 14, clear: true,
    name_de: "Horst der Flugtiere", name_en: "Eyrie of the fell beasts",
    text_de: "Nackt und ohne Federn, mit Häuten zwischen den Fingern der Schwingen: Sauron zog diese Tiere aus einer älteren Zeit groß und gab sie den Nazgûl, als deren Pferde in der Furt ertrunken waren.",
    text_en: "Naked and featherless, with hide stretched between the fingers of its wings: Sauron reared these creatures of an older world for the Nazgûl after their horses drowned at the ford.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6", draw: fellBeast,
  },
  {
    id: "mordor-saeule-umbar", x: 3712, y: 2630, stage: 3, scale: 1, up: 9.5, down: 4.5, half: 14, clear: true,
    name_de: "Gestürzte Säule von Umbar", name_en: "The fallen pillar of Umbar",
    text_de: "Hier landete Ar-Pharazôn, um Sauron zu demütigen. Die weiße Säule trug eine Kugel aus Kristall, die weit über das Meer leuchtete. Als Sauron wiederkam, ließen seine Diener sie stürzen.",
    text_en: "Ar-Pharazôn landed here to humble Sauron. The white pillar bore a globe of crystal that shone far out to sea. When Sauron rose again, his servants threw it down.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A", draw: fallenPillar,
  },
  {
    id: "mordor-brunnen", x: 3950, y: 2549, stage: 3, scale: 1.1, up: 7.5, down: 4.5, half: 14.5, clear: true,
    name_de: "Brunnen an der Haradstraße", name_en: "Well on the Harad Road",
    text_de: "Wer nach Norden zieht, trinkt hier zum letzten Mal vor dem Harnen. Die unteren Steine setzten noch Leute aus Gondor, mit Lehm geflickt haben ihn die Menschen aus Harad. Karawanen und Kriegszüge teilen sich das Wasser.",
    text_en: "Travellers going north drink here for the last time before the Harnen. The lower stones were laid by folk of Gondor, and people of Harad have mended them with clay. Caravans and war bands share the water.",
    canon: "frei", source: "Frei ergänzt: Alltag an der Haradstraße, die Tolkien nennt, aber nicht beschreibt", draw: wellOfTheSouth,
  },
  {
    id: "mordor-abgelegt", x: 4286, y: 1796, stage: 4, scale: 0.75, up: 3.4, down: 2.8, half: 7.2, clear: true, days: [183, 100000],
    name_de: "Fortgeworfen vor dem Berg", name_en: "Cast away before the Mountain",
    text_de: "Orkhelm, Schild und Kettenhemd wurden zu schwer. Sam gab auch sein Kochgeschirr her, das er vom Auenland bis hierher getragen hatte. Zwei Fährten gehen leichter weiter.",
    text_en: "Orc helm, shield and mail had grown too heavy. Sam even gave up the cooking gear he had carried all the way from the Shire. Two trails go on, lighter than before.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 3", draw: castOffGear,
  },
];

export const SCATTER = [
  { id: "mordor-dornen", stage: 3, every: 13, scale: 0.9, up: 3.8, half: 3.8, shapes: [[4268, 1830, 34, 62], [4290, 1905, 44, 34]], variants: 9, draw: thorns },
  { id: "mordor-knochen", stage: 2, every: 46, scale: 0.8, up: 2.2, half: 4, shapes: [[4420, 1790, 180, 80], [4600, 2900, 420, 300]], draw: bones },
];
