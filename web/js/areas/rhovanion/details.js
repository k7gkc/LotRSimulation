/** Entdeckungen und Streu-Elemente, Bereich Nebelgebirge und Rhovanion. Felder und Regeln: ../README.md. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { MAT, TAU, line, mirror, oval, rect, rubble, shape, tufts } from "../../hires_kit.js";

// Schräg von unten: gespreizte Handschwingen, kurzer Fächer und Hakenschnabel.
function eagle(p) {
  for (const side of [-1, 1]) {
    const wing = pts => mirror(pts, side);
    shape(p, 0, T.BARK_D, wing([[0,-4], [3,-7], [7,-8], [12,-11], [10,-8.6],
      [12.4,-9], [9.8,-7.1], [12,-7.3], [9,-5.6], [10.8,-5.6], [7,-4], [2,-2.6]]));
    p.add(2, T.BARK_L, wing([[1,-4], [3,-6.8], [7,-7.8], [9,-8.6], [6,-6], [4,-6]]));
    line(p, 3, T.THATCH, wing([[2,-5.5],[3,-6.8],[7,-7.8],[11.6,-10.7]]), .38, .1);
    for (let i = 3; i < 8; i++) line(p, 3, T.INK, wing([[i,-5.7], [i+.6,-3-i*.17]]), .25, .08);
  }
  shape(p, 4, T.BARK, [[-1,-3], [1,-3], [2,0], [0,.5], [-2,0]]);
  shape(p, 6, T.BARK_D, oval(0,-4.4,1.6,3));
  shape(p, 8, T.THATCH, chaikin([[-1.1,-5], [-1.5,-9.5], [.4,-10.4], [2,-9.8], [2,-8.3], [.5,-5.5]], 1));
  shape(p, 10, T.GOLD, [[1.6,-9.6], [3.4,-9], [3.1,-7.9], [2.6,-8.6], [1.4,-8.6]], .2);
  p.add(12, T.INK, oval(.9,-9.2,.3,.3));
}

// Ein Vorderhuf vorgestreckt, die Mähne über dem kurzen Hals.
function pony(p) {
  tufts(p, 0, 0, 5, .65);
  for (const [hip, knee, hoof] of [[-3,-3.7,-3.4],[-2,-2.4,-1.4],[1,.8,.6],[2,2.7,3.3]]) {
    line(p, 1, T.BARK_D, [[hip,-4],[knee,-1.7],[hoof,-.2]], .93,.42);
    p.add(2, T.INK, rect(hoof-.23,-.42,hoof+.52,0));
  }
  line(p, 3, T.BARK_D, [[-3,-5.5],[-4.6,-4.6],[-5,-2.4],[-5.9,-1.5]], 1.15,.3);
  shape(p, 4, T.THATCH, chaikin([[-4,-4],[-3.7,-6.2],[-1,-5.6],[1.3,-5.8],
    [2.7,-8.4],[4,-8.3],[5.8,-6],[5,-5.3],[3.4,-6.2],[2.5,-3.2],[-1,-2.6],[-3.5,-3]], 1));
  p.add(6, T.BARK_D, [[.2,-5.7],[2.5,-8.6],[3.5,-8.3],[3.7,-9.5],[4.2,-8],[3,-7.7],[2.1,-5.8],[2,-6.7]]);
  p.add(7, T.INK, oval(4,-7.2,.26,.26));
  p.add(7, T.BARK, oval(5.2,-5.9,.55,.48));
}

// Offene Plattform zwischen den Astgabeln.
function flet(p) {
  tufts(p, 0, 0, 4, 1);
  shape(p, 0, T.MALL_BARK, [[-3,0],[-1,-2],[-.8,-10],[-4,-15],[0,-12],[3,-17],[1,-9],[1,-2],[2,0]]);
  for (const [x,y] of [[-3,-15],[3,-16],[0,-18]]) {
    p.group();
    shape(p, 0, T.MALL_M, chaikin([[x-4,y],[x-2,y-3],[x+2,y-3],[x+4,y],[x+1,y+2],[x-3,y+1]], 2));
    p.add(2, T.MALL_L, oval(x-1,y-1,2,1));
  }
  p.group();
  for (const side of [-1,1]) {
    line(p, 0, T.BARK_D, [[0,-4],[side*4,-9]], .65);
    line(p, 1, T.WHITE_D, [[side*5,-9],[side*5,-12]], .32);
  }
  shape(p, 2, T.BARK_L, [[-6,-9.5],[6,-9.5],[4.6,-8.2],[-4.6,-8.2]]);
  line(p, 4, T.WHITE, [[-5,-11.8],[0,-10.6],[5,-11.8]], .32);
  for (const x of [2,3.6]) line(p, 4, T.BARK_D, [[x,-9],[x+.5,0]], .25);
  for (let i=1; i<9; i++) line(p, 4, T.BARK_D, [[2+i/18,-9+i],[3.6+i/18,-9+i]], .24);
}

// Heller Ast, von dem der Fangfaden herabhängt.
function spider(p) {
  line(p, 0, T.INK, [[-12,-18.2],[-6,-16.2],[0,-17.2],[8,-15.6]], 2.1,.7);
  line(p, 1, T.BARK_L, [[-12,-18.2],[-6,-16.2],[0,-17.2],[8,-15.6]], 1.45,.35);
  line(p, 2, T.THATCH, [[-11,-18.4],[-5,-16.5],[0,-17.4]], .4,.12);
  line(p, 2, T.BARK, [[-3,-16.4],[2.2,-20.4]], 1.05,.28);
  line(p, 3, T.WHITE, [[0,-17.1],[0,-9.2]], .42);
  for (const side of [-1,1]) {
    for (let i=0; i<4; i++) {
      const leg = mirror([[1,-8+i],[5+i*.85,-13+i*3],[8+i*.65,-10+i*3.4]], side);
      line(p, 1, T.TOWER_D, leg, 1.25, .48);
      line(p, 2, T.ROCK_L, leg, .42, .16);
    }
    line(p, 3, T.BARK_D, mirror([[.7,-4],[1.4,-2.6],[.4,-1.6]],side), .7,.12);
  }
  shape(p, 4, T.ROCK_M, oval(0,-9,3,3.9));
  p.add(5, T.TOWER_D, oval(.14,-8.8,2.74,3.67));
  p.add(6,T.ROCK_M, [[-2,-10],[0,-11.6],[2,-10],[0,-10.4]]);
  shape(p, 7, T.TOWER_M, oval(0,-5,2.1,1.9));
  for (const x of [-.8,.8]) p.add(9,T.GOLD,oval(x,-4.5,.4,.4));
}

// Gestreifte Markise und zwei kleine Segel.
function toys(p) {
  tufts(p, 0, 0, 5, .8);
  for (const x of [-4,4]) line(p, 0, T.BARK_D, [[x,0],[x,-8]], .52);
  shape(p, 1, T.BARK_L, rect(-4.7,-2.6,4.7,-.6));
  shape(p, 3, T.ROOF_R, [[-5.6,-6.9],[-4,-10],[4,-10],[5.6,-6.9]]);
  for (const i of [-1,0,1]) {
    p.add(5,T.WHITE,[[3*i-1,-6.9],[2.2*i-.65,-10],[2.2*i+.65,-10],[3*i+1,-6.9]]);
  }
  // Zwei kleine Segelschiffe auf der Verkaufstheke.
  for (const x of [-2,2]) {
    shape(p, 6, T.ROOF_BD, [[x-1.8,-3.5],[x+1.8,-3.5],[x+1,-2.7],[x-1,-2.7]], .18);
    line(p, 8, T.INK, [[x-.5,-3.5],[x-.5,-6.3]], .26);
    shape(p, 9, T.WHITE, [[x-.4,-6.2],[x+1.3,-3.9],[x-.4,-3.9]], .2);
  }
}

// Gebrochene Spitze, schattige rechte Flanke.
function durinsStone(p) {
  tufts(p, 0, 0.8, 6, 1.6);
  rubble(p, 0, 0.8, 4.6, 7, MAT.stone);
  shape(p, 0, T.STONE_L, [[-1.8,0],[-1.5,-8],[1.5,-8],[1.9,0]], .46);
  p.add(2, T.ROCK_D, [[.6,0],[.4,-8],[1.5,-8],[1.9,0]]);
  p.group();
  shape(p, 0, T.STONE_L, [[-1.5, -7.6], [-1.2, -9.4], [-0.3, -8.6], [0.4, -10.2], [1.4, -8.8], [1.5, -7.6]], 0.24); // abgebrochen
  for (let i = 0; i < 4; i++) line(p, 2, T.HATCH, [[-0.7, -2 - i * 1.4], [-0.2, -2.5 - i * 1.4], [0.4, -1.9 - i * 1.4]], 0.14); // verwitterte Runen
  p.add(3, T.MOSS, [[-1.1, 0.4], [-1.1, -2.6], [-0.7, -1.4], [-0.4, 0.4]]);
}

// Breite Horste aus goldenen Sternen und weißen Kelchen, damit sie bei 10× tragen.
function elanor(p, v) {
  const count = 7 + v % 3;
  for (let i = 0; i < count; i++) {
    const x = (i/(count-1)-.5)*11, y = -1.6-p.rng()*.5-(i%2)*2.1;
    line(p, 0, T.LEAF_D, [[x*.7,0],[x,y]], .38,.18);
    p.add(1, T.LEAF_M, [[x*.7,0],[x-1.6,-1.1],[x,-.6]]);
    if ((v+i)%3 === 0) {
      shape(p, 2, T.WHITE, [[x-1.15,y+.45],[x-.8,y-1.15],[x,y-.45],[x+.9,y-1.25],[x+1.15,y+.4],[x,y+.85]], .22);
      p.add(4, T.GOLD_D, oval(x, y-.15, .28, .22, 6));
    } else {
      shape(p, 2, T.GOLD, Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? .85 : 2.15; return [x + Math.sin(k*TAU/10)*r, y - Math.cos(k*TAU/10)*r]; }), .2);
      p.add(4, T.GOLD_D, oval(x, y, .38, .32, 7));
    }
  }
}

export const DETAILS = [
  {
    id: "rhovanion-adler", x: 3870, y: 996, stage: 1, scale: .64, up: 12, down: 1, half: 13,
    name_de: "Adler im Aufwind", name_en: "Eagle on the updraft",
    text_de: "Von den Osthängen des Nebelgebirges spähen große Adler ins Tal. Einst holten sie Thorins Gefährten aus den brennenden Wipfeln.",
    text_en: "Great eagles watch the valley from the eastern slopes of the Misty Mountains. Once they carried Thorin’s company out of the burning treetops.",
    canon: "buch", source: "Der Hobbit, Kapitel 6", draw: eagle,
  },
  {
    id: "rhovanion-pony", x: 4011, y: 1026, stage: 2, scale: .58, up: 10, down: 1, half: 6.5,
    name_de: "Pony bei Beorns Hof", name_en: "Pony by Beorn’s hall",
    text_de: "Beorn lieh den Reisenden Ponys für den Weg zum Düsterwald. Am Waldrand mussten sie die Tiere umkehren lassen.",
    text_en: "Beorn lent the travellers ponies for the journey to Mirkwood. At the forest edge they had to send the animals home.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: pony,
  },
  {
    id: "rhovanion-flett", x: 3774, y: 1349, stage: 2, scale: .69, up: 22, down: 2, half: 8, clear: true,
    name_de: "Wachtflett", name_en: "Watch flet",
    text_de: "Am Rand von Lothlórien führt eine Strickleiter zu einem offenen Baumplatz. Von dort aus bewachen die Elben die Zugänge zum Wald.",
    text_en: "At the edge of Lothlórien a rope ladder leads to an open platform in the branches. From here the Elves guard the approaches to the wood.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: flet,
  },
  {
    id: "rhovanion-spinne", x: 4130, y: 966, stage: 3, scale: .72, up: 22, down: 1, half: 13, clear: true,
    name_de: "Spinne am Seidenfaden", name_en: "Spider on a silk thread",
    text_de: "Abseits des Elbenpfades jagen große Spinnen. Sie wickeln ihre Beute in Seide und hängen sie in die Äste.",
    text_en: "Great spiders hunt away from the Elf-path. They wrap their prey in silk and hang it from the branches.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: spider,
  },
  {
    id: "rhovanion-spielzeug", x: 4349, y: 904, place: "Dale", stage: 4, scale: .46, up: 11, down: 1, half: 6,
    name_de: "Spielzeug aus Thal", name_en: "Toys from Dale",
    text_de: "Spielzeug aus Thal gelangte bis ins Auenland. Hier hat ein Händler zwei kleine Segelboote unter seinem gestreiften Dach ausgestellt.",
    text_en: "Toys from Dale reached even the Shire. Here a trader displays two little sailing boats under a striped awning.",
    canon: "frei", source: "Frei ergänzt: Stand und Boote; Spielzeug aus Thal: Der Herr der Ringe, Buch I, Kapitel 1", draw: toys,
  },
  {
    id: "rhovanion-durins-stein", x: 3735, y: 1323, stage: 3, scale: 0.74, up: 11, down: 2, half: 6, clear: true,
    name_de: "Durins Stein", name_en: "Durin's Stone",
    text_de: "Die geborstene Säule erinnert an Durin den Unsterblichen. Auf dem Weg aus Moria zeigte Gimli Frodo und Sam den Stein.",
    text_en: "The broken pillar commemorates Durin the Deathless. On the way out of Moria, Gimli showed the stone to Frodo and Sam.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: durinsStone,
  },
];

export const SCATTER = [
  { id: "rhovanion-elanor", stage: 3, every: 13, scale: 1.35, up: 7.4, half: 8.4, shapes: [[3836, 1298, 36, 22]], variants: 6, draw: elanor },
];
