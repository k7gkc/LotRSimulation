/**
 * Stimmung (mood_layer.js): Licht der Gegend liegt als Ebene in der Karte, unter der Schrift. Nebel, Rauch, Asche, Schnee
 * und Wolkenschatten ziehen auf einer eigenen kleinen Leinwand darüber. So bewegt sich die Luft, ohne dass die Karte
 * selbst neu gezeichnet werden muss. Werte je Gegend: moods.js. Schalter: Ebene "Atmosphäre".
 */

import { appState, bus, EV } from "./bus.js";
import { DIR_GLSL, viewOf, lean } from "./view_dir.js";
import { bakeMoods, FIELD } from "./moods.js";
import { NOISE_TEX, noiseTexture } from "./paper_grain.js";

const LAYER_ID = "mood-light", BEFORE_ID = "paper-grain";
const COARSE = window.matchMedia("(pointer: coarse)").matches, STILL = window.matchMedia("(prefers-reduced-motion: reduce)");
const FPS = COARSE ? 15 : 24, MAX_SIDE = COARSE ? 700 : 1100; // Bildpunkte der langen Seite, Nebel braucht keine Schärfe
/** Wie stark Licht und Luft je Stil wirken. In Papier bleibt nur der Tonwert, bei Nacht ist es schon dunkel. */
const LOOK = { papier: { light: 0.62, gray: 0.88, air: 0.62, night: 0 }, farbe: { light: 1, gray: 0, air: 0.8, night: 0 }, nacht: { light: 0.6, gray: 0, air: 0.6, night: 1 } };
const on = () => appState.layers?.atmosphere !== false && appState.layers?.symbols !== false;

const VS = `#version 300 es
uniform vec4 u_box;
${DIR_GLSL}
out vec2 v_pos;
out vec2 v_up; // aufrecht auf dem Schirm: Flocken fallen immer nach unten
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  v_pos = unsheet(mix(u_box.xy, u_box.zw, q));
  v_up = mix(u_box.xy, u_box.zw, q);
  gl_Position = vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0);
}`;
const FIELD_AT = `vec2(${(FIELD.cell * FIELD.w).toFixed(1)}, ${(FIELD.cell * FIELD.h).toFixed(1)})`;
const LIGHT_FS = `#version 300 es
precision highp float;
in vec2 v_pos;
out vec4 o_col;
${NOISE_TEX}
uniform sampler2D u_light;
uniform vec3 u_look; // Stärke, Anteil Grau, Einblendung
void main() {
  // Der Rand der Gegend franst aus, sonst sähe man die Ellipse
  vec2 p = v_pos + (vec2(noise(v_pos / 26.0), noise(v_pos / 26.0 + 71.0)) - 0.5) * 34.0 + (vec2(noise(v_pos / 8.0 + 9.0), noise(v_pos / 8.0 + 37.0)) - 0.5) * 9.0;
  vec3 c = texture(u_light, p / ${FIELD_AT}).rgb * 2.0 * (255.0 / 256.0) - 1.0;
  c = mix(c, vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(0.94, 1.0, 1.08), u_look.y);
  c *= 0.82 + 0.4 * noise(v_pos / 41.0 + 13.0);
  o_col = vec4(clamp(0.5 + 0.5 * c * u_look.x * u_look.z, 0.0, 1.0), 1.0);
}`;
const AIR_FS = `#version 300 es
precision highp float;
in vec2 v_pos;
in vec2 v_up;
out vec4 o_col;
${NOISE_TEX}
uniform sampler2D u_fog;
uniform sampler2D u_air;
uniform float u_time;
uniform float u_px;    // CSS-Bildpunkte je Daten-Pixel
uniform vec4 u_look;   // Stärke, Anteil Grau, Nacht, Einblendung
uniform vec2 u_mid;    // Kartenmitte, hält die Zahlen klein
/** Flocken, Funken, Staub: je Feld ein Punkt. drift in Bildpunkten je Sekunde, der Takt ist für alle Felder verschieden. */
float specks(vec2 p, float size, vec2 drift, float r, float keep) {
  float lod = log2(max(u_px, 0.01)), k = exp2(floor(lod)), f = 0.0;
  for (int i = 0; i < 2; i++) {
    float scale = i == 0 ? k : k * 2.0, w = i == 0 ? 1.0 - fract(lod) : fract(lod), cell = size / scale;
    vec2 q = p / cell - drift * u_time / size, c = floor(q);
    float a = noise(c + 0.5), b = noise(c + vec2(37.5, 91.5)), n = noise(c + vec2(113.5, 11.5));
    if (n > keep) continue;
    vec2 at = 0.25 + 0.5 * vec2(a, b) + 0.12 * vec2(sin(u_time * 0.7 + a * 40.0), cos(u_time * 0.5 + b * 40.0));
    float d = length(fract(q) - at) * cell * u_px;
    f += w * (1.0 - smoothstep(r * 0.4, r * (0.7 + a), d)) * (0.45 + 0.55 * sin(u_time * (0.6 + b) + a * 50.0));
  }
  return max(f, 0.0);
}
void over(inout vec4 o, vec3 c, float a) { o = vec4(c * a, a) + o * (1.0 - a); }
void main() {
  vec2 warp = (vec2(noise(v_pos / 26.0), noise(v_pos / 26.0 + 71.0)) - 0.5) * 34.0;
  vec4 fog = texture(u_fog, (v_pos + warp) / ${FIELD_AT}), air = texture(u_air, (v_pos + warp) / ${FIELD_AT});
  o_col = vec4(0.0);
  if (fog.a + air.r + air.g + air.b + air.a < 0.01) return;
  float t = u_time;
  if (air.b > 0.01) { // Wolkenschatten, lang gestreckt in Windrichtung
    vec2 w = v_pos - vec2(5.0, 1.6) * t * 0.55;
    float c = noise(w / vec2(74.0, 38.0)) * 0.62 + noise(w / vec2(29.0, 17.0) + 5.0) * 0.38;
    over(o_col, vec3(0.05, 0.08, 0.12), smoothstep(0.52, 0.74, c) * 0.23 * air.b);
  }
  if (fog.a > 0.01) { // Zwei Schwaden, die gegeneinander ziehen
    vec2 a = v_pos - vec2(1.5, 0.35) * t * 0.6, b = v_pos * vec2(0.8, 1.3) + vec2(1.0, -0.25) * t * 0.5;
    float m = noise(a / vec2(34.0, 15.0)) * 0.46 + noise(b / vec2(15.0, 7.0) + 19.0) * 0.32 + noise(a / vec2(6.0, 3.2) + 43.0) * 0.22;
    m = smoothstep(0.34, 0.78, m);
    over(o_col, mix(fog.rgb, fog.rgb * vec3(0.42, 0.48, 0.62), u_look.z), fog.a * (0.1 + 0.72 * m));
  }
  float near = smoothstep(1.2, 3.2, u_px); // Teilchen erst in der Nähe
  vec2 q = v_up - u_mid;
  if (near > 0.0) {
    if (air.r > 0.02) {
      over(o_col, vec3(0.16, 0.14, 0.13), specks(q, 34.0, vec2(9.0, 7.0), 1.7, 0.6) * 0.6 * air.r * near);
      over(o_col, vec3(1.0, 0.5, 0.16), specks(q + 50.0, 74.0, vec2(6.0, -11.0), 1.5, 0.34) * 0.9 * smoothstep(0.5, 1.0, air.r) * near);
    }
    if (air.g > 0.02) over(o_col, vec3(0.97, 0.98, 1.0), clamp(specks(q, 30.0, vec2(17.0, 15.0), 1.7, 0.75) + specks(q + 31.0, 52.0, vec2(26.0, 19.0), 2.4, 0.5), 0.0, 1.0) * 0.85 * air.g * near);
    if (air.a > 0.02) over(o_col, vec3(1.0, 0.9, 0.55), specks(q, 60.0, vec2(3.0, -2.4), 2.0, 0.42) * 0.8 * air.a * near);
  }
  o_col.rgb = mix(o_col.rgb, dot(o_col.rgb, vec3(0.3, 0.59, 0.11)) * vec3(1.05, 0.98, 0.86), u_look.y);
  o_col *= u_look.x * u_look.w;
}`;

function build(gl, fs, names) {
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  return { prog, vao: gl.createVertexArray(), u: Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(prog, k)])) };
}
function fieldTexture(gl, data) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, FIELD.w, FIELD.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
  return tex;
}
function bind(gl, unit, tex, loc) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc, unit); }

export function initMoodLayer(map) {
  const field = bakeMoods(), look = () => LOOK[appState.style] ?? LOOK.farbe;
  /** Sichtbarer Ausschnitt, Maßstab und Einblendung: in der Übersicht zurückhaltend, ab etwa 2x voll. */
  const view = () => {
    const v = viewOf(map);
    return { ...v, fade: 0.5 + 0.5 * Math.min(1, Math.max(0, (v.s - 0.4) / 0.6)) };
  };

  const layer = {
    id: LAYER_ID, type: "custom", renderingMode: "2d",
    onAdd(_map, gl) {
      if (this.prog) return; // Stilwechsel: MapLibre baut die Schichten neu auf, die Grafikkarte behält alles
      Object.assign(this, build(gl, LIGHT_FS, ["u_box", "u_dir", "u_noise", "u_light", "u_look"]));
      this.noise = noiseTexture(gl);
      this.light = fieldTexture(gl, field.light);
    },
    onRemove(_map, gl) { gl.deleteVertexArray(this.vao); gl.deleteProgram(this.prog); this.prog = null; gl.deleteTexture(this.noise); gl.deleteTexture(this.light); },
    render(gl) {
      if (!on()) return;
      const v = view(), l = look();
      gl.useProgram(this.prog); gl.bindVertexArray(this.vao);
      gl.uniform4f(this.u.u_box, ...v.box); gl.uniform3f(this.u.u_dir, ...v.dir, lean());
      gl.uniform3f(this.u.u_look, l.light, l.gray, v.fade);
      bind(gl, 0, this.light, this.u.u_light); bind(gl, 1, this.noise, this.u.u_noise);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.DST_COLOR, gl.SRC_COLOR, gl.ZERO, gl.ONE); // 0.5 lässt das Bild, wie es ist
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
  };
  const attach = () => { if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID); map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined); };
  map.on("style.load", attach);

  // Leinwand für alles, was zieht
  const fx = document.getElementById("fx-canvas"), canvas = document.createElement("canvas");
  canvas.id = "mood-canvas";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "3" });
  if (!fx) return;
  fx.before(canvas);
  let gl, air, noise, fog, specks, last = 0, clock = 0;
  const setup = () => {
    gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) return;
    air = build(gl, AIR_FS, ["u_box", "u_dir", "u_noise", "u_fog", "u_air", "u_time", "u_px", "u_look", "u_mid"]);
    noise = noiseTexture(gl); fog = fieldTexture(gl, field.fog); specks = fieldTexture(gl, field.air);
  };
  const draw = () => {
    if (!gl || gl.isContextLost()) return;
    const show = on();
    canvas.style.display = show ? "" : "none";
    if (!show) return;
    const v = view(), l = look(), k = Math.min(1, MAX_SIDE / Math.max(v.w, v.h)), w = Math.max(1, Math.round(v.w * k)), h = Math.max(1, Math.round(v.h * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.useProgram(air.prog); gl.bindVertexArray(air.vao);
    gl.uniform4f(air.u.u_box, ...v.box); gl.uniform3f(air.u.u_dir, ...v.dir, lean());
    gl.uniform1f(air.u.u_time, clock);
    gl.uniform1f(air.u.u_px, v.s);
    gl.uniform4f(air.u.u_look, l.air, l.gray, l.night, v.fade);
    gl.uniform2f(air.u.u_mid, 4096, 2816);
    bind(gl, 0, fog, air.u.u_fog); bind(gl, 1, noise, air.u.u_noise); bind(gl, 2, specks, air.u.u_air);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (document.hidden || STILL.matches || now - last < 1000 / FPS - 2) return;
    clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (on()) draw();
  };
  try { setup(); } catch (err) { gl = null; console.warn("[mood_layer] Luft bleibt klar:", err.message); }
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => { setup(); draw(); });
  map.on("render", draw); // beim Schieben im selben Takt wie die Karte
  bus.on(EV.LAYER_CHANGE, () => { draw(); map.triggerRepaint(); });
  requestAnimationFrame(tick);
}
