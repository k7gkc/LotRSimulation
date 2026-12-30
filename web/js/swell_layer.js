/**
 * Zeichnet das Gelände zwischen den Gebirgen (swell_layer.js) ins Zwischenbild von relief_layer.js, vor den Bergen: Licht und Schatten
 * der Hügel und Täler, satte Talgründe, trockene Rücken, Moor und Waldboden. Die Farbe des Landes kommt von der Karte darunter. Keine Welle verdeckt etwas, deshalb steht
 * auch nichts in der Lage am Boden (o_geo).
 */

import { DATA_H, DATA_W } from "./proj.js";
import { DIR_GLSL, turn, lean } from "./view_dir.js";
import { NOISE_TEX } from "./paper_grain.js";
import { CAST_GLSL } from "./solid_layer.js";
import { SH, SW, SWELL_GLSL, ZERO } from "./swell.js";

let floor = null, fresh = false; // Waldboden aus field_sites.js, sobald er gerechnet ist
export const setFloor = (data) => { floor = data; fresh = true; };

const BLOCK = 128, FROM = 0.2; // Breite eines Stücks in Daten-Pixeln; ab so vielen Bildpunkten je Daten-Pixel sieht man die Wellen, auch in der Übersicht

const VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_block;
uniform vec4 u_box;
uniform float u_n;
${DIR_GLSL}
${SWELL_GLSL}
out vec2 v_pos;
out float v_h;
void main() {
  v_pos = a_block + vec2(gl_VertexID % (int(u_n) + 1), gl_VertexID / (int(u_n) + 1)) / u_n * ${BLOCK}.0;
  v_h = swell(v_pos);
  vec2 c = (sheet(v_pos) - vec2(0.0, v_h * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 v_pos;
in float v_h;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform float u_px;
uniform float u_night;
uniform float u_paper;
uniform vec3 u_ink;
uniform sampler2D u_wood;
uniform sampler2D u_wet;
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
${SWELL_GLSL}
void main() {
  o_geo = vec4(0.0);
  vec2 uv = v_pos / vec2(${DATA_W}.0, ${DATA_H}.0);
  // Waldboden: dunkel unter den Kronen, der Rand läuft in Zungen und einzelnen Flecken aus
  float wood = texture(u_wood, uv).r, bog = texture(u_wet, uv).r, near_ = smoothstep(4.0, 10.0, u_px);
  float n1 = noise(v_pos / 2.6 + 40.0), n2 = noise(v_pos / 0.8 + 90.0), rag = (n1 - 0.5) * 0.7 + (n2 - 0.5) * 0.25 * near_;
  float show = smoothstep(${FROM}, 0.4, u_px), far_ = 1.0 - smoothstep(0.9, 2.6, u_px); // far_: Übersicht. Dort trägt das Licht die Form des Landes allein, deshalb steht es kräftiger
  wood = smoothstep(0.12, 0.75, wood + rag * smoothstep(0.02, 0.3, wood)) * mix(0.56, 0.42, u_paper) * smoothstep(0.8, 3.0, u_px);
  vec3 moss = mix(mix(vec3(0.07, 0.13, 0.06), vec3(0.33, 0.24, 0.12), u_paper), vec3(0.01, 0.03, 0.03), u_night) * (0.85 + 0.5 * noise(v_pos / 1.7 + 12.0));

  // Gestalt des Bodens: Gefälle für Licht und Schatten, dazu ob die Stelle im Tal oder auf dem Rücken liegt
  float h = form(v_pos);
  vec2 g = slope(v_pos), px4 = vec2(12.0) / vec2(${DATA_W}.0, ${DATA_H}.0);
  float around = 0.25 * (textureLod(u_formMap, uv + px4, 0.0).r + textureLod(u_formMap, uv - px4, 0.0).r + textureLod(u_formMap, uv + vec2(px4.x, -px4.y), 0.0).r + textureLod(u_formMap, uv + vec2(-px4.x, px4.y), 0.0).r) - ${ZERO}.0 - h;
  float vale = smoothstep(0.1, 1.6, around), crest = smoothstep(0.1, 1.4, -around), steep = length(g);
  float wash = noise(v_pos / 5.0 + 3.0) - 0.5;
  // Nah dran bricht das Gelände in Stufen und Rinnen auf, je steiler, desto mehr
  float fine = (noise(v_pos / 1.9 + 7.0) - 0.5) * 0.5 + (n2 - 0.5) * 0.3 * near_;
  float lit = dot(normalize(vec3(-g * 3.4, 1.0)), normalize(vec3(-0.80, -0.12, 0.58))) - 0.583 + fine * 0.14 * smoothstep(0.03, 0.3, steep);   // eben 0
  float brush = wash * 0.10 + (noise(v_pos / 2.1 + 23.0) - 0.5) * 0.07;   // wie mit dem Pinsel: klare Flächen, nur leicht verlaufen
  float gloom = 0.78 * smoothstep(0.0, 0.80, -lit) + 0.22 * smoothstep(0.17, 0.32, -lit + brush), gleam = 0.6 * smoothstep(0.0, 0.40, lit) + 0.4 * smoothstep(0.10, 0.21, lit + brush);
  float lee = 0.0;
  for (int k = 1; k <= 3; k++) { float far = float(k) * 5.0; lee = max(lee, smoothstep(0.0, 1.8, textureLod(u_formMap, (v_pos + vec2(-0.99, -0.14) * far) / vec2(${DATA_W}.0, ${DATA_H}.0), 0.0).r - ${ZERO}.0 - h - far * 0.24)); }
  // Federstriche den Schattenhang hinab, fest auf der Karte
  float way = steep < 0.01 ? 0.0 : floor(atan(-g.x, -g.y) / 0.2618 + 0.5) * 0.2618;
  vec2 down = vec2(sin(way), cos(way)), across = vec2(down.y, -down.x);
  float gap = max(0.85, 5.0 / u_px), lane = dot(v_pos, across) / gap + (noise(v_pos * 0.4) - 0.5) * 0.9, thin = clamp(1.2 / u_px, 0.05, 0.4) / gap;
  float pen = smoothstep(thin, thin * 0.3, abs(fract(lane) - 0.5)) * smoothstep(0.54, 0.68, noise(vec2(floor(lane) * 7.3, dot(v_pos, down) * 0.35)) + gloom * 0.16) * smoothstep(0.14, 0.34, steep) * smoothstep(0.1, 0.5, gloom) * smoothstep(3.0, 6.0, u_px);
  float dark = max(max(gloom, lee * 0.3) * mix(mix(0.56, 0.56, u_paper), 0.64, u_night), pen * 0.38), thrown = castAt(vec3(v_pos, v_h)) * 0.42;
  float light = gleam * mix(mix(0.34, 0.40, u_paper), 0.12, u_night) * (1.0 - lee);
  vec3 tint = mix(mix(vec3(0.15, 0.18, 0.13), vec3(0.32, 0.20, 0.10), u_paper), vec3(0.02, 0.03, 0.07), u_night), sun = mix(vec3(1.0, 0.95, 0.66), vec3(0.62, 0.72, 0.86), u_night);
  dark = max(dark, thrown) * show; light *= show * (1.0 - dark);
  vec4 lay = vec4(mix(tint, u_ink, clamp(pen + thrown, 0.0, 1.0)) * dark + sun * light, dark + light);

  // Im Talgrund ist das Gras satt, auf dem Rücken trocken und dünn
  vec3 lush = mix(mix(vec3(0.16, 0.33, 0.11), vec3(0.46, 0.38, 0.20), u_paper), vec3(0.02, 0.06, 0.05), u_night), dry = mix(mix(vec3(0.80, 0.72, 0.46), vec3(0.90, 0.78, 0.56), u_paper), vec3(0.20, 0.20, 0.22), u_night);
  float a1 = vale * (0.26 + 0.08 * far_) * show * (0.6 + 0.8 * n1), a2 = crest * (0.24 + 0.06 * far_) * show * (0.5 + n1);
  vec4 soil = vec4(lush * a1 + dry * a2, a1 + a2);
  soil = vec4(moss, 1.0) * wood + soil * (1.0 - wood);

  // Moor: nasser dunkler Torf, darin Schlenken und Tümpel, dazwischen Bulten. Je tiefer in der Senke, desto mehr Wasser
  if (bog > 0.02) {
    float edge = smoothstep(0.05, 0.45, bog + (n1 - 0.5) * 0.35), a = edge * mix(0.62, 0.50, u_paper) * show;
    vec3 peat = mix(mix(vec3(0.21, 0.22, 0.12), vec3(0.47, 0.36, 0.20), u_paper), vec3(0.03, 0.05, 0.05), u_night) * (0.75 + 0.6 * noise(v_pos / 1.1 + 31.0));
    float depth = noise(vec2(v_pos.x / 4.4, v_pos.y / 2.7) + 61.0) * 0.50 + noise(vec2(v_pos.x / 1.7, v_pos.y / 1.1) + 17.0) * 0.38 + (n2 - 0.5) * 0.10 * near_ + bog * 0.24 - 0.70;
    float soft = 0.10 / max(u_px * 0.35, 1.0) + 0.012, pool = smoothstep(0.0, soft, depth) * edge, bank = smoothstep(-0.07, 0.0, depth) * (1.0 - pool);
    vec3 deep = mix(mix(vec3(0.13, 0.22, 0.21), vec3(0.42, 0.40, 0.33), u_paper), vec3(0.02, 0.06, 0.10), u_night), sky = mix(mix(vec3(0.42, 0.52, 0.47), vec3(0.66, 0.62, 0.50), u_paper), vec3(0.10, 0.19, 0.27), u_night);
    vec3 water = mix(sky, deep, smoothstep(0.0, 0.16, depth + (noise(vec2(v_pos.x / 3.0, v_pos.y * 1.6)) - 0.5) * 0.10));
    soil = vec4(peat * (1.0 - bank * 0.45), 1.0) * a + soil * (1.0 - a);
    float w = pool * 0.90 * show;
    soil = vec4(water, 1.0) * w + soil * (1.0 - w);
    lay *= 1.0 - w * 0.8;
  }
  o_col = lay + soil * (1.0 - lay.a);
}`;

export class SwellPainter {
  constructor(gl, program) {
    this.prog = program(VS, FS);
    this.u = Object.fromEntries(["u_box", "u_dir", "u_n", "u_px", "u_night", "u_paper", "u_ink", "u_noise", "u_swellMap", "u_formMap", "u_slopeMap", "u_wood", "u_wet", "u_casts", "u_castN", "u_castMap"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.at = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.at);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.bindVertexArray(null);
    this.meshes = {};
  }

  /** Einmal: die Raster auf die Grafikkarte und die Liste der Stücke, in denen es etwas zu zeichnen gibt. */
  load(gl, { rise, high, form, wet, slope }) {
    const map = (inner, format, type, data, w = SW, h = SH) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, format, type, data);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this.map = map(gl.R16F, gl.RED, gl.HALF_FLOAT, rise); this.shape = map(gl.R16F, gl.RED, gl.HALF_FLOAT, high);
    this.wet = map(gl.R8, gl.RED, gl.UNSIGNED_BYTE, wet);
    this.slope = map(gl.RG8, gl.RG, gl.UNSIGNED_BYTE, slope, SW * 2, SH * 2);
    this.wood = map(gl.R8, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]), 1, 1);
    this.form = form;
    this.list();
  }

  /** Stücke mit Land, also mit Gelände. */
  list() {
    const { form } = this, per = BLOCK / 4, flat = ZERO * 1000;
    this.blocks = [];
    for (let j = 0; j < DATA_H / BLOCK; j++) for (let i = 0; i < DATA_W / BLOCK; i++) {
      let any = false;
      for (let y = 0; !any && y < per; y++) for (let x = 0; !any && x < per; x++) { const o = (j * per + y) * SW + i * per + x; any = Math.abs(form[o] - flat) > 30 || floor?.[o] > 8; }
      if (any) this.blocks.push([i * BLOCK, j * BLOCK]);
    }
  }

  seen(gl, { box, dir }, px) {
    if (this.blocks && floor && (fresh || !this.floored)) {
      fresh = false; this.floored = true;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.wood);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, SW, SH, 0, gl.RED, gl.UNSIGNED_BYTE, floor);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      this.list();
      this.form = floor = null; // liegt jetzt auf der Grafikkarte
    }
    if (!this.blocks || px < FROM) return [];
    const wide = (BLOCK / 2) * (Math.abs(dir[0]) + Math.abs(dir[1]));
    return this.blocks.filter(([x, y]) => { const [a, b] = turn(dir, x + BLOCK / 2, y + BLOCK / 2); return a < box[2] + wide && a > box[0] - wide && b < box[3] + 8 + wide && b > box[1] - wide; });
  }

  mesh(gl, n) {
    if (!this.meshes[n]) {
      const a = new Uint16Array(n * n * 6);
      for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = y * (n + 1) + x; for (const v of [p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1]) a[o++] = v; }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[n] = gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshes[n]);
  }

  /** Als Erstes ins leere Bild. Wasser bleibt durch die Schablone des Aufrufers frei. */
  draw(gl, blocks, { box, dir, px, style, noise, ink, solids, near }) {
    const n = px > 8 ? 64 : px > 3 ? 48 : px > 1.4 ? 32 : 8;
    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);
    this.mesh(gl, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.at);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(blocks.flat()), gl.STREAM_DRAW);
    gl.uniform4f(this.u.u_box, ...box);
    gl.uniform3f(this.u.u_dir, ...dir, lean());
    gl.uniform1f(this.u.u_n, n);
    gl.uniform1f(this.u.u_px, px);
    gl.uniform1f(this.u.u_night, style === "nacht" ? 1 : 0);
    gl.uniform1f(this.u.u_paper, style === "papier" ? 1 : 0);
    gl.uniform3fv(this.u.u_ink, ink);
    [[this.map, "u_swellMap"], [noise, "u_noise"], [this.wood, "u_wood"], [this.shape, "u_formMap"], [this.wet, "u_wet"], [this.slope, "u_slopeMap"]].forEach(([tex, name], k) => { const i = k < 4 ? k : k + 1; // 4 gehört den Schatten der Körper
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(this.u[name], i); });
    solids.bindCasts(gl, this.u, near);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.drawElementsInstanced(gl.TRIANGLES, n * n * 6, gl.UNSIGNED_SHORT, 0, blocks.length);
    gl.bindVertexArray(null);
  }

  remove(gl) {
    gl.deleteVertexArray(this.vao); gl.deleteProgram(this.prog); gl.deleteBuffer(this.at); for (const t of [this.map, this.wood, this.shape, this.wet, this.slope]) gl.deleteTexture(t ?? null);
    for (const m of Object.values(this.meshes)) gl.deleteBuffer(m);
    this.blocks = this.map = this.wood = this.shape = this.wet = this.slope = this.form = null;
  }
}
