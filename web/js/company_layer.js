/**
 * Reisende als Körper (company_layer.js): Aus der Nähe weicht das Zeichen einer Gruppe einer kleinen Schar im Gelände. Sie
 * kommt in dasselbe Zwischenbild wie Berge und Orte (relief_layer.js), steht also hinter einem Hang und vor dem Haus dahinter.
 * routes_follow.js meldet, wer wo ist. Auf dem Bildschirm bleibt die Schar etwa gleich groß, der Weg zeigt, wohin sie sieht.
 */

import { waveAt, groundAt, coveredAt } from "./army_ground.js";
import { appState } from "./bus.js";
import { cssPxPerDataUnit } from "./proj.js";
import { buildCompany, buildReach, hasCompany, POINT, stageOf } from "./solid_company.js";
import { PHONE } from "./device.js";
import { DEPTH_GLSL } from "./solid_layer.js";
import { SITES } from "./solid_sites.js";
import { DIR_GLSL, lean, turn } from "./view_dir.js";

/** Zoom der Karte: Hier beginnt der Wechsel vom Zeichen zur Schar, dort ist er fertig (4-fach und knapp 5-fach). */
export const COMPANY_ZOOM = [6.95, 7.2];
const TALL = [[7, 15], [7.5, 17], [9.6, 29]].map(([z, s]) => [z, s * (PHONE ? 0.58 : 1)]); // Menschenhöhe in Bildpunkten je Zoom
const smooth = (u) => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
const tallAt = (zoom) => { const [[a, s], [b, t]] = zoom < TALL[1][0] ? TALL : TALL.slice(1), k = Math.max(0, Math.min(1, (zoom - a) / (b - a))); return s + (t - s) * k; };

/** Wege unter der Erde: Dort sieht man niemanden, das Zeichen bleibt. Moria und die Pfade der Toten. */
const UNDER = [[3643, 1294, 3696, 1314], [3658, 1741, 3690, 1789]];
const TOWNS = Object.values(SITES).filter((s) => s.at && s.clear);
/** Mitten in einem Ort stünde die Schar in den Häusern: Sie wartet davor, auf der Südseite. */
function outside(x, y, afloat) {
  if (afloat) return [x, y];
  let best = null;
  for (const { at, clear } of TOWNS) { const d = Math.hypot(x - at[0], y - at[1]); if (d < clear * 0.8 && (!best || d < best.d)) best = { d, at, clear }; }
  return best ? [x + (best.at[0] - x) * 0.5, best.at[1] + best.clear * 1.1] : [x, y];
}

let shown = [];                // { id, token, day, x, y, z, i, of, follow, way }
/** Kreise auf der Karte, in denen gerade eine Schar steht: [x, y, Halbmesser]. Das Heer lässt ihr diesen Platz (armies.js). */
export function companySpots(zoom) {
  if (!appState.relief || zoom < COMPANY_ZOOM[0]) return [];
  const size = tallAt(zoom) / cssPxPerDataUnit(zoom), wide = new Map();
  for (const c of shown) { const key = `${c.x},${c.y}`, r = buildReach(c.token, c.day) * size * 0.8, w = wide.get(key); if (w) w[2] = Math.max(w[2], r * Math.min(1.8, c.of * 0.7)); else wide.set(key, [c.x, c.y, r]); }
  return [...wide.values()];
}
const heading = new Map();     // Gruppe -> { x, y, angle, at }: Blickrichtung aus dem letzten Schritt

/**
 * groups: Runden aus map_groups.js, je { x, y, list }. Gibt die Kennungen zurück, die als Schar stehen. Ihr Zeichen weicht.
 * Ohne Gelände oder unter der Erde bleibt alles beim Zeichen.
 */
export function placeCompanies(groups, day, dir) {
  const next = [], out = new Set();
  if (appState.relief) for (const g of groups) {
    if (UNDER.some(([a, b, c, d]) => g.x > a && g.x < c && g.y > b && g.y < d)) continue;
    const afloat = g.list.some((m) => m.id === "corsair_fleet"), [x, y] = outside(g.x, g.y, afloat), z = Math.max(waveAt(x, y), x === g.x && y === g.y ? 0 : groundAt(x, y));
    if (coveredAt(x, y, z, dir) > 2.5) continue; // ganz hinter einem Berg
    const token = (m) => m.props.sprite.replace("seal_", ""), ready = g.list.filter((m) => m.active && hasCompany(token(m))), sails = ready.find((m) => m.allied && m.id === "corsair_fleet");
    if (sails) for (const m of ready) out.add(m.id); // Aragorn und die Seinen sind an Bord
    const able = sails ? [sails] : ready, led = g.list.some((m) => m.props.isFollow);
    able.sort((a, b) => Number(b.props.isFollow) - Number(a.props.isFollow));
    able.forEach((m, i) => { out.add(m.id); next.push({ id: m.id, token: token(m), day, x, y, z, i, of: able.length, follow: sails ? led : Boolean(m.props.isFollow), way: m.way }); });
  }
  for (const c of next) {
    const h = heading.get(c.id), step = h ? Math.hypot(c.x - h.x, c.y - h.y) : 0;
    if (!h || step > 6) heading.set(c.id, { x: c.x, y: c.y, angle: c.way ? Math.atan2(c.way[1], c.way[0]) : Math.PI / 2 - 0.5, at: 0 }); // steht: sieht nach Süden, zum Betrachter, ein Schiff liegt längs im Strom
    else if (step > 0.02) Object.assign(h, { x: c.x, y: c.y, angle: Math.atan2(c.y - h.y, c.x - h.x), at: performance.now() });
  }
  shown = next;
  return out;
}

const VS = (peak) => `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_n;
layout(location = 2) in vec3 a_col;
uniform vec4 u_box;
uniform vec4 u_at;   // Fuß auf der Karte, Höhe des Bodens, Größe
uniform vec2 u_turn; // Blickrichtung der Schar
${DIR_GLSL}
${DEPTH_GLSL}
out vec3 v_n;
out vec3 v_col;
out float v_ground;
out float v_high;
void main() {
  mat2 m = mat2(u_turn.x, u_turn.y, -u_turn.y, u_turn.x);
  vec3 p = vec3(u_at.xy + m * a_pos.xy * u_at.w, u_at.z + a_pos.z * u_at.w);
  vec2 s = sheet(p.xy), c = (s - vec2(0.0, p.z * u_dir.z) - u_box.xy) / (u_box.zw - u_box.xy);
  gl_Position = vec4(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, depthOf(s.y + 0.35 + 0.25 * u_at.w, u_box, ${peak}.0 * u_dir.z), 1.0);
  v_n = vec3(m * a_n.xy, a_n.z); v_col = a_col; v_ground = s.y; v_high = a_pos.z * u_at.w;
}`;
const FS = (peak) => `#version 300 es
precision highp float;
in vec3 v_n;
in vec3 v_col;
in float v_ground;
in float v_high;
layout(location = 0) out vec4 o_col;
layout(location = 1) out vec4 o_geo;
uniform vec4 u_box;
uniform vec3 u_ink;
uniform vec2 u_look; // Nacht, Papier
uniform vec4 u_flat; // Farbe und Stärke einer Fläche am Boden, 0: Körper
${DIR_GLSL}
void main() {
  if (u_flat.a > 0.0) { // Schatten und Kreis unter der Schar
    o_col = vec4(u_flat.rgb, 1.0) * u_flat.a * v_col.r; o_geo = vec4(0.0);
    return;
  }
  vec3 n = normalize(v_n); n = dot(n, vec3(vec2(-u_dir.y, u_dir.x) * u_dir.z, 1.0)) < 0.0 ? -n : n;
  float sun = dot(n, normalize(vec3(-0.80, 0.20, 0.56)));
  vec3 col = v_col * mix(0.52, 1.0, smoothstep(-0.25, 0.35, sun)) + vec3(1.0, 0.92, 0.78) * 0.12 * smoothstep(0.5, 0.85, sun);
  float lum = dot(col, vec3(0.3, 0.59, 0.11));
  col = mix(col, lum * vec3(1.12, 0.98, 0.78), u_look.y * 0.55);
  col = mix(col, lum * vec3(0.52, 0.60, 0.82) + col * 0.14, u_look.x * 0.7);
  o_col = vec4(clamp(col, 0.0, 1.0), 1.0);
  float at = clamp((v_ground - u_box.y) / (u_box.w - u_box.y + ${peak}.0 * u_dir.z), 0.0, 1.0) * 65535.0;
  o_geo = vec4(floor(at / 256.0) / 255.0, mod(floor(at), 256.0) / 255.0, clamp(v_high / 32.0, 0.0, 1.0), 0.86); // 0.86: Schar, sie liegt auch über den Linien der Wege
}`;

/** Kreis und Schatten: Scheiben in der Ebene, die Farbe trägt die Stärke. */
function flats() {
  const out = [], n = 28, put = (r, e, a) => out.push(Math.cos(e) * r, Math.sin(e) * r, 0.02, 0, 0, 1, a, a, a);
  const band = (r0, a0, r1, a1) => { for (let i = 0; i < n; i++) { const e = (i / n) * Math.PI * 2, f = ((i + 1) / n) * Math.PI * 2; put(r0, e, a0); put(r0, f, a0); put(r1, f, a1); put(r0, e, a0); put(r1, f, a1); put(r1, e, a1); } };
  band(0, 1, 0.6, 0.8); band(0.6, 0.8, 1, 0);
  const shade = out.length / POINT;
  band(0.86, 0, 0.92, 1); band(0.92, 1, 0.97, 1); band(0.97, 1, 1.02, 0);
  return { verts: new Float32Array(out), shade, ring: out.length / POINT - shade };
}

export class CompanyPainter {
  constructor(gl, program, peak, wake) {
    this.wake = wake;
    this.prog = program(VS(peak), FS(peak));
    this.u = Object.fromEntries(["u_box", "u_dir", "u_at", "u_turn", "u_ink", "u_look", "u_flat"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
    this.models = new Map();
    const { verts, shade, ring } = flats();
    this.flat = { ...this.load(gl, verts), shade, ring };
  }

  load(gl, verts) {
    const vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, POINT * 4, i * 12); }
    gl.bindVertexArray(null);
    return { vao, count: verts.length / POINT };
  }

  model(gl, { token, day }) {
    const key = `${token}${stageOf(token, day)}`;
    if (!this.models.has(key)) { const { verts, reach } = buildCompany(token, day); this.models.set(key, { ...this.load(gl, verts), reach }); }
    return this.models.get(key);
  }

  /** Scharen im Bild, von hinten nach vorn. */
  seen(gl, box, dir, zoom) {
    if (zoom < COMPANY_ZOOM[0] || !shown.length) return [];
    const size = (tallAt(zoom) * smooth((zoom - COMPANY_ZOOM[0]) / (COMPANY_ZOOM[1] - COMPANY_ZOOM[0]) + 0.25)) / cssPxPerDataUnit(zoom);
    const list = shown.map((c) => ({ ...c, size, model: this.model(gl, c) })), wide = new Map();
    // Wer zusammen steht, reiht sich auf: abwechselnd rechts und links, jeder Zweite eine Reihe weiter hinten. Quer zum Blick, nicht zur Karte
    for (const c of list) {
      const key = `${c.x},${c.y}`, w = wide.get(key) ?? { left: 0, right: 0 }, r = c.model.reach * size, side = c.i % 2 ? -1 : 1;
      wide.set(key, w);
      let u = 0;
      if (!c.i) w.left = w.right = r; else if (side > 0) { u = w.right + r; w.right += 2 * r; } else { u = -w.left - r; w.left += 2 * r; }
      const v = c.i ? -0.5 * size : 0; // die gezeigte Gruppe steht vorn
      c.x += dir[0] * u - dir[1] * v; c.y += dir[1] * u + dir[0] * v;
    }
    return list.filter((c) => { const [a, b] = turn(dir, c.x, c.y), far = 4 * size; return a > box[0] - far && a < box[2] + far && b > box[1] - far && b < box[3] + far; }).sort((p, q) => turn(dir, p.x, p.y)[1] - turn(dir, q.x, q.y)[1]);
  }

  draw(gl, list, { box, dir, style, ink }) {
    const u = this.u, now = performance.now();
    gl.useProgram(this.prog);
    gl.uniform4f(u.u_box, ...box);
    gl.uniform3f(u.u_dir, ...dir, lean());
    gl.uniform3fv(u.u_ink, ink);
    gl.uniform2f(u.u_look, style === "nacht" ? 1 : 0, style === "papier" ? 1 : 0);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.bindVertexArray(this.flat.vao);
    gl.uniform2f(u.u_turn, 1, 0);
    for (const c of list) {
      const r = c.model.reach * c.size;
      gl.uniform4f(u.u_at, c.x + 0.22 * c.size, c.y + 0.08 * c.size, c.z, r * 1.02);
      gl.uniform4f(u.u_flat, ...ink, 0.34);
      gl.drawArrays(gl.TRIANGLES, 0, this.flat.shade);
      if (!c.follow) continue;
      gl.uniform4f(u.u_at, c.x, c.y, c.z, r * 1.12);
      gl.uniform4f(u.u_flat, 1.0, 0.82, 0.42, 0.85);
      gl.drawArrays(gl.TRIANGLES, this.flat.shade, this.flat.ring);
    }
    gl.disable(gl.BLEND); gl.depthMask(true);
    gl.uniform4f(u.u_flat, 0, 0, 0, 0);
    let moving = false;
    for (const c of list) {
      const h = heading.get(c.id), walks = h && now - h.at < 250, bob = walks ? Math.abs(Math.sin(now / 170 + c.i)) * 0.05 * c.size : 0;
      moving ||= walks;
      gl.bindVertexArray(c.model.vao);
      gl.uniform4f(u.u_at, c.x, c.y, c.z + bob, c.size);
      gl.uniform2f(u.u_turn, Math.cos(h?.angle ?? 1.2), Math.sin(h?.angle ?? 1.2));
      gl.drawArrays(gl.TRIANGLES, 0, c.model.count);
    }
    gl.bindVertexArray(null);
    if (moving) this.wake?.();
  }
}
