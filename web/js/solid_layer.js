/**
 * Echte Körper im Gelände (solid_layer.js). Sie kommen in dasselbe Zwischenbild wie die Berge (relief_layer.js) und teilen
 * sich mit ihnen die Tiefe: Vorn ist, was weiter unten auf der Karte steht. So verdeckt ein Berg den Turm und der Turm den
 * Berg, Bildpunkt für Bildpunkt. Der Schatten wird einmal aus Sicht der Sonne gerechnet und fällt auf Boden, Fels und den
 * Körper selbst. Neue Bauten kommen nach orte/, ihr Modell baut solid_kit.js. Auf der Grafikkarte liegt nur, was in der Nähe ist.
 */

import { PHONE, TOUCH } from "./device.js";
import { appState } from "./bus.js";
import { BARAD_DUR_FOOT_DY, BARAD_DUR_POS, BARAD_DUR_SCALE, TONE } from "./hires_art.js";
import { growAt, growOf } from "./far_marks.js";
import { BARAD_DUR_FALL_DAY, waterTones } from "./map_styles.js";
import { NOISE_TEX } from "./paper_grain.js";
import { DIR_GLSL, turn, lean } from "./view_dir.js";
import { STRIDE } from "./solid_kit.js";
import { ORTE } from "./orte/index.js";
import { BEACONS } from "./solid_beacons.js";
import { SITES } from "./solid_sites.js";
import { WATER_GLSL } from "./water_look.js";

const DEEP_LOOK = {
  tones: { STONE: ["STONE_L", "STONE"], ROCK: ["STONE", "MORD_M"], ROOF: ["THATCH_D", "BARK"], WALL: ["ROCK_M", "ROCK_D"], GREEN: [["HILL_D", 0.72], ["LEAF_D", 0.8]] }, row: 0.13, fray: 0.35, lawn: 0.7, dust: [0, 0, 1],
  tint: { papier: [0.64, 0.64, 0.68], farbe: [0.68, 0.70, 0.78], nacht: [0.84, 0.84, 0.88] }, // graue Quader, dunkler als Minas Tirith
};
/** Baufunktion make aus der Datei file. Geladen wird sie erst, wenn der Ort ins Bild kommt. */
const from = (file, make) => ({ load: () => import(`./${file}.js`), make });
export const SOLIDS = [
  { name: "Barad-dûr", at: [BARAD_DUR_POS[0], BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY], scale: BARAD_DUR_SCALE, ...from("solid_tower", "buildTower"), reach: 9.5, high: 21, until: BARAD_DUR_FALL_DAY,
    tones: { STONE: ["TOWER_M", "TOWER_D"], ROCK: ["MORD_M", "MORD_D"] }, row: 0.28, fray: 0.5, dust: [0.55, 0.45, 2.0],
    tint: { papier: [0.66, 0.60, 0.57], farbe: [0.60, 0.57, 0.60], nacht: [0.60, 0.57, 0.60] } }, // schwarzer Stein, dunkler als der Fels ringsum
  { name: "Minas Tirith", ...SITES["Minas Tirith"], ...from("solid_city", "buildCity"), plainBelow: 7, reach: 9, west: 3, high: 14,
    tones: { STONE: ["WHITE", "WHITE_D"], ROCK: ["ROCK_M", "ROCK_D"], ROOF: ["ROOF_B", "ROOF_BD"], WALL: ["STONE_L", "STONE"], GREEN: ["LEAF_L", "LEAF_D"] }, row: 0.24, fray: 0.3, dust: [0.10, 0.22, 0.9] },
  { name: "Osgiliath", ...SITES.Osgiliath, ...from("solid_ruins", "buildOsgiliath"), plainBelow: 9, reach: 13.5, high: 4,
    tones: { STONE: ["WHITE_D", "STONE"], ROCK: ["BARK_L", "BARK_D"], ROOF: ["WHITE", "WHITE_D"], WALL: ["ROCK_M", "ROCK_D"], GREEN: ["MOSS", "LEAF_D"] }, row: 0.11, fray: 0, dust: [0, 0, 1] },
  { name: "Rammas Echor", ...SITES.Rammas, ...from("solid_rammas", "buildRammas"), plainBelow: 12, reach: 23, high: 2, // WALL ist der Wehrgang
    tones: { STONE: ["WHITE_D", "STONE"], ROCK: ["STONE", "ROCK_D"], ROOF: ["ROOF_B", "ROOF_BD"], WALL: ["STONE_L", "STONE"], GREEN: ["GRASS", "LEAF_D"] }, row: 0.12, fray: 0, dust: [0, 0, 1] },
  { name: "Harlond", ...SITES.Harlond, ...from("solid_harbour", "buildHarlond"), plainBelow: 9, reach: 9, high: 3, // ROCK ist hier Holz, GREEN ist Tuch
    tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK_L", "BARK_D"], ROOF: ["ROCK_M", "ROCK_D"], WALL: ["WHITE_D", "STONE"], GREEN: ["SAND", "SAND_D"] }, row: 0.12, fray: 0, dust: [0, 0, 1] },
  { name: "Minas Morgul", ...SITES["Minas Morgul"], ...from("solid_morgul", "buildMorgul"), plainBelow: 8, reach: 12.3, high: 15, // GREEN sind hier die Blumen
    tones: { STONE: ["STONE", "ASH"], ROCK: ["MORD_M", "MORD_D"], ROOF: ["MORD_M", "MORD_D"], WALL: ["ASH", "MORD_M"], GREEN: ["WHITE_D", "GHOST_D"] }, row: 0.22, fray: 0.5, dust: [0.06, 0.12, 0.8],
    tint: { papier: [0.96, 0.99, 0.93], farbe: [0.93, 1.02, 0.96], nacht: [0.95, 1.03, 0.98] },
    pale: { papier: 0.3, farbe: 0.4, nacht: 0.62 } }, // der Stein leuchtet fahl aus sich selbst und erhellt nichts ringsum
  { name: "Isengard", ...SITES.Isengard, ...from("solid_isengard", "buildIsengard"), plainBelow: 7, reach: 11, west: 7, high: 9, // ROOF ist hier der schwarze Stein des Orthanc, GREEN der nackte Boden
    tones: { STONE: ["ROCK_D", "ASH"], ROCK: ["ASH", "CAIRN"], ROOF: [["TOWER_M", 0.62], ["TOWER_D", 0.6]], WALL: ["ASH", "CAIRN"], GREEN: ["ROCK_M", "ROCK_D"] }, row: 0.16, fray: 0.25, dust: [0, 0, 1] },
  { name: "Rivendell", ...SITES.Rivendell, ...from("solid_rivendell", "buildRivendell"), plainBelow: 9, reach: 10.5, high: 7, // WALL ist hier Laub, GREEN Rasen
    tones: { STONE: ["WHITE", "WHITE_D"], ROCK: ["ROCK_D", "TOWER_M"], ROOF: ["BARK", "BARK_D"], WALL: ["LEAF_M", "LEAF_D"], GREEN: ["HILL_D", "PINE_M"] }, row: 0.12, fray: 0.2, dust: [0, 0, 1] },
  { name: "Tal von Bruchtal", ...SITES.Rivendell.valley, ...from("solid_rivendell", "buildValley"), plainBelow: 9, reach: 20, high: 8, // STONE sind hier Kiefern, ROOF Wasser, WALL Laub, GREEN Grashang
    tones: { STONE: ["PINE_D", "MIRK_D"], ROCK: [["ROCK_M", 0.82], ["ROCK_D", 0.8]], ROOF: [["FOAM", 0.9], "WATER_L"], WALL: ["LEAF_M", "LEAF_D"], GREEN: [["HILL_M", 0.86], ["HILL_D", 0.9]] }, row: 0.12, fray: 0.3, lawn: 1.5, round: 1, dust: [0, 0, 1] },
  // Burg und Wall wachsen in der Ferne, Fels und Damm bleiben am Gelände. GREEN ist Gras, WALL Pflaster und Geröll
  { name: "Helm's Deep", ...SITES["Helm's Deep"], ...from("solid_helmsdeep", "buildHelmsDeep"), plainBelow: 2.2, reach: 9.5, high: 10, ...DEEP_LOOK },
  { name: "Helms Klamm, Fels", ...SITES["Helm's Deep"], ...from("solid_helmsdeep", "buildDeepRock"), plainBelow: 6, reach: 18, high: 8, ...DEEP_LOOK },
  { name: "Edoras", ...SITES.Edoras, ...from("solid_edoras", "buildEdoras"), plainBelow: 9, reach: 8.5, high: 6, // ROCK ist hier goldenes Reetdach
    tones: { STONE: ["STONE", "ROCK_D"], ROCK: [["GOLD", 0.9], ["GOLD_D", 0.82]], ROOF: [["THATCH", 0.8], ["THATCH_D", 0.78]], WALL: ["BARK", "BARK_D"], GREEN: [["HILL_M", 0.82], ["HILL_D", 0.86]] }, row: 0.14, fray: 0.5, lawn: 0.45, dust: [0, 0, 1] },
  { name: "Black Gate", ...SITES["Black Gate"], ...from("solid_blackgate", "buildBlackGate"), plainBelow: 7, reach: 16, west: 3, high: 9, until: BARAD_DUR_FALL_DAY,
    tones: { STONE: ["TOWER_M", "TOWER_D"], ROCK: ["MORD_M", "MORD_D"], ROOF: ["ASH", "TOWER_D"], WALL: ["ROCK_D", "TOWER_D"] }, row: 0.22, fray: 0.45, dust: [0.08, 0.14, 1.0],
    tint: { papier: [0.84, 0.79, 0.76], farbe: [0.82, 0.80, 0.84], nacht: [0.98, 0.96, 1.02] } },
  { name: "Black Gate", ...SITES["Black Gate"], ...from("solid_blackgate", "buildBlackGateRuins"), plainBelow: 7, reach: 16, west: 3, high: 9, from: BARAD_DUR_FALL_DAY,
    tones: { STONE: ["TOWER_M", "TOWER_D"], ROCK: ["MORD_M", "MORD_D"], ROOF: ["ASH", "TOWER_D"], WALL: ["ROCK_D", "TOWER_D"] }, row: 0.22, fray: 0.45, dust: [0.08, 0.14, 1.0],
    tint: { papier: [0.84, 0.79, 0.76], farbe: [0.82, 0.80, 0.84], nacht: [0.98, 0.96, 1.02] } },
  // Die sieben Leuchtfeuer auf ihren Gipfeln. WALL ist Holz, ROOF Stirnholz und Schindeln
  ...BEACONS.map(([name, x, y], i) => ({ name: `Leuchtfeuer ${name}`, at: [x, y], scale: 1, ...from("solid_beacons", `buildBeacon${i}`), plainBelow: 10, reach: 5, high: 17,
    tones: { STONE: [["ROCK_M", 0.86], ["ROCK_D", 0.86]], ROCK: [["ROCK_M", 1.02], ["ROCK_D", 0.98]], ROOF: [["THATCH", 0.86], ["THATCH_D", 0.8]], WALL: [["BARK_L", 0.94], ["BARK_D", 1]], GREEN: [["HILL_D", 0.9], ["LEAF_D", 0.9]] }, row: 0.16, fray: 0, floor: false, dust: [0, 0, 1] })),
  ...Object.entries(ORTE).flatMap(([name, { site, bodies }]) => bodies.map((b) => ({ name, ...site, ...b }))),
];
const KINDS = ["STONE", "ROCK", "ROOF", "WALL", "GREEN"]; // Stoffe mit eigenem Farbpaar, Reihenfolge wie in pairOf()
export const LEAN = [0.5, 0.2]; // so weit rückt der Schatten je Daten-Pixel Höhe nach Osten und Süden, wie in hires_layer.js
const CAST_SIZE = PHONE ? 512 : 1024, TALL = 40, MANY = 8, // auf einen Punkt fällt der Schatten von höchstens so vielen Körpern
  SHEETS = 24, // so viele Schattenbilder liegen zugleich bereit
  REST_MS = 2500, // so lange ohne Auftrag wartet der Hintergrund-Prozess, dann geht er
  SMALL = 5,   // kleiner als so viele Bildpunkte wird kein Körper gezeichnet
  STORE = PHONE ? 130000 : TOUCH ? 220000 : 420000; // so viele Dreiecke bleiben höchstens geladen

const CASTS = new Float32Array(MANY * 4); // wird je Aufruf neu gefüllt

/** GLSL: Liegt der Punkt (x, y, Höhe) im Schatten eines Körpers? 0 bis 1. Jeder Körper hat eine Lage in u_castMap. */
export const CAST_GLSL = `
uniform mediump sampler2DArray u_castMap;
uniform vec4 u_casts[${MANY}]; // linke obere Ecke, Kantenlänge, Lage und dahinter die Vergrößerung in Vierundsechzigsteln
uniform int u_castN;
float castAt(vec3 p) {
  p.z = max(p.z, 0.0); // unter der Höhe des Landes gibt es keinen Schattenplan
  float most = 0.0;
  for (int k = 0; k < u_castN; k++) {
    vec4 c = u_casts[k];
    vec2 q = (p.xy + p.z * vec2(${LEAN}) - c.xy) / c.z;
    if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) continue;
    float sum = 0.0, layer = floor(c.w), grow = fract(c.w) * 64.0;
    for (int i = 0; i < 4; i++) sum += smoothstep(0.25, 0.75, (texture(u_castMap, vec3(q + (vec2(i & 1, i >> 1) - 0.5) * 0.004, layer)).r * ${TALL}.0 * grow - p.z) / grow);
    most = max(most, sum * 0.25);
  }
  return most;
}`;
/** GLSL: Tiefe eines Punkts nach seiner Lage am Boden, für Gelände und Körper gleich. */
export const DEPTH_GLSL = `
float depthOf(float ground, vec4 box, float peak) { return 1.0 - 2.0 * clamp((ground - box.y + 4.0) / (box.w - box.y + peak + 8.0), 0.0, 1.0); }`;

const VS = (peak) => `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_n;
layout(location = 2) in vec4 a_face;
layout(location = 3) in vec2 a_kind;
uniform vec4 u_box;
uniform vec3 u_grow; // Fuß auf der Karte, Vergrößerung in der Ferne
${DIR_GLSL}
${DEPTH_GLSL}
out vec3 v_pos;
out vec4 v_face;
out vec3 v_n;
flat out vec2 v_kind;
void main() {
  vec3 p = a_pos;
  float near = 0.0;
  if (abs(a_kind.x - 4.0) < 0.5) { p += vec3(u_dir.xy * a_face.x * a_face.z, a_face.y * a_face.w); near = 6.0; } // das Auge steht immer quer zum Blick
  vec3 big = vec3(u_grow.xy + (p.xy - u_grow.xy) * u_grow.z, p.z * u_grow.z);
  vec2 s = sheet(big.xy), c = (s - vec2(0.0, big.z * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y + near * u_grow.z, u_box, ${peak}.0 * u_dir.z), 1.0);
  v_pos = p; v_face = a_face; v_n = a_n; v_kind = a_kind;
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec3 v_pos;
in vec4 v_face;
in vec3 v_n;
flat in vec2 v_kind;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform vec3 u_grow;
uniform float u_px;
uniform float u_night;
uniform float u_paper;
uniform float u_time;
uniform vec3 u_tone[10]; // Paare aus hell und dunkel: Stein, Fels, Dach, Außenmauer, Grün
uniform vec3 u_tint; // färbt den Stein
uniform float u_row; // Höhe einer Quaderlage
uniform float u_fray; // so hoch franst der Fels am Fuß aus
uniform float u_lawn; // bis zu dieser Höhe geht Gras in den Boden der Karte über
uniform float u_rim; // 1: nur dieser Übergang, über den Boden gelegt
uniform float u_bank; // 1: Schluchtwand, der Fels liegt in Bänken
uniform float u_round; // 1: Körper mit weichen Rundungen
uniform vec4 u_pale; // Leichenlicht: Farbe und Stärke
uniform vec3 u_dust; // Staub auf Absätzen, am Fuß, bis zu dieser Höhe
uniform vec3 u_fire[2];
uniform vec3 u_ink;
uniform vec4 u_eye; // Ort des Auges, Reichweite seines Scheins
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
${WATER_GLSL}
int pairOf(float kind) { return kind < 0.5 ? 0 : kind < 1.5 ? 2 : kind < 5.5 ? 4 : kind < 6.5 ? 6 : 8; }
/** Das lidlose Auge: Flammenkranz, dunkler Rand, Iris, Schlitz. p von -1 bis 1. */
void eye(vec2 p) {
  p *= vec2(9.0, 7.0) / vec2(6.4, 2.9);
  float lid = pow(max(0.0, 1.0 - p.x * p.x), 0.85), a = atan(p.y, p.x), r = length(p);
  float tongue = noise(vec2(p.x * 2.6 + 9.0, p.y * 0.9 - u_time * 0.5 + 40.0)) * 0.6 + noise(vec2(p.x * 6.5 + 30.0, p.y * 1.3 - u_time * 0.8)) * 0.4; // züngelt nach oben
  float rim = abs(p.y) - lid, flame = smoothstep(0.12 + 1.5 * tongue * tongue * (p.y > 0.0 ? 1.3 : 0.45), 0.0, max(rim, abs(p.x) - 1.0 + 0.0));
  if (flame < 0.3) discard;
  vec3 col = mix(u_fire[0] * 0.55, mix(u_fire[0], u_fire[1], 0.35), smoothstep(0.3, 1.0, flame));
  if (abs(p.x) < 0.96 && abs(p.y) < lid * 0.9) {
    float iris = length(p * vec2(6.4, 2.9)) / 3.6, vein = noise(vec2(a * 7.0, 3.0));
    col = mix(u_fire[0] * 0.32, mix(u_fire[1], u_fire[0], smoothstep(0.35, 1.0, iris + (vein - 0.5) * 0.3)), smoothstep(1.12, 0.92, iris));
    col = mix(u_ink * 0.4, col, smoothstep(0.05, 0.10, abs(p.x) + 0.06 * abs(p.y / 0.8) * abs(p.y / 0.8)));
  }
  o_col = vec4(col, 1.0);
}
void main() {
  vec3 big = vec3(u_grow.xy + (v_pos.xy - u_grow.xy) * u_grow.z, v_pos.z * u_grow.z);
  float ground = sheet(big.xy).y;
  float at = clamp((ground - u_box.y) / (u_box.w - u_box.y + ${peak}.0 * u_dir.z), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(big.z / 32.0, 0.0, 1.0), 0.8); // 0.8: Körper, 1: Gelände
  if (abs(v_kind.x - 4.0) < 0.5) { o_geo.b = 0.0; eye(v_face.xy); return; } // ohne Höhe zieht das Blatt keine Tusche um die Flammen
  if (v_kind.x > 1.5 && v_kind.x < 2.5) { // Glut hinter Schlitzen und Toren
    o_col = vec4(mix(u_fire[1], u_fire[0], smoothstep(0.1, 0.9, abs(v_face.x - 0.5) * 1.6 + v_face.y * 0.3)) * mix(0.92, 1.05, u_night), 1.0);
    return;
  }
  vec3 n = normalize(v_n); n = dot(n, vec3(vec2(-u_dir.y, u_dir.x) * u_dir.z, 1.0)) < 0.0 ? -n : n; // immer die Seite, die uns ansieht
  if (v_kind.x > 9.5) { // Wasserfall. v_face: Lage längs der Kante, Weg nach unten 0 bis 1
    float along = v_face.x, down = v_face.y, slip = down * down * 2.2 - u_time * 0.5;
    float strand = noise(vec2(along * 3.1, slip * 0.5 + 9.0)) * 0.55 + noise(vec2(along * 8.3 + 40.0, slip)) * 0.45, tear = noise(vec2(along * 1.4 + 90.0, down * 1.3));
    vec3 white = foamTone(), wet = mix(u_wet[0], u_wet[1], 0.35);
    float lit = smoothstep(0.34, 0.66, strand + down * 0.16 + (tear - 0.5) * 0.3);
    o_col = vec4(mix(wet * (0.80 + 0.3 * strand), white, max(lit * 0.86, max(smoothstep(0.10, 0.0, down) * 0.55, smoothstep(0.72, 1.0, down) * 0.8))), 1.0);
    return;
  }
  if (u_rim > 0.5 && abs(v_kind.x - 7.0) > 0.5) discard; // nur Gras läuft in den Boden aus
  if (v_kind.x > 8.5) { // Wasser an Körpern. v_face: Abstand vom Ufer, Gischt
    o_geo = vec4(o_geo.rg, 0.0, 0.72); // über alten Uferlinien, anders als das Wasser der Karte (0.65)
    o_col = vec4(clamp(waterLook(v_pos.xy, v_face.x, 6.0, vec2(-v_pos.y, 1.0), v_face.y, u_px, u_time), 0.0, 1.0), 1.0);
    return;
  }
  if (v_kind.x > 7.5) { o_col = vec4(mix(mix(u_ink, u_tone[1], 0.22), u_fire[1], u_night * 0.85), 1.0); return; } // Fenster: tags dunkel, nachts Licht
  bool stone = v_kind.x < 0.5 || abs(v_kind.x - 6.0) < 0.5;
  if (!stone && u_fray > 0.0 && v_kind.x < 1.5 && v_pos.z < u_fray * (noise(v_pos.xy * 1.3) + 0.47 * noise(v_pos.xy * 4.0))) discard; // der Fels läuft ungleich in den Boden aus
  int pair = pairOf(v_kind.x);
  vec3 tint = v_kind.x < 0.5 ? u_tint : vec3(1.0), light_ = u_tone[pair] * tint, dark_ = u_tone[pair + 1] * tint;
  vec2 lie = vec2(u_round > 0.5 ? dot(v_pos.xy, vec2(1.0, 0.7)) : dot(v_pos.xy, normalize(vec2(-n.y, n.x) + 1e-5)), v_pos.z); // Lage auf der Wand: entlang, hoch. Auf Rundungen dreht sich n von Punkt zu Punkt, dort zählt eine feste Richtung
  float spot = noise(lie * vec2(0.55, 0.30) + n.xy * 9.0) - 0.5, speck = noise(lie * 3.1 + 17.0) - 0.5;
  float sun = dot(n, normalize(vec3(-0.80, 0.20, 0.56))) + spot * 0.16, hidden = castAt(big + n * 0.35 * u_grow.z);
  sun = min(sun, mix(1.0, 0.12, hidden));
  // Drei Töne wie mit dem Pinsel gelegt
  vec3 col = mix(dark_, light_, 0.42 + 0.58 * smoothstep(0.20, 0.34, sun));
  col = mix(col, light_ * 1.12 + vec3(1.0, 0.92, 0.78) * 0.12 * mix(1.0, 0.3, u_night), smoothstep(0.56, 0.70, sun) * 0.8);
  col = mix(col, dark_ * 0.70, smoothstep(0.04, -0.14, sun) * 0.75);
  col *= 1.0 + 0.22 * spot + 0.12 * speck;
  // Quaderlagen, erst aus der Nähe
  if (stone && abs(n.z) < 0.7) {
    float row = v_pos.z / u_row, id = floor(row), joint = smoothstep(0.10, 0.0, abs(fract(row) - 0.5) - 0.40) ;
    float up = lie.x / (1.9 * u_row) + 0.5 * mod(id, 2.0) + noise(vec2(id * 3.1, 5.0)) * 0.4;
    float gap = max(1.0 - smoothstep(0.03, 0.09, 0.5 - abs(fract(row) - 0.5)), 1.0 - smoothstep(0.02, 0.05, 0.5 - abs(fract(up) - 0.5)));
    float block = noise(vec2(floor(up) * 5.7, id * 3.3)) - 0.5;
    col *= 1.0 + (block * 0.22 - gap * 0.20) * smoothstep(3.8, 7.6, u_px * u_row) * smoothstep(0.25, 0.6, noise(lie * 0.5 + 60.0) + 0.1);
  }
  bool bank = u_bank > 0.5 && abs(v_kind.x - 1.0) < 0.5 && n.z < 0.9;
  if (bank) { // Bänke wie im Fels des Geländes: helle Stirn, dunkle Fuge, hier und da Gras auf dem Absatz
    float lay = v_pos.z * 0.62 + (noise(lie * vec2(0.22, 0.10) + 3.0) - 0.5) * 2.4 + (noise(lie * 0.9) - 0.5) * 0.5, id = floor(lay), in_ = fract(lay);
    col *= 0.90 + 0.26 * noise(vec2(id * 5.1, 2.0)) + 0.10 * in_;
    col = mix(col, dark_ * 0.52, smoothstep(0.16, 0.02, in_) * smoothstep(0.30, 0.5, noise(vec2(lie.x * 0.4 + id * 9.0, id))) * 0.75);
    col = mix(col, light_ * 1.1, smoothstep(0.80, 0.96, in_) * 0.30);
    float moss = smoothstep(0.56, 0.70, noise(vec2(lie.x * 0.5 + 11.0, id * 4.3))) * smoothstep(0.55, 0.95, in_) + smoothstep(-0.9, 0.0, v_pos.z + noise(lie * 1.7) * 0.8 - 0.5) * 0.9;
    col = mix(col, u_tone[8] * (0.85 + 0.4 * spot), clamp(moss, 0.0, 0.85));
  }
  // Federstriche im Schatten, sie laufen die Wand hinab
  float pitch = max(0.34, 3.4 / u_px), lane = lie.x / pitch + (noise(lie * vec2(0.5, 0.2)) - 0.5) * 0.7, thin = clamp(1.25 / u_px, 0.03, 0.3) / pitch;
  float pen = smoothstep(thin, thin * 0.3, abs(fract(lane) - 0.5)) * smoothstep(0.38, 0.55, noise(vec2(floor(lane) * 7.3, lie.y * 0.35)) + 0.10);
  col = mix(col, u_ink, pen * smoothstep(0.26, 0.10, sun) * smoothstep(1.6, 3.4, u_px) * (stone ? 0.42 : bank ? 0.16 : 0.55));
  // Asche liegt auf Absätzen und am Fuß
  col = mix(col, u_tone[2], clamp(smoothstep(0.75, 0.95, n.z) * u_dust.x + smoothstep(u_dust.z, 0.1, v_pos.z) * u_dust.y, 0.0, 0.8) * (0.7 + 0.6 * spot));
  // Schein des Auges auf Hörnern und Zinnen
  vec3 to = u_eye.xyz - v_pos;
  float glow = u_eye.w > 0.0 ? smoothstep(u_eye.w, 0.0, length(to)) * (0.35 + 0.65 * max(0.0, dot(n, normalize(to)))) : 0.0;
  col += u_fire[0] * glow * mix(0.55, 0.75, u_night);
  if (stone) col = mix(col, u_pale.rgb * (0.16 + 0.95 * dot(col, vec3(0.34, 0.5, 0.16)) / max(0.2, dot(u_tone[0], vec3(0.34, 0.5, 0.16)))), u_pale.a * (0.75 + 0.5 * spot));
  // Tusche auf den Kanten
  float w = clamp(1.15 / u_px, 0.035, 0.22), edge = 0.0, kind = v_kind.y;
  if (mod(kind, 2.0) > 0.5) edge = smoothstep(w, w * 0.35, min(v_face.x, 1.0 - v_face.x) * v_face.z);
  if (kind > 1.5) edge = max(edge, smoothstep(w, w * 0.35, min(v_face.y, 1.0 - v_face.y) * v_face.w));
  col = mix(col, u_ink, edge * smoothstep(1.2, 3.2, u_px * max(u_row, 0.24) / 0.42) * (0.45 + 0.5 * noise(lie * 1.3 + 7.0)));
  if (abs(v_kind.x - 3.0) < 0.5) col = u_ink * 0.7;
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0);
  if (u_lawn > 0.0 && pair == 8) {
    float whole = smoothstep(0.0, u_lawn, v_pos.z + (noise(v_pos.xy * 1.7) - 0.5) * u_lawn * 0.7);
    whole *= smoothstep(0.0, u_lawn * 0.3, v_pos.z); // am untersten Rand ganz durchsichtig, sonst zeichnet er eine Linie um den Hügel
    if (whole < 0.02 || (whole < 0.9) != (u_rim > 0.5)) discard;
    if (u_rim > 0.5) { o_col *= whole / 0.9; o_geo = vec4(0.0); } // Licht und Schatten des Bodens bleiben darunter stehen
  }
}`;
/** Schatten aus Sicht der Sonne: Jeder Punkt rückt entlang des Lichts auf die Ebene, die Höhe bleibt stehen. */
const CAST_VS = `#version 300 es
layout(location = 0) in vec3 a_pos;
layout(location = 3) in vec2 a_kind;
uniform vec3 u_cast;
uniform float u_lawn; // Gras, das in den Boden der Karte ausläuft, wirft dort keinen Schatten: Er läge als dunkle Scheibe darunter
out float v_z;
void main() {
  vec2 q = (a_pos.xy + a_pos.z * vec2(${LEAN}) - u_cast.xy) / u_cast.z;
  gl_Position = abs(a_kind.x - 4.0) < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(q * 2.0 - 1.0, 0.0, 1.0);
  v_z = abs(a_kind.x - 7.0) < 0.5 ? a_pos.z - u_lawn : a_pos.z;
}`;
const CAST_FS = `#version 300 es
precision highp float;
in float v_z;
out vec4 o;
void main() { o = vec4(max(0.0, v_z) / ${TALL}.0); }`;
/** Der Boden der Ebene hat kein Gelände: Hier liegt der Schatten auf einer eigenen Fläche. */
const FLOOR_VS = (peak) => `#version 300 es
precision highp float;
uniform vec4 u_box;
uniform vec4 u_casts[${MANY}];
${DIR_GLSL}
${DEPTH_GLSL}
out vec2 v_pos;
void main() {
  v_pos = u_casts[0].xy + vec2(gl_VertexID & 1, gl_VertexID >> 1) * u_casts[0].z;
  vec2 s = sheet(v_pos), c = (s - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y, u_box, ${peak}.0 * u_dir.z), 1.0);
}`;
const FLOOR_FS = `#version 300 es
precision highp float;
in vec2 v_pos;
uniform vec3 u_ink;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
${CAST_GLSL}
void main() { float a = castAt(vec3(v_pos, 0.0)) * 0.42; o_col = vec4(u_ink * a, a); o_geo = vec4(0.0); }`;

export class SolidPainter {
  /** wake: bittet um ein neues Bild, wenn ein Modell fertig ist. */
  constructor(gl, program, peak, wake) {
    const uniforms = (prog, names) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(prog, k)]));
    this.prog = program(VS(peak), FS(peak));
    this.u = uniforms(this.prog, ["u_box", "u_dir", "u_px", "u_night", "u_paper", "u_time", "u_tone", "u_fire", "u_ink", "u_eye", "u_noise", "u_tint", "u_row", "u_fray", "u_lawn", "u_rim", "u_round", "u_dust", "u_pale", "u_grow", "u_wet", "u_bank", "u_casts", "u_castN", "u_castMap"]);
    this.castProg = program(CAST_VS, CAST_FS);
    this.cu = uniforms(this.castProg, ["u_cast", "u_lawn"]);
    this.floorProg = program(FLOOR_VS(peak), FLOOR_FS);
    this.fu = uniforms(this.floorProg, ["u_box", "u_dir", "u_ink", "u_casts", "u_castN", "u_castMap"]);
    this.none = gl.createVertexArray();
    this.wake = wake;
    this.items = SOLIDS.map((spec) => {
      const r = spec.reach, size = 2 * r + (spec.west ?? 0) + spec.high * LEAN[0] + 2, cast = [spec.at[0] - r - 1 - (spec.west ?? 0), spec.at[1] - r - 1 - (size - 2 * r - 2 - spec.high * LEAN[1]) / 2, size];
      return { ...spec, shapes: {}, cast, home: cast, layer: -1, far: growOf(spec.name, 2 * r, spec.high), grow: 1, last: 0 };
    });
    this.frame = 0;
    this.sheets = Array(SHEETS).fill(null); // welcher Körper welches Schattenbild hat
  }

  /** Holt das nächste Modell, immer eines nach dem anderen. Auf die Grafikkarte kommt es im nächsten Bild. */
  async fetch({ o, kind }) {
    this.busy = true;
    try {
      this.fresh = { o, kind, verts: await this.build(o, kind) };
    } catch (e) {
      o.failed = true; // die Karte läuft ohne diesen Ort weiter
      console.error(`Körper ${o.name} lässt sich nicht bauen:`, e);
    }
    this.busy = false;
    this.wake?.();
  }

  /** Im Hintergrund-Prozess, der danach gleich wieder geht. Startet er nicht, baut der Hauptprozess selbst. */
  async build(o, kind) {
    clearTimeout(this.rest);
    if (!this.alone) {
      this.builder ??= new Worker(new URL("./solid_worker.js", import.meta.url), { type: "module" });
      const { verts, error } = await new Promise((done) => {
        this.builder.onmessage = ({ data }) => done(data);
        this.builder.onerror = (e) => { e.preventDefault?.(); done({ error: e.message }); };
        this.builder.postMessage({ i: this.items.indexOf(o), kind });
      });
      if (verts) { this.rest = setTimeout(() => this.dismiss(), REST_MS); return verts; }
      console.warn("[solid_layer] Hintergrund-Prozess fällt aus, der Hauptprozess baut selbst:", error);
      this.alone = true;
      this.dismiss();
    }
    const { [o.make]: make } = await o.load();
    return make(kind === "plain").build(o.scale, [...o.at, 0]);
  }
  dismiss() { this.builder?.terminate(); this.builder = null; }

  /** Am längsten nicht gesehene Modelle räumen, wenn zu viele geladen sind. */
  tidy(gl) {
    const held = this.items.flatMap((o) => Object.keys(o.shapes).map((kind) => ({ o, kind, count: o.shapes[kind].count / 3, last: o.shapes[kind].last })));
    let sum = held.reduce((n, h) => n + h.count, 0);
    for (const h of held.sort((a, b) => a.last - b.last)) {
      if (sum <= STORE || h.last >= this.frame - 1) break;
      this.free(gl, h.o, h.kind);
      sum -= h.count;
    }
    appState.solidStats = { bodies: this.items.filter((o) => Object.keys(o.shapes).length).length, of: this.items.length, triangles: Math.round(sum) };
  }

  free(gl, o, kind) {
    const s = o.shapes[kind];
    gl.deleteVertexArray(s.vao); gl.deleteBuffer(s.buf);
    delete o.shapes[kind];
  }

  load(gl, verts) {
    const vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 2, 10]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, o * 4); });
    gl.bindVertexArray(null);
    return { vao, buf, count: verts.length / STRIDE, eye: eyeOf(verts) };
  }

  /** Körper, die heute stehen, im Bild sind und schon ein Modell haben. Was fehlt, wird geholt, das Nächste zuerst. px: Bildpunkte je Daten-Pixel. */
  seen(gl, box, dir, zoom, px) {
    const day = Number(appState.day ?? 0), mid = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], ahead = [(box[2] - box[0]) / 2, (box[3] - box[1]) / 2], want = [], list = [];
    this.frame++;
    if (this.fresh) {
      const { o, kind, verts } = this.fresh;
      this.fresh = null;
      o.shapes[kind] = { ...this.load(gl, verts), last: this.frame };
      this.tidy(gl);
    }
    for (const o of this.items) {
      const g = o.grow = growAt(o.far, zoom), [x, y] = o.at, [cx, cy, size] = o.home;
      o.cast = [x + (cx - x) * g, y + (cy - y) * g, size * g];
      if (day < (o.from ?? -Infinity) || day >= (o.until ?? Infinity) || (2 * o.reach + o.high) * g * px < SMALL) continue;
      const [a, b] = turn(dir, x, y), far = (o.reach + o.high) * g, off = [Math.abs(a - mid[0]) - ahead[0] - far, Math.abs(b - mid[1]) - ahead[1] - far];
      if (off[0] > ahead[0] || off[1] > ahead[1]) continue; // auch nicht gleich nebenan
      const kind = o.plainBelow && px * g < o.plainBelow ? "plain" : "full", inside = off[0] < 0 && off[1] < 0;
      o.away = Math.hypot(a - mid[0], b - mid[1]);
      if (!o.shapes[kind] && !o.failed) want.push({ o, kind, first: inside ? 0 : 1 });
      o.shape = o.shapes[kind] ?? o.shapes.full ?? o.shapes.plain;
      if (o.shape) { o.shape.last = this.frame; if (inside) { o.last = this.frame; list.push(o); } }
    }
    if (want.length && !this.busy) this.fetch(want.sort((p, q) => p.first - q.first || p.o.away - q.o.away)[0]);
    return list;
  }

  /** Bis zu MANY Körper, deren Schatten auf o fallen kann, o selbst zuerst. */
  around(o, list) {
    list = list.filter((q) => q.layer >= 0 && q !== o); // nur die mit Schattenbild zählen, das sind höchstens SHEETS
    const [x, y, s] = o.cast, hits = ({ cast: [a, b, t] }) => a < x + s && b < y + s && a + t > x && b + t > y;
    const gap = (q) => Math.hypot(q.at[0] - o.at[0], q.at[1] - o.at[1]);
    return [o, ...list.filter(hits).sort((p, q) => gap(p) - gap(q))];
  }

  /** Schatten der Körper im Bild, einmal gerechnet. Braucht ein eigenes Ziel, also vor dem Zwischenbild. */
  shadows(gl, list) {
    if (!this.map) {
      this.map = gl.createTexture();
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.map);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R8, CAST_SIZE, CAST_SIZE, SHEETS);
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, f, gl.LINEAR);
      for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, f, gl.CLAMP_TO_EDGE);
    }
    for (const o of [...list].sort((p, q) => q.home[2] * q.grow - p.home[2] * p.grow)) { // die größten zuerst
      if (o.layer < 0) {
        const free = this.sheets.indexOf(null), k = free >= 0 ? free : this.sheets.reduce((best, q, i) => (q.last < (this.sheets[best]?.last ?? this.frame) && q.last < this.frame ? i : best), -1);
        if (k < 0) continue;
        if (this.sheets[k]) Object.assign(this.sheets[k], { layer: -1, thrown: null });
        this.sheets[k] = o; o.layer = k;
      }
      const shape = o.shapes.full ?? o.shape;
      if (o.thrown !== shape.vao) this.shadow(gl, o, shape);
    }
  }

  /** Schattenbild an ein Programm geben, das CAST_GLSL benutzt. u: seine Plätze für u_casts, u_castN und u_castMap. */
  bindCasts(gl, u, list) {
    const many = list.filter((o) => o.layer >= 0).slice(0, MANY);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.map);
    gl.uniform1i(u.u_castMap, 4);
    gl.uniform1i(u.u_castN, many.length);
    many.forEach((o, i) => { CASTS.set(o.cast, i * 4); CASTS[i * 4 + 3] = o.layer + o.grow / 64; });
    if (many.length) gl.uniform4fv(u.u_casts, CASTS, 0, many.length * 4);
  }

  shadow(gl, o, shape) {
    o.thrown = shape.vao;
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.map, 0, o.layer);
    gl.viewport(0, 0, CAST_SIZE, CAST_SIZE);
    gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
    gl.colorMask(true, true, true, true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX); // es zählt der höchste Punkt auf dem Weg des Lichts
    gl.useProgram(this.castProg);
    gl.uniform3f(this.cu.u_cast, ...o.home);
    gl.uniform1f(this.cu.u_lawn, o.lawn ?? 0);
    gl.bindVertexArray(shape.vao);
    gl.drawArrays(gl.TRIANGLES, 0, shape.count);
    gl.bindVertexArray(null);
    gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
  }

  /** Nach dem Gelände ins selbe Zwischenbild. look: box, dir, px, style, rgb(Name) aus der Farbtafel der Gegend. */
  /** Farben eines Körpers im Stil, einmal gerechnet. In jedem Bild neu entstünden für 180 Körper Megabytes an Abfall. */
  paint(o, style, rgb) {
    if (o.paint?.rgb === rgb) return o.paint; // rgb ist je Stil und Landstrich eine andere
    return o.paint = {
      rgb,
      tone: new Float32Array(KINDS.flatMap((k) => (o.tones[k] ?? o.tones.STONE).flatMap((t) => (Array.isArray(t) ? rgb(t[0]).map((v) => v * t[1]) : rgb(t))))),
      tint: new Float32Array(o.tint?.[style] ?? [1, 1, 1]), pale: o.pale ? rgb("GHOST").map((v, i) => v * 0.38 + rgb("WHITE_D")[i] * 0.62) : [0, 0, 0],
      fire: new Float32Array(["LAVA", "LAVA_H"].flatMap(rgb)), ink: new Float32Array(rgb("INK")), wet: new Float32Array(waterTones(style)),
    };
  }

  draw(gl, o, { box, dir, px, style, rgb, noise, all }) {
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(this.floorProg);
    gl.bindVertexArray(this.none);
    gl.uniform4f(this.fu.u_box, ...box);
    gl.uniform3f(this.fu.u_dir, ...dir, lean());
    this.bindCasts(gl, this.fu, [o]);
    gl.uniform3fv(this.fu.u_ink, this.paint(o, style, rgb).ink);
    if (o.layer >= 0 && o.floor !== false) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.useProgram(this.prog);
    const near = px * o.grow, { shape } = o, { eye } = shape, paint = this.paint(o, style, rgb);
    gl.bindVertexArray(shape.vao);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.uniform1i(this.u.u_noise, 1);
    this.bindCasts(gl, this.u, this.around(o, all));
    gl.uniform4f(this.u.u_box, ...box);
    gl.uniform3f(this.u.u_dir, ...dir, lean());
    gl.uniform1f(this.u.u_px, near);
    gl.uniform3f(this.u.u_grow, ...o.at, o.grow);
    gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
    gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
    gl.uniform1f(this.u.u_time, (performance.now() / 1000) % 1000);
    gl.uniform3fv(this.u.u_tone, paint.tone);
    gl.uniform3fv(this.u.u_tint, paint.tint);
    gl.uniform4f(this.u.u_pale, ...paint.pale, (o.pale?.[style] ?? 0) * (1 + 0.6 * Math.min(1, (o.grow - 1) / 2))); // von Weitem heller, sonst geht die Stadt im Fels unter
    gl.uniform1f(this.u.u_row, o.row);
    gl.uniform1f(this.u.u_fray, o.fray);
    gl.uniform1f(this.u.u_lawn, o.lawn ?? 0);
    gl.uniform1f(this.u.u_round, o.round ?? 0);
    gl.uniform3f(this.u.u_dust, ...o.dust);
    gl.uniform3fv(this.u.u_fire, paint.fire);
    gl.uniform3fv(this.u.u_ink, paint.ink);
    gl.uniform3fv(this.u.u_wet, paint.wet);
    gl.uniform1f(this.u.u_bank, o.pit ? 1 : 0);
    if (o.pit) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 0, 3); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); } // liegt tiefer als das Land: nur durch die Schablone aus water_layer.js zu sehen
    gl.uniform4f(this.u.u_eye, ...(eye ?? [0, 0, 0]), eye ? 9 : 0);
    gl.uniform1f(this.u.u_rim, 0);
    gl.drawArrays(gl.TRIANGLES, 0, shape.count);
    if (o.lawn) { // der Rand des Grases in einem zweiten Gang: überblendet, sonst löscht er das Licht des Bodens und lässt einen hellen Ring
      gl.uniform1f(this.u.u_rim, 1);
      gl.enable(gl.BLEND); gl.depthMask(false);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, shape.count);
      gl.depthMask(true);
    }
    gl.disable(gl.STENCIL_TEST);
    gl.bindVertexArray(null);
    gl.enable(gl.BLEND);
  }

  remove(gl) {
    this.wake = null;
    clearTimeout(this.rest); this.dismiss();
    for (const o of this.items) for (const kind of Object.keys(o.shapes)) this.free(gl, o, kind);
    if (this.map) gl.deleteTexture(this.map);
    this.map = null;
    for (const p of [this.prog, this.castProg, this.floorProg]) gl.deleteProgram(p);
    gl.deleteVertexArray(this.none);
  }
}

/** Ort des Auges: die Ecke mit dem Stoff EYE. */
function eyeOf(verts) {
  for (let o = verts.length - STRIDE; o >= 0; o -= STRIDE) if (verts[o + 10] === 4) return [verts[o], verts[o + 1], verts[o + 2]];
  return null;
}
export const toneOf = (pal, rgbOf) => (name) => rgbOf(pal[TONE[name]]).map((v) => v / 255);
