/** Bauten und Orte der Eisenberge: Tore, Bergbau, Wege, Wasser. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { archBridge } from "../../hires_solids.js";
import { anWand, block, boden, fels, kiefer, lore, nische, pfad, pony, rauch, rost, schatten, staub, stein, stufen, sturz, zwerg } from "./motive_teile.js";

/** Feste Unruhe, damit benachbarte Sohlen der Grube zueinander passen. */
const WURF = [0.2, 0.9, 0.4, 0.7, 0.1, 0.6, 0.95, 0.3, 0.8, 0.5, 0.05];
const HAUCH_A = fx({ feather: 0.4, a: 0.3 }), HAUCH_B = fx({ feather: 0.4, a: 0.6 });
const SCHNITT = fx({ feather: 0.2, a: 0.6 });
const GLUT = fx({ soft: true, a: 0.7 }), DURCH = fx({ a: 0.5 }), NASS = fx({ feather: 0.35, a: 0.8 }), ROT = fx({ feather: 0.4, a: 0.38 });

/** Großes Tor: Stirnwand aus dem Fels gehauen, sechs Pfeiler, Treppe, Wachen. */
function grossesTor(p) {
  anWand(p, 0, 0, () => {
  nische(p, 0, 0.2, 7.6, 10.6, 8);
  // geglättete Stirnwand mit gestuftem Rand
  p.group();
  const stirn = [[-7.4, 0], [-7.1, -5.6], [-5.6, -5.7], [-5.5, -8], [-3.7, -8.1], [-3.6, -10.2], [3.6, -10.2], [3.7, -8.1], [5.5, -8], [5.6, -5.7], [7.1, -5.6], [7.4, 0]];
  shape(p, 0, T.STONE, stirn, 0.2);
  p.add(2, T.HATCH, [[2.6, 0], [2.4, -10.2], [3.6, -10.2], [3.7, -8.1], [5.5, -8], [5.6, -5.7], [7.1, -5.6], [7.4, 0]]);
  for (const [a, b, y] of [[-7.1, -5.6, -5.6], [-5.5, -3.7, -8], [-3.6, 3.6, -10.2], [3.7, 5.5, -8], [5.6, 7.1, -5.6]]) p.add(3, T.STONE_L, rect(a, y - 0.05, b, y + 0.38));
  for (let i = 0; i < 22; i++) { const x = (p.rng() - 0.5) * 12, y = -0.5 - p.rng() * (Math.abs(x) > 5.4 ? 4.6 : 7); p.add(3, T.HATCH, rect(x, y, x + 0.8, y + 0.08)); }
  // Winkelband
  for (let i = 0; i < 10; i++) line(p, 4, T.GOLD_D, [[-3.2 + i * 0.64, -9], [-2.88 + i * 0.64, -9.5], [-2.56 + i * 0.64, -9]], 0.12);
  // Pfeiler
  p.group();
  for (const x of [-6.2, -4.5, -2.9, 2.9, 4.5, 6.2]) { const h = Math.abs(x) > 6 ? 5 : Math.abs(x) > 4 ? 6.6 : 7.8; block(p, 0, x, 0, 0.86, h); block(p, 3, x, 0, 1.24, 0.55); block(p, 3, x, -h + 0.45, 1.24, 0.5); }
  staub(p, stirn);
  p.group(); rost(p, 0, -5, -7.6, 1.6, 3.6); rost(p, 0, 4.7, -7.4, 1.4, 3); rost(p, 0, 0, -9.7, 4, 2, T.ROOF_R);
  sturz(p, 0, 0, 3.1, 5.2, { licht: T.WINDOW, tor: true, stufen: 3 });
  stufen(p, 0, 0, 6.2, 6, 0.36);
  });
  for (const x of [-4.3, 4.3]) { p.group(); block(p, 0, x, 1.3, 1.1, 0.9); p.add(4, T.LAVA_H, blob(x, 0.1, 0.34, 0.5, 8, p.rng, 0.2)); p.add(3, T.GLOW, oval(x, 0.1, 1.5, 1.4, 14), GLUT); }
  pfad(p, [[0, 2], [0.6, 4.2], [-1.4, 6.4], [-0.6, 8.6]], 3.6, 1.2);
  zwerg(p, -2.6, 2.3, 2.8, 1, { geraet: "speer", rock: T.ASH, haar: T.THATCH_D }); zwerg(p, 2.7, 2.4, 2.75, -1, { geraet: "speer", rock: T.ASH });
  zwerg(p, 0.9, 4.6, 2.7, -1, { last: true, rock: T.ROOF_BD, arm: [0.2, -0.36] });
}

/** Quelle des Carnen: Das Wasser tritt aus einer Kluft und färbt die Sinterstufen rot. */
function carnenQuelle(p) {
  const [hell, , dunkel] = fels(p);
  p.group(); // feuchter, rostiger Grund unter der Felsbank, nach unten schmaler
  p.flat(() => { p.add(0, T.ROOF_RD, blob(0.4, 0.6, 4.6, 1.9, 20, p.rng, 0.22), fx({ soft: true, a: 0.34 })); p.add(0, T.MOSS, blob(-2.6, 0.1, 2.6, 0.9, 16, p.rng, 0.3), fx({ soft: true, a: 0.4 })); });
  anWand(p, 0, -1, () => {
  p.group(); // niedrige, überhängende Felsbank, breit und gebrochen, darunter tritt an drei Stellen Wasser aus
  const bank = [[-5.6, -1.2], [-5, -2.3], [-3.5, -2.6], [-2.8, -3.3], [-0.9, -3.1], [0.3, -3.7], [2.1, -3.2], [3, -2.5], [4.7, -2.3], [5.5, -1.3]], unten = [[4.4, -0.9], [2.6, -1.3], [1, -1.05], [-0.8, -1.35], [-2.7, -1], [-4.4, -1.15]], f = fx({ feather: 0.35, a: 0.9 });
  p.add(0, T.INK, [[-4.6, -1.5], [4.6, -1.6], [3.4, -0.6], [0.6, -0.4], [-3.2, -0.5]], fx({ feather: 0.4, a: 0.75 }));
  p.add(1, T.STONE, [...bank, ...unten], f); p.add(2, dunkel, [bank[0], [-4.4, -1.9], [-2.6, -1.8], [-0.6, -2], [1.6, -1.8], [4.2, -1.7], bank[9], ...unten], fx({ feather: 0.5, a: 0.6 }));
  p.add(3, T.EARTH, [...bank, ...unten], fx({ feather: 0.4, a: 0.4 })); p.add(3, T.ROOF_R, [[-3, -3], [0.4, -3.5], [2.6, -2.8], [2, -1.2], [-2, -1.2]], fx({ feather: 0.7, a: 0.3 }));
  for (const [a, b] of [[1, 3], [4, 6], [7, 9]]) p.add(4, hell, [...bank.slice(a, b), [bank[b - 1][0] - 0.2, bank[b - 1][1] + 0.7], [bank[a][0] + 0.1, bank[a][1] + 0.8]], fx({ feather: 0.25, a: 0.55 }));
  for (const x of [-3.4, -1.9, -0.4, 1.2, 2.5, 3.9]) line(p, 3, T.INK, [[x, -2.7 + Math.abs(x) * 0.15], [x + 0.15, -1.9], [x - 0.05, -1.3]], 0.13, 0.04, SCHNITT);
  });
  // Sinterstufen: flache Becken nebeneinander und untereinander, jedes läuft über eine rote Lippe ins nächste
  const stufe = [[-2.3, -0.35, 1.5, 0.34, 0.9], [1.5, -0.25, 1.9, 0.38, -0.7], [-0.7, 0.7, 2.3, 0.46, 1.3], [1.1, 1.85, 1.7, 0.42, -0.6], [0.2, 2.9, 1.2, 0.34, 0]], ziel = [2, 2, 3, 4, -1];
  stufe.forEach(([x, y, rx, ry, aus], i) => {
    p.group();
    const rand = blob(x, y, rx, ry, 19, p.rng, 0.2), vorn = rand.filter(([, b]) => b > y - ry * 0.2).sort((a, b) => a[0] - b[0]);
    p.add(0, T.ROOF_RD, [...vorn.map(([a, b]) => [x + (a - x) * 1.1, b]), ...vorn.slice().reverse().map(([a, b]) => [x + (a - x) * 1.04, b + 0.3 + p.rng() * 0.3])], NASS);
    p.add(1, i % 2 ? T.EARTH : T.SAND_D, rand.map(([a, b]) => [x + (a - x) * 1.1, y + (b - y) * 1.2 + 0.05]), NASS);
    p.add(2, T.WATER, rand); p.add(3, T.ROOF_RD, rand.map(([a, b]) => [x + (a - x) * 0.8, y + (b - y) * 0.66 - 0.04]), fx({ feather: 0.4, a: 0.22 }));
    p.add(4, T.WATER_L, [[x - rx * 0.6, y], [x - rx * 0.1, y - ry * 0.4], [x + rx * 0.4, y - ry * 0.2], [x - rx * 0.1, y + ry * 0.05]], DURCH);
    const z = stufe[ziel[i]], a = x + aus, b = z ? z[1] : y + 1.6; for (const d of [-0.18, 0.02, 0.2]) line(p, 5, d === 0.02 ? T.FOAM : T.WATER, [[a + d, y + ry * 0.6], [a + d * 1.4, b]], 0.22, 0.14);
  });
  p.south(() => { for (const x of [-2.6, 0.9, 2.1]) { p.group(); line(p, 0, T.WATER, [[x, -1.2], [x - 0.1, -0.4]], 0.3, 0.44); line(p, 1, T.FOAM, [[x, -1.2], [x - 0.1, -0.4]], 0.1, 0.16); } });
  for (const [x, y, w] of [[-4.6, 0.2, 1.2], [4.2, 0.3, 1.3], [-3.3, 1.5, 0.8], [3.2, 1.7, 0.9], [-1.6, 2.6, 0.7]]) { p.group(); stein(p, 0, x, y, w, w * 0.62); }
  p.group(); for (const [x, y] of [[-3.9, 0.9], [3.6, 0.9], [-2.4, 2], [2.4, 2.8], [-1, 3.5]]) for (let i = 0; i < 5; i++) line(p, 0, i % 2 ? T.MOSS : T.HILL_D, [[x + i * 0.18, y], [x + i * 0.2 - 0.1, y - 0.5], [x + i * 0.3 - 0.4, y - 0.85]], 0.1, 0.03);
}

/** Seitenbach, der über eine rostige Wand fällt. */
function rostfall(p) {
  const [hell, , dunkel] = fels(p);
  anWand(p, 0, 0, () => {
  p.group(); // nur die Stufe, über die das Wasser geht: zwei gebrochene Bänke, seitlich im Hang verloren
  const bank = fx({ feather: 0.5, a: 0.85, foot: { y: 0.4, len: 3.4 } });
  p.add(0, T.STONE, [[-6.4, -0.2], [-5.7, -2.2], [-4.3, -2.7], [-3.9, -4.9], [-2.4, -5.3], [-1.9, -6.8], [-0.7, -7.5], [0.9, -7.3], [2.6, -7.7], [3.4, -6.2], [4.1, -5.9], [4.4, -3], [5.6, -2.5], [6, -0.3], [2.6, 0.4], [-2.6, 0.4]], bank);
  for (const [a, b, y] of [[-1.8, -0.7, -7], [1, 3, -7.2], [-3.8, -2.2, -4.9], [-5.6, -4.1, -2.2], [2, 4, -5.6], [4.3, 5.6, -2.4]]) line(p, 1, hell, [[a, y + 0.25], [(a + b) / 2, y - 0.05], [b, y + 0.15]], 0.3, 0.14, SCHNITT);
  for (let i = 0; i < 11; i++) { const x = -4.8 + i * 0.95 + (p.rng() - 0.5) * 0.4, o = Math.abs(x) < 3 ? -6.2 : -3.6, l = 2.2 + p.rng() * 2; if (Math.abs(x) > 0.9) p.add(1, dunkel, [[x, o], [x + 0.42, o + l * 0.3], [x + 0.3 + p.rng() * 0.3, o + l], [x - 0.1, o + l * 0.7]], fx({ feather: 0.3, a: 0.62 })); }
  p.add(2, T.ROOF_RD, [[-0.5, -7.4], [0.6, -7.3], [0.7, -5], [1.3, -3.5], [1.5, -0.4], [-0.9, -0.3], [-0.6, -3.4], [-0.8, -5]], fx({ feather: 0.5, a: 0.55 }));
  p.add(2, T.EARTH, [[-6.2, -0.2], [-5.5, -2.1], [-3.8, -4.7], [-1.9, -6.7], [0.9, -7.2], [3.4, -6.1], [4.4, -3], [5.8, -0.3]], fx({ feather: 0.8, a: 0.42, foot: { y: 0.4, len: 3 } }));
  const lauf = [[0, -8.6], [0.1, -7.4], [-0.15, -5], [-0.1, -3.7], [0.4, -3.4], [0.35, -0.1]];
  line(p, 3, T.WATER, lauf, 0.55, 1.15); for (const d of [-0.24, 0.02, 0.27]) line(p, 4, d === 0.02 ? T.FOAM : T.WATER_L, lauf.slice(1).map(([a, b]) => [a + d, b]), 0.16, 0.26);
  });
  p.group(); p.add(0, T.WATER, blob(0.4, 0.45, 2, 0.6, 15, p.rng, 0.14), NASS); for (let i = 0; i < 6; i++) p.add(1, T.FOAM, blob(0.4 + (p.rng() - 0.5) * 1.8, 0.1 + p.rng() * 0.25, 0.36, 0.17, 8, p.rng, 0.2), DURCH);
  line(p, 0, T.WATER, [[0.8, 0.8], [1.2, 1.5], [0.9, 2.1]], 0.8, 0.5);
  for (const [x, y, w] of [[-2, 0.8, 1.4], [2.7, 0.7, 1.2], [-3.2, 0.5, 0.9], [2, 1.5, 0.7], [-0.7, 1.4, 0.7]]) { p.group(); stein(p, 0, x, y, w, w * 0.7); }
}

/** Tagebau: fünf Sohlen in den Hang gestuft, Rampe, Winde und Loren. */
function tagebau(p) {
  // Der Hang selbst ist angeschnitten: oben im Rund stehen die Wände, nach vorn ist die Grube offen
  const bogen = (k, dy = 0) => Array.from({ length: 19 }, (_, i) => { const a = Math.PI * (1.04 + (i / 18) * 0.92), r = 1 + Math.sin(i * 2.1 + k * 1.7) * 0.035 + (WURF[(i * 5 + k * 3) % 11] - 0.5) * 0.05; return [Math.cos(a) * (13 - k * 2.1) * r + k * 0.35, Math.sin(a) * (7.6 - k * 1.35) * r * (0.86 + WURF[(i + k) % 11] * 0.24) + dy]; });
  p.flat(() => { // gedreht ist es ein offenes Halbrund im Boden, keine stehende Wand
  p.group(); p.add(0, T.EARTH, blob(0, 0.2, 14, 2.6, 20, p.rng, 0.14), fx({ feather: 1.4, a: 0.8 }));
  for (let k = 0; k < 4; k++) {
    p.group();
    const o = bogen(k), u = bogen(k, 1.15 - k * 0.1), n = bogen(k + 1), f = p.stage ? fx({ feather: 0.25 }) : fx({ feather: 0.25, foot: { y: 1, len: 2.6 } });
    p.add(0, fels(p)[2], [...o, ...u.slice().reverse()], f); p.add(1, T.ROOF_RD, [...o, ...u.slice().reverse()], k % 2 ? HAUCH_B : HAUCH_A); // Wand
    p.add(1, T.SHADOW, [...o.slice(0, 9), ...u.slice(0, 9).reverse()], f); // links im eigenen Schatten
    p.add(0, fels(p)[1], [...u, ...n.slice().reverse()], f); p.add(1, T.ROOF_R, [...u, ...n.slice().reverse()], HAUCH_A); // Sohle
    line(p, 2, fels(p)[0], u.slice(8), 0.12, 0.2, SCHNITT);
    for (let i = 1; i < 18; i += 1 + Math.floor(p.rng() * 2)) line(p, 2, T.HATCH, [o[i], u[i]], 0.14, 0.05, SCHNITT);
  }
  p.group(); p.add(0, T.EARTH, blob(1.2, -0.6, 5.6, 1.5, 16, p.rng, 0.12), fx({ feather: 0.6, a: 0.9 }));
  p.add(1, T.WATER, blob(2.2, -1, 2, 0.5, 13, p.rng, 0.16), NASS); p.add(2, T.ROOF_RD, blob(2.2, -1, 1.8, 0.42, 12, p.rng, 0.16), fx({ feather: 0.3, a: 0.55 }));
  // Rampe über die Sohlen, Halden nach vorn
  line(p, 3, T.EARTH, chaikin([[11.4, -1.8], [9.6, -3.4], [6.6, -3.2], [5.4, -1.6], [2, 0.6], [-3.6, 1.6]], 2, false), 0.8, 1.1, fx({ feather: 0.25, a: 0.8 }));
  }, "grube");
  for (const [x, y, w] of [[-9.4, 1.4, 4], [8.2, 1.9, 4.6]]) p.card(x, y + 0.7, () => { p.group(); p.add(0, T.ROOF_RD, [[x - w * 0.8, y + 0.7], [x - w * 0.3, y - 0.9], [x + w * 0.1, y - 1.2], [x + w * 0.5, y - 0.5], [x + w * 0.9, y + 0.7]], fx({ feather: 0.6, a: 0.8, foot: { y: y + 0.8, len: 1 } })); for (let i = 0; i < 8; i++) stein(p, 1 + i * 3, x + (p.rng() - 0.5) * w * 1.3, y + p.rng() * 0.8, 0.45, 0.32, [T.ROOF_R, fels(p)[1], T.ROOF_RD]); });
  // Winde am Rand
  p.card(-8.6, 0.6, () => {
  p.group();
  for (const [a, b] of [[-9.4, -8.6], [-7.6, -8.4]]) line(p, 0, T.BARK_D, [[a, 0.6], [b, -4.6]], 0.34, 0.26);
  line(p, 1, T.BARK, [[-10.2, -3.6], [-8.5, -4.6], [-4.6, -5.6]], 0.36, 0.24); line(p, 2, T.INK, [[-4.7, -5.5], [-4.7, -2.2]], 0.1); shape(p, 2, T.BARK_L, rect(-5.2, -2.3, -4.2, -1.6), 0.08);
  shape(p, 3, T.BARK_L, oval(-8.6, -1.2, 0.8, 0.8, 10), 0.12);
  });
  zwerg(p, -10.8, 1, 2.7, 1, { rock: T.THATCH_D, arm: [0.5, -0.5] });
  lore(p, 6.4, 0.9, 1.35); lore(p, 9.4, 0.4, 1.3); zwerg(p, 4.2, 1.3, 2.7, 1, { arm: [0.4, -0.48], beuge: 0.3 });
  zwerg(p, -2.4, 0, 2.5, -1, { geraet: "hacke" }); zwerg(p, 7, -3.3, 2.3, 1, { geraet: "hacke", rock: T.THATCH_D });
}

/** Hütte: drei Öfen am Hang, Blasebalg, Rauch, Schlacke. */
function huette(p) {
  for (const [x, h, w] of [[-6.8, 8.4, 4.2], [-0.6, 9.8, 4.6], [5.6, 7.6, 4]]) {
    p.group();
    schatten(p, x + 1, 0.1, w * 0.72, 0.7);
    shape(p, 1, T.STONE, [[x - w / 2, 0], [x - w * 0.42, -h * 0.4], [x - w * 0.28, -h * 0.45], [x - w * 0.24, -h], [x + w * 0.24, -h], [x + w * 0.28, -h * 0.45], [x + w * 0.42, -h * 0.4], [x + w / 2, 0]], 0.18);
    p.add(3, T.HATCH, [[x + w * 0.14, 0], [x + w * 0.06, -h], [x + w * 0.24, -h], [x + w * 0.28, -h * 0.45], [x + w * 0.42, -h * 0.4], [x + w / 2, 0]]);
    p.add(4, T.STONE_L, rect(x - w * 0.42, -h * 0.43, x + w * 0.4, -h * 0.4)); block(p, 4, x, -h + 0.5, w * 0.66, 0.6);
    for (let i = 0; i < 7; i++) p.add(4, T.HATCH, rect(x - w * 0.4 + p.rng() * w * 0.6, -0.4 - i * h * 0.05, x - w * 0.4 + p.rng() * w * 0.6 + 0.6, -0.3 - i * h * 0.05));
    p.add(5, T.INK, [[x - 0.8, 0], [x - 0.75, -1.5], [x, -2.1], [x + 0.75, -1.5], [x + 0.8, 0]]); p.add(6, T.LAVA, [[x - 0.55, 0], [x - 0.5, -1.1], [x, -1.6], [x + 0.5, -1.1], [x + 0.55, 0]]); p.add(7, T.LAVA_H, [[x - 0.3, 0], [x, -0.95], [x + 0.3, 0]]);
    p.add(8, T.GLOW, oval(x, 0.2, 2.2, 1, 14), GLUT);
    rauch(p, x, -h - 0.6, 1.2);
  }
  p.group(); // Gerinne, Roheisen, Schlacke
  line(p, 0, T.INK, [[-0.6, 0.2], [0.4, 1.6], [3.6, 2.2]], 0.5, 0.4); line(p, 1, T.LAVA_H, [[-0.6, 0.2], [0.4, 1.6], [3.6, 2.2]], 0.26, 0.16);
  for (let i = 0; i < 5; i++) shape(p, 2, T.ASH, rect(4 + i * 0.75, 1.9 + (i % 2) * 0.12, 4.55 + i * 0.75, 2.6), 0.08);
  for (let i = 0; i < 9; i++) stein(p, 3, -10 + p.rng() * 4, 0.9 + p.rng() * 1.3, 0.8, 0.6, [T.ASH, T.MORD_M, T.MORD_D]);
  zwerg(p, 2.4, 1.4, 2.4, -1, { geraet: "stange", rock: T.BARK, arm: [0.35, -0.4] }); zwerg(p, -3.6, 1.7, 2.4, 1, { rock: T.THATCH_D, last: true, beuge: 0.35 });
}

/** Stollenmund mit Halde, Gleis aus Bohlen. */
function stollen(p) {
  anWand(p, -0.6, 0, () => { nische(p, -0.6, 0.2, 2.3, 4.4, 4); p.group(); rost(p, 2, -2.9, -1.8, 0.9, 1.8); sturz(p, -0.6, 0, 1.9, 2.5, { licht: T.GLOW, stufen: 2 }); });
  p.group(); p.add(0, T.EARTH, [[2.6, 0.6], [6.4, 0.4], [9.4, 1.2], [9.8, 2.3], [6.4, 2.7], [3.2, 2]], fx({ feather: 0.9, a: 0.95 })); p.add(1, T.ROOF_RD, [[3, 0.8], [6.2, 0.7], [8.6, 1.3], [7.6, 2.2], [5, 1.9]], fx({ feather: 0.9, a: 0.35 }));
  for (let i = 0; i < 11; i++) stein(p, 2 + i, 3.8 + p.rng() * 5, 1.1 + p.rng() * 1.3, 0.7, 0.5, [T.ROOF_R, T.ROCK_M, T.ROOF_RD]);
  p.flat(() => { // Gleis
  p.group();
  for (let i = 0; i < 7; i++) p.add(0, T.BARK_D, [[-1.4 + i * 0.62, 0.36 + i * 0.05], [0.1 + i * 0.62, 0.26 + i * 0.05], [0.2 + i * 0.62, 0.44 + i * 0.05], [-1.3 + i * 0.62, 0.54 + i * 0.05]]);
  line(p, 1, T.BARK_L, [[-1.2, 0.3], [3.4, 0.62]], 0.12); line(p, 1, T.BARK_L, [[-1.2, 0.54], [3.4, 0.86]], 0.12);
  });
  lore(p, 1.9, 0.75, 1.15); zwerg(p, 0.4, 0.95, 2.2, 1, { arm: [0.36, -0.44], beuge: 0.35, rock: T.THATCH_D });
}

/** Schwere Bogenbrücke der Zwergenstraße, im Fluss ein Pfeiler mit Eisbrecher. */
function bruecke(p) {
  // Gedreht: dieselbe Brücke als Körper, die Wege setzen an der Fahrbahn an
  p.more(() => { for (const s of [-1, 1]) pfad(p, [[s * 6, 0.6], [s * 8, 0.9], [s * 10.6, 0.5], [s * 13, 0.8]], 1.3, 0.5); p.on(2.8, () => archBridge(p, [-6.6, -2.2], [6.6, -2.2], 2.8, 1, { l: T.STONE_L, d: T.STONE }, { width: 3, rise: 0.8 })); p.on(3.6, () => { pony(p, 2.1, -3, 2.3, -1, { last: true }); zwerg(p, -0.9, -3, 2.6, -1, { rock: T.ROOF_BD }); }, 3); });
  p.south(() => brueckeBild(p));
}
function brueckeBild(p) {
  // Ein einziger schwerer Bogen, die Widerlager sitzen in den Ufern
  const deck = (x) => -2.5 - 0.8 * Math.cos((x / 6.4) * Math.PI * 0.5), bogen = (r, h) => Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i / 10); return [Math.cos(a) * r, 0.9 - Math.sin(a) * h]; });
  pfad(p, [[-5.6, -2], [-8, -1.2], [-10.6, -1.6], [-13.4, -0.9]], 1.3, 0.5); pfad(p, [[5.6, -2], [7.8, -1.4], [10.4, -2], [13.4, -1.6]], 1.3, 0.5);
  p.group(); p.add(0, T.SHADOW, [[-4.6, 0.7], [5.4, 0.7], [6.6, 1.6], [-3.4, 1.6]]);
  const ober = Array.from({ length: 11 }, (_, i) => { const x = -6.4 + i * 1.28; return [x, deck(x)]; });
  shape(p, 1, T.STONE, [...ober, [6.6, 0.5], [4.4, 1], ...bogen(2.7, 2.7), [-4.4, 1], [-6.6, 0.5]], 0.18);
  p.add(3, T.INK, [...bogen(2.7, 2.7), [-1.9, 0.9], ...bogen(1.9, 2.1).reverse()], DURCH); // Laibung im Schatten
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (i / 10); line(p, 4, T.HATCH, [[Math.cos(a) * 2.7, 0.9 - Math.sin(a) * 2.7], [Math.cos(a) * 3.35, 0.9 - Math.sin(a) * 3.3]], 0.1); } line(p, 4, T.STONE_L, bogen(3.05, 3).slice(5), 0.16, 0.24, SCHNITT);
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = s * (3.7 + p.rng() * 2), y = -1.6 + p.rng() * 2; p.add(4, T.HATCH, rect(x, y, x + 0.7, y + 0.07)); }
  p.add(4, T.MOSS, [[-6.2, 0.6], [-6, 0.1], [-4.6, 0.4], [-3.4, 0.7], [-4.4, 1]], DURCH); p.add(4, T.MOSS, [[3.6, 0.8], [5, 0.3], [6.2, 0.2], [6.4, 0.6], [4.4, 1]], DURCH);
  pony(p, 2.1, deck(2.1) - 0.1, 2.3, -1, { last: true }); zwerg(p, -0.9, deck(0.9) - 0.1, 2.6, -1, { rock: T.ROOF_BD });
  p.group(); shape(p, 0, T.STONE_L, [...ober.map(([x, y]) => [x, y - 0.5]), ...ober.slice().reverse().map(([x, y]) => [x, y + 0.12])], 0.12);
  for (const x of [-6.3, -3.2, 0, 3.2, 6.3]) block(p, 3, x, deck(x) + 0.15, 0.8, x ? 1.05 : 1.3);
  for (const [x, y, w] of [[-5, 1.5, 1], [5.2, 1.4, 1.2], [-3.6, 1.7, 0.7], [3.9, 1.8, 0.6]]) { p.group(); stein(p, 0, x, y, w, w * 0.6); }
}

/** Rast an der Straße nach Westen: Schutzhalle, Tränke, Meilenstein. */
function rast(p) {
  boden(p, 0, 0.6, 8, 2.4);
  pfad(p, [[-11, 2.4], [-5, 1.8], [2, 2.6], [11, 1.9]], 1.3, 0.9);
  p.group(); schatten(p, 0.6, 0, 4.8, 0.8);
  shape(p, 1, T.STONE, [[-4, 0], [-3.8, -2.6], [3.8, -2.6], [4, 0]], 0.18); p.add(3, T.INK, rect(-3, -2, 3, 0)); p.add(4, T.GLOW, oval(-1, -0.5, 1.4, 0.9, 12), GLUT);
  for (const x of [-3.1, -1, 1, 3.1]) block(p, 5, x, 0, 0.66, 2.3);
  shape(p, 8, T.ASH, [[-4.7, -2.4], [-3.4, -4.4], [3.6, -4.4], [4.7, -2.4]], 0.18); p.add(10, T.HATCH, [[1, -2.4], [1, -4.4], [3.6, -4.4], [4.7, -2.4]]); for (const y of [-3.05, -3.7]) line(p, 10, T.HATCH, [[-4.2 + (-2.4 - y) * 0.6, y], [4.2 - (-2.4 - y) * 0.6, y]], 0.1);
  for (let i = 0; i < 5; i++) p.add(11, T.MOSS, blob(-3 + p.rng() * 5.4, -3.2 - p.rng() * 0.8, 0.6, 0.2, 7, p.rng, 0.3), DURCH);
  p.group(); block(p, 0, 6.2, 1.3, 2.4, 0.7); p.add(4, T.WATER, rect(5.2, 0.62, 7.2, 0.82));
  pony(p, 7.4, 1.7, 1.9, -1, { last: true, fell: T.BARK_L }); zwerg(p, -5.4, 1.4, 2.3, 1, { sitzt: true, rock: T.THATCH_D });
  p.group(); stein(p, 0, -8.2, 1.5, 1.1, 2.3, [T.STONE_L, T.STONE, T.ROCK_D]); for (const y of [0.2, -0.2]) line(p, 4, T.HATCH, [[-8.4, y], [-8, y]], 0.1);
}

/** Musterplatz: gepflasterter Hof, drei Reihen mit Hacken, Schilde an der Wand. */
function musterplatz(p) {
  boden(p, 0, -0.4, 12, 4.4, T.EARTH);
  p.group();
  for (let i = 0; i < 16; i++) { const x = (p.rng() - 0.5) * 19, y = -2.4 + p.rng() * 4.4; p.add(0, T.HATCH, rect(x, y, x + 1.1, y + 0.07)); }
  // Drei Gestelle für Schilde und Hacken statt einer Mauer, jedes etwas anders gestellt
  for (const [gx, gy, n] of [[-7.4, -2.9, 3], [-0.8, -3.7, 4], [6.2, -3.1, 3]]) {
    const w = n * 0.95; p.group(); schatten(p, gx + 0.4, gy + 0.05, w, 0.3);
    for (const x of [gx - w, gx, gx + w]) line(p, 1, T.BARK_D, [[x, gy], [x + 0.05, gy - 2.3]], 0.3, 0.22);
    for (const k of [0.6, 1.9]) line(p, 2, T.BARK, [[gx - w - 0.25, gy - k], [gx + w + 0.25, gy - k - 0.06]], 0.2);
    for (let i = 0; i < n; i++) { const x = gx - w + 0.85 + i * 1.62 * (w / (n * 0.95)), y = gy - 1.15 + (i % 2) * 0.12; shape(p, 3, (i + n) % 3 ? T.ROOF_RD : T.ROOF_BD, oval(x, y, 0.62, 0.66, 12), 0.09); p.add(5, T.ASH, oval(x, y, 0.18, 0.18, 7)); }
    line(p, 6, T.BARK_L, [[gx + w + 0.5, gy + 0.1], [gx + w - 0.1, gy - 2.7]], 0.15); line(p, 7, T.ASH, [[gx + w - 0.5, gy - 2.45], [gx + w - 0.1, gy - 2.7], [gx + w + 0.35, gy - 2.5]], 0.24, 0.1);
  }
  const reihe = [[-1.9, 5, 2.15], [0.2, 5, 2.3], [2.4, 4, 2.45]];
  reihe.forEach(([y, n, h], r) => { for (let i = 0; i < n; i++) zwerg(p, -6.2 + i * 2.75 + r * 0.6 + (p.rng() - 0.5) * 0.5, y + (p.rng() - 0.5) * 0.3, h * (0.95 + p.rng() * 0.1), 1, { geraet: "hacke", rock: [T.ASH, T.ROCK_D, T.ROOF_RD][(i + r) % 3], haar: [T.BARK, T.THATCH_D, T.STONE_L][(i * 2 + r) % 3], arm: [0.3, -0.46 - (i % 2) * 0.12] }); });
  zwerg(p, 9.2, 0.8, 2.6, -1, { rock: T.ROOF_BD, haar: T.STONE_L, arm: [0.4, -0.72], kappe: T.GOLD_D });
}

/** Grórs erste Halle: altes, kleines Tor, halb verschüttet, die Stufen ausgetreten. */
function grorsHalle(p) {
  anWand(p, 0, 0, () => { nische(p, 0, 0.2, 2.9, 6.4, 5); sturz(p, 0, 0, 2.6, 3.7, { stufen: 4, stein: T.ROCK_M }); stufen(p, 0, 0.1, 3.8, 4, 0.36); });
  p.group(); // Wächterstelen, eine gebrochen
  shape(p, 0, T.STONE, [[-4.7, 0.5], [-4.5, -4.2], [-3.9, -4.9], [-3.3, -4.2], [-3.1, 0.5]], 0.15); p.add(2, T.HATCH, [[-3.8, 0.5], [-3.8, -4.8], [-3.3, -4.2], [-3.1, 0.5]]); line(p, 3, T.HATCH, [[-4.3, -3], [-3.9, -3.6], [-3.5, -3]], 0.12); line(p, 3, T.HATCH, [[-4.2, -2], [-3.9, -2.5], [-3.6, -2]], 0.1);
  shape(p, 0, T.STONE, [[3.1, 0.5], [3.2, -1.8], [3.7, -2.4], [4.1, -1.9], [4.6, -2.1], [4.7, 0.5]], 0.15);
  p.group(); shape(p, 0, T.STONE, [[5.2, 1.3], [5.6, 0.5], [8, 0.8], [8.2, 1.6], [7.6, 1.9]], 0.13); p.add(2, T.MOSS, [[5.5, 0.6], [7.2, 0.72], [7, 1], [5.6, 0.95]], DURCH);
  for (const [x, y, w] of [[1.7, 0.9, 1.3], [2.5, 1.6, 1.5], [-2.3, 1.2, 0.9], [-6.2, 1.2, 1.7]]) stein(p, 14, x, y, w, w * 0.7);
  p.group(); for (const [x, y] of [[2.4, -0.4], [-4.3, -0.1]]) p.add(0, T.MOSS, blob(x, y, 0.8, 0.28, 9, p.rng, 0.3), DURCH);
  kiefer(p, 7.6, 1, 6.6, { wind: 0.14 });
}

/** Wachturm am Ostrand: unten Fels, oben offene Plattform mit Feuerkorb. */
function wachturm(p) {
  p.group(); p.add(0, T.SHADOW, [[1, -1.6], [2.6, -1.6], [8.6, 0.8], [6.4, 1]]);
  shape(p, 1, T.STONE, [[-2.5, -1.4], [-1.9, -11], [1.9, -11], [2.5, -1.4]], 0.18); p.add(3, T.STONE_L, [[-2.4, -1.4], [-1.8, -11], [-0.9, -11], [-1.2, -1.4]]); p.add(3, T.HATCH, [[1, -1.4], [0.8, -11], [1.9, -11], [2.5, -1.4]]);
  for (let i = 0; i < 12; i++) { const x = -1.8 + p.rng() * 3, y = -2 - i * 0.72; p.add(4, T.HATCH, rect(x, y, x + 0.7, y + 0.09)); }
  for (const y of [-4.6, -7.6]) p.add(5, T.INK, rect(-0.35, y - 1, 0.05, y));
  block(p, 6, 0, -10.7, 5, 0.8); block(p, 9, 0, -11.4, 4.4, 0.5); for (const x of [-1.9, -0.65, 0.65, 1.9]) block(p, 12, x, -11.8, 0.66, 0.95);
  p.group(); line(p, 0, T.TOWER_D, [[0, -11.8], [0, -13.6]], 0.2); shape(p, 1, T.TOWER_M, [[-0.8, -14.3], [0.8, -14.3], [0.5, -13.4], [-0.5, -13.4]], 0.1); for (const a of [-0.5, 0, 0.45]) line(p, 3, T.BARK, [[a - 0.2, -14.2], [a + 0.2, -14.9]], 0.18);
  zwerg(p, 1.3, -11.7, 2, 1, { rock: T.ROOF_BD, arm: [0.24, -0.8] });
  p.south(() => { for (let i = 0; i < 6; i++) shape(p, 6, i % 2 ? T.STONE : T.STONE_L, rect(-3.4 - i * 0.16, -1.4 + i * 0.36, -1.9 - i * 0.16, -1.02 + i * 0.36), 0.07); }); // die Treppe hängt an der Südseite
}

const NAH = "Der Hobbit, Kapitel 15 bis 17", ANHANG = "Der Herr der Ringe, Anhang A III", VOELKER = "The Peoples of Middle-earth, Of Dwarves and Men";
const id = (n) => `gebirge-eisenberge-${n}`;

export const ANLAGEN = [
  { id: id("grosses-tor"), x: 4630, y: 904, stage: 1, scale: 0.72, up: 14.8, down: 9, half: 10.5, clear: true,
    name_de: "Dáins Tor", name_en: "Dáin's Gate", text_de: "Hinter dieser Stirnwand liegen die Hallen Dáins, des Herrn der Eisenberge. Dass seine Zwerge hier lebten, erzählt Tolkien. Wie ihr Tor aussah, ist unser Entwurf.",
    text_en: "Behind this carved front lie the halls of Dáin, Lord of the Iron Hills. That his folk lived here is Tolkien's; the look of their gate is our own design.", canon: "buch", source: `${ANHANG}; ${NAH}`, draw: grossesTor },
  { id: id("carnen-quelle"), x: 4530, y: 862, stage: 2, scale: 0.8, up: 7.5, down: 5.2, half: 6.2, clear: true, on: "any",
    name_de: "Quelle des Carnen", name_en: "Source of the Carnen", text_de: "Hier beginnt der Carnen, das Rotwasser. Tolkiens Karte lässt ihn in den Eisenbergen entspringen. Die roten Sinterstufen deuten seinen Namen: Eisen färbt den Stein.",
    text_en: "Here the Carnen, the Redwater, begins. Tolkien's map gives it its rise in the Iron Hills. The red terraces read its name: iron stains the stone.", canon: "buch", source: "Karte zum Herrn der Ringe; Der Herr der Ringe, Anhang A III", draw: carnenQuelle },
  { id: id("rostfall"), x: 4527, y: 877, stage: 3, scale: 0.7, up: 9, down: 2.4, half: 5.6, clear: true, on: "any",
    name_de: "Rostfall", name_en: "Rust Fall", text_de: "Ein Seitenbach fällt hier über rote Bänke und läuft dem Carnen zu. Wo das Wasser den Fels netzt, blüht das Eisen aus.",
    text_en: "A side stream drops over red ledges here and runs on to the Carnen. Where water wets the rock, the iron blooms.", canon: "frei", source: "Frei ergänzt: Seitenbach des Carnen, passend zum Namen Rotwasser", draw: rostfall },
  { id: id("tagebau"), x: 4685, y: 918, stage: 2, scale: 0.68, up: 10.4, down: 3.2, half: 16, clear: true,
    name_de: "Die Rote Grube", name_en: "The Red Pit", text_de: "Aus den Eisenbergen kam einst das meiste Erz der Langbärte. Sohle um Sohle ist der Hang abgetragen, unten steht rotes Wasser. Die Grube selbst ist unser Entwurf.",
    text_en: "The Iron Hills once gave the Longbeards most of their ore. Bench by bench the slope is cut away, with red water at the bottom. The pit itself is our design.", canon: "buch", source: VOELKER, draw: tagebau },
  { id: id("huette"), x: 4687, y: 935, stage: 2, scale: 0.62, up: 20, down: 3, half: 16, clear: true,
    name_de: "Schmelzöfen", name_en: "Smelting Furnaces", text_de: "Drei Öfen geben Tag und Nacht Rauch. Von hier kommt der Stahl für die Kettenhemden, in denen Dáins Volk zum Einsamen Berg zog.",
    text_en: "Three furnaces smoke by day and night. From here comes the steel for the mail in which Dáin's people marched to the Lonely Mountain.", canon: "buch", source: "Der Hobbit, Kapitel 17 (Rüstung); Öfen frei gestaltet", draw: huette },
  { id: id("stollen"), x: 4667, y: 848, stage: 3, scale: 0.6, up: 7, down: 5.2, half: 11.5, clear: true,
    name_de: "Nordstollen", name_en: "North Adit", text_de: "Ein Stollenmund unter gestuftem Sturz. Was taub ist, kippen die Hauer auf die Halde, das Erz geht über den Berg nach Süden.",
    text_en: "An adit beneath a stepped lintel. Barren rock goes on the tip, the ore goes south over the hills.", canon: "buch", source: `${VOELKER} (Eisenerz der Berge)`, draw: stollen },
  { id: id("bruecke"), x: 4554.5, y: 907, stage: 2, scale: 0.6, up: 6.2, down: 2, half: 14, clear: true, on: "any",
    name_de: "Brücke der Zwergenstraße", name_en: "Bridge of the Dwarf-road", text_de: "Über den jungen Carnen führt die Straße der Zwerge, auf der einst Erz und Waren bis nach Khazad-dûm gingen. Der Stein trägt noch, was damals gebaut wurde.",
    text_en: "The Dwarf-road crosses the young Carnen here. Ore and goods once travelled it as far as Khazad-dûm, and the old stone still bears the load.", canon: "buch", source: `${VOELKER} (Straßen der Zwerge)`, draw: bruecke },
  { id: id("rast"), x: 4458, y: 908, stage: 3, scale: 0.62, up: 5, down: 3, half: 11.5, clear: true,
    name_de: "Rast nach Westen", name_en: "Westward Rest", text_de: "Letzte Schutzhalle vor dem freien Land. Von hier sind es wenige Tagesmärsche zum Erebor, wohin Dáin Thorin zu Hilfe eilte.",
    text_en: "The last shelter before the open land. It is a few days' march from here to Erebor, where Dáin hurried to Thorin's aid.", canon: "buch", source: `${NAH} (Marsch); Halle frei gestaltet`, draw: rast },
  { id: id("musterplatz"), x: 4639, y: 923, stage: 3, scale: 0.6, up: 5.8, down: 4.4, half: 14, clear: true,
    name_de: "Musterplatz", name_en: "Mustering Yard", text_de: "Dáins Krieger üben mit der zweihändigen Hacke, ihrer eigenen Waffe. Fünfhundert folgten ihm zum Einsamen Berg.",
    text_en: "Dáin's warriors drill with the two-handed mattock, the weapon they made their own. Five hundred followed him to the Lonely Mountain.", canon: "buch", source: "Der Hobbit, Kapitel 16 und 17", draw: musterplatz },
  { id: id("grors-halle"), x: 4497, y: 891, stage: 2, scale: 0.66, up: 9, down: 2.6, half: 11.5, clear: true,
    name_de: "Grórs alte Halle", name_en: "Grór's Old Hall", text_de: "Als ein Kaltdrache Dáin I. erschlagen hatte, verließ das Volk die Grauen Berge. Sein Sohn Grór zog mit vielen hierher. Das alte Tor steht noch, benutzt wird es kaum.",
    text_en: "After a cold-drake slew Dáin I, his people left the Grey Mountains. His son Grór came here with a great following. The old gate still stands, little used.", canon: "buch", source: ANHANG, draw: grorsHalle },
  { id: id("ostwacht"), x: 4893, y: 896, stage: 2, scale: 0.68, up: 15.5, down: 1.4, half: 8.8, clear: true,
    name_de: "Ostwacht", name_en: "East Watch", text_de: "Der Turm blickt über die Steppe nach Rhûn. Von dort zieht im Ringkrieg ein Heer der Ostlinge über den Carnen gegen Thal. Der Feuerkorb ist geschichtet.",
    text_en: "The tower looks across the steppe towards Rhûn. In the War of the Ring an army of Easterlings comes from there over the Carnen against Dale. The fire basket is laid.", canon: "buch", source: `${ANHANG} (Ostlinge am Carnen); Turm frei gestaltet`, draw: wachturm },
];
