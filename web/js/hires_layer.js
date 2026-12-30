/**
 * Bindet die Vektor-Kunst in die Karte ein: fragt beim Hintergrund-Prozess (hires_worker.js) den
 * sichtbaren Ausschnitt plus Rand an und zeichnet die fertigen Dreiecke in einer eigenen WebGL-Ebene.
 * Ein neuer Ausschnitt geht in kleinen Stücken in einen zweiten Puffer und löst den alten erst ab, wenn er
 * vollständig ist. In großen Fenstern sind das bis zu 40 MB, am Stück würde die Karte dabei ruckeln.
 * Berge, Wälder, Dörfer und benannte Orte laufen durch denselben Shader und sehen deshalb gleich
 * gezeichnet aus. Die Quelle "hires-landmarks" enthält nur die unsichtbaren Klickflächen der Orte.
 */

import { PHONE } from "./device.js";
import { appState } from "./bus.js";
import { cssPxPerDataUnit, dataToLngLat, lngLatToData, mapZoomToKarteZoom } from "./proj.js";
import { DIR_GLSL, dirOf, lean, leanTo } from "./view_dir.js";
import { TONES, beaconPeaks, buildBaradDurFeatures, buildHeroFeatures, standUp } from "./hires_art.js";
import { paletteRow, loadRegions, rowCount } from "./regions.js";
import { STAGE_FADE, STAGE_ZOOM } from "./hires_details.js";
import { initPaperGrain, NOISE_TEX, noiseTexture } from "./paper_grain.js";
import { FINE_GLSL, materials } from "./hires_fine.js";
import { initGroundLayer } from "./ground_layer.js";
import { GROUND_AT, initReliefLayer, terrain } from "./relief_layer.js";
import { setBeds } from "./water_layer.js";
import { setFloor } from "./swell_layer.js";
import { initMoodLayer } from "./mood_layer.js";
import { landmarkFeatures } from "./hires_heroes.js";
import { growAt } from "./far_marks.js";
import { setArmyGround } from "./army_ground.js";
import { addTile, fieldStats, setPlanter } from "./field_layer.js";
import { BARAD_DUR_FALL_DAY, HIRES_FULL_ZOOM, HIRES_MIN_ZOOM, SPRITES_END_ZOOM, setRoadsDrawn } from "./map_styles.js";

const BUDGET = PHONE ? 0.45e6 : window.matchMedia("(pointer: coarse)").matches ? 0.8e6 : 1.7e6; // Dreiecke je Ausschnitt, auf Handy und Tablet weniger Speicher
const LAYER_ID = "hires-gl";
const BEFORE_ID = "hires-beacon-peaks";
const PAD = PHONE ? 0.3 : 0.45;          // Rand je Seite, damit Schieben nichts Neues braucht
const QUICK_PAD = 0.04;    // fehlt der sichtbare Teil ganz, kommt er zuerst und der Rand danach
const EDGE = 0.12;         // ab hier wird schon während der Bewegung nachbestellt
const PRELOAD_ZOOM = 1;    // vor dem Einblenden rechnen
const MORE_ZOOM = [6.5, 7.1]; // Einzelbäume, Hügel und Felder zwischen den Objekten der Übersicht
const LATE_ZOOM = [7.1, 7.7]; // Steine, Büsche und Gras kommen zuletzt dazu
const CAST = { papier: 0.3, farbe: 0.42, nacht: 0.5 }; // Kraft der Schlagschatten
const TURN_FADE = 260;     // Millisekunden, in denen Bauten nach einer Drehung auf ihre neue Seite überblenden
const MARKS = 32, NEAR = 8; // so viele Wahrzeichen (far_marks.js) kennt der Shader, so viele räumen um sich frei
const UPLOAD_BYTES = 2.5e6; // je Bild, solange der alte Ausschnitt noch alles Sichtbare zeigt

const VS = `#version 300 es
layout(location=0) in vec2 a_pos;
layout(location=1) in vec4 a_tone; // Ton, Stufe, Deckkraft, Abstand über dem Fuß
uniform vec4 u_view; // Verschiebung und Maßstab in Bildschirm-Koordinaten
layout(location=2) in float a_row;
layout(location=3) in vec2 a_ground; // Fuß auf der Karte: y, x in Schritten von u_step
layout(location=4) in float a_lift;
layout(location=5) in float a_art;   // 4 und 5 wie 1 und 2, aber eine Wand, die man nur von außen sieht. 0 liegt flach, 1 steht, 2 steht und kann hinter einem Berg verschwinden, 3 liegt flach am Hang
layout(location=6) in float a_squash; // 0 dreht sich als Ganzes zum Betrachter, sonst Stauchung der Tiefe in Zweihundertsteln
layout(location=7) in vec2 a_plan;    // Platz im Grundriss neben dem Fuß, nach Osten und Süden
layout(location=8) in vec2 a_slope;   // Neigung des Hangs nach Osten und Süden, in Vierzigsteln
layout(location=9) in float a_mark;   // Nummer des Wahrzeichens, 0: keines
uniform vec4 u_marks[${MARKS}]; // Fuß auf der Karte, Vergrößerung, freier Umkreis
uniform vec4 u_near[${NEAR}];   // dieselben, nur die vergrößerten im Bild
uniform int u_nearN;
uniform vec2 u_baked;                 // Blickrichtung, für die gezeichnet wurde
uniform float u_step;
uniform float u_cast; // 1: Schlagschatten statt der Zeichnung
${DIR_GLSL}
flat out float v_ground;
flat out float v_wall;
uniform sampler2D u_pal; // Spalte: Ton, Zeile: Gegend und Abstufung
uniform float u_alpha[${3 + STAGE_ZOOM.length}]; // Symbole, Kleinteile, Bodenbewuchs, dann Entdeckungen je Stufe
uniform vec2 u_origin;
uniform float u_mat[128];
flat out float v_mat;
out vec4 v_col;
out vec3 v_pos; // Kartenpunkt, Abstand über dem Fuß
flat out float v_ink;
flat out float v_lit; // Licht des Hangs: 0 eben, darunter Schatten, darüber Sonne
out float v_high; // Höhe über dem Hang
out float v_lie; // Lage am Boden, auch ohne Drehung
void main() {
  v_col = texelFetch(u_pal, ivec2(int(a_tone.x), int(a_row)), 0) * u_alpha[int(a_tone.y)] * a_tone.z / 255.0;
  v_pos = vec3(a_pos + u_origin, a_tone.w / 40.0);
  v_ink = a_tone.x < 0.5 || abs(a_tone.x - 40.0) < 0.5 ? 1.0 : 0.0; // Kontur und Schraffur
  float mat = u_mat[int(a_tone.x)];
  v_mat = mod(mat, 100.0);
  if (abs(a_tone.x - 25.0) < 0.5) v_col *= 0.6; // der gezeichnete Schatten am Fuß, den Rest wirft die Sonne
  float lift = a_lift / 8.0, a_kind = a_art > 3.5 ? a_art - 3.0 : a_art;
  v_wall = a_art > 3.5 ? 1.0 : 0.0;
  vec2 foot = a_ground.yx * u_step - 64.0, at = a_kind > 2.5 ? sheet(a_pos + vec2(0.0, lift)) - vec2(0.0, lift * u_dir.z) : sheet(a_pos);
  bool turned = u_dir.x < 0.99999, stands = a_kind > 0.5 && a_kind < 2.5;
  // Die Karte steht fest, nur der Blick wandert: Seit dem Zeichnen ist jeder Punkt auf seinem Kreis ein Stück weitergerückt
  vec2 plan = a_plan / 200.0, up = foot - vec2(0.0, lift);
  float squash = a_squash / 200.0;
  vec2 now = sheet(plan) * vec2(1.0, squash), then = vec2(dot(plan, u_baked), plan.y * u_baked.x - plan.x * u_baked.y) * vec2(1.0, squash);
  if (stands) at = turned ? sheet(foot) - vec2(0.0, lift) + a_pos - up + now - then : a_pos; // steht immer aufrecht
  if (stands) at.y = sheet(foot).y + (at.y - sheet(foot).y) * u_dir.z; // geneigt bleibt es so hoch, wie es ist
  v_ground = a_kind > 1.5 || turned ? sheet((stands ? foot : a_pos + vec2(0.0, lift)) + u_origin).y : -1e5;
  // Was unter dem Fuß gezeichnet ist, liegt auch weiter vorn auf dem Boden: Das eigene Gelände verdeckt es nicht
  if (turned && stands) v_ground += max(now.y, a_pos.y - up.y + now.y - then.y) * step(0.5, a_squash) + max(0.0, a_pos.y - up.y) * step(a_squash, 0.5) + 1.5;
  v_lie = sheet((stands ? foot : a_pos + vec2(0.0, lift)) + u_origin).y;
  // Am Hang folgt der Fuß der Schräge: Was unten ist, rückt mit dem Boden, Türme und Stämme bleiben gerade
  vec2 rise = clamp(vec2(dot(a_slope, u_dir.xy), dot(a_slope, vec2(-u_dir.y, u_dir.x))) / 40.0, -0.8, 0.8), base = sheet(foot) - vec2(0.0, lift * u_dir.z);
  v_lit = dot(normalize(vec3(-a_slope / 40.0, 1.0)), normalize(vec3(-0.80, 0.20, 0.56))) - 0.555;
  v_high = 9.0;
  if (a_kind > 1.5) {
    vec2 d = at - base;
    if (stands) {
      v_high = now.y - d.y / u_dir.z;
      at.y -= clamp(rise.x, -0.4, 0.4) * clamp(d.x, -7.0, 7.0) * smoothstep(1.8, 0.1, v_high) + rise.y * clamp(-v_high, 0.0, 5.0);
    } else { v_high = 0.4; at.y -= rise.x * clamp(d.x, -9.0, 9.0) + rise.y * clamp(d.y, -7.0, 7.0); }
  }
  vec4 mark = a_mark > 0.5 ? u_marks[int(a_mark) - 1] : vec4(0.0, 0.0, 1.0, 0.0);
  if (a_mark < 0.5 && a_kind > 0.5) for (int i = 0; i < u_nearN; i++) v_col *= smoothstep(0.94, 1.06, distance(foot + u_origin, u_near[i].xy) / (u_near[i].w * u_near[i].z)); // läge unter einem Wahrzeichen
  if (u_cast > 0.5) { // Die Sonne steht fest im Westen: Der Umriss legt sich nach Osten auf den Boden
    float low = a_pos.y - up.y - then.y;
    if (stands && mat > 99.0) { at = sheet(foot) - vec2(0.0, lift * u_dir.z) + vec2(a_pos.x - foot.x + now.x - then.x, now.y + max(low, 0.0)) + min(max(-low, 0.0), 26.0) * sheet(vec2(0.5, 0.2)); if (a_kind > 1.5) at.y -= dot(rise, clamp(at - base, -9.0, 9.0)); }
    else { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } // wirft keinen Schatten: aus dem Bild
  }
  if (mark.z > 1.0) { // in der Ferne größer, um den Fuß herum
    vec2 b = sheet(mark.xy - u_origin) - vec2(0.0, lift * u_dir.z);
    float g = sheet(mark.xy).y;
    at = b + (at - b) * mark.z;
    if (v_ground > -9e4) v_ground = g + (v_ground - g) * mark.z;
    v_lie = g + (v_lie - g) * mark.z;
  }
  gl_Position = vec4(at * u_view.zw + u_view.xy, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
in vec4 v_col;
in vec3 v_pos;
flat in float v_ink;
flat in float v_mat;
flat in float v_ground;
in float v_lie;
flat in float v_lit;
in float v_high;
flat in float v_wall;
uniform sampler2D u_image;
uniform float u_terrain;
uniform float u_shade; // über 0: Schattenbild, um diesen Faktor kleiner als die Karte
out vec4 o_col;
${NOISE_TEX}
${GROUND_AT}
${FINE_GLSL}
/** Stoff der Flächen (materials() in hires_fine.js): gebrochene Farben, Flecken im Stoff und Federstriche, im Schatten dichter. */
vec3 fine(vec3 c, vec2 p, float spot, float speck) {
  float shade = step(9.5, v_mat), kind = v_mat - shade * 10.0, lum = dot(c, vec3(0.3, 0.59, 0.11));
  float ink = 0.0;
  if (kind < 1.5) {
    ink = shade < 0.5 ? 0.0 : 0.5 * hatch(p, 1.95, 1.15, 0.07) * smoothstep(0.04, 0.24, spot); // Schraffur nur in einzelnen Nestern
    c *= 1.0 + 0.26 * spot + 0.16 * speck;
  } else if (kind < 2.5) {
    c = mix(c, lum * vec3(1.06, 1.02, 0.80), 0.34) * (0.93 + 0.22 * spot + 0.2 * speck);
  } else if (kind < 3.5) {
    if (shade > 0.5) ink = 0.55 * hatch(p, 0.95, 0.42, 0.045);
    c *= 1.0 + 0.12 * spot + 0.10 * speck - 0.05 * shade;
  } else if (kind < 4.5) {
    if (shade > 0.5) ink = 0.55 * hatch(p, 1.2, 0.42, 0.045);
    c = mix(c, vec3(lum), 0.14) * (1.0 + 0.16 * spot + 0.14 * speck);
  } else {
    if (shade > 0.5) ink = 0.4 * hatch(p, 1.05, 0.7, 0.05);
    c = mix(c, lum * vec3(1.06, 1.02, 0.80), 0.2) * (1.0 + 0.2 * spot + 0.1 * speck);
  }
  return mix(c, c * vec3(0.46, 0.42, 0.42), ink * 0.62);
}
void main() {
  float foot = smoothstep(0.0, 1.0, v_pos.z);
  if (v_wall > 0.5 && !gl_FrontFacing && u_shade == 0.0) discard; // die Wand hat sich beim Drehen weggedreht
  if (u_shade > 0.0) {
    if (v_col.a < 0.3) discard;
    if (u_terrain > 0.5 && v_ground > -9e4) { vec2 g = groundAt(ivec2(gl_FragCoord.xy * u_shade)); if (g.x - v_ground > 3.0 && g.y > 0.6) discard; }
    o_col = vec4(min(1.0, v_col.a * 1.2) * foot);
    return;
  }
  if (u_terrain > 0.5) { // ein Körper aus solid_layer.js verdeckt alles dahinter, auch Wege
    vec4 t = texelFetch(u_geo, clamp(ivec2(gl_FragCoord.xy), ivec2(0), textureSize(u_geo, 0) - 1), 0);
    if (t.a > 0.7 && t.a < 0.9 && groundAt(ivec2(gl_FragCoord.xy)).x - v_lie > 0.4) discard;
  }
  vec4 rock = vec4(0.0);
  if (u_terrain > 0.5 && v_ground > -9e4) { // Der Berg davor verdeckt, der Boden darunter färbt ab
    vec2 g = groundAt(ivec2(gl_FragCoord.xy));
    float front = smoothstep(2.0, 4.5, g.x - v_ground) * smoothstep(0.4, 1.4, g.y);
    if (front > 0.98) discard;
    foot *= 1.0 - front;
    if (g.y > 0.3 && abs(g.x - v_ground) < 6.0) rock = texelFetch(u_image, ivec2(gl_FragCoord.xy), 0) * smoothstep(0.3, 1.5, g.y);
  }
  if (v_ink > 0.5) { // Feder drückt ungleich
    o_col = min(v_col, v_col.aaaa) * foot * min(0.45 + 0.7 * smoothstep(0.25, 0.75, noise(v_pos.xy * 0.9)), 1.0);
    return;
  }
  float spot = noise(v_pos.xy * 0.16) - 0.5, speck = noise(v_pos.xy * 0.7) - 0.5; // Pigment
  vec3 c = v_col.rgb * (1.0 + 0.20 * spot + 0.12 * speck);
  if (v_mat > 0.5) c = fine(c, v_pos.xy, spot, speck);
  if (rock.a > 0.0) c *= mix(vec3(1.0), vec3(0.60, 0.57, 0.62), smoothstep(0.04, 0.5, -v_lit) * 0.7) * (1.0 + 0.10 * smoothstep(0.05, 0.35, v_lit)); // Licht wie auf dem Hang
  float touch = max(smoothstep(1.6, 0.0, v_pos.z), 0.8 * smoothstep(0.6 + 0.6 * spot, 0.0, v_high)); // am Boden nimmt alles seine Farbe an
  c = mix(c, rock.rgb * v_col.a, rock.a * (0.16 + 0.5 * touch));
  o_col = min(vec4(c, v_col.a), v_col.aaaa) * foot;
}`;

const SHADE = 2;            // das Schattenbild ist halb so groß
const SHADE_FS = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_image;
uniform vec2 u_texel;
uniform float u_fade;
out vec4 o_col;
void main() { // weicher Rand
  float a = texture(u_image, v_uv).a * 0.28;
  for (int i = 0; i < 4; i++) {
    vec2 d = vec2(i < 2 ? 1.0 : -1.0, i % 2 == 0 ? 1.0 : -1.0) * u_texel;
    a += texture(u_image, v_uv + d * 0.8).a * 0.1 + texture(u_image, v_uv + d * 1.7).a * 0.08;
  }
  o_col = vec4(vec3(0.07, 0.075, 0.12), 1.0) * a * u_fade;
}`;

/** Bild, in das alle Schlagschatten zusammen gezeichnet werden. Wo sich zwei überdecken, wird es nicht dunkler. */
function shadeImage(gl) {
  const prog = program(gl, FADE_VS, SHADE_FS), empty = gl.createVertexArray(), fbo = gl.createFramebuffer(), tex = gl.createTexture();
  const u = Object.fromEntries(["u_image", "u_texel", "u_fade"].map((k) => [k, gl.getUniformLocation(prog, k)]));
  let w = 0, h = 0, back = null;
  return {
    begin() {
      const W = Math.ceil(gl.drawingBufferWidth / SHADE), H = Math.ceil(gl.drawingBufferHeight / SHADE);
      back = [gl.getParameter(gl.FRAMEBUFFER_BINDING), gl.getParameter(gl.VIEWPORT)];
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (W !== w || H !== h) {
        [w, h] = [W, H];
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.viewport(0, 0, w, h);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendEquation(gl.MAX);
    },
    end() {
      gl.blendEquation(gl.FUNC_ADD);
      gl.bindFramebuffer(gl.FRAMEBUFFER, back[0]);
      gl.viewport(...back[1]);
    },
    /** Legt das fertige Bild auf die Karte. */
    put(fade) {
      gl.useProgram(prog);
      gl.bindVertexArray(empty);
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u.u_image, 7);
      gl.uniform2f(u.u_texel, 1 / w, 1 / h);
      gl.uniform1f(u.u_fade, fade);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindTexture(gl.TEXTURE_2D, null);
    },
    remove() { gl.deleteProgram(prog); gl.deleteVertexArray(empty); gl.deleteFramebuffer(fbo); gl.deleteTexture(tex); },
  };
}

/** Legt das fertige Bild der Ebene als Ganzes durchscheinend auf die Karte. */
const FADE_VS = `#version 300 es
out vec2 v_uv;
void main() {
  v_uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0;
  gl_Position = vec4(v_uv * 2.0 - 1.0, 0.0, 1.0);
}`;
const FADE_FS = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_image;
uniform float u_fade;
out vec4 o_col;
void main() { o_col = texture(u_image, v_uv) * u_fade; }`;

function program(gl, vs, fs) {
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  return prog;
}

/**
 * Zwischenbild für das Überblenden von den Übersichts-Bildern zur Zeichnung. Würde jede Fläche einzeln
 * durchscheinen, sähe man die hinteren Berge durch die vorderen. begin() lenkt das Zeichnen um, end() legt
 * das Ergebnis auf die Karte, drop() gibt den Speicher frei.
 */
function crossFade(gl) {
  const prog = program(gl, FADE_VS, FADE_FS), empty = gl.createVertexArray();
  const u = { image: gl.getUniformLocation(prog, "u_image"), fade: gl.getUniformLocation(prog, "u_fade") };
  let buf = null, target = null;
  const drop = () => {
    if (!buf) return;
    gl.deleteFramebuffer(buf.draw); gl.deleteFramebuffer(buf.read);
    gl.deleteRenderbuffer(buf.rb); gl.deleteTexture(buf.tex);
    buf = null;
  };
  const make = (w, h) => {
    const b = { w, h, draw: gl.createFramebuffer(), read: gl.createFramebuffer(), rb: gl.createRenderbuffer(), tex: gl.createTexture() };
    gl.bindRenderbuffer(gl.RENDERBUFFER, b.rb);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.draw);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, b.rb);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, b.tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.read);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.tex, 0);
    return b;
  };
  return {
    drop,
    begin() {
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      target = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      if (buf && (buf.w !== w || buf.h !== h)) drop();
      buf ??= make(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buf.draw);
      gl.disable(gl.SCISSOR_TEST);
      gl.colorMask(true, true, true, true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    end(fade) {
      const { w, h } = buf;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buf.draw);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buf.read);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.useProgram(prog);
      gl.bindVertexArray(empty);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, buf.tex);
      gl.uniform1i(u.image, 0);
      gl.uniform1f(u.fade, fade);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
    remove() { drop(); gl.deleteProgram(prog); gl.deleteVertexArray(empty); },
  };
}

/** Ein Satz Puffer für einen Ausschnitt. load() lädt ab Byte `from` höchstens `limit` Bytes und sagt, wie weit es ist. */
function meshBuffers(gl) {
  const vao = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, false, 28, 8);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, false, 28, 12);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 2, gl.UNSIGNED_SHORT, false, 28, 14);
  gl.enableVertexAttribArray(4);
  gl.vertexAttribPointer(4, 1, gl.UNSIGNED_BYTE, false, 28, 13);
  gl.enableVertexAttribArray(5);
  gl.vertexAttribPointer(5, 1, gl.UNSIGNED_BYTE, false, 28, 18);
  gl.enableVertexAttribArray(6);
  gl.vertexAttribPointer(6, 1, gl.UNSIGNED_BYTE, false, 28, 19);
  gl.enableVertexAttribArray(7);
  gl.vertexAttribPointer(7, 2, gl.SHORT, false, 28, 20);
  gl.enableVertexAttribArray(8);
  gl.vertexAttribPointer(8, 2, gl.BYTE, false, 28, 24);
  gl.enableVertexAttribArray(9);
  gl.vertexAttribPointer(9, 1, gl.UNSIGNED_BYTE, false, 28, 26);
  gl.bindVertexArray(null);
  return {
    vao,
    mesh: null,
    load(m, from, limit) {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      if (from === 0) {
        gl.bufferData(gl.ARRAY_BUFFER, m.verts.byteLength, gl.STATIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index.byteLength, gl.STATIC_DRAW);
      }
      let at = from, left = limit, base = 0;
      for (const [target, bytes] of [[gl.ARRAY_BUFFER, new Uint8Array(m.verts)], [gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(m.index.buffer)]]) {
        const start = at - base, n = Math.min(left, bytes.length - start);
        if (n > 0) {
          gl.bufferSubData(target, start, bytes, start, n);
          at += n;
          left -= n;
        }
        base += bytes.length;
      }
      gl.bindVertexArray(null);
      return at;
    },
    clear() {
      this.mesh = null;
      gl.bindVertexArray(null);
      for (const [target, b] of [[gl.ARRAY_BUFFER, vbo], [gl.ELEMENT_ARRAY_BUFFER, ibo]]) { gl.bindBuffer(target, b); gl.bufferData(target, 0, gl.STATIC_DRAW); }
    },
    remove() { gl.deleteBuffer(vbo); gl.deleteBuffer(ibo); gl.deleteVertexArray(vao); },
  };
}

function parseColor(css) {
  if (css[0] === "#") return [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16) / 255).concat(1);
  const [r, g, b, a = 1] = css.match(/[\d.]+/g).map(Number);
  return [r / 255, g / 255, b / 255, a];
}

/** Farbtafeln aller Gegenden eines Stils als Bild, mit Deckkraft vormultipliziert. */
function paletteTexture(gl, style) {
  const rows = Math.max(1, rowCount());
  const data = new Uint8Array(TONES * rows * 4);
  for (let row = 0; row < rows; row++) {
    for (const [i, css] of Object.entries(paletteRow(style, row))) {
      const [r, g, b, a] = parseColor(css);
      data.set([r * a, g * a, b * a, a].map((v) => Math.round(v * 255)), (row * TONES + Number(i)) * 4);
    }
  }
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TONES, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  return tex;
}

/**
 * map.addImage schickt nach jedem Bild die ganze Namensliste an alle Hintergrund-Prozesse. Bei tausenden
 * Bildern dauert das Sekunden, deshalb kommen alle bis auf das letzte direkt in die Bildverwaltung.
 */
function addImages(map, images) {
  const todo = images.filter(({ id }) => !map.hasImage(id));
  const last = todo.pop();
  if (!last) return;
  const add = ({ id, pixelRatio, ...image }) => map.addImage(id, image, { pixelRatio });
  const manager = map.style?.imageManager;
  const first = todo.pop();
  if (first) add(first);
  const RGBA = first && map.style.getImage?.(first.id)?.data?.constructor;
  for (const im of todo) {
    if (manager?.addImage && RGBA) {
      manager.addImage(im.id, { data: new RGBA({ width: im.width, height: im.height }, im.data), pixelRatio: im.pixelRatio, sdf: false, version: 0 });
    } else add(im);
  }
  add(last);
}

const ramp = (z, a, b) => Math.max(0, Math.min(1, (z - a) / (b - a)));

export function initHiresLayer(map) {
  const worker = new Worker(new URL("./hires_worker.js", import.meta.url), { type: "module" });
  const waterWorker = new Worker(new URL("./water_worker.js", import.meta.url), { type: "module" });
  let requestId = 0;
  let requested = null; // { box, zoom } der letzten Anfrage
  let mesh = null;      // { id, box, verts, index } vom Hintergrund-Prozess
  let placesUrl = null;
  let waterUrls = {};
  let dayEdges = [];
  const stampSets = {};  // Stil und Blickrichtung -> { url, images }, Bilder für die Übersicht
  const stats = { objects: 0, places: 0, features: 0, triangles: 0, ms: 0, looks: 0, placeExtents: null, placeFrames: null, labelSpots: null, error: null, refresh };

  /** Zählt, wie viele Tagesgrenzen von Entdeckungen vorbei sind. Ändert sich die Zahl, wird neu gezeichnet. */
  const dayPhase = (day) => dayEdges.filter((e) => e <= day).length;
  let lastPhase = 0;
  stats.dayChanged = (day) => {
    const phase = dayPhase(Number(day ?? 0));
    if (phase === lastPhase) return;
    lastPhase = phase;
    refresh();
  };

  /** Sichtbarer Ausschnitt mit Rand. Vor dem Einblenden zählt schon der Ausschnitt der Einblend-Stufe. */
  function viewBox(pad, zoom = map.getZoom()) {
    const c = map.getContainer();
    const px = cssPxPerDataUnit(Math.max(zoom, HIRES_MIN_ZOOM));
    const [cx, cy] = lngLatToData(...map.getCenter().toArray());
    const w = (c.clientWidth / px) * (0.5 + pad), h = (c.clientHeight / px) * (0.5 + pad) * leanTo(map.getPitch()), [co, si] = dirOf(map.getBearing()).map(Math.abs);
    const hw = w * co + h * si, hh = w * si + h * co; // gedreht reicht der Ausschnitt weiter
    return [cx - hw, cy - hh, cx + hw, cy + hh];
  }

  const inside = (v, box) => v[0] >= box[0] && v[1] >= box[1] && v[2] <= box[2] && v[3] <= box[3];

  /** Nach einer Drehung kommen Reihenfolge, Bäche und Wasserfälle für die neue Richtung. */
  let facing = 0;
  // Schicksalsberg, Barad-dûr und Leuchtfeuer der Übersicht sind Flächen der Karte und müssen einzeln aufgestellt werden
  let heroes = null, stoodAt = NaN;
  function standHeroes() {
    const b = map.getBearing(), pose = b + 1000 * map.getPitch(), look = map.getSource("hires-heroes") && dirOf(b);
    if (!look || Math.abs(pose - stoodAt) < 0.05) return;
    stoodAt = pose; leanTo(map.getPitch());
    heroes ??= { peaks: buildHeroFeatures(appState.world), tower: buildBaradDurFeatures() };
    const { peaks, tower } = heroes, set = (id, features) => map.getSource(id)?.setData({ type: "FeatureCollection", features });
    const drawn = landmarkFeatures({ volcano: true }, look, dataToLngLat, { hero: "volcano" }); // zu sehen nur ohne Gelände
    if (!pose) { set("hires-heroes", [...drawn, ...peaks.features]); set("hires-barad-dur", tower.features); return; }
    const fires = standUp(peaks, look, stats.summits ?? beaconPeaks(appState.world)).features;
    set("hires-heroes", [...drawn, ...fires]);
    set("hires-barad-dur", landmarkFeatures({ tower: true }, look, dataToLngLat, { name_de: "Barad-dûr" }));
  }

  /** Neue Blickrichtung an den Hintergrund-Prozess. Mitten im Drehen reicht ein knapper Ausschnitt, der ist schneller fertig. */
  function faceTo(turning = false) {
    const b = Math.round(map.getBearing() * 10) / 10;
    if (b === facing && (turning || !hasty)) return;
    facing = b;
    hasty = turning;
    standHeroes();
    worker.postMessage({ type: "face", bearing: b, turning });
    refresh();
  }
  let hasty = false; // der letzte Ausschnitt war nur der knappe
  /** Quadrat um die Bildmitte, das in jeder Drehung alles Sichtbare enthält. */
  function turnBox() {
    const c = map.getContainer(), r = (Math.hypot(c.clientWidth, c.clientHeight) / 2 / cssPxPerDataUnit(Math.max(map.getZoom(), HIRES_MIN_ZOOM))) * 1.03, [x, y] = lngLatToData(...map.getCenter().toArray());
    return [x - r, y - r, x + r, y + r];
  }

  function refresh() {
    const zoom = map.getZoom();
    if (zoom < HIRES_MIN_ZOOM - PRELOAD_ZOOM) return;
    const r = requested;
    const day = Number(appState.day ?? 0), tower = day < BARAD_DUR_FALL_DAY;
    const phase = dayPhase(day);
    if (r && r.tower === tower && r.phase === phase && r.facing === facing && r.hasty === hasty) {
      if (inside(viewBox(hasty ? 0 : EDGE), r.box) && zoom - r.zoom < 0.9) return; // näher dran kommen feinere Striche dazu
    }
    requested = { box: hasty ? turnBox() : viewBox(PAD), zoom, tower, phase, facing, hasty };
    const quick = mesh && inside(viewBox(0), mesh.box) ? null : viewBox(QUICK_PAD);
    worker.postMessage({ type: "build", budget: BUDGET, id: ++requestId, quick, box: requested.box, zoom, tower, day, k: mapZoomToKarteZoom(zoom, map.getContainer().clientWidth) });
  }

  const layer = {
    id: LAYER_ID,
    type: "custom",
    renderingMode: "2d",
    onAdd(_map, gl) {
      if (this.prog) { gl.deleteTexture(this.palette); this.palette = null; return; } // Stilwechsel: MapLibre baut die Schichten neu auf, die Grafikkarte behält alles
      this.prog = program(gl, VS, FS);
      this.fade = crossFade(gl);
      this.shade = shadeImage(gl);
      this.u = Object.fromEntries(["u_view", "u_dir", "u_pal", "u_alpha", "u_origin", "u_noise", "u_px", "u_mat", "u_geo", "u_image", "u_span", "u_terrain", "u_step", "u_cast", "u_shade", "u_baked", "u_marks", "u_near", "u_nearN"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
      this.front = meshBuffers(gl); // wird gezeichnet
      this.back = meshBuffers(gl);  // nimmt den nächsten Ausschnitt auf
      this.noise = noiseTexture(gl);
      this.materials = materials();
      this.loading = null; // { mesh, done } im hinteren Puffer
      this.leaving = 0;    // seit wann der alte Ausschnitt nach einer Drehung ausblendet
      this.palette = null;
    },
    onRemove(_map, gl) {
      this.fade.remove();
      this.shade.remove();
      gl.deleteTexture(this.palette);
      gl.deleteTexture(this.noise);
      this.front.remove();
      this.back.remove();
      gl.deleteProgram(this.prog);
      this.prog = null;
    },
    hidden: () => !mesh || map.getZoom() <= HIRES_MIN_ZOOM || appState.layers?.symbols === false,
    /** Vor der Karte entsteht das Schattenbild. Mitten im Bild müsste die Grafikkarte die halbfertige Karte zwischenspeichern, das kostet mehrere Millisekunden. */
    prerender(gl) {
      if (this.hidden()) return;
      gl.bindVertexArray(null);
      this.upload();
      this.shade.begin();
      this.paint(gl, true);
      this.shade.end();
    },
    render(gl) {
      if (this.hidden() || !this.front.mesh) return;
      const alpha = ramp(map.getZoom(), HIRES_MIN_ZOOM, HIRES_FULL_ZOOM), t = this.leaving ? (performance.now() - this.leaving) / TURN_FADE : 1;
      if (this.leaving && t < 1 && alpha === 1) { // erst kommt die neue Seite dazu, dann geht die alte: Dazwischen scheint nichts durch
        this.shade.put(CAST[appState.style] ?? 0.4);
        for (const [buffers, a] of [[this.back, Math.min(1, 2 - 2 * t)], [this.front, Math.min(1, 2 * t)]]) {
          this.fade.begin();
          this.paint(gl, false, buffers);
          this.fade.end(a);
        }
        map.triggerRepaint();
        return;
      }
      if (this.leaving) { this.leaving = 0; this.back.clear(); map.triggerRepaint(); }
      if (alpha < 1) this.fade.begin(); else if (!map.isRotating()) this.fade.drop();
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      this.shade.put(CAST[appState.style] ?? 0.4);
      this.paint(gl, false);
      if (alpha < 1) this.fade.end(alpha);
    },
    paint(gl, cast, buffers = this.front) {
      const zoom = map.getZoom(), shown = buffers.mesh;
      gl.useProgram(this.prog);
      gl.bindVertexArray(buffers.vao);
      const c = map.getCanvas(); // nicht der Rahmen: map.project() rechnet mit der Größe der Leinwand
      const w = c.clientWidth, h = c.clientHeight;
      const s = cssPxPerDataUnit(zoom);
      const o = map.project(dataToLngLat(shown.box[0], shown.box[1]));
      gl.uniform4f(this.u.u_view, (2 * o.x) / w - 1, 1 - (2 * o.y) / h, (2 * s) / w, (-2 * s) / h / leanTo(map.getPitch()));
      gl.uniform3f(this.u.u_dir, ...dirOf(map.getBearing()), lean());
      gl.uniform2f(this.u.u_baked, ...shown.facing.split(",").map(Number));
      gl.uniform2f(this.u.u_origin, shown.box[0], shown.box[1]);
      const marks = (stats.far ?? []).slice(0, MARKS).map((m) => [m.x, m.y, growAt(m.grow, zoom), m.r]), [bx0, by0, bx1, by1] = shown.box;
      const near = marks.filter(([x, y, g, r]) => g > 1.01 && x > bx0 - r * g && x < bx1 + r * g && y > by0 - r * g && y < by1 + r * g).slice(0, NEAR);
      if (marks.length) gl.uniform4fv(this.u.u_marks, marks.flat());
      if (near.length) gl.uniform4fv(this.u.u_near, near.flat());
      gl.uniform1i(this.u.u_nearN, near.length);
      this.palette ??= paletteTexture(gl, appState.style);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.palette);
      gl.uniform1i(this.u.u_pal, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.noise);
      gl.uniform1i(this.u.u_noise, 1);
      gl.uniform1i(this.u.u_geo, 2);
      gl.uniform1i(this.u.u_image, 3);
      gl.uniform1f(this.u.u_terrain, terrain.ready ? 1 : 0);
      gl.uniform4f(this.u.u_span, ...terrain.span, 0, 0);
      [[2, terrain.geo], [3, terrain.image]].forEach(([unit, tex]) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, terrain.ready ? tex : this.noise); });
      gl.uniform1f(this.u.u_px, s * (gl.drawingBufferWidth / w));
      gl.uniform1fv(this.u.u_mat, this.materials);
      const k = mapZoomToKarteZoom(zoom, w);
      gl.uniform1fv(this.u.u_alpha, [1, ramp(zoom, ...MORE_ZOOM), ramp(zoom, ...LATE_ZOOM), ...STAGE_ZOOM.map((t) => ramp(k, t, t * STAGE_FADE))]);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(this.u.u_step, shown.step);
      gl.uniform1f(this.u.u_cast, cast ? 1 : 0);
      gl.uniform1f(this.u.u_shade, cast ? SHADE : 0);
      gl.drawElements(gl.TRIANGLES, shown.count, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
    },
    /** Bringt den neuesten Ausschnitt in den hinteren Puffer und tauscht, sobald alles da ist. */
    upload() {
      if (this.front.mesh === mesh || this.leaving) return; // beim Überblenden wird der hintere Puffer noch gezeichnet
      const old = this.front.mesh;
      const covered = old && old.tower === mesh.tower && old.phase === mesh.phase && inside(viewBox(0), old.box);
      if (this.loading?.mesh !== mesh) {
        // Ein halb geladener Ausschnitt wird erst fertig, sonst käme beim Schieben nie einer an
        if (!this.loading || !covered) this.loading = { mesh, done: 0 };
      }
      const job = this.loading;
      job.done = this.back.load(job.mesh, job.done, covered ? UPLOAD_BYTES : Infinity);
      if (job.done >= job.mesh.verts.byteLength + job.mesh.index.byteLength) {
        this.back.mesh = job.mesh;
        job.mesh.verts = job.mesh.index = null; // liegt jetzt auf der Grafikkarte
        [this.front, this.back] = [this.back, this.front];
        if (old && old.facing !== job.mesh.facing && map.getZoom() >= HIRES_FULL_ZOOM) this.leaving = performance.now();
        else this.back.clear(); // gibt den alten Ausschnitt frei
        this.loading = null;
      }
      if (this.front.mesh !== mesh) map.triggerRepaint();
    },
  };

  /** Die Bilder aus dem Export passen nicht zum Gelände, ihre alten Berge lägen darüber. Sie stehen nur da, wenn der Zeichner ausfällt. */
  const showTerrain = (on) => { if (map.getLayer("sym-terrain")) map.setLayerZoomRange("sym-terrain", on ? 2 : 23, on ? SPRITES_END_ZOOM : 24); };
  const onSymbols = () => { if (shown && map.isSourceLoaded("symbols")) { map.off("sourcedata", onSymbols); showTerrain(true); } };
  /** Übersicht auf die gebackenen Bilder umstellen. Bis sie da sind, bleibt die Ebene leer. */
  function useStamps() {
    const { style } = appState, eighth = eighthNow(), key = `${style}@${eighth}`, set = stampSets[key];
    if (shown === key || !map.getSource("symbols")) return;
    const base = stampSets[`${style}@0`]; // Bäume und Berge sehen von überall gleich aus, ihre Bilder stecken nur hier
    if (!base || !set) return askStamps(style, base ? eighth : 0);
    addImages(map, eighth ? [...base.images, ...set.images] : set.images);
    if (!shown) map.on("sourcedata", onSymbols);
    map.getSource("symbols").setData(set.url);
    shown = key;
    stats.looks = set.images.length;
  }
  let shown = null, asked = null; // Stil und Richtung, die zu sehen sind oder gerade entstehen
  const eighthNow = () => (map.getZoom() < HIRES_FULL_ZOOM + 0.2 ? ((Math.round(map.getBearing() / 45) % 8) + 8) % 8 : Number(shown?.split("@")[1] ?? 0)); // ganz nah sieht man die Bilder nicht
  function askStamps(style, eighth) {
    const key = `${style}@${eighth}`;
    if (asked === key) return;
    asked = key;
    worker.postMessage({ type: "stamps", style, eighth });
  }

  const joinWater = () => { for (const [id, url] of Object.entries(waterUrls)) map.getSource(id)?.setData(url); };

  function attach() {
    shown = null; // der neue Stil bringt seine eigenen Daten und keine Bilder mit
    map.off("sourcedata", onSymbols);
    showTerrain(Boolean(stats.error));
    useStamps();
    if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
    if (placesUrl) map.getSource("hires-landmarks")?.setData(placesUrl);
    joinWater();
    stoodAt = NaN;
    setTimeout(standHeroes); // erst, wenn der neue Stil seine eigenen Daten gesetzt hat
  }

  worker.onmessage = ({ data }) => {
    if (data.type === "places") {
      placesUrl = data.url;
      stats.places = data.count;
      stats.details = data.details;
      dayEdges = data.dayEdges;
      stats.placeExtents = data.extents;
      stats.placeFrames = data.frames;
      stats.pivots = data.pivots;
      stats.far = data.far;
      stats.summits = data.summits; // darum drehen sich die Leuchtfeuer
      stoodAt = NaN;
      standHeroes();
      map.getSource("hires-landmarks")?.setData(placesUrl);
    } else if (data.type === "planted") {
      addTile(data);
      stats.field = fieldStats;
      map.triggerRepaint();
    } else if (data.type === "armyGround") {
      setArmyGround(data.grid, data.waves);
      map.fire("ground");
      map.triggerRepaint();
    } else if (data.type === "frames") {
      stats.placeFrames = data.frames;
      map.triggerRepaint();
    } else if (data.type === "hits") {
      map.getSource("hires-landmarks")?.setData((placesUrl = data.url));
    } else if (["water", "springs", "coastline"].includes(data.type)) {
      waterUrls[data.type] = data.url;
      map.getSource(data.type)?.setData(data.url); // nur dieses, sonst läse MapLibre alle drei bei jeder Meldung neu ein
    } else if (data.type === "floor") {
      setFloor(data.floor); appState.floorMs = data.ms;
      map.triggerRepaint();
    } else if (data.type === "beds") {
      setBeds(data.url, `${location.origin}/data/water.geojson`);
    } else if (data.type === "labels") {
      stats.labelSpots = data;
      map.triggerRepaint();
    } else if (data.type === "ready") {
      stats.objects = data.count;
      stats.readyMs = data.ms;
    } else if (data.type === "built") {
      // Auch ein schon überholter Ausschnitt zeigt beim Schieben mehr als der alte
      if (mesh && data.id < mesh.id) return;
      mesh = { id: data.id, facing: data.facing, step: data.step, box: data.box, tower: data.tower, phase: dayPhase(data.day), verts: data.verts, index: new Uint32Array(data.index) };
      mesh.count = mesh.index.length;
      stats.features = data.features;
      stats.triangles = mesh.count / 3;
      stats.ms = data.ms;
      map.triggerRepaint();
    } else if (data.type === "stamps") {
      stampSets[`${data.style}@${data.eighth}`] = data;
      stats.stampMs = data.ms;
      if (asked === `${data.style}@${data.eighth}`) asked = null;
      useStamps();
    } else if (data.type === "error") {
      stats.error = data.message;
      if (!shown) showTerrain(true);
      requested = null;
      setRoadsDrawn(map, false);
      console.warn("[hires_art] Vektor-Kunst nicht verfügbar:", data.message);
    }
  };
  // Nicht beenden: Mit dem Prozess verfallen auch seine Blob-Adressen, und jeder Stilwechsel lädt sie neu
  waterWorker.onmessage = ({ data }) => {
    if (data.error) console.warn("[hires_water] Ufer bleiben wie im Export:", data.error);
    Object.assign(waterUrls, data.urls);
    joinWater();
  };
  waterWorker.onerror = (e) => console.warn("[hires_water] Hintergrund-Prozess fehlgeschlagen:", e.message);
  worker.onerror = (e) => {
    stats.error = e.message || "Worker-Fehler";
    if (!shown) showTerrain(true);
    console.warn("[hires_art] Hintergrund-Prozess fehlgeschlagen:", stats.error);
  };

  initPaperGrain(map);
  initGroundLayer(map);
  initReliefLayer(map, (ground) => worker.postMessage({ type: "raw", ground }, ground ? [ground.lift, ground.rise, ground.wet].filter(Boolean).map((a) => a.buffer) : []));
  initMoodLayer(map);
  loadRegions().then(() => {
    layer.palette = null;
    map.triggerRepaint();
  }).catch((err) => console.warn("[hires_art] Gegenden nicht geladen:", err.message));
  waterWorker.postMessage({ origin: window.location.origin });
  setPlanter((tiles) => worker.postMessage({ type: "plant", tiles }));
  worker.postMessage({ type: "init", origin: window.location.origin, peaks: beaconPeaks(appState.world), labels: appState.world?.labels, cities: appState.world?.cities });
  let turned = 0;
  const follow = () => { const now = performance.now(); if (now - turned > 120 && map.getZoom() < HIRES_FULL_ZOOM) { turned = now; standHeroes(); } };
  map.on("rotate", follow);
  map.on("pitch", follow);
  map.on("rotate", () => { // schon beim Drehen nachziehen, sobald der Hintergrund-Prozess frei ist
    const off = Math.abs(((map.getBearing() - facing + 540) % 360 + 360) % 360 - 180);
    if (off > 12 && map.getZoom() >= HIRES_FULL_ZOOM && mesh?.id === requestId) faceTo(true);
  });
  map.on("rotate", useStamps);
  map.on("zoomend", useStamps);
  map.on("rotateend", () => faceTo());
  map.on("pitchend", standHeroes);
  map.on("moveend", () => faceTo());
  map.on("move", refresh);
  map.on("moveend", refresh);
  map.on("resize", refresh);
  map.on("load", refresh);
  map.on("style.load", attach); // ein Stilwechsel verwirft eigene Ebenen, die Geometrie bleibt gleich
  return stats;
}
