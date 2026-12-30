/**
 * Das Gelände zwischen den Gebirgen (swell.js), gerechnet von landschaft.py, je 4 Daten-Pixel ein Wert: Hebung, Gestalt und Moor.
 * Der Shader und die Standorte der Bäume und Häuser rechnen gleich, damit alles auf dem Boden steht.
 */

import { DATA_H, DATA_W } from "./proj.js";

export const SW = DATA_W / 4, SH = DATA_H / 4;
export const ZERO = 4; // um so viel ist die Gestalt angehoben gespeichert, Senken liegen darunter
const LIFT = (DATA_W / 2) * (DATA_H / 2), BYTES = SW * SH * 13; // dahinter liegt nur noch das Raster für hires_worker.js

/**
 * Drei Raster aus gebirge.bin. front: Ende von allem, was davor liegt. Alte Dateien haben sie nicht: null.
 * rise: so weit rückt nach oben, was dort steht, in 1/1000 Daten-Pixeln. form: Gestalt des Bodens, dazu ZERO. wet: Moor, 0 bis 255.
 * slope: Gefälle nach Osten und Süden, je 2 Daten-Pixel.
 */
export function swellOf(buf, front) {
  if (buf.byteLength !== front + BYTES + LIFT) return null;
  const n = SW * SH, part = (a, b) => buf.slice(front + a * n, front + b * n); // Kopien: Die Datei selbst kann danach weg
  return { rise: new Uint16Array(part(0, 2)), form: new Uint16Array(part(2, 4)), wet: new Uint8Array(part(4, 5)), slope: new Uint8Array(part(5, 13)) };
}
/** Was hires_worker.js braucht, um Dinge auf den Boden zu stellen. Der große Rest der Datei bliebe sonst ein zweites Mal im Speicher. */
export function groundOf(buf) {
  const swells = swellOf(buf, frontOf(buf));
  return { lift: new Uint8Array(buf.slice(buf.byteLength - LIFT)), rise: swells?.rise, wet: swells?.wet };
}
/** Wo die drei Raster beginnen, gerechnet aus der Zahl der Kacheln. */
export function frontOf(buf) {
  const n = (DATA_W / 256) * (DATA_H / 256), count = new Int16Array(buf, 0, n).reduce((k, v) => k + (v >= 0), 0);
  return n * 2 + count * 264 * 264 * 2 + (DATA_W / 16) * (DATA_H / 16);
}

/** Höhe an einer Stelle, weich wie im Shader (kubischer B-Spline). */
export function swellAt(a) {
  const at = (i, j) => a[Math.max(0, Math.min(SH - 1, j)) * SW + Math.max(0, Math.min(SW - 1, i))];
  const w = (f) => [(1 - f) ** 3 / 6, (4 - 6 * f * f + 3 * f ** 3) / 6, (1 + 3 * f + 3 * f * f - 3 * f ** 3) / 6, f ** 3 / 6];
  return (x, y) => {
    const u = x / 4 - 0.5, v = y / 4 - 0.5, i = Math.floor(u), j = Math.floor(v), p = w(u - i), q = w(v - j);
    let sum = 0;
    for (let n = 0; n < 4; n++) for (let m = 0; m < 4; m++) sum += p[m] * q[n] * at(i + m - 1, j + n - 1);
    return sum / 1000;
  };
}

export const SWELL_GLSL = `
uniform highp sampler2D u_swellMap;
uniform highp sampler2D u_formMap;
float cubic(highp sampler2D t, vec2 p) {
  vec2 q = p / 4.0 - 0.5, i = floor(q), f = q - i, n = vec2(${SW}.0, ${SH}.0);
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3, a = (i - 0.5 + w1 / g0) / n, b = (i + 1.5 + w3 / g1) / n;
  return g0.y * (g0.x * textureLod(t, a, 0.0).r + g1.x * textureLod(t, vec2(b.x, a.y), 0.0).r) + g1.y * (g0.x * textureLod(t, vec2(a.x, b.y), 0.0).r + g1.x * textureLod(t, b, 0.0).r);
}
float swell(vec2 p) { return cubic(u_swellMap, p); }
uniform sampler2D u_slopeMap;
vec2 slope(vec2 p) {
  vec2 v = (textureLod(u_slopeMap, p / vec2(${DATA_W}.0, ${DATA_H}.0), 0.0).rg * 255.0 - 128.0) / 127.0;
  return sign(v) * pow(abs(v), vec2(1.6667));
}
float form(vec2 p) { return cubic(u_formMap, p) - ${ZERO}.0; }`;
