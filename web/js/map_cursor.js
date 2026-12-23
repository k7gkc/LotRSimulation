/**
 * Mauszeiger über der Karte: ein Panzerhandschuh, offen beim Zeigen, zur Faust geschlossen beim Ziehen.
 * Formen und Farben wie _gauntlet() in middle_earth_hud.py, in Einheiten eines Rasters von 32 × 32.
 */

const SIZE = 32;
const STEEL = "rgb(104,92,82)", LIGHT = "rgb(150,138,124)", DARK = "rgb(70,61,54)", INK = "rgb(20,16,14)", RIM = "rgb(236,226,204)";

const OPEN = {
  angle: -30, shift: [-1.6, -1.2], hand: [10.5, 13, 12.5, 11, 3.4], cuff: [10, 23.2, 13.5, 6.8, 1.8],
  index: [13, 15, 13, 3.2, 1.95], thumb: [12, 20.5, 5.6, 15.4, 1.95],
  curled: [[17.2, 13.6, 17.2, 16.8, 1.85], [20.3, 14, 20.3, 17.2, 1.8], [22.9, 15.2, 22.7, 18.2, 1.6]],
};
const FIST = {
  angle: -12, shift: [0, -1.6], hand: [9, 13, 14.5, 11, 3.4], cuff: [9.4, 23.2, 13.8, 6.8, 1.8],
  index: null, thumb: [10, 21.6, 7.9, 16.2, 1.7],
  curled: [[10.9, 11.4, 10.9, 14.5, 1.85], [14.5, 10.9, 14.5, 14.5, 1.9], [18.1, 10.9, 18.1, 14.5, 1.9], [21.6, 11.6, 21.6, 14.8, 1.75]],
};

const turned = ({ angle, shift }, x, y) => {
  const a = (angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [16 + (x - 16) * c - (y - 16) * s + shift[0], 16 + (x - 16) * s + (y - 16) * c + shift[1]];
};

function draw(shape, ratio) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.translate(16 + shape.shift[0], 16 + shape.shift[1]);
  ctx.rotate((shape.angle * Math.PI) / 180);
  ctx.translate(-16, -16);
  ctx.lineCap = "round";
  const line = (color, ax, ay, bx, by, r) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * r;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  };
  const plate = (color, [x, y, w, h, r], grow = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - grow, y - grow, w + 2 * grow, h + 2 * grow, r + grow);
    ctx.fill();
  };
  const { hand, cuff, index, thumb, curled } = shape, fingers = [index, thumb, ...curled].filter(Boolean);
  const [hx, hy, hw] = hand, [cx, cy, cw] = cuff;

  for (const [color, grow] of [[RIM, 1.3], [INK, 0.85]]) { // heller Rand für dunkle Kartenteile, dann die Feder
    for (const [ax, ay, bx, by, r] of fingers) line(color, ax, ay, bx, by, r + grow);
    plate(color, hand, grow);
    plate(color, cuff, grow);
  }
  plate(DARK, cuff);
  if (!index) line(STEEL, ...thumb); // bei der Faust liegt der Daumen hinter der Hand
  plate(STEEL, hand);
  if (!index) line(INK, hx + 0.15, hy + 6.5, hx + 0.15, hy + 10.6, 0.32);
  for (const f of fingers) if (index || f !== thumb) line(STEEL, ...f);
  for (const f of fingers) { // Gelenke und Glanz
    const [ax, ay, bx, by, r] = f, len = Math.hypot(bx - ax, by - ay);
    const nx = (-(by - ay) / len) * r * 0.85, ny = ((bx - ax) / len) * r * 0.85;
    for (const t of f === index ? [0.36, 0.68] : [0.55]) {
      const px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
      line(INK, px + nx, py + ny, px - nx, py - ny, 0.3);
    }
    line(LIGHT, ax - r * 0.35, ay + (by - ay) * 0.12, bx - r * 0.35, by - (by - ay) * 0.12, 0.42);
  }
  line(INK, hx + 1.2, hy + 3.6, hx + hw - 1.2, hy + 3.6, 0.3);
  line(LIGHT, hx + 1.8, hy + 5.4, hx + hw - 2.4, hy + 5.4, 0.55);
  line(INK, cx + 0.6, cy + 0.2, cx + cw - 0.6, cy + 0.2, 0.45);
  for (const x of [cx + 3, cx + cw / 2, cx + cw - 3]) line(LIGHT, x, cy + 3.8, x, cy + 3.8, 0.8);
  return `url(${canvas.toDataURL()})`;
}

/** CSS für beide Zustände. Wer image-set nicht kennt, nimmt das einfache Bild, sonst die Hand des Systems. */
export function initMapCursor() {
  const rules = (shape, fallback) => {
    const spot = shape.index ? turned(shape, shape.index[2], shape.index[3] - shape.index[4] + 0.4).map((v) => Math.max(0, Math.round(v))) : [16, 16];
    const at = `${spot.join(" ")}, ${fallback}`, one = draw(shape, 1), set = `image-set(${one} 1x, ${draw(shape, 2)} 2x) ${at}`;
    return `cursor: ${one} ${at}; cursor: -webkit-${set}; cursor: ${set};`;
  };
  const map = "#map-stage .maplibregl-canvas-container.maplibregl-interactive";
  const style = document.createElement("style");
  style.textContent = `${map} { ${rules(OPEN, "grab")} }
${map}:active { ${rules(FIST, "grabbing")} }
${map}:active canvas { cursor: inherit !important; }`;
  document.head.append(style);
}
