/**
 * Heere auf dem Marsch (armies.js): eine Kolonne aus kleinen Kriegern hinter ihrem Bannerträger, darunter der
 * Weg, den sie schon hinter sich haben, als breiter Pinselstrich mit Spitze. Die Krieger haben auf dem Bildschirm
 * eine feste Größe wie die Zeichen der Reisenden. Je näher man herangeht, desto länger wird die Kolonne.
 *
 * Wege: world.battles.marches (gleichmäßiger Marsch von start_day bis end_day) und die Heere aus world.other_paths.
 */

import { appState } from "./bus.js";
import { paintParts } from "./map_tokens.js";
import { cssPxPerDataUnit, dataToLngLat, lngLatToData } from "./proj.js";

/** kind: Truppe, ranks/files: längste Kolonne und Reihen nebeneinander, after: so viele Tage steht das Heer noch in der Schlacht. */
const ARMIES = {
  isengard_to_hornburg: { kind: "isengard", ranks: 24, files: 5, after: 1.1, battle: "hornburg" },
  rohirrim_to_pelennor: { kind: "rohan", ranks: 18, files: 4, after: 0.6, battle: "pelennor" },
  host_of_the_west: { kind: "gondor", ranks: 20, files: 5, after: 0.8, battle: "morannon" },
  morgul_host: { kind: "morgul", ranks: 24, files: 5, after: 0.4, battle: "osgiliath_rammas", name: { de: "Heer von Minas Morgul", en: "Host of Minas Morgul" } },
  uruk_hai: { kind: "isengard", ranks: 7, files: 3, after: 0, battle: "amon_hen", name: { de: "Uruk-hai Isengarts", en: "Uruk-hai of Isengard" } },
};
const COLOR = { isengard: "#54405f", rohan: "#4c7a3a", gondor: "#3d5f8c", morgul: "#4d6b58" };
const SIZE = [[3.5, 0.24], [5.2, 0.33], [6.5, 0.48], [8.3, 0.72]]; // Zoom, Größe eines Kriegers
const BANNER = 1.6; // so viel größer ist der Bannerträger, damit man das Wappen erkennt
const COMPANY = 8; // nach so vielen Reihen folgt das nächste Banner
const FADE = 0.3; // Tage zum Ein- und Ausblenden

const SRC_TRAIL = "army-trail-src", SRC_UNITS = "army-units-src";
export const ARMY_UNITS = "army-units";
export const ARMY_LAYERS = ["army-trail", "army-trail-edge", ARMY_UNITS, "army-names"];
const EMPTY = { type: "FeatureCollection", features: [] };

/* ---------------------------------------------------------------- Zeichnungen, Blick nach rechts, Fuß bei y = 30 */
const INK = "#2f2219";
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const f = (d, fill, more) => ({ d, fill, fine: true, ...more });
const flat = (d, fill) => ({ d, fill, flat: true });
const line = (d, color, w, edge = false) => ({ d, line: color, w, edge, fine: true });

/** Zwei Schrittbilder zu Fuß. */
const LEGS = [
  "M8.200 20L4.800 25L2.600 29L4 30L7.200 26.200L10.800 21.500L13.600 25.300L15.400 30H18.200L17 28.700L15.900 24.600L13.200 19.500Z",
  "M8.600 20L8.200 25L7.200 29.500L8.600 30L10.600 25.600L11.400 21.500L11.700 25.500L11.400 30H14.200L13.300 28.700L13.800 24.500L13.200 19.500Z",
];
const spear = (x, top, lean = 0) => [line(`M${x - lean} 28L${x + lean} ${top + 4}`, "#76563a", 1.1, true), f(`M${x + lean} ${top}L${x + lean + 1.5} ${top + 3.800}L${x + lean} ${top + 5.200}L${x + lean - 1.5} ${top + 3.800}Z`, "#c4cac6")];

const uruk = (step) => [ // Uruk mit Pike, eiserner Haube und dem Schild der Weißen Hand
  ...spear(18.2, -5, 0.4),
  f(LEGS[step], "#54443b"),
  f("M7 9.800C9.500 8.200 13.200 8.300 15 10.300L15.200 21.500L11.500 20.600L6.200 21.800Z", "#6a5a50"),
  flat("M12 9C13.500 9 14.300 9.500 15 10.300L15.200 21.500L12.300 20.800Z", "#4d413b"),
  f("M8.600 7.800C8 4.200 10 1.800 12.400 2.200C14.700 2.600 15.700 4.800 15.300 7.900L13.700 9H10Z", "#82796f"),
  flat("M12.200 5.300H15.400L15.200 7.900L13.700 8.800L12.300 7.300Z", "#8b6b52"),
  line("M9 5L15.500 4.800", "#8d8682", 0.8),
  f("M3.800 11.200L8 10L12.400 11.200V18.500L8 23.800L3.800 18.500Z", "#2d2624"),
  flat("M6.300 16H9.900V18.400C9.900 20.300 6.300 20.300 6.300 18.400Z", "#e9e2cf"),
  line("M6.700 16.500V13.500M7.700 16.500V12.700M8.700 16.500V12.700M9.600 16.500V13.500", "#e9e2cf", 0.85),
];
const orc = (step) => [ // gebückter Ork aus Morgul mit krummer Klinge
  line("M16.500 17L20.500 9.500C22 7 21.800 5 20.600 2.800", "#a9b0a6", 1.7, true),
  f(LEGS[step], "#524c3d"),
  f("M5.500 13C7.500 9.800 12 9.300 15 12L15.800 17L14.600 22L10.500 20.800L5.800 22.200Z", "#6b6a52"),
  flat("M11.500 10C13 10.300 14.300 11 15 12L15.800 17L14.600 22L12 21.200Z", "#505040"),
  f("M10.200 11C9 7.800 10.800 5.300 13.600 5.600C16.300 5.900 17.500 8 17 10.300L14.300 12.300Z", "#6d7458"),
  f("M9.800 8.200C10 4.700 12 3.200 14 3.500L15.200 1L15.700 4.200C17 5 17.300 6.300 17.200 7.500Z", "#5a5753"),
  f(disc(6.6, 17, 4.3), "#4f5a4e"),
  line("M8.300 14.400A3 3 0 1 0 8.300 19.600", "#c3d2ae", 1),
];
const guard = (step) => [ // Krieger Gondors: hoher Helm, schwarzer Schild mit dem Weißen Baum
  ...spear(18.4, -6),
  f(LEGS[step], "#59616a"),
  f("M7 10C9.500 8.600 13 8.600 14.800 10.200L15.200 21.800L11.300 20.700L6 22.200Z", "#343c47"),
  flat("M12 9C13.300 9.200 14.200 9.600 14.800 10.200L15.200 21.800L12.200 21Z", "#262d36"),
  flat("M10 5.500H14.400L14 8.300L12 9.400L10.300 8.300Z", "#d2ab86"),
  f("M8.800 7.500C8.600 3 10 0.300 12.200 -1.300C14.200 0.300 15.200 2.800 15 5.400L11.300 5.700L10.800 8.700Z", "#c0c7c8"),
  line("M9.200 3.500C8.300 2 8 0.500 8.300 -1.200", "#e8e8e0", 0.9),
  f("M3.500 11.500C5 12 6.500 11.700 8 10.800C9.500 11.700 11 12 12.500 11.500V17C12.500 20.500 10.500 22.700 8 24C5.500 22.700 3.500 20.500 3.500 17Z", "#23282f"),
  line("M8 21.500V15.200M8 18L5.900 16M8 18L10.100 16M8 15.800L6.700 13.800M8 15.800L9.300 13.800", "#ece8da", 0.75),
];

/** Pferd im Galopp, zwei Bilder. Kasten 34 breit. */
const HOOVES = [
  ["M22.500 19L28 21.200L31.200 25.800L29.800 26.600L26 23.500L20.500 21.500Z M20 20L24 24L23.600 29.300L22 29.400L21.900 25.300L17.500 21Z", "M9.500 18.500L5 23L1.200 26L2.300 27.300L7 25.200L12.500 21Z M11.500 20L10 25L6.300 28.600L7.600 29.800L12.200 26L15 20.800Z"],
  ["M22.500 19L25.800 22.800L23.300 26.600L21.800 25.900L23 23.200L19.500 21Z M20 20L21.200 24.600L17.500 27.800L16.500 26.600L18.700 24L17 21Z", "M9 18.500L10.300 23L14.300 26.200L13.200 27.600L8.200 24.600L6.500 19.500Z M12 20L13.600 24.500L18 28.300L16.900 29.700L11.300 25.800L9.500 20.500Z"],
];
const horse = (step, coat, dark, mane) => [
  f("M6.500 15.500C3.800 14.600 1.600 16.500 0 20.800C2.200 19.700 4.200 19.600 6.500 19Z", mane),
  f(HOOVES[step][1], dark),
  f(HOOVES[step][0], dark),
  f("M6 17C7.500 14.300 12.500 14.700 16.500 15C20 15.200 22.300 13.500 23.800 10.800L25.500 7.200L27 4.800L28 7.200L32.600 11.200L31.400 13.300L28 12.300C27 15.300 26.300 17.700 24.500 19.700C20.500 21.800 12.500 21.800 8.200 20.600C6.200 20 5.200 18.700 6 17Z", coat),
  flat("M7 19.300C12 20 20 20 25.600 18C25.200 18.700 24.900 19.300 24.500 19.700C20.500 21.800 12.500 21.800 8.200 20.600C7.700 20.400 7.300 19.900 7 19.300Z", dark),
  f("M26.800 5C24.300 6 22 9.500 20.500 14.200C22.300 13.400 23.600 11.800 24.300 10L26 7.300Z", mane),
];
const rider = (step) => [ // Reiter der Mark: grüner Mantel, Helm mit Rossschweif, Speer
  ...horse(step, "#c9b48c", "#a68a5f", "#ece2c6"),
  line("M9.500 15.500L31 -2", "#76563a", 1.1, true), f("M33.500 -4L32.300 0.200L30.500 -0.200L29.900 -2.200Z", "#c4cac6"),
  f("M15.500 4.500C11.500 6.500 8.800 10.300 4.800 11.600C7.500 14.600 11.800 15.500 15 14.300Z", "#4f7340"),
  f("M14.500 5.500C16.500 4.200 19 4.600 19.800 6.300L20 15.500L21.800 20.300L19.600 21.200L16.800 16.300H13.900Z", "#6d5a3d"),
  flat("M16 2.500H20L19.600 5L17.500 5.600Z", "#d2ab86"),
  f("M15.200 3.600C15 0.300 16.500 -1.600 18.200 -1.600C20 -1.600 21 0 20.900 1.800L17.600 2.200L17.200 4.600Z", "#b8a05e"),
  line("M17.500 -1.500C14.500 -2.500 12.500 -0.500 12.200 3", "#efe6cc", 1.3),
  f(disc(14.8, 11.300, 3.1), "#4f7340"), flat(disc(14.8, 11.300, 1.1), "#dcc07a"),
];
const knight = (step) => [ // Reiter Gondors, in der Mitte des Heeres
  ...horse(step, "#6d6660", "#4d4743", "#3a3532"),
  line("M9.500 15.500L31 -2", "#76563a", 1.1, true), f("M33.500 -4L32.300 0.200L30.500 -0.200L29.900 -2.200Z", "#c4cac6"),
  f("M15.500 4.500C11.500 6.500 8.800 10.300 4.800 11.600C7.500 14.600 11.800 15.500 15 14.300Z", "#35506f"),
  f("M14.500 5.500C16.500 4.200 19 4.600 19.800 6.300L20 15.500L21.800 20.300L19.600 21.200L16.800 16.300H13.900Z", "#a9b1b3"),
  flat("M16 2.500H20L19.600 5L17.500 5.600Z", "#d2ab86"),
  f("M15.200 3.600C15 0 16.200 -2.400 18.200 -3.500C20 -2.400 21 0 20.900 1.800L17.600 2.200L17.200 4.600Z", "#c0c7c8"),
];
const troll = (step) => [ // Troll im Morgul-Heer
  line("M20 14L25 -1", "#5b4636", 2.6, true), f(disc(25.4, -2.5, 3), "#5d5a57"),
  f(step ? "M7 18L5.500 30H11L12.500 22L15 30H20.500L18.500 18Z" : "M7 18L3.500 30H9L12.500 22L17.500 30H23L18.500 18Z", "#5b6054"),
  f("M4.500 9C6.500 2.500 17 1.500 20.500 7.500C22 11 21 16 19.500 20.500C15 22.500 9.500 22.500 6 20.500C4 17 3.500 13 4.500 9Z", "#737968"),
  flat("M15 3.700C17.500 4.300 19.500 5.700 20.500 7.500C22 11 21 16 19.500 20.500C18 21.200 16.500 21.600 15 21.800Z", "#575d50"),
  f("M14 4.500C13.500 0.500 16 -2 19 -1.500C22 -1 23 2 22 4.800L18 7.500Z", "#6b715f"),
  f("M5.500 17H20.500L19.800 21.500L13 23.500L6 21.500Z", "#4a3b30"),
];

/** Banner: Tuch hinter dem Träger, Wappen in der Mitte bei (6.5, -12). */
const DEVICE = {
  isengard: [flat("M4 -11H9.200V-8C9.200 -5.200 4 -5.200 4 -8Z", "#e9e2cf"), line("M4.600 -10.500V-15M6 -10.500V-16.300M7.400 -10.500V-16.300M8.700 -10.500V-15M4.300 -8L2.200 -11", "#e9e2cf", 1.15)],
  rohan: [flat("M1 -7.500C1.500 -11.500 5 -12.500 8 -12.300L10 -17L11 -15.500L13.300 -13L12.300 -11.800L10.800 -12.200C10.500 -10 9.800 -8.700 11.500 -6L10.300 -5.500L8 -9H5L3 -5.200L1.800 -5.700L3 -9.500Z", "#f0ead6")],
  gondor: [line("M6.500 -5V-13.500M6.500 -8.500L3 -11.800M6.500 -8.500L10 -11.800M6.500 -12L4 -15.500M6.500 -12L9 -15.500M4.300 -5C5.500 -5.800 7.500 -5.800 8.700 -5", "#f0ecdf", 1.1), flat(disc(6.5, -18.300, 0.7) + disc(3, -17.300, 0.6) + disc(10, -17.300, 0.6) + disc(1.2, -14.500, 0.6) + disc(11.800, -14.500, 0.6), "#f0ecdf")],
  morgul: [flat("M9 -17.500A6 6 0 1 0 9 -6.500A7.200 7.200 0 0 1 9 -17.500Z", "#cfe0b6")],
};
const CLOTH = { isengard: ["#332b2c", "#241e20"], rohan: ["#4f7a3d", "#3c602f"], gondor: ["#23282f", "#171b21"], morgul: ["#43524a", "#303c36"] };
const banner = (kind) => [
  line("M17.800 28V-23", "#6b4d33", 1.6, true),
  f("M17.800 -28L19.500 -24L17.800 -21.500L16.100 -24Z", "#c9b06a"),
  f("M17 -21C11 -22.500 5 -19.500 -4 -21.500L-1.500 -12L-5 -2.500C4 -1 10 -4.500 17 -3Z", CLOTH[kind][0]),
  flat("M17 -8C10 -9 4 -5.500 -3.600 -6.500L-5 -2.500C4 -1 10 -4.500 17 -3Z", CLOTH[kind][1]),
  ...DEVICE[kind],
];
const FOOT = { isengard: uruk, morgul: orc, gondor: guard };

const IMAGES = {};
for (const step of [0, 1]) {
  IMAGES[`isengard_${step}`] = uruk(step);
  IMAGES[`morgul_${step}`] = orc(step);
  IMAGES[`gondor_${step}`] = guard(step);
  IMAGES[`rohan_${step}`] = rider(step);
  IMAGES[`knight_${step}`] = knight(step);
  IMAGES[`troll_${step}`] = troll(step);
  for (const kind of ["isengard", "morgul", "gondor"]) IMAGES[`${kind}_banner_${step}`] = [...FOOT[kind](step).filter((p) => !p.edge && p.fill !== "#c4cac6"), ...banner(kind)];
  IMAGES[`rohan_banner_${step}`] = [...banner("rohan"), ...rider(step).filter((p) => p.d !== "M9.500 15.500L31 -2" && !p.d.startsWith("M33.500"))];
}

const RATIO = 4, SMALL = 1.3, SMALL_ZOOM = 6.2, /* weit draußen eigene kleine Bilder, sonst flimmern die Krieger */ LEFT = 10, TOP = 32, W = 54, H = 68; // Kasten: x von -10 bis 44, y von -32 bis 36

function putImage(map, id, ctx, pixelRatio = RATIO) {
  if (map.hasImage(id)) map.removeImage(id);
  map.addImage(id, ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height), { pixelRatio });
}

function addArmyImages(map, style) {
  for (const [name, parts] of Object.entries(IMAGES)) {
    for (const side of [1, -1]) for (const ratio of [RATIO, SMALL]) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
      const ctx = canvas.getContext("2d");
      // Fußpunkt (11, 30) in die Mitte unten, links gespiegelt
      ctx.setTransform(side * ratio, 0, 0, ratio, (W / 2 - side * 11) * ratio, TOP * ratio);
      paintParts(ctx, parts, style, ratio === SMALL ? { seam: 4.6, ink: 0.5, dim: false } : { seam: 3.4, ink: 1.3, dim: false });
      putImage(map, `army_${name}_${side > 0 ? "r" : "l"}${ratio === SMALL ? "_s" : ""}`, ctx, ratio);
    }
  }
}

/** Namen der Heere als Bild, die Karte hat keine eigenen Schriften. */
function addArmyNames(map, style) {
  const [ink, halo] = style === "nacht" ? ["#efe2bd", "rgba(14, 18, 28, 0.9)"] : ["#33231a", "rgba(243, 233, 206, 0.92)"];
  for (const a of armies) for (const lang of ["de", "en"]) {
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    const font = '600 italic 13px "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';
    ctx.font = font;
    canvas.width = Math.ceil((ctx.measureText(a.name[lang]).width + 10) * RATIO); canvas.height = 22 * RATIO;
    ctx.scale(RATIO, RATIO);
    ctx.font = font; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.strokeStyle = halo; ctx.lineWidth = 3.4; ctx.strokeText(a.name[lang], 5, 11);
    ctx.fillStyle = ink; ctx.fillText(a.name[lang], 5, 11);
    putImage(map, `army_name_${a.id}_${lang}`, ctx);
  }
}

/* ---------------------------------------------------------------- Wege */
let armies = [], preparedFor = null, lastKey = "";

function measure(points) {
  const s = [0];
  for (let i = 1; i < points.length; i++) s.push(s[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return s;
}

/** others: vorbereitete weitere Wege mit _dense = [{ d, x, y }] (routes_follow.js). */
export function prepareArmies(world, others) {
  if (preparedFor === world) return;
  preparedFor = world;
  lastKey = "";
  armies = [];
  for (const m of world?.battles?.marches || []) {
    if (ARMIES[m.id] && m.points_1x?.length > 1) armies.push({ id: m.id, name: m.name, points: m.points_1x, from: Number(m.start_day), to: Number(m.end_day), days: null, ...ARMIES[m.id] });
  }
  for (const p of others) {
    if (ARMIES[p.id] && p._dense.length > 1) armies.push({ id: p.id, points: p._dense.map((q) => [q.x, q.y]), days: p._dense.map((q) => q.d), from: p._dense[0].d, to: p._dense[p._dense.length - 1].d, ...ARMIES[p.id] });
  }
  for (const a of armies) a.s = measure(a.points);
}

/** Zurückgelegte Strecke am Tag `day`. */
function marched(a, day) {
  const total = a.s[a.s.length - 1];
  if (!a.days) return total * Math.max(0, Math.min(1, (day - a.from) / Math.max(0.2, a.to - a.from)));
  if (day <= a.days[0]) return 0;
  const i = a.days.findIndex((d) => d >= day);
  if (i < 0) return total;
  const t = (day - a.days[i - 1]) / Math.max(1e-6, a.days[i] - a.days[i - 1]);
  return a.s[i - 1] + (a.s[i] - a.s[i - 1]) * t;
}

/** Punkt bei Strecke s und Laufrichtung, über `span` geglättet, damit die Kolonne in Kurven nicht zuckt. */
function along(a, s, span) {
  const at = (v) => {
    const x = Math.max(0, Math.min(a.s[a.s.length - 1], v));
    let lo = 0, hi = a.s.length - 1;
    while (lo + 1 < hi) { const mid = (lo + hi) >> 1; if (a.s[mid] <= x) lo = mid; else hi = mid; }
    const t = (x - a.s[lo]) / Math.max(1e-6, a.s[hi] - a.s[lo]);
    return [a.points[lo][0] + (a.points[hi][0] - a.points[lo][0]) * t, a.points[lo][1] + (a.points[hi][1] - a.points[lo][1]) * t];
  };
  const p = at(s - span), q = at(s + span), m = at(s), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return { x: m[0] * 0.5 + (p[0] + q[0]) * 0.25, y: m[1] * 0.5 + (p[1] + q[1]) * 0.25, ux: (q[0] - p[0]) / l, uy: (q[1] - p[1]) / l };
}

const sizeAt = (zoom) => {
  const i = SIZE.findIndex(([z]) => zoom <= z);
  if (i === 0) return SIZE[0][1];
  if (i < 0) return SIZE[SIZE.length - 1][1];
  const [[z0, a], [z1, b]] = [SIZE[i - 1], SIZE[i]];
  return a + ((b - a) * (zoom - z0)) / (z1 - z0);
};
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

/** Pinselstrich von der Herkunft bis zur Spitze, hinten schmal, vorn mit Pfeil. px: Bildpunkte je Karteneinheit. */
function trail(a, end, width, px) {
  const head = Math.min(end, (width * 1.5) / px), n = Math.max(4, Math.min(160, Math.ceil((end * px) / 7)));
  const left = [], right = [], neck = end - head;
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = along(a, neck * t, 5 / px), w = ((0.2 + 0.8 * Math.sqrt(t)) * width * (0.46 + 0.05 * Math.sin(i * 1.9))) / px;
    left.push([q.x - q.uy * w, q.y + q.ux * w]); right.push([q.x + q.uy * w, q.y - q.ux * w]);
  }
  const b = along(a, neck, 5 / px), tip = along(a, end, 1 / px), w = width / px;
  const ring = [...left, [b.x - b.uy * w - b.ux * w * 0.25, b.y + b.ux * w - b.uy * w * 0.25], [tip.x, tip.y], [b.x + b.uy * w - b.ux * w * 0.25, b.y - b.ux * w - b.uy * w * 0.25], ...right.reverse()];
  ring.push(ring[0]);
  return ring.map(([x, y]) => dataToLngLat(x, y));
}

/** Setzt alle Heere für den Tag. spots: Kreise der Reisenden { lngLat, r }, dahinter reiht sich die Kolonne ein. */
export function syncArmies(map, day, spots, force = false) {
  if (!map.getSource(SRC_UNITS)) return;
  const zoom = Math.round(map.getZoom() * 20) / 20, on = Boolean(appState.layers.battles);
  const key = `${on}|${day.toFixed(3)}|${zoom}|${appState.lang}`;
  if (!force && key === lastKey) return;
  lastKey = key;
  if (armies.length && !map.hasImage(`army_name_${armies[0].id}_de`)) addArmyNames(map, appState.style);
  const boxes = [], units = [], trails = [], px = cssPxPerDataUnit(zoom), size = sizeAt(zoom);
  for (const a of on ? armies : []) {
    if (day < a.from - FADE || day > a.to + a.after + FADE) continue;
    const alpha = Math.min(1, (day - a.from + FADE) / FADE, (a.to + a.after + FADE - day) / FADE);
    const s = marched(a, day), front = along(a, s, 6 / px);
    // Reist jemand an der Spitze mit, hält das Heer Abstand
    const near = spots.map(({ lngLat, r }) => { const [x, y] = lngLatToData(...lngLat); return [(x - front.x) * px, (y - front.y) * px, r]; });
    const gap = Math.max(0, ...near.filter(([x, y, r]) => Math.hypot(x, y) < r + 10).map(([, , r]) => r + 3));
    const riders = a.kind === "rohan", step = (riders ? 30 : 20) * size, tip = s - gap / px;
    const room = (tip * px) / step, ranks = Math.min(a.ranks, Math.max(a.days || room > 6 ? 3 : 2, Math.floor(a.s[a.s.length - 1] * px * 0.6 / step)));
    if (tip * px > 14) trails.push({ type: "Feature", properties: { color: COLOR[a.kind], alpha }, geometry: { type: "Polygon", coordinates: [trail(a, tip, (riders ? 26 : 24) * size, px)] } });
    const stride = Math.floor((s * px) / 6);
    let banner = null, depth = step * 1.2;
    for (let r = 0; r < ranks; r++) {
      // Nach Norden und Süden stehen die Reihen auf der Karte übereinander und brauchen mehr Abstand
      if (r) depth += step * (1 + (riders ? 0.35 : 0.75) * Math.abs(along(a, tip - depth / px, 8 / px).uy));
      for (let k = 0; k < (r % COMPANY === 0 ? 1 : a.files); k++) {
        const seed = r * 7 + k * 3 + a.id.length, back = (depth + (noise(seed) - 0.5) * 4 * size) / px;
        if (tip - back < 0 && !(r === 0 && s === 0)) continue; // steht noch hinter dem Tor
        const q = along(a, tip - back, 8 / px);
        const side = ((k - (a.files - 1) / 2) * (r % COMPANY === 0 ? 0 : riders ? 15 : 13) + (noise(seed + 9) - 0.5) * 3) * size / px;
        // Quer zum Weg, in der Senkrechten gestaucht, weil die Karte schräg von oben gezeichnet ist
        const x = q.x - q.uy * side, y = q.y + q.ux * side * 0.8;
        const kind = r % COMPANY === 0 ? `${a.kind}_banner` : a.kind === "gondor" && r % 5 === 2 ? "knight" : a.kind === "morgul" && r % 6 === 4 && k === 2 ? "troll" : a.kind;
        units.push({
          type: "Feature",
          properties: { image: `army_${kind}_${(stride + r + k) % 2}_${q.ux < -0.05 ? "l" : "r"}`, k: r % COMPANY === 0 ? BANNER : 1, sort: y * px, alpha, battle: a.battle },
          geometry: { type: "Point", coordinates: dataToLngLat(x, y) },
        });
        if (r === 0) banner = { x, y, uy: q.uy };
      }
    }
    if (banner) {
      const label = `army_name_${a.id}_${appState.lang === "en" ? "en" : "de"}`, half = map.getImage(label).data.width / RATIO / 2;
      // Name über dem Banner, auf steilen Wegen daneben. Es gilt der erste Platz, der keine Reisenden verdeckt
      const tall = BANNER * size, above = [0, -58 * tall - 11], right = [half + 32 * size, -34 * tall], left = [-half - 32 * size, -34 * tall];
      const covered = ([dx, dy]) => near.some(([sx, sy, r]) => Math.abs(sx - (banner.x - front.x) * px - dx) < half + r && Math.abs(sy - (banner.y - front.y) * px - dy) < 10 + r);
      const low = [left, right].map(([x]) => [x, 12]), choices = Math.abs(banner.uy) > 0.6 ? [right, left, ...low, above] : [above, left, right, ...low];
      const [dx, dy] = choices.find((o) => !covered(o)) ?? choices[0], at = dataToLngLat(banner.x + dx / px, banner.y + dy / px);
      units.push({ type: "Feature", properties: { label, sort: 0, alpha }, geometry: { type: "Point", coordinates: at } });
      boxes.push({ lngLat: at, box: [-half, -10, half, 10] }, { lngLat: dataToLngLat(banner.x, banner.y), box: [-16 * tall, -58 * tall, 16 * tall, 0] });
    }
  }
  appState.armyBoxes = boxes; // Ortsnamen weichen aus (overlay_fx.js)
  map.getSource(SRC_TRAIL).setData({ type: "FeatureCollection", features: trails });
  map.getSource(SRC_UNITS).setData({ type: "FeatureCollection", features: units });
}

/** Legt Bilder, Quellen und Ebenen an, nach jedem Stilwechsel neu. */
export function addArmyLayers(map) {
  addArmyImages(map, appState.style);
  for (const id of [SRC_TRAIL, SRC_UNITS]) if (!map.getSource(id)) map.addSource(id, { type: "geojson", data: EMPTY });
  const add = (layer) => { if (!map.getLayer(layer.id)) map.addLayer(layer); };
  const size = ["interpolate", ["linear"], ["zoom"], ...SIZE.flatMap(([z, k]) => [z, ["*", k, ["get", "k"]]])];
  add({ id: "army-trail", type: "fill", source: SRC_TRAIL, paint: { "fill-color": ["get", "color"], "fill-opacity": ["*", 0.42, ["get", "alpha"]] } });
  add({ id: "army-trail-edge", type: "line", source: SRC_TRAIL, layout: { "line-join": "round" }, paint: { "line-color": INK, "line-width": 0.8, "line-opacity": ["*", 0.55, ["get", "alpha"]] } });
  add({
    id: ARMY_UNITS, type: "symbol", source: SRC_UNITS, filter: ["has", "image"],
    layout: { "icon-image": ["step", ["zoom"], ["concat", ["get", "image"], "_s"], SMALL_ZOOM, ["get", "image"]], "icon-size": size, "icon-anchor": "bottom", "icon-offset": [0, 5], "icon-allow-overlap": true, "icon-ignore-placement": true, "symbol-sort-key": ["get", "sort"] },
    paint: { "icon-opacity": ["get", "alpha"], "icon-opacity-transition": { duration: 0 } },
  });
  add({
    id: "army-names", type: "symbol", source: SRC_UNITS, filter: ["has", "label"],
    layout: { "icon-image": ["get", "label"], "icon-allow-overlap": true, "icon-ignore-placement": true },
    paint: { "icon-opacity": ["get", "alpha"] },
  });
  lastKey = "";
}
