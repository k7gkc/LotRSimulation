/**
 * Bilder für die Übersicht (unter HIRES_MIN_ZOOM): Statt eines eigenen, kleinen Bildvorrats werden
 * hier echte Objekte der Karte mit denselben Zeichenfunktionen wie im Nahzoom auf kleine Bilder
 * gemalt. Aus jeder Sorte (Schneeberg, Düne, Dorf ...) werden bis zu MAX_LOOKS verschiedene Vertreter
 * gewählt, alle anderen Objekte der Sorte übernehmen die Zeichnung eines ähnlichen Vertreters, auch in
 * der Nahansicht. Beim Hineinzoomen ändert sich deshalb keine Form.
 * Läuft im Hintergrund-Prozess (hires_worker.js).
 */

import { mulberry32, TONE } from "./hires_art.js";
import { contactOf } from "./hires_fine.js";

const MAX_LOOKS = 36;
const PER_LOOK = 6;       // so viele Objekte teilen sich mindestens ein Bild
const PER_VILLAGE = 1;    // Dörfer fallen einzeln auf, jedes bekommt sein eigenes Bild
const SIZE_STEPS = 3;     // Vertreter je Größe, damit Striche beim Vergrößern nicht dick werden
/** Bildpunkte je Karteneinheit: fein für Stufe 5 und 6, grob darunter (dort würde Feines flimmern). */
export const RATIOS = Object.freeze({ "": 2, "~s": 0.9 });
/** Wahrzeichen (far_marks.js) stehen vergrößert da und brauchen mehr Bildpunkte. Ihre Bildmitte ist der Fuß. */
const FAR_RATIOS = Object.freeze({ "~l": 4.4 });
/** So viel feiner wird gemalt und dann verkleinert, sonst fransen aneinanderstoßende Flächen aus. Kleine Bilder brauchen mehr. */
const fineness = (ratio) => (ratio >= 2 ? 2 : 3);
const PEN = 0.8;          // mittlere Deckkraft der Feder, wie im Shader von hires_layer.js
const SLICE = 40;         // Millisekunden am Stück, dann kommen andere Anfragen dran
const FOOT_BANDS = 6;     // Auslauf am Fuß als Verlauf mit so vielen Stufen

/** Wählt Vertreter und trägt bei jedem Objekt `look` (Vertreter) ein. group(o) trennt, was verschieden aussieht. */
export function chooseLooks(objects, group) {
  const groups = new Map();
  for (const o of objects) {
    const k = group(o);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(o);
  }
  const looks = [];
  for (const [key, list] of groups) {
    const village = /^(village|ruin)_/.test(list[0].sprite);
    list.sort((a, b) => a.scale - b.scale || a.x - b.x);
    const rng = mulberry32(list.length * 7919 + key.length);
    const steps = list.length > 60 ? SIZE_STEPS : 1;
    for (let s = 0; s < steps; s++) {
      const part = list.slice(Math.floor((s * list.length) / steps), Math.floor(((s + 1) * list.length) / steps));
      const n = Math.max(1, Math.min(Math.ceil(MAX_LOOKS / steps), Math.ceil(part.length / (village ? PER_VILLAGE : PER_LOOK))));
      const chosen = [];
      for (let i = 0; i < n; i++) {
        const rep = part[Math.min(part.length - 1, Math.floor(((i + rng()) * part.length) / n))];
        rep.lookId ??= `look-${looks.push(rep) - 1}`;
        chosen.push(rep);
      }
      let last = -1;
      for (const o of part) {
        if (o.lookId) { o.look = o; continue; }
        if (village) { o.look = farthest(chosen, part, o); continue; }
        let i = Math.floor(rng() * n);
        if (i === last) i = (i + 1) % n;
        last = i;
        o.look = chosen[i];
      }
    }
  }
  return looks;
}

/** Das Bild, dessen nächstes Vorkommen am weitesten weg ist. So sehen Nachbardörfer verschieden aus. */
function farthest(chosen, part, o) {
  const near = new Map(chosen.map((c) => [c, Infinity]));
  for (const q of part) if (q.look || q.lookId) {
    const look = q.look || q;
    near.set(look, Math.min(near.get(look) ?? Infinity, Math.hypot(q.x - o.x, q.y - o.y)));
  }
  return chosen.reduce((a, b) => (near.get(b) > near.get(a) ? b : a));
}

function trace(ctx, ring) {
  ring.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

let sheet = null; // eine gemeinsame Leinwand für alle Bilder: Tausende eigene anzulegen kostet mehr als das Malen
function surface(w, h) {
  if (!sheet || sheet.canvas.width < w || sheet.canvas.height < h) {
    const old = sheet?.canvas;
    sheet = new OffscreenCanvas(Math.max(w, old?.width ?? 384), Math.max(h, old?.height ?? 384)).getContext("2d", { willReadFrequently: true });
  }
  sheet.setTransform(1, 0, 0, 1, 0, 0);
  sheet.globalAlpha = 1;
  sheet.clearRect(0, 0, w, h);
  return sheet;
}

/** parts = [{ tone, ring, f }] nach Zeichenreihenfolge, (x, y) kommt in die Bildmitte. */
function paint(parts, x, y, ratio, palette) {
  const FINE = fineness(ratio);
  let hw = 1, hh = 1;
  for (const { ring } of parts) for (const [px, py] of ring) { hw = Math.max(hw, Math.abs(px - x)); hh = Math.max(hh, Math.abs(py - y)); }
  const w = Math.min(512, Math.ceil(hw * ratio + 1) * 2), h = Math.min(512, Math.ceil(hh * ratio + 1) * 2);
  const ctx = surface(w * FINE, h * FINE), r = ratio * FINE;
  ctx.setTransform(r, 0, 0, r, (w * FINE) / 2 - x * r, (h * FINE) / 2 - y * r);
  for (const { tone, ring, f, size } of parts) {
    if (f?.min && size * ratio < f.min) continue; // auf dem kleinen Bild nicht zu sehen
    const color = palette[tone];
    if (!color) continue;
    const alpha = (f?.a ?? 1) * (tone === TONE.INK || tone === TONE.HATCH ? PEN : 1);
    ctx.fillStyle = color;
    if (f?.soft) { // weicher Fleck: drei ineinanderliegende Flächen
      const [cx, cy] = tone === TONE.SHADOW ? contactOf(ring) : [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length];
      ctx.globalAlpha = alpha / 3;
      for (const k of [1.05, 0.78, 0.5]) {
        ctx.beginPath();
        trace(ctx, ring.map(([px, py]) => [cx + (px - cx) * k, cy + (py - cy) * k]));
        ctx.fill();
      }
      continue;
    }
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    trace(ctx, ring);
    if (!f?.foot) { ctx.fill(); continue; }
    // unten ausblenden: oberhalb des Auslaufs voll, darin streifenweise weniger
    const top = f.foot.y - f.foot.len, band = f.foot.len / FOOT_BANDS;
    ctx.save();
    ctx.clip();
    ctx.fillRect(x - hw - 1, y - hh - 1, 2 * hw + 2, top - (y - hh - 1));
    for (let i = 0; i < FOOT_BANDS; i++) {
      const t = 1 - (i + 0.5) / FOOT_BANDS;
      ctx.globalAlpha = alpha * t * t * (3 - 2 * t);
      ctx.fillRect(x - hw - 1, top + i * band, 2 * hw + 2, band);
    }
    ctx.restore();
  }
  return { width: w, height: h, data: shrink(ctx.getImageData(0, 0, w * FINE, h * FINE).data, w, h, FINE) };
}

/** Mittelt je fine x fine Bildpunkte zu einem, Farben nach Deckkraft gewichtet. */
function shrink(src, w, h, fine) {
  const out = new Uint8Array(w * h * 4), row = w * fine * 4;
  for (let y = 0, o = 0; y < h; y++) {
    for (let x = 0; x < w; x++, o += 4) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0, s = y * fine * row + x * fine * 4; j < fine; j++, s += row) {
        for (let p = s; p < s + fine * 4; p += 4) {
          const q = src[p + 3];
          if (q) { r += src[p] * q; g += src[p + 1] * q; b += src[p + 2] * q; a += q; }
        }
      }
      if (a) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = a / (fine * fine); }
    }
  }
  return out;
}

const LOOSE = new Set([TONE.SHADOW, TONE.MIST, TONE.GLOW, TONE.SMOKE, TONE.GRASS, TONE.HATCH]);
const FINEST = 0.6;  // kleinere Teile verschwimmen in der Ferne, in Daten-Pixeln
const RIM = 1.7;     // Breite der Kontur in Bildpunkten
/** Aus der Ferne zählt der Umriss: Was klein oder lose ist, entfällt, der Rest bekommt mehr Kontrast und eine Tuschekontur. */
const farParts = (parts) => parts.filter((p) => !LOOSE.has(p.tone) && !p.f?.soft && p.size >= FINEST);
function embolden(image, ink) {
  const { width: w, height: h, data } = image, solid = new Float32Array(w * h), [r, g, b] = ink.match(/[\d.]+/g).map(Number), reach = Math.ceil(RIM);
  for (let i = 0; i < w * h; i++) solid[i] = data[i * 4 + 3] / 255;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    let near = 0;
    for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
      const u = x + dx, v = y + dy;
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      near = Math.max(near, solid[v * w + u] * Math.max(0, Math.min(1, RIM + 0.5 - Math.hypot(dx, dy))));
    }
    if (!near) continue;
    const o = i * 4, a = solid[i], under = near * (1 - a) * 0.8, sum = a + under, rgb = [r, g, b];
    const lum = data[o] * 0.3 + data[o + 1] * 0.59 + data[o + 2] * 0.11, clear = (lum - 140) * 1.22 + 140; // heller und dunkler, aber nicht bunter
    for (let c = 0; c < 3; c++) data[o + c] = (Math.max(0, Math.min(255, clear + (data[o + c] - lum) * 0.8)) * a + rgb[c] * under) / sum;
    data[o + 3] = sum * 255;
  }
  return image;
}

/**
 * Malt alle Vertreter. collect(o) liefert die Flächen eines Objekts, palette(o) seine Farbtafel.
 * name(o) ist der Name des Bildes. pause() wird zwischendurch aufgerufen, damit eine Anfrage für die Nahansicht nicht warten muss.
 */
export async function paintLooks(looks, collect, palette, pause, name) {
  const images = [];
  let since = performance.now();
  for (const o of looks) {
    if (performance.now() - since > SLICE) { await pause(); since = performance.now(); }
    const parts = collect(o);
    for (const [suffix, ratio] of Object.entries(o.far ? FAR_RATIOS : RATIOS)) {
      const image = o.far ? embolden(paint(farParts(parts), o.x, o.far.y, ratio, palette(o)), palette(o)[TONE.INK]) : paint(parts, o.x, o.y, ratio, palette(o));
      images.push({ id: name(o) + suffix, pixelRatio: ratio, ...image });
    }
  }
  return images;
}
