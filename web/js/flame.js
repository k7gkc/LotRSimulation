/**
 * Lodernde Feuer (flame.js): Eine Flamme wird einmal in FRAMES Bildern gerechnet, die ohne Sprung ineinander übergehen, dazu ein
 * Rauchballen. Danach kostet ein Feuer nur noch wenige Bilder auf der Leinwand (overlay_fx.js).
 */

const FRAMES = 28, W = 56, H = 84, TURN = 1.5; // so viele Sekunden dauert ein Umlauf
const RAMP = {
  farbe: [[0, 120, 22, 8], [0.3, 214, 62, 14], [0.58, 250, 142, 34], [0.82, 255, 212, 96], [1, 255, 246, 206]],
  papier: [[0, 110, 34, 14], [0.3, 184, 66, 24], [0.58, 222, 126, 44], [0.82, 240, 190, 98], [1, 250, 232, 190]],
  nacht: [[0, 130, 24, 8], [0.3, 226, 70, 16], [0.58, 255, 150, 40], [0.82, 255, 220, 112], [1, 255, 250, 220]],
};
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const soft = (t) => t * t * (3 - 2 * t), step = (a, b, v) => soft(Math.max(0, Math.min(1, (v - a) / (b - a))));
/** Rauschen, das sich in y alle `loop` Felder wiederholt. */
function noise(x, y, loop) {
  const i = Math.floor(x), j = Math.floor(y), f = soft(x - i), g = soft(y - j), m = (v) => ((v % loop) + loop) % loop;
  const a = hash(i, m(j)), b = hash(i + 1, m(j)), c = hash(i, m(j + 1)), d = hash(i + 1, m(j + 1));
  return (a * (1 - f) + b * f) * (1 - g) + (c * (1 - f) + d * f) * g;
}
const colorAt = (ramp, v) => { const i = Math.max(1, ramp.findIndex(([t]) => v <= t)), [a, ...p] = ramp[i - 1], [b, ...q] = ramp[i], t = (v - a) / (b - a); return p.map((c, k) => c + (q[k] - c) * t); };

const sheets = {};
function sheet(style) {
  if (sheets[style]) return sheets[style];
  const c = document.createElement("canvas"), ramp = RAMP[style] ?? RAMP.farbe;
  c.width = W * FRAMES; c.height = H;
  const ctx = c.getContext("2d"), img = ctx.createImageData(c.width, H);
  for (let k = 0; k < FRAMES; k++) for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const y = 1 - (py + 0.5) / H, x = ((px + 0.5) / W) * 2 - 1, t = (k / FRAMES) * 4; // läuft genau vier Felder nach oben
    const sway = (noise(3.7, y * 2 - t, 4) - 0.5) * 0.8 * y + (noise(x * 2 + 17, y * 4 - t * 2, 8) - 0.5) * 0.3 * y, tongue = noise((x + sway) * 3.4 + 9, y * 2 - t, 4), fine = noise((x + sway) * 7 + 31, y * 6 - t * 2, 8);
    const wide = 0.72 * Math.pow(1 - y, 0.5) * step(-0.2, 0.2, y), body = 1 - Math.abs(x + sway) / Math.max(0.02, wide);
    const v = body * 1.05 + 0.34 - y * 0.34 - (tongue * 1.25 + fine * 0.62) * (0.2 + y * 0.86);
    const heat = Math.max(0, Math.min(1, v * 1.12 - y * 0.1)), a = step(0.02, 0.34, v) * step(0, 0.16, y) * step(1, 0.93, Math.abs(x)), o = (py * c.width + k * W + px) * 4;
    colorAt(ramp, heat).forEach((q, i) => { img.data[o + i] = q; });
    img.data[o + 3] = a * 232;
  }
  ctx.putImageData(img, 0, 0);
  return (sheets[style] = c);
}

const puffs = {};
function puff(style) {
  if (puffs[style]) return puffs[style];
  const c = document.createElement("canvas"), n = 64;
  c.width = c.height = n;
  const ctx = c.getContext("2d"), img = ctx.createImageData(n, n), tone = style === "nacht" ? [78, 82, 98] : style === "papier" ? [116, 98, 80] : [74, 68, 66];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x / n) * 2 - 1, v = (y / n) * 2 - 1, d = Math.hypot(u, v) + (noise(x / 9, y / 9, 99) - 0.5) * 0.55, o = (y * n + x) * 4, lit = 1 + 0.25 * -(u + v) * 0.5;
    tone.forEach((q, i) => { img.data[o + i] = Math.min(255, q * lit); });
    img.data[o + 3] = 255 * step(0.95, 0.1, d);
  }
  ctx.putImageData(img, 0, 0);
  return (puffs[style] = c);
}

/** Flamme mit dem Fuß bei (x, y), Breite und Höhe in Bildpunkten. seed: läuft versetzt zu den anderen. */
export function drawFlame(ctx, style, x, y, wide, high, now, seed = 0) {
  const at = (((now / TURN + seed * 0.37) % 1) + 1) % 1 * FRAMES, i = Math.floor(at), f = at - i, img = sheet(style), was = ctx.globalAlpha;
  ctx.drawImage(img, i * W, 0, W, H, x - wide / 2, y - high, wide, high);
  ctx.globalAlpha = was * f; // das nächste Bild blendet darüber ein, so ruckt nichts
  ctx.drawImage(img, ((i + 1) % FRAMES) * W, 0, W, H, x - wide / 2, y - high, wide, high);
  ctx.globalAlpha = was;
}

/** Rauchfahne: Ballen steigen auf, treiben mit dem Wind nach Osten und werden dabei größer und blasser. */
export function drawSmoke(ctx, style, x, y, size, now, seed = 0, strength = 1) {
  const img = puff(style), n = 9, was = ctx.globalAlpha;
  for (let k = 0; k < n; k++) {
    const t = (((k / n + now / 7.5 + seed * 0.21) % 1) + 1) % 1, r = size * (0.24 + 1.0 * t), wob = Math.sin(k * 2.4 + seed + now * 0.35) * 0.22 * t;
    ctx.globalAlpha = was * strength * 0.85 * step(0, 0.14, t) * (1 - t) ** 1.2;
    ctx.drawImage(img, x + (t * t * 1.7 + wob) * size - r / 2, y - t * 2.9 * size - r / 2, r, r);
  }
  ctx.globalAlpha = was;
}
