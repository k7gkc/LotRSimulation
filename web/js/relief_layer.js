/**
 * Gelände der Gebirge (relief_layer.js): schräg von vorn gesehen wie auf Tolkiens Karten. Die Grundfläche bleibt eine
 * Karte, jeder Punkt des Geländes rückt um seine Höhe nach oben, vordere Kämme verdecken hintere (plan oblique relief).
 * Das Höhenmodell mit Kämmen, Seitengraten und Tälern rechnet tools/web_export/export_gebirge.py.
 *
 * Woraus ein Gebirge besteht (Fels, Matten, Wald, Schnee, Schutt), sagt `land` in gebirge/<gebirge>.js. Die Farben
 * kommen aus der Farbtafel der Gegend, gelten also in allen drei Stilen.
 */

import { PHONE } from "./device.js";
import { appState } from "./bus.js";
import { DATA_H, DATA_W, lngLatToData } from "./proj.js";
import { DIR_GLSL, turn, viewOf, lean } from "./view_dir.js";
import { TONE } from "./hires_art.js";
import { NOISE_TEX, noiseTexture } from "./paper_grain.js";
import { BLOCK, GH, GW, LAYERS, LOW, PAD, SIDE, TILE } from "./relief_grid.js";
import { DOOM_GROW, growAt } from "./far_marks.js";
import { DOOM_AXIS, DOOM_GLSL, DOOM_SHEET, doomPaint } from "./hires_doom.js";
import { loadRegions, paletteRow, rowNear } from "./regions.js";
import { FieldPainter } from "./field_layer.js";
import { ArmyPainter } from "./army_layer.js";
import { CompanyPainter } from "./company_layer.js";
import { CAST_GLSL, DEPTH_GLSL, SolidPainter, toneOf } from "./solid_layer.js";
import { OPEN, PIT, WaterPainter } from "./water_layer.js";
import { BARAD_DUR_LAYER_ID } from "./map_styles.js";
import { SwellPainter } from "./swell_layer.js";

const LAYER_ID = "relief", BEFORE_ID = "bank-damp", FRONT_ID = "relief-front", FRONT_BEFORE = "sym-sea-vignette", WET_ID = "relief-water", FOLK_ID = "relief-folk", WET_BEFORE = "coast-wave-5";
const STYLES = ["papier", "farbe", "nacht"];
const STILL_MS = 1500;
const ACROSS = 20; // Kacheln des Höhenmodells nebeneinander auf ihrem Blatt
const PEAK = 32 * DOOM_GROW; // höher ragt kein Gipfel, in Daten-Pixeln. In der Ferne steht der Schicksalsberg größer da
const MIST = { farbe: [0.80, 0.80, 0.74], papier: [0.88, 0.78, 0.60], nacht: [0.30, 0.35, 0.43] }; // Dunst zwischen den Bergen

const HEIGHT = `${DOOM_GLSL}
uniform highp sampler2DArray u_height;
uniform float u_lod;
uniform float u_px;
flat ${"IO"} vec3 v_tile; // linke obere Ecke der Kachel, Lage
// Alle Kacheln liegen auf einem Blatt, ACROSS nebeneinander. Am Rand der Kachel ist Schluss, sonst käme Fremdes herein
float bump(vec2 p) {
  vec2 size = vec2(textureSize(u_height, 0).xy);
  float row = floor((v_tile.z + 0.5) / ${ACROSS}.0), half_ = 0.5 * exp2(ceil(u_lod)) * ${ACROSS * SIDE}.0 / size.x;
  vec2 q = clamp(p - v_tile.xy + ${PAD}.0, half_, ${SIDE}.0 - half_) + vec2(v_tile.z - row * ${ACROSS}.0, row) * ${SIDE}.0;
  return textureLod(u_height, vec3(q * size.x / ${ACROSS * SIDE}.0 / size, 0.0), u_lod).r;
}
// Weich zwischen den Stützstellen (kubisch aus vier Griffen), sonst sähe man nah dran Dreiecke
float model(vec2 p) {
  if (u_px < 3.0) return bump(p);                                     // von Weitem bleiben die Kämme so scharf wie im Modell
  vec2 q = p - 0.5, i = floor(q), f = q - i;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, a = i - 0.5 + w1 / g0, b = i + 1.5 + w3 / g1;
  return g0.y * (g0.x * bump(a) + g1.x * bump(vec2(b.x, a.y))) + g1.y * (g0.x * bump(vec2(a.x, b.y)) + g1.x * bump(b));
}
float height(vec2 p) { return u_doom.z > 1.001 ? max(model(p), doomAt(p)) : model(p); }`;
/**
 * Feine Rinnen und Rippen, die erst beim Heranzoomen aufgehen. Sie laufen immer den Hang hinab: Streifen längs der
 * Falllinie, in Zellen gemischt, jede Stufe halb so groß wie die vorige. xy Neigung, z Höhe.
 */
const CRAG = `
vec2 cellHash(vec2 c) {
  uvec2 q = uvec2(ivec2(c)) * uvec2(1597334677u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return vec2(n & 0xffffu, n >> 16) / 65535.0;
}
vec3 gully(vec2 p, vec2 along) {
  vec2 ip = floor(p), fp = p - ip; vec3 sum = vec3(0.0); float w = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 o = vec2(i, j), d = fp - o - cellHash(ip + o) * 0.9;
    float k = exp(-dot(d, d) * 2.6), a = dot(d, along) * 6.2832;
    sum += vec3(-sin(a) * 6.2832 * along, cos(a)) * k; w += k;
  }
  return sum / w;
}
vec3 crag(vec2 p, vec2 g, float h, int steps) {
  float steep = length(g), rise = smoothstep(0.45, 1.3, steep) * smoothstep(2.0, 7.0, h);
  vec3 sum = vec3(0.0);
  if (rise < 0.01) return sum;
  vec2 along = vec2(-g.y, g.x) / steep;
  float size = 0.40, amp = 0.46, from = 3.5;
  for (int k = 0; k < steps; k++) {
    float a = amp * rise * smoothstep(from, from * 2.0, u_px);
    if (a < 0.002) break;
    vec3 v = gully(p * size + float(k) * 17.0, along);
    sum += vec3(v.xy * size, v.z) * a;
    along = normalize(along + v.xy * vec2(1.0) * 0.05);
    size *= 2.3; amp *= 0.46; from *= 1.8;
  }
  return sum;
}`;
const VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a_block; // linke obere Ecke, Lage, frei
uniform vec4 u_box;
${DIR_GLSL}
uniform float u_n;
out vec2 v_pos;
invariant gl_Position; // beide Durchgänge müssen auf dieselbe Tiefe kommen
${HEIGHT.replace("IO", "out")}
${CRAG}
${DEPTH_GLSL}
void main() {
  vec2 q = vec2(gl_VertexID % (int(u_n) + 1), gl_VertexID / (int(u_n) + 1)) / u_n;
  v_tile = vec3(floor(a_block.xy / ${TILE}.0) * ${TILE}.0, a_block.z);
  v_pos = a_block.xy + q * ${BLOCK}.0;
  float h = height(v_pos);
  if (u_px > 5.0 && h > 2.0) { // nah dran brechen die Rinnen auch den Umriss auf
    const float e = 0.7;
    vec2 g = vec2(height(v_pos + vec2(e, 0.0)) - height(v_pos - vec2(e, 0.0)), height(v_pos + vec2(0.0, e)) - height(v_pos - vec2(0.0, e))) / (2.0 * e);
    h += crag(v_pos, g, h, 2).z;
  }
  vec2 c = (sheet(v_pos) - vec2(0.0, h * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(sheet(v_pos).y, u_box, ${PEAK}.0 * u_dir.z), 1.0);
}`;
/**
 * Vorab nur die Tiefe von allem, was sicher deckt. Der eigentliche Durchgang malt von hinten nach vorn und rechnet dann nicht mehr
 * aus, was ein vorderer Hang ohnehin verdeckt. Was durchscheint (auslaufender Fuß, Hügel, Hochwiesen), bleibt hier weg.
 */
const DEEP_FS = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_pos;
out vec4 o_col;
${DIR_GLSL}
${HEIGHT.replace("IO", "in")}
uniform sampler2DArray u_land;
uniform float u_low; // wie im eigentlichen Durchgang: Über dem Wasser deckt alles, was herausragt
void main() {
  float h = height(v_pos), e = max(0.7, 0.8 / u_px);
  o_col = vec4(0.0);
  if (u_low > 0.0) { if (h < u_low) discard; return; }
  if (h < 2.0 || texture(u_land, vec3(v_pos / vec2(${DATA_W}.0, ${DATA_H}.0), 5)).r > 0.115) discard;
  if (h < 12.1 && length(sheet(vec2(height(v_pos + vec2(e, 0.0)) - height(v_pos - vec2(e, 0.0)), height(v_pos + vec2(0.0, e)) - height(v_pos - vec2(0.0, e))) / (2.0 * e))) < 0.31) discard;
}`;
const FS = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_pos;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo; // Lage am Boden (16 Bit), Höhe
uniform vec4 u_box;
${DIR_GLSL}
${NOISE_TEX}
${HEIGHT.replace("IO", "in")}
${CRAG}
${CAST_GLSL}
uniform sampler2DArray u_land;
uniform float u_night;
uniform float u_paper;
uniform vec3 u_snow;
uniform vec3 u_snowShade;
uniform vec3 u_ink;
uniform float u_low; // über 0: Gelände in einer Wasserfläche, flacher als das fällt weg
uniform sampler2D u_paint; // auf den Schicksalsberg gemalt: Glut, Straße, Ruß
uniform vec3 u_sheet;
const vec2 DATA = vec2(${DATA_W}.0, ${DATA_H}.0);
vec4 land(int layer) { return texture(u_land, vec3(v_pos / DATA, layer)); }
// Gebrochener Fels: unregelmäßige Platten, jede etwas anders geneigt. xy Neigung, z Fuge
vec3 plates(vec2 p, float soft) {
  vec2 ip = floor(p), fp = p - ip, best = vec2(9.0), t0 = vec2(0.0), t1 = vec2(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 o = vec2(i, j), c = cellHash(ip + o), d = o + c * 0.9 - fp;
    float q = dot(d, d);
    if (q < best.x) { best = vec2(q, best.x); t1 = t0; t0 = c.yx; } else if (q < best.y) { best.y = q; t1 = c.yx; }
  }
  float gap = sqrt(best.y) - sqrt(best.x), k = smoothstep(0.0, soft, gap);
  return vec3(mix((t0 + t1) * 0.5, t0, k) - 0.5, 1.0 - smoothstep(0.0, soft * 0.8, gap));
}
float y0(float y) { return y < 0.12 ? 0.0 : 1.0 - y; } // Stamm, dann Krone
void main() {
  float e = max(0.7, 0.8 / u_px);
  float h = height(v_pos);
  if (h < max(0.05, u_low)) discard;
  float l = height(v_pos - vec2(e, 0.0)), r = height(v_pos + vec2(e, 0.0)), u = height(v_pos - vec2(0.0, e)), d = height(v_pos + vec2(0.0, e));
  vec2 raw = vec2(r - l, d - u) / (2.0 * e);
  vec3 fine = u_px > 3.5 ? crag(v_pos, raw, h, 4) : vec3(0.0);
  vec2 g = sheet(raw);                                                // Neigung, wie man sie sieht: rechts, unten
  float ridge = (4.0 * h - l - r - u - d) / e;                        // über 0 Kamm, unter 0 Rinne
  vec4 rockL = land(0), rockD = land(1), grass = land(2), wood = land(3), scree = land(4), more = land(5), vein = land(6);
  float snowLine = rockL.a, rough = rockD.a * 2.0, meadow = grass.a, dense = wood.a, ember = more.g, facet = more.b;
  // Mal zerfurcht, mal glatte Wand, je nach Gebirge und Stelle. Geschichteter Fels hat Bänder statt Rinnen
  fine *= (0.35 + 1.15 * smoothstep(0.25, 0.70, noise(v_pos / 6.5 + 14.0))) * clamp(0.35 + 0.65 * rough, 0.45, 1.25) * mix(1.1, 0.55, smoothstep(0.3, 0.8, scree.a));
  // Ruhige Wandstücke, und Rinnen, die auf halber Höhe enden, statt vom Grat bis zum Fuß durchzulaufen
  fine *= mix(1.0, 0.22, smoothstep(0.54, 0.68, noise(v_pos / 8.0 + 200.0))) * (0.35 + 0.8 * smoothstep(0.32, 0.55, noise(vec2(h * 0.42, dot(v_pos, vec2(0.16, 0.11)) + 70.0))));
  // Grüne Hügel der Ebene sind rund und weich: keine Rinnen, keine Wände, nur Licht, Schatten und Gras
  float knoll = smoothstep(0.35, 0.65, more.r);
  float fore = smoothstep(0.12, 0.30, more.r) * (1.0 - knoll);          // Vorgebirge: unten Wiese wie ringsum, erst weiter oben Fels
  meadow = max(meadow, 0.36 * fore);
  fine *= 1.0 - knoll;
  float dip = clamp(-fine.z / 0.55, -1.0, 1.0);                       // über 0 in einer Rinne, unter 0 auf einer Rippe
  float steep = length(g), hang = smoothstep(0.35, 1.0, steep) * (1.0 - 0.75 * knoll), joint = 0.0, top = pow(h / 17.0, 1.1);
  vec2 flat_ = sheet(v_pos), s = v_pos + vec2(0.22, -0.30) * h; // s: Lage am Berg. Hängt nie an der Blickrichtung, sonst gleitet die Zeichnung beim Drehen über den Fels
  // Falllinie auf der Karte, in 24 Richtungen gerastet: Striche einer Flanke laufen gleich
  float turn = steep < 0.02 ? 0.0 : floor(atan(-raw.x, -raw.y) / 0.2618 + 0.5) * 0.2618;
  vec2 down = vec2(sin(turn), cos(turn)), across = vec2(down.y, -down.x);
  float u1 = dot(v_pos, across), v1 = dot(v_pos, down) - h;
  // Ganz nah: Platten und Fugen im Fels
  vec2 gg = raw + fine.xy * (1.0 + 0.55 * steep);                // steile Wände brauchen mehr, um Licht und Schatten zu trennen
  float stony = smoothstep(4.0, 10.0, u_px) * hang * rough;
  if (stony > 0.01) {
    vec2 q = vec2(u1, v1 * 0.45) + (vec2(noise(s * 0.7), noise(s * 0.7 + 50.0)) - 0.5) * 0.7;
    vec3 big = plates(q * 0.7 + 31.0, 0.12), small = plates(q * 2.1 + 77.0, 0.16);
    float close = smoothstep(9.0, 18.0, u_px);
    gg += (big.xy * 1.5 + small.xy * 0.9 * close) * stony * (0.5 + facet);
    joint = (big.z * 0.6 + small.z * 0.4 * close) * stony;
  }
  vec3 n = normalize(vec3(-gg, 0.9));
  float light = dot(n, normalize(vec3(-0.80, 0.20, 0.56)));           // Die Sonne steht fest im Westen: jede Flanke ist klar hell oder dunkel
  float patches = noise(s / 7.0) * 0.6 + noise(s / 2.3 + 9.0) * 0.4;
  float wob = (noise(vec2(u1 * 1.4, v1 * 0.25)) - 0.5) * 0.16 * hang;
  float sunny = smoothstep(0.50, 0.60, light + wob) * hang, shade = smoothstep(0.34, 0.20, light + wob), dark = smoothstep(-0.02, -0.16, light + wob);
  vec3 rock = mix(rockD.rgb, rockL.rgb, 0.80 + (patches - 0.5) * 0.30);
  rock = mix(rock, vein.rgb * (0.85 + 0.3 * patches), smoothstep(0.12, -0.12, noise(s / 19.0 + 60.0) * 0.6 + noise(s / 5.0 + 13.0) * 0.4 - 0.12 - vein.a * 0.66) * step(0.004, vein.a) * 0.85);
  // Jeder Berg hat seinen eigenen Ton, mal wärmer und heller, mal kühler
  float own = noise(v_pos / 31.0 + 7.0) * 0.65 + noise(v_pos / 12.0 + 90.0) * 0.35 - 0.5;
  rock *= mix(vec3(0.90, 0.95, 1.03), vec3(1.10, 1.04, 0.95), clamp(0.5 + own * 2.2, 0.0, 1.0)) * (1.0 + own * 0.16);
  // Schichten im Fels: helle und dunkle Bänder, zu den Seiten leicht geneigt
  float strata = scree.a, lay = h * (0.86) + dot(v_pos, vec2(0.10, 0.03)) + (noise(v_pos / 9.0 + 33.0) - 0.5) * 4.0 + (noise(v_pos / 2.6 + 61.0) - 0.5) * 0.7;
  float band = noise(vec2(floor(lay) * 5.3, 11.0)) - 0.5, bed = smoothstep(0.80, 0.97, fract(lay)) * smoothstep(1.0, 0.985, fract(lay));
  float leaf = smoothstep(0.62, 0.9, fract(lay * 3.7 + noise(s / 3.0))) * smoothstep(7.0, 14.0, u_px);
  float show = smoothstep(0.12, 0.6, strata) * smoothstep(0.7, 1.6, steep) * smoothstep(0.36, 0.56, noise(v_pos / 5.0 + 120.0) + 0.06) * smoothstep(1.6, 4.0, u_px);
  rock *= 1.0 + show * (band * 0.42 - bed * 0.34 - leaf * 0.13);
  // Absätze quer zum Hang: oben hell und begehbar, darunter ein Überhang im Schatten
  float stair = h * 0.40 + (noise(v_pos / 5.0 + 160.0) - 0.5) * 2.6 + (noise(v_pos / 1.1 + 170.0) - 0.5) * 0.55, tread = fract(stair);
  float held = smoothstep(0.46, 0.60, noise(v_pos / 4.2 + floor(stair) * 13.7)) * smoothstep(0.7, 1.3, steep) * smoothstep(7.0, 13.0, u_px) * (1.0 - 0.7 * show);
  float shelf = smoothstep(0.0, 0.05, tread) * smoothstep(0.26, 0.12, tread) * held, lip = smoothstep(0.72, 0.97, tread) * held;
  rock *= 1.0 + shelf * 0.24 - lip * 0.36;
  // Körnung und Flechten, erst aus der Nähe
  float close2 = smoothstep(7.0, 15.0, u_px);
  rock *= 1.0 + (noise(s * 5.0) - 0.5) * 0.22 * more.a * 2.0 * close2;
  rock = mix(rock, mix(grass.rgb, scree.rgb, 0.4) * 0.95, smoothstep(0.62, 0.74, noise(s * 1.3 + 41.0) * 0.6 + noise(s * 4.1) * 0.4 + dip * 0.06) * close2 * 0.42 * smoothstep(1.0, 0.5, top) * step(0.01, meadow));
  // Schuttfächer: unter den Rinnen breiten sich helle Kegel aus, nach unten feiner
  float fan = top > 0.36 || top < 0.05 ? 0.0 : smoothstep(0.36, 0.20, top) * smoothstep(0.05, 0.12, top) * smoothstep(0.50, 0.62, noise(vec2(dot(v_pos, vec2(0.21, 0.17)), 44.0)) + (0.28 - top) * 0.5) * smoothstep(2.5, 5.0, u_px) * smoothstep(0.35, 0.8, steep);
  rock = mix(rock, mix(rockL.rgb, scree.rgb, 0.45) * (0.98 + (noise(s * vec2(3.4, 1.7)) - 0.5) * 0.26), fan * 0.62);
  fine *= 1.0 - 0.6 * fan;
  // Matten steigen in Zungen den Hang hinauf, dazwischen fällt der Fels als Sporn herab
  float tongue = (noise(vec2(u1 * 0.55, v1 * 0.10 + 5.0)) - 0.5) * 0.30 + (noise(vec2(u1 * 1.7, v1 * 0.3 + 25.0)) - 0.5) * 0.14;
  tongue = mix((patches - 0.5) * 0.16, tongue, smoothstep(0.35, 0.9, steep)); // im flachen Talgrund gibt es keine Falllinie
  vec3 col = mix(mix(grass.rgb, scree.rgb, 0.35 + 0.65 * hang), rock, smoothstep(0.03, 0.16, top + tongue * 0.6 + hang * 0.06) * smoothstep(0.1, 0.5, steep + top));
  float cliff = smoothstep(1.55, 2.3, steep + (patches - 0.5) * 0.5); // an einer Klippe hält sich keine Wiese
  float green = smoothstep(0.03, -0.03, top + max(ridge, 0.0) * 0.05 - meadow * 1.15 + tongue - dip * 0.07) * (1.0 - 0.92 * cliff);
  col = mix(col, grass.rgb * (0.90 + 0.2 * patches) * (1.0 + (noise(s * vec2(7.0, 2.6)) - 0.5) * 0.30 * close2), green * smoothstep(0.0, 0.06, meadow) * 0.92);
  float trees = smoothstep(0.05, -0.03, top - meadow * 0.8 + tongue) * smoothstep(0.46, 0.58, noise(s / 11.0 + 3.0) * 0.6 + noise(s * vec2(1.6, 0.9)) * 0.4 + dense * 0.5 - 0.25) * smoothstep(0.0, 0.08, dense) * smoothstep(0.25, 0.8, steep);
  col = mix(col, wood.rgb * (0.78 + 0.44 * noise(s * vec2(2.2, 1.1))), trees * 0.7);
  // Schnee: Kappe mit Zungen in den Rinnen, die Rippen bleiben frei
  float snow = smoothstep(-0.03, 0.03, pow(h / 21.0, 1.25) - smoothstep(0.9, 2.2, steep) * 0.11 - snowLine * 0.92 + tongue * 1.3 + clamp(-ridge, -0.4, 0.8) * 0.10 + dip * 0.11 + shelf * 0.16 - lip * 0.14) * step(snowLine, 0.985);
  col = mix(col, u_snow, snow);
  // Firn und Gletscher in den flacheren Mulden: bläulich, nah dran quer von Spalten durchzogen
  if (snow > 0.01 && steep < 1.75 && u_px > 2.0) {
    float ice = snow * smoothstep(1.75, 1.0, steep) * smoothstep(0.44, 0.58, noise(v_pos / 10.0 + 240.0)) * smoothstep(2.0, 5.0, u_px);
    float rift = v1 * 0.85 + (noise(s * 0.6 + 15.0) - 0.5) * 2.6, open_ = smoothstep(0.42, 0.62, noise(vec2(u1 * 0.45, floor(rift) * 9.1)));
    col = mix(col, mix(u_snow, u_snowShade, 0.42) * mix(vec3(0.95, 1.02, 1.04), vec3(1.02, 0.98, 0.92), u_paper), ice * 0.7);
    col = mix(col, u_snowShade * mix(vec3(0.72, 0.86, 0.95), vec3(0.88, 0.80, 0.70), u_paper), ice * open_ * smoothstep(0.13, 0.05, abs(fract(rift) - 0.5)) * smoothstep(8.0, 14.0, u_px) * 0.5);
  }
  vec2 pq = (v_pos - u_sheet.xy) / u_sheet.z;
  vec3 paint = pq.x > 0.0 && pq.x < 1.0 && pq.y > 0.0 && pq.y < 1.0 ? texture(u_paint, pq).rgb : vec3(0.0);
  col = mix(col, scree.rgb * 0.55, paint.b * 0.62);
  col = mix(col, mix(rockL.rgb, vec3(0.72, 0.62, 0.52), 0.35) * 1.12, smoothstep(0.25, 0.7, paint.g) * 0.8);
  shade *= 1.0 - knoll; dark *= 1.0 - knoll; sunny *= 1.0 - knoll;
  // Drei Töne wie mit dem Pinsel gelegt
  vec3 cool = mix(vec3(0.60, 0.63, 0.74), vec3(0.64, 0.57, 0.50), u_paper);
  col = mix(col, mix(col * cool, u_snowShade, snow), shade * 0.88);
  col = mix(col, col * cool, dark * 0.45 * (1.0 - 0.5 * snow));
  col = mix(col, col * 0.84 + vec3(1.0, 0.95, 0.84) * 0.17 * mix(1.0, 0.35, u_night), sunny * (1.0 - snow));
  col *= 1.0 - 0.20 * smoothstep(0.2, 1.4, -ridge) * (1.0 - 0.6 * snow);
  col *= 1.0 - 0.13 * joint * (1.0 - snow);
  col *= 1.0 - smoothstep(0.15, 0.9, dip) * mix(0.30, 0.10, snow) * hang;
  col = mix(col, u_ink, smoothstep(0.62, 0.98, dip) * hang * smoothstep(7.0, 12.0, u_px) * smoothstep(0.35, 0.65, noise(s * 0.9 + 21.0) + 0.1) * 0.42 * (1.0 - snow) * (1.0 - green)); // Tusche in den tiefsten Rinnen
  // Blöcke im Schutt am Fuß der Wände, dann einzelne Nadelbäume auf den Matten
  if (u_px > 4.5) {
    float near = smoothstep(4.5, 8.0, u_px), forest = clamp(trees * 1.3 + green * smoothstep(0.02, 0.3, dense) * 0.42, 0.0, 1.0) * (1.0 - snow);
    float rubble = smoothstep(9.0, 14.0, u_px) * (1.0 - snow) * smoothstep(0.02, 0.10, top + tongue * 0.6 + 0.05) * smoothstep(0.34, 0.16, top + tongue * 0.6) * smoothstep(1.7, 0.6, steep) * (1.0 - forest);
    if (rubble > 0.02) {
      vec2 q = v_pos / 0.62, iq = floor(q), c = cellHash(iq + 400.0), d = sheet((q - iq - 0.25 - 0.5 * c) * 0.62);
      d.y *= 1.0 + max(g.y, 0.0) * 0.5;
      float size = 0.07 + 0.15 * c.x * c.y, in_ = smoothstep(size, size * 0.7, length(d * vec2(1.0, 1.25))) * step(cellHash(iq + 90.0).x, rubble * 0.75);
      col = mix(col, rock * (dot(d, sheet(vec2(1.0, 0.6))) > size * 0.15 ? vec3(0.62, 0.63, 0.68) : vec3(1.12, 1.08, 1.0)), in_ * 0.9);
    }
    if (forest > 0.02) {
      vec2 q = v_pos / 1.15, iq = floor(q);
      float seen = 0.0, back_ = 1e5; vec3 tint = vec3(0.0);
      for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
        vec2 cell = iq + vec2(i, j), c = cellHash(cell), off = (cell + 0.1 + 0.8 * c - q) * 1.15; // Fuß des Baums, von hier aus
        if (cellHash(cell + 700.0).x > forest) continue;
        vec2 at = sheet(off);
        at.y -= dot(raw, off);
        float tall = 1.0 + 0.85 * c.y, y = at.y / tall, half_ = (0.05 + 0.24 * y0(y)) * tall * 0.62; // y: 0 am Fuß, 1 an der Spitze
        if (y < 0.0 || y > 1.0 || -at.y > back_) continue;
        half_ *= 0.82 + 0.18 * step(0.5, fract(y * 4.0 + c.x));
        if (abs(at.x) < half_) { seen = 1.0; back_ = -at.y; tint = wood.rgb * (at.x < 0.0 ? 0.66 : 1.12) * (0.80 + 0.35 * c.x) * (0.78 + 0.3 * y); }
      }
      col = mix(col, tint * mix(1.0, 0.9, u_night), seen * near * 0.94);
    }
  }
  col = mix(col, vec3(0.86, 0.25, 0.08), ember * smoothstep(0.5, 1.4, -ridge) * hang);
  // Tusche: Federstriche die Schattenflanke hinab, einzelne im Licht, und ein Zug auf jedem Grat
  float w = clamp(1.7 / u_px, 0.10, 0.55), pitch = max(0.62, 3.6 / u_px);
  float row = u1 / pitch + (noise(s * 0.35) - 0.5) * 1.2, id = floor(row);
  float cut = noise(vec2(id * 7.3, v1 * 0.22)), pen = smoothstep(w / pitch, w / pitch * 0.35, abs(fract(row) - 0.5) * 1.1);
  float strokes = pen * (shade * smoothstep(0.40, 0.55, cut + dark * 0.15) + (1.0 - shade) * (1.0 - sunny) * smoothstep(0.66, 0.74, cut) * 0.7) * hang * smoothstep(1.4, 2.6, u_px) * mix(1.0, 0.35, smoothstep(5.0, 11.0, u_px)) * (1.0 - green * 0.6); // nah dran zeichnen die Rinnen
  float line = smoothstep(0.7, 1.5, ridge) * hang * smoothstep(1.0, 2.4, u_px) * smoothstep(0.30, 0.55, noise(s * 0.5 + 80.0) + 0.12);
  col = mix(col, u_ink, clamp(line * mix(0.34, 0.5, u_paper) + strokes * mix(0.34, 0.5, u_paper), 0.0, 0.8) * (1.0 - 0.5 * snow) * mix(1.0, 0.8, u_night));
  // Glut leuchtet selbst: weder Schatten noch Tusche liegen auf ihr
  float heat = paint.r + (noise(v_pos * 1.7) - 0.5) * 0.16 * paint.r;
  col += vec3(0.62, 0.15, 0.04) * smoothstep(0.04, 0.45, heat) * 0.42;
  col = mix(col, mix(vec3(0.72, 0.13, 0.05), vec3(0.98, 0.45, 0.12), smoothstep(0.66, 0.96, heat)), smoothstep(0.42, 0.62, heat));
  float a = smoothstep(0.10, 1.3, h + (patches - 0.5) * 0.9);          // der Fuß läuft in den Boden der Karte aus
  o_col = vec4(clamp(col, 0.0, 1.0) * a, a);
  float turfy = max(max(knoll * (1.0 - cliff), fore * green * smoothstep(9.0, 3.5, h)), green * smoothstep(0.30, 0.10, steep) * smoothstep(12.0, 8.0, h)); // auch ebene Hochwiesen     // seine Wiesen sind der Boden der Gegend
  if (turfy > 0.0) { // Hügel: Licht und Schatten auf dem Boden der Karte wie die Bodenwellen (swell_layer.js), dazu Federstriche den Schattenhang hinab
    float rough_ = (noise(s * 0.9 + 21.0) - 0.5) * 0.5 + (noise(s * 2.6 + 5.0) - 0.5) * 0.3 * smoothstep(5.0, 10.0, u_px);
    float lit = dot(normalize(vec3(-raw * (1.8 + rough_), 1.0)), normalize(vec3(-0.80, 0.20, 0.56))) - 0.555, body = smoothstep(0.3, 1.7, h); // eben 0
    float brush = (noise(vec2(u1 * 1.1, v1 * 0.3) + 11.0) - 0.5) * 0.17 + (noise(s * 0.33 + 71.0) - 0.5) * 0.10;
    float gloom = 0.72 * smoothstep(0.13, 0.25, -lit + brush) + 0.28 * smoothstep(0.02, 0.62, -lit), gleam = 0.60 * smoothstep(0.09, 0.19, lit + brush) + 0.40 * smoothstep(0.02, 0.42, lit);
    float far_ = 1.0 - smoothstep(0.9, 2.6, u_px); // Übersicht: Hügel gehen weich im Land auf, statt als Körner darauf zu liegen
    gloom = mix(gloom, smoothstep(0.05, 0.70, -lit) * 0.62, far_); gleam = mix(gleam, smoothstep(0.05, 0.50, lit) * 0.62, far_);
    float gap = max(0.75, 4.2 / u_px), lane = u1 / gap + (noise(s * 0.4) - 0.5) * 0.9, thin = clamp(1.3 / u_px, 0.07, 0.4) / gap;
    float blade = smoothstep(thin, thin * 0.3, abs(fract(lane) - 0.5)) * smoothstep(0.40, 0.56, noise(vec2(floor(lane) * 7.3, v1 * 0.35)) + gloom * 0.22 - 0.06);
    float pen = blade * smoothstep(0.12, 0.45, steep) * smoothstep(0.02, 0.25, gloom) * smoothstep(1.5, 3.0, u_px) * 0.34;
    float crest = max(smoothstep(0.50, 0.85, g.y) * 0.62, smoothstep(0.35, 1.0, ridge) * smoothstep(0.35, 0.7, steep) * 0.22) * smoothstep(0.8, 2.0, h);
    pen = max(pen, crest * (1.0 - far_));
    float dark_ = max(gloom * mix(mix(0.66, 0.62, u_paper), 0.76, u_night) * body, pen * body), light_ = gleam * mix(mix(0.44, 0.48, u_paper), 0.16, u_night) * body * (1.0 - dark_);
    vec3 dusk = mix(mix(vec3(0.17, 0.20, 0.13), vec3(0.34, 0.21, 0.10), u_paper), vec3(0.02, 0.03, 0.07), u_night), sun_ = mix(vec3(1.0, 0.95, 0.66), vec3(0.62, 0.72, 0.86), u_night);
    // Kuppen sind trocken und steinig, in den Kehlen steht das Gras satt und dunkel
    float high = smoothstep(2.2, 6.5, h + (patches - 0.5) * 2.4), low = smoothstep(0.1, 0.8, -ridge) + smoothstep(2.4, 0.8, h) * 0.4;
    vec4 turf = vec4(mix(scree.rgb, grass.rgb, 0.55), 1.0) * high * 0.55 + vec4(grass.rgb * 0.74, 1.0) * (0.22 + 0.34 * clamp(low, 0.0, 1.0)) * (1.0 - high * 0.55);
    turf *= body * (1.0 - 0.6 * far_);
    vec4 shape = vec4(mix(dusk, u_ink, clamp(pen * 2.0, 0.0, 1.0)) * dark_ + sun_ * light_, dark_ + light_);
    o_col = mix(o_col, shape + turf * (1.0 - shape.a), turfy);
  }
  o_col.rgb = mix(o_col.rgb, u_ink * o_col.a, castAt(vec3(v_pos, h)) * 0.42); // Schatten eines Körpers, siehe solid_layer.js
  float at = clamp((flat_.y - u_box.y) / (u_box.w - u_box.y + ${PEAK}.0 * u_dir.z), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(h / 32.0, 0.0, 1.0), 1.0);
  if (u_low > 0.0) { o_col = vec4(o_col.rgb / max(o_col.a, 0.01), 1.0); o_geo.a = 0.8; } // deckt das Wasser wie ein Körper
}`;
/**
 * Bringt das Zwischenbild auf die Karte. Wo ein Berg vor einem anderen steht, springt die Lage am Boden: Dort liegt der
 * Umriss, und der hintere Berg verliert sich nach unten im Dunst.
 */
const SHEET_VS = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;
export const GROUND_AT = `
uniform sampler2D u_geo;
uniform vec4 u_span; // oberer Rand, Spanne in Daten-Pixeln
vec2 groundAt(ivec2 p) { // Lage am Boden, Höhe. Ohne Berg 0, 0
  vec4 t = texelFetch(u_geo, clamp(p, ivec2(0), textureSize(u_geo, 0) - 1), 0);
  return t.a < 0.5 ? vec2(-1e5, 0.0) : vec2(u_span.x + (floor(t.r * 255.0 + 0.5) * 256.0 + floor(t.g * 255.0 + 0.5)) / 65535.0 * u_span.y, t.b * 32.0);
}`;
const SHEET_FS = `#version 300 es
precision highp float;
out vec4 o_col;
uniform sampler2D u_image;
uniform vec3 u_ink;
uniform vec3 u_mist;
uniform float u_px;
uniform float u_line;
uniform float u_cover; // 1: alles, was davor steht, 2: nur Körper
uniform float u_solid; // 1: Im Bild steht ein Körper aus solid_layer.js
uniform vec2 u_side; // linker Rand, Breite in Daten-Pixeln
uniform sampler2D u_beds;
${DIR_GLSL}
${NOISE_TEX}
${GROUND_AT}
float kindAt(ivec2 p) { return texelFetch(u_geo, clamp(p, ivec2(0), textureSize(u_geo, 0) - 1), 0).a; }
bool solidAt(ivec2 p) { float a = kindAt(p); return a > 0.6 && a < 0.9; } // Körper oder Wasser
bool wetAt(ivec2 p) { return abs(kindAt(p) - 0.65) < 0.05; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 c = texelFetch(u_image, p, 0);
  vec2 me = groundAt(p);
  bool solid = u_solid > 0.5 && solidAt(p);
  if (u_solid > 0.5) { // Kanten der Körper glätten
    vec4 sum = c * 2.0; float near = solid ? 1.0 : 0.0;
    for (int i = 0; i < 4; i++) { ivec2 q = p + ivec2(i == 0 ? 1 : i == 1 ? -1 : 0, i == 2 ? 1 : i == 3 ? -1 : 0); sum += texelFetch(u_image, clamp(q, ivec2(0), textureSize(u_image, 0) - 1), 0); near += solidAt(q) && (u_cover < 0.5 || u_cover > 2.5 || !wetAt(clamp(q, ivec2(0), textureSize(u_geo, 0) - 1))) ? 1.0 : 0.0; }
    if (near > 0.5) c = mix(c, sum / 6.0, 0.6);
    if (u_cover > 1.5 && u_cover < 2.5 && near < 0.5) discard;
  }
  bool wet = u_solid > 0.5 && wetAt(p);
  if (u_cover > 3.5) { if (abs(kindAt(p) - 0.86) > 0.02) discard; }
  else if (u_cover > 2.5 ? !wet : u_cover > 0.5 && wet) discard; // das Wasser hat seinen eigenen Durchgang unter Wellen, Ufer- und Grenzlinien
  if (wet && u_px > 2.5 && kindAt(p) > 0.635) { // Spiegelung: Was am Ufer steht, liegt um seine Höhe nach unten geklappt im Wasser
    float row = u_span.x + (1.0 - (gl_FragCoord.y) / float(textureSize(u_geo, 0).y)) * (u_span.y - ${PEAK}.0 * u_dir.z);
    int sway = int((noise(vec2(gl_FragCoord.x / u_px * 0.5, row * 2.6)) - 0.5) * 0.9 * u_px);
    for (int k = 1; k <= 26; k++) {
      float tall = float(k) * 0.5;
      ivec2 q = p + ivec2(sway, int(2.0 * tall * u_px));
      vec2 g = groundAt(q);
      if (g.y > 0.3 && abs(g.x + g.y * u_dir.z - row) < 0.6 + 0.05 * tall && abs(kindAt(q) - 0.65) > 0.05) { c.rgb = mix(c.rgb, texelFetch(u_image, clamp(q, ivec2(0), textureSize(u_image, 0) - 1), 0).rgb * 0.82, 0.42 * smoothstep(8.0, 1.0, tall)); break; }
    }
  }
  float fold = (2.5 + 2.0 / u_px) * u_dir.z, ink = 0.0, mist = 0.0;
  if (me.y > 0.0) {
    int w = int(max(1.0, floor(u_line + 0.5)));
    for (int k = 1; k <= w; k++) for (int i = 0; i < 3; i++) {
      vec2 q = groundAt(p + (i == 0 ? ivec2(0, k) : i == 1 ? ivec2(k, 0) : ivec2(-k, 0)));
      ink = max(ink, smoothstep(fold, fold * 2.0, me.x - q.x) * smoothstep(0.8, 3.0, me.y));
    }
    // Dunst: Steht dicht darunter ein vorderer Berg, wird es hier heller
    for (int k = 1; k <= 7; k++) {
      float d = float(k * k) * 0.16;
      vec2 q = groundAt(p - ivec2(0, int(d * u_px) + 1));
      if (q.x - me.x > 6.0 + d && q.y > 1.5) { mist = 1.0 - float(k - 1) / 7.0; break; }
    }
  }
  // Schlagschatten nach Osten auf den Boden und auf niedrigere Hänge
  float here = me.y > 0.0 ? me.x : u_span.x + (1.0 - gl_FragCoord.y / float(textureSize(u_geo, 0).y)) * (u_span.y - ${PEAK}.0 * u_dir.z), thrown = 0.0;
  vec2 sun = sheet(vec2(-1.0, -0.45)) * u_px;
  for (int k = 1; k <= 8; k++) {
    float d = float(k) * 1.5;
    ivec2 to = p + ivec2(int(d * sun.x), int(-d * sun.y / u_dir.z));
    if (solid && !wet || u_solid > 0.5 && solidAt(to)) continue; // Körper werfen ihren eigenen Schatten
    vec2 q = groundAt(to);
    thrown = max(thrown, smoothstep(0.0, 3.0, q.y - me.y - d * 1.05) * smoothstep(11.0, 5.0, abs(q.x - here)) * (1.0 - float(k) / 12.0));
  }
  thrown *= smoothstep(0.6, 1.5, u_px) * 0.42;
  c = vec4(mix(c.rgb, u_ink * c.a, thrown * 0.7) + u_ink * thrown * (1.0 - c.a) * 0.7, c.a + thrown * (1.0 - c.a) * 0.7);
  float press = 0.55 + 0.6 * noise(gl_FragCoord.xy / 34.0);
  c.rgb = mix(c.rgb, u_mist * c.a, mist * mist * 0.42);
  c.rgb = mix(c.rgb, u_ink * c.a, clamp(ink * press, 0.0, 1.0) * 0.86 * smoothstep(0.7, 1.6, u_px));
  if (u_cover > 0.5 && u_cover < 1.5 && !solid) { // zweiter Durchgang über Wasser und Wegen: nur Fels, der davor steht, Bäche im Bett bleiben frei
    vec2 at = unsheet(vec2(u_side.x + gl_FragCoord.x / float(textureSize(u_geo, 0).x) * u_side.y, me.x));
    c *= smoothstep(0.4, 1.6, me.y) * (1.0 - smoothstep(0.15, 0.5, texture(u_beds, at / vec2(${DATA_W}.0, ${DATA_H}.0)).r));
  }
  o_col = c;
}`;
/** Für hires_layer.js: Zwischenbild mit der Lage des Geländes, damit ein Berg verdeckt, was hinter ihm steht. */
export const terrain = { geo: null, image: null, span: [0, 1], left: [0, 1], dir: [1, 0], ready: false };

const rgbOf = (css) => (css[0] === "#" ? [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16)) : css.match(/[\d.]+/g).slice(0, 3).map(Number));

function texture(gl, unit, wrap = gl.CLAMP_TO_EDGE) {
  const tex = gl.createTexture(), target = gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, side, wrap);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(target, f, gl.LINEAR);
  return tex;
}

/** onRaw bekommt den Boden für hires_worker.js (oder null), damit gebirge.bin nur einmal geladen wird. */
export function initReliefLayer(map, onRaw) {
  let data = null, bedSheet = null;
  /** Bachläufe auf ein Blatt in Viertelgröße, in einer ruhigen Minute nach dem Laden: So stockt das erste Drehen nicht. */
  const drawBeds = () => fetch("/data/water.geojson").then((r) => r.json()).then(({ features }) => {
    const c = new OffscreenCanvas(DATA_W / 4, DATA_H / 4), ctx = c.getContext("2d");
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.lineJoin = ctx.lineCap = "round";
    ctx.beginPath();
    for (const f of features) if (f.properties.kind === "stream") for (const l of f.geometry.coordinates) l.forEach((p, i) => { const [x, y] = lngLatToData(...p); ctx[i ? "lineTo" : "moveTo"](x / 4, y / 4); });
    ctx.stroke();
    bedSheet = c;
  }).catch((err) => console.warn("[relief_layer] Bachbetten fehlen:", err.message));
  const regions = loadRegions(), worker = new Worker(new URL("./relief_worker.js", import.meta.url), { type: "module" }), fail = (text) => console.warn("[relief_layer] Gebirge bleiben gezeichnet:", text);
  worker.onerror = (e) => { onRaw(null); fail(e.message); };
  worker.onmessage = ({ data: m }) => {
    if (m.type === "raw") onRaw(m.ground);
    else if (m.type === "error") fail(m.message);
    else if (m.type === "land") { data.lands[m.style] = m.land; map.triggerRepaint(); if (Object.keys(data.lands).length === STYLES.length) worker.terminate(); }
    else regions.then(() => {
      data = { ...m, tall: new Set(m.tall.map((i) => m.blocks[i])), lands: { [m.style]: m.land } };
      appState.relief = true; hideDrawn(); map.triggerRepaint(); setTimeout(drawBeds, 3000);
    }).catch((err) => fail(err.message));
  };
  worker.postMessage({ style: appState.style, styles: STYLES, coarse: PHONE });
  /** Der gezeichnete Schicksalsberg und der gezeichnete Turm der Übersicht weichen denen im Gelände. */
  const hideDrawn = () => {
    if (data?.volcano && map.getLayer("hires-volcano")) map.setLayoutProperty("hires-volcano", "visibility", "none");
    if (data && map.getLayer(BARAD_DUR_LAYER_ID)) map.setPaintProperty(BARAD_DUR_LAYER_ID, "fill-opacity", 0); // bleibt Klickfläche
  };
  const layer = {
    id: LAYER_ID, type: "custom", renderingMode: "2d",
    onAdd(_map, gl) {
      if (this.prog) return; // Stilwechsel: MapLibre baut die Schichten neu auf, die Grafikkarte behält alles
      const program = (vs, fs) => {
        const prog = gl.createProgram();
        for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
          const s = gl.createShader(type);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
          gl.attachShader(prog, s);
        }
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
        return prog;
      };
      this.prog = program(VS, FS);
      this.deep = program(VS, DEEP_FS);
      this.sheet = program(SHEET_VS, SHEET_FS);
      this.du = Object.fromEntries(["u_box", "u_dir", "u_n", "u_px", "u_lod", "u_height", "u_land", "u_doom", "u_low"].map((k) => [k, gl.getUniformLocation(this.deep, k)]));
      this.su = Object.fromEntries(["u_image", "u_geo", "u_noise", "u_span", "u_ink", "u_mist", "u_px", "u_line", "u_cover", "u_side", "u_beds", "u_dir", "u_solid"].map((k) => [k, gl.getUniformLocation(this.sheet, k)]));
      this.empty = gl.createVertexArray();
      this.buffer = null;
      this.u = Object.fromEntries(["u_box", "u_dir", "u_n", "u_px", "u_lod", "u_noise", "u_height", "u_land", "u_night", "u_paper", "u_snow", "u_snowShade", "u_ink", "u_paint", "u_sheet", "u_doom", "u_casts", "u_castN", "u_castMap", "u_low"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      this.blocks = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.blocks);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(0, 1);
      gl.bindVertexArray(null);
      this.noise = noiseTexture(gl);
      this.solids = new SolidPainter(gl, program, PEAK, () => map.triggerRepaint());
      this.company = new CompanyPainter(gl, program, PEAK, () => map.triggerRepaint());
      this.army = new ArmyPainter(gl, program, PEAK, () => map.triggerRepaint());
      this.field = new FieldPainter(gl, program, PEAK);
      this.swell ??= new SwellPainter(gl, program); // bleibt beim Stilwechsel, seine Höhen liegen schon auf der Grafikkarte
      this.water = new WaterPainter(gl, program, PEAK, () => map.triggerRepaint());
      this.lands ??= {}; this.meshes ??= {}; // bleiben beim Stilwechsel
    },
    onRemove(_map, gl) {
      gl.deleteVertexArray(this.vao); gl.deleteProgram(this.prog); gl.deleteProgram(this.deep); gl.deleteBuffer(this.blocks);
      this.prog = null;
      for (const m of Object.values(this.meshes)) gl.deleteBuffer(m);
      for (const t of [this.bedMap, this.none, this.paint]) if (t) gl.deleteTexture(t);
      this.bedMap = this.none = this.paint = null;
      for (const t of [this.noise, this.height, ...Object.values(this.lands)]) gl.deleteTexture(t);
      gl.deleteProgram(this.sheet); gl.deleteVertexArray(this.empty);
      this.lands = {}; this.meshes = {};
      this.solids.remove(gl); this.field.remove(gl); this.water.remove(gl); this.swell.remove(gl); this.swell = null;
      this.drop(gl);
      this.height = null;
    },
    drop(gl) {
      for (const b of [this.buffer, this.still]) if (b) this.freeScreen(gl, b);
      this.still = this.last = null;
      this.buffer = terrain.geo = terrain.image = null;
      terrain.ready = false;
    },
    /** Wo Bäche laufen (bedSheet), als Textur. Erst gebraucht, wenn jemand die Karte dreht. */
    beds(gl) {
      if (this.bedMap || !bedSheet) return this.bedMap ?? this.blank(gl);
      this.bedMap = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.bedMap);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, bedSheet);
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
      for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
      return this.bedMap;
    },
    /** Lava und Straße des Schicksalsbergs als Textur auf dem Hang. */
    painted(gl) {
      if (this.paint) return this.paint;
      this.paint = gl.createTexture();
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.paint);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, doomPaint());
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
      return this.paint;
    },
    /** Schwarzer Punkt, solange die Bachbetten noch nicht da sind. */
    blank(gl) {
      if (this.none) return this.none;
      this.none = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.none);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST);
      return this.none;
    },
    /** Zwischenbild in der Größe der Leinwand: Farbe und Lage. */
    target(gl) {
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      if (this.buffer?.w === w && this.buffer.h === h) return this.buffer;
      this.drop(gl);
      const b = this.buffer = { w, h, ...this.screen(gl, w, h) };
      Object.assign(terrain, { geo: b.geo, image: b.image });
      return b;
    },
    /** Bild aus Farbe, Lage und Tiefe. */
    screen(gl, w, h) {
      const make = () => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
        for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST);
        for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
        return t;
      };
      const b = { image: make(), geo: make(), depth: gl.createRenderbuffer(), fb: gl.createFramebuffer() };
      gl.bindRenderbuffer(gl.RENDERBUFFER, b.depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, w, h);
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.image, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, b.geo, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, b.depth);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      return b;
    },
    /** Kopiert Farbe, Lage, Tiefe und Schablone von einem Bild ins andere. */
    copy(gl, from, to, { w, h }) {
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to.fb);
      gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT, gl.NEAREST);
      gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT1]);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    },
    freeScreen(gl, b) { for (const t of [b.image, b.geo]) gl.deleteTexture(t); gl.deleteRenderbuffer(b.depth); gl.deleteFramebuffer(b.fb); },
    upload(gl) {
      const target = gl.TEXTURE_2D_ARRAY, side = SIDE >> data.first, wide = side * ACROSS, high = side * Math.ceil(data.count / ACROSS), most = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (Math.max(wide, high) > most) { console.warn(`[relief_layer] Grafikkarte kann nur ${most} Bildpunkte, gebraucht ${wide} mal ${high}: Karte ohne Gelände`); data = null; appState.relief = false; return false; }
      this.height = texture(gl, 0);
      // Ein Blatt statt einer Lage je Kachel: Lagen von 264 Punkten rundet die Grafikkarte von Apple auf 512 auf und belegt das Dreifache
      gl.texStorage3D(target, data.levels.length, gl.R16F, wide, high, 1);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2);
      data.levels.forEach((a, level) => {
        const n = side >> level;
        for (let t = 0; t < data.count; t++) gl.texSubImage3D(target, level, (t % ACROSS) * n, Math.floor(t / ACROSS) * n, 0, n, n, 1, gl.RED, gl.HALF_FLOAT, a, t * n * n);
      });
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      data.levels = null; // liegt jetzt auf der Grafikkarte
      return true;
    },
    /** Raster des Stils. Rechnet der Hintergrund-Prozess noch daran, hilft kurz das eines anderen Stils aus. */
    landOf(gl, style) {
      if (!data.lands[style]) style = Object.keys(data.lands)[0];
      if (!this.lands[style]) {
        this.lands[style] = texture(gl, 2);
        gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, GW, GH, LAYERS, 0, gl.RGBA, gl.UNSIGNED_BYTE, data.lands[style]);
      }
      return this.lands[style];
    },
    /** Gitter mit n mal n Feldern. Gezeichnet wird von hinten nach vorn, darum hängt die Reihenfolge an der Blickrichtung. */
    mesh(gl, n, flipX, flipY) {
      const id = `${n}${flipX}${flipY}`;
      if (!this.meshes[id]) {
        const a = new Uint16Array(n * n * 6);
        for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = (flipY ? n - 1 - y : y) * (n + 1) + (flipX ? n - 1 - x : x); for (const v of [p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1]) a[o++] = v; }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[id] = gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[id]);
    },
    prerender(gl) {
      terrain.ready = false;
      if (!data || appState.layers?.symbols === false) return;
      gl.bindVertexArray(null);
      if (!this.height && !this.upload(gl)) return;
      if (data.swells && !this.swell.blocks) { this.swell.load(gl, data.swells); data.swells = {}; } // liegt jetzt auf der Grafikkarte
      const style = appState.style, land = this.landOf(gl, style), pal = paletteRow(style, 0);
      const v = viewOf(map), { s, dir, box } = v, px = s * (gl.drawingBufferWidth / v.w), wide = (BLOCK / 2) * (Math.abs(dir[0]) + Math.abs(dir[1]));
      const flipX = dir[1] > 0, flipY = dir[0] < 0; // unten auf dem Schirm ist (-s, c), dort steht das Vordere
      const doom = data.volcano ? growAt(DOOM_GROW, map.getZoom()) : 1, peak = 32 * doom, sheet = DOOM_AXIS.map((v, i) => v + (DOOM_SHEET[i] - v) * doom);
      const seen = data.blocks.filter(([x, y]) => { const [a, b] = turn(dir, x + BLOCK / 2, y + BLOCK / 2); return a < box[2] + wide && a > box[0] - wide && b < box[3] + peak * lean() + wide && b > box[1] - wide; });
      if (flipX || flipY) seen.sort((a, b) => (flipY ? b[1] - a[1] : a[1] - b[1]) || (flipX ? b[0] - a[0] : a[0] - b[0]));
      const solids = this.solids.seen(gl, box, dir, map.getZoom(), px), field = this.field.seen(box, dir, map.getZoom()), water = this.water.seen(gl, box, dir, px);
      const swells = this.swell.seen(gl, v, px), company = this.company.seen(gl, box, dir, map.getZoom()), army = this.army.seen(map, box, dir);
      if (!seen.length && !solids.length && !company.length && !army.length && !field && !water.length && !swells.length) return;
      this.solids.shadows(gl, solids);
      const b = this.target(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb);
      gl.viewport(0, 0, b.w, b.h);
      gl.disable(gl.SCISSOR_TEST);
      gl.colorMask(true, true, true, true);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true); gl.clearDepth(1); gl.depthRange(0, 1); gl.depthFunc(gl.LEQUAL);
      gl.stencilMask(0xff); gl.clearStencil(0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      const sorted = [...solids].sort((p, q) => p.away / p.grow - q.away / q.grow), ink = rgbOf(pal[TONE.INK]).map((v) => v / 255);
      // Steht die Kamera, liegt das Land fertig da: Neu gezeichnet wird dann nur, was sich bewegt. Alle STILL_MS frischt es sich trotzdem auf
      const same = [style, data.lands[style] ? 1 : 0, b.w, b.h, seen.length, data.blocks.length, field ? this.field.grown : -1, ...box, ...dir, lean(), px, doom, ...swells, ...water.tiles ?? [], ...water.pits ?? [], ...sorted.flatMap((o) => [o, o.shape, o.grow])], now = performance.now();
      const calm = same.length === this.last?.length && same.every((v, i) => v === this.last[i]);
      this.last = same;
      const kept = calm && this.still?.ready && now - this.still.at < STILL_MS;
      if (kept) this.copy(gl, this.still, b, b);
      else {
        if (this.still) this.still.ready = false;
        this.ground(gl, { px, pal, style, land, sheet, doom, dir, box, s, seen, flipX, flipY, swells, water, sorted, ink });
        const grows = field && this.field.draw(gl, field, { px, style, noise: this.noise, solids: this.solids, all: solids, rgb: toneOf(pal, rgbOf), rgbOf });
        if (grows) map.triggerRepaint(); // Neues wächst noch
        else if (calm) {
          gl.bindVertexArray(null);
          this.still ??= { w: b.w, h: b.h, ...this.screen(gl, b.w, b.h) };
          this.copy(gl, b, this.still, b);
          Object.assign(this.still, { ready: true, at: now });
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb);
      gl.viewport(0, 0, b.w, b.h);
      gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(null);
      if (water.length) this.water.draw(gl, water, { box, dir, px, style, noise: this.noise, solids: this.solids, near: sorted, ink });
      for (const o of solids) if (!o.pit || water.pits.length) this.solids.draw(gl, o, { all: solids, box, dir, px, style, noise: this.noise, rgb: this.tones(o, style) });
      if (army.length) this.army.draw(gl, army, { box, dir, style, ink });
      if (company.length) this.company.draw(gl, company, { box, dir, style, ink });
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      Object.assign(terrain, { span: [box[1], 2 * v.hh + PEAK * lean()], left: [box[0], 2 * v.hw], dir, px, solid: solids.length > 0 || company.length > 0 || army.length > 0 || Boolean(field) || water.length > 0, wet: water.tiles.length > 0, folk: company.length > 0 || army.length > 0, ready: true });
    },
    /** Farben eines Körpers aus der Tafel seiner Gegend. Sie bleiben gleich, also nur einmal je Stil und Farbe ausrechnen. */
    tones(o, style) {
      const row = paletteRow(style, rowNear(...o.at));
      if (o.toned?.row !== row) {
        const find = toneOf(row, rgbOf), known = new Map();
        o.toned = { row, rgb: (t) => { const key = Array.isArray(t) ? t.join() : t; if (!known.has(key)) known.set(key, find(t)); return known.get(key); } };
      }
      return o.toned.rgb;
    },
    /** Was ruht: Bodenwellen und Berge, um die Wasserflächen herum. */
    ground(gl, { px, pal, style, land, sheet, doom, dir, box, s, seen, flipX, flipY, swells, water, sorted, ink }) {
      if (water.length) this.water.mask(gl, water, box, dir);
      if (swells.length) {
        if (water.length) { gl.enable(gl.STENCIL_TEST); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.stencilFunc(gl.EQUAL, 0, OPEN | PIT); } else gl.disable(gl.STENCIL_TEST);
        this.swell.draw(gl, swells, { box, dir, px, style, noise: this.noise, ink, solids: this.solids, near: sorted });
      }
      const n = PHONE && s > 2.5 ? 96 : s > 5 && !matchMedia("(pointer: coarse)").matches ? 176 : s > 4 ? 128 : s > 1.5 ? 64 : s > 0.7 ? 32 : 16; // Felder je Stück, auf dem Bildschirm etwa gleich fein
      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      this.mesh(gl, n, flipX, flipY);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.blocks);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(seen.flat()), gl.STREAM_DRAW);
      gl.uniform4f(this.u.u_box, ...box);
      gl.uniform3f(this.u.u_dir, ...dir, lean());
      gl.uniform1f(this.u.u_px, px);
      const lod = Math.max(0, Math.min(3, Math.log2(0.9 / px)) - data.first);
      gl.uniform1f(this.u.u_lod, lod);
      gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
      gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
      gl.uniform3fv(this.u.u_snow, rgbOf(pal[TONE.SNOW]).map((v) => v / 255));
      gl.uniform3fv(this.u.u_ink, rgbOf(pal[TONE.INK]).map((v) => v / 255));
      gl.uniform3fv(this.u.u_snowShade, rgbOf(pal[TONE.SNOW_S]).map((v) => v / 255));
      [[this.height, gl.TEXTURE_2D_ARRAY, "u_height"], [this.noise, gl.TEXTURE_2D, "u_noise"], [land, gl.TEXTURE_2D_ARRAY, "u_land"]].forEach(([tex, target, name], i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(target, tex);
        gl.uniform1i(this.u[name], i);
      });
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.painted(gl));
      gl.uniform1i(this.u.u_paint, 3);
      gl.uniform3f(this.u.u_sheet, ...(data.volcano ? [...sheet, DOOM_SHEET[2] * doom] : [-9, -9, 1]));
      gl.uniform3f(this.u.u_doom, ...DOOM_AXIS, doom);
      this.solids.bindCasts(gl, this.u, sorted);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (water.length) { gl.enable(gl.STENCIL_TEST); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.stencilFunc(gl.EQUAL, 0, OPEN | PIT); }
      const du = this.du, deep = px > 1.6; // von Weitem verdeckt sich wenig, dort lohnt der Vorabdurchgang nicht
      const paintLand = (fields, count, low) => {
        if (deep) {
          gl.useProgram(this.deep);
          gl.uniform4f(du.u_box, ...box); gl.uniform3f(du.u_dir, ...dir, lean()); gl.uniform1f(du.u_n, fields); gl.uniform1f(du.u_px, px); gl.uniform1f(du.u_lod, lod); gl.uniform1f(du.u_low, low);
          gl.uniform3f(du.u_doom, ...DOOM_AXIS, doom); gl.uniform1i(du.u_height, 0); gl.uniform1i(du.u_land, 2);
          gl.colorMask(false, false, false, false);
          gl.drawElementsInstanced(gl.TRIANGLES, fields * fields * 6, gl.UNSIGNED_SHORT, 0, count);
          gl.colorMask(true, true, true, true);
          gl.useProgram(this.prog);
        }
        gl.uniform1f(this.u.u_low, low); gl.uniform1f(this.u.u_n, fields);
        gl.drawElementsInstanced(gl.TRIANGLES, fields * fields * 6, gl.UNSIGNED_SHORT, 0, count);
      };
      paintLand(n, seen.length, 0);
      if (water.length) { // über den Wasserflächen nur, was herausragt: Inseln und Berge davor
        gl.stencilFunc(gl.NOTEQUAL, 0, OPEN | PIT); gl.disable(gl.BLEND);
        const half = n > 64 ? n / 2 : n, over = seen.filter((b) => data.tall.has(b)); // für die Umrisse über dem Wasser reicht das halbe Gitter
        this.mesh(gl, half, flipX, flipY);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.blocks); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(over.flat()), gl.STREAM_DRAW);
        if (over.length) paintLand(half, over.length, LOW);
        gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND);
      }
      gl.bindVertexArray(null);
    },
    render(gl) { this.draw(gl, 0); },
    draw(gl, cover) {
      if (!terrain.ready) return;
      const pal = paletteRow(appState.style, 0), rgb = (t) => rgbOf(pal[t]).map((v) => v / 255);
      gl.useProgram(this.sheet);
      gl.bindVertexArray(this.empty);
      [[terrain.image, "u_image"], [terrain.geo, "u_geo"], [this.noise, "u_noise"], [cover ? this.beds(gl) : this.noise, "u_beds"]].forEach(([tex, name], i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(this.su[name], i);
      });
      gl.uniform4f(this.su.u_span, ...terrain.span, 0, 0);
      gl.uniform1f(this.su.u_cover, Number(cover));
      gl.uniform1f(this.su.u_solid, terrain.solid ? 1 : 0);
      gl.uniform2f(this.su.u_side, ...terrain.left);
      gl.uniform3f(this.su.u_dir, ...terrain.dir, lean());
      gl.uniform3fv(this.su.u_ink, rgb(TONE.INK));
      gl.uniform3fv(this.su.u_mist, MIST[appState.style] ?? MIST.farbe);
      gl.uniform1f(this.su.u_px, terrain.px);
      gl.uniform1f(this.su.u_line, Math.min(3, 0.7 + terrain.px * 0.12) * Math.max(1, gl.drawingBufferWidth / map.getContainer().clientWidth) * 0.75);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
  };
  /** Von Süden hält das Gelände Flüsse und Wege frei. Aus anderen Richtungen stehen Berge davor, sie kommen noch einmal darüber. */
  const front = { id: FRONT_ID, type: "custom", renderingMode: "2d", render(gl) { if (terrain.dir[0] < 0.999 || lean() > 1.01) layer.draw(gl, 1); else if (terrain.solid) layer.draw(gl, 2); } };
  const folk = { id: FOLK_ID, type: "custom", renderingMode: "2d", render(gl) { if (terrain.folk) layer.draw(gl, 4); } };
  const wet = { id: WET_ID, type: "custom", renderingMode: "2d", render(gl) { if (terrain.wet) layer.draw(gl, 3); } };
  map.on("style.load", () => {
    for (const id of [LAYER_ID, WET_ID, FRONT_ID, FOLK_ID]) if (map.getLayer(id)) map.removeLayer(id);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
    if (map.getLayer(WET_BEFORE)) map.addLayer(wet, WET_BEFORE);
    if (map.getLayer(FRONT_BEFORE)) map.addLayer(front, FRONT_BEFORE);
    map.addLayer(folk, map.getLayer("travel-groups") ? "travel-groups" : undefined); // über den Linien der Wege, sonst schiebt routes_follow.js sie dorthin
    hideDrawn();
  });
}
