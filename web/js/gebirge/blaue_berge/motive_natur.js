/** Blaue Berge: Fels, Eis, Wasser und Tiere. */

import { TONE as T, blob, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { FELS, HALB, HAUCH, ZART, adler, bloecke, boden, fuss, oeffnung, robbe, steinbock } from "./motive_teile.js";

const UFER = fx({ feather: 0.9, a: 0.9 });

function bruchkante(p) { // abgestürzte Bänke am Fuß der Wand, die Wand selbst ist Gelände
  const [hell, dunkel, licht] = FELS(p);
  for (const [x, y, w, h, d] of [[-9.4, -0.6, 2.1, 1.7, 0.4], [-3.4, 0.4, 2.3, 2.1, -0.5], [3.6, -0.4, 1.9, 1.5, 0.5], [8.8, 0.5, 1.6, 1.3, -0.3]]) { // schräg liegende Bänke
    p.group();
    p.add(0, T.SHADOW, oval(x + 0.6, y + 0.1, w * 1.15, 0.4, 10));
    const r = [[x - w, y], [x - w * 0.9, y - h * 0.6 - d], [x - w * 0.1, y - h - d * 0.3], [x + w * 0.9, y - h * 0.7 + d], [x + w, y - 0.1]];
    shape(p, 1, hell, r, 0.12); p.add(3, dunkel, [[x + w * 0.2, y], [x + w * 0.1, y - h * 0.6], r[3], r[4]], HALB); p.add(3, licht, [r[1], r[2], r[3], [x + w * 0.1, y - h * 0.6]], HALB);
    line(p, 4, T.HATCH, [[x - w * 0.8, y - h * 0.3 - d * 0.5], [x + w * 0.1, y - h * 0.3]], 0.12, 0.06);
  }
  bloecke(p, -3, 0.8, 9.6, 1.4, 17, 1.1);
  bloecke(p, 9.4, 1, 4.6, 0.9, 8, 0.8);
}

function bergsee(p) {
  p.flat(() => {
  p.group();
  p.add(0, T.ROCK_D, chaikin(blob(0.3, -0.4, 12.4, 4.4, 16, p.rng, 0.1), 1), HAUCH);
  const see = chaikin(blob(0, 0, 9.2, 2.9, 13, p.rng, 0.24), 2);
  p.add(1, T.ROCK_D, see.map(([x, y]) => [x * 1.05, y * 1.07 - 0.1]), ZART); p.add(2, T.WATER, see, UFER); p.add(3, T.SHADOW, see, UFER); p.add(3, T.ROCK_D, see, fx({ feather: 1.4, a: 0.35 }));
  p.add(3, T.ROOF_BD, chaikin([[-7.6, -1.2], [-4, -2.4], [1, -2.7], [5.6, -2], [3.4, -0.7], [1, -1.3], [-1.6, 0.1], [-4, -1]], 1), HALB); // der Berg im Wasser
  for (let i = 0; i < 7; i++) { const x = -6 + p.rng() * 11, y = 0.4 + p.rng() * 1.6; line(p, 4, i % 3 ? T.WATER_L : T.FOAM, [[x - 0.9, y], [x, y - 0.12], [x + 1, y]], 0.15, 0.04); }
  });
  bloecke(p, 7.6, 2.3, 3.4, 0.7, 8, 0.85); bloecke(p, -9, -1.4, 1.8, 1.2, 6, 0.8);
  p.group();
  for (let i = 0; i < 11; i++) { const x = -7.6 + p.rng() * 4.4, y = 2.6 + p.rng() * 0.8; line(p, 0, T.THATCH_D, [[x, y], [x + 0.3, y - 1.4 - p.rng()]], 0.16, 0.05); }
}

function gletscher(p) {
  const mitte = chaikin([[-6.4, -12.4], [-6.6, -9.6], [-3, -7.8], [-2.4, -5], [1.6, -3.6], [2.2, 0]], 2, false), breit = (t) => 1.1 + Math.sin(Math.min(1, t * 1.5) * 1.57) * 1.7 - t * 0.7 + Math.sin(t * 11) * 0.35;
  const l = [], r = [];
  mitte.forEach(([x, y], i) => { const t = i / (mitte.length - 1), b = breit(t); l.push([x - b * 0.9 + (p.rng() - 0.5) * 0.4, y + b * 0.4]); r.push([x + b * 0.9 + (p.rng() - 0.5) * 0.4, y - b * 0.4]); });
  const zunge = [...l, [mitte.at(-1)[0] + 0.4, 1.5], ...r.reverse()];
  oeffnung(p, 0, 1.5, () => { // hängt am Südhang und ist nur von dort zu sehen
  p.add(0, T.STONE, ribbon(mitte, 8, 6), HAUCH);
  p.add(1, T.ROCK_D, zunge.map(([x, y]) => [x + 0.35, y + 0.3]), fx({ feather: 1.2, a: 0.6 })); p.add(2, T.SNOW_S, zunge, fx({ feather: 0.8 })); p.add(2, T.SNOW, zunge.map(([x, y]) => [lerp(x, -2, 0.2) - 0.5, y - 0.2]), fx({ soft: true, a: 0.8 }));
  for (let i = 0; i < 13; i++) { // Spalten in Feldern, dort wo das Eis über eine Stufe bricht
    const t = [0.3, 0.36, 0.72, 0.8][i % 4] + (p.rng() - 0.5) * 0.12, m = mitte[Math.round(t * (mitte.length - 1))], b = breit(t), x = m[0] + (p.rng() - 0.5) * b, y = m[1] + (p.rng() - 0.5) * 1.2, w = 0.4 + p.rng() * 0.9;
    line(p, 3, T.ROOF_B, [[x - w, y + (p.rng() - 0.3) * 0.4], [x, y + 0.25], [x + w, y - 0.1 - p.rng() * 0.4]], 0.08, 0.2 + p.rng() * 0.12, fx({ a: 0.35 + p.rng() * 0.25 }));
  }
  p.add(3, T.ROCK_M, ribbon(l.slice(4).map(([x, y]) => [x + 0.5, y]), 0.3, 1.3), HAUCH); // Seitenmoräne
  });
  bloecke(p, 2.4, 1.3, 4, 0.8, 12, 0.7); bloecke(p, -4.6, -3, 1.4, 1.6, 6, 0.55);
  oeffnung(p, 0, 1.5, () => p.add(0, T.WATER_L, chaikin(blob(6.4, 2.1, 2.6, 0.7, 11, p.rng, 0.15), 1), UFER));
}

function felsnadeln(p) {
  const [hell, dunkel] = FELS(p);
  const nadel = (x, y, h, w, l) => {
    p.group();
    const s = (p.rng() - 0.5) * 1.6, f = fuss(y + 0.6, 2.6), g = () => (p.rng() - 0.5) * 0.5;
    const r = [[x - w, y + 0.5], [x - w * 0.8 + g(), y - h * 0.35], [x - w * 0.5 + s * 0.5, y - h * 0.72], [x - w * 0.22 + s, y - h], [x + w * 0.2 + s, y - h * 0.95], [x + w * 0.5 + s * 0.6, y - h * 0.66], [x + w * 0.72 + g(), y - h * 0.3], [x + w, y + 0.5]];
    p.add(l, T.INK, r.map(([a, b]) => [x + (a - x) * 1.07 + 0.02, b - 0.1]), f); p.add(l + 1, hell, r, f);
    p.add(l + 2, dunkel, [[x + s * 0.8, y - h * 0.97], r[4], r[5], r[6], r[7], [x + w * 0.1, y + 0.5], [x + s * 0.4, y - h * 0.5]], fx({ foot: { y: y + 0.6, len: 2.6 }, a: 0.82 }));
    for (let i = 1; i < 4; i++) line(p, l + 3, T.HATCH, [[x - w * 0.6 + s * 0.3, y - h * 0.22 * i], [x + w * 0.5 + s * 0.3, y - h * 0.22 * i - 0.4]], 0.15, 0.05);
  };
  nadel(-8.4, 1.2, 4.2, 1.9, 0); nadel(5.4, -2.2, 9.4, 2.6, 5); nadel(-4.4, 0.4, 7.4, 2.2, 10); nadel(1.4, -0.8, 5.4, 2.4, 15); nadel(8.6, -2.6, 5.2, 1.9, 20);
  bloecke(p, 0, 0.9, 9, 0.7, 11, 0.65);
}

function steinboecke(p) {
  bloecke(p, 3, 0, 7, 1, 9, 0.7);
  steinbock(p, 1.2, -1.4, 0.85, 1); steinbock(p, -5.4, 0, 0.72, -1); steinbock(p, 6.4, 0, 0.66, -1, true);
}

function robben(p) {
  p.flat(() => { p.group(); for (const [x, y, w] of [[-5, 0, 6], [4.6, 0.6, 6.2], [0, -1.6, 5]]) { p.add(0, T.INK, chaikin(blob(x, y + 0.3, w * 1.02, 1.25, 12, p.rng, 0.1), 1), HALB); p.add(1, T.ROCK_D, chaikin(blob(x, y + 0.25, w, 1.15, 12, p.rng, 0.1), 1), fuss(y + 1.8, 1.6)); p.add(2, T.ROCK_L, chaikin(blob(x - 0.4, y - 0.2, w * 0.9, 0.7, 12, p.rng, 0.12), 1), HALB); } });
  robbe(p, -0.4, -1.9, 0.9, -1, T.STONE); robbe(p, -5.4, -0.2, 1, 1, T.ROCK_M); robbe(p, 5, 0.4, 1.05, -1, T.ASH); robbe(p, 0.4, 1.2, 0.6, 1, T.WHITE_D);
}

function adlerhorst(p) {
  const [hell, dunkel] = FELS(p), zacke = [[-4.4, 0.6], [-3.5, -1.3], [-2.5, -1.9], [-2.1, -3.7], [-1.5, -4.6], [1.4, -4.7], [1.9, -3.1], [2.9, -2.5], [3.5, -0.8], [4.6, 0.6]], f = fuss(1.2, 2.4);
  bloecke(p, 0, 0.6, 5.4, 0.8, 9, 0.7);
  p.card(0, 0.6, () => { // gebrochene Felszacke mit dem Nest darauf
  p.group();
  p.add(-5, T.INK, zacke.map(([x, y]) => [x * 1.04, y - 0.1]), f); p.add(-4, hell, zacke, f); p.add(-3, dunkel, [[0.9, 0.6], [0.1, -2.2], [0.5, -4.6], ...zacke.slice(5)], fx({ foot: { y: 1.2, len: 2.4 }, a: 0.8 }));
  for (const [x, y, l] of [[-1.3, -4, 2.6], [-2.4, -1.7, 1.5], [0.2, -3, 2.2]]) line(p, -2, T.HATCH, [[x, y], [x + 0.3, y + l * 0.5], [x - 0.1, y + l]], 0.14, 0.04);
  p.add(0, T.INK, chaikin([[-2.6, -5.4], [2.6, -5.2], [1.9, -4.1], [-1.9, -4.2]], 1), HALB);
  for (let i = 0; i < 16; i++) { const x = -2.4 + p.rng() * 4, y = -5.4 + p.rng() * 1.1; line(p, 1, i % 3 ? T.BARK : T.BARK_L, [[x - 0.3, y + p.rng() * 0.4], [x + 1.1, y - 0.1 + p.rng() * 0.3]], 0.17, 0.08); }
  shape(p, 3, T.BARK_D, chaikin([[-1, -5.2], [-1.2, -6.8], [-0.7, -7.9], [-0.1, -8.2], [0.35, -7.8], [0.15, -7.2], [0.5, -6], [0.3, -5.1]], 1), 0.09); p.add(5, T.THATCH_D, chaikin([[-0.7, -7.8], [-0.1, -8.2], [0.3, -7.8], [0, -7.1], [-0.6, -7]], 1)); // hockender Vogel, Nacken golden
  }, { fix: true });
  adler(p, 4.4, -9.6, 0.62, -1);
}

const E = (kurz, x, y, stage, scale, [half, up, down], de, en, tde, ten, canon, source, draw, mehr = {}) => ({ id: `gebirge-blaue_berge-${kurz}`, x, y, stage, scale, half, up, down, name_de: de, name_en: en, text_de: tde, text_en: ten, canon, source, draw, clear: true, ...mehr });

export const NATUR = [
  E("bruchkante", 2608, 1061, 2, 0.62, [17.6, 12.6, 3], "Bruchkante am Golf", "Broken Edge by the Gulf", "Hier riss das Gebirge entzwei. Wo heute das Meer im Golf von Lhûn steht, lief der Kamm einst ohne Lücke nach Süden.", "Here the mountains were torn in two. Where the sea now fills the Gulf of Lune, the ridge once ran south unbroken.",
    "buch", "Der Herr der Ringe, Anhang A und Karte; Das Silmarillion, Von den Ringen der Macht (belegt: Durchbruch des Golfs; ergänzt: die Felswand)", bruchkante),
  E("bergsee", 2598, 785, 2, 0.5, [13, 5.4, 4.8], "Stiller Bergsee", "Quiet Tarn", "Ein Kar, vom Eis ausgeschliffen. Der See ist kalt, klar und so tief, dass die Zwerge ihn meiden.", "A hollow ground out by ice. The tarn is cold and clear, and so deep that the Dwarves keep away.",
    "frei", "Frei ergänzt: Karsee eines alten, abgetragenen Gebirges", bergsee),
  E("gletscher", 2708, 631, 2, 0.72, [12, 15, 3.4], "Letzter Gletscher", "The Last Glacier", "Am Forochel hält sich die alte Kälte. Jedes Jahr schiebt das Eis neue Blöcke vor sich her.", "Near Forochel the old cold lingers. Every year the ice pushes new boulders before it.",
    "frei", "Frei ergänzt: zur Kälte am Forochel (Der Herr der Ringe, Anhang A, I (iii))", gletscher),
  E("felsnadeln", 2665, 1236, 2, 0.5, [14, 12.6, 2.8], "Granitnadeln", "Granite Needles", "Weicheres Gestein ist längst fort, der Granit steht noch. Seefahrer im Golf nehmen die Spitzen als Zeichen.", "The softer rock is long gone, the granite still stands. Sailors in the Gulf take the spires as a mark.",
    "frei", "Frei ergänzt: Verwitterung eines sehr alten Gebirges", felsnadeln),
  E("steinboecke", 2604, 902, 4, 0.45, [10.6, 10.8, 2.8], "Steinböcke am Grat", "Ibex on the Ridge", "Drei Böcke auf einem Absatz, auf den kein Jäger steigt. Der älteste liegt und schaut nach Westen.", "Three bucks on a ledge no hunter climbs to. The oldest lies there looking west.",
    "frei", "Frei ergänzt: Wild der Hochlagen", steinboecke),
  E("robben", 2702, 575, 4, 0.42, [11.4, 4.6, 3], "Robben unter dem Nordkamm", "Seals below the North Ridge", "Wo der Fels ins Eismeer taucht, liegen Robben auf den Platten. Die Lossoth kommen im Frühjahr zur Jagd.", "Where the rock dips into the icy sea, seals lie on the slabs. The Lossoth come to hunt in spring.",
    "frei", "Frei ergänzt: Küste am Forochel", robben),
  E("adlerhorst", 2558, 869, 5, 0.42, [8, 11.4, 2], "Adlerhorst", "Eagle's Nest", "Ein gewöhnlicher Steinadler, keiner von Gwaihirs Sippe. Der einzelne Berg gehört ihm trotzdem allein.", "An ordinary golden eagle, none of Gwaihir's kin. The lone mountain is his all the same.",
    "frei", "Frei ergänzt: Greifvogel der Hochlagen", adlerhorst),
];
