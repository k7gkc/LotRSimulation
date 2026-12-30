/** Entdeckungen in Tälern und Hochlagen: Quellen, Seen, Eis, Spuren der alten Völker. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, ROOF, house, line, oval, path, pond, rect, rubble, ruinWall, shape, smoke, soil, tufts } from "../../hires_kit.js";
import { boar, cascade, fir, ibex, ledge, man, menhir, rockOf, shade } from "./motive_figuren.js";

const HAZE = fx({ soft: true, a: 0.55 }), ICE = fx({ a: 0.7, feather: 0.9 }), DEEP = fx({ a: 0.6 }), SNOWY = fx({ a: 0.85, feather: 0.5 });

/** Der See des Gilrain, an dem Nimrodel verweilte: Bach über zwei Stufen, stilles Wasser, ein verlassener Umhang am Ufer. */
function nimrodelsTarn(p) {
  soil(p, 0, 0.6, 19, 5.4, T.MOSS);
  ledge(p, -9, 5, -7.6, 3.4, -1); ledge(p, -15, -3, -3, 2.8, 1.4); ledge(p, 3, 15, -2.6, 2.4, -1);
  cascade(p, [[-3.4, -14], [-2.2, -10.6], [-2.8, -7.4], [-0.6, -5], [-1.2, -1.6]], 0.5, 1.2);
  pond(p, 0, 1.2, 14, 4.2);
  p.group();
  for (let i = 0; i < 5; i++) line(p, 0, T.WATER_L, [[-8 + i * 3.4, -0.6 + (i % 2) * 2.2], [-6.2 + i * 3.4, -0.7 + (i % 2) * 2.2]], 0.24, 0.08);
  p.add(1, T.FOAM, blob(-1.2, -1.6, 2, 0.6, 10, p.rng, 0.15), HAZE);
  for (const [x, y, h] of [[-16.4, 0.6, 9.4], [-13.8, 2.8, 7], [14.8, 0.4, 10], [17.2, 2.8, 7]]) fir(p, x, y, h);
  rubble(p, -9, 4.6, 4, 7, rockOf(p)); rubble(p, 9.6, 4.6, 4, 7, rockOf(p)); rubble(p, 6, -2, 4, 5, rockOf(p));
  for (const x of [-11, -4, 12]) tufts(p, x, 5.4, 3, 0.8);
  p.group(); // auf dem flachen Stein: ein helles Tuch und eine Harfe ohne Saiten
  shape(p, 0, T.STONE_L, [[0.6, 5.6], [1.4, 4.2], [5, 4], [6, 5.4], [5, 6.2], [1.4, 6.4]], 0.16);
  shape(p, 2, T.WHITE, [[1.8, 4.6], [3.4, 4.1], [5.4, 4.6], [5.7, 5.9], [4.6, 5.2], [3.6, 6.3], [2.8, 5.2]], 0.1);
  line(p, 4, T.GOLD_D, [[2, 4.4], [1.7, 2.7], [2.6, 2.3], [3.5, 2.7], [3.2, 4.2]], 0.24, 0.2);
}

/** Imloth Melui: ein kleines Tal voller Rosen, Trockenmauern, ein weißes Haus. */
function roseVale(p) {
  soil(p, 0, 0.6, 18, 5, T.GRASS_L);
  house(p, 7, -3.4, 8, 3.8, MAT.white, ROOF.red, { win: 2, door: -0.4, rh: 2.8, chimney: "smoke" });
  path(p, [[-17, 4], [-8, 2.4], [0, 1.6], [5, -3]], 1.5, 1);
  p.group();
  for (const [x0, x1, y] of [[-15, -3, -2], [-13, 1, 0.8], [6, 17, 1.4], [-9, 13, 5]]) {
    const n = Math.round((x1 - x0) / 1.1);
    for (let i = 0; i <= n; i++) p.card(lerp(x0, x1, i / n), y, () => shape(p, 0, i % 3 ? T.STONE_L : T.STONE, blob(lerp(x0, x1, i / n), y - 0.3 + p.rng() * 0.3, 0.62, 0.45, 7, p.rng, 0.16), 0.1)); // Stein für Stein, sonst kippt die Mauer beim Drehen hochkant
  }
  for (const [x0, x1, y] of [[-14.4, -3.4, -2.6], [-12.4, 0.6, 0.2], [6.6, 16.6, 0.8], [-8.4, 12.4, 4.4]]) { // Hecken, darin die Blüten
    p.group();
    const n = Math.round((x1 - x0) / 1.6);
    for (let i = 0; i <= n; i++) {
      const x = lerp(x0, x1, i / n) + (p.rng() - 0.5), r = 0.9 + p.rng() * 0.6;
      p.card(x, y, () => {
        p.add(0, T.LEAF_D, blob(x + 0.2, y - r * 0.6, r * 1.15, r, 9, p.rng, 0.2)); p.add(1, T.LEAF_M, blob(x - 0.1, y - r * 0.85, r * 0.9, r * 0.75, 9, p.rng, 0.22));
        for (let k = 0; k < 4; k++) p.add(2, k % 3 ? T.ROOF_R : T.WHITE, blob(x + (p.rng() - 0.5) * r * 1.9, y - r * (0.25 + p.rng() * 1.2), 0.26, 0.24, 6, p.rng, 0.15));
      });
    }
  }
  man(p, -5.6, 3.6, 4.4, { cloak: T.WHITE_D, dir: -1, arm: "rein" });
  fir(p, 15.4, -2.8, 11); fir(p, -16, -2.6, 9);
}

/** Bergleute aus Lamedon brechen auf: Steinhütte, drei Männer mit Äxten, einer schaut zurück. */
function hillmen(p) {
  soil(p, 0, 1, 14, 3.6, T.EARTH);
  p.group(); // Hütte aus Feldsteinen am Hang, Rasen auf dem Dach
  shape(p, 0, T.STONE, [[-11.6, 1], [-11.2, -3], [-1, -3.2], [-0.6, 1]], 0.22);
  p.add(2, T.ROCK_D, [[-4, 1], [-4, -3.1], [-1, -3.2], [-0.6, 1]]);
  for (let i = 0; i < 12; i++) p.add(3, T.STONE_L, blob(-10.6 + (i % 6) * 1.5 + p.rng(), -2 + Math.floor(i / 6) * 1.6, 0.55, 0.36, 7, p.rng, 0.18));
  shape(p, 4, T.BARK_D, rect(-6.8, -2, -5.2, 1), 0.14);
  shape(p, 4, T.HILL_D, [[-12.6, -2.6], [-10.4, -5.6], [-2, -5.8], [0.4, -2.8]], 0.22);
  p.add(6, T.HILL_M, [[-12, -2.9], [-10.2, -5.3], [-5, -5.4], [-5.4, -2.8]]);
  smoke(p, -3.4, -6, 0.9);
  man(p, 4, 1.2, 5, { cloak: T.EARTH, arm: "axe" });
  man(p, 8, 2.8, 5.2, { cloak: T.BARK, arm: "staff" });
  man(p, 12.2, 1.6, 4.8, { cloak: T.MOSS, arm: "axe", dir: -1 });
  rubble(p, -13, 2, 3, 5); tufts(p, 2, 3.8, 13, 1);
}

/** Der verborgene Pfad am Mindolluin: Kehren im Geröll, auf einem Absatz der Flanke eine leere Stätte. */
function kingsHallow(p) {
  p.group(); // Absatz mit niedriger Mauer und Altarstein
  shape(p, 0, T.STONE_L, [[-10.4, -9.6], [-8.6, -11.2], [-1.6, -11.6], [-0.4, -10], [-3.6, -8.8], [-8, -8.6]], 0.18);
  for (let i = 0; i < 7; i++) { const f = i / 6, x = lerp(-10, -1, f), y = -9.2 + Math.sin(f * 3.14) * 0.9; if (i !== 4) shape(p, 2, i % 2 ? T.STONE : T.WHITE_D, blob(x, y - 0.4, 0.75, 0.5, 7, p.rng, 0.12), 0.1); }
  shape(p, 4, T.WHITE, [[-6.7, -10.2], [-6.5, -11.9], [-4.3, -12.1], [-4.1, -10.3]], 0.14); p.add(6, T.WHITE_D, [[-5.1, -10.2], [-5.1, -12], [-4.3, -12.1], [-4.1, -10.3]]);
  p.group(); // Trittspur, stellenweise verschüttet
  for (const pts of [[[13, 4], [6, 2], [-3, 1.4], [-9, -0.6]], [[-9.6, -1.4], [-4, -3.2], [3, -3.8], [6.4, -5]], [[5.8, -5.8], [2, -7], [-1, -7.4], [-2.4, -8.8]]]) { const c = chaikin(pts, 2, false); line(p, 0, T.ROCK_D, c.map(([x, y]) => [x + 0.2, y + 0.3]), 0.9, 0.5); line(p, 1, T.SAND, c, 0.6, 0.3); }
  man(p, 2, -3.6, 3.6, { cloak: T.WHITE, hair: T.STONE_L, arm: "staff", dir: -1 }); man(p, 5, -4.2, 3.6, { cloak: T.TOWER_D, dir: -1 });
  rubble(p, -11, 3, 5, 9); rubble(p, 11, 3, 5, 9); tufts(p, 0, 4, 13, 1);
}

/** Der Schneeborn sammelt sich am Fuß des Starkhorns aus Schneeresten und Geröll. */
function snowbourn(p) {
  soil(p, 0, 0, 13, 5, T.MOSS);
  ledge(p, -12, -2, -1.6, 3.2, 1.4); ledge(p, 1, 12, -0.8, 2.8, -1.6);
  p.group(); // Altschnee in der Mulde
  p.add(0, T.SNOW_S, [[-10.5, 2.6], [-7.4, 0.6], [-3.4, 1.2], [-4.6, 3], [-8.6, 3.8]], SNOWY); p.add(1, T.SNOW, [[-10, 2.4], [-7.2, 0.7], [-3.8, 1.2], [-5.6, 2.4], [-8.4, 3]], SNOWY);
  p.add(0, T.SNOW, [[6.6, 3], [8, 1.4], [11, 1.8], [10.4, 3.2]], SNOWY);
  cascade(p, [[-4.4, 2.6], [-2.2, 1.8], [-0.6, -0.4], [1.2, -1.4], [0.6, -4], [1.6, -6.4]], 0.6, 1.5); // das Wasser läuft nach Norden, vom Betrachter weg
  cascade(p, [[7, 2.6], [4.4, 1.2], [1.4, -1]], 0.4, 1);
  rubble(p, -6, 0.4, 4, 8, rockOf(p)); rubble(p, 5.4, -0.6, 4, 8, rockOf(p)); rubble(p, 0.6, 3.4, 5, 8, rockOf(p));
  fir(p, -12, 1.4, 7); fir(p, 12.4, 1.2, 8); tufts(p, 0, 4.6, 10, 0.8);
}

/** Der Dimholt: schwarze Tannen dicht an dicht, davor die Reihe der Steine und der eine große Wegweiser. */
function dimholt(p) {
  soil(p, 0, 0, 17, 5, T.MIRK_D); soil(p, 2, -2, 13, 6, T.MORD_D);
  const D = { lit: T.PINE_D, dark: T.MIRK_D };
  for (const [x, y, h] of [[-12, -5, 13], [-7, -6, 15], [-2, -6.6, 16], [3, -6.4, 15], [8, -6, 16], [12.6, -5, 13], [-14, -2, 14], [-9.6, -2.6, 16], [10.6, -2.4, 17], [15, -1.6, 13], [6, -3.4, 15], [-5, -3.6, 15]]) fir(p, x, y, h, D);
  p.group(); p.add(0, T.MORD_D, blob(0.6, -2.6, 3.4, 3.4, 12, p.rng, 0.12), HAZE);
  path(p, [[1, 7], [0.4, 3], [0.8, 0], [0.6, -3]], 2.6, 1.2, T.ROCK_D);
  menhir(p, 0.6, -0.8, 2.4, 7.6, { l: T.STONE, d: T.ROCK_D, lean: 0.04 });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) menhir(p, 0.8 + s * (2.8 + i * 0.7), 1.8 + i * 1.6, 1.1, 2 + i * 0.35 - (i === 2 && s > 0 ? 1.2 : 0), { l: T.STONE, d: T.ROCK_D });
  p.group(); p.add(0, T.MIST, blob(0, 0.6, 14, 1.3, 14, p.rng, 0.2), HAZE);
}

/** Wo König Walda fiel: enger Steig, zerbrochene Speere, ein Steinhaufen mit seinem Schild. */
function waldasFall(p) {
  ledge(p, -15, -4, 0, 4.6, 1.6); ledge(p, 4.6, 16, -0.6, 4, -1.4);
  path(p, [[-9, 5.4], [-1, 2.4], [1, -1.6], [0.6, -6]], 2.6, 1);
  p.group(); shade(p, 1.6, 2.6, 4.4, 1);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) shape(p, 1 + r * 2, (i + r) % 3 ? T.STONE_L : T.STONE, blob(-1.4 + r * 0.62 + i * 1.25 + p.rng() * 0.2, 2.2 - r * 1.02, 0.78, 0.58, 8, p.rng, 0.14), 0.12);
  p.group();
  shape(p, 0, T.BARK, oval(1.6, 1, 1.9, 1.95), 0.2); p.add(1, T.LEAF_D, oval(1.6, 1, 1.55, 1.6)); // grüner Rundschild, ein Hieb hat ihn gespalten
  p.add(2, T.GOLD_D, oval(1.6, 1, 0.5, 0.5, 9)); line(p, 3, T.INK, [[0.6, -0.6], [1.5, 0.6], [1.3, 1.5]], 0.3, 0.08);
  for (const [a, b, c, d] of [[-5.4, 3.6, -2.2, 2.6], [5, 3.6, 8.8, 2.4], [6.2, 1.8, 7.4, 4]]) line(p, 3, T.BARK_L, [[a, b], [c, d]], 0.3, 0.24);
  shape(p, 4, T.STONE_L, [[-5.4, 3.3], [-7, 3.9], [-5.3, 4]], 0.1);
  line(p, 4, T.BARK, [[3.9, 2.6], [4.2, -5.4]], 0.32, 0.24); shape(p, 5, T.STONE_L, [[3.85, -5.2], [4.3, -7.2], [4.6, -5.2]], 0.1);
  rubble(p, -9, 2.4, 5, 9); rubble(p, 11, 2.2, 4, 7); tufts(p, 0, 5, 9, 1);
}

/** Verlassene Höhlenhäuser der Eidbrecher: Mauern ohne Dach, leere Türen, kein Leben. */
function oathbreakers(p) {
  soil(p, 0, 0.6, 15, 3.4, T.ROCK_D);
  ledge(p, -15, -2, -5.6, 3.4, 1); ledge(p, 0, 13, -6.4, 3, -1.4); // Felsbänke, in die die Türen geschlagen sind
  p.group();
  const m = rockOf(p);
  for (const [x, y, w, h] of [[-11, -4.6, 1.9, 2.8], [-5.4, -5.4, 1.6, 2.4], [-3, 0.4, 2.1, 3.2], [4, -6.2, 1.6, 2.4], [9.4, -5.2, 1.7, 2.5]]) {
    const j = () => (p.rng() - 0.5) * 0.24;
    p.add(0, T.SHADOW, blob(x + 0.3, y - h * 0.5, w * 0.95, h * 0.72, 11, p.rng, 0.08), HAZE);
    p.add(1, m.hi, [[x - w * 0.78, y], [x - w * 0.62 + j(), y - h * 1.1], [x + j(), y - h * 1.22], [x + w * 0.62, y - h * 1.12 + j()], [x + w * 0.76, y]]);
    p.add(2, T.INK, [[x - w * 0.42, y], [x - w * 0.34, y - h * 0.9], [x + w * 0.34, y - h * 0.93], [x + w * 0.42, y]]);
    p.add(3, m.d, [[x + w * 0.42, y], [x + w * 0.34, y - h * 0.93], [x + w * 0.62, y - h * 1.12], [x + w * 0.76, y]]);
    line(p, 3, m.d, [[x - w * 0.9, y + 0.15], [x + w, y + 0.2]], 0.3, 0.12);
  }
  path(p, [[-11, -4], [-7, -2.4], [-8, 0.4], [-3, 1.8], [3, 0], [4.4, -5.6]], 0.9, 0.6, T.SAND_D);
  ruinWall(p, -14, -6, 2.6, 3.6, MAT.grey, { ivy: true }); ruinWall(p, 1, 8, 3, 3, MAT.grey, { fall: true });
  menhir(p, 11.8, 3, 1.8, 5, { l: T.STONE, d: T.ROCK_D });
  fir(p, -16, 2.4, 9, { dead: true }); fir(p, 15.6, 3, 8, { dead: true });
  rubble(p, -2, 3.4, 4, 9); p.group(); p.add(0, T.MIST, blob(0, 1, 13, 1.2, 14, p.rng, 0.2), HAZE);
}

/** Höhle der Drúedain in Andrast: niedriger Eingang, Wächterstein, gedrungene Menschen am Feuer. */
function drugCave(p) {
  soil(p, 0, 1, 14, 3.4, T.EARTH);
  ledge(p, -12, 11, 0.2, 5, 1);
  p.card(-1, 1, () => { // Eingang und Wächter
    p.group();
    p.south(() => p.add(0, rockOf(p).d, blob(-1, -2.4, 4.7, 3.9, 14, p.rng, 0.12), ICE)); p.add(1, T.INK, [[-5, 1], [-4.8, -2.6], [-2.8, -5], [0.4, -5.3], [2.4, -3.4], [3, 1]]);
    p.add(2, T.GLOW, blob(-0.8, -1, 2.6, 2, 10, p.rng, 0.1), HAZE);
    shape(p, 3, T.STONE, [[-7.4, 1.6], [-7.8, -1], [-7.2, -2.2], [-7.2, -3.8], [-6, -4.4], [-4.9, -3.7], [-4.9, -2.2], [-4.2, -0.8], [-4.4, 1.6]], 0.2); // hockende Steingestalt
    line(p, 5, T.ROCK_D, [[-7.3, -0.6], [-6, 0.2], [-4.6, -0.7]], 0.34, 0.24); p.add(5, T.ROCK_D, rect(-6.8, -3.2, -5.3, -2.9));
  });
  const squat = (x, y, h, dir, arm) => man(p, x, y, h, { cloak: T.MOSS, pants: T.BARK, hair: T.THATCH_D, dir, arm });
  squat(5.8, 1.6, 3.7, -1, "bow"); squat(9.4, 2.8, 3.4, -1, null);
  p.group(); for (const [a, b] of [[-1, 0.5], [0, 0.2], [1, 0.6]]) line(p, 0, T.BARK_D, [[7.2 - a * 0.9, 3.4], [7.2 + a * 0.4, 2.4 + b * 0.3]], 0.3, 0.2);
  p.add(1, T.LAVA_H, [[6.7, 3.2], [6.8, 2.2], [7.2, 1.3], [7.4, 2.1], [7.8, 2.4], [7.7, 3.2]]); smoke(p, 7.4, 1, 0.6);
  rubble(p, -11, 2.4, 4, 8); rubble(p, 13, 2.2, 3, 6); tufts(p, 0, 4, 13, 1);
}

/** Der Keiler von Everholt, zwischen gestürzten Stämmen. */
function everholt(p) {
  soil(p, 0, 0.6, 14, 3.6, T.BARK);
  fir(p, -11, -1.4, 13); fir(p, 10.6, -2, 15); fir(p, 5.4, -3.4, 12, { dead: true });
  p.group(); shade(p, -4, 1.6, 7, 1);
  shape(p, 1, T.BARK, [[-12, 1.8], [-12.2, 0], [1.4, -1.8], [1.8, -0.2]], 0.2); p.add(3, T.MOSS, [[-12.2, 0], [1.4, -1.8], [1.5, -1.3], [-7, 0.3]]);
  shape(p, 3, T.THATCH, oval(-12.1, 0.9, 0.6, 0.95), 0.14); line(p, 4, T.BARK, [[-6, -0.6], [-7, -3.4], [-8.4, -4.6]], 0.5, 0.14);
  boar(p, 3.4, 3, 5.4, { dir: -1 });
  p.group(); // zerbrochener Spieß und aufgewühlte Erde
  line(p, 0, T.BARK_L, [[-8.6, 4], [-3.2, 3]], 0.32, 0.28); shape(p, 1, T.STONE_L, [[-3.4, 2.7], [-1.4, 2.7], [-3.2, 3.4]], 0.1);
  for (let i = 0; i < 9; i++) p.add(0, T.BARK_D, blob(-3 + p.rng() * 12, 3.6 + p.rng() * 1.2, 0.7, 0.3, 7, p.rng, 0.25));
  tufts(p, 8, 3, 5, 1.2); tufts(p, -8, 2.4, 4, 1);
}

/** Trommeln im Drúadan-Wald: ein hohler Stamm auf Steinen, zwei Waldmenschen, die lauschen und schlagen. */
function drums(p) {
  soil(p, 0, 0.6, 11, 3, T.MIRK_M);
  fir(p, -10, -1, 14); fir(p, -5.4, -2.6, 16); fir(p, 9.6, -1.4, 15); fir(p, 4.6, -3, 13);
  p.group(); shade(p, 0, 1.8, 5.4, 0.9);
  for (const x of [-3.6, 3.4]) shape(p, 0, T.STONE, blob(x, 1.4, 1.3, 0.8, 8, p.rng, 0.14), 0.14);
  shape(p, 2, T.BARK, [[-5.2, 0.8], [-5.2, -1.5], [4.6, -1.9], [4.8, 0.6]], 0.2); p.add(4, T.BARK_D, [[-5.2, 0.8], [-5.2, -0.1], [4.7, -0.4], [4.8, 0.6]]);
  p.add(5, T.INK, [[-3.4, -1.3], [2.8, -1.55], [2.6, -0.95], [-3.2, -0.7]]); shape(p, 5, T.THATCH_D, oval(-5.2, -0.35, 0.55, 1.15), 0.14);
  man(p, -1.6, 3.2, 4, { cloak: T.MOSS, hair: T.THATCH_D, arm: "rein", pants: T.BARK });
  man(p, 6.6, 2.6, 3.7, { cloak: T.THATCH_D, hair: T.THATCH, dir: -1, pants: T.BARK });
  tufts(p, 0, 3.6, 10, 1);
}

/** Holzfäller aus Lossarnach mit den breiten Äxten, mit denen sie auch in den Krieg ziehen. */
function axemen(p) {
  soil(p, 0, 1, 13, 3, T.EARTH);
  fir(p, -12, -1, 14); fir(p, 12, -1.6, 13); fir(p, 7.8, -3, 15);
  p.group(); // Stapel geschälter Stämme
  shade(p, -4, 1.6, 6, 1);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const x = -7.6 + r * 0.95 + i * 1.9, y = 0.7 - r * 1.6; shape(p, r * 3 + 1, T.THATCH, oval(x, y, 0.92, 0.9, 12), 0.18); p.add(r * 3 + 2, T.THATCH_D, oval(x, y, 0.5, 0.5, 9)); p.add(r * 3 + 3, T.THATCH, oval(x, y, 0.32, 0.32, 8)); }
  p.group(); shape(p, 0, T.BARK, [[3.2, 1.6], [3.5, -0.2], [5.7, -0.2], [6.1, 1.6]], 0.18); shape(p, 1, T.THATCH, oval(4.6, -0.2, 1.1, 0.4, 12), 0.12);
  man(p, 1.6, 2.8, 5.1, { cloak: T.ROOF_R, arm: "axe" }); man(p, 9.4, 3, 5, { cloak: T.LEAF_D, arm: "axe", dir: -1 });
  for (let i = 0; i < 10; i++) p.add(4, T.THATCH, blob(4.6 + (p.rng() - 0.5) * 7, 3.2 + p.rng(), 0.36, 0.16, 6, p.rng, 0.3));
  tufts(p, -5, 3, 7, 1);
}

/** Der Greis vor dem Dunklen Tor: eine Gestalt, fast schon Stein. */
function oldMan(p) {
  soil(p, 0, 0.4, 7, 2, T.ROCK_D);
  menhir(p, -4.6, 0, 2, 7, { l: T.ROCK_M, d: T.ROCK_D }); menhir(p, 4.8, 0.2, 1.7, 5.4, { l: T.ROCK_M, d: T.ROCK_D });
  p.group(); shade(p, 0, 1, 2.6, 0.6);
  shape(p, 1, T.STONE, [[-2.2, 1.2], [-2, -1.6], [-1.3, -3.4], [-0.5, -4.4], [0.6, -4.3], [1.4, -3], [2, -0.8], [2.6, 1.2]], 0.18); // Umhang, der in Falten auf dem Stein liegt
  p.add(3, T.ROCK_D, [[0.5, -4.2], [1.4, -3], [2, -0.8], [2.6, 1.2], [0.7, 1.2], [0.9, -1.6]]);
  for (const [x0, y0, x1] of [[-1, -3, -1.5], [-0.2, -2.6, -0.3], [0.5, -2.8, 0.9]]) line(p, 4, T.HATCH, [[x0, y0], [x1, 1]], 0.2, 0.1);
  shape(p, 4, T.STONE_L, [[-0.7, -4.2], [-0.8, -5.3], [-0.1, -5.8], [0.6, -5.4], [0.6, -4.3], [0.2, -2.6], [-0.4, -2.4]], 0.12); // Kopf gesenkt, langer Bart
  line(p, 5, T.BARK, [[-2.6, 1.2], [-1.9, -4.8]], 0.26, 0.2);
  rubble(p, 0, 1.6, 6, 8); tufts(p, 0, 2, 6, 0.6);
}

/** Gletscher unter dem Dach des Gebirges: der Firn fließt als Eisstrom ins Tal, quer gerissen, am Ende ein Eistor mit Schmelzwasser. */
function glacier(p) {
  const mid = chaikin([[3.4, -20], [2, -15], [-0.6, -10.6], [-1.4, -6], [0, -2], [-1.4, 2], [-2.4, 4]], 2, false), n = mid.length - 1;
  const wide = (t) => (4.6 * (1 - t) ** 0.8 + 2.2 + Math.sin(t * 8) * 0.4) * Math.min(1, 0.12 + t / 0.3) ** 0.7, bank = (k, a = 0) => mid.slice(a).map(([x, y], i) => [x + k * wide((i + a) / n) + (p.rng() - 0.5) * 0.6, y + (1 - k * k) * 0.8 + (p.rng() - 0.5) * 0.3]);
  const slab = (a, b) => a.concat(b.reverse()), blue = Math.floor(n * 0.42);
  p.card(0, 4.5, () => { // liegend würde das Eis von der Seite als Streifen über dem Hang schweben
  p.group(); p.add(0, T.SNOW, slab(bank(-1), bank(1)), ICE); // oben läuft es in den Firn aus
  p.add(1, T.WATER_L, slab(bank(-0.7, blue), bank(0.8, blue)), HAZE); // blankes Eis nur im unteren Teil
  for (let i = 0; i < 9; i++) { // wenige Spalten, talwärts gebogen und versetzt
    const t = 0.34 + i * 0.066, [x, y] = mid[Math.round(t * n)], w = wide(t), a = (i % 3) * 0.42 - 0.86 + p.rng() * 0.16, b = a + 0.75 + p.rng() * 0.4, at = (q) => [x + w * q, y + (1 - q * q) * 1.7];
    line(p, 2, T.ROOF_B, [at(a), at((a * 2 + b) / 3), at((a + b * 2) / 3), at(Math.min(0.85, b))], 0.13, 0.03, DEEP);
  }
  for (let i = blue; i <= n; i++) for (const k of [-1, 1]) if (p.rng() < 0.45) { const [x, y] = mid[i], w = wide(i / n); p.add(3, T.ROCK_D, blob(x + k * w, y + 0.5, 0.15 + p.rng() * 0.25, 0.12 + p.rng() * 0.15, 7, p.rng, 0.2)); } // Schutt am Rand
  });
  p.group(); p.add(0, T.ROOF_BD, blob(-2.6, 4.5, 0.9, 0.5, 10, p.rng, 0.14)); // Tor, aus dem der Bach tritt
  cascade(p, [[-2.6, 4.6], [-3.4, 5.6], [-2.8, 6.6], [-3.6, 7.6]], 0.35, 0.6);
  rubble(p, -5.4, 4.4, 2, 6, rockOf(p)); rubble(p, 0.6, 4.8, 2, 6, rockOf(p));
}

/** Karsee unter der Nordwand: dunkles Wasser, Schneerest, Blockwerk. */
function corrie(p) {
  soil(p, 0, 1, 17, 5, T.ROCK_D);
  ledge(p, -16, -4, -2.4, 4, 1.2); ledge(p, 0, 16, -3, 4.4, -1.2);
  p.group(); for (const [x, y, w] of [[-11, -1.4, 5], [6, -2, 6.4]]) { p.add(0, T.SNOW_S, blob(x + 0.3, y + 0.2, w * 0.7, 1.4, 12, p.rng, 0.22), SNOWY); p.add(1, T.SNOW, blob(x, y, w * 0.62, 1.05, 12, p.rng, 0.22), SNOWY); }
  pond(p, 0, 1.4, 12.6, 3.7); p.group(); p.add(0, T.ROOF_BD, blob(2, 1, 7.6, 1.8, 14, p.rng, 0.08), HAZE);
  for (let i = 0; i < 4; i++) line(p, 1, T.WATER_L, [[-7 + i * 3.6, 1 + (i % 2) * 1.4], [-5 + i * 3.6, 0.9 + (i % 2) * 1.4]], 0.2, 0.06);
  rubble(p, -11, 4, 5, 11, rockOf(p)); rubble(p, 10, 4.2, 5, 11, rockOf(p)); tufts(p, 0, 5.4, 10, 0.8);
}

/** Steinböcke auf einem Felsband. */
function ibexes(p) {
  ledge(p, -12, -1, 0, 3.2, 0.8); ledge(p, -1, 11, -5, 3.6, -0.8);
  ibex(p, 4.4, -8, 4, { buck: true, dir: -1, tone: T.ROCK_D }); ibex(p, -7.2, -2.7, 3.3, { dir: 1, tone: T.ROCK_D }); ibex(p, -2.4, 3.2, 3.2, { dir: -1 }); ibex(p, 2.4, 3.8, 2.1, { dir: -1, tone: T.SAND_D });
  tufts(p, 0, 4.4, 11, 0.8); rubble(p, 9.6, 3.6, 3, 5);
}

const HDR = "Der Herr der Ringe", UT = "Nachrichten aus Mittelerde";
const D = (id, x, y, stage, scale, up, down, half, de, en, text_de, text_en, canon, source, draw, more = {}) => ({ id: `gebirge-weisse_berge-${id}`, x, y, stage, scale, up, down, half, on: "any", clear: true, name_de: de, name_en: en, text_de, text_en, canon, source, draw, ...more });

export const DETAILS = [
  D("nimrodels-see", 3905, 1854, 2, 0.46, 16, 7, 22, "Der See des Gilrain", "The Tarn of the Gilrain",
    "Auf dem Weg zum Meer kam Nimrodel müde aus den Bergen und blieb an diesem stillen Wasser. Amroths Schiff wartete an der Küste vergeblich auf sie.",
    "On her way to the sea Nimrodel came weary out of the mountains and lingered by this quiet water. On the coast Amroth's ship waited for her in vain.",
    "buch", `${UT}, Die Geschichte von Galadriel und Celeborn`, nimrodelsTarn),
  D("imloth-melui", 4053, 1901, 3, 0.5, 17, 7, 20, "Imloth Melui", "Imloth Melui",
    "Ein kleines Tal in Lossarnach, berühmt für seine Rosen. Die alte Ioreth aus den Häusern der Heilung denkt noch an den Duft ihrer Jugend zurück.",
    "A small vale in Lossarnach, famed for its roses. Old Ioreth of the Houses of Healing still remembers the scent from her youth.",
    "buch", `${HDR}, Buch V, Kapitel 8`, roseVale),
  D("bergleute-lamedon", 3775, 1824, 3, 0.5, 14, 5, 16, "Bergleute aus Lamedon", "Hillmen of Lamedon",
    "Nur wenige grimmige Männer aus den Bergen folgen dem Ruf nach Minas Tirith, und kein Hauptmann führt sie an.",
    "Only a few grim men of the hills answer the call to Minas Tirith, and no captain leads them.",
    "buch", `${HDR}, Buch V, Kapitel 1`, hillmen),
  D("pfad-der-koenige", 4049, 1882, 3, 0.5, 22, 6, 19, "Der Pfad der Könige", "The Path of the Kings",
    "Ein vergessener Pfad steigt zu einer hohen Stätte am Mindolluin, die einst nur Könige betraten. Gandalf führt Aragorn hinauf, als das neue Zeitalter beginnt.",
    "A forgotten path climbs to a high hallow on Mindolluin where once only kings would go. Gandalf leads Aragorn there as the new age begins.",
    "buch", `${HDR}, Buch VI, Kapitel 5`, kingsHallow),
  D("schneeborn", 3652, 1736, 3, 0.5, 9, 6, 15, "Wo der Schneeborn entspringt", "The Springs of the Snowbourn",
    "Kaltes Schmelzwasser stürzt am Fuß des Starkhorns ins Hargtal. Es fließt an Dunharg vorbei und unter den Mauern von Edoras hinaus in die Mark.",
    "Cold meltwater falls into Harrowdale at the feet of the Starkhorn. It runs past Dunharrow and beneath the walls of Edoras out into the Mark.",
    "buch", `${HDR}, Buch V, Kapitel 3`, snowbourn),
  D("dimholt", 3689, 1766, 3, 0.38, 23, 8, 19, "Der Dimholt", "The Dimholt",
    "Schwarze Tannen drängen sich vor dem Geisterberg. Eine Reihe uralter Steine führt hinein, und mitten im Wald steht ein einzelner wie eine Warnung.",
    "Black firs crowd before the Haunted Mountain. A line of ancient stones leads in, and deep in the wood a single one stands like a warning.",
    "buch", `${HDR}, Buch V, Kapitel 2 und 3`, dimholt, { place: "Paths of the Dead" }),
  D("waldas-tod", 3713, 1736, 3, 0.5, 16, 6, 18, "Wo König Walda fiel", "Where King Walda Fell",
    "Auf dem Rückweg von Dunharg lauerten Orks dem König der Mark auf. Walda starb hier mit all seinen Begleitern. Sein Sohn Folca jagte die Orks, bis keiner mehr übrig war.",
    "Orcs lay in wait for the King of the Mark on the way back from Dunharrow. Walda died here with all his company. His son Folca hunted the Orcs until none were left.",
    "buch", `${HDR}, Anhang A, Das Haus Eorls`, waldasFall),
  D("eidbrecher", 3697, 1799, 3, 0.55, 17, 5, 19, "Häuser der Eidbrecher", "Dwellings of the Oathbreakers",
    "Die Menschen der Berge schworen Isildur Treue und brachen den Schwur. Danach verbargen sie sich in den Höhen, bis ihr Volk erloschen war. Ruhe fanden sie nicht.",
    "The Men of the Mountains swore faith to Isildur and broke it. They hid in the heights until their people had dwindled away, yet they found no rest.",
    "buch", `${HDR}, Buch V, Kapitel 2 (Ruinen ergänzt)`, oathbreakers),
  D("hoehle-andrast", 3116, 2002, 3, 0.5, 15, 5, 18, "Höhle der Drúedain", "A Cave of the Drúedain",
    "In den Bergen von Andrast leben noch immer einige vom alten Volk der Drúedain. Gondor hat dieses Kap nie besiedelt und weiß kaum von ihnen.",
    "Some of the old Drúedain still dwell in the mountains of Andrast. Gondor never settled this cape and hardly knows of them.",
    "buch", `${UT}, Die Drúedain`, drugCave),
  D("everholt", 3870, 1757, 4, 0.5, 18, 6, 16, "Der Keiler von Everholt", "The Boar of Everholt",
    "König Folca ritt ins Firienholz, um den großen Keiler zu jagen. Er erlegte ihn und starb an den Wunden, die ihm die Hauer gerissen hatten.",
    "King Folca rode into the Firienholt to hunt the great boar. He slew it, and died of the wounds its tusks had given him.",
    "buch", `${HDR}, Anhang A, Das Haus Eorls`, everholt),
  D("waldtrommeln", 4072, 1822, 4, 0.5, 19, 5, 13, "Trommeln im Drúadan-Wald", "Drums in the Drúadan Forest",
    "Mit Trommeln sprechen die Waldmenschen von Hügel zu Hügel. Die Rohirrim hören das dumpfe Pochen in der Nacht vor dem Ritt nach Minas Tirith.",
    "The woodmen speak from hill to hill with drums. The Rohirrim hear the dull beat on the night before their ride to Minas Tirith.",
    "buch", `${HDR}, Buch V, Kapitel 5`, drums, { days: [166, 174] }),
  D("axtmaenner", 4030, 1911, 4, 0.5, 18, 5, 15, "Axtmänner aus Lossarnach", "Axemen of Lossarnach",
    "In den Bergwäldern fällen sie Fichten, im Krieg tragen sie dieselben breiten Äxte. Mit Forlong zog nur ein kleiner Teil von ihnen in die Stadt.",
    "They fell spruce in the mountain woods and carry the same broad axes to war. Only a small part of them marched into the City with Forlong.",
    "buch", `${HDR}, Buch V, Kapitel 1`, axemen),
  D("greis", 3654, 1769, 4, 0.6, 9, 3, 8, "Der Greis am Dunklen Tor", "The Old Man at the Dark Door",
    "Als Brego und Baldor das Tor suchten, saß davor ein uralter Mann, reglos wie ein Stein. Er warnte sie vor dem Weg der Toten und starb noch im Sprechen.",
    "When Brego and Baldor sought the Door, an ancient man sat before it, still as stone. He warned them of the way of the Dead and died as he spoke.",
    "buch", `${HDR}, Buch V, Kapitel 3`, oldMan),
  D("gletscher", 3550, 1759, 2, 0.62, 23, 9, 11, "Eis unter dem Dach der Berge", "Ice below the Roof of the Mountains",
    "Zwischen den höchsten Graten taut der Schnee auch im Sommer nicht. Er wird zu Eis, und unter der Zunge rinnt es nach Süden.",
    "Between the highest ridges the snow does not melt even in summer. It turns to ice, and from beneath its tongue the water runs south.",
    "frei", "Frei ergänzt: Der ewige Schnee der Ered Nimrais ist belegt, die Eiszunge nicht", glacier),
  D("karsee", 3366, 1787, 2, 0.46, 9, 7, 20, "Ein See ohne Namen", "A Lake without a Name",
    "Unter der Wand im Westen des Gebirges liegt dunkles Wasser. Kein Weg führt hin, und auf den Karten Gondors fehlt es.",
    "Dark water lies beneath the wall in the west of the range. No road leads here, and the maps of Gondor do not show it.",
    "frei", "Frei ergänzt: Karsee im unbewohnten Westen", corrie),
  D("steinboecke", 3474, 1802, 4, 0.55, 17, 5, 14, "Steinböcke am Grat", "Ibex on the Ridge",
    "Wo kein Mensch mehr geht, ziehen sie von Band zu Band. Hirten aus dem Schwarzgrundtal lesen an ihnen ab, wann der Schnee kommt.",
    "They move from ledge to ledge where no one walks. Herdsmen of the Blackroot Vale read from them when the snow will come.",
    "frei", "Frei ergänzt: Tierwelt des Hochgebirges", ibexes),
];
