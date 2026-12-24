/** Schritt 3: Feuer der Waldelben, graue Elbenboote, Seil über dem Celebrant. Die Lage folgt Lichtung und Flusslauf der Karte. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, shape, tufts } from "../../hires_kit.js";
import { elfBoat, figure, fireTree, limb, mallorn } from "./gestalten.js";

const GLOW_WIDE = fx({ soft: true, a: 0.85 }), GLOW_NEAR = fx({ soft: true, a: 1 });

const SIT = { hip: [0, 0.17], neck: [0.05, 0.51], feet: [[0.3, 0.02], [0.24, 0]], hands: [[0.22, 0.3], [0.2, 0.26]] };

/** Hohes Feuer zwischen zwei alten Stämmen, der Schein liegt auf Rinde, Laub und Gewändern. */
export function elfFire(p) {
  p.group();
  p.add(0, T.GLOW, oval(0.1, -0.4, 8.8, 4.2, 24), GLOW_WIDE);
  p.add(1, T.GLOW, oval(0.1, -3.6, 5.6, 5.2, 24), GLOW_WIDE);
  fireTree(p, -5.35, -1.5, 13.2, 7.6, 1, 1.5);
  fireTree(p, 5.55, -2.1, 12.2, 7.2, -1, -1.3);
  for (const [x, y, d] of [[-2.3, -7.4, 2.2], [2.6, -7.0, 2.4], [-7.05, -6.9, 2.2]]) { // Laternen im Geäst
    line(p, 6, T.BARK_D, [[x, y - d], [x, y]], 0.08);
    shape(p, 6, T.WINDOW, [[x - 0.22, y], [x + 0.22, y], [x + 0.28, y + 0.55], [x, y + 0.75], [x - 0.28, y + 0.55]], 0.12);
  }
  tufts(p, 0, 1.8, 8.0, 1.5, T.LEAF_D);
  // hinter dem Feuer: zwei im Reigen, die Arme verbunden
  figure(p, -2.55, -1.75, 2.9, 1, { coat: T.LEAF_L, dark: T.LEAF_M, robe: 0.07, lit: 1, hair: T.THATCH, hip: [0.02, 0.5], neck: [-0.03, 0.84], hands: [[0.3, 0.86], [-0.28, 0.7]], feet: [[0.12, 0.05], [-0.09, 0]] });
  figure(p, 2.85, -1.9, 3.0, -1, { coat: T.MALL_M, dark: T.GOLD_D, robe: 0.07, lit: -1, hair: T.BARK_D, neck: [-0.02, 0.84], hands: [[0.32, 0.8], [-0.24, 0.78]], feet: [[0.13, 0.04], [-0.1, 0]] });

  p.group();
  p.add(0, T.GLOW, oval(0.15, -1.2, 4.6, 3.6, 20), GLOW_NEAR);
  p.add(1, T.TOWER_D, oval(0.15, 0.1, 1.75, 0.55, 14));
  for (let i = 0; i < 9; i++) { // Steinkreis, vorn dunkel gegen das Licht
    const a = (i / 9) * Math.PI * 2 + 0.2, q = [0.15 + Math.cos(a) * 1.75, 0.12 + Math.sin(a) * 0.55];
    shape(p, Math.sin(a) > 0 ? 6 : 2, Math.sin(a) > 0 ? T.ROCK_D : T.ROCK_L, blob(...q, 0.34, 0.24, 6, p.rng, 0.2, a), 0.12);
  }
  for (const [a, b] of [[[-1.15, 0.2], [0.75, -0.75]], [[1.4, 0.22], [-0.55, -0.7]], [[-0.3, 0.36], [0.35, -0.95]]]) {
    line(p, 3, T.INK, [a, b], 0.52, 0.36);
    line(p, 4, T.BARK, [a, b], 0.36, 0.2);
  }
  const flame = (pts) => chaikin(pts.map(([x, y]) => [0.12 + (x - 0.12) * 1.22, y * 1.28]), 1);
  shape(p, 4, T.LAVA, flame([[-0.95, 0.05], [-1.1, -1.1], [-0.65, -2.0], [-0.6, -2.85], [-0.1, -2.1], [0.15, -3.0], [0.1, -4.3], [0.75, -3.1], [0.8, -2.2], [1.15, -2.55], [1.35, -1.2], [1.15, 0.0], [0.1, 0.25]]), 0.1);
  p.add(6, T.LAVA_H, flame([[-0.75, 0.0], [-0.85, -1.05], [-0.4, -1.95], [0.0, -1.6], [0.35, -3.3], [0.7, -2.1], [1.05, -1.1], [0.95, -0.05], [0.1, 0.15]]));
  p.add(7, T.WINDOW, flame([[-0.4, 0.02], [-0.45, -0.75], [0.0, -1.35], [0.32, -2.1], [0.6, -0.9], [0.6, 0.0]]));
  for (const [x, y, r] of [[-0.7, -5.0, 0.14], [0.9, -6.0, 0.16], [0.2, -7.0, 0.13], [1.4, -4.8, 0.12], [-0.25, -8.2, 0.1]]) p.add(6, T.LAVA_H, oval(x, y, r, r * 1.3, 6));

  // links sitzt ein Harfner auf einem Stamm, rechts steht einer mit Trinkhorn
  p.group();
  shape(p, 0, T.BARK, [[-6.0, 0.55], [-5.9, -0.1], [-3.5, -0.2], [-3.3, 0.45]], 0.16);
  p.add(2, T.GOLD_D, [[-3.65, 0.4], [-3.75, -0.15], [-3.5, -0.2], [-3.3, 0.45]]);
  figure(p, -4.6, 0.75, 3.0, 1, { ...SIT, hip: [0, 0.26], neck: [0.03, 0.61], coat: T.PINE_L, dark: T.PINE_M, lit: 1, hair: T.BARK_D, hands: [[0.3, 0.52], [0.24, 0.42]], cloak: T.MIRK_D, fall: [-0.16, 0.16] });
  p.group();
  const harp = chaikin([[-3.95, -0.3], [-3.3, -0.55], [-3.05, -1.5], [-3.3, -2.35], [-3.75, -2.1], [-4.15, -2.3]], 2, false);
  line(p, 0, T.INK, harp, 0.34, 0.24); // Harfe auf dem Knie
  line(p, 1, T.GOLD, harp, 0.2, 0.12);
  line(p, 1, T.GOLD_D, [[-4.15, -2.3], [-3.95, -0.3]], 0.13);
  for (const f of [0.2, 0.4, 0.6, 0.8]) line(p, 1, T.THATCH, [[lerp(-3.95, -4.13, f), lerp(-0.3, -2.15, f)], [lerp(-3.3, -3.35, f), lerp(-0.6, -2.2, f)]], 0.045);
  figure(p, 4.5, 0.65, 3.1, -1, { coat: T.LEAF_M, dark: T.LEAF_D, robe: 0.3, lit: -1, hair: T.THATCH_D, cloak: T.MIRK_D, hands: [[0.28, 0.79], [0.1, 0.45]], feet: [[0.1, 0.01], [-0.07, 0]] });
  shape(p, 3, T.WHITE_D, [[3.75, -1.85], [3.45, -2.05], [3.3, -2.35], [3.62, -2.32]], 0.1);

  // vorn, vom Rücken gesehen: dunkle Umrisse gegen die Glut
  figure(p, -1.75, 2.35, 3.0, 1, { ...SIT, feet: [[0.3, 0.06], [-0.2, 0.03]], hands: [[0.24, 0.24], [-0.17, 0.12]], coat: T.MIRK_D, dark: T.TOWER_D, back: true, hair: T.BARK_D, belt: false, robe: 0.0 });
  figure(p, 2.3, 2.45, 3.0, -1, { ...SIT, neck: [0.09, 0.5], coat: T.MIRK_M, dark: T.TOWER_D, back: true, hood: T.MIRK_D, belt: false, robe: 0.0 });
}

/** Drei graue Boote am Anleger: zwei liegen in der Strömung, eines wird am Ufer beladen. */
export function elfBoats(p) {
  const grey = { coat: T.STONE, dark: T.ROCK_D };
  // Steg vom Südufer in den Fluss
  p.group();
  for (const [x, y] of [[-3.6, -2.9], [-2.3, -3.0]]) line(p, 0, T.BARK_D, [[x, y + 0.9], [x, y - 0.75]], 0.3, 0.26);
  shape(p, 1, T.STONE_L, [[-3.75, -3.0], [-2.15, -3.1], [-1.75, 0.5], [-3.65, 0.7]], 0.18);
  for (let i = 0; i < 6; i++) line(p, 3, T.HATCH, [[-3.72, -2.45 + i * 0.52], [-2.08 + i * 0.06, -2.55 + i * 0.52]], 0.09);
  p.add(3, T.STONE, [[-2.45, -3.08], [-2.15, -3.1], [-1.75, 0.5], [-2.15, 0.52]]);

  // vorderes Fahrtboot: zwei der Gefährten sitzen schon darin
  elfBoat(p, -8.0, -3.05, Math.PI - 0.06, 10.4, {
    crew: (at) => {
      const seat = (t, o) => { const [x, y] = at(t, 0, 0.1); figure(p, x, y, 2.65, -1, { ...SIT, afloat: true, belt: false, ...o }); };
      seat(0.36, { coat: T.BARK_L, dark: T.BARK, hood: T.ROCK_L, cloak: T.ROCK_L, fall: [-0.14, 0.08] });
      seat(-0.42, { ...grey, hair: T.THATCH, hands: [[0.3, 0.3], [0.26, 0.4]] });
    },
  });
  p.group();
  line(p, 0, T.BARK_D, [[-6.05, -5.25], [-7.2, -2.3]], 0.17, 0.15); // Stechpaddel des Elben im Heck
  shape(p, 1, T.BARK_L, chaikin([[-7.05, -2.7], [-7.5, -2.0], [-7.45, -1.5], [-7.1, -1.8], [-6.85, -2.6]], 1), 0.1);

  // zweites Boot, folgt dem Knick nach Süden
  elfBoat(p, 2.3, 0.6, 0.72, 10.4, {
    hull: T.WHITE_D, shade: T.STONE,
    crew: (at) => {
      for (const [t, tone] of [[-0.32, T.THATCH_D], [0.22, T.MOSS]]) { const [x, y] = at(t, 0, 0.55); shape(p, 5, tone, chaikin(blob(x, y, 0.75, 0.5, 7, p.rng, 0.16), 1), 0.13); line(p, 7, T.BARK_D, [[x - 0.1, y - 0.5], [x + 0.1, y + 0.4]], 0.1); }
    },
  });
  p.group();
  line(p, 0, T.THATCH, [[-2.3, -3.5], [-1.5, -2.5], [-0.75, -2.4]], 0.13, 0.1); // Leinen am Steg
  line(p, 0, T.THATCH, [[-3.6, -3.4], [-4.0, -3.0], [-4.1, -3.35]], 0.13, 0.1);

  // Elb auf dem Steg hält das Boot
  figure(p, -2.75, -0.9, 2.7, 1, { ...grey, coat: T.WHITE_D, robe: 0.28, hair: T.THATCH, cloak: T.STONE, hands: [[0.27, 0.6], [0.2, 0.42]] });

  tufts(p, -6.5, 4.4, 6.5, 1.0, T.LEAF_D);
  // drittes Boot, halb auf dem Gras
  elfBoat(p, -8.1, 2.9, 0.1, 10.2, {
    crew: (at) => { for (const t of [-0.45, -0.1]) { const [x, y] = at(t, 0, 0.5); shape(p, 5, T.THATCH_D, chaikin(blob(x, y, 0.8, 0.5, 7, p.rng, 0.14), 1), 0.13); } },
  });
  figure(p, -10.4, 5.1, 2.65, 1, { coat: T.BARK_L, dark: T.BARK, hair: T.BARK_D, cloak: T.ROCK_L, hip: [-0.04, 0.47], neck: [0.12, 0.77], hands: [[0.33, 0.62], [0.3, 0.55]], feet: [[0.13, 0.01], [-0.16, 0]] });
  p.group();
  shape(p, 0, T.THATCH_D, chaikin(blob(-9.15, 3.3, 0.72, 0.52, 7, p.rng, 0.12), 1), 0.13); // Bündel in den Händen
  figure(p, -2.2, 4.6, 1.8, -1, { coat: T.THATCH, dark: T.BARK, hair: T.BARK, cloak: T.ROCK_L, head: [0.05, 0.925], hands: [[0.17, 0.5], [0.05, 0.42]] });
}

/** Seil über dem schnellen Fluss: ein Baum am hinteren, einer am vorderen Ufer, drei Seile dazwischen. */
export function celebrantRope(p) {
  const A = [-7.0, -2.3], B = [7.0, 4.3];
  const rope = (up, sag) => Array.from({ length: 15 }, (_, i) => { const f = i / 14; return [lerp(A[0] + 0.3, B[0] - 0.4, f), lerp(A[1], B[1], f) - up + Math.sin(f * Math.PI) * sag]; });
  const low = rope(1.4, 1.0), left = rope(3.35, 0.85), right = rope(3.0, 1.2);
  const draw = (pts, w) => { line(p, 0, T.INK, pts, w + 0.2); line(p, 1, T.WHITE, pts, w); };

  p.group(); // Strömung und Steine im Bach
  for (const [x, y] of [[-3.8, 0.9], [-1.6, 1.3], [0.9, 0.35], [2.6, 0.7], [4.4, 0.0]]) line(p, 0, T.FOAM, [[x - 0.7, y + 0.05], [x, y - 0.12], [x + 0.8, y + 0.04]], 0.16, 0.05);
  for (const [x, y, r] of [[-2.7, 1.9, 0.55], [3.5, 1.35, 0.6], [1.8, -0.75, 0.45], [-4.8, 0.05, 0.42]]) { shape(p, 1, T.STONE, chaikin(blob(x, y, r, r * 0.6, 7, p.rng, 0.2), 1), 0.14); p.add(3, T.STONE_L, blob(x - r * 0.25, y - r * 0.2, r * 0.5, r * 0.25, 6, p.rng, 0.2)); }

  tufts(p, 4.5, 5.0, 4.5, 0.7, T.LEAF_M);
  tufts(p, -7, -1.6, 3.5, 0.6, T.LEAF_M);
  mallorn(p, A[0], A[1], 13.6, 9.2, 0.4);
  p.group();
  for (const u of [1.4, 3.0, 3.35]) line(p, 0, T.STONE, [[A[0] - 0.75, A[1] - u - 0.05], [A[0] + 0.75, A[1] - u + 0.05]], 0.24);
  // Elb am hinteren Ufer, hält das Handseil
  figure(p, -4.9, -1.5, 3.0, 1, { coat: T.STONE, dark: T.ROCK_D, robe: 0.3, hair: T.THATCH, cloak: T.ROCK_M, hands: [[0.24, 0.72], [0.12, 0.8]] });

  p.group(); draw(left, 0.17);
  p.group(); draw(low, 0.28);
  // auf dem Seil: Arme an beiden Handseilen, Füße hintereinander
  const mid = low[7];
  figure(p, mid[0] - 0.1, mid[1] - 0.05, 2.9, 1, { afloat: true, coat: T.BARK_L, dark: T.BARK, hood: T.STONE, cloak: T.STONE, fall: [-0.3, 0.2], hip: [-0.02, 0.48], neck: [0.03, 0.81], feet: [[0.2, -0.02], [-0.18, 0.03]], hands: [[0.27, 0.62], [-0.2, 0.66]] });
  p.group(); draw(right, 0.17);

  mallorn(p, B[0], B[1], 16.2, 10.4, -0.5);
  p.group();
  for (const u of [1.4, 3.0, 3.35]) line(p, 0, T.STONE, [[B[0] - 0.85, B[1] - u - 0.05], [B[0] + 0.85, B[1] - u + 0.05]], 0.26);
  // am vorderen Ufer warten zwei, der Kleinere sieht zu Boden
  figure(p, 3.9, 5.1, 2.9, -1, { coat: T.BARK_L, dark: T.BARK, hair: T.BARK_D, cloak: T.STONE, hands: [[0.12, 0.46], [0.02, 0.44]] });
  figure(p, 2.0, 5.5, 1.9, -1, { coat: T.THATCH, dark: T.BARK, hair: T.BARK, cloak: T.LEAF_L, nod: 0.5, head: [0.05, 0.92] });
}
