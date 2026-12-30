/**
 * Heere als Körper (army_layer.js): Aus der Nähe stehen die Krieger aus solid_army.js im selben Zwischenbild wie Berge, Orte und
 * Reisende (relief_layer.js). Ein Hang oder Haus davor verdeckt sie also von selbst. Wer wo steht, sagt musterArmies() in
 * armies.js. Jeder Krieger ist eine Zeile Zahlen, gezeichnet wird je Modell auf einmal. Die Beine bewegt die Grafikkarte.
 */

import { musterArmies } from "./armies.js";
import { ARMY_POINT, buildTrooper, crewSize, shadeOf } from "./solid_army.js";
import { DEPTH_GLSL } from "./solid_layer.js";
import { DIR_GLSL, lean, turn } from "./view_dir.js";

const ROW = 12; // Zahlen je Krieger
const VS = (peak) => `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_n;
layout(location = 2) in vec3 a_col;
layout(location = 3) in float a_leg;
layout(location = 4) in vec4 i_at;   // Fuß auf der Karte, Höhe des Bodens, Größe
layout(location = 5) in vec4 i_way;  // Blickrichtung, Schritt, Weite des Schritts, umgefallen
layout(location = 6) in vec4 i_look; // Helligkeit, sichtbar, Geist, Halbmesser des Schattens
uniform vec4 u_box;
uniform vec2 u_kind; // Höhe der Hüfte, 1: Schatten
${DIR_GLSL}
${DEPTH_GLSL}
out vec3 v_n;
out vec3 v_col;
out vec3 v_look;
out float v_ground;
out float v_high;
void main() {
  vec3 q = a_pos, n = a_n;
  if (u_kind.y > 0.5) { q *= i_look.w; q.x += 0.12; q.z = 0.03; }
  else {
    float swing = sin(i_way.y + a_leg * 3.14159) * 0.62 * i_way.z, down = u_kind.x - q.z;
    if (a_leg > 0.5 && down > 0.0) { q.x += sin(swing) * down; q.z = u_kind.x - cos(swing) * down; }
    q.z += abs(cos(i_way.y)) * 0.05 * i_way.z;
    float c = cos(i_way.w * 1.45), s = sin(i_way.w * 1.45); // gefallen: liegt auf der Seite
    q.yz = vec2(q.y * c - q.z * s, q.y * s + q.z * c); n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c);
    q.z = max(q.z, 0.0);
  }
  mat2 m = mat2(cos(i_way.x), sin(i_way.x), -sin(i_way.x), cos(i_way.x));
  vec3 p = vec3(i_at.xy + m * q.xy * i_at.w, i_at.z + q.z * i_at.w);
  vec2 g = sheet(p.xy), e = (g - vec2(0.0, p.z * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(e.x * 2.0 - 1.0, 1.0 - e.y * 2.0, depthOf(g.y + 0.35 + 0.25 * i_at.w, u_box, ${peak}.0 * u_dir.z), 1.0);
  v_n = vec3(m * n.xy, n.z); v_col = a_col; v_look = i_look.xyz; v_ground = g.y; v_high = q.z * i_at.w;
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec3 v_n;
in vec3 v_col;
in vec3 v_look;
in float v_ground;
in float v_high;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform vec3 u_ink;
uniform vec2 u_look; // Nacht, Papier
uniform vec2 u_kind;
${DIR_GLSL}
float speck(vec2 p) { return fract(52.9829189 * fract(dot(floor(p), vec2(0.06711056, 0.00583715)))); }
void main() {
  if (u_kind.y > 0.5) { o_col = vec4(u_ink, 1.0) * 0.36 * v_col.r * v_look.y * (1.0 - v_look.z); o_geo = vec4(0.0); return; }
  if (v_look.y * mix(1.0, 0.82, v_look.z) < speck(gl_FragCoord.xy)) discard; // blendet als Körnung ein und aus
  vec3 n = normalize(v_n); n = dot(n, vec3(vec2(-u_dir.y, u_dir.x) * u_dir.z, 1.0)) < 0.0 ? -n : n;
  float sun = dot(n, normalize(vec3(-0.80, 0.20, 0.56)));
  vec3 col = v_col * v_look.x * mix(0.58, 1.06, smoothstep(-0.25, 0.35, sun)) + vec3(1.0, 0.92, 0.78) * 0.14 * smoothstep(0.5, 0.85, sun);
  float lum = dot(col, vec3(0.3, 0.59, 0.11));
  col = mix(col, vec3(0.50, 0.78, 0.62) * (0.45 + lum * 0.9), v_look.z * 0.85);
  col = mix(col, lum * vec3(1.12, 0.98, 0.78), u_look.y * 0.55);
  col = mix(col, lum * vec3(0.60, 0.70, 0.94) + col * 0.2, u_look.x * 0.6);
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0);
  float at = clamp((v_ground - u_box.y) / (u_box.w - u_box.y + ${peak}.0 * u_dir.z), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(v_high / 32.0, 0.0, 1.0), 0.86); // wie die Schar der Reisenden
}`;

function shade() {
  const out = [], n = 10, put = (r, e, a) => out.push(Math.cos(e) * r, Math.sin(e) * r, 0, 0, 0, 1, a, a, a, 0);
  for (let i = 0; i < n; i++) { const e = (i / n) * Math.PI * 2, f = ((i + 1) / n) * Math.PI * 2; put(0, e, 1); put(1, e, 0); put(1, f, 0); }
  return new Float32Array(out);
}

export class ArmyPainter {
  constructor(gl, program, peak, wake) {
    this.wake = wake;
    this.prog = program(VS(peak), FS(peak));
    this.u = Object.fromEntries(["u_box", "u_dir", "u_ink", "u_look", "u_kind"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
    this.rows = gl.createBuffer();
    this.models = new Map();
    this.flat = this.load(gl, shade(), 0);
  }

  load(gl, verts, hip) {
    const vao = gl.createVertexArray(), buf = gl.createBuffer(), size = ARMY_POINT * 4;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i < 3 ? 3 : 1, gl.FLOAT, false, size, i * 12); }
    for (let i = 4; i < 7; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null);
    return { vao, buf, hip, count: verts.length / ARMY_POINT };
  }

  model(gl, key) {
    if (!this.models.has(key)) { const [kind, i] = key.split("~"), { verts, hip } = buildTrooper(kind, Number(i)); this.models.set(key, this.load(gl, verts, hip)); }
    return this.models.get(key);
  }

  /** Krieger im Bild, nach Modellen geordnet. */
  seen(map, box, dir) {
    const muster = musterArmies(map);
    if (!muster?.solid) return [];
    const groups = new Map();
    for (const u of muster.units) {
      const [a, b] = turn(dir, u.wx, u.wy), far = 6 * u.high;
      if (u.alpha <= 0.02 || a < box[0] - far || a > box[2] + far || b < box[1] - far || b > box[3] + far + u.z * lean()) continue;
      const [kind, who] = u.kind.split("~"), key = `${kind}~${Number(who) % crewSize(kind)}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(u.wx, u.wy, u.z, u.high, u.angle, u.phase, u.gait, u.lie, u.shade, Math.min(1, u.alpha), kind.startsWith("dead") ? 1 : 0, shadeOf(kind));
    }
    if (muster.moving) this.wake?.();
    return [...groups];
  }

  draw(gl, groups, { box, dir, style, ink }) {
    const u = this.u, all = new Float32Array(groups.reduce((n, [, rows]) => n + rows.length, 0));
    let at = 0;
    for (const [, rows] of groups) { all.set(rows, at); at += rows.length; }
    gl.useProgram(this.prog);
    gl.uniform4f(u.u_box, ...box);
    gl.uniform3f(u.u_dir, ...dir, lean());
    gl.uniform3fv(u.u_ink, ink);
    gl.uniform2f(u.u_look, style === "nacht" ? 1 : 0, style === "papier" ? 1 : 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.rows);
    gl.bufferData(gl.ARRAY_BUFFER, all, gl.STREAM_DRAW);
    const from = (model, first, count) => { // jede Zeichnung liest ihre Zeilen ab der ersten
      gl.bindVertexArray(model.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.rows);
      for (let i = 0; i < 3; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, ROW * 4, (first * ROW + i * 4) * 4);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, model.count, count);
    };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform2f(u.u_kind, 0, 1);
    from(this.flat, 0, all.length / ROW);
    gl.disable(gl.BLEND); gl.depthMask(true);
    let first = 0;
    for (const [key, rows] of groups) {
      const model = this.model(gl, key), count = rows.length / ROW;
      gl.uniform2f(u.u_kind, model.hip, 0);
      from(model, first, count);
      first += count;
    }
    gl.bindVertexArray(null);
  }
}
