/**
 * Wie viel einer Entdeckung sieht man auf der Karte? Rechnet mit denselben Flächen, die auch gezeichnet
 * werden: Berge, Bäume, Dörfer, benannte Orte und andere Entdeckungen, die davor liegen.
 * Läuft auf Anfrage des Schaukastens in hires_worker.js, nie beim normalen Kartenaufruf.
 */

const STEPS = 28; // Raster je Seite der Zeichnung

function inside(ring, x, y) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

/** Deckend ist eine Fläche ohne weichen Rand. Am auslaufenden Fuß von Bergen scheint das Gelände durch. */
const solid = (p) => !p.f?.soft && (p.f?.a ?? 1) > 0.6;
const opaqueAt = (p, y) => !p.f?.foot || p.f.foot.y - y > p.f.foot.len * 0.5;

/**
 * target: die Entdeckung, others: mögliche Nachbarn, eachPart(o, visit): Flächen eines Objekts als
 * (Reihenfolge, Fläche, Verschiebung x, y, Maßstab). Gibt { seen: 0 bis 1, by: verdeckendes Objekt } zurück.
 */
export function visibility(target, others, eachPart) {
  const own = [];
  eachPart(target, (sk, p) => { if (solid(p)) own.push([sk, p.ring]); });
  const pts = own.flatMap(([, ring]) => ring);
  if (!pts.length) return { seen: 1, by: null };
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const open = [];
  for (let i = 0; i < STEPS; i++) {
    for (let j = 0; j < STEPS; j++) {
      const x = x0 + ((i + 0.5) / STEPS) * (x1 - x0), y = y0 + ((j + 0.5) / STEPS) * (y1 - y0);
      const top = Math.max(-1, ...own.filter(([, ring]) => inside(ring, x, y)).map(([sk]) => sk));
      if (top >= 0) open.push({ x, y, top, hidden: false });
    }
  }
  if (!open.length) return { seen: 1, by: null };
  const blame = new Map();
  for (const o of others) {
    let n = 0;
    eachPart(o, (sk, p, ox, oy, k) => {
      if (!solid(p)) return;
      for (const q of open) {
        if (q.hidden || sk <= q.top) continue;
        const x = (q.x - ox) / k, y = (q.y - oy) / k;
        if (opaqueAt(p, y) && inside(p.ring, x, y)) { q.hidden = true; n++; }
      }
    });
    if (n) blame.set(o, n);
  }
  const by = [...blame].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  return { seen: open.filter((q) => !q.hidden).length / open.length, by };
}
