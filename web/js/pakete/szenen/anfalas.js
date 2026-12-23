/** Neue Fassungen der Anfalas-Motive: wenige große Figuren mit heller Kante. Maßstab wie in eriador.js. */

import { TONE as T, blob, chaikin } from "../../hires_art.js";
import { line, oval, rect, shape, soil } from "../../hires_kit.js";
import { horse, limb, man, rim, walk } from "./figures.js";

const march = (s) => walk(s, 1.3, 0.5, [[[1.6, -4], [2.4, -3.4]], [[-1.4, -4], [-1.8, -2.8]]]);
const spear = (p, x, y, h) => { line(p, 9, T.BARK_D, [[x, y], [x, y - h]], 0.44); shape(p, 10, T.STONE_L, [[x - 0.6, y - h], [x, y - h - 2], [x + 0.6, y - h]], 0.18); };

/** Aus Anfalas: ein Hirte mit Stab und Hund, ein Jäger mit Langbogen, ein Gerüsteter Golasgils. */
export function anfalasMarch(p) {
  soil(p, 0, 1.8, 19, 2.2, T.EARTH);
  const go = (lean, a) => walk(1, 1.4, lean, a ?? [[[1.6, -4], [2.4, -3.4]], [[-1.4, -4], [-1.8, -2.8]]]);
  const folk = (x, y, k, lean, o, a) => { p.group(); man(p, x, y, k, go(lean, a), { leg: T.BARK_D, rim: T.STONE_L, rimW: 1.3, w: 1.6, ...o }); };
  // lose Kolonne nach Osten, ungleiche Abstände; hinten zuerst
  folk(-16.4, 1, 0.94, 1.2, { cloak: T.BARK_D, hood: T.BARK });
  p.group(); line(p, 0, T.BARK_D, [[-18.6, -2], [-14.2, -7.4]], 0.4); shape(p, 1, T.THATCH_D, oval(-18, -4.4, 1.5, 1.2, 9), 0.18); // Bündel am Stock
  folk(-10.6, 2.4, 1, 0.6, { cloak: T.THATCH_D, hat: T.BARK_D, beard: T.STONE_L });
  line(p, 9, T.BARK_D, chaikin([[-7.8, 2.4], [-7.8, -6.2], [-6.9, -7.6], [-6.1, -6.6]], 2, false), 0.42);
  folk(-6.4, 0.4, 0.92, 0.8, { cloak: T.PINE_D, hood: T.PINE_D });
  line(p, 9, T.BARK_L, chaikin([[-10, -2], [-9.4, -7], [-6, -9.8]], 2, false), 0.42, 0.3);
  folk(1.2, 2, 1.02, 0.4, { cloak: T.BARK, hair: T.BARK_D });
  spear(p, 3.6, 2, 8.6);
  folk(6, 0.6, 0.9, 0.9, { cloak: T.THATCH_D, hood: T.BARK_D });
  line(p, 9, T.BARK_D, [[4, -2], [8.2, -9]], 0.4); shape(p, 10, T.STONE_L, [[7.6, -8.4], [9.6, -9.6], [9, -7.6]], 0.16); // geschulterte Axt
  folk(13.4, 1.6, 1.04, 0.4, { cloak: T.TOWER_M, leg: T.TOWER_D, hood: T.STONE }); // der Gerüstete voran
  spear(p, 16, 1.6, 10); shape(p, 11, T.BARK_D, oval(11.8, -2.6, 1.5, 2, 12), 0.22); p.add(12, T.STONE_L, oval(11.8, -2.6, 0.45, 0.55, 8));
  p.group(); // Hund
  const q = ([a, b]) => [-1.8 + a * 0.85, 3.8 + b * 0.85];
  for (const l of [[[-1.4, -1.4], [-1.8, 0]], [[1.2, -1.4], [1.6, 0]]]) limb(p, T.BARK_D, l.map(q), 0.55, 0.32);
  shape(p, 2, T.BARK_D, chaikin([[-2.2, -2.2], [1, -2.6], [1.8, -1.4], [-1.8, -1]].map(q), 1), 0.2);
  shape(p, 3, T.BARK_D, oval(...q([2.2, -2.8]), 0.9, 0.8, 9), 0.2); line(p, 4, T.BARK_D, [[-2, -2], [-3, -3.4]].map(q), 0.45, 0.2);
}

/** Die Grünen von den Hügeln: Hirluin zu Pferd mit dem Banner, zwei Speerträger. */
export function greenCompany(p) {
  soil(p, 0, 1.4, 16, 1.8, T.EARTH);
  p.group(); // das Banner hinter dem Reiter
  line(p, 0, T.BARK_D, [[5.6, -5], [5.6, -18]], 0.6);
  shape(p, 1, T.LEAF_D, [[5.5, -18], [-2.6, -17.2], [-0.4, -14.8], [-2.6, -12.4], [5.5, -12]], 0.26);
  p.add(3, T.WHITE, chaikin([[-0.2, -14], [1.2, -15.6], [2.6, -14.4], [3.8, -15.2], [4.6, -13.6], [1.8, -13.2]], 1));
  p.group(); horse(p, 8.6, 1, 1.4, 1, T.WHITE, { mane: T.WHITE_D, rim: T.WHITE });
  p.group(); // Hirluin im Sattel
  man(p, 7.8, -2.6, 1, { feet: [[1.4, 0], [1.8, 0.4]], knees: [[1.8, -2.4], [2, -2]], hip: [0, -2.8], neck: [0.1, -5.6], head: [0.3, -6.6], arms: [[[-1.6, -4.6], [-2.2, -6]], [[1.6, -4], [3, -3.6]]] }, { cloak: T.PINE_M, leg: T.PINE_D, hair: T.GOLD, rim: T.WHITE, rimW: 1.7, w: 1.5, flare: [-3, -1.4] });
  for (const [x, y, k] of [[-4.6, 2.4, 1.08], [-12, 1.4, 1.04]]) {
    p.group();
    man(p, x, y, k, march(1), { cloak: T.PINE_M, leg: T.PINE_D, hood: T.LEAF_D, rim: T.WHITE_D, rimW: 1.7, w: 1.5 });
    spear(p, x + 2.8, y, 10); shape(p, 11, T.LEAF_M, oval(x - 1.4, y - 4.2, 1.6, 2, 12), 0.22);
  }
}

/** Schützen vom Schwarzgrund: einer spannt stehend, einer kniet, die Strohscheibe steckt voller Pfeile. */
export function archers(p) {
  soil(p, 0, 1.6, 16, 2, T.EARTH);
  const bow = (x, y) => { // gespannter Langbogen mit Pfeil, Hand bei (x, y)
    line(p, 9, T.BARK_L, chaikin([[x - 1.2, y - 4.8], [x + 0.8, y], [x - 1.2, y + 4.8]], 2, false), 0.66, 0.5);
    line(p, 10, T.WHITE_D, [[x - 1.2, y - 4.8], [x - 3.6, y], [x - 1.2, y + 4.8]], 0.2);
    line(p, 11, T.WHITE, [[x - 3.6, y], [x + 2.6, y]], 0.32);
  };
  p.group(); man(p, -10.4, 1.6, 1.18, walk(1, 1.4, 0, [[[2, -5.2], [3.8, -5.4]], [[-1.8, -5.6], [0, -5.4]]]), { cloak: T.TOWER_D, leg: T.BARK_D, hair: T.INK, rim: T.WHITE, rimW: 1.7, w: 1.5 }); bow(-6, -4.8);
  p.group(); man(p, -1.6, 3.4, 1.1, { feet: [[-2, 0], [1.4, 0]], knees: [[-1.4, -0.4], [2, -2]], hip: [-0.2, -2], neck: [0.2, -4.6], head: [0.5, -5.6], arms: [[[2, -3.8], [3.6, -4]], [[-1.2, -3.6], [0.4, -4]]] }, { cloak: T.PINE_D, leg: T.BARK_D, hood: T.TOWER_D, rim: T.WHITE_D, rimW: 1.7, w: 1.5 }); bow(2.4, -1);
  p.group(); // die Scheibe
  for (const d of [-1, 1]) line(p, 0, T.BARK_D, [[11.6 + d * 2.4, 2], [11.6, -5]], 0.7);
  shape(p, 1, T.THATCH, oval(11.6, -4.4, 3, 3.4, 18), 0.28);
  p.add(3, T.WHITE, oval(11.6, -4.4, 2, 2.3, 14)); p.add(4, T.ROOF_R, oval(11.6, -4.4, 0.9, 1, 10));
  for (const [a, b] of [[-0.4, -0.8], [0.9, 0.6]]) line(p, 6, T.BARK_D, [[11.6 + a, -4.4 + b], [8.4 + a, -5 + b]], 0.32);
}

/** Ganggrab in Andrast: heller Steinwächter vor schwarzem Eingang, dahinter der Hügel. */
export function druedainBarrow(p) {
  p.group(); shape(p, 0, T.HILL_D, chaikin([[-11, 1], [-7.6, -6], [-1, -8.6], [5, -6.4], [8.4, 1]], 2), 0.28);
  p.group(); // Eingang unter schweren Platten
  p.add(0, T.INK, rect(-4.6, -5, 0.8, 0.6));
  for (const x of [-6.4, 0.6]) shape(p, 1, T.STONE_L, rect(x, -5.4, x + 1.9, 0.8), 0.26);
  shape(p, 2, T.STONE_L, [[-7.4, -5.2], [-6.4, -7.4], [2.8, -7.6], [3.8, -5.4]], 0.26);
  p.group(); // der Wächter: uralter Steinsitzer, gedrungen, Arme über dem Wanst, Gesicht im Schatten der Brauen
  shape(p, 0, T.STONE, [[3.9, 3.6], [4.4, 1.4], [6.2, 0.8], [10.8, 0.8], [12.8, 1.6], [13.2, 3.6]], 0.3); // untergeschlagene Beine
  shape(p, 1, T.STONE, [[5.2, 1.4], [5, -1.8], [6.6, -3], [10.4, -3], [12, -1.6], [11.8, 1.4]], 0.3);
  shape(p, 2, T.STONE, [[6.6, -2.8], [6.9, -5.4], [7.7, -6.3], [9.6, -6.2], [10.4, -5.1], [10.3, -2.8]], 0.28);
  p.add(3, T.INK, [[6.9, -4.9], [10.3, -4.9], [10.1, -4.2], [8.9, -4.45], [8.5, -3.7], [8.1, -4.45], [7, -4.2]]); // Brauenschatten
  line(p, 4, T.INK, [[7.8, -3.2], [9.3, -3.2]], 0.28);
  line(p, 5, T.INK, [[5.5, -1.4], [6.4, 0.3], [8.2, 0.7]], 0.3); line(p, 5, T.INK, [[11.5, -1.3], [10.6, 0.3], [8.8, 0.7]], 0.3);
  line(p, 6, T.INK, [[4.9, 2.6], [8.4, 1.9], [12.2, 2.7]], 0.25);
}
