/**
 * Papierkorn (paper_grain.js): legt Körnung und wolkige Lasur über Gelände, Flüsse, Berge und
 * Orte zugleich. Dadurch liegt alles auf demselben Blatt, statt wie aufgeklebt zu wirken.
 * Das Muster hängt an der Karte, nicht am Bildschirm, und endet am Rand des Kartenblatts.
 */

import { appState } from "./bus.js";
import { DIR_GLSL, viewOf, lean } from "./view_dir.js";
import { SHEET } from "./map_table.js";

const LAYER_ID = "paper-grain";
const BEFORE_ID = "battle-marches-line"; // über allem Gezeichneten, unter Heereszügen und Markierungen
const STRENGTH = { papier: 1.0, farbe: 1.0, nacht: 0.7 };

/** Glattes Rauschen 0 bis 1 in GLSL. */
const NOISE = `
float hash(ivec2 p) {
  uint n = uint(p.x + 65536) * 1597334673u ^ uint(p.y + 65536) * 3812015801u;
  n = (n ^ (n >> 15)) * 2246822519u;
  n ^= n >> 13;
  return float(n & 65535u) / 65535.0;
}
float noise(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + ivec2(1, 0)), f.x), mix(hash(i + ivec2(0, 1)), hash(i + ivec2(1, 1)), f.x), f.y);
}`;

/**
 * Dasselbe Rauschen aus einem kleinen Bild, für hires_layer.js: Dort liegen viele Flächen übereinander, und jede
 * müsste es neu ausrechnen. Es wiederholt sich nach 256 Feldern, also weiter, als ein Bildschirm reicht.
 */
export const NOISE_TEX = `
uniform sampler2D u_noise;
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  return texture(u_noise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0).r;
}`;
export function noiseTexture(gl) {
  const data = new Uint8Array(256 * 256);
  let n = 20011;
  for (let i = 0; i < data.length; i++) { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; data[i] = n >>> 24; }
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.REPEAT);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
  return tex;
}

const VS = `#version 300 es
uniform vec4 u_box; // sichtbarer Kartenausschnitt: links, oben, rechts, unten
${DIR_GLSL}
out vec2 v_pos;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  v_pos = unsheet(mix(u_box.xy, u_box.zw, q));
  gl_Position = vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 v_pos;
uniform vec4 u_sheet;
uniform float u_px; // Bildpunkte je Karteneinheit
uniform float u_strength;
out vec4 o_col;
${NOISE}
// Muster mit Wellenlänge w, blendet aus, bevor es feiner als das Pixelraster wird
// (gedreht, sonst zeigt das Rauschen sein Gitter)
float grain(vec2 p, float w, float a) {
  p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p;
  return (noise(p / w) - 0.5) * smoothstep(1.4, 3.5, w * u_px);
}
void main() {
  if (v_pos.x < u_sheet.x || v_pos.y < u_sheet.y || v_pos.x > u_sheet.z || v_pos.y > u_sheet.w) discard;
  float g = 0.10 * grain(v_pos, 70.0, 0.4) + 0.07 * grain(v_pos, 19.0, 1.1) + 0.05 * grain(v_pos, 4.3, 2.0);
  g += 0.07 * grain(v_pos, 1.3, 0.7) + 0.07 * grain(v_pos, 0.83, 1.9) + 0.07 * grain(v_pos, 0.5, 2.7);
  o_col = vec4(vec3(0.5 + 0.5 * g * u_strength), 0.5);
}`;

export function initPaperGrain(map) {
  const layer = {
    id: LAYER_ID,
    type: "custom",
    renderingMode: "2d",
    onAdd(_map, gl) {
      this.prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(this.prog, s);
      }
      gl.linkProgram(this.prog);
      this.u = Object.fromEntries(["u_box", "u_dir", "u_sheet", "u_px", "u_strength"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
      this.vao = gl.createVertexArray();
    },
    onRemove(_map, gl) {
      gl.deleteVertexArray(this.vao);
      gl.deleteProgram(this.prog);
    },
    render(gl) {
      const c = map.getContainer();
      const { s, box, dir } = viewOf(map);
      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      gl.uniform4f(this.u.u_box, ...box);
      gl.uniform3f(this.u.u_dir, ...dir, lean());
      gl.uniform4f(this.u.u_sheet, ...SHEET);
      gl.uniform1f(this.u.u_px, s * (gl.drawingBufferWidth / c.clientWidth));
      gl.uniform1f(this.u.u_strength, STRENGTH[appState.style] ?? 1);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); // 2 · Korn · Bild: 0.5 lässt das Bild, wie es ist
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
  };
  map.on("style.load", () => {
    if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
  });
}
