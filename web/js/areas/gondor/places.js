/** Benannte Orte, Bereich Rohan und Gondor. Aufbau und Koordinaten: siehe hires_places.js. */

import { TONE as T, fx, blob, chaikin, stroke, ribbon, lerp } from "../../hires_art.js";
import {
  TAU, either, rect, oval, mirror, shape, line, MAT, ROOF, archRing, opening, flag, domeRing, tower, wall,
  ringWall, house, smoke, tufts, soil, water, pond, waterfall, cliff, clip, crag, nature, column, ruinWall, merlons,
  rubble, path, fence, offset, boat, bridge, ROCK_OF,
} from "../../hires_kit.js";
import { buildMassif } from "../../hires_mountains.js";
import { around, body, facet, gableHouse, lathe, wallRun } from "../../hires_solids.js";
import { bank, drowned, jetty, pavement, quay, shoreY } from "../../hires_harbour.js";
import { TOWNS } from "./towns.js";
import { courtTree, flame, healGarden } from "./draw_gondor.js";
import { caveGlint } from "./draw_rohan.js";
import { folk, mound, simbelmyne } from "./figures.js";
import { stoneAt } from "../../ranges.js";

/** Fels in der Farbe des Hangs an dieser Stelle: cliff() nimmt ihn an und lässt den Fuß in den Hang auslaufen. */
function hillStone(p, x, y) { const s = stoneAt(x, y); if (s) p.stone = { l: T[s.l], d: T[s.d], hi: T[s.hi] }; }

// Uferlinien der Karte in den Einheiten der jeweiligen Zeichnung, siehe hires_harbour.js
const PELARGIR_SHORE = [[-27.1, 13.2], [-24.4, 11.5], [-15.1, 9.4], [-10.3, 6.8], [-6.8, 3.7], [-3.2, 2.4], [0.7, 1.9], [1.8, 0.3], [8.8, -2.1], [11.2, -4.3], [19, -5.4], [21.6, -6.9], [27, -11.2]];
const HARLOND_SHORE = [[-21.4, 6.1], [-15.9, 5.2], [-14.5, 3.4], [-12.5, 2.5], [12.7, 1.1], [18.2, -0.2], [22.3, -2.3], [25, -5]];
const OSGILIATH_WEST = [[-6, -13], [-6.1, -7], [-6.2, -1], [-6.3, 4.4], [-6.6, 8.6], [-6.9, 13]];
const OSGILIATH_EAST = [[2.9, -12.4], [4, -6.4], [4.1, -1], [4.1, 5], [4.1, 9], [4.1, 13]];

function minasTirith(p) {
  // Mindolluin im Westen macht das Gelände, siehe spitze in gebirge/<ordner>/gebirge.js
  tufts(p, -6, 3.4, 30, 5);
  const L = 7;
  const lv = (i) => {
    const f = i / (L - 1);
    return { rx: lerp(19.5, 4.6, Math.pow(f, 0.86)), y: lerp(0, -19.5, f), ry: lerp(6, 1.6, f), h: 2.5 };
  };
  for (let i = L - 1; i >= 0; i--) {
    const { rx, y, ry, h } = lv(i);
    p.on(-y, () => {
    if (i === L - 1) {
      // Zitadelle mit dem Weißen Turm
      house(p, -2.5, y - 0.6, 3.4, 1.8, MAT.white, ROOF.blue, { rh: 1.2, win: 2, door: false });
      house(p, 2.6, y - 0.6, 3.2, 1.6, MAT.white, ROOF.blue, { rh: 1.1, win: 2, door: false });
      tower(p, 0, y - 0.4, 2.5, 8.2, MAT.white, { taper: 0.7, roof: null, win: 3, pointed: true });
      for (const s of [-1, 1]) { p.group(); shape(p, 0, s < 0 ? T.WHITE : T.WHITE_D, [[s * 0.55, y - 8.4], [s * 1.35, y - 8.4], [s * 0.95, y - 10.4]], 0.15); }
      tower(p, 0, y - 8.4, 1.2, 2.6, MAT.white, { taper: 0.75, roof: MAT.white, roofH: 3.8, win: 1, flag: T.INK });
    }
    // Dächer hinter der Mauer, zur nächsten Stufe hin
    const n = Math.round(rx * 0.95);
    p.more(() => p.on(h * 0.55, () => { for (let k = 0; k < n; k++) { const a = Math.PI * (1.07 + (0.86 * (k + 0.5)) / n); house(p, -Math.cos(a) * rx * 0.86, y + Math.sin(a) * ry * 0.76 - h * 0.55, 1.5, 1.6, MAT.white, k % 3 ? MAT.stone : ROOF.blue, { rh: 0.7, win: 1, door: false, gable: k % 2 > 0 }); } }));
    p.on(h * 0.55, () => { for (let k = 0; k < n; k++) {
      const a = Math.PI * (0.07 + (0.86 * (k + 0.5)) / n);
      if (Math.abs(Math.cos(a)) * rx < 1.8) continue;
      const hx = -Math.cos(a) * rx * 0.86, hy = y + Math.sin(a) * ry * 0.72 - h * 0.55; // hinter der Mauer, nur die Dächer schauen darüber
      if (p.rng() < 0.14) tower(p, hx, hy, 0.95, 2.6 + p.rng(), MAT.white, { roof: ROOF.blue, roofH: 1.2, win: 1 });
      else house(p, hx, hy, 1.2 + p.rng() * 0.6, 1.3 + p.rng() * 0.6, MAT.white, p.rng() < 0.3 ? ROOF.blue : MAT.stone, { rh: 0.7, win: 1, door: false, gable: p.rng() < 0.4, lit: p.rng() < 0.6 });
    } });
    const at = ringWall(p, 0, y, rx, ry, h, i === 0 ? MAT.stone : MAT.white, { size: 0.55, n: 26 });
    if (i === L - 1) courtTree(p, 0, y - 0.6); // Brunnenhof mit dem Weißen Baum
    if (i === L - 2) healGarden(p, 4.6, y - 0.8); // Garten der Heiler im sechsten Ring
    // Tore wechseln je Ring die Seite, im untersten Ring steht das Große Tor
    if (i > 0 && i < L - 1) {
      const q = at(Math.PI * (i % 2 ? 0.34 : 0.67));
      p.panel(q[0], q[1], () => { p.group(); opening(p, 0, q[0], q[1], 0.9, 1.6, T.INK, false, T.WHITE_D); }, { front: true, near: 0.6 });
    }
    });
  }
  // Felskiel, der die Stadt teilt
  const t = lv(L - 1), b = lv(0);
  p.group();
  const front = (l) => l.y + l.ry;
  p.more(() => body(p, 0, front(b), (q) => { // von der Seite ein Bug, der aus der Stadt ragt
    const k = 1 / q.g, top = (x, f) => [x, (t.ry - b.ry - 0.6 * f) * k, -t.y + 2.6 + 0.4 * (1 - f)], foot = (x) => [x, 0, x ? 0.6 : 1.2];
    for (const s of [-1, 1]) facet(p, q, 0, [top(0, 0), top(s * 0.9, 1), [s * 2.5, -3 * k, 0], foot(s * 2.5), foot(0)], [s, 0.35, 0.1], MAT.white, 0.3);
  }, { near: 0.8 }));
  p.south(() => {
  shape(p, 0, T.WHITE, [[-0.9, front(t) - 2.6], [0, front(t) - 3], [0, front(b) - 1.2], [-2.5, front(b) - 2.6]], 0.3);
  shape(p, 0, T.WHITE_D, [[0.9, front(t) - 2.6], [0, front(t) - 3], [0, front(b) - 1.2], [2.5, front(b) - 2.6]], 0.3);
  for (let i = 1; i < 14; i++) p.add(2, T.HATCH, rect(-lerp(0.8, 2, i / 14), lerp(front(t) - 2, front(b) - 3, i / 14), lerp(0.4, 1.2, p.rng()), lerp(front(t) - 2, front(b) - 3, i / 14) + 0.1));
  });
  // Großes Tor
  for (const s of [-1, 1]) tower(p, s * 2.5, b.y + b.ry + 0.4, 2, 4.4, MAT.stone, { win: 1 });
  wall(p, -1.7, 1.7, b.y + b.ry + 0.4, 3.4, MAT.stone, { size: 0.5 });
  p.panel(0, b.y + b.ry + 0.4, () => { p.group(); opening(p, 0, 0, b.y + b.ry + 0.4, 1.7, 2.5, T.BARK_D, false, T.INK); }, { front: true, near: 0.5 });
  path(p, [[0, b.y + b.ry + 0.4], [1, 8.2], [4, 9.4], [9, 9.6]], 1.4, 0.8);
}

function osgiliath(p) {
  pavement(p, [[-19, -9], [-7, -11], [-6.6, 11], [-18, 9]]); pavement(p, [[4.6, -11], [17, -8], [18, 9], [5, 12]]);
  tufts(p, -13, 1, 7, 6); tufts(p, 12, 1, 7, 6);
  // Alte Kaimauern an beiden Ufern des Anduin, stellenweise in den Strom gebrochen
  for (const [edge, s] of [[OSGILIATH_WEST, -1], [OSGILIATH_EAST, 1]]) p.flat(() => {
    p.group();
    for (let i = 1; i < edge.length; i++) {
      const [ax, ay] = edge[i - 1], [bx, by] = edge[i];
      if (i === (s < 0 ? 4 : 2)) { rubble(p, (ax + bx) / 2 - s * 0.6, (ay + by) / 2, 1.5, 6); p.group(); continue; }
      shape(p, 0, T.STONE_L, [[ax, ay], [bx, by], [bx + s * 1.5, by], [ax + s * 1.5, ay]], 0.18);
      line(p, 2, T.TOWER_D, [[ax - s * 0.2, ay], [bx - s * 0.2, by]], 0.45, 0.45); line(p, 3, T.FOAM, [[ax - s * 0.65, ay + 0.2], [bx - s * 0.65, by - 0.3]], 0.16, 0.1);
      for (let k = 0.25; k < 1; k += 0.25) line(p, 3, T.STONE, [[ax + (bx - ax) * k, ay + (by - ay) * k], [ax + (bx - ax) * k + s * 1.5, ay + (by - ay) * k]], 0.1, 0.08);
    }
  });
  // Ruinen der alten Hauptstadt, vom Ufer landeinwärts gestaffelt
  ruinWall(p, -19, -10.4, -5, 5, MAT.stone, { arches: 3, pointed: true });
  ruinWall(p, 7.6, 16.6, -5, 5, MAT.stone, { arches: 3, pointed: true, fall: true });
  // Kuppel der Sterne, aufgebrochen
  p.card(-13.5, -3.6, () => {
  p.group();
  const d = domeRing(-13.5, -6.5, 4.4, 5, 16);
  shape(p, 0, T.WHITE, [...d.slice(0, 8), [-13.2, -9.4], [-12.2, -9.9], [-11.6, -8.2], [-10.4, -8.6], [-9.4, -6.5]], 0.3);
  p.add(2, T.WHITE_D, [[-13.2, -9.4], [-12.2, -9.9], [-11.6, -8.2], [-10.4, -8.6], [-9.4, -6.5], [-13, -6.5]]);
  for (const f of [-16.3, -15, -13.7]) line(p, 3, T.HATCH, [[f, -6.6], [f + 0.8, -9.2], [-13.4, -11]], 0.12);
  wall(p, -18.3, -8.8, -3.6, 3, MAT.white, { cren: false });
  p.group(); for (let i = 0; i < 4; i++) opening(p, 0, -16.8 + i * 2.2, -3.7, 1, 2.1, T.INK, false, T.WHITE_D);
  });
  // Die große Brücke setzt auf den Kaimauern auf, die Mitte liegt im Strom
  bridge(p, -8.2, 6, -0.4, 3.6, 5, MAT.stone, { rise: 0.9, gap: [0.35, 0.65] });
  for (const [x, y] of [[-3, 4.4], [-0.6, 5.4], [1.6, 4.2]]) { p.group(); shape(p, 0, T.STONE, [[x - 0.8, y], [x - 0.5, y - 1], [x + 0.4, y - 0.7], [x + 0.9, y + 0.1]], 0.14); drowned(p, x, y + 0.1, 0.8); }
  tower(p, -9.4, 3, 3, 9, MAT.stone, { door: true });
  tower(p, 7.4, 3, 3, 6.2, MAT.stone, { roof: null, door: true });
  ruinWall(p, 6, 8.9, -2.8, 2.6, MAT.stone, { fall: true });
  ruinWall(p, -18, -12.4, 4.4, 3.6, MAT.stone, { arches: 1, ivy: true });
  ruinWall(p, 10.4, 16.4, 4.4, 3.8, MAT.stone, { arches: 2, ivy: true });
  ruinWall(p, -14, -9.4, 9.4, 2.6, MAT.stone, { fall: true, ivy: true }); ruinWall(p, 7.4, 11.6, 9.6, 2.8, MAT.stone, { arches: 1, fall: true });
  rubble(p, 12, 6.4, 4, 10); rubble(p, -13.5, 6.2, 3.4, 9);
}

/** Ein König der Argonath, verwittert: beide heben, wie im Buch, die linke Hand und halten rechts die Axt. */
function gondorKing(p, x) {
  p.card(x, -2.8, () => gondorKingArt(p, x), { still: true, near: 0.4 });
}
/** Der König von der Seite, das Gesicht nach rechts: Mantel im Rücken, Bart und Axt vorn, der Arm ausgestreckt. */
function gondorKingSide(p, x, dir, west) {
  const at = (pts) => pts.map(([dx, y]) => [x + dx * dir, y]), hell = west ? T.STONE_L : T.STONE, dunkel = west ? T.STONE : T.ROCK_M;
  shape(p, 0, dunkel, at([[-0.9, -20.8], [-2.4, -18.4], [-2.8, -11], [-3.6, -2.8], [1.4, -2.8], [0.8, -12], [0.6, -20.4]]), 0.24);
  shape(p, 2, hell, at([[-0.6, -20.6], [-1.1, -14], [-0.9, -8], [-1.2, -2.8], [2.7, -2.8], [2, -10], [1.7, -14.4], [1.9, -18.6], [0.9, -20.8]]), 0.2);
  for (const [a, b] of [[-0.3, -0.5], [0.5, 0.7], [1.2, 1.8]]) line(p, 4, T.HATCH, at([[a, -13], [(a + b) / 2, -8], [b, -3.2]]), 0.2, 0.07);
  shape(p, 4, dunkel, at([[-1.1, -14.4], [1.75, -14.4], [1.8, -13.5], [-1.05, -13.5]]), 0.12);
  line(p, 5, T.BARK_D, at([[2.6, -4.4], [2.4, -19]]), 0.42, 0.36);
  shape(p, 6, T.ROCK_M, at([[2.1, -19.4], [3.3, -20], [3.5, -18.2], [3.1, -16.8], [2.2, -17.6]]), 0.18);
  shape(p, 7, hell, at([[-0.4, -19.8], [-0.7, -17], [0.6, -14.2], [2.4, -13], [2.9, -13.8], [1.4, -15.6], [1, -19.4]]), 0.2);
  shape(p, 9, hell, at([[0.6, -19.8], [2.2, -18.8], [4, -18.9], [4.6, -21.4], [5.4, -21.2], [5, -17.8], [2.2, -17.2], [0.4, -17.8]]), 0.2);
  shape(p, 11, hell, at([[4.6, -21.4], [4.6, -23.8], [5.2, -23.9], [5.5, -22.4], [5.4, -21.2]]), 0.16);
  shape(p, 13, hell, at([[-1.1, -23.6], [-0.9, -21.2], [0.2, -20.8], [1, -21.6], [1.2, -22.2], [1.5, -22.4], [1.15, -23.4]]), 0.16);
  shape(p, 15, hell, at([[0.1, -21.9], [1.1, -21.9], [1.7, -19.4], [1.5, -17.4], [0.8, -19.2]]), 0.14);
  shape(p, 17, dunkel, at([[-1.4, -23.1], [-1.3, -24.8], [-0.6, -25.6], [0.6, -25.6], [1.2, -24.8], [1.35, -23.3]]), 0.18);
  shape(p, 19, hell, at([[-1.3, -24.4], [-1.5, -26.6], [-0.7, -25.5], [0, -27.4], [0.6, -25.6], [1.05, -25.9], [1.3, -25.2], [1.3, -24.4]]), 0.14);
}
/** Der König von hinten: nur der Mantel mit schweren Falten, die Arme und die Krone. Links und rechts sind getauscht, das macht der Raum. */
function gondorKingBack(p, x) {
  const at = (pts) => pts.map(([dx, y]) => [x + dx, y]);
  line(p, 0, T.BARK_D, at([[-3.9, -4.4], [-3.5, -19.2]]), 0.42, 0.36);
  shape(p, 1, T.ROCK_M, at([[-3.5, -19.6], [-5.6, -20.4], [-6, -18.4], [-5.4, -16.8], [-3.5, -17.8]]), 0.18);
  shape(p, 2, T.STONE, at([[2, -20], [3.4, -18.4], [4.6, -16.4], [5.6, -17.2], [5.3, -21.6], [4.2, -21.4], [4.2, -18.6], [3, -20.2]]), 0.2);
  shape(p, 3, T.STONE, at([[4.2, -21.4], [4, -22.6], [4.4, -23.9], [5.4, -23.9], [5.6, -22.4], [5.3, -21.6]]), 0.16);
  shape(p, 5, T.STONE, at([[-1.6, -20.8], [-3.2, -18.6], [-3.5, -11], [-4.2, -2.8], [4.2, -2.8], [3.4, -11], [3.1, -18.8], [1.6, -20.8]]), 0.24);
  p.add(7, T.ROCK_M, at([[-1.6, -20.8], [-3.2, -18.6], [-3.5, -11], [-4.2, -2.8], [-1.4, -2.8], [-1.2, -11], [-0.7, -20.6]]));
  for (const [a, b] of [[-2, -2.9], [-1, -1.4], [0.1, 0.2], [1.2, 1.6], [2.2, 3]]) line(p, 8, T.HATCH, at([[a * 0.7, -19], [a, -11], [b, -3.2]]), 0.26, 0.1);
  shape(p, 9, T.STONE, at([[-1.15, -23.6], [-1.3, -21], [-0.9, -20.2], [0.9, -20.2], [1.3, -21], [1.15, -23.6]]), 0.16);
  shape(p, 11, T.STONE, at([[-1.35, -23.1], [-1.25, -24.8], [-0.6, -25.6], [0.6, -25.6], [1.25, -24.8], [1.35, -23.1]]), 0.18);
  shape(p, 13, T.STONE_L, at([[-1.3, -24.4], [-1.5, -26.6], [-0.7, -25.5], [0, -27.4], [0.6, -25.6], [1.05, -25.9], [1.3, -25.2], [1.3, -24.4]]), 0.14);
}
function gondorKingArt(p, x) {
  const { c, s } = p.stage ?? { c: 1, s: 0 };
  if (c < 0.6) { p.group(); return c > -0.6 ? gondorKingSide(p, x, c < 0 === s < 0 ? 1 : -1, s > 0) : gondorKingBack(p, x); }
  const at = (pts) => pts.map(([dx, y]) => [x + dx, y]);
  p.group(); // Mantel, hinter den Schultern bis zum Sockel
  shape(p, 0, T.STONE, at([[-1.8, -20.8], [-3.2, -18.6], [-3.5, -11], [-4.2, -2.8], [4.2, -2.8], [3.4, -11], [3.1, -18.8], [1.8, -20.8]]), 0.24);
  p.group(); // Gewand
  shape(p, 0, T.STONE_L, at([[-2.3, -19.8], [-1.9, -14], [-2.2, -10], [-2.7, -2.8], [2.7, -2.8], [2.1, -10], [1.8, -14], [2.3, -19.8], [0.9, -20.8], [-0.9, -20.8]]), 0.2);
  p.add(2, T.STONE, at([[0.7, -20.4], [2.3, -19.8], [1.8, -14], [2.1, -10], [2.7, -2.8], [1.2, -2.8], [0.6, -12]]));
  for (const [dx, top] of [[-1.5, -12.6], [-0.5, -12.8], [0.6, -12.4], [1.4, -9]]) line(p, 3, T.HATCH, at([[dx * 0.8, top], [dx * 1.05, -8], [dx * 1.25, -3.2]]), 0.2, 0.07);
  shape(p, 3, T.STONE, at([[-1.95, -14.4], [1.85, -14.4], [1.8, -13.5], [-1.9, -13.5]]), 0.12); // Gürtel
  p.group(); // rechter Arm mit der Axt
  line(p, 0, T.BARK_D, at([[-3.9, -4.4], [-3.5, -19.2]]), 0.42, 0.36);
  shape(p, 1, T.ROCK_M, at([[-3.5, -19.6], [-5.6, -20.4], [-6, -18.4], [-5.4, -16.8], [-3.5, -17.8]]), 0.18);
  shape(p, 2, T.STONE_L, at([[-2.2, -19.8], [-3.3, -17.6], [-4.3, -13.6], [-3.6, -12.8], [-2.4, -13.2], [-2.2, -15.8]]), 0.2);
  p.add(4, T.STONE, at([[-4.1, -13.9], [-3, -14.1], [-2.9, -12.9], [-3.8, -12.7]]));
  p.group(); // linker Arm, die Hand flach zur Warnung erhoben
  shape(p, 0, T.STONE_L, at([[2, -20], [3.4, -18.4], [4.6, -16.4], [5.6, -17.2], [5.3, -21.6], [4.2, -21.4], [4.2, -18.6], [3, -20.2]]), 0.2);
  p.add(1, T.STONE, at([[3.4, -18.4], [4.6, -16.4], [5.6, -17.2], [5, -17.4], [4.6, -17.2]]));
  shape(p, 2, T.STONE_L, at([[4.2, -21.4], [4, -22.6], [4.4, -23.9], [5.4, -23.9], [5.6, -22.4], [5.3, -21.6]]), 0.16);
  for (const dx of [4.55, 4.95]) line(p, 3, T.HATCH, at([[dx, -23.8], [dx + 0.05, -22.6]]), 0.1, 0.06);
  p.group(); // Haupt: Antlitz im Schatten, langer Bart, bröckelnde Helmkrone
  shape(p, 0, T.STONE_L, at([[-1.15, -23.6], [-1.2, -21.6], [-0.6, -20.8], [0.6, -20.8], [1.2, -21.6], [1.15, -23.6]]), 0.16);
  p.add(1, T.SHADOW, at([[-0.95, -23.4], [0.95, -23.4], [0.8, -22.3], [0, -22.7], [-0.8, -22.3]]));
  shape(p, 2, T.STONE_L, at([[-0.9, -21.7], [0, -22.2], [0.9, -21.7], [0.7, -19], [0, -17.2], [-0.7, -19]]), 0.14);
  for (const dx of [-0.35, 0.1, 0.45]) line(p, 3, T.HATCH, at([[dx, -21.4], [dx * 0.6, -18.4]]), 0.09, 0.04);
  shape(p, 4, T.STONE, at([[-1.35, -23.3], [-1.25, -24.8], [-0.6, -25.6], [0.6, -25.6], [1.25, -24.8], [1.35, -23.3]]), 0.18);
  shape(p, 6, T.STONE_L, at([[-1.3, -24.4], [-1.5, -26.6], [-0.7, -25.5], [0, -27.4], [0.6, -25.6], [1.05, -25.9], [1.3, -25.2], [1.3, -24.4]]), 0.14);
  p.group(); // Risse, Moos und Gesträuch: Jahrhunderte ohne Steinmetz
  line(p, 0, T.HATCH, at([[1.3, -18.8], [0.6, -16.8], [1.1, -15.4], [0.5, -13.8]]), 0.12, 0.05);
  line(p, 0, T.HATCH, at([[-1.6, -7.8], [-0.9, -6.4], [-1.4, -4.6]]), 0.12, 0.05);
  for (const [dx, y, r] of [[-2.4, -19.6, 0.5], [2.6, -8.6, 0.45], [-1.8, -3.4, 0.9], [3.2, -3.2, 0.7]]) p.add(1, T.MOSS, blob(x + dx, y, r, r * 0.6, 8, p.rng, 0.3));
}

function argonath(p) {
  p.card(-13, 0, () => cliff(p, [[-20, 4], [-19, -9], [-15, -12], [-9, -10], [-6, -4], [-5, 4]], -11), { rock: true, near: -3 }); // die Schlucht liegt hinter den Königen
  p.card(13, 0, () => cliff(p, [[20, 4], [19, -10], [14, -12], [9, -10], [6, -4], [5, 4]], 13), { rock: true, near: -3 });
  water(p, chaikin([[-3.6, -11], [3.6, -11], [5.6, -3], [8, 6], [-8, 6], [-5.6, -3]], 2), 0, -1, 4.4, 6);
  for (const s of [-1, 1]) {
    const at = (pts) => mirror(pts, s);
    either(p, () => {
    p.group(); // Sockel, aus dem Fels der Schlucht gehauen
    shape(p, 0, T.STONE, at([[5.2, 4], [5.6, 0.4], [6.4, 0], [6.6, -2.8], [14.6, -2.8], [14.9, 0], [15.4, 0.4], [15.8, 4]]));
    p.add(2, T.ROCK_D, at([[5.2, 4], [5.6, 0.4], [6.4, 0], [6.6, -2.8], [8, -2.8], [8, 4]]));
    for (const y of [-1.4, 0.4, 2.2]) p.add(3, T.HATCH, at([[5.8, y], [15.2, y], [15.2, y + 0.12], [5.8, y + 0.12]]));
    }, () => gableHouse(p, s * 10.4, 4, 10, 6.8, { l: T.STONE, d: T.ROCK_D }, { l: T.STONE, d: T.ROCK_D }, { rh: 0, dep: 7, win: 0, door: false, courses: true }));
    gondorKing(p, s * 10.4);
  }
  boat(p, 0.4, 3.4, 0.42);
}

function cityGondor(p, o) {
  if (o.ground) soil(p, 0, 2, 20, 5.4, o.ground); else tufts(p, 0, 2, 20, 5.4);
  if (o.behind) o.behind();
  for (const [x, y, h] of [[-9, -4.6, 6], [9.4, -4.6, 6.4], [-3.4, -5.4, 8], [4.2, -5.6, 7]]) tower(p, x, y, 2.6, h, MAT.white, { roof: o.roof, roofH: 3.4 });
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 7; i++) {
      const x = -12.4 + i * 4 + r * 0.8 + (p.rng() - 0.5), y = -3.4 + r * 2 + (p.rng() - 0.5) * 0.4;
      house(p, x, y, 2.8 + p.rng() * 0.8, 2 + p.rng() * 0.6, MAT.white, p.rng() < 0.65 ? o.roof : ROOF.red, { gable: p.rng() < 0.35, win: 2, door: false, rh: 1.7 });
    }
  }
}

/** Zeichnet f mit eigener Stauchung der Tiefe. Nur gedreht von Belang. */
export function deeper(p, plan, f) {
  const t = p.stage; if (!t) return f();
  const was = t.plan; t.next(); t.plan = plan;
  try { return f(); } finally { t.plan = was; t.next(); }
}

/** Dol Amroth: eine Seefeste aus verwittertem Stein auf dem Vorgebirge, flache Zinnendächer, der Seeturm über der Brandung. */
function dolAmroth(p) {
  const slate = { l: T.STONE, d: T.ROCK_D };
  pond(p, -2, 4, 25, 6.4);
  deeper(p, 0.5, () => { // am Ufer gilt sonst Tiefe 1: Von der Seite stünde die Burg auf einer Scheibe
  p.under(() => cliff(p, [[-19, 4], [-17.5, -3], [-12, -5], [-8, -10], [3, -11.5], [13, -9], [19, -5], [23, 3], [12, 5.6], [-4, 6]], 6));
  p.on(9.2, () => {
  p.more(() => wallRun(p, [[-13.6, -4], [-10, -11.6], [3, -13], [12, -11.4], [14.8, -4.4]], 4.4, MAT.stone, { size: 0.9 })); // die Ringmauer schließt sich nach hinten
  // Palas und Häuser hinter der Ringmauer, niedrig und grau gedeckt
  house(p, -2.5, -11, 9, 4.6, MAT.stone, slate, { rh: 2.2, win: 4, door: false });
  house(p, 6.6, -10, 5.4, 3.4, MAT.stone, slate, { rh: 1.6, win: 2, door: false, gable: true });
  tower(p, -8.4, -9.6, 4.6, 8.6, MAT.stone, { taper: 0.92, roof: null, win: 2 });
  merlons(p, 8, MAT.stone, -10.7, -6.1, -18.2, 0.9);
  tower(p, 1.6, -13.4, 4.4, 9.8, MAT.stone, { taper: 0.86, roof: null, win: 3 });
  merlons(p, 8, MAT.stone, -0.6, 3.8, -23.2, 0.9);
  // Mauerzug in Stufen dem Fels entlang
  wall(p, -13.4, -3, -5, 4.8, MAT.stone, { y1: -7.4, size: 0.9 }); merlons(p, 8, MAT.stone, -13, -3.4, -10.4, 0.8);
  wall(p, -3, 14.6, -7.4, 4.8, MAT.stone, { y1: -5, size: 0.9 }); merlons(p, 8, MAT.stone, -2.6, 14, -11, 0.8);
  for (const [x, y, h] of [[-13.6, -3.6, 7.6], [14.8, -4, 7]]) { tower(p, x, y, 4, h, MAT.stone, { taper: 0.94, roof: null, win: 1 }); merlons(p, 8, MAT.stone, x - 2, x + 2, y - h, 0.8); }
  p.group(); opening(p, 0, -3, -7.2, 2.4, 3, T.INK, true, T.WHITE_D);
  // Seeturm auf der Klippe mit Feuerkorb
  tower(p, 18.4, -3, 3.6, 17, MAT.stone, { taper: 0.74, roof: null, win: 4 });
  p.group(); shape(p, 0, T.STONE_L, rect(16.4, -21, 20.4, -20), 0.14); flame(p, 18.4, -21, 1.1);
  // Banner: weißer Schwan auf Blau
  p.group(); line(p, 0, T.BARK_D, [[1.6, -23.6], [1.6, -30]], 0.3);
  shape(p, 1, T.ROOF_BD, [[1.8, -29.8], [8, -29.2], [7.2, -27.6], [8.2, -26], [1.8, -25.6]], 0.12);
  line(p, 3, T.WHITE, chaikin([[3.2, -27], [4.6, -26.6], [5.6, -27.2], [5.3, -28.4], [6.1, -28.6]], 2, false), 0.42, 0.14);
  p.add(3, T.WHITE, [[3.2, -27.1], [4.2, -28.4], [4.8, -26.9]]); }, 2); });
  // Landseite: der Fels läuft in Geröll und Wiese aus
  tufts(p, 16, 4.4, 8, 2.2); rubble(p, 15, 4.6, 6, 9, MAT.stone);
  nature(p, "bush_1", 20.6, 4.6, 3.4, 2.8); nature(p, "rock_1", 11.4, 6, 3, 2.4);
  // Kai unter der Klippe, vom Land her zugänglich, davor das Schwanenschiff
  bank(p, [[5.9, 5], [6.8, 8], [6.9, 10.6], [5.7, 13.6]], { side: -1, reeds: 0, stones: 8 });
  quay(p, [[-9, 5.4], [-3, 6], [2, 6.4], [6, 7.6]], { face: 1.8, back: [0, -1.5] });
  p.card(-10.8, 14.6, () => { p.group(); // langer flacher Rumpf, der Bug ein schlanker Schwanenhals
  line(p, 0, T.BARK_D, [[-9.8, 13.4], [-9.8, 5.4]], 0.3, 0.2);
  shape(p, 1, T.WHITE_D, chaikin([[-12, 6.4], [-7.7, 6.4], [-7.2, 8.6], [-7.7, 11], [-9.8, 11.5], [-12, 11], [-12.4, 8.6]], 1), 0.13);
  for (const x of [-10.9, -8.7]) line(p, 3, T.STONE, [[x, 6.6], [x - 0.15, 8.8], [x, 11]], 0.1);
  line(p, 4, T.BARK_D, [[-12.5, 6.3], [-7.1, 6.3]], 0.26);
  for (const x of [-14.6, -5.4]) line(p, 0, T.INK, [[-9.8, 5.6], [x, 13]], 0.07);
  shape(p, 5, T.WHITE, chaikin([[-16.6, 12.2], [-15.6, 13.8], [-13, 14.7], [-8.4, 14.7], [-5.8, 13.7], [-3.8, 11.2], [-5.2, 12.1], [-8.4, 13], [-13, 13.1], [-15.4, 12.8]], 1), 0.15);
  p.add(7, T.WHITE_D, [[-15.2, 13.8], [-13, 14.7], [-8.4, 14.7], [-6, 13.7], [-8.4, 14], [-13, 14.1]]);
  line(p, 8, T.STONE, [[-15, 13.2], [-12.6, 13.6], [-8.4, 13.5], [-5.4, 12.6]], 0.1);
  const neck = chaikin([[-15.4, 13.2], [-16.9, 12], [-16.8, 10.4], [-15.8, 9.2], [-15.9, 7.9], [-16.8, 7.6]], 2, false);
  line(p, 5, T.INK, neck, 1.15, 0.62); line(p, 6, T.WHITE, neck, 0.88, 0.4);
  shape(p, 9, T.WHITE, oval(-16.8, 7.8, 0.52, 0.38, 10), 0.1); p.add(11, T.GOLD_D, [[-17.2, 7.6], [-18, 8.3], [-17.1, 8.1]]);
  line(p, 9, T.FOAM, [[-16.6, 14.7], [-10.6, 15.1], [-4.6, 14.6]], 0.22, 0.1); }, { slim: 0.6 });
  // Brandung nur dort, wo der Fels wirklich im Meer steht
  p.south(() => p.group()); for (let i = 0; i < 15; i++) { const u = i / 14, x = -20.6 + u * 12; p.south(() => p.add(0, T.FOAM, blob(x, 4.2 + u * 1.6 + Math.sin(i * 1.7) * 0.5, 0.5 + p.rng() * 0.8, 0.22 + p.rng() * 0.22, 8, p.rng, 0.25))); }
}

/** Pelargir: alter Flusshafen. Kaimauern, Speicher mit dunklen Dächern, der kantige Turm der Númenórer und ein Wald von Masten. */
function pelargir(p) {
  const slate = { l: T.STONE, d: T.ROCK_D }, Y = (x) => shoreY(PELARGIR_SHORE, x);
  const masonry = (x0, x1, back, h) => { // Stadtmauer, steigt mit dem Ufer an
    wall(p, x0, x1, Y(x0) - back, h, MAT.stone, { y1: Y(x1) - back, size: 0.8 });
  };
  pavement(p, [[-24, 11], [-22, 2], [-8, -6], [8, -14], [25, -20], [26, -9], [12, -3], [0, 2], [-12, 8]], T.SAND_D, 0.5);
  // Der Bach kommt von Norden durch die Stadt, die Mauer lässt ihn durch
  masonry(-21, -5.4, 10.4, 3); masonry(0.6, 23, 10.4, 3);
  for (const x of [-21.4, -5, 0.4, 23.4]) { const y = Y(x) - 9.4; tower(p, x, y, 3, 6, MAT.stone, { roof: null, win: 1 }); merlons(p, 8, MAT.stone, x - 1.5, x + 1.5, y - 6, 0.7); }
  const home = (x, up, w, h, i) => house(p, x, Y(x) - up, w, h, MAT.stone, i % 3 ? slate : ROOF.wood, { rh: 1.7, win: 2, door: false, gable: w < 4.6 });
  [[-17.4, 7.4, 4.6, 2.8], [-12.4, 7.8, 5.2, 3.4], [-7.4, 7, 3.8, 2.6], [3.4, 8, 4, 3], [15.6, 7.8, 5.4, 3.4], [20.6, 7.2, 4.4, 2.8], [-19.4, 4.4, 4.2, 2.4], [18.8, 4.2, 4.6, 2.6]].forEach((h, i) => home(...h, i));
  // Turm der Númenórer auf der Ostseite des Bachs
  const ty = Y(9.6) - 5.4, top = ty - 13.6;
  tower(p, 9.6, ty, 6, 12.6, MAT.white, { taper: 0.82, roof: null, win: 3 });
  p.group(); shape(p, 0, T.STONE_L, rect(6.4, top, 12.8, top + 1.4), 0.16); merlons(p, 4, MAT.stone, 6.6, 12.6, top, 1);
  p.group(); line(p, 0, T.BARK_D, [[9.6, top - 0.2], [9.6, top - 4.8]], 0.28); shape(p, 1, T.TOWER_D, [[9.8, top - 4.6], [14.2, top - 4.2], [13, top - 3.2], [14.2, top - 2.2], [9.8, top - 2]], 0.1);
  // Speicher am Kai, jeder auf der Höhe seines Uferstücks
  for (const [x, w] of [[-14.4, 6.6], [-7.6, 5.4], [4, 5.6], [13.4, 6.4]]) {
    const y = Y(x) - 2;
    house(p, x, y, w, 2.6, MAT.stone, ROOF.wood, { rh: 1.9, door: false, win: 0 });
    for (let a = x - w / 2 + 1.1; a < x + w / 2 - 0.6; a += 2) { p.group(); opening(p, 0, a, y, 1.1, 1.7, T.BARK_D, false, T.STONE_L); }
  }
  bank(p, PELARGIR_SHORE.slice(0, 3)); bank(p, PELARGIR_SHORE.slice(-3));
  quay(p, PELARGIR_SHORE.slice(1, -1), { face: 2.1, gaps: [[-3.7, -1.1]] });
  bridge(p, -5, 0.2, Y(-2.4) - 1.6, 2.2, 1, MAT.stone, { rise: 0.7 }); // Kaibrücke über den Bach
  // Stege und Masten dicht an dicht, jedes Schiff liegt an seinem Stück Kai
  for (const x of [-18.6, -10.8, 6.8, 16.2]) jetty(p, x, Y(x) + 1.4, 3.2);
  for (const [x, h] of [[-21.4, 7], [-15.6, 8.4], [-13.2, 7], [-7.6, 8], [2.6, 7.4], [10, 8.6], [13, 7], [19.6, 7.6]]) {
    const y = Y(x) + 3.4;
    p.group();
    line(p, 0, T.BARK_D, [[x, y], [x, y - h]], 0.26); line(p, 0, T.BARK_D, [[x - 1.6, y + 0.6 - h], [x + 1.6, y + 0.2 - h]], 0.2); line(p, 1, T.SAND_D, [[x - 1.4, y + 0.9 - h], [x + 1.4, y + 0.5 - h]], 0.5);
    shape(p, 2, T.BARK, [[x - 2.4, y - 0.6], [x - 1.6, y + 0.8], [x + 1.6, y + 0.8], [x + 2.6, y - 0.8], [x + 1.5, y], [x - 1.3, y]], 0.14);
    line(p, 4, T.FOAM, [[x - 2.4, y + 1.1], [x, y + 0.95], [x + 2.4, y + 1.1]], 0.16, 0.06);
  }
}

function rohanTown(p) {
  tufts(p, 0, 1, 15, 4.8);
  house(p, 0, -1.6, 9, 3, MAT.wood, ROOF.thatch, { rh: 4, win: 4, beams: true, chimney: "smoke" });
  for (let i = 0; i < 6; i++) house(p, -10 + i * 4, 1.4 + (i % 2) * 1.2 - (i === 2 || i === 3 ? 0 : 1), 3.6, 1.8, MAT.wood, ROOF.thatch, { rh: 2, win: 2, gable: i % 3 === 0 });
  fence(p, -13, -2, 4.6, 1.6); fence(p, 2, 13, 4.6, 1.6);
  p.group(); flag(p, 0, -1.6, 4.4, 4, T.DOOR); flag(p, 0, 1.6, 4.4, 4, T.DOOR);
}

function edoras(p) {
  p.group();
  const hill = chaikin([[-19, 3], [-14, -3], [-8, -8.6], [-3, -10.6], [4, -10.6], [9, -8], [15, -2.4], [19, 3], [8, 6], [-8, 6]], 2);
  shape(p, 0, T.HILL_M, hill, 0.35);
  p.add(2, T.HILL_D, clip(hill, 6, -12, 1.5, 7), p.foot);
  p.add(3, T.HILL_L, chaikin([[-14, -2.2], [-8, -7.6], [-3.4, -9.4], [-6, -5], [-10, -1.4]], 2), p.foot);
  // Der Hügel fällt in Stufen ab: Böschungen unter jeder Häuserreihe, rechts im Schatten, Fels am Fuß der Halle
  p.add(3, T.HILL_D, chaikin([[6, -10.4], [9.4, -7.6], [15, -2], [18.6, 2.6], [13, 3.4], [11.4, -0.6], [7.4, -5.4]], 2), p.foot);
  for (const b of [[[-10.6, -5.2], [-6.4, -4], [-3, -4.4]], [[3, -4.2], [7, -3.4], [11, -4.6]], [[-15, -0.8], [-10, 0.8], [-4.6, 0.2]], [[4.4, 0.6], [10, 1.2], [15.4, -0.6]]]) { const c = chaikin(b, 2, false); line(p, 4, T.HILL_D, c.map(([x, y]) => [x, y + 0.45]), 1, 0.4); for (const [i, [x, y]] of c.entries()) if (i % 2) line(p, 5, T.HATCH, [[x, y + 0.2], [x + 0.35, y + 1.1]], 0.14, 0.05); }
  cliff(p, [[-9.6, -7.6], [-8.6, -9.2], [-7.4, -9.6], [-3, -9], [-2.4, -7.8], [-5, -7]], -5); cliff(p, [[9.6, -7.4], [8.8, -9], [7.4, -9.6], [3, -9], [2.6, -7.8], [6, -6.8]], 6);
  path(p, [[0, 6.4], [-4, 3], [5, 0], [-3.6, -3.4], [1.6, -6.4], [0, -9]], 1.7, 0.9);
  // Goldene Halle
  p.on(10.6, () => {
  p.group(); shape(p, 0, T.STONE, [[-7.4, -9], [-6.6, -10.4], [6.6, -10.4], [7.4, -9]]);
  for (let i = 0; i < 3; i++) p.add(2, T.HATCH, rect(-7, -10 + i * 0.4, 7, -9.9 + i * 0.4));
  house(p, 0, -10.4, 11.4, 3.2, MAT.wood, ROOF.gold, { rh: 4.8, win: 6, door: 0 });
  p.group();
  for (const s of [-1, 1]) { // gekreuzte Pferdeköpfe am First
    line(p, 0, T.INK, [[s * 4.2, -18], [s * 5.2, -19.6], [s * 6.2, -19.4]], 0.65, 0.4);
    line(p, 1, T.GOLD, [[s * 4.2, -18], [s * 5.2, -19.6], [s * 6.1, -19.4]], 0.38, 0.2);
  }
  for (let i = 0; i < 6; i++) { const x = -4.8 + i * 1.92; if (Math.abs(x) > 0.5) shape(p, 2, T.GOLD, rect(x - 0.16, -13.4, x + 0.16, -10.4), 0.1); }
  smoke(p, 1, -18.4, 0.9); }, 1.5);
  for (const [x, y, w, g] of [[-9, -5.4, 4, 1], [9, -5, 4.2, 0], [-12, -1.2, 4.2, 0], [-6.6, -1.8, 3.6, 1], [7.6, -0.6, 4, 1], [12.4, -0.4, 4, 0], [-9.6, 2.4, 4, 0], [9.6, 3, 4.2, 0], [-5.2, -5.6, 3, 0], [5.4, -4.4, 3, 1]]) {
    house(p, x, y, w, 1.6, MAT.wood, ROOF.thatch, { rh: 2.1, win: 2, gable: Boolean(g), chimney: p.rng() < 0.4 ? "smoke" : false });
  }
  // Palisade mit Tor
  p.group();
  for (let i = 0; i <= 46; i++) {
    const a = (i / 46) * Math.PI, x = -Math.cos(a) * 18, y = 2.4 + Math.sin(a) * 3.6;
    if (Math.abs(x) < 1.5) continue;
    shape(p, 0, i % 2 ? T.BARK_L : T.BARK, [[x - 0.26, y], [x - 0.26, y - 1.9], [x, y - 2.5], [x + 0.26, y - 1.9], [x + 0.26, y]], 0.13);
  }
  for (const s of [-1, 1]) tower(p, s * 2.3, 6.4, 1.7, 4.4, MAT.wood, { roof: ROOF.thatch, roofH: 1.8, win: 1, flag: T.DOOR });
  // Hügelgräber mit Simbelmynë
  for (const [x, y, rx, ry] of [[-15.6, 8.2, 2.1, 1.6], [-11.2, 7.6, 1.6, 1.2], [11.4, 7.8, 1.8, 1.4], [15.8, 8.3, 2.2, 1.7]]) { mound(p, x, y, rx, ry); simbelmyne(p, x, y, rx, ry, 2); }
}

function helmsDeep(p) {
  // Die drei Gipfel über der Klamm macht das Gelände, siehe spitze in gebirge/<ordner>/gebirge.js
  p.stone = { l: T.ROCK_M, d: T.ROCK_D, hi: T.ROCK_L }; // eine Stufe dunkler als die Mauern, sonst verschwimmt beides
  // Sporne am Fuß der Gipfel: niedrig, ungleich, an ihnen enden Wall und Burg
  const spurs = [[[-17.6, 3.6], [-17, -0.6], [-15.4, -3.2], [-14.2, -7.4], [-11.6, -9.6], [-9, -8], [-7.4, -3], [-8, 4]], [[21, 4.4], [19.6, 0.4], [17.8, -2.6], [16.6, -6.4], [14.4, -9.8], [12.2, -11.2], [10.4, -8.4], [9.4, -3], [10.4, 3.6]]];
  p.south(() => { cliff(p, spurs[0], -13); cliff(p, spurs[1], 14.4); });
  p.more(() => cliff(p, [[10.6, 3.6], [11.4, -0.6], [13, -3.4], [15.4, -4.4], [18, -2.8], [20.4, 0], [22, 3.6]], 15)); // gedreht nur ein niedriger Fels, an dem der Wall endet
  p.panel(4.2, 1, () => { p.group(); // die Klamm: ein Einschnitt, der sich nach hinten verengt
  p.add(0, p.stone?.d ?? T.ROCK_D, [[-3, 2], [-1.6, -5.4], [0.6, -9], [2.4, -13.4], [3.8, -15.4], [4.6, -12.6], [6.8, -9.4], [9.6, -6.4], [11.2, 2]], fx({ foot: { y: 2, len: 4 }, feather: 0.8 }));
  p.add(1, T.INK, [[0.2, -2], [1.2, -6.4], [2.2, -8], [2.7, -11.6], [3.8, -14.8], [4.2, -11.8], [5.6, -9], [6.4, -6], [9, -2]], fx({ a: 0.72, feather: 0.7 }));
  for (const s of [[[-2.4, 1], [-1.2, -5], [0.4, -8], [1.9, -11.8], [1.3, -8], [0.6, -5], [0.2, 1]], [[10.6, 1], [9, -6], [6.6, -9], [4.9, -12], [5.8, -8.4], [7.4, -5], [8.4, 1]]]) p.add(2, p.stone.l, s, fx({ foot: { y: 1, len: 3 } })); // Wände der Klamm
  for (const c of [[[-1.4, -4.6], [0.4, -7.6], [1.8, -11]], [[9.4, -5.6], [7.2, -8.4], [5.2, -11.2]], [[8.6, -2.6], [7.4, -5.4]]]) line(p, 2, T.HATCH, c, 0.3, 0.08);
  opening(p, 3, 5.2, -4.6, 3.4, 4.6, T.INK, false, T.ROCK_M);
  caveGlint(p, 5.2, -4.6); }, { front: true, z: 0, d: 1 }); // die Glitzernden Grotten
  tufts(p, 0, 3.6, 19, 4);
  // Klammwall
  wall(p, -2, 14, 1.4, 6, MAT.stone, { size: 0.9 });
  p.group(); opening(p, 0, 7.4, 1.4, 1.8, 1.7, T.WATER, false, T.ROCK_D);
  water(p, ribbon(chaikin([[7.4, 1.2], [8.4, 3], [5, 5], [6, 7.4]], 2, false), 1.4, 2), 6.6, 4.4, 1, 2, 0.15);
  // Hornburg auf ihrem Felsen
  p.south(() => cliff(p, [[-14, 3.4], [-13, -1.6], [-11.6, -4.4], [-9, -5.4], [-3, -5], [-1, -2.2], [0.2, 3.2]], -5));
  p.more(() => cliff(p, [[-17, 3.4], [-15.4, -2], [-13.2, -5], [-10, -6.2], [-3, -6], [0.4, -3], [2.4, 3.2]], -5)); // breit genug für alle Türme
  p.on(7.4, () => {
  tower(p, -10.4, -4.4, 3, 6.8, MAT.stone, {});
  wall(p, -11.6, -1.8, -4, 4, MAT.stone, {});
  tower(p, -3, -4, 3.2, 7.4, MAT.stone, {});
  tower(p, -7, -6, 4.8, 13.4, MAT.stone, { win: 3, lit: true, flag: T.DOOR });
  p.panel(-6.8, -3.8, () => { p.group(); opening(p, 0, -6.8, -4, 1.7, 2.6, T.BARK_D, false, T.INK); }, { front: true, near: 0.6 }); }, 1);
  // Rampe
  p.panel(-4.6, 4.4, () => { p.group();
  shape(p, 0, T.STONE, [[-7.8, -4], [-5.8, -4], [-1.6, 4.6], [-4.6, 5.2]]);
  p.add(2, T.ROCK_D, [[-5.8, -4], [-1.6, 4.6], [-1.6, 5.4], [-6.2, -3.2]]);
  for (let i = 1; i < 8; i++) p.add(3, T.HATCH, stroke(lerp(-7.8, -4.6, i / 8), lerp(-4, 5.2, i / 8), lerp(-5.8, -1.6, i / 8), lerp(-4, 4.6, i / 8), 0.1)); }, { front: true, near: 0.7 });
}

function orthancArt(p) {
  p.group();
  const by = 0.6;
  shape(p, 0, T.TOWER_M, [[-3.6, by], [-2.7, by - 4], [-2.4, by - 19], [-3, by - 21.4], [3, by - 21.4], [2.4, by - 19], [2.7, by - 4], [3.6, by]], 0.35);
  p.add(2, T.TOWER_D, [[0.7, by], [0.6, by - 21.4], [3, by - 21.4], [2.4, by - 19], [2.7, by - 4], [3.6, by]]);
  for (const x of [-1.5, 0.2, 1.7]) line(p, 3, T.INK, [[x * 1.4, by], [x, by - 5], [x * 0.9, by - 20.8]], 0.28, 0.14);
  p.add(3, T.ASH, [[-3.2, by - 0.4], [-2.4, by - 5], [-2.1, by - 18.6], [-1.8, by - 18.6], [-2, by - 5], [-2.6, by - 0.4]]);
  for (const [x, dx] of [[-2.5, -1], [-0.9, -0.3], [0.9, 0.3], [2.5, 1]]) shape(p, 4, x < 0 ? T.TOWER_M : T.TOWER_D, [[x - 0.6, by - 21.2], [x + 0.6, by - 21.2], [x + dx * 1.1, by - 26.4 + Math.abs(dx)]], 0.25);
  for (const [x, y] of [[-1.1, 7], [1, 10], [-1, 13], [1, 16], [-0.7, 18.6]]) opening(p, 6, x, by - y, 0.42, 1.2, T.WINDOW, true);
  opening(p, 6, 0, by - 2.6, 1.1, 2, T.INK, true, T.ASH);
  for (let i = 0; i < 7; i++) p.add(6, i % 2 ? T.ASH : T.TOWER_D, rect(-0.6 - i * 0.16, by - 2.6 + i * 0.46, 0.6 + i * 0.16, by - 2.1 + i * 0.46));
}
/** Orthanc als Körper: vier Pfeiler mit Rinnen dazwischen, Tor und Treppe nach Süden, über jedem Pfeiler ein Horn. */
function orthancBody(p) {
  const cd = -1.6, ring = (r, z) => { const g = around(r, z, cd, 16); return { z, pts: g.pts.map(([x, d], i) => { const k = [0.8, 1.16, 1.16, 0.8][i % 4]; return [x * k, cd + (d - cd) * k]; }) }; };
  body(p, 0, 0.6, (b) => {
    const tone = ([x, d]) => { const v = x * -0.72 + d * 0.34; return v > 0.5 ? T.ASH : v > 0.02 ? T.TOWER_M : T.TOWER_D; };
    const groove = new Map([[T.ASH, T.TOWER_M], [T.TOWER_M, T.TOWER_D], [T.TOWER_D, T.INK]]);
    lathe(p, b, 0, [ring(3.3, 0), ring(2.5, 4), ring(2.2, 19), ring(2.75, 21.4)], tone, { ink: 0.3, rough: true, each: ({ at, k, i, m }) => {
      if (i % 4 === 3) p.add(3, groove.get(tone(m)), [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], fx({ a: 0.7 })); // Rinne zwischen den Pfeilern
      if (k === 1 && i % 4 === 1) for (const h of i % 8 === 1 ? [0.2, 0.55, 0.88] : [0.38, 0.72]) p.add(4, T.WINDOW, [[-0.2, 0], [-0.2, 0.9], [0, 1.2], [0.2, 0.9], [0.2, 0]].map(([u, v]) => at(0.5 + u / 1.2, h + v / 15)));
    } });
    shape(p, 5, T.TOWER_D, ring(2.75, 0).pts.map((q) => b.at(...q, 21.4)), 0.2);
    const horns = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, d]) => ({ x: x * 1.9, d: cd + d * 1.9, n: [x, d] })).sort((u, v) => b.at(u.x, u.d)[1] - b.at(v.x, v.d)[1]);
    horns.forEach(({ x, d, n }, i) => { // Kante nach außen, zwei Flächen
      const foot = [[x - 0.75, d - 0.75], [x + 0.75, d - 0.75], [x + 0.75, d + 0.75], [x - 0.75, d + 0.75]], tip = [x + n[0] * 0.75, d + n[1] * 0.75, 26.6];
      lathe(p, b, 6 + i * 2, [{ z: 21.2, pts: foot }, { z: 26.6, pts: foot.map(() => [tip[0], tip[1]]) }], tone, { ink: 0.2 });
    });
    if (b.sees([0, 1])) { // Tor und Treppe
      const y = cd + 3;
      shape(p, 16, T.ASH, [[-0.8, 2.4], [-0.8, 4.2], [0, 5.1], [0.8, 4.2], [0.8, 2.4]].map(([u, v]) => b.at(u, y - v * 0.1, v)), 0.14);
      p.add(18, T.INK, [[-0.5, 2.4], [-0.5, 4], [0, 4.7], [0.5, 4], [0.5, 2.4]].map(([u, v]) => b.at(u, y - v * 0.1, v)));
      for (let i = 0; i < 6; i++) { const w = 0.7 + i * 0.12, z = 2.4 - i * 0.45, d = y - 0.2 + i * 0.35; p.add(18 + i, i % 2 ? T.ASH : T.TOWER_D, [b.at(-w, d, z), b.at(w, d, z), b.at(w, d + 0.35, z - 0.45), b.at(-w, d + 0.35, z - 0.45)]); }
    }
  }, { half: 3.6, up: 26 });
}

function isengard(p) {
  soil(p, 0, 0, 20, 8, T.EARTH);
  // hintere Ringhälfte
  p.group();
  const back = Array.from({ length: 23 }, (_, i) => [-Math.cos((i / 22) * Math.PI) * 18.5, -1 - Math.sin((i / 22) * Math.PI) * 6.6]);
  p.south(() => shape(p, 0, T.ROCK_D, back.map(([x, y]) => [x, y - 2.2]).concat(back.slice().reverse())));
  p.group(); p.add(0, T.EARTH, oval(0, -0.6, 17.4, 6.2, 30)); p.add(1, T.HATCH, oval(0, -0.6, 7, 2.4, 24)); p.add(2, T.EARTH, oval(0, -0.6, 6.4, 2.1, 24));
  p.group();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; line(p, 0, T.HATCH, [[Math.cos(a) * 6.6, -0.6 + Math.sin(a) * 2.2], [Math.cos(a) * 16.4, -0.6 + Math.sin(a) * 5.8]], 0.4, 0.55); }
  // Schächte und Schmiedefeuer
  const pits = [[-11, -2.6], [-7.6, 2.4], [-13, 1], [11.4, -2.4], [8.4, 2.5], [13, 1.2], [-5.4, -4.2], [6, -4.3]];
  pits.forEach(([x, y], i) => {
    p.group();
    p.add(0, T.INK, oval(x, y, 1.6, 0.75)); p.add(1, T.LAVA, oval(x, y + 0.12, 1.15, 0.48)); p.add(2, T.LAVA_H, oval(x, y + 0.2, 0.55, 0.22));
    if (i % 3 === 0) smoke(p, x, y - 0.6, 0.7);
    if (i % 3 === 1) { shape(p, 3, T.BARK, [[x - 1.8, y], [x - 0.2, y - 2.8], [x + 0.2, y - 2.8], [x - 1.4, y]], 0.12); shape(p, 3, T.BARK, [[x + 1.8, y], [x + 0.2, y - 2.8], [x - 0.2, y - 2.8], [x + 1.4, y]], 0.12); p.add(5, T.INK, rect(x - 0.05, y - 2.6, x + 0.05, y - 0.2)); }
  });
  // Orthanc: vier verschmolzene Pfeiler mit Hörnern
  either(p, () => orthancArt(p), () => orthancBody(p));
  // vordere Ringhälfte mit Tor
  ringWall(p, 0, 0, 18.8, 6.8, 2.8, MAT.grey, { cren: false, n: 30 });
  for (const s of [-1, 1]) tower(p, s * 2.4, 7.4, 2.2, 5, MAT.grey, {});
  p.panel(0, 7.3, () => { p.group(); opening(p, 0, 0, 7.2, 2.2, 2.9, T.INK, false, T.ROCK_D); }, { near: 0.5, d: 7.3, z: 0 });
}

/** Entthing in Derndingel: Ents, hoch wie junge Bäume und kaum von ihnen zu unterscheiden, im Kreis; am Rand zwei Hobbits. */
function entmoot(p) {
  tufts(p, 0, 1, 19, 7);
  // Ringsum steht der alte Wald: hohe Stämme hinter dem Kreis und an den Seiten, vorn bleibt der Blick frei
  for (const [x, y, w, n] of [[0, -9.4, 21, 3], [-11, -8, 20, 7], [11.4, -8.2, 20, 1], [-20.6, -4.4, 20, 2], [21, -4, 20, 6], [-26, 3, 18, 4], [26.4, 3.4, 18, 0]]) nature(p, `tree_ancient_${n}`, x, y, w, w * 1.3);
  p.group(); p.add(0, T.HILL_D, oval(0, 1.8, 13, 5, 30)); p.add(1, T.GRASS_L, oval(0, 2, 10.4, 3.6, 28));
  const ent = (x, y, h, lean, bark, bark2, leaf) => {
    const q = (dx, dy) => [x + dx * h - lean * dy * h * 0.12, y + dy * h];
    const w = (pts) => pts.map(([a, b]) => q(a, b));
    p.group(); p.add(0, T.SHADOW, oval(x + h * 0.08, y, h * 0.24, h * 0.06));
    for (const d of [-1, 1]) { // Arme wie Äste, mit langen Zweigfingern
      const arm = w([[d * 0.07, -0.66], [d * 0.22, -0.56 - (d > 0 ? 0.06 : 0)], [d * 0.24, -0.38 - (d > 0 ? 0.36 : 0)]]);
      line(p, 0, T.INK, arm, h * 0.085, h * 0.05); line(p, 1, bark, arm, h * 0.055, h * 0.026);
      const end = d > 0 ? [0.24, -0.74] : [-0.24, -0.38];
      for (const [fx2, fy] of [[0.05, -0.07], [0.02, -0.11], [-0.03, -0.09]]) line(p, 2, bark, w([end, [end[0] + d * fx2, end[1] + fy * (d > 0 ? 1 : -0.6)]]), h * 0.018, h * 0.006);
    }
    shape(p, 3, bark, w([[-0.17, 0], [-0.06, -0.1], [-0.09, -0.36], [-0.115, -0.66], [-0.075, -0.8], [-0.085, -0.93], [-0.02, -0.99], [0.075, -0.94], [0.065, -0.8], [0.125, -0.66], [0.08, -0.36], [0.075, -0.1], [0.2, 0], [0.05, -0.02], [0.01, -0.22], [-0.04, -0.02]]), h * 0.014);
    p.add(5, bark2, w([[0.01, -0.97], [0.075, -0.94], [0.065, -0.8], [0.125, -0.66], [0.08, -0.36], [0.075, -0.1], [0.2, 0], [0.05, -0.02], [0.02, -0.3], [0.04, -0.7]]));
    for (const a of [-0.055, -0.015, 0.025]) line(p, 6, T.HATCH, w([[a, -0.62], [a - 0.012, -0.38], [a + 0.008, -0.16]]), h * 0.011);
    line(p, 6, T.INK, w([[-0.062, -0.875], [-0.018, -0.865]]), h * 0.014); line(p, 6, T.INK, w([[0.022, -0.865], [0.064, -0.878]]), h * 0.014); // tiefe Brauenschatten
    for (let i = 0; i < 6; i++) { const a = -0.06 + i * 0.024; line(p, 7, i % 2 ? T.MOSS : T.LEAF_D, w([[a, -0.82], [a * 1.5, -0.66 + (i % 3) * 0.05]]), h * 0.02, h * 0.004); }
    p.group(); for (let i = 0; i < 9; i++) { const a = -0.11 + p.rng() * 0.22, b = -1 - p.rng() * 0.1; line(p, i % 2, i % 2 ? leaf : T.LEAF_D, w([[a * 0.3, -0.95], [a, b]]), h * 0.04, h * 0.008); }
  };
  ent(-4.8, -0.6, 10.4, 0.3, T.BARK, T.BARK_D, T.LEAF_M);
  ent(1, -1.4, 12.6, -0.1, T.BARK_L, T.BARK, T.PINE_M);
  ent(6.6, -0.4, 9.6, -0.5, T.STONE, T.ROCK_D, T.LEAF_L);
  ent(-10, 2.4, 9.2, 0.5, T.BARK_L, T.BARK, T.LEAF_M);
  ent(11, 3, 10.2, -0.6, T.BARK, T.BARK_D, T.PINE_L);
  ent(-5.6, 5.6, 8.4, 0.2, T.STONE, T.ROCK_D, T.LEAF_L);
  folk(p, 3.6, 6, 0.55, T.STONE); folk(p, 5, 6.2, 0.55, T.LEAF_D); // Merry und Pippin
  for (const [x, y, w, n] of [[-22, 12, 15, 5], [22.4, 12.6, 15, 7]]) nature(p, `tree_ancient_${n}`, x, y, w, w * 1.3);
}

/** Stein von Erech: schwarze Kugel auf kahlem Hügel, halb in der Erde. */
function erech(p) {
  p.group();
  const hill = chaikin([[-17, 3], [-10, -2.6], [-4, -5], [4, -5], [10, -2.6], [17, 3], [0, 5]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 5, -6, 2, 6), p.foot); p.add(3, T.HILL_L, chaikin([[-10, -1.8], [-4, -4.4], [1, -4.6], [-4, -2.4]], 2), p.foot);
  p.on(5, () => {
  p.group(); p.add(0, T.SHADOW, oval(0.8, -3.6, 5, 1.1)); p.add(0, T.MIST, oval(0, -8, 7.4, 7)); p.add(1, T.MIST, oval(0, -8, 6, 5.8));
  p.group();
  const ball = domeRing(0, -6, 4.2, 5, 20).concat([[4, -4.6], [2.6, -3.6], [-2.6, -3.6], [-4, -4.6]]);
  shape(p, 0, T.TOWER_M, ball); p.add(2, T.TOWER_D, clip(ball, 1.8, -12, 0.4, -3)); p.add(3, T.ASH, chaikin([[-3, -7.4], [-1.8, -9.8], [-0.6, -10.2], [-1.8, -8]], 2)); }, 1);
  path(p, [[-7, 4], [2, 2], [-3, -0.4], [0, -3.4]], 1.1, 0.6);
  p.group(); for (const [x, y, h] of [[-12, 1.4, 3], [-8, -0.8, 3.6], [8, -0.8, 3.4], [12.4, 1.4, 2.8]]) { shape(p, 0, T.STONE_L, [[x - 0.8, y], [x - 0.5, y - h], [x + 0.4, y - h - 0.3], [x + 0.8, y]], 0.22); p.add(2, T.ROCK_D, [[x + 0.15, y], [x + 0.1, y - h - 0.2], [x + 0.4, y - h - 0.3], [x + 0.8, y]]); }
  nature(p, "dead_tree_1", 15, 3.4, 4, 5.6);
}

/** Amon Hen: Hochsitz des Sehens auf bewaldetem Hügel. */
function amonHen(p) {
  p.group();
  const hill = chaikin([[-17, 3], [-11, -4], [-5, -7.6], [5, -7.8], [11, -4], [17, 3], [0, 5]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 6, -9, 2, 6), p.foot);
  for (const [x, y] of [[-12, -1], [-8.4, -3.6], [9, -3.6], [12.6, -0.6]]) nature(p, "tree_leaf_1", x, y, 5, 7);
  p.on(7.2, () => {
  p.flat(() => { p.add(0, T.INK, oval(0, -6.6, 6.4, 1.7, 24)); p.add(1, T.STONE_L, oval(0, -6.6, 6.1, 1.45, 24)); });
  p.card(0, -6.9, () => {
  shape(p, 0, T.STONE, rect(-2.2, -12.6, 2.2, -7)); p.add(2, T.ROCK_D, rect(0.8, -12.6, 2.2, -7)); shape(p, 3, T.STONE_L, [[-2.6, -8.4], [2.6, -8.4], [3, -6.6], [-3, -6.6]], 0.22);
  for (const s of [-1, 1]) shape(p, 5, s < 0 ? T.STONE_L : T.STONE, rect(s * 2.4 - 0.5, -10, s * 2.4 + 0.5, -6.8), 0.2); });
  p.group(); for (const [x, h] of [[-5.4, 3.4], [-4, 5], [4, 4.2], [5.4, 2]]) column(p, x, -6.2, 0.8, h, MAT.stone); }, 1);
  p.panel(0, 2.6, () => { for (let i = 0; i < 9; i++) shape(p, 7, i % 2 ? T.STONE : T.STONE_L, rect(-1.3 - i * 0.14, -6 + i * 0.95, 1.3 + i * 0.14, -5 + i * 0.95), 0.14); }, { front: true, near: 3 });
  ruinWall(p, -15, -10, 3, 2.8, MAT.stone, { ivy: true }); ruinWall(p, 9, 14, 3.2, 2.6, MAT.stone, { fall: true }); rubble(p, 0, 4, 9, 8);
}

function dunharrow(p) {
  // Terrasse über dem Hargtal: eine Felsstufe, darauf das Firienfeld. Die Berge dahinter macht das Gelände.
  hillStone(p, 3690, 1728);
  p.under(() => cliff(p, [[-24, 3.4], [-21, 0.6], [-18.4, -1.4], [-16.8, -5.4], [-13.6, -7.2], [-7, -7], [0, -7.6], [7, -7], [13.4, -7.4], [17, -5], [19.6, -2.2], [24, -0.4], [26, 3.4]], 4));
  p.more(() => p.on(6.5, () => p.flat(() => p.add(0, T.GRASS, blob(0, -7.6, 12.6, 2.7, 26, p.rng, 0.16), fx({ feather: 1 }))))); // das Firienfeld liegt oben auf der Stufe
  p.on(7.4, () => { p.south(() => p.add(0, T.GRASS, chaikin([[-16.6, -6], [-12, -9.8], [-4, -12], [6, -12.2], [14, -10], [17.4, -5.4], [12.6, -6.8], [6, -6.4], [-1, -7], [-7, -6.4], [-13, -6.6]], 2), fx({ feather: 1.4 })));
  for (const [x, y, r] of [[-7, -8.4, 0], [-3.4, -8.8, 1], [0.4, -9, 0], [4.4, -8.6, 1], [8, -8.2, 0]]) house(p, x, y, 2, 0.5, MAT.white, r ? ROOF.green : MAT.white, { gable: true, rh: 1.8, win: 0, door: 0 }); }, 2);
  p.panel(0, 1, () => { path(p, [[-11, 4], [11, 2], [-9, -0.4], [9, -2.6], [-6, -4.6], [5, -6.4], [0, -8]], 1.2, 0.6);
  p.group(); for (const [x, y] of [[11.6, 2], [-9.8, -0.6], [9.8, -3], [-6.8, -5]]) { shape(p, 0, T.STONE, chaikin([[x - 0.7, y], [x - 0.6, y - 1.6], [x - 0.3, y - 2.5], [x + 0.3, y - 2.5], [x + 0.6, y - 1.6], [x + 0.7, y]], 1), 0.18); } }, { front: true, near: 0.5, d: 1, z: 0 });
}

/** Das Dunkle Tor: eine Schlucht im Fuß des Dwimorbergs, davor die Reihe der Steine. */
function ghostGate(p) {
  const dim = (tone, ring, a) => p.add(1, tone, ring, fx({ soft: true, a }));
  p.stone = { l: T.ROCK_D, d: T.MORD_M, hi: T.ROCK_M };
  // Schlucht im Fuß des Berges: zwei niedrige Felsnasen, dahinter steigt das Gelände von selbst an
  p.more(() => { for (const [x, y, w, h] of [[-9, 1.4, 11, 5.4], [8.4, 1, 10, 4.8], [-1, -3, 12, 6.4]]) cliff(p, [[x - w / 2, y], [x - w * 0.42, y - h * 0.5], [x - w * 0.2, y - h * 0.9], [x + w * 0.12, y - h], [x + w * 0.36, y - h * 0.62], [x + w / 2, y]], x + w * 0.1); }); // gedreht nur Felsblöcke am Fuß, der Berg ist Gelände
  p.south(() => { p.group(); p.add(0, T.HATCH, blob(0, -11.4, 11, 8.4, 26, p.rng, 0.14), fx({ feather: 4, a: 0.72 })); // dunkler Hang statt der hellen Lichtung um den Ort
  p.group(); p.add(0, T.INK, [[-5.8, 3], [-5, -5], [-3, -10.4], [-0.6, -14.6], [1.6, -11.4], [4.4, -6.4], [5.6, 3]], fx({ feather: 0.7 })); });
  p.south(() => cliff(p, [[-19, 3.8], [-16.4, 0.4], [-13.4, -2.4], [-11, -6.6], [-7.8, -9.4], [-5.4, -13], [-3.4, -10.8], [-3, -6.4], [-4.4, -3], [-4.8, 3.2]], -8.6));
  p.south(() => cliff(p, [[20, 3.8], [16.6, 1], [14.4, -3], [10.6, -5.4], [8.2, -9.2], [5, -11.4], [2.8, -9.6], [2.8, -6], [4.4, -3], [4.8, 3.2]], 7));
  p.panel(0, 2.6, () => { p.group(); // Tor aus drei Blöcken, dahinter nur fahler Schein
  shape(p, 0, T.ROCK_D, [[-3.9, 2.4], [-3.5, -7.4], [-2, -7.4], [-2.2, 2.4]], 0.24); shape(p, 0, T.MORD_M, [[2.2, 2.4], [2, -7.4], [3.5, -7.4], [3.9, 2.4]], 0.24);
  shape(p, 2, T.ROCK_D, [[-4.5, -7], [-4.2, -9.4], [0.2, -10.2], [4.3, -9.2], [4.5, -7]], 0.24); p.add(4, T.ROCK_M, [[-4.1, -8.8], [0.2, -9.8], [4, -8.8], [0.2, -9.2]]);
  p.add(4, T.INK, [[-2.2, 2.4], [-2, -7], [2, -7], [2.2, 2.4]]);
  for (let i = 0; i < 6; i++) p.add(5, T.GHOST_D, stroke(-2.9 + i * 1.16, -8.7, -2.6 + i * 1.16, -7.7, 0.16, 0.08));
  p.group(); dim(T.GHOST, oval(0, -1.4, 2.8, 4.4, 18), 0.6); dim(T.GHOST_D, oval(0, 2.8, 9, 1.9, 20), 0.6);
  p.group(); // Schatten, die aus dem Tor treten: ohne Gesicht, nach unten vergehend
  const fade = fx({ a: 0.72, foot: { y: 3.6, len: 4 } });
  for (const [x, y, s] of [[-1.1, 1.8, 0.8], [1, 2, 0.84], [0, 3.4, 1.05]]) {
    p.add(0, T.GHOST, chaikin([[x - 1.05 * s, y], [x - 0.8 * s, y - 2.4 * s], [x - 0.42 * s, y - 3.4 * s], [x, y - 3.9 * s], [x + 0.42 * s, y - 3.4 * s], [x + 0.8 * s, y - 2.4 * s], [x + 1.05 * s, y]], 1), fade);
    line(p, 1, T.GHOST, [[x + 0.95 * s, y], [x + 1.05 * s, y - 5.4 * s]], 0.14);
  } }, { front: true, near: 0.5 });
  p.group(); // die Steine am Weg, alt und schief
  for (const [i, k] of [0, 0.3, 0.62, 1].entries()) for (const s of [-1, 1]) {
    const x = s * lerp(3.6, 9.6, k), y = lerp(2.8, 6, k), h = lerp(1.8, 3.4, k) * (0.8 + p.rng() * 0.4), w = h * 0.3, t = (p.rng() - 0.5) * 0.8;
    shape(p, i * 3, s < 0 ? T.STONE : T.ROCK_M, [[x - w, y], [x - w * 0.9 + t, y - h * 0.8], [x - w * 0.1 + t, y - h], [x + w * 0.8 + t, y - h * 0.86], [x + w, y]], 0.2);
    p.add(i * 3 + 2, T.ROCK_D, [[x + w * 0.2, y], [x + w * 0.2 + t, y - h * 0.9], [x + w * 0.8 + t, y - h * 0.86], [x + w, y]]);
  }
  nature(p, "dead_tree_1", -14, 4.4, 4.2, 6.2); nature(p, "dead_tree_2", 14, 4.6, 3.8, 5.6);
}

function hennethAnnun(p) {
  cliff(p, [[-17, 3], [-16, -8], [-12, -14], [-4, -17], [5, -16.6], [12, -13], [16, -7], [17, 3]], 5);
  p.group(); opening(p, 0, 0, 1.6, 11, 12, T.INK, false, T.ROCK_D);
  // Zuflucht hinter dem Wasser
  p.group(); for (const x of [-4, 4]) { p.add(0, T.GLOW, oval(x, -1.6, 1.5, 1.5)); p.add(1, T.LAVA, [[x - 0.3, -1], [x, -2.4], [x + 0.3, -1]]); p.add(2, T.LAVA_H, [[x - 0.15, -1], [x, -1.8], [x + 0.15, -1]]); }
  waterfall(p, 0, -14, 3, 5.6);
  pond(p, 0, 4.4, 14, 3.6);
  p.group(); for (let i = 0; i < 12; i++) p.add(0, T.FOAM, blob(-4.4 + p.rng() * 8.8, 2.8 + p.rng() * 1.6, 0.5 + p.rng() * 0.6, 0.3, 9, p.rng, 0.12));
  for (const [x, y, w] of [[-13.4, 3.6, 5], [13.4, 3.6, 5], [-9, -11.6, 4.6], [9.6, -12, 4.6], [-16, -4.4, 4], [15.4, -4, 4]]) nature(p, x < 0 ? "tree_leaf_1" : "tree_pine_1", x, y, w, w * 1.4);
  for (const x of [-9.4, -7.6, 8.4]) nature(p, "bush_1", x, 4.4, 3, 2.6);
}

/** Lange Felsinsel in Form eines Schiffes: der Bug steht gegen den Strom, die Festung sitzt mittschiffs. */
function cairAndros(p) {
  water(p, [], 0, 0, 1, 1); // keine eigene Wasserfläche, siehe shore.js
  const hull = chaikin([[-1.4, -24], [1.6, -19], [5.6, -12], [8.6, -3], [9, 6], [7.4, 14], [4.4, 20], [2, 20.6], [-2.6, 15], [-6.4, 7], [-7.6, -2], [-6, -11], [-3.4, -19]], 2);
  p.flat(() => { p.group(); // Brandung, Felssockel, Wiese
  p.add(0, T.WATER_L, offset(hull, 1.1), fx({ a: 0.55, feather: 1 }));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(p, 1, T.FOAM, [[-1.4 + s * (0.8 + i * 1.1), -25 + i * 1.6], [-1.2 + s * (3.6 + i * 1.2), -19 + i * 2.2], [-0.6 + s * (6 + i), -13 + i * 2.6]], 0.28, 0.06);
  });
  p.more(() => p.shelf(hull, 2.2, T.ROCK_M, T.HILL_D));
  p.south(() => { shape(p, 2, T.ROCK_M, hull.map(([x, y]) => [x, y + 2.2]), 0.3);
  p.add(4, T.ROCK_D, clip(hull.map(([x, y]) => [x, y + 2.2]), 2, 24, 0, -24));
  for (let i = 0; i < hull.length; i += 2) { const [x, y] = hull[i]; if (y > -12) line(p, 5, T.HATCH, [[x, y - 0.4], [x + 0.2, y + 1.9]], 0.2, 0.08); }
  }); p.flat(() => { p.add(6, T.HILL_D, hull); p.add(7, T.HILL_M, offset(hull, -0.7).map(([x, y]) => [x - 0.3, y - 0.2])); });
  cliff(p, [[-3.4, -16.4], [-2.4, -21.6], [-1.2, -26.4], [0.2, -22.6], [2.4, -19], [3.4, -15.6], [0, -14.6]], -0.6); // Bug
  cliff(p, [[-5.2, -11.6], [-4.4, -15.4], [-2.6, -17.6], [-0.6, -15], [1.6, -16.2], [4.6, -11.8], [0, -10.6]], -1.6);
  for (const [x, y, h] of [[3.6, -9.6, 5], [-4.4, -8.4, 4.6], [5.8, -6, 4.4]]) nature(p, "tree_leaf_1", x, y, h * 0.8, h);
  path(p, [[0.6, 5], [1.6, 9], [4.4, 11.4], [8, 11.6]], 0.8, 0.6);
  // Festung: hintere Türme, Bergfried, Mauer mit Tor
  for (const x of [-4.4, 5.6]) tower(p, x, -4.6, 1.9, 4.6, MAT.white, {});
  tower(p, 0.6, -1.6, 3, 8.4, MAT.white, { lit: true, flag: T.INK });
  wall(p, -5.6, 6.8, 3.4, 2.8, MAT.white, {});
  for (const x of [-5.6, 6.8]) tower(p, x, 3.8, 2, 4.8, MAT.white, {});
  p.panel(0.6, 3.4, () => { p.group(); opening(p, 0, 0.6, 3.4, 1.4, 1.9, T.BARK_D, false, T.WHITE_D); }, { front: true, near: 0.4 });
  for (const [x, y, h] of [[-3.6, 10, 5], [5.4, 9, 4.6], [-0.6, 14, 5.2], [3.8, 15.6, 5], [1.8, 19, 4]]) nature(p, "tree_leaf_2", x, y, h * 0.8, h); // Heck
  p.flat(() => { p.group(); shape(p, 0, T.BARK, [[7.6, 11], [12.6, 11.4], [12.6, 12.2], [7.6, 12]], 0.16); }); p.south(() => { for (const x of [9.4, 12.2]) line(p, 0, T.BARK_D, [[x, 11.6], [x, 13.4]], 0.4); }); // Steg
  boat(p, 13, 14.6, 0.42);
  for (const [x, y] of [[-4.6, -21], [2.6, -23.4], [-8.4, -13]]) { p.group(); shape(p, 0, T.ROCK_M, blob(x, y, 0.8, 0.55, 8, p.rng, 0.25), 0.18); line(p, 2, T.FOAM, [[x - 1.3, y + 0.6], [x, y + 0.8], [x + 1.3, y + 0.5]], 0.2, 0.06); }
}

/** Eorls Hügel: der große Grabhügel im Norden mit verwittertem Stein, ringsum kleinere Hügel. */
function eorlsMound(p) {
  mound(p, 0, 0.6, 19, 9.4);
  p.group(); const stone = [[-1.5, -7.4], [-1.3, -11.6], [-0.6, -13.8], [0.5, -13.2], [1.3, -11.8], [1.7, -7.2]];
  shape(p, 0, T.STONE_L, stone, 0.2); p.add(2, T.STONE, [[0.5, -13.2], [1.3, -11.8], [1.7, -7.2], [0.5, -7.3]]);
  for (const y of [-11.4, -10.2, -9]) line(p, 3, T.HATCH, [[-0.8, y], [-0.1, y - 0.4], [0.5, y]], 0.14);
  p.add(3, T.MOSS, blob(-0.8, -8, 0.9, 0.8, 8, p.rng, 0.3));
  simbelmyne(p, 0, 0.6, 19, 9.4, 11);
  for (const [x, y, rx, ry] of [[-17.6, 3.4, 6.4, 3.4], [-6.6, 4.8, 5, 2.7], [8.4, 4.4, 5.8, 3], [18, 2.8, 5.2, 2.9]]) { mound(p, x, y, rx, ry); simbelmyne(p, x, y, rx, ry, 3); }
  tufts(p, 0, 6, 21, 2);
}

/** Der Landeplatz Harlond: hohe Kaimauer am Anduin, dahinter drei Lagerhallen und ein Kran. */
function harlond(p) {
  const Y = (x) => shoreY(HARLOND_SHORE, x);
  pavement(p, [[-18, 4], [-16, -5], [12, -5], [20, -4], [18, 0], [0, 1.4]], T.SAND_D, 0.55);
  const hallAt = (x, w, h, rh) => { // lange Halle mit dem Giebel zum Fluss, großes Tor, Ladeluke
    const y = Y(x) - 2;
    p.group();
    shape(p, 0, T.STONE_L, rect(x - w / 2, y - h, x + w / 2, y), 0.2);
    p.add(2, T.STONE, rect(x + w * 0.2, y - h, x + w / 2, y));
    shape(p, 3, T.ROCK_M, [[x - w / 2 - 0.5, y - h + 0.2], [x, y - h - rh], [x + w / 2 + 0.5, y - h + 0.2]], 0.22);
    p.add(5, T.ROCK_D, [[x, y - h - rh], [x + w / 2 + 0.5, y - h + 0.2], [x + w * 0.1, y - h + 0.2]]);
    opening(p, 6, x, y, w * 0.42, h * 0.66, T.BARK_D, true, T.STONE);
    p.add(9, T.INK, rect(x - 0.6, y - h - rh * 0.42, x + 0.6, y - h - rh * 0.42 + 1.1));
  };
  hallAt(-10, 6.6, 3.8, 3); hallAt(-2.6, 6.6, 4.2, 3.2); hallAt(4.6, 6, 3.6, 2.8);
  bank(p, HARLOND_SHORE.slice(0, 3), { reeds: 5, stones: 6 }); bank(p, HARLOND_SHORE.slice(-3), { reeds: 4, stones: 7 });
  quay(p, HARLOND_SHORE.slice(1, -1), { face: 2.2, back: [0, -1.4] });
  const k = Y(11.6) - 0.6;
  p.group(); // Kran mit Ballen am Seil
  line(p, 0, T.BARK_D, [[11.6, k], [11.6, k - 8]], 0.75); line(p, 1, T.BARK_D, [[11.4, k - 7.6], [15.4, k - 6.4]], 0.5); line(p, 1, T.BARK_D, [[11.6, k - 5], [14, k - 6.8]], 0.3);
  line(p, 2, T.INK, [[15.2, k - 6.4], [15.2, k - 1.6]], 0.14); shape(p, 3, T.SAND, rect(14.2, k - 1.6, 16.2, k), 0.16); line(p, 4, T.BARK_D, [[15.2, k - 1.6], [15.2, k]], 0.14);
  p.group(); for (let i = 0; i < 4; i++) shape(p, i, i % 2 ? T.WHITE_D : T.STONE_L, rect(0.4 + i * 0.7, Y(1) + i * 0.6, 3.8, Y(1) + 0.6 + i * 0.6), 0.1); // Treppe zum Wasser
  for (const x of [-12, -6.4, 7.6, 18]) { const y = Y(x); p.group(); shape(p, 0, T.BARK_D, rect(x - 0.35, y - 1.4, x + 0.35, y - 0.2), 0.14); line(p, 2, T.SAND, [[x - 0.55, y - 0.9], [x + 0.55, y - 0.9]], 0.2); } // Poller
  p.group(); for (const [x, up] of [[-14, 1], [-12.8, 0.8], [0.2, 1.4], [8.8, 1]]) { const y = Y(x) - up; shape(p, 0, T.BARK, oval(x, y - 0.4, 0.6, 0.72, 10), 0.12); line(p, 2, T.BARK_D, [[x - 0.6, y - 0.4], [x + 0.6, y - 0.4]], 0.14); }
  folk(p, 9.6, Y(9.6) - 0.4, 0.75, T.LEAF_D);
  jetty(p, -4.4, Y(-4.4) + 1.6, 2.6, 1.2);
  boat(p, -8.6, Y(-8.6) + 4.4, 0.85, T.SAND); boat(p, 9, Y(9) + 4.6, 0.95, T.WHITE_D);
}

/** Schlüssel: Bild aus dem Export oder englischer Name eines Ortes, der sonst eine Standard-Zeichnung hätte. */
export const PLACES = {
  landmark_minas_tirith: { draw: minasTirith, plan: 0.32, scale: 0.85, up: 49, down: 9 },
  landmark_osgiliath: { draw: osgiliath, scale: 0.58, up: 14, down: 7 },
  landmark_argonath: { draw: argonath, scale: 0.8, up: 29, down: 7 },
  landmark_dol_amroth: { draw: dolAmroth, scale: 0.85, up: 32, down: 10 },
  landmark_pelargir: { draw: pelargir, scale: 0.85, up: 21, down: 10 },
  landmark_edoras: { draw: edoras, scale: 0.95, up: 21, down: 9 },
  landmark_helms_deep: { draw: helmsDeep, scale: 0.95, up: 36, down: 8 },
  landmark_isengard: { draw: isengard, scale: 0.9, up: 27, down: 9 },
  landmark_ghost_pass: { draw: ghostGate, scale: 0.7, up: 25, down: 7 },
  closeup_entmoot: { draw: entmoot, scale: 0.8, up: 34, down: 13, half: 33 },
  icon_ruin: { draw: eorlsMound, scale: 0.6, up: 15, down: 5 },
  icon_harbor_ship: { draw: harlond, scale: 0.55, up: 9, down: 9 },
  closeup_henneth_annun: { rocky: true, draw: hennethAnnun, scale: 0.55, up: 18, down: 8 },
  "Aldburg": { draw: rohanTown, scale: 0.62, up: 14, down: 6 },
  "Dunharrow": { draw: dunharrow, scale: 0.62, up: 13, down: 6 },
  "Erech": { draw: erech, scale: 0.62, up: 13, down: 6 },
  "Amon Hen": { draw: amonHen, scale: 0.62, up: 13, down: 6 },
  "Cair Andros": { draw: cairAndros, scale: 0.55, up: 15, down: 24 },
  ...TOWNS,
};

export { SMALL } from "./villages.js";
