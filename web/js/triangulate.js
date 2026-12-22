/**
 * Zerlegt kleine Polygone in Dreiecke (Ohren abschneiden). Die Zeichnungen haben selten mehr als
 * 40 Ecken, dafür reicht das einfache Verfahren. Überschlagene Ringe werden bestmöglich gefüllt.
 */
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** Schreibt Indizes ab `n` in `index`, Ecken beginnen bei `first`. Gibt das neue Ende zurück. */
export function triangulate(ring, index, n, first) {
  const len = ring.length;
  if (len < 3) return n;
  let area = 0, pos = 0, neg = 0;
  for (let i = 0; i < len; i++) {
    const a = ring[i], b = ring[(i + 1) % len], c = ring[(i + 2) % len];
    area += a[0] * b[1] - b[0] * a[1];
    const k = cross(a, b, c);
    if (k > 1e-9) pos++; else if (k < -1e-9) neg++;
  }
  const s = area >= 0 ? 1 : -1;
  if ((!pos || !neg) && len <= 24) { // konvex: Fächer
    for (let i = 1; i < len - 1; i++) { index[n++] = first; index[n++] = first + i; index[n++] = first + i + 1; }
    return n;
  }
  const idx = Array.from({ length: len }, (_, i) => i);
  let i = 0, miss = 0;
  while (idx.length > 3) {
    const m = idx.length;
    const ia = idx[(i + m - 1) % m], ib = idx[i % m], ic = idx[(i + 1) % m];
    const a = ring[ia], b = ring[ib], c = ring[ic];
    const turn = s * cross(a, b, c);
    if (Math.abs(turn) < 1e-9) { idx.splice(i % m, 1); i %= idx.length; miss = 0; continue; } // doppelter Punkt oder gerade Strecke
    let ear = turn > 0;
    if (ear) {
      for (const k of idx) {
        if (k === ia || k === ib || k === ic) continue;
        const p = ring[k];
        if (s * cross(a, b, p) > 0 && s * cross(b, c, p) > 0 && s * cross(c, a, p) > 0) { ear = false; break; }
      }
    }
    if (ear || miss > m) {
      if (ear || Math.abs(cross(a, b, c)) > 1e-9 && s * cross(a, b, c) > 0) { index[n++] = first + ia; index[n++] = first + ib; index[n++] = first + ic; }
      idx.splice(i % m, 1);
      miss = 0;
    } else {
      i++;
      miss++;
    }
    i %= idx.length;
  }
  index[n++] = first + idx[0]; index[n++] = first + idx[1]; index[n++] = first + idx[2];
  return n;
}
