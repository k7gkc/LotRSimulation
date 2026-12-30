/**
 * Räumliches Wasser (water_layer.js): Der Spiegel liegt tiefer als das Land, ringsum stehen die Ufer. Es kommt in dasselbe
 * Zwischenbild wie Berge und Körper (relief_layer.js) und teilt mit ihnen die Tiefe. Was davon zu sehen ist, sagt eine
 * Schablone aus dem Umriss des Wassers: Durch sie blickt man in das Bett wie durch ein Fenster. So stimmt aus jeder Richtung,
 * welches Ufer man sieht und welches das Land verdeckt. Spiegelungen legt relief_layer.js darüber, sobald das Bild steht.
 * Ringsum liegt ein Streifen Ufer auf dem Land: Kies, wo es flach ist, sonst Erde mit Böschungsstrichen.
 * Die Betten kommen Kachel für Kachel aus bed_worker.js, samt der Richtung, in die das Wasser fließt (river_net.js). Weit vor der Küste geht das Meer in die gezeichnete Fläche über.
 */

import { NOISE_TEX } from "./paper_grain.js";
import { DIR_GLSL, turn, lean } from "./view_dir.js";
import { CAST_GLSL, DEPTH_GLSL } from "./solid_layer.js";
import { WATER_GLSL } from "./water_look.js";
import { waterTones } from "./map_styles.js";
import { gloomAt } from "./moods.js";
import { DEEP, FAR, FINE, NEAR, PITS, TILE } from "./water_sites.js";

export const OPEN = 1, PIT = 2; // Stellen der Schablone: Wasserfläche, Grube
const DRAFT = 4, STEP = 4, MANY = 160; // Hilfsstelle der Schablone, Feld des Spiegels, so viele Kacheln bleiben geladen
const SMALL = 2.4, SMALL_PIT = 0.8;    // ab so vielen Bildpunkten je Daten-Pixel ist Wasser räumlich, Gruben schon früher

const VS = (peak) => `#version 300 es
precision highp float;
layout(location = 0) in vec4 a_pos; // Ort, dahinter: 0 Spiegel, 1 Oberkante der Wand bis 2 Unterkante, unter 0 ein Bach mit seiner halben Breite
layout(location = 1) in vec2 a_run; // Bach: Weg bis zur Mündung, Abstand von der Mitte
uniform vec4 u_box;
uniform vec2 u_shift;
${DIR_GLSL}
${DEPTH_GLSL}
out vec4 v_pos;
out vec2 v_run;
void main() {
  v_run = a_run;
  vec2 at = a_pos.xy + u_shift, s = sheet(at), c = (s - vec2(0.0, a_pos.z * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y, u_box, ${peak}.0 * u_dir.z), 1.0);
  v_pos = vec4(at, a_pos.zw);
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec4 v_pos;
in vec2 v_run;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform vec2 u_tile;
uniform sampler2D u_shore;
uniform sampler2D u_flow; // Weg bis zur Mündung, Stärke der Strömung
uniform vec2 u_from;      // gezählt ab hier, 1: es fließt etwas
uniform float u_rim;      // 1: Uferstreifen auf dem Land
uniform float u_px;
uniform float u_time;
uniform vec3 u_ink;
uniform vec4 u_gloom; // Dunkelheit der Gegend an den vier Ecken der Kachel
${DIR_GLSL}
${NOISE_TEX}
${CAST_GLSL}
${WATER_GLSL}
float gloom(vec2 p) { vec2 q = (p - u_tile) / ${TILE}.0; return mix(mix(u_gloom.x, u_gloom.y, q.x), mix(u_gloom.z, u_gloom.w, q.x), q.y); }
/** Ufer auf dem Land. river, brook: Abstand zum Fluss oder See und zum Bach, half_: halbe Breite des Bachs. */
void rim(vec2 p, float river, float brook, float half_, vec2 run) {
  float slim = brook < river ? clamp(half_ * 0.8, 0.10, 0.5) : 1.0, off = min(river, brook), sandy = gravelAt(p), rough = noise(p * 2.9 + 7.0) - 0.5;
  float wide = slim * mix(0.6, 1.0, smoothstep(2.5, 8.0, u_px)) * (0.35 + 0.75 * noise(p * 0.27 + 9.0) + 0.55 * sandy), q = off / wide + rough * 0.75, ink = max(0.09 * slim, (brook < river ? 0.55 : 1.1) / u_px);
  float cell = 0.55 * mix(0.6, 1.0, slim), row = run.x / cell, k = floor(row), dice = noise(vec2(k * 3.0, 17.0)); // Böschungsstriche, vom Wasser weg
  float tick = run.y > 0.2 ? smoothstep(0.9 / (u_px * cell) + 0.05, 0.05, abs(row - k - 0.5 + 0.3 * (dice - 0.5))) * step(off, wide * (0.55 + 1.1 * dice)) * step(0.3, dice) * (1.0 - sandy) * smoothstep(3.5, 6.0, u_px) : 0.0;
  if (off <= 0.001 || q > 1.0 && tick < 0.5) discard;
  float at = clamp((sheet(p).y - u_box.y) / (u_box.w - u_box.y + ${peak}.0 * u_dir.z), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, 0.0, 0.62); // 0.62: Ufer, wie Wasser, nur ohne Spiegelung
  vec3 dark = mix(u_wet[4], u_ink, 0.80), earth = mix(u_wet[4], u_ink, 0.42 + 0.24 * smoothstep(0.9, 0.1, q)) * (1.0 + 0.22 * rough), sand = u_wet[4] * (0.94 + 0.16 * rough);
  sand = mix(sand, u_wet[3], 0.6 * smoothstep(0.66, 0.74, noise(p * 5.0 + 2.0 * vec2(noise(p * 3.7), noise(p * 3.7 + 40.0)))) * smoothstep(5.0, 9.0, u_px)); // Steine
  vec3 col = mix(mix(earth, sand, max(sandy, 0.25 * smoothstep(0.3, 0.7, q))), dark, max(mix(0.62, 0.9, slim) * smoothstep(ink * 1.5, ink * 0.6, off), tick * 0.75));
  o_col = vec4(mix(col, u_ink, 0.34 * castAt(vec3(p, 0.0))) * gloom(p), 1.0);
}
void main() {
  vec2 p = v_pos.xy;
  float at = clamp((sheet(p).y - u_box.y) / (u_box.w - u_box.y + ${peak}.0 * u_dir.z), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, 0.0, 0.65); // 0.65: Wasser
  if (v_pos.w > 0.5) { // Uferwand: oben Erde und Kies, unten nass
    float down = v_pos.w - 1.0, grit = noise(p * 2.7) - 0.5;
    o_col = vec4(mix(u_wet[3], mix(u_wet[3], u_ink, 0.55), smoothstep(0.1, 0.9, down + grit * 0.7)) * (1.0 + 0.3 * grit), 1.0);
    return;
  }
  vec4 bed = texture(u_shore, ((p - u_tile) * ${FINE}.0 + 1.0) / ${TILE * FINE + 2}.0);
  vec2 run = u_from.y > 0.5 ? texture(u_flow, ((p - u_tile) * 0.5 + 1.0) / ${TILE / 2 + 2}.0).rg + vec2(u_from.x, 0.0) : vec2(0.0);
  if (u_rim > 0.5) { rim(p, bed.b * ${NEAR}.0, bed.a * ${NEAR}.0, bed.g, run); return; }
  float shore = bed.r * ${FAR}.0, whole = 1.0 - bed.g * smoothstep(${FAR * 0.4}, ${FAR * 0.94}, shore);
  float breadth = 6.0;
  if (v_pos.w < -0.001 && bed.b > 0.02) { breadth = -v_pos.w; shore = max(shore - breadth, breadth - abs(v_run.y)); run = vec2(v_run.x, 1.0); } // im Fluss selbst zählt nur dessen Ufer
  vec3 col = waterLook(p, shore, breadth, run, 0.0, u_px, u_time);
  col = mix(col, u_ink, 0.34 * castAt(vec3(p, 0.0))) * mix(1.0, gloom(p), 0.5);
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0) * whole;
}`;
const MASK_FS = `#version 300 es
precision highp float;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
void main() { o_col = o_geo = vec4(0.0); }`;

let worker = null, ready = null, wakeUp = null; // Kacheln mit Ufer, sobald der Hintergrund-Prozess die Gewässer kennt
const fresh = new Map();
/** Gewässer übergeben (hires_layer.js), url: GeoJSON aus hires_worker.js ohne gehobene Bäche. */
export function setBeds(url, all) {
  if (worker) return;
  worker = new Worker(new URL("./bed_worker.js", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }) => {
    if (data.error) console.warn("[water_layer] Wasser bleibt flach:", data.error);
    else if (data.ready) ready = new Set(data.ready);
    else fresh.set(data.key, data);
    wakeUp?.();
  };
  worker.onerror = (e) => console.warn("[water_layer] Hintergrund-Prozess fehlgeschlagen:", e.message);
  worker.postMessage({ url, all });
}

export class WaterPainter {
  constructor(gl, program, peak, wake) {
    const uniforms = (prog, names) => Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(prog, k)]));
    this.prog = program(VS(peak), FS(peak));
    this.u = uniforms(this.prog, ["u_box", "u_dir", "u_shift", "u_tile", "u_shore", "u_flow", "u_from", "u_rim", "u_gloom", "u_px", "u_time", "u_ink", "u_wet", "u_noise", "u_casts", "u_castN", "u_castMap"]);
    this.maskProg = program(VS(peak), MASK_FS);
    this.mu = uniforms(this.maskProg, ["u_box", "u_dir", "u_shift"]);
    wakeUp = wake;
    this.tiles = new Map();
    this.asked = new Set();
    const grid = [], pits = [], rows = TILE / STEP; // kleine Felder: depthOf() kappt am Bildrand, ein großes Rechteck stünde dadurch schief im Raum
    for (let j = 0; j < rows; j++) for (let i = 0; i < rows; i++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) grid.push((i + a) * STEP, (j + b) * STEP, -DEEP, 0);
    this.grid = { ...this.mesh(gl, new Float32Array(grid)), count: grid.length / 4 };
    this.pits = PITS.map(({ box, ring }) => { const first = pits.length / 4; for (const p of ring) pits.push(...p, 0, 0); return { box, fan: [first, ring.length] }; });
    this.pitMesh = this.mesh(gl, new Float32Array(pits));
  }

  mesh(gl, data, size = 4) {
    const vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, size * 4, 0);
    if (size > 4) { gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, size * 4, 16); }
    gl.bindVertexArray(null);
    return { vao, buf };
  }

  load(gl, key, { data, shore, flow, ...rest }) {
    const tex = gl.createTexture(), [i, j] = key.split(",").map(Number);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, shore.side, shore.side, 0, gl.RGBA, gl.UNSIGNED_BYTE, shore.data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    const soft = () => { for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE); };
    soft();
    const run = flow && gl.createTexture();
    if (flow) { gl.bindTexture(gl.TEXTURE_2D, run); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, flow.side, flow.side, 0, gl.RG, gl.FLOAT, flow.data); soft(); }
    this.tiles.set(key, { ...rest, ...this.mesh(gl, data, 6), tex, run, base: flow?.base ?? 0, at: [i * TILE, j * TILE], gloom: [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => gloomAt((i + a) * TILE, (j + b) * TILE)) });
  }

  free(gl, key) {
    const t = this.tiles.get(key);
    gl.deleteVertexArray(t.vao); gl.deleteBuffer(t.buf); gl.deleteTexture(t.tex); if (t.run) gl.deleteTexture(t.run);
    this.tiles.delete(key); this.asked.delete(key);
  }

  /** Wasser im Bild, das schon ein Bett hat: { tiles, pits, length }. px: Bildpunkte je Daten-Pixel. */
  seen(gl, box, dir, px) {
    for (const [key, bed] of fresh) this.load(gl, key, bed);
    fresh.clear();
    const inside = ([x0, y0, x1, y1], more) => { const [a, b] = turn(dir, (x0 + x1) / 2, (y0 + y1) / 2), [w, h] = [(x1 - x0) / 2, (y1 - y0) / 2], [c, s] = dir.map(Math.abs), u = w * c + h * s + more, v = w * s + h * c + more; return a + u > box[0] && a - u < box[2] && b + v > box[1] && b - v < box[3]; };
    const pits = px < SMALL_PIT ? [] : this.pits.filter((p) => inside(p.box, 2)), tiles = [];
    if (ready && px >= SMALL) {
      const corners = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([x, y]) => [box[x] * dir[0] - box[y] * dir[1], box[y] * dir[0] + box[x] * dir[1]]), span = (k, f) => Math.floor(f(...corners.map((p) => p[k])) / TILE);
      const want = [];
      for (let j = span(1, Math.min); j <= span(1, Math.max); j++) for (let i = span(0, Math.min); i <= span(0, Math.max); i++) {
        const key = `${i},${j}`;
        if (!ready.has(key) || !inside([i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE], 8)) continue;
        const t = this.tiles.get(key);
        if (t) { this.tiles.delete(key); this.tiles.set(key, t); tiles.push(t); } else if (!this.asked.has(key)) want.push([key, Math.hypot(...turn(dir, (i + 0.5) * TILE, (j + 0.5) * TILE).map((v, k) => v - (box[k] + box[k + 2]) / 2))]);
      }
      for (const [key] of want.sort((a, b) => a[1] - b[1])) { this.asked.add(key); worker.postMessage({ key }); }
      for (const key of this.tiles.keys()) { if (this.tiles.size <= Math.max(MANY, tiles.length)) break; this.free(gl, key); }
    }
    return { tiles, pits, length: tiles.length + pits.length };
  }

  /** Die Schablone, noch vor dem Gelände. Sie bleibt stehen: Auch Körper mit `pit` brauchen sie. */
  mask(gl, { tiles, pits }, box, dir) {
    gl.enable(gl.STENCIL_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.useProgram(this.maskProg); gl.uniform4f(this.mu.u_box, ...box); gl.uniform3f(this.mu.u_dir, ...dir, lean()); gl.uniform2f(this.mu.u_shift, 0, 0);
    const flip = (bit) => { gl.stencilMask(bit); gl.stencilFunc(gl.ALWAYS, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT); }; // jede zweite Überdeckung hebt sich auf, so entstehen auch Inseln
    for (const t of tiles) {
      gl.bindVertexArray(t.vao);
      for (const fans of t.polys) { // Fluss und Meer dürfen sich überlappen: jede Fläche erst für sich, dann dazu
        flip(DRAFT);
        for (const [first, n] of fans) gl.drawArrays(gl.TRIANGLE_FAN, first, n);
        gl.stencilMask(OPEN | DRAFT); gl.stencilFunc(gl.NOTEQUAL, OPEN, DRAFT); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        gl.drawArrays(gl.TRIANGLES, t.frame, 6);
      }
      if (!t.strips[1]) continue;
      gl.stencilMask(OPEN); gl.stencilFunc(gl.ALWAYS, OPEN, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      gl.drawArrays(gl.TRIANGLES, ...t.strips);
    }
    flip(PIT);
    gl.bindVertexArray(this.pitMesh.vao);
    for (const { fan } of pits) gl.drawArrays(gl.TRIANGLE_FAN, ...fan);
    gl.stencilMask(0xff); gl.colorMask(true, true, true, true);
    gl.bindVertexArray(null);
    gl.disable(gl.STENCIL_TEST);
  }

  /** Ufer und Spiegel. */
  draw(gl, { tiles }, { box, dir, px, style, ink, noise, solids, near }) {
    gl.enable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.stencilFunc(gl.EQUAL, OPEN, OPEN | PIT); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    gl.useProgram(this.prog);
    gl.uniform4f(this.u.u_box, ...box); gl.uniform3f(this.u.u_dir, ...dir, lean());
    gl.uniform1f(this.u.u_px, px); gl.uniform1f(this.u.u_time, (performance.now() / 1000) % 1000);
    gl.uniform3fv(this.u.u_ink, ink); gl.uniform3fv(this.u.u_wet, waterTones(style));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, noise); gl.uniform1i(this.u.u_noise, 1);
    solids.bindCasts(gl, this.u, near);
    for (const t of tiles) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(this.u.u_shore, 0);
      if (t.run) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t.run); } gl.uniform1i(this.u.u_flow, 5); gl.uniform2f(this.u.u_from, t.base, t.run ? 1 : 0);
      gl.uniform2f(this.u.u_tile, ...t.at); gl.uniform4f(this.u.u_gloom, ...t.gloom);
      if (t.polys.length || t.strips[1]) { gl.uniform2f(this.u.u_shift, ...t.at); gl.bindVertexArray(this.grid.vao); gl.drawArrays(gl.TRIANGLES, 0, this.grid.count); }
      gl.uniform2f(this.u.u_shift, 0, 0);
      gl.bindVertexArray(t.vao);
      for (const part of [t.sheets, t.walls]) if (part[1]) gl.drawArrays(gl.TRIANGLES, ...part);
      if (!t.rims[1]) continue;
      gl.uniform1f(this.u.u_rim, 1); gl.stencilFunc(gl.EQUAL, 0, OPEN | PIT); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); // Körper stehen auf dem Ufer, darum merkt es sich keine Tiefe
      gl.drawArrays(gl.TRIANGLES, ...t.rims);
      gl.uniform1f(this.u.u_rim, 0); gl.stencilFunc(gl.EQUAL, OPEN, OPEN | PIT); gl.depthFunc(gl.LESS); gl.depthMask(true);
    }
    gl.bindVertexArray(null);
    gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND);
  }

  remove(gl) {
    wakeUp = null;
    for (const key of [...this.tiles.keys()]) this.free(gl, key);
    for (const m of [this.grid, this.pitMesh]) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.buf); }
    gl.deleteProgram(this.prog); gl.deleteProgram(this.maskProg);
  }
}
