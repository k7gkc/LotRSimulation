/**
 * Die Krieger der Heere als Körper. army_layer.js zeichnet davon viele auf einmal, darum sind sie schlichter gebaut als die
 * Reisenden in solid_company.js. Maße in Menschenhöhen: x in Gehrichtung, y nach rechts, z nach oben.
 * Eine Ecke hat 10 Zahlen: Ort, Richtung der Fläche, Farbe und das Bein, zu dem sie gehört (0: keines).
 */

import { C, Model, POINT, hex } from "./solid_company.js";

export const ARMY_POINT = POINT + 1;
const paint = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, hex(v)]));
const T = paint({ robe: "#7a2f26", sand: "#b08a4c", teal: "#35564f", ash: "#4a4a4f", mud: "#5a4431", rustmail: "#6b4a38", navy: "#35506f", sable: "#23282f", hide: "#83766a", hideDark: "#665b51", ivory: "#eee3c4", brass: "#b08b45", troll: "#6f726a", grass: "#4f7a3d" });

class Trooper extends Model {
  constructor(hip = 0.46) { super(); this.legs = []; this.hip = hip; }
  leg(phase, make) { const from = this.data.length; make(this); this.legs.push([from, this.data.length, phase]); return this; }
  verts() {
    const n = this.data.length / POINT, out = new Float32Array(n * ARMY_POINT);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < POINT; k++) out[i * ARMY_POINT + k] = this.data[i * POINT + k];
      out[i * ARMY_POINT + POINT] = this.legs.find(([a, b]) => i * POINT >= a && i * POINT < b)?.[2] ?? 0;
    }
    return out;
  }
}

/** Oberkörper, Kopf, Arme und Waffen. up: Sitzhöhe im Sattel. */
function torso(m, { coat, skin = C.skin, helm, crest, hair, cloak, broad = 1, weapon = "spear", shield, boss = C.gold, flag }, up = 0, back = 0) {
  const b = broad, at = (r) => [r[0] - back, r[1], r[2] + up, r[3] * b, (r[4] ?? r[3]) * b];
  m.skin([[0, 0, 0.34, 0.12, 0.15], [0, 0, 0.56, 0.09, 0.115], [0, 0, 0.78, 0.095, 0.16], [0, 0, 0.84, 0.04]].map(at), coat, 6);
  m.skin([[0.015, 0, 0.83, 0.05], [0.015, 0, 0.91, 0.072, 0.066], [0.01, 0, 1.0, 0.03]].map(at), skin, 5);
  if (hair) m.skin([[-0.03, 0, 0.82, 0.07], [-0.015, 0, 0.93, 0.08], [0, 0, 1.02, 0.02]].map(at), hair, 5);
  if (helm) m.skin([[-0.005, 0, 0.91, 0.088, 0.082], [0, 0, 0.98, 0.075], [0, 0, 1.08, 0.01]].map(at), helm, 5);
  if (crest) m.face([[0.06, 0, 1.02], [-0.02, 0, 1.18], [-0.16, 0, 1.02], [-0.10, 0, 0.92]].map(([x, y, z]) => [x - back, y, z + up]), crest);
  const p = (x, y, z) => [x - back, y * b, z + up];
  for (const s of [-1, 1]) m.rod(p(0, 0.16 * s, 0.77), p(0.17, 0.18 * s, 0.54), 0.045 * b, coat, 0.032 * b, 3);
  if (cloak) { const e = [-0.2, 0.2]; m.face([p(-0.09, e[0] * 0.8, 0.8), p(-0.09, e[1] * 0.8, 0.8), p(-0.24, e[1] * 1.15, up ? 0.3 : 0.12), p(-0.24, e[0] * 1.15, up ? 0.3 : 0.12)], cloak); }
  const hand = (z) => p(0.2, 0.18, z);
  if (flag) {
    m.rod(hand(up ? 0.3 : 0.05), hand(2.5), 0.026, C.wood, 0.02, 3);
    m.face([hand(2.46), hand(1.62), p(-0.72, 0.22, 1.56), p(-0.62, 0.2, 2.38)], flag[0]);
    for (const s of [-1, 1]) m.face([[-0.12, 2.24], [-0.34, 2.02], [-0.12, 1.8], [0.06, 2.02]].map(([x, z]) => p(x, 0.2 + 0.02 * s, z)), flag[1]);
  } else if (weapon === "spear" || weapon === "pike") { const top = weapon === "pike" ? 1.65 : 1.4; m.rod(hand(up ? 0.3 : 0.05), hand(top), 0.02, C.wood, 0.018, 3).rod(hand(top), hand(top + 0.18), 0.04, C.steel, 0.004, 3); }
  else if (weapon === "sword") m.rod(p(0.19, 0.18, 0.54), p(0.42, 0.2, 1.02), 0.032, C.steel, 0.01, 3);
  else if (weapon === "axe") { m.rod(hand(0.3), hand(1.08), 0.022, C.wood, 0.022, 3); m.face([p(0.2, 0.18, 1.06), p(0.4, 0.18, 1.1), p(0.4, 0.18, 0.8), p(0.2, 0.18, 0.88)], C.steel); }
  else if (weapon === "low") m.rod(p(-0.35, 0.2, 0.52), p(1.05, 0.14, 0.66), 0.02, C.wood, 0.018, 3).rod(p(1.05, 0.14, 0.66), p(1.24, 0.13, 0.68), 0.04, C.steel, 0.004, 3);
  if (shield) {
    const [c, tall, wide] = shield, q = (y, z) => p(0.12 - y * 0.55, -0.25 - y * 0.35, 0.56 + z);
    m.face([q(-wide, tall * 0.6), q(0, tall), q(0, -tall), q(-wide, -tall * 0.5)], c).face([q(0, tall), q(wide, tall * 0.6), q(wide, -tall * 0.5), q(0, -tall)], c);
    m.face([[-0.05, 0], [0, 0.08], [0.05, 0], [0, -0.08]].map(([y, z]) => { const [a, d, e] = q(y, z); return [a + 0.03, d - 0.03, e]; }), boss);
  }
  return m;
}

function foot(look) {
  const m = new Trooper(), b = look.broad ?? 1;
  for (const s of [-1, 1]) m.leg(s < 0 ? 1 : 2, (o) => o.rod([0, 0.07 * s * b, 0.46], [0.01, 0.075 * s * b, 0.03], 0.06 * b, look.legs ?? C.boot, 0.045 * b, 4));
  return torso(m, look);
}

const WALK = [1, 2.1, 2.4, 1.3];
function ridden(look, [coat, mane], cloth) {
  const m = new Trooper(0.6), n = 6;
  const ring = ([x, z, w, h], i) => { const e = (i / n) * Math.PI * 2; return [x, Math.cos(e) * w, z + Math.sin(e) * h]; };
  const rows = [[-0.6, 0.7, 0.04, 0.05], [-0.42, 0.68, 0.17, 0.2], [0.28, 0.69, 0.165, 0.2], [0.5, 0.78, 0.05, 0.1]];
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) m.face([ring(rows[k], i), ring(rows[k], i + 1), ring(rows[k + 1], i + 1), ring(rows[k + 1], i)], k === 1 && cloth && i % 3 !== 1 ? cloth : coat);
  m.rod([0.38, 0, 0.76], [0.66, 0, 1.15], 0.115, coat, 0.075, 5).rod([0.62, 0, 1.17], [0.92, 0, 0.98], 0.08, coat, 0.045, 5);
  m.face([[0.3, 0, 0.94], [0.62, 0, 1.3], [0.48, 0, 1.2], [0.18, 0, 0.88]], mane).rod([-0.58, 0, 0.78], [-0.76, 0, 0.34], 0.055, mane, 0.03, 3);
  [[0.33, 1], [0.35, -1], [-0.42, 1], [-0.4, -1]].forEach(([x, s], i) => m.leg(WALK[i], (o) => o.rod([x, 0.1 * s, 0.6], [x, 0.1 * s, 0], 0.062, coat, 0.035, 4)));
  for (const s of [-1, 1]) m.rod([0, 0.1 * s, 0.84], [0.1, 0.22 * s, 0.52], 0.06, look.legs ?? C.boot, 0.04, 3);
  return torso(m, look, 0.44, 0.03);
}

function troll() {
  const m = new Trooper(0.8);
  for (const s of [-1, 1]) m.leg(s < 0 ? 1 : 2, (o) => o.rod([0, 0.2 * s, 0.85], [0.03, 0.24 * s, 0.03], 0.17, T.troll, 0.14, 5));
  m.skin([[0, 0, 0.62, 0.26, 0.32], [0.02, 0, 1.0, 0.27, 0.34], [0.1, 0, 1.45, 0.24, 0.42], [0.16, 0, 1.62, 0.12]], T.troll, 7).skin([[0, 0, 0.5, 0.29, 0.35], [0, 0, 0.86, 0.27, 0.33]], T.mud, 7);
  m.skin([[0.3, 0, 1.44, 0.1], [0.32, 0, 1.58, 0.14], [0.28, 0, 1.72, 0.05]], T.troll, 6);
  for (const s of [-1, 1]) m.rod([0.1, 0.42 * s, 1.45], [0.34, 0.5 * s, 0.8], 0.12, T.troll, 0.1, 5);
  return m.rod([0.34, 0.5, 0.7], [0.75, 0.55, 1.75], 0.06, C.wood, 0.05, 4).rod([0.68, 0.545, 1.55], [0.82, 0.56, 1.95], 0.16, C.iron, 0.15, 5);
}

/** Mûmak mit Turm, dreieinhalb Menschen hoch. */
function mumak() {
  const m = new Trooper(1.5), n = 8;
  const along = (rows, c) => { const at = ([x, z, w, h], i) => { const e = (i / n) * Math.PI * 2; return [x, Math.cos(e) * w, z + Math.sin(e) * h]; }; for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) m.face([at(rows[k], i), at(rows[k], i + 1), at(rows[k + 1], i + 1), at(rows[k + 1], i)], c); };
  [[0.75, 1], [0.8, -1], [-0.85, 1], [-0.8, -1]].forEach(([x, s], i) => m.leg(WALK[i], (o) => o.rod([x, 0.5 * s, 1.5], [x, 0.52 * s, 0], 0.27, T.hideDark, 0.24, 6)));
  along([[-1.5, 1.75, 0.1, 0.2], [-1.25, 1.8, 0.62, 0.7], [-0.3, 1.95, 0.78, 0.82], [0.7, 1.95, 0.7, 0.78], [1.15, 2.05, 0.35, 0.5]], T.hide);
  along([[1.0, 2.1, 0.3, 0.42], [1.35, 2.15, 0.44, 0.52], [1.75, 2.0, 0.24, 0.3], [1.85, 1.95, 0.05, 0.08]], T.hide);
  m.rod([1.75, 0, 1.9], [2.05, 0, 1.0], 0.2, T.hide, 0.12, 6).rod([2.05, 0, 1.0], [2.3, 0, 0.45], 0.12, T.hide, 0.06, 5);
  for (const s of [-1, 1]) {
    m.rod([1.65, 0.28 * s, 1.75], [2.2, 0.5 * s, 1.2], 0.09, T.ivory, 0.07, 5).rod([2.2, 0.5 * s, 1.2], [2.65, 0.4 * s, 1.75], 0.07, T.ivory, 0.01, 5);
    m.face([[1.2, 0.42 * s, 2.45], [0.75, 0.85 * s, 2.3], [0.8, 0.82 * s, 1.6], [1.25, 0.44 * s, 1.75]], T.hideDark);
    m.face([[-0.75, 0.82 * s, 2.35], [0.45, 0.82 * s, 2.35], [0.45, 0.9 * s, 1.3], [-0.75, 0.9 * s, 1.3]], T.robe).face([[-0.75, 0.9 * s, 1.42], [0.45, 0.9 * s, 1.42], [0.45, 0.92 * s, 1.3], [-0.75, 0.92 * s, 1.3]], C.gold);
  }
  const deck = (z, r, c, h) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [-0.15 + a * r, b * r * 0.8]); for (let i = 0; i < 4; i++) { const [a, b] = [q[i], q[(i + 1) % 4]]; m.face([[...a, z], [...b, z], [...b, z + h], [...a, z + h]], c); } m.face(q.map(([x, y]) => [x, y, z + h * 0.6]), C.wood); };
  deck(2.65, 0.62, T.mud, 0.75); deck(3.4, 0.48, C.leather, 0.6);
  m.rod([-0.15, 0, 3.4], [-0.15, 0, 5.0], 0.04, C.wood, 0.03, 4).face([[-0.15, 0, 4.95], [-0.15, 0, 4.45], [-0.95, 0.05, 4.5], [-0.85, 0.05, 4.9]], T.robe);
  for (const [x, y] of [[0.25, 0.3], [-0.5, -0.3], [0.2, -0.25]]) m.put(torso(new Model(), { coat: T.sand, helm: T.robe, weapon: "spear" }), x, y, { z: 3.3 });
  return m;
}

const BAY = [hex("#6d452c"), hex("#2f2219")], DUN = [hex("#c9b48c"), hex("#ece2c6")], RED = [hex("#8f5b38"), hex("#c89a62")], GREY = [hex("#b9b7ae"), hex("#e6e3d8")], DARK = [hex("#453a33"), hex("#241d18")], SNOW = [hex("#e6e2d8"), hex("#f4f1ea")];
const HAND = [C.black, 0.27, 0.14], LONG = [T.sable, 0.25, 0.14], ROUND = [C.mark, 0.17, 0.15], CRUDE = [T.mud, 0.18, 0.15], MOON = [T.ash, 0.22, 0.14], KITE = [T.robe, 0.28, 0.15];
const uruk = (o) => foot({ coat: C.iron, skin: hex("#4a3a30"), helm: C.black, legs: C.black, broad: 1.18, shield: HAND, boss: C.white, ...o });
const orc = (o) => foot({ coat: T.rustmail, skin: C.orc, helm: C.iron, legs: T.mud, broad: 1.08, weapon: "sword", ...o });
const guard = (o) => foot({ coat: T.sable, helm: C.silver, legs: C.iron, shield: LONG, boss: C.white, ...o });
const mark = (o, horse, cloth) => ridden({ coat: C.leather, cloak: C.mark, helm: C.steel, crest: C.fair, shield: ROUND, weapon: "low", ...o }, horse, cloth);
const DEVICE = { isengard: [C.black, C.white], rohan: [T.grass, C.white], gondor: [T.sable, C.white], morgul: [hex("#43524a"), C.ghost], mordor: [T.robe, C.dark], dead: [hex("#7fae90"), C.ghost] };
const EAST = { coat: T.robe, skin: T.brass, helm: T.brass, weapon: "pike", shield: KITE, boss: T.brass };

/** Je Volk mehrere Krieger. _banner: die Fahnenträger. */
const CREWS = {
  isengard: [() => uruk({ weapon: "pike" }), () => uruk({ weapon: "sword" }), () => uruk({ coat: T.ash, helm: C.iron, weapon: "pike", shield: null }), () => uruk({ helm: null, hair: C.dark, weapon: "axe" })],
  morgul: [() => orc({}), () => orc({ coat: T.ash, weapon: "spear", shield: MOON, boss: C.ghost }), () => orc({ coat: T.teal, helm: C.black, weapon: "axe" }), () => orc({ coat: C.leather, helm: null, shield: CRUDE })],
  mordor: [() => orc({}), () => orc({ coat: T.ash, weapon: "spear", shield: CRUDE }), () => foot(EAST), () => foot({ ...EAST, coat: hex("#8f5a2a"), weapon: "spear" }), () => orc({ coat: C.leather, helm: C.black, weapon: "axe" })],
  harad: [() => foot({ coat: T.robe, skin: hex("#8a5f42"), helm: T.sand, shield: [T.sand, 0.18, 0.15] }), () => foot({ coat: T.sand, skin: hex("#8a5f42"), helm: T.robe, weapon: "sword", cloak: T.robe })],
  gondor: [() => guard({}), () => guard({ weapon: "sword", cloak: T.navy }), () => guard({ coat: C.iron, weapon: "pike" }), () => guard({ coat: T.navy, helm: C.steel, shield: [T.navy, 0.25, 0.14] })],
  knight: [() => ridden({ coat: C.steel, cloak: T.navy, helm: C.silver, shield: LONG, boss: C.white, weapon: "spear" }, BAY, T.navy), () => ridden({ coat: C.iron, cloak: T.sable, helm: C.silver, weapon: "spear" }, GREY, T.sable)],
  rohan: [() => mark({}, BAY, C.mark), () => mark({ cloak: C.brown, weapon: "spear" }, DUN, C.gold), () => mark({ coat: C.mark, helm: null, crest: null, hair: C.fair, weapon: "sword" }, RED), () => mark({ cloak: C.moss, helm: C.gold }, GREY, C.mark), () => mark({ weapon: "spear", cloak: T.grass }, DARK), () => mark({ cloak: C.mark, crest: C.white }, SNOW, C.mark)],
  dead: [() => guard({ weapon: "sword", cloak: C.moss }), () => foot({ coat: C.iron, helm: C.steel, weapon: "spear", shield: [C.iron, 0.18, 0.15] }), () => foot({ coat: C.moss, hair: C.hoar, weapon: "axe", cloak: C.iron })],
  troll: [troll], mumak: [mumak],
  isengard_banner: [() => uruk({ flag: DEVICE.isengard })], morgul_banner: [() => orc({ flag: DEVICE.morgul })], mordor_banner: [() => foot({ ...EAST, flag: DEVICE.mordor }), () => orc({ flag: DEVICE.mordor })],
  gondor_banner: [() => guard({ flag: DEVICE.gondor, cloak: T.navy })], dead_banner: [() => guard({ flag: DEVICE.dead })], rohan_banner: [() => mark({ flag: DEVICE.rohan }, SNOW, C.mark), () => mark({ flag: DEVICE.rohan }, BAY, C.gold)],
};

export const crewSize = (kind) => CREWS[kind].length;
export function buildTrooper(kind, i) { const m = CREWS[kind][i](); return { verts: m.verts(), hip: m.hip }; }
/** Halbmesser des Schattens am Boden in Menschenhöhen. */
export const shadeOf = (kind) => (kind === "mumak" ? 1.7 : kind === "troll" ? 0.55 : /^(rohan|knight)/.test(kind) ? 0.62 : 0.3);
