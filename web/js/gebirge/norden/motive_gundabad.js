/** Berg Gundabad: Hauptstadt der Orks über dem Ort, an dem Durin erwachte. */

import { ANGMAR, HAZE, SOFT, T, THIN, any, banner, brocken, bruch, fleck, glut, nurVorn, ork, rauch, schnee, strich, wand } from "./motive_stift.js";

/** Altes Zwergentor, von Orks mit Eisen und Holz verbaut. Der Fels darüber gehört zum Berg. */
function orktor(p) {
  wand(p, [[-13, -3], [-11, -9], [-7, -13], [-2, -15.5], [3, -15], [8, -12], [12, -8], [14, -2]], 0.5, { l: T.STONE, m: T.ASH, d: T.MORD_M });
  // Torbogen der Zwerge: gestufter Rahmen im Fels
  p.group();
  fleck(p, 0, T.MORD_D, 0.8, -4.5, 8.5, 7);
  p.add(1, T.STONE, [[-6, 0], [-5.6, -7.6], [-3.6, -10.4], [3.6, -10.4], [5.6, -7.6], [6, 0], [4.6, 0], [4.3, -7], [2.8, -9.2], [-2.8, -9.2], [-4.3, -7], [-4.6, 0]]);
  p.add(2, T.ASH, [[3.6, -10.4], [5.6, -7.6], [6, 0], [4.6, 0], [4.3, -7], [2.8, -9.2]]);
  p.add(2, T.TOWER_D, [[-4.6, 0], [-4.3, -7], [-2.8, -9.2], [2.8, -9.2], [4.3, -7], [4.6, 0]]);
  p.add(3, T.INK, bruch(p, [[-5.8, -5], [-5, -5.6], [-4.5, -4.4]], 0.1).concat([[-5.4, -3.6]]), THIN); // herausgeschlagene Zeichen
  p.group();
  fleck(p, 0, T.GLOW, 0.4, -2.6, 3.4, 3.2, HAZE);
  for (const [x, h, t] of [[-3.7, 6.4, 0.3], [-2.5, 7.6, -0.2], [2.9, 7.2, 0.25], [3.8, 6, -0.3]]) p.add(1, T.BARK_D, [[x - 0.45, 0.1], [x - 0.35 + t, -h], [x + t, -h - 0.9], [x + 0.35 + t, -h], [x + 0.45, 0.1]]); // rohe Pfähle vor dem alten Bogen
  strich(p, 2, T.TOWER_M, [[-4.4, -4.6], [-1.9, -4.9]], 0.4); strich(p, 2, T.TOWER_M, [[2.3, -4.4], [4.5, -4.8]], 0.4);
  // Stollen und Stege in der Wand
  p.group();
  for (const [x, y, w] of [[-10.6, -5.4, 0.9], [-7.6, -11, 0.7], [8.2, -9.4, 0.8], [11.4, -5.6, 0.9], [4.6, -14.6, 0.6]]) {
    p.add(0, T.TOWER_D, [[x - w, y], [x - w * 0.7, y - w * 1.5], [x + w * 0.4, y - w * 1.7], [x + w, y]]);
    if (p.rng() < 0.6) p.add(1, T.LAVA_H, [[x - w * 0.3, y - 0.2], [x, y - w * 0.8], [x + w * 0.35, y - 0.2]]);
    strich(p, 2, T.BARK_D, [[x - w * 1.5, y + 0.15], [x + w * 1.5, y + 0.25]], 0.28);
  }
  strich(p, 2, T.BARK_D, bruch(p, [[8.8, -9.2], [10.4, -7], [11, -5.4]], 0.1), 0.24);
  strich(p, 2, T.BARK_D, bruch(p, [[-10.2, -5.4], [-8.6, -8.4], [-7.6, -10.8]], 0.1), 0.24);
  // Ausgetretener Weg, Schutt, Wachen
  p.group();
  p.add(0, T.ASH, [[-3.4, 0], [3.4, 0], [4.6, 3], [2.4, 6], [-1.6, 6], [-1, 3]], SOFT);
  brocken(p, -9, 1, 5, 1.2, 9, ANGMAR, 0.8);
  brocken(p, 9.5, 1.2, 5, 1.3, 9, ANGMAR, 0.8);
  banner(p, -6.8, 0.6, 9.5, T.ROOF_RD, -1);
  banner(p, 7, 0.4, 8.4, T.ROOF_RD);
  p.group(); ork(p, -4.6, 2.2, 1, { spear: true, s: 0.9 });
  p.group(); ork(p, 5, 1.9, -1, { spear: true, s: 0.85 });
  p.group(); ork(p, 1, 4, 1, { s: 0.8 });
  p.group(); glut(p, 7.6, 3.2, 1.1);
  rauch(p, 5, -15, 1.2); rauch(p, -7.6, -12.5, 0.8);
}

/** Durins Erwachen: eine stille Kammer, halb verschüttet, sieben Stufen und ein leeres Lager aus Stein. */
function durin(p) {
  wand(p, [[-9, -1.5], [-7, -6], [-3, -9.5], [2, -10], [6, -8.5], [9, -5], [11, -2]], 1.5, ANGMAR);
  fleck(p, 0, T.MORD_D, 0.5, -3.6, 7, 5);
  // Nische mit Stufenrahmen, rechts vom Bergsturz zugedeckt
  p.add(1, T.STONE, bruch(p, [[-5.2, 0.2], [-5, -3.4], [-4.7, -6], [-3.8, -6.2], [-3.6, -7.4], [-1, -7.8], [1.6, -7.2], [2.6, -5.8], [4.2, -5], [4.4, 0]], 0.3));
  p.add(2, T.ASH, bruch(p, [[-4.4, 0], [-4.3, -5.2], [-3.2, -5.5], [-3, -6.6], [0.6, -6.8], [2.2, -5.4], [3.8, -4.4], [4, 0]], 0.18));
  p.add(3, T.TOWER_D, bruch(p, [[-3.7, 0], [-3.6, -4.6], [-2.6, -4.9], [-2.4, -5.9], [0.4, -6], [1.8, -4.8], [3.2, -3.8], [3.3, 0]], 0.18));
  p.group();
  p.add(0, T.STONE, [[-2.6, -1.4], [-2.2, -2.3], [1.4, -2.3], [1.8, -1.4]]); // das steinerne Lager
  p.add(1, T.MORD_M, [[-2.6, -1.4], [1.8, -1.4], [1.7, -0.5], [-2.5, -0.5]]);
  p.add(1, T.SNOW_S, [[-2.1, -2.2], [-0.4, -2.35], [0.6, -2.1], [-1, -1.9]], THIN);
  for (let i = 0; i < 4; i++) p.add(2 + i, i % 2 ? T.STONE : T.STONE_L, [[-3.6 - i * 0.5, 0.1 + i * 0.6], [2.4 - i * 0.2, 0.1 + i * 0.6], [2.2 - i * 0.2, 0.7 + i * 0.6], [-3.9 - i * 0.5, 0.7 + i * 0.6]], THIN);
  // Bergsturz
  p.group();
  p.add(0, T.ASH, bruch(p, [[1.2, 1.6], [2, -2.6], [4.4, -6.4], [7, -5], [10, 0], [9, 2]], 0.4));
  brocken(p, 5.6, -0.4, 4.4, 3.4, 22, { l: T.STONE, m: T.ASH, d: T.MORD_M }, 1);
  brocken(p, -7, 1, 3, 1, 6, { l: T.STONE, m: T.ASH, d: T.MORD_M }, 0.7);
}

/** Linien der Zwerge aus dem Krieg gegen die Orks: Steinwall, Schilde, ein Scheiterhaufen ohne Namen. */
function zwergenwall(p) {
  fleck(p, 0, T.MORD_M, 0, 0, 13, 3);
  brocken(p, -6, -0.8, 5.4, 0.7, 13, { l: T.STONE, m: T.ASH, d: T.MORD_M }, 1.15);
  brocken(p, 5.5, 0, 5, 0.7, 12, { l: T.STONE, m: T.ASH, d: T.MORD_M }, 1.1);
  for (const [x, y, r, t] of [[-3.4, 0.7, 1.15, T.ROOF_BD], [0.2, 1, 1.2, T.GOLD_D], [6.4, 1.3, 1.05, T.ROOF_BD]]) { // schwere runde Schilde, einer gespalten
    p.group();
    const ring = Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * 0.5236) * r * 0.86, y - r + Math.sin(i * 0.5236) * r]);
    p.add(0, T.INK, ring.map(([a, b]) => [x + (a - x) * 1.16, y - r + (b - y + r) * 1.14])); p.add(1, t, ring);
    p.add(2, T.STONE, ring.map(([a, b]) => [x + (a - x) * 0.32, y - r + (b - y + r) * 0.32]));
    strich(p, 3, T.INK, bruch(p, [[x + r * 0.6, y - r * 1.9], [x + 0.1, y - r * 0.9]], 0.1), 0.22, 0.06);
  }
  p.group();
  strich(p, 0, T.BARK_D, [[-8.4, 0.6], [-7.6, -4.4]], 0.32, 0.26); // Axt, in den Wall geschlagen
  p.add(1, T.STONE_L, [[-7.6, -4.6], [-6.2, -5.4], [-5.8, -4.2], [-6.3, -3.2], [-7.5, -3.7]]);
  p.add(2, T.ROCK_D, [[-6.2, -5.4], [-5.8, -4.2], [-6.3, -3.2], [-6.5, -4.3]], THIN);
  fleck(p, 3, T.SNOW, -5.6, -1.6, 2.2, 0.5); fleck(p, 3, T.SNOW, 4.8, -0.9, 2.6, 0.5);
}

/** Fledermäuse über dem Berg, eine lockere Wolke mit Sog nach rechts oben. */
function fledermaeuse(p) {
  for (let i = 0; i < 34; i++) {
    const t = p.rng(), a = any(p, -1, 1), x = -9 + t * 19 + a * 2, y = -3 - t * 9 + a * (2.4 + 3 * Math.sin(t * 3.1)), s = any(p, 0.45, 1.05), r = any(p, -0.35, 0.35), up = any(p, 0.2, 0.75);
    const at = ([u, v]) => [x + (u - v * r) * s, y + (v + u * r) * s];
    p.add(i % 3, i % 4 ? T.TOWER_D : T.TOWER_M, [[-1.5, -up], [-0.8, -0.35 - up * 0.4], [-0.2, -0.1], [0, -0.35], [0.2, -0.1], [0.8, -0.35 - up * 0.4], [1.5, -up], [1.05, 0.15], [0.6, 0], [0.25, 0.4], [0, 0.55], [-0.25, 0.4], [-0.6, 0], [-1.05, 0.15]].map(at));
  }
}

/** Sammelplatz der Orks: Zelte aus Häuten, Feuer, Waffenständer. */
function heerlager(p) {
  fleck(p, 0, T.MORD_D, 0, -0.5, 13, 4.2);
  for (const [x, y, s] of [[-7.5, -2.6, 1], [6.6, -3, 0.95], [0.4, -4, 0.8], [-2.8, 0.6, 1.1], [9.4, 0.4, 1]]) {
    p.group();
    const w = 2.9 * s, h = 3.6 * s;
    p.add(0, T.SHADOW, [[x - w * 0.6, y + 0.3], [x + w * 1.5, y + 0.4], [x + w * 0.9, y - 0.6]]);
    p.add(1, T.BARK_L, bruch(p, [[x - w, y], [x - w * 0.3, y - h * 0.7], [x + 0.1, y - h], [x + w * 0.45, y - h * 0.55], [x + w, y + 0.1]], 0.14));
    p.add(2, T.BARK, [[x + 0.1, y - h], [x + w * 0.45, y - h * 0.55], [x + w, y + 0.1], [x + 0.3, y + 0.1]]);
    p.add(3, T.TOWER_D, [[x - w * 0.42, y], [x - w * 0.12, y - h * 0.46], [x + 0.2, y]]);
    for (const k of [-0.4, 0.35]) strich(p, 3, T.BARK_D, [[x + 0.1, y - h + 0.2], [x + 0.1 + k, y - h - 0.9]], 0.2, 0.1);
    if (p.rng() < 0.6) p.add(3, T.BARK_L, [[x - w * 0.7, y - h * 0.2], [x - w * 0.45, y - h * 0.5], [x - w * 0.25, y - h * 0.3]], THIN);
  }
  p.group(); glut(p, 3.4, 1.4, 1.2); ork(p, 1.4, 2, 1, { s: 0.85 }); ork(p, 5.8, 2.1, -1, { s: 0.8, spear: true }); ork(p, -6.6, 2.4, -1, { s: 0.8 });
  rauch(p, 3.6, -0.6, 0.8);
  banner(p, -10.8, 0.6, 7.5, T.ROOF_RD, 1);
}

export const GUNDABAD_FUNDE = [
  {
    id: "gebirge-norden-orktor", x: 3731, y: 792, stage: 1, scale: 0.6, up: 31, down: 6.5, half: 20, clear: true, place: "Mount Gundabad",
    name_de: "Tor der Ork-Hauptstadt", name_en: "Gate of the Orc capital",
    text_de: "Unter dem Bogen der alten Zwerge haben Orks Pfähle und Eisen in den Fels getrieben. Vom Berg Gundabad aus sammelten sie sich zur Schlacht der Fünf Heere.",
    text_en: "Beneath an arch of the old Dwarves, Orcs have driven stakes and iron into the rock. From Mount Gundabad they mustered for the Battle of Five Armies.",
    canon: "buch", source: "Der Hobbit, Kapitel 17 (belegt: Gundabad als Hauptstadt der Orks; ergänzt: Gestalt des Tores)", draw: nurVorn(orktor),
  },
  {
    id: "gebirge-norden-durins-erwachen", x: 3688, y: 768, stage: 2, scale: 0.6, up: 13.5, down: 3.5, half: 14, clear: true,
    name_de: "Durins Erwachen", name_en: "Durin's Awakening",
    text_de: "Hier soll Durin, der älteste der sieben Väter der Zwerge, erwacht sein. Die heilige Kammer liegt halb verschüttet, und kein Zwerg hält mehr Wache.",
    text_en: "Here, it is said, Durin awoke, eldest of the seven Fathers of the Dwarves. The hallowed chamber lies half buried and no Dwarf keeps watch.",
    canon: "buch", source: "The Peoples of Middle-earth, „Of Dwarves and Men“ (belegt: Gundabad als Ort des Erwachens; ergänzt: die Kammer)", draw: durin,
  },
  {
    id: "gebirge-norden-zwergenwall", x: 3764, y: 791, stage: 3, scale: 0.46, up: 5.8, down: 3.6, half: 15.5, clear: true,
    name_de: "Wall der Zwerge", name_en: "Wall of the Dwarves",
    text_de: "Als die Zwerge Thrór rächten, nahmen sie ein Orknest nach dem anderen, von Gundabad bis zum Schwertelfluss. Schilde und eine Axt blieben am Wall zurück.",
    text_en: "Avenging Thrór, the Dwarves sacked one Orc-hold after another, from Gundabad to the Gladden. Shields and an axe were left at the wall.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A III (belegt: Krieg der Zwerge und Orks; ergänzt: dieser Wall)", draw: zwergenwall,
  },
  {
    id: "gebirge-norden-fledermaeuse", x: 3752, y: 758, stage: 2, scale: 0.5, up: 17, down: 1, half: 14,
    name_de: "Fledermäuse über Gundabad", name_en: "Bats over Gundabad",
    text_de: "Eine Wolke großer Fledermäuse steigt aus den Klüften. Solche Schwärme verdunkelten den Himmel, als das Orkheer gegen den Einsamen Berg zog.",
    text_en: "A cloud of great bats rises from the clefts. Such swarms darkened the sky when the Orc host marched on the Lonely Mountain.",
    canon: "buch", source: "Der Hobbit, Kapitel 17 (belegt: Fledermäuse beim Heer; ergänzt: ihr Schlafplatz)", draw: fledermaeuse,
  },
  {
    id: "gebirge-norden-heerlager", x: 3706, y: 808, stage: 2, scale: 0.58, up: 8, down: 4.3, half: 15.5, clear: true,
    name_de: "Sammelplatz der Orks", name_en: "Mustering ground",
    text_de: "Zelte aus Häuten, Feuer und Feldzeichen unter dem Berg. Hier trafen die Scharen aus den Bergen des Nordens zusammen, bevor sie auf geheimen Wegen weiterzogen.",
    text_en: "Hide tents, fires and standards below the mountain. Here the bands of the northern hills gathered before moving on by hidden ways.",
    canon: "buch", source: "Der Hobbit, Kapitel 17 (belegt: Sammlung bei Gundabad; ergänzt: das Lager)", draw: heerlager,
  },
];
