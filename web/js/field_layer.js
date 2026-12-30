/**
 * Landschaft aus vielen gleichen Körpern (field_layer.js): Bäume, Höfe, Hecken, Äcker, Felsen. Jedes Modell aus field_models.js
 * liegt einmal auf der Grafikkarte. Die Standorte kommen kachelweise aus field_sites.js, wenn man hinsieht, und werden je Modell
 * zu einer Liste gesammelt. Gezeichnet wird ins selbe Zwischenbild wie Berge und Städte (relief_layer.js), mit derselben Tiefe:
 * Ein Berg verdeckt den Baum, der Baum den Hof hinter ihm.
 * Von Weitem stehen wenige große Bäume, näher dran kommen die übrigen dazu und alle schrumpfen auf ihr Maß.
 */

import { PHONE } from "./device.js";
import { KINDS, PER, TILES } from "./field_sites.js";
import { MODELS } from "./field_models.js";
import { STRIDE } from "./solid_kit.js";
import { CAST_GLSL, DEPTH_GLSL, LEAN, toneOf } from "./solid_layer.js";
import { paletteRow, rowCount } from "./regions.js";
import { NOISE_TEX } from "./paper_grain.js";
import { DIR_GLSL, back, turn, lean } from "./view_dir.js";

const FAR_ZOOM = 4.95, BEGIN = 6.12, FULL = 6.5; // Zoom bei 1x; dazwischen wachsen die Körper aus dem Boden, bei 6.56 gehen die Bilder der Übersicht
const NEAR = 9, WIDE = 3, SWELL = 2.3; // bei 3x stehen Bäume und Häuser 2.3-mal so groß da, ab 9x im Maß der Städte
const AHEAD = 5.8, LATE = [0, PHONE ? 6 : 4.2]; // ab diesem Zoom werden Kacheln bestellt, die feinen erst ab 4.2x
const KEEP = PHONE ? 150 : 420;    // so viele Kacheln bleiben im Speicher
const EDGE = 0.14;   // so viel vom Bild wird rundum mitgesammelt, damit nicht jede Bewegung neu sammelt
const STEP = 1.12;   // Vergrößerung, nach der neu gesammelt wird, weil Kleineres dazukommt
const GROW_MS = 500; // so lange wächst Neues aus dem Boden
const OUT = PER + 1; // dazu, wann es erschienen ist
const FINE = PHONE ? 26 : typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches ? 20 : 13; // ab so vielen Bildpunkten je Daten-Pixel lohnt das feine Modell
/** Farbpaare hell und dunkel: Mauer, Fels, zwei Dächer, zwei Laubfarben, drei Äcker, Holz, Heu, dann Mallorn, Düsterwald, Dschungel, Schnee, Gras, Lehm, Schiefer, Silberholz, Wasser, Gischt. */
const TONES = ["WHITE", "STONE", "ROCK_M", "ROCK_D", "THATCH", "THATCH_D", "ROOF_RD", "BARK_D", "LEAF_M", "LEAF_D", "PINE_M", "PINE_D", "THATCH", "SAND_D", "GRASS_L", "GRASS", "EARTH", "BARK_L", "BARK_L", "BARK_D", "THATCH", "THATCH_D",
  "MALL_L", "MALL_M", "MIRK_M", "MIRK_D", "JUNG_L", "JUNG_M", "SNOW", "SNOW_S", "GRASS_L", "HILL_D", "SAND", "SAND_D", "ROOF_B", "ROOF_BD", "STONE_L", "STONE", "WATER", "WATER_L", "FOAM"];

const PLACE = `
layout(location = 0) in vec3 a_pos;
layout(location = 4) in vec4 a_at;   // Ort, Höhe des Bodens, Größe
layout(location = 5) in vec4 a_more; // Drehung, Farbe, ab welcher Vergrößerung, Zufall
layout(location = 6) in vec3 a_last;  // Tiefe zu Breite, Farbzeile der Gegend, wann erschienen
uniform float u_k;    // Vergrößerung der Karte
uniform float u_swell;
uniform float u_rise;
uniform float u_now;
uniform float u_stretch; // 1: Der Farbwert ist die Länge in x, geteilt durch 4 (field_water.js)
float sizeOf() { return a_at.w * u_swell * u_rise * smoothstep(0.0, 1.0, (u_now - a_last.z) / ${GROW_MS}.0) * (a_more.z > 0.0 ? smoothstep(a_more.z, a_more.z * 1.25, u_k) : 1.0); }
vec3 body(float g) { return a_pos * g * vec3(u_stretch > 0.5 ? a_more.y * 4.0 : 1.0, 1.0, 1.0); }
vec2 spin(vec2 p) { float c = cos(a_more.x), s = sin(a_more.x); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }`;
const VS = (peak) => `#version 300 es
precision highp float;
${PLACE}
layout(location = 1) in vec3 a_n;
layout(location = 2) in vec4 a_face;
layout(location = 3) in vec2 a_kind;
uniform vec4 u_box;
${DIR_GLSL}
${DEPTH_GLSL}
out vec3 v_pos;
out vec3 v_n;
out vec4 v_face;
flat out vec2 v_kind;
flat out vec4 v_more;
flat out vec3 v_foot;
flat out int v_row;
void main() {
  float g = sizeOf();
  vec3 p = body(g);
  vec3 at = vec3(a_at.xy + spin(vec2(p.x, p.y * a_last.x)), a_at.z + p.z);
  vec2 s = sheet(at.xy), c = (s - vec2(0.0, at.z * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  float d = depthOf(s.y, u_box, ${peak}.0 * u_dir.z);
  if (a_kind.x > 8.5 && a_kind.x < 9.5) d += 0.0004; // ein Acker liegt unter allem, was auf ihm steht
  gl_Position = g < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, d, 1.0);
  v_pos = at; v_n = vec3(spin(a_n.xy), a_n.z); v_face = vec4(a_face.xy, a_face.zw * g * vec2(1.0, a_last.x)); v_kind = a_kind; v_more = a_more; v_foot = vec3(a_at.xyz); v_row = int(a_last.y);
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec3 v_pos;
in vec3 v_n;
in vec4 v_face;
flat in vec2 v_kind;
flat in vec4 v_more;
flat in vec3 v_foot;
flat in int v_row;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform float u_px;
uniform float u_now;
uniform float u_night;
uniform float u_paper;
uniform sampler2D u_tones; // Farben der Gegend: Spalte Farbe, Zeile v_row
uniform vec3 u_ink;
uniform vec3 u_glow;
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
vec3 tone(int i) { return texelFetch(u_tones, ivec2(i, v_row), 0).rgb; }
bool is(float code) { return abs(v_kind.x - code) < 0.5; }
void main() {
  float at = clamp((sheet(v_pos.xy).y - u_box.y) / (u_box.w - u_box.y + ${peak}.0 * u_dir.z), 0.0, 1.0) * 65535.0, kind = v_kind.x, hue = v_more.y;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(v_pos.z / 32.0, 0.0, 1.0), 0.8);
  vec3 look = normalize(vec3(vec2(-u_dir.y, u_dir.x) * u_dir.z, 1.0)), n = normalize(v_n);
  bool needle = is(19.0) || is(14.0), leaf = is(7.0) || is(11.0) || is(12.0) || is(13.0) || needle, rock = is(1.0), soil = is(9.0), hay = is(10.0), turf = is(15.0), grave = turf && hue > 0.995, blade = is(20.0), round_ = leaf || rock || hay || turf || blade;
  float face = dot(n, look);
  if (!round_ && face < 0.0) n = -n;
  vec2 q = v_pos.xy - v_foot.xy; float up = v_pos.z - v_foot.z, seed = v_more.w * 40.0;
  if (soil) { // Acker: Furchen in Richtung der langen Seite, der Rand läuft ungleich aus, der Boden scheint durch
    vec2 m = v_face.xy * v_face.zw, rim2 = min(m, v_face.zw - m); float rag = noise(m * 2.3 + seed), rim = min(rim2.x, rim2.y);
    if (rim < 0.16 * rag) discard;
    float pitch = max(0.16, 2.6 / u_px), row = abs(fract(m.y / pitch + (noise(m * 0.8 + seed) - 0.5) * 0.35) - 0.5) * 2.0, wash = noise(m * 1.1 + seed * 2.0);
    int pair = hue < 0.40 ? 12 : hue < 0.72 ? 14 : 16;
    vec3 col = mix(tone(pair), tone(pair + 1), smoothstep(0.35, 0.9, row) * 0.6 + (wash - 0.5) * 0.45 + 0.24);
    col = mix(col, u_ink, smoothstep(0.84, 1.0, row) * 0.34 * smoothstep(5.0, 14.0, u_px) * smoothstep(0.25, 0.6, rag));
    col = mix(col, u_ink, castAt(vec3(v_pos.xy, v_pos.z)) * 0.42);
    o_geo.a = 0.0; // Wege laufen darüber
    o_col = vec4(col, 1.0) * mix(0.9, 0.5, smoothstep(0.35, 0.0, rim) * rag) * smoothstep(0.0, 0.25, rim + 0.1);
    return;
  }
  if (kind > 20.5 && kind < 22.5) { // Wasserfall und Gischt, wie an den großen Fällen (solid_layer.js)
    vec3 white = mix(vec3(1.0), tone(40), 0.55) * mix(0.98, 0.62, u_night), wet = mix(tone(38), tone(39), 0.35); float t = u_now / 1000.0;
    if (is(22.0)) { float churn = noise(q * 5.0 + vec2(t * 0.25, -t * 0.2) + seed); if (churn < 0.30 + v_face.x * 0.42) discard; o_geo.a = 0.0; o_col = vec4(mix(wet, white, smoothstep(0.42, 0.7, churn) * 0.8), 1.0); return; }
    float down = v_face.y, slip = down * down * 1.8 - t * 0.5, strand = noise(vec2(v_face.x * 4.0 + seed, slip * 0.6 + 9.0)) * 0.55 + noise(vec2(v_face.x * 11.0 + 40.0, slip)) * 0.45;
    float lit = smoothstep(0.34, 0.66, strand + down * 0.12), rim = min(v_face.x, 1.0 - v_face.x);
    if (rim < 0.10 * noise(vec2(down * 6.0 + seed, v_face.x > 0.5 ? 3.0 : 9.0))) discard;
    o_col = vec4(mix(wet * (0.8 + 0.3 * strand), white, max(lit * mix(0.62, 0.92, smoothstep(0.22, 0.5, down)), smoothstep(0.72, 1.0, down) * 0.8)), 1.0);
    return;
  }
  if (leaf && face < 0.30 * noise(vec2(q.x + q.y, up) * 6.0 + seed) - 0.02) discard; // Laub franst am Rand aus
  if (kind > 7.5 && kind < 8.5) { o_col = vec4(mix(mix(u_ink, tone(1), 0.2), u_glow, u_night * 0.85), 1.0); return; }
  vec2 lie = leaf || rock || hay ? vec2(dot(q, vec2(u_dir.x, u_dir.y)), up) : vec2(dot(q, normalize(vec2(-n.y, n.x) + 1e-5)), up);
  float spot = noise(lie * 2.6 + seed) - 0.5, speck = noise(lie * 6.0 + seed * 1.7) - 0.5;
  vec3 light_, dark_;
  if (is(7.0)) { light_ = mix(tone(8), tone(10), hue) * 0.96; dark_ = mix(tone(9), tone(11), hue) * 0.84; }
  else if (needle) { light_ = mix(tone(10), tone(11), hue * 0.45) * 0.95; dark_ = tone(11) * mix(0.88, 0.66, hue); if (is(14.0)) { float s = smoothstep(0.25, 0.6, n.z + spot * 0.7); light_ = mix(light_, tone(28), s * 0.85); dark_ = mix(dark_, tone(29), s * 0.7); } }
  else if (is(11.0)) { light_ = mix(tone(22), tone(23), 0.42 + 0.3 * hue); dark_ = mix(tone(23), tone(9), 0.12 + hue * 0.2) * 0.80; }
  else if (is(12.0)) { light_ = mix(mix(tone(24), tone(9), 0.45), tone(25), hue * 0.5) * 0.95; dark_ = mix(tone(25), tone(9), 0.25) * 0.72; }
  else if (is(13.0)) { light_ = mix(tone(26), tone(8), hue * 0.3); dark_ = tone(27) * 0.82; }
  else if (turf || blade) { light_ = mix(tone(30), tone(31), turf ? 0.55 + 0.2 * hue : 0.3 * hue); dark_ = tone(31) * 0.86;
    if (hue > 0.995) { light_ = mix(light_, dot(light_, vec3(0.34, 0.5, 0.16)) * vec3(1.05, 0.98, 0.60), 0.6) * 0.94; dark_ = mix(dark_, dot(dark_, vec3(0.34, 0.5, 0.16)) * vec3(1.02, 0.96, 0.62), 0.6); } } // Grabhügel: dürres Gras wie ringsum
  else if (is(16.0)) { light_ = mix(tone(32), tone(0), 0.16 + 0.2 * hue) * mix(0.96, 0.72, u_night); dark_ = tone(33) * mix(0.92, 0.7, u_night); }
  else if (is(17.0)) { light_ = tone(34); dark_ = tone(35); }
  else if (is(18.0)) { light_ = tone(36); dark_ = tone(37); }
  else if (is(23.0)) { light_ = mix(tone(37), tone(2), 0.45) * 0.98; dark_ = mix(tone(37), tone(3), 0.6) * 0.74; }
  else if (is(24.0)) { light_ = mix(tone(16), tone(32), 0.52); dark_ = mix(tone(16), tone(32), 0.2) * 0.86; } // dieselbe Fahrbahn wie auf der Straße
  else if (rock) { light_ = tone(2); dark_ = tone(3); }
  else if (hay) { light_ = tone(20); dark_ = tone(21); }
  else if (abs(kind - 5.0) < 0.5) { float tile = step(0.62, hue); light_ = mix(tone(4), tone(6), tile * 0.75); dark_ = mix(tone(5), tone(7), tile * 0.75);
    light_ = mix(light_, dot(light_, vec3(0.3, 0.55, 0.15)) * vec3(1.04, 0.97, 0.84), 0.5) * 0.92; dark_ = mix(dark_, dot(dark_, vec3(0.3, 0.55, 0.15)) * vec3(1.05, 0.96, 0.82), 0.5); } // verwittert
  else if (abs(kind - 3.0) < 0.5) { light_ = mix(tone(18), tone(19), 0.35); dark_ = tone(19) * 0.92; }
  else { light_ = mix(tone(0), tone(1), 0.15 + 0.3 * hue); dark_ = tone(1); }
  float sun = dot(n, normalize(vec3(-0.80, 0.20, 0.56))) + spot * (leaf ? 0.55 : 0.2) + speck * (leaf ? 0.95 : 0.12) * smoothstep(5.0, 16.0, u_px);
  sun = min(sun, mix(1.0, 0.1, castAt(v_pos + n * 0.2)));
  if (leaf && !is(11.0)) { // auf dem Papier ist Laub graugrün wie bei den gezeichneten Bäumen, sonst ginge es im Sepia des Bodens unter
    light_ = mix(light_, dot(light_, vec3(0.34, 0.5, 0.16)) * vec3(0.99, 0.99, 0.66), u_paper * 0.66) * mix(1.0, 0.92, u_paper);
    dark_ = mix(dark_, dot(dark_, vec3(0.34, 0.5, 0.16)) * vec3(0.95, 0.96, 0.66), u_paper * 0.66) * mix(1.0, 0.84, u_paper);
  }
  if (is(11.0) || is(14.0)) { light_ *= mix(1.0, 0.60, u_night); dark_ *= mix(1.0, 0.52, u_night); } // Gold und Schnee leuchten nachts nicht von selbst
  // Drei Töne wie mit dem Pinsel gelegt, wie bei den Städten
  vec3 col = mix(dark_, light_, 0.30 + 0.70 * smoothstep(0.14, 0.34, sun));
  col = mix(col, light_ * 1.08 + vec3(1.0, 0.92, 0.72) * 0.09 * mix(1.0, 0.3, u_night), smoothstep(0.52, 0.74, sun) * 0.75);
  col = mix(col, dark_ * 0.66, smoothstep(0.02, -0.25, sun) * 0.8);
  col *= 1.0 + 0.16 * spot;
  if (leaf) col = mix(col, dark_ * 0.6, smoothstep(0.30, 0.0, up / max(0.05, v_face.w)) * 0.35);
  if (abs(kind - 5.0) < 0.5) col *= 1.0 - 0.22 * smoothstep(0.55, 0.9, abs(fract(v_face.y * v_face.w / 0.09) - 0.5) * 2.0) * smoothstep(9.0, 20.0, u_px); // Lagen auf dem Dach
  if (is(23.0) && abs(n.z) < 0.6) { // Mauerwerk in Lagen
    float course = up / 0.16, pen = smoothstep(0.62, 0.92, abs(fract(course) - 0.5) * 2.0), joint = smoothstep(0.80, 0.96, abs(fract(lie.x / 0.36 + 0.5 * mod(floor(course), 2.0)) - 0.5) * 2.0);
    col = mix(col, u_ink, max(pen, joint) * 0.30 * smoothstep(9.0, 20.0, u_px)); col *= 0.94 + 0.12 * noise(vec2(floor(lie.x / 0.36), floor(course)) * 3.7);
  }
  if (is(24.0)) { float lane = abs(v_face.x - 0.5); col = mix(col, tone(16) * 0.8, smoothstep(0.07, 0.03, abs(lane - 0.2)) * 0.5 * smoothstep(6.0, 14.0, u_px)); } // Wagenspuren laufen durch
  if (leaf) { // Blattbögen mit der Feder, auf der Schattenseite dichter
    float pitch = max(0.13, 3.6 / u_px), lane = (lie.y + 0.06 * sin(lie.x * 24.0 + seed)) / pitch, pen = smoothstep(0.30, 0.10, abs(fract(lane) - 0.5)) * smoothstep(0.42, 0.60, noise(lie * vec2(9.0, 5.0) + seed));
    col = mix(col, u_ink, pen * smoothstep(0.45, -0.05, sun) * 0.42 * smoothstep(9.0, 18.0, u_px));
  }
  // Tusche: Umriss runder Formen, Kanten gebauter
  float w = clamp(1.0 / u_px, 0.012, 0.16), edge = 0.0;
  if (blade) { o_col = vec4(mix(dark_, light_, 0.35 + 0.65 * v_face.y + spot * 0.4), 1.0); return; }
  if (round_) edge = smoothstep(0.42, 0.12, face) * (0.5 + 0.5 * noise(lie * 3.0 + 9.0)) * 0.75;
  if (mod(v_kind.y, 2.0) > 0.5) edge = smoothstep(w, w * 0.3, min(v_face.x, 1.0 - v_face.x) * v_face.z);
  if (v_kind.y > 1.5) edge = max(edge, smoothstep(w, w * 0.3, min(v_face.y, 1.0 - v_face.y) * v_face.w));
  col = mix(col, u_ink, edge * smoothstep(4.0, 11.0, u_px) * 0.72);
  float fade = grave ? smoothstep(-0.02, 0.42, up + 0.35 * spot) : 1.0;
  if (fade < 0.7) o_geo.a = 0.0; // dort auch kein Umriss
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0) * fade; // Grabhügel laufen in die Wiese aus
}`;
/** Schatten: derselbe Körper, auf den Boden gelegt. Der Schablonenpuffer sorgt dafür, dass sich Schatten nicht aufschaukeln. */
const SHADE_VS = (peak) => `#version 300 es
precision highp float;
${PLACE}
uniform vec4 u_box;
${DIR_GLSL}
${DEPTH_GLSL}
void main() {
  float g = sizeOf();
  vec3 p = body(g);
  vec2 at = a_at.xy + spin(vec2(p.x, p.y * a_last.x)) + max(0.0, p.z) * vec2(${LEAN});
  vec2 s = sheet(at), c = (s - vec2(0.0, a_at.z * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = g < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y, u_box, ${peak}.0 * u_dir.z) - 0.0003, 1.0);
}`;
const SHADE_FS = `#version 300 es
precision highp float;
uniform vec4 u_shade;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
void main() { o_col = u_shade; o_geo = vec4(0.0); }`;

const tiles = new Map();  // Kachel -> { counts, data, born, used }
let ask = null, asked = ""; // so werden Kacheln bestellt, und was zuletzt bestellt ist
let fresh = 0;            // zählt gelieferte Kacheln
export const setPlanter = (f) => { ask = f; asked = ""; };
export function addTile({ id, counts, data }) { tiles.set(id, { counts, data, born: performance.now(), used: performance.now() }); fresh++; }
/** Für Prüfungen: wie viele Kacheln da sind und wie viele Körper gerade gezeichnet werden. */
export const fieldStats = { tiles: 0, bodies: 0, missing: 0 };

/** Kacheln im Bild, die mittleren zuerst. */
function tilesIn([x0, y0, x1, y1], dir, k) {
  const out = [], mid = back(dir, (x0 + x1) / 2, (y0 + y1) / 2), turned = Math.abs(dir[0]) + Math.abs(dir[1]);
  TILES.forEach(({ size }, level) => {
    if (k < LATE[level]) return;
    const pad = (size / 2) * turned + 4, hw = (x1 - x0) / 2 + pad, hh = (y1 - y0) / 2 + pad, r = Math.hypot(hw, hh), [mu, mv] = turn(dir, ...mid);
    for (let j = Math.floor((mid[1] - r) / size); j <= Math.floor((mid[1] + r) / size); j++) for (let i = Math.floor((mid[0] - r) / size); i <= Math.floor((mid[0] + r) / size); i++) {
      const [u, v] = turn(dir, (i + 0.5) * size, (j + 0.5) * size);
      if (Math.abs(u - mu) < hw && v - mv > -hh && v - mv < hh + 5) out.push({ id: `${level}/${i}/${j}`, level, i, j, d: Math.hypot(u - mu, v - mv) + level * 20 });
    }
  });
  return out.sort((a, b) => a.d - b.d);
}

export class FieldPainter {
  constructor(gl, program, peak) {
    const uniforms = (prog, names) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(prog, k)]));
    this.prog = program(VS(peak), FS(peak));
    this.u = uniforms(this.prog, ["u_box", "u_dir", "u_k", "u_swell", "u_rise", "u_now", "u_stretch", "u_px", "u_night", "u_paper", "u_tones", "u_ink", "u_glow", "u_noise", "u_casts", "u_castN", "u_castMap"]);
    this.shadeProg = program(SHADE_VS(peak), SHADE_FS);
    this.su = uniforms(this.shadeProg, ["u_box", "u_dir", "u_k", "u_swell", "u_rise", "u_now", "u_stretch", "u_shade"]);
    this.kinds = this.held = null;
    this.tones = {};
  }

  /** Jedes Modell einmal hochladen, fein und schlicht. */
  load(gl) {
    this.kinds = KINDS.map((name) => {
      const { make, still, flat, faint, stretch } = MODELS[name], at = gl.createBuffer();
      const mesh = (plain) => {
        const verts = new Float32Array(make(plain).data), vao = gl.createVertexArray(), buf = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
        [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 2, 10]].forEach(([l, m, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, m, gl.FLOAT, false, STRIDE * 4, o * 4); });
        gl.bindBuffer(gl.ARRAY_BUFFER, at);
        [[4, 4, 0], [5, 4, 4], [6, 3, 8]].forEach(([l, m, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, m, gl.FLOAT, false, OUT * 4, o * 4); gl.vertexAttribDivisor(l, 1); });
        gl.bindVertexArray(null);
        return { vao, buf, count: verts.length / STRIDE };
      };
      return { name, still, flat, faint, stretch, n: 0, at, full: mesh(false), plain: mesh(true) };
    });
  }

  /** Was im Bild steht, je Modell in eine Liste. Neu nur, wenn Kacheln dazukamen, man weiter hineinzoomt oder das Bild den gesammelten Rand verlässt. */
  gather(gl, box, dir, k) {
    const h = this.held, bucket = Math.ceil(Math.log(k) / Math.log(STEP));
    const covered = h && h.fresh === fresh && h.bucket === bucket && [[0, 1], [2, 1], [0, 3], [2, 3]].every(([a, b]) => { const [u, v] = turn(h.dir, ...back(dir, box[a], box[b])); return u >= h.box[0] && u <= h.box[2] && v >= h.box[1] && v <= h.box[3]; });
    if (covered) return;
    const w = (box[2] - box[0]) * EDGE + 1, t = (box[3] - box[1]) * EDGE + 1, wide = [box[0] - w, box[1] - t, box[2] + w, box[3] + t], most = STEP ** bucket, [c, s] = dir;
    const lists = this.kinds.map(() => []), now = performance.now();
    let bodies = 0;
    for (const { id } of tilesIn(wide, dir, k)) {
      const tile = tiles.get(id);
      if (!tile) continue;
      tile.used = now;
      let o = 0;
      tile.counts.forEach((n, i) => {
        const { data } = tile, end = o + n * PER, list = lists[i];
        for (let p = o; p < end && data[p + 6] < most; p += PER) {
          const x = data[p], y = data[p + 1], u = x * c + y * s, v = y * c - x * s;
          if (u < wide[0] - 3 || u > wide[2] + 3 || v < wide[1] - 3 || v > wide[3] + 12) continue;
          for (let q = 0; q < PER; q++) list.push(data[p + q]);
          list.push(tile.born % 1e7);
        }
        o = end;
      });
    }
    this.kinds.forEach((o, i) => { o.n = lists[i].length / OUT; bodies += o.n; if (o.n) { gl.bindBuffer(gl.ARRAY_BUFFER, o.at); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lists[i]), gl.DYNAMIC_DRAW); } });
    this.held = { box: wide, dir, bucket, fresh };
    Object.assign(fieldStats, { tiles: tiles.size, bodies });
    if (tiles.size > KEEP) for (const [id] of [...tiles].sort((a, b) => a[1].used - b[1].used).slice(0, tiles.size - KEEP + 60)) tiles.delete(id);
  }

  /** Bestellt, was im Bild fehlt, und gibt zurück, ob es etwas zu zeichnen gibt. */
  /** Zählt gelieferte Kacheln, damit relief_layer.js neuen Wald bemerkt. */
  get grown() { return fresh; }

  seen(box, dir, zoom) {
    if (zoom < AHEAD) return null;
    const missing = tilesIn(box, dir, 2 ** (zoom - FAR_ZOOM)).filter(({ id }) => !tiles.has(id)), want = missing.map((t) => t.id).join();
    fieldStats.missing = missing.length;
    if (ask && missing.length && want !== asked && !asked.endsWith(want)) { ask(missing); asked = want; } // was fertig wurde, fällt vorne weg
    return zoom < BEGIN || !tiles.size ? null : { box, dir, zoom };
  }

  run(gl, u, { box, dir, zoom }, px, pick) {
    const k = 2 ** (zoom - FAR_ZOOM), t = Math.max(0, Math.min(1, Math.log(k / WIDE) / Math.log(NEAR / WIDE))), swell = SWELL ** (1 - t), s = Math.max(0, Math.min(1, (zoom - BEGIN) / (FULL - BEGIN)));
    gl.uniform4f(u.u_box, ...box);
    gl.uniform3f(u.u_dir, ...dir, lean());
    gl.uniform1f(u.u_k, k);
    gl.uniform1f(u.u_rise, s * s * (3 - 2 * s));
    gl.uniform1f(u.u_now, performance.now() % 1e7);
    for (const o of this.kinds) {
      if (!o.n || !pick(o)) continue;
      const mesh = u !== this.su && px >= FINE ? o.full : o.plain;
      gl.uniform1f(u.u_swell, o.still ? 1 : swell);
      gl.uniform1f(u.u_stretch, o.stretch ? 1 : 0);
      gl.bindVertexArray(mesh.vao);
      if (o.flat) { gl.enable(gl.BLEND); gl.depthMask(false); }
      gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.count, o.n);
      if (o.flat) { gl.disable(gl.BLEND); gl.depthMask(true); }
    }
    gl.bindVertexArray(null);
  }

  /** Farben aller Gegenden als kleine Textur. */
  tonesOf(gl, style, rgbOf) {
    if (this.tones[style]) return this.tones[style];
    const rows = rowCount(), pixels = new Uint8Array(rows * TONES.length * 4), tex = gl.createTexture();
    for (let r = 0, o = 0; r < rows; r++) { const rgb = toneOf(paletteRow(style, r), rgbOf); for (const name of TONES) { for (const v of rgb(name)) pixels[o++] = Math.round(v * 255); pixels[o++] = 255; } }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TONES.length, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return (this.tones[style] = tex);
  }

  /** Nach dem Gelände, vor den Städten. solids: Zeichner der Städte, ihr Schatten fällt auch auf Bäume. Gibt zurück, ob noch etwas wächst. */
  draw(gl, view, { px, style, rgb, rgbOf, noise, solids, all }) {
    if (!this.kinds) this.load(gl);
    this.gather(gl, view.box, view.dir, 2 ** (view.zoom - FAR_ZOOM));
    gl.enable(gl.DEPTH_TEST);
    const paint = (flat) => {
      gl.useProgram(this.prog);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, noise);
      gl.uniform1i(this.u.u_noise, 1);
      solids.bindCasts(gl, this.u, all);
      gl.uniform1f(this.u.u_px, px);
      gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
      gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, this.tonesOf(gl, style, rgbOf));
      gl.uniform1i(this.u.u_tones, 5);
      gl.uniform3fv(this.u.u_ink, rgb("INK"));
      gl.uniform3fv(this.u.u_glow, rgb("LAVA_H"));
      this.run(gl, this.u, view, px, (o) => Boolean(o.flat) === flat);
    };
    gl.disable(gl.BLEND);
    paint(true); // Äcker liegen unter den Schatten
    gl.enable(gl.BLEND);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.EQUAL, 0, 8); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT); gl.stencilMask(8); // eigene Stelle, die unteren gehören dem Wasser (water_layer.js)
    gl.depthMask(false);
    gl.useProgram(this.shadeProg);
    const a = style === "nacht" ? 0.45 : 0.36;
    gl.uniform4f(this.su.u_shade, ...rgb("INK").map((v) => v * a), a);
    this.run(gl, this.su, view, px, (o) => !o.flat && !o.faint);
    gl.stencilMask(0xff);
    gl.disable(gl.STENCIL_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    paint(false);
    gl.enable(gl.BLEND);
    let newest = 0;
    for (const t of tiles.values()) newest = Math.max(newest, t.born);
    return performance.now() - newest < GROW_MS + 60;
  }

  drop(gl) {
    for (const o of this.kinds ?? []) { gl.deleteBuffer(o.at); for (const m of [o.full, o.plain]) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.buf); } }
    for (const t of Object.values(this.tones)) gl.deleteTexture(t);
    this.kinds = this.held = null; this.tones = {};
  }
  remove(gl) { this.drop(gl); gl.deleteProgram(this.prog); gl.deleteProgram(this.shadeProg); }
}
