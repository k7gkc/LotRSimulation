/**
 * Heere auf dem Marsch (armies.js): eine Kolonne aus kleinen Kriegern hinter ihrem Bannerträger, darunter der
 * Weg, den sie schon hinter sich haben, als breiter Pinselstrich mit Spitze. Die Krieger haben auf dem Bildschirm
 * eine feste Größe wie die Zeichen der Reisenden. Je näher man herangeht, desto länger wird die Kolonne.
 *
 * Hat ein Heer Anführer auf der Karte (lead), folgt es genau deren Weg und Zeit und marschiert dicht hinter ihrem
 * Zeichen. Sonst gilt der gleichmäßige Marsch aus world.battles.marches.
 *
 * Gezeichnet wird auf die Leinwand über der Karte, im selben Moment wie die Karte. Als Symbole der Karte flackerten die
 * Krieger, weil sie bei jedem Bild neu aufgebaut wurden.
 */

import { appState } from "./bus.js";
import { paintParts } from "./map_tokens.js";
import { cssPxPerDataUnit, dataToLngLat } from "./proj.js";
import { ringRadius, sizeAt as tokenSize } from "./map_groups.js";

/**
 * kind: Truppe, ranks/files: längste Kolonne und Reihen nebeneinander, after: so viele Tage steht das Heer noch in der Schlacht.
 * lead: Name der Reisegruppe oder id des Weges, dem das Heer folgt, from/to: in welchen Tagen, heads: so viele Zeichen reiten vorn.
 * siege: Das Heer schwenkt in Bögen um diesen Ort, from..to ist die Zeit des Aufmarschs.
 */
const ARMIES = {
  isengard_to_hornburg: { kind: "isengard", ranks: 24, files: 5, after: 1.1, battle: "hornburg" },
  rohirrim_to_pelennor: { kind: "rohan", ranks: 18, files: 4, after: 0.4, battle: "pelennor", lead: "theoden_eowyn", from: 169.9, to: 175, heads: 3 },
  host_of_the_west: { kind: "gondor", ranks: 20, files: 5, after: 0.3, battle: "morannon", lead: "Aragorn, Legolas & Gimli", from: 178, to: 185, heads: 4 },
  morgul_host: { kind: "morgul", ranks: 24, files: 5, after: 0.3, battle: "osgiliath_rammas", lead: "morgul_host", heads: 2, siege: { at: [4107, 1884], from: 172.2, to: 173.2, battle: "pelennor" }, name: { de: "Heer von Minas Morgul", en: "Host of Minas Morgul" } },
  uruk_hai: { kind: "isengard", ranks: 7, files: 3, after: 0, battle: "amon_hen", lead: "uruk_hai", heads: 1, name: { de: "Uruk-hai Isengarts", en: "Uruk-hai of Isengard" } },
};
const COLOR = { isengard: "#54405f", rohan: "#4c7a3a", gondor: "#3d5f8c", morgul: "#4d6b58" };
const SIZE = [[3.5, 0.24], [5.2, 0.33], [6.5, 0.48], [8.3, 0.72]]; // Zoom, Größe eines Kriegers
const BANNER = 1.6; // so viel größer ist der Bannerträger, damit man das Wappen erkennt
const COMPANY = 8; // nach so vielen Reihen folgt das nächste Banner
const FADE = 0.3; // Tage zum Ein- und Ausblenden
const STEP_MS = 190; // schneller wechselt kein Krieger den Schritt, auch wenn der Film rast

export const ARMY_UNITS = "army-units";
/** Heere, deren Weg schon als Route ihrer Anführer eingezeichnet ist. */
export const LED_MARCHES = new Set(Object.keys(ARMIES).filter((id) => ARMIES[id].lead));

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

const TOP = 32, W = 54, H = 68, FOOT_Y = 30; // Kasten: x von -10 bis 44, y von -32 bis 36, Fuß bei (11, 30)

/** Fertige Bilder je Größe: scharf in jeder Zoomstufe, weil sie nicht verkleinert werden. */
let stamps = new Map(), stampStyle = "";
function stamp(name, side, size, ratio) {
  const scale = Math.pow(1.1, Math.round(Math.log(size * ratio) / Math.log(1.1)));
  if (stampStyle !== appState.style || stamps.size > 400) { stamps = new Map(); stampStyle = appState.style; }
  const key = `${name}|${side}|${scale.toFixed(3)}`;
  let canvas = stamps.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = Math.ceil(W * scale); canvas.height = Math.ceil(H * scale);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(side * scale, 0, 0, scale, (W / 2 - side * 11) * scale, TOP * scale);
    paintParts(ctx, IMAGES[name], appState.style, size < 0.45 ? { seam: 4.6, ink: 0.5, dim: false } : { seam: 3.4, ink: 1.3, dim: false });
    stamps.set(key, canvas);
  }
  return canvas;
}

/* ---------------------------------------------------------------- Wege */
let armies = [], preparedFor = null;

function measure(points) {
  const s = [0];
  for (let i = 1; i < points.length; i++) s.push(s[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return s;
}

/** paths: alle vorbereiteten Wege { key, dense: [{ d, x, y }] } der Reisenden (routes_follow.js). */
export function prepareArmies(world, paths) {
  if (preparedFor === world) return;
  preparedFor = world;
  armies = [];
  for (const [id, conf] of Object.entries(ARMIES)) {
    const march = (world?.battles?.marches || []).find((m) => m.id === id), base = { id, name: march?.name, ...conf };
    if (conf.lead) {
      const all = paths.find((p) => p.key === conf.lead)?.dense || [];
      const way = all.filter((q) => q.d >= (conf.from ?? -Infinity) && q.d <= (conf.to ?? Infinity));
      if (way.length > 1) armies.push({ ...base, points: way.map((q) => [q.x, q.y]), days: way.map((q) => q.d), from: way[0].d, to: way[way.length - 1].d });
    } else if (march?.points_1x?.length > 1) armies.push({ ...base, points: march.points_1x, from: Number(march.start_day), to: Number(march.end_day), days: null });
  }
  for (const a of armies) Object.assign(a, { s: measure(a.points), stride: 0, walked: null, at: 0, place: 0 });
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
const smooth = (t) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };

/** Pinselstrich von der Herkunft bis zur Spitze, hinten schmal, vorn mit Pfeil. px: Bildpunkte je Karteneinheit. */
function trail(a, end, width, px) {
  const head = Math.min(end, (width * 1.5) / px), n = Math.max(4, Math.min(160, Math.ceil((end * px) / 7)));
  const left = [], right = [], neck = end - head;
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = along(a, neck * t, 5 / px), w = ((0.2 + 0.8 * Math.sqrt(t)) * width * (0.46 + 0.05 * Math.sin(neck * t * 0.7))) / px;
    left.push([q.x - q.uy * w, q.y + q.ux * w]); right.push([q.x + q.uy * w, q.y - q.ux * w]);
  }
  const b = along(a, neck, 5 / px), tip = along(a, end, 1 / px), w = width / px;
  return [...left, [b.x - b.uy * w - b.ux * w * 0.25, b.y + b.ux * w - b.uy * w * 0.25], [tip.x, tip.y], [b.x + b.uy * w - b.ux * w * 0.25, b.y - b.ux * w - b.uy * w * 0.25], ...right.reverse()];
}

/** Plätze der Belagerer: Bögen östlich vor der Stadt, jeder von der Mitte nach außen besetzt. */
function siegePlace(n, size, px) {
  let row = 0, left = n;
  for (;;) {
    const r = 11 * px + 12 * size + row * 17 * size, count = Math.max(1, Math.floor((r * 2.1) / (12.5 * size)));
    if (left < count) {
      const k = Math.ceil(left / 2) * (left % 2 ? 1 : -1), angle = (k * 2.1) / count;
      return [(Math.cos(angle) * r) / px, (Math.sin(angle) * r * 0.85) / px];
    }
    left -= count; row++;
  }
}

/* ---------------------------------------------------------------- Zeichnen */
let drawn = [];

/** Schlacht zum Heer unter dem Zeiger oder null. */
export function hitArmy(point, pad = 0) {
  return drawn.find(([x, y, w, h]) => Math.abs(point.x - x) < w / 2 + pad && point.y > y - h - pad && point.y < y + pad)?.[4] ?? null;
}

/** Zeichnet alle Heere des Tages, bei jedem Bild der Karte und über Mordors Schatten (overlay_fx.js). ctx in Bildpunkten, ratio = Pixeldichte. */
export function drawArmies(map, ctx, ratio, wide, high) {
  const day = Number(appState.day) || 0, boxes = [];
  const now = appState.layers.battles ? armies.filter((a) => day >= a.from - FADE && day <= a.to + a.after + FADE) : [];
  drawn = [];
  appState.armyBoxes = boxes; // Ortsnamen weichen aus (overlay_fx.js)
  if (!now.length) return;
  // Die Karte ist weder gedreht noch geneigt: ein Bezugspunkt genügt
  const zoom = map.getZoom(), px = cssPxPerDataUnit(zoom), size = sizeAt(zoom), zero = map.project(dataToLngLat(0, 0));
  const sx = (x) => zero.x + x * px, sy = (y) => zero.y + y * px;
  const spots = (appState.sealSpots || []).map(({ lngLat, r }) => { const p = map.project(lngLat); return [p.x, p.y, r]; });
  ctx.save();
  // Zeichen der Reisenden liegen vor dem Heer
  ctx.beginPath();
  ctx.rect(0, 0, wide, high);
  for (const [x, y, r] of spots) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2, true); }
  ctx.clip();
  const names = [], time = performance.now();
  for (const a of now) {
    const alpha = Math.min(1, (day - a.from + FADE) / FADE, (a.to + a.after + FADE - day) / FADE);
    const s = marched(a, day), riders = a.kind === "rohan", step = (riders ? 30 : 20) * size;
    const gap = a.lead ? (ringRadius(a.heads) + 2) * tokenSize(zoom) : 0, tip = Math.max(0, s - gap / px);
    const siege = a.siege ? smooth((day - a.siege.from) / (a.siege.to - a.siege.from)) : 0;
    // Schrittwechsel nach zurückgelegtem Weg, aber nie schneller als STEP_MS
    if (a.walked === null || Math.abs(s - a.walked) * px > 9 * size && time - a.at > STEP_MS) { a.stride++; a.walked = s; a.at = time; }
    ctx.globalAlpha = alpha;
    if (tip * px > 14) {
      ctx.beginPath();
      trail(a, tip, (riders ? 26 : 24) * size, px).forEach(([x, y], i) => (i ? ctx.lineTo(sx(x), sy(y)) : ctx.moveTo(sx(x), sy(y))));
      ctx.closePath();
      ctx.fillStyle = COLOR[a.kind]; ctx.globalAlpha = alpha * 0.42 * (1 - siege * 0.5); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.lineJoin = "round"; ctx.globalAlpha = alpha * 0.55 * (1 - siege * 0.5); ctx.stroke();
      ctx.globalAlpha = alpha;
    }
    const units = [], total = a.s[a.s.length - 1];
    const ranks = Math.min(a.ranks, Math.max(3, a.siege ? a.ranks : Math.floor((total * px * 0.6) / step)));
    let banner = null, depth = step * 0.7;
    for (let r = 0; r < ranks; r++) {
      // Nach Norden und Süden stehen die Reihen auf der Karte übereinander und brauchen mehr Abstand
      if (r) depth += step * (1 + (riders ? 0.35 : 0.75) * Math.abs(along(a, tip - depth / px, 14 / px).uy));
      const flag = r % COMPANY === 0;
      for (let k = 0; k < (flag ? 1 : a.files); k++) {
        const seed = r * 7 + k * 3 + a.id.length, back = (depth + (noise(seed) - 0.5) * 4 * size) / px;
        if (tip - back < 0 && siege === 0) continue; // steht noch hinter dem Tor
        const q = along(a, tip - back, 8 / px), way = along(a, tip - back, 26 / px);
        const side = ((k - (a.files - 1) / 2) * (flag ? 0 : riders ? 15 : 13) + (noise(seed + 9) - 0.5) * 3) * size / px;
        // Quer zum Weg, in der Senkrechten gestaucht, weil die Karte schräg von oben gezeichnet ist
        let x = q.x - q.uy * side, y = q.y + q.ux * side * 0.8, facing = way.ux < 0 ? -1 : 1;
        if (siege > 0) {
          const [dx, dy] = siegePlace(units.length, size, px);
          x += (a.siege.at[0] + dx - x) * siege; y += (a.siege.at[1] + dy - y) * siege;
          facing = -1;
        }
        const kind = flag ? `${a.kind}_banner` : a.kind === "gondor" && r % 5 === 2 ? "knight" : a.kind === "morgul" && r % 6 === 4 && k === 2 ? "troll" : a.kind;
        const pace = (a.stride + (seed % 2)) % 2;
        const unit = { x: sx(x), y: sy(y), kind, pace, facing, tall: size * (flag ? BANNER : 1), uy: q.uy };
        units.push(unit);
        if (r === 0) banner = unit;
      }
    }
    const battle = siege > 0.5 ? a.siege.battle : a.battle;
    units.sort((u, v) => u.y - v.y);
    for (const u of units) {
      if (u.x < -40 || u.x > wide + 40 || u.y < -10 || u.y > high + 70) continue;
      ctx.drawImage(stamp(`${u.kind}_${u.pace}`, u.facing, u.tall, ratio), u.x - (W / 2) * u.tall, u.y - (TOP + FOOT_Y) * u.tall, W * u.tall, H * u.tall);
      drawn.push([u.x, u.y, 18 * u.tall, 34 * u.tall, battle]);
    }
    if (banner) names.push([a, banner, alpha]);
  }
  ctx.restore();

  // Namen: über dem Banner, auf steilen Wegen daneben. Ein gewählter Platz bleibt, solange er frei ist
  ctx.font = '600 italic 13px "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  const taken = [];
  for (const [a, b, alpha] of names) {
    const text = a.name[appState.lang === "en" ? "en" : "de"], half = ctx.measureText(text).width / 2 + 5, tall = b.tall, off = half + 20 * tall;
    const places = [[0, -58 * tall - 11], [off, -34 * tall], [-off, -34 * tall], [off, 12], [-off, 12]];
    const free = ([dx, dy]) => !spots.some(([x, y, r]) => Math.abs(x - b.x - dx) < half + r && Math.abs(y - b.y - dy) < 10 + r)
      && !taken.some(([x0, y0, x1, y1]) => b.x + dx - half < x1 && b.x + dx + half > x0 && b.y + dy - 10 < y1 && b.y + dy + 10 > y0);
    if (!free(places[a.place])) {
      const order = Math.abs(b.uy) > 0.6 ? [1, 2, 3, 4, 0] : [0, 2, 1, 4, 3];
      a.place = order.find((i) => free(places[i])) ?? a.place;
    }
    const [dx, dy] = places[a.place], x = b.x + dx, y = b.y + dy;
    taken.push([x - half, y - 10, x + half, y + 10]);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = appState.style === "nacht" ? "rgba(14, 18, 28, 0.9)" : "rgba(243, 233, 206, 0.92)"; ctx.lineWidth = 3.4; ctx.strokeText(text, x, y);
    ctx.fillStyle = appState.style === "nacht" ? "#efe2bd" : "#33231a"; ctx.fillText(text, x, y);
    const at = map.unproject([b.x, b.y]), lngLat = [at.lng, at.lat];
    boxes.push({ lngLat, box: [dx - half, dy - 10, dx + half, dy + 10] }, { lngLat, box: [-16 * tall, -58 * tall, 16 * tall, 0] });
  }
  ctx.globalAlpha = 1;
}
