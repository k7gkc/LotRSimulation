/**
 * Bindet die Vektor-Kunst in die Karte ein: fragt beim Hintergrund-Prozess (hires_worker.js) den
 * sichtbaren Ausschnitt plus Rand an und zeichnet die fertigen Dreiecke in einer eigenen WebGL-Ebene.
 * Ein Wechsel des Ausschnitts kostet so nur das Hochladen eines Puffers, die Karte ruckelt nicht.
 * Berge, Wälder, Dörfer und benannte Orte laufen durch denselben Shader und sehen deshalb gleich
 * gezeichnet aus. Die Quelle "hires-landmarks" enthält nur die unsichtbaren Klickflächen der Orte.
 */

import { appState } from "./bus.js";
import { cssPxPerDataUnit, dataToLngLat, lngLatToData, mapZoomToKarteZoom } from "./proj.js";
import { TONES, beaconPeaks } from "./hires_art.js";
import { paletteRow, loadRegions, rowCount } from "./regions.js";
import { STAGE_FADE, STAGE_ZOOM } from "./hires_details.js";
import { initPaperGrain, NOISE } from "./paper_grain.js";
import { BARAD_DUR_FALL_DAY, HIRES_FULL_ZOOM, HIRES_MIN_ZOOM, setRoadsDrawn } from "./map_styles.js";

const LAYER_ID = "hires-gl";
const BEFORE_ID = "hires-beacon-peaks";
const PAD = 0.45;          // Rand je Seite, damit Schieben nichts Neues braucht
const QUICK_PAD = 0.04;    // fehlt der sichtbare Teil ganz, kommt er zuerst und der Rand danach
const EDGE = 0.12;         // ab hier wird schon während der Bewegung nachbestellt
const PRELOAD_ZOOM = 1;    // vor dem Einblenden rechnen
const MORE_ZOOM = [6.5, 7.1]; // Einzelbäume, Hügel und Felder zwischen den Objekten der Übersicht
const LATE_ZOOM = [7.1, 7.7]; // Steine, Büsche und Gras kommen zuletzt dazu

const VS = `#version 300 es
layout(location=0) in vec2 a_pos;
layout(location=1) in vec4 a_tone; // Ton, Stufe, Deckkraft, Abstand über dem Fuß
uniform vec4 u_view; // Verschiebung und Maßstab in Bildschirm-Koordinaten
layout(location=2) in float a_row;
uniform sampler2D u_pal; // Spalte: Ton, Zeile: Gegend und Abstufung
uniform float u_alpha[7]; // Symbole, Kleinteile, Bodenbewuchs, dann Entdeckungen Stufe 1 bis 4
uniform vec2 u_origin;
out vec4 v_col;
out vec3 v_pos; // Kartenpunkt, Abstand über dem Fuß
flat out float v_ink;
void main() {
  v_col = texelFetch(u_pal, ivec2(int(a_tone.x), int(a_row)), 0) * u_alpha[int(a_tone.y)] * a_tone.z / 255.0;
  v_pos = vec3(a_pos + u_origin, a_tone.w / 40.0);
  v_ink = a_tone.x < 0.5 || abs(a_tone.x - 40.0) < 0.5 ? 1.0 : 0.0; // Kontur und Schraffur
  gl_Position = vec4(a_pos * u_view.zw + u_view.xy, 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
in vec4 v_col;
in vec3 v_pos;
flat in float v_ink;
out vec4 o_col;
${NOISE}
void main() {
  float foot = smoothstep(0.0, 1.0, v_pos.z);
  float pen = mix(1.0, 0.45 + 0.7 * smoothstep(0.25, 0.75, noise(v_pos.xy * 0.9)), v_ink);        // Feder drückt ungleich
  float wash = 1.0 + (1.0 - v_ink) * (0.20 * (noise(v_pos.xy * 0.16) - 0.5) + 0.12 * (noise(v_pos.xy * 0.7) - 0.5)); // Pigment
  o_col = min(vec4(v_col.rgb * wash, v_col.a), v_col.aaaa) * foot * min(pen, 1.0);
}`;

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
  const stampSets = {};  // Stil -> { url, images }, Bilder für die Übersicht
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
    const hw = (c.clientWidth / px) * (0.5 + pad), hh = (c.clientHeight / px) * (0.5 + pad);
    return [cx - hw, cy - hh, cx + hw, cy + hh];
  }

  const inside = (v, box) => v[0] >= box[0] && v[1] >= box[1] && v[2] <= box[2] && v[3] <= box[3];

  function refresh() {
    const zoom = map.getZoom();
    if (zoom < HIRES_MIN_ZOOM - PRELOAD_ZOOM) return;
    const r = requested;
    const day = Number(appState.day ?? 0), tower = day < BARAD_DUR_FALL_DAY;
    const phase = dayPhase(day);
    if (r && r.tower === tower && r.phase === phase) {
      if (inside(viewBox(EDGE), r.box) && zoom - r.zoom < 0.9) return; // näher dran kommen feinere Striche dazu
    }
    requested = { box: viewBox(PAD), zoom, tower, phase };
    const quick = mesh && inside(viewBox(0), mesh.box) ? null : viewBox(QUICK_PAD);
    worker.postMessage({ type: "build", id: ++requestId, quick, box: requested.box, zoom, tower, day, k: mapZoomToKarteZoom(zoom, map.getContainer().clientWidth) });
  }

  const layer = {
    id: LAYER_ID,
    type: "custom",
    renderingMode: "2d",
    onAdd(_map, gl) {
      this.prog = program(gl, VS, FS);
      this.fade = crossFade(gl);
      this.u = Object.fromEntries(["u_view", "u_pal", "u_alpha", "u_origin"].map((k) => [k, gl.getUniformLocation(this.prog, k)]));
      this.vao = gl.createVertexArray();
      this.vbo = gl.createBuffer();
      this.ibo = gl.createBuffer();
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, false, 16, 8);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, false, 16, 12);
      gl.bindVertexArray(null);
      this.uploaded = null;
      this.palette = null;
    },
    onRemove(_map, gl) {
      this.fade.remove();
      gl.deleteTexture(this.palette);
      gl.deleteBuffer(this.vbo);
      gl.deleteBuffer(this.ibo);
      gl.deleteVertexArray(this.vao);
      gl.deleteProgram(this.prog);
    },
    render(gl) {
      const zoom = map.getZoom();
      if (!mesh || zoom <= HIRES_MIN_ZOOM || appState.layers?.symbols === false) return;
      const alpha = ramp(zoom, HIRES_MIN_ZOOM, HIRES_FULL_ZOOM);
      if (alpha < 1) this.fade.begin(); else this.fade.drop();
      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      if (this.uploaded !== mesh) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.STATIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
        this.uploaded = mesh;
      }
      const c = map.getCanvas(); // nicht der Rahmen: map.project() rechnet mit der Größe der Leinwand
      const w = c.clientWidth, h = c.clientHeight;
      const s = cssPxPerDataUnit(zoom);
      const o = map.project(dataToLngLat(mesh.box[0], mesh.box[1]));
      gl.uniform4f(this.u.u_view, (2 * o.x) / w - 1, 1 - (2 * o.y) / h, (2 * s) / w, (-2 * s) / h);
      gl.uniform2f(this.u.u_origin, mesh.box[0], mesh.box[1]);
      this.palette ??= paletteTexture(gl, appState.style);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.palette);
      gl.uniform1i(this.u.u_pal, 0);
      const k = mapZoomToKarteZoom(zoom, w);
      gl.uniform1fv(this.u.u_alpha, [1, ramp(zoom, ...MORE_ZOOM), ramp(zoom, ...LATE_ZOOM), ...STAGE_ZOOM.map((t) => ramp(k, t, t * STAGE_FADE))]);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
      if (alpha < 1) this.fade.end(alpha);
    },
  };

  /** Übersicht auf die gebackenen Bilder umstellen. Bis dahin zeigt sie die Bilder aus dem Export. */
  function useStamps(style) {
    if (appState.style !== style) return;
    const set = stampSets[style];
    if (!set) { worker.postMessage({ type: "stamps", style }); return; }
    if (!map.getSource("symbols")) return;
    addImages(map, set.images);
    map.getSource("symbols").setData(set.url);
    stats.looks = set.images.length;
  }

  const joinWater = () => { for (const [id, url] of Object.entries(waterUrls)) map.getSource(id)?.setData(url); };

  function attach() {
    useStamps(appState.style);
    if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
    map.addLayer(layer, map.getLayer(BEFORE_ID) ? BEFORE_ID : undefined);
    if (placesUrl) map.getSource("hires-landmarks")?.setData(placesUrl);
    joinWater();
  }

  worker.onmessage = ({ data }) => {
    if (data.type === "places") {
      placesUrl = data.url;
      stats.places = data.count;
      stats.details = data.details;
      dayEdges = data.dayEdges;
      stats.placeExtents = data.extents;
      stats.placeFrames = data.frames;
      map.getSource("hires-landmarks")?.setData(placesUrl);
    } else if (data.type === "labels") {
      stats.labelSpots = data;
      map.triggerRepaint();
    } else if (data.type === "ready") {
      stats.objects = data.count;
    } else if (data.type === "built") {
      // Auch ein schon überholter Ausschnitt zeigt beim Schieben mehr als der alte
      if (mesh && data.id < mesh.id) return;
      mesh = { id: data.id, box: data.box, verts: data.verts, index: new Uint32Array(data.index) };
      stats.features = data.features;
      stats.triangles = mesh.index.length / 3;
      stats.ms = data.ms;
      map.triggerRepaint();
    } else if (data.type === "stamps") {
      stampSets[data.style] = data;
      useStamps(data.style);
    } else if (data.type === "error") {
      stats.error = data.message;
      requested = null;
      setRoadsDrawn(map, false);
      console.warn("[hires_art] Vektor-Kunst nicht verfügbar:", data.message);
    }
  };
  // Nicht beenden: Mit dem Prozess verfallen auch seine Blob-Adressen, und jeder Stilwechsel lädt sie neu
  waterWorker.onmessage = ({ data }) => {
    if (data.error) console.warn("[hires_water] Ufer bleiben wie im Export:", data.error);
    waterUrls = data.urls ?? {};
    joinWater();
  };
  waterWorker.onerror = (e) => console.warn("[hires_water] Hintergrund-Prozess fehlgeschlagen:", e.message);
  worker.onerror = (e) => {
    stats.error = e.message || "Worker-Fehler";
    console.warn("[hires_art] Hintergrund-Prozess fehlgeschlagen:", stats.error);
  };

  initPaperGrain(map);
  loadRegions().then(() => {
    layer.palette = null;
    map.triggerRepaint();
  }).catch((err) => console.warn("[hires_art] Gegenden nicht geladen:", err.message));
  waterWorker.postMessage({ origin: window.location.origin });
  worker.postMessage({ type: "init", origin: window.location.origin, peaks: beaconPeaks(appState.world), labels: appState.world?.labels, cities: appState.world?.cities });
  map.on("move", refresh);
  map.on("moveend", refresh);
  map.on("resize", refresh);
  map.on("load", refresh);
  map.on("style.load", attach); // ein Stilwechsel verwirft eigene Ebenen, die Geometrie bleibt gleich
  return stats;
}
