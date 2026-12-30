/**
 * Felsen (hires_rock.js): Ein Fels, der als Bild gezeichnet ist, bekommt für gedrehte Karten einen Körper mit festen
 * Flanken. Vorher zeigte er jedem Betrachter dieselbe Vorderseite und drehte sich mit der Kamera.
 */

import { TONE as T } from "./hires_art.js";
import { offset } from "./hires_kit.js";
import { DEPTH, LOOSE, boxOf, crag } from "./hires_space.js";
import { lathe } from "./hires_solids.js";

const ROCK = new Set([T.ROCK_D, T.ROCK_M, T.ROCK_L, T.MORD_D, T.MORD_M, T.ASH]), ORDER = [T.STONE_L, T.STONE, T.ASH, T.ROCK_L, T.ROCK_M, T.TOWER_M, T.MORD_M, T.ROCK_D, T.TOWER_D, T.MORD_D]; // von hell nach dunkel
const areaOf = (ring) => { let a = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };
/** Ein großer Fels, der als Bild gezeichnet ist? */
crag.is = function isRock(q) {
  if ((q.kind !== "card" && q.kind !== "under") || q.fix || q.tree) return false;
  const b = boxOf(q.items, true), w = b ? b.x1 - b.x0 : 0, h = b ? b.y1 - b.y0 : 0;
  if (w < 5 || h < 3 || h > 1.5 * w) return false;
  if (q.rock) return true;
  let most = 0, tone = null, all = 0;
  for (const i of q.items) { if (i.tone === T.INK || LOOSE.has(i.tone) || i.f?.soft) continue; const a = areaOf(i.ring); all += a; if (a > most) { most = a; tone = i.tone; } }
  return ROCK.has(tone) && most > 0.4 * w * h;
}
/**
 * Fels als Körper: Der Umriss der Zeichnung gibt je Höhe die Breite, daraus wird ein Block mit festen Flanken. Hell ist
 * immer die Westseite. Was sonst noch auf dem Bild ist, etwa ein Höhlentor, bleibt vorn daran.
 */
crag.body = function rockBody(t, q, done) {
  const { x0, x1, y0, y1 } = boxOf(q.items, true), H = y1 - y0, stones = [], rest = [], N = 20, R = Math.min(0.8, Math.max(0.5, (0.6 * H) / (x1 - x0))), // schlanke Felsen sind fast rund
     deep = q.plan < 1 ? q.plan : DEPTH;
  q.items.forEach((i, n) => {
    const next = q.items[n + 1], a = areaOf(i.ring);
    if (i.tone === T.INK && next && next.ring.length === i.ring.length && next.tone !== T.INK) { if (!ORDER.includes(next.tone)) rest.push(i); return; }
    if (ORDER.includes(i.tone)) { if (a > 0.6) stones.push({ tone: i.tone, ring: i.ring, a }); return; }
    if (i.tone === T.HATCH || i.tone === T.SHADOW || (i.tone === T.INK && a < 1)) return;
    rest.push(i);
  });
  if (!stones.length) return [q];
  const sum = new Map(); for (const s of stones) sum.set(s.tone, (sum.get(s.tone) ?? 0) + s.a);
  const whole = [...sum.values()].reduce((a, b) => a + b, 0), tones = [...sum].filter((e) => e[1] > 0.14 * whole).sort((a, b) => b[1] - a[1]).slice(0, 3).map((e) => e[0]).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)), [hell, mitte, dunkel] = tones.length > 2 ? tones : [tones[0], tones[0], tones.at(-1)];
  const span = (y) => { let a = Infinity, b = -Infinity; for (const { ring } of stones) for (let i = 0; i < ring.length; i++) { const p = ring[i], e = ring[(i + 1) % ring.length]; if (p[1] > y !== e[1] > y) { const x = p[0] + ((y - p[1]) / (e[1] - p[1])) * (e[0] - p[0]); a = Math.min(a, x); b = Math.max(b, x); } } return b > a ? [a, b] : null; };
  const cx = (x0 + x1) / 2, steps = [0.04, 0.3, 0.55, 0.78, 0.95].map((f) => [f, span(y1 - f * H)]).filter((e) => e[1]);
  if (steps.length < 3) return [q];
  const half = steps[0][1][1] - steps[0][1][0], top = steps.at(-1)[1], tall = Math.max(0.5 * H, H - ((half + top[1] - top[0]) / 2) * R * deep), cd = (-half / 2) * R;
  let seed = Math.round((x0 * 7.3 + y0 * 13.7) * 1000) >>> 0;
  const rng = () => { seed = (seed + 0x6d2b79f5) >>> 0; let v = Math.imul(seed ^ (seed >>> 15), 1 | seed); v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v; return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
  const spur = Array.from({ length: N }, () => rng());
  const rings = steps.map(([f, [a, b]], k) => ({ z: k === 0 ? 0 : (f / 0.95) * tall, pts: Array.from({ length: N }, (_, i) => {
    const w = (i / N) * Math.PI * 2, s = Math.sin(w), co = Math.cos(w), rib = (i % 2 ? 0.05 : -0.13) + (spur[i] - 0.5) * 0.24 + (rng() - 0.5) * 0.1; // Rippe und Rinne im Wechsel
    const square = (v) => Math.sign(v) * Math.abs(v) ** 0.55, half = (b - a) / 2; // eckiger als eine Ellipse
    return [(a + b) / 2 - cx + square(co) * half * (1 + rib * 0.6), cd + square(s) * half * R * (1 + rib * 1.3)];
  }) }));
  const items = [], D = q.d ?? y1 + q.z, up = D - y1, at0 = t.at(q, cx, D), { c, s } = t, sink = q.sink ?? 0, g = deep;
  const b = { at: (dx, dd, dz) => [at0[0] + dx * c + dd * s, at0[1] - up + sink + (dd * c - dx * s) * g - dz, dx, dd], sees: ([u, v, z]) => v * c - u * s + z * g > 0.03 };
  const pen = { add: (l, tone, ring, f) => items.push({ l, tone, ring, f }) };
  const tone = ([u, v, z]) => { const d = u * -0.72 + v * 0.34 + z * 0.45; return d > 0.4 ? hell : d > 0.02 ? mitte : dunkel; };
  lathe(pen, b, 0, rings, tone, { rough: true, foot: Math.min(6, H * 0.3), each: ({ at, k }) => { // Klüfte laufen den Hang hinab
    for (let n = 0; n < Math.round(half / 14 + 0.6); n++) { const u = rng(), v = 0.5 + rng() * 0.5, w = 0.1 + rng() * 0.12, e = v - 0.3 - rng() * 0.4; if (e > 0 || k > 0) pen.add(3, T.HATCH, [at(u, v), at(Math.min(1, u + w), v), at(Math.min(1, u + w * 0.4), Math.max(0, e))]); }
  } });
  const cap = rings.at(-1); pen.add(4, T.INK, offset(cap.pts.map((e) => b.at(...e, cap.z)), 0.1)); pen.add(5, mitte, cap.pts.map((e) => b.at(...e, cap.z)));
  // Was oben auf dem Fels steht, rückt mit auf seine Mitte. Von Süden bleibt es am selben Fleck.
  const by = cd * deep;
  for (const k of done) {
    if (k === q || k.still || k.kind === "flat" || k.kind === "under" || Math.abs((k.d ?? 1e9) - D) > 0.8 || !(k.z > up + 1) || k.x < x0 || k.x > x1) continue;
    if (k.kind === "solid") { const v = t.at(k, k.x, k.d), w = t.at(k, k.x, k.d + by), dx = w[0] - v[0], dy = w[1] - v[1] - by; for (const i of k.items) i.ring = i.ring.map(([x, y, ...e]) => [x + dx, y + dy, ...e]); }
    k.d += by; k.z += by;
  }
  const solid = { ...q, kind: "solid", x: cx, d: D, items, deep: q.kind === "under", squash: undefined, box: { x0, x1, y0, y1 }, loose: false };
  return rest.length ? [solid, { ...q, kind: "panel", front: true, d: D, x: cx, near: (q.near ?? 0) + 0.3, items: rest, low: solid.deep, loose: true }] : [solid];
}
