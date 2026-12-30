/**
 * Boden (ground_layer.js): flache Wellen mit Licht von links oben, Gras in Büscheln und lose Federstriche. Liegt unter
 * Flüssen, Wegen und allen Zeichnungen. Wo Gras wächst, sagt die Farbe des Untergrundbilds im Farbstil: nicht in Mordor,
 * in der Wüste oder im Schnee, spärlich in der Steppe.
 */

import { appState } from "./bus.js";
import { cssPxPerDataUnit, DATA_H, DATA_PER_WORLD, DATA_W, lngLatToData } from "./proj.js";
import { DIR_GLSL, viewOf, lean } from "./view_dir.js";
import { FINE_GLSL } from "./hires_fine.js";
import { NOISE_TEX, noiseTexture } from "./paper_grain.js";

const LAYER_ID = "fine-ground", BEFORE_ID = "bank-damp";
/** Vier Kacheln des Untergrundbilds decken die ganze Karte: Zoomstufe, erste Kachel, Pixel je Kachel. */
const LAND = { z: 3, first: 3, px: 512 };
const LAND_SPAN = (2 * DATA_PER_WORLD) / 2 ** LAND.z;
const LAND_AT = [DATA_W, DATA_H].map((d) => (LAND.first * DATA_PER_WORLD) / 2 ** LAND.z - (DATA_PER_WORLD - d) / 2);

async function landImage() {
  const canvas = new OffscreenCanvas(LAND.px * 2, LAND.px * 2), ctx = canvas.getContext("2d");
  await Promise.all([0, 1, 2, 3].map(async (n) => {
    const i = n % 2, j = n >> 1, res = await fetch(`/base/farbe/${LAND.z}/${LAND.first + i}/${LAND.first + j}.jpg`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    ctx.drawImage(await createImageBitmap(await res.blob()), i * LAND.px, j * LAND.px);
  }));
  return canvas;
}

const VS = `#version 300 es
uniform vec4 u_box;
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
out vec4 o_col;
${NOISE_TEX}
${FINE_GLSL}
${DIR_GLSL}
uniform sampler2D u_land;
uniform float u_fade;
uniform float u_night;
float land(vec2 p) { return noise(p / 23.0) + 0.5 * noise(p.yx / 9.7 + 31.0) + 0.22 * noise(p / 4.1 + 7.0); }
float blade(vec2 p, vec2 a, vec2 b, float w) {
  vec2 d = b - a;
  float t = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0);
  return 1.0 - smoothstep(0.0, 1.2 / u_px, length(p - a - d * t) - w * (1.0 - t));
}
// Ein Grasbüschel je Feld, wo der Boden es hergibt. Jede Reihe ist verschoben, sonst sähe man das Raster.
// Das Raster liegt fest auf der Karte, nur die Halme richten sich zum Betrachter auf: So bleibt jedes Büschel beim Drehen
// an seinem Platz. Der Fuß sitzt nahe der Feldmitte, damit die Halme in jeder Richtung im Feld bleiben und das eigene reicht.
const mat2 PLAIN = mat2(1.0), SLANT = mat2(0.86, 0.51, -0.51, 0.86); // zweites Raster schräg dazu, sonst sähe man Reihen
float grass(vec2 at, mat2 grid, float cell, float need) {
  vec2 p = grid * at;
  p.x += noise(vec2(floor(p.y / cell), 17.0)) * cell * 9.0;
  vec2 c = floor(p / cell);
  float r = noise(c), s = noise(c + vec2(57.0, 113.0)), t = noise(c + vec2(131.0, 41.0));
  vec2 foot = (c + vec2(0.36 + 0.28 * r, 0.36 + 0.28 * s)) * cell;
  if (noise(foot / 15.0 + 3.0) * 0.8 + noise(foot / 4.0) * 0.35 + t * 0.3 < need) return 0.0;
  float h = cell * (0.16 + 0.20 * t), w = 0.018 * cell, lean = (s - 0.5) * 0.5;
  vec2 q = sheet((p - foot) * grid);
  float g = max(blade(q, vec2(0.0), vec2(lean, -1.0) * h, w), max(blade(q, vec2(0.08, 0.0) * h, vec2(0.36 + lean, -0.7 - 0.2 * r) * h, w), blade(q, vec2(-0.1, 0.0) * h, vec2(-0.42 + lean, -0.6 - 0.2 * t) * h, w)));
  return g * smoothstep(8.0, 22.0, cell * u_px) * (0.35 + 0.65 * r);
}
// Kiesel und Erdkrumen, erst ganz nah zu sehen: ein Korn je Feld, oben hell, unten dunkel
float pebble(vec2 p, float cell) {
  p.x += noise(vec2(floor(p.y / cell), 29.0)) * cell * 7.0;
  vec2 c = floor(p / cell);
  float r = noise(c + vec2(19.0, 83.0)), s = noise(c + vec2(71.0, 7.0));
  vec2 mid = (c + vec2(0.3 + 0.4 * r, 0.3 + 0.4 * s)) * cell;
  if (noise(mid / 9.0 + 23.0) * 0.7 + s * 0.5 < 0.72) return 0.0;
  vec2 q = sheet(p - mid) / (cell * (0.09 + 0.1 * r));
  q.y *= 1.5;
  return (1.0 - smoothstep(0.75, 1.15, length(q))) * (-0.25 - q.y) * smoothstep(9.0, 18.0, cell * u_px);
}
void main() {
  vec3 col = texture(u_land, (v_pos - vec2(${LAND_AT.map((v) => v.toFixed(1)).join(", ")})) / ${LAND_SPAN.toFixed(1)}).rgb;
  float lum = dot(col, vec3(0.3, 0.59, 0.11)), dg = col.g - col.r;
  float meadow = smoothstep(-0.14, -0.02, dg) * smoothstep(0.22, 0.36, lum) * (1.0 - smoothstep(0.52, 0.66, col.b));
  float lush = smoothstep(-0.02, 0.08, dg) * meadow;
  float e = 1.1, h = land(v_pos), slope = (land(v_pos + vec2(e, e * 0.8)) - h) / e;       // positiv: Hang schaut zum Licht
  float shade = clamp(slope * 1.3, -0.15, 0.11);
  float strokes = smoothstep(0.035, 0.12, -slope) * hatch(v_pos, 0.62, 0.9, 0.07) * 0.13;
  float tufts = meadow < 0.05 ? 0.0 : max(grass(v_pos, PLAIN, 1.8, 1.00 - 0.26 * meadow), grass(v_pos + 40.3, SLANT, 2.9, 1.06 - 0.24 * meadow)) * 0.3;
  tufts = max(tufts, meadow < 0.05 ? 0.0 : grass(v_pos + 11.7, PLAIN, 1.0, 0.96 - 0.3 * meadow) * 0.2);                 // kurzer Rasen, nur ganz nah
  float grit = pebble(v_pos, 1.1) * mix(0.16, 0.09, meadow);
  float fleck = (noise(v_pos * 1.7) - 0.5) * 0.05 + (noise(v_pos * 0.31 + 11.0) - 0.5) * 0.06;
  vec3 warm = (vec3(0.03, 0.004, -0.03) * (noise(v_pos / 17.0 + 5.0) - 0.45) * 2.0 - vec3(0.004, 0.026, 0.012) * lush) * meadow; // trockene und saftige Stellen
  // Bei Nacht ist der Boden fast schwarz: Wellen kräftiger, Gras fängt Mondlicht statt Schatten zu werfen
  float calm = mix(0.42, 1.0, meadow);                                                    // Sand, Schnee und Asche liegen glatter
  float relief = calm * mix(shade + fleck - strokes - tufts + grit, (shade + fleck) * 2.6 - strokes + tufts * 0.8 + grit, u_night);
  o_col = vec4(clamp(vec3(0.5) + (vec3(relief) * 0.5 + warm) * u_fade, 0.0, 1.0), 0.5);
}`;

function landTexture(gl, image) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
  return tex;
}

export function initGroundLayer(map) {
  let land = null;
  landImage().then((image) => { land = image; map.triggerRepaint(); }).catch((err) => console.warn("[ground_layer] Boden bleibt glatt:", err.message));
  const layer = {
    id: LAYER_ID, type: "custom", renderingMode: "2d",
    onAdd(_map, gl) {
      if (this.prog) return; // Stilwechsel: MapLibre baut die Schichten neu auf, die Grafikkarte behält alles
      this.prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(this.prog, s);
      }
      gl.linkProgram(this.prog);
      this.u = Object.fromEntries(["u_box", "u_dir", "u_px", "u_fade", "u_noise", "u_land", "u_night"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
      this.vao = gl.createVertexArray();
      this.noise = noiseTexture(gl);
    },
    onRemove(_map, gl) { gl.deleteVertexArray(this.vao); gl.deleteProgram(this.prog); this.prog = null; gl.deleteTexture(this.noise); gl.deleteTexture(this.land); this.land = null; },
    render(gl) {
      const s = cssPxPerDataUnit(map.getZoom()), fade = Math.min(1, Math.max(0, (s - 0.75) / 0.6));
      if (!fade || !land) return;
      this.land ??= landTexture(gl, land);
      const c = map.getContainer(), { box, dir } = viewOf(map);
      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      gl.uniform4f(this.u.u_box, ...box);
      gl.uniform3f(this.u.u_dir, ...dir, lean());
      gl.uniform1f(this.u.u_px, s * (gl.drawingBufferWidth / c.clientWidth));
      gl.uniform1f(this.u.u_fade, fade);
      gl.uniform1f(this.u.u_night, appState.style === "nacht" ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.land);
      gl.uniform1i(this.u.u_land, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.noise);
      gl.uniform1i(this.u.u_noise, 1);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); // 0.5 lässt das Bild, wie es ist
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
  };
  map.on("style.load", () => {
    if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
  });
}
