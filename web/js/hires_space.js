/**
 * Raum (hires_space.js): Aus einer Zeichnung, die für den Blick von Süden gemacht ist, wird eine Ansicht aus jeder
 * Richtung. Jedes Bauteil steht an seinem Platz im Grundriss. Dreht sich die Karte, wandern die Plätze mit, Häuser und
 * Mauern zeigen eine andere Seite (hires_solids.js), und was am Boden liegt, bleibt fest auf der Karte.
 *
 * Von Süden ändert sich nichts: Dann laufen alle Zeichnungen ohne Umweg in den Stift.
 *
 * Eine Zeichnung mischt Tiefe und Höhe in y. Ohne Hinweis gilt y als Tiefe: Was weiter oben steht, steht weiter hinten.
 *   p.on(z, f, lift)    f steht z höher, etwa auf einer Stufe oder einem Fels. lift: liegt so weit vor seinem Sockel
 *   p.hill(form, f)     f steht auf einem runden Hügel { x, y, r, h }: y ist die Mitte am Boden, r der Halbmesser
 *   p.flat(f, key)      liegt am Boden: Wasser, Wege, Felder. Gleicher key: kommt ins selbe Bauteil, etwa alle Tümpel eines Moors
 *   p.card(x, y, f)     steht aufrecht auf (x, y) und sieht von allen Seiten ähnlich aus: Türme, Bäume, Gestalten
 *   p.panel(x, y, f)    ebene Fläche nach Süden: Zäune, Tore, Bilder an einer Wand. front: nur von vorn zu sehen
 *   p.under(f)          Hügel und Fels unter allem anderen
 *   p.more(f)           gibt es nur gedreht: Rückseiten, die man von Süden nicht sieht
 *   p.south(f)          gibt es nur von Süden
 * plan im Eintrag eines Ortes oder Fundes: so stark ist die Tiefe gestaucht. 1 heißt maßstäblich auf der Karte, etwa am Ufer.
 */

import { TONE as T, fx } from "./hires_art.js";
import { back } from "./view_dir.js";

/** Blickrichtung, für die gerade gezeichnet wird. Setzt hires_worker.js. */
export const sight = { dir: [1, 0] };
const turned = () => sight.dir[1] !== 0 || sight.dir[0] < 0;
/** f so ausführen, als sähe man von Süden, etwa für die Bilder der Übersicht. */
export function southward(f) {
  const was = sight.dir;
  sight.dir = [1, 0];
  try { return f(); } finally { sight.dir = was; }
}

export const PLAN = 0.46;  // übliche Stauchung der Tiefe im Grundriss einer Zeichnung, am Ufer gilt 1
export const DEPTH = 0.42; // so stark ist die Tiefe eines Baukörpers in der Schrägansicht gestaucht
/** Felsen als Körper, trägt hires_rock.js hier ein. */
export const crag = {};
const LYING = new Set([T.EARTH, T.WATER, T.WATER_L, T.FOAM, T.RIVER, T.RIVER_BANK, T.SHADOW, T.GRASS, T.GRASS_L, T.SAND, T.SAND_D]);
const BIRD = new Set([T.INK, T.TOWER_D, T.TOWER_M, T.BARK_D, T.WHITE, T.WHITE_D]);
export const LOOSE = new Set([T.SHADOW, T.GLOW, T.MIST, T.SMOKE]);

export const boxOf = (items, skip) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const { tone, ring, f } of items) {
    if (skip && (LOOSE.has(tone) || f?.soft)) continue;
    for (const [x, y] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return x1 < x0 ? null : { x0, y0, x1, y1 };
};

const WET = new Set([T.WATER, T.WATER_L, T.RIVER, T.ICE].filter((t) => t !== undefined));
const GREEN = new Set([T.HILL_M, T.HILL_L, T.HILL_D, T.GRASS, T.GRASS_L, T.MOSS]);
/** Lange niedrige Teile sind Zäune oder Mauern und drehen sich weg. Alles andere steht aufrecht, breite Teile sind von der Seite schmaler. Städte (town) sind rundherum gleich breit. */
const shapeOf = (w, h, town) => (town ? { kind: w > 5 && w > 2.2 * h ? "panel" : "card" } : w > 5 && w > 3.2 * h ? { kind: "panel" } : { kind: "card", slim: w > 5 && w > 1.2 * h ? 0.6 : undefined });
/** Runder grüner Hügel? Entscheidend ist die größte Fläche. */
function isMound(k, b) {
  if (k.kind === "solid" || k.kind === "panel" || b.y1 - b.y0 < 1.6 || b.x1 - b.x0 < 5) return false;
  look(k);
  return Boolean(k.mound);
}
/** Tiefe eines runden Hügels im Verhältnis zur Breite, aus der Zeichnung geschätzt: Etwa die Hälfte der gezeichneten Höhe ist Boden. */
const moundDeep = (b) => Math.max(0.3, Math.min(0.8, (b.y1 - b.y0) / (b.x1 - b.x0)));
/** Teich oder See: Die größte Fläche ist Wasser. */
const isLake = (k, b) => { look(k); return k.lake && b.x1 - b.x0 > 1.6 * (b.y1 - b.y0); };
function look(k) {
  if (k.green !== k.items.length) {
    let most = 0;
    for (const i of k.items) { if (i.tone === T.INK || LOOSE.has(i.tone)) continue; const q = boxOf([i]), a = (q.x1 - q.x0) * (q.y1 - q.y0); if (a > most) { most = a; k.mound = GREEN.has(i.tone); k.lake = WET.has(i.tone); } }
    k.green = k.items.length;
  }
}

export class Stage {
  constructor(dir) {
    [this.c, this.s] = dir;
    this.mid = sight.mid; // Tiefe der Achse, um die sich die Zeichnung dreht
    this.dir = dir;
    this.plan = 1;
    this.z = 0;
    this.mount = null;
    this.open = null;  // ausdrücklich angelegtes Bauteil
    this.loose = null; // sonst: laufende Gruppe der Zeichnung
    this.mute = 0;
    this.lift = 0;     // steht vor dem, worauf es steht
    this.pieces = [];
  }

  /** Stelle im Grundriss -> Ansicht. d ist die Tiefe, wie sie von Süden auf dem Blatt steht. */
  view(x, d) { const m = this.plan === 1 ? 0 : this.mid, q = (d - m) / this.plan; return [x * this.c + q * this.s, m + (q * this.c - x * this.s) * this.plan]; }

  /** Punkt der Zeichnung -> Stelle im Grundriss und Höhe. */
  locate(x, y) {
    return this.mount ? this.dome(this.mount, x, y) : { x, d: y + this.z, z: this.z };
  }
  /** Stelle auf einer runden Kuppe: Aus der Höhe im Bild wird Höhe und Tiefe am Südhang. */
  dome(mount, x, y) {
    const { x: hx, y: hy, r, h, deep = this.plan } = mount, u = (x - hx) / r, rest = Math.max(0, 1 - u * u);
    const top = (w) => { const t = Math.max(0, 1 - u * u - w * w); return h * t * (2 - t); }; // Kuppe, die flach ausläuft
    let a = 0, b = Math.sqrt(rest);
    const at = (w) => w * r * deep - top(w) + hy;
    if (y >= at(b)) return { x, d: y, z: 0 };
    for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (at(m) < y) a = m; else b = m; }
    const z = top(b);
    return { x, d: y + z, z };
  }

  next() { this.loose = null; }

  /** Wie locate(). Ist (x, y) die Oberseite eines schon gezeichneten Teils (Turm auf Turm, Baum auf Fels), steht es dort. */
  rest(x, y, end = this.pieces.length) {
    for (let i = end - 1, n = 0; i >= 0 && n < 40; i--) {
      const k = this.pieces[i];
      if (k.kind === "flat" || k.kind === "under" || k.base !== this.z || k.mount !== this.mount) continue;
      if (k.kind === "auto" && k.items.every((i) => LYING.has(i.tone))) continue; // Wasser und Erde tragen nichts, dort steht man am Boden
      n++;
      const b = this.frame(k);
      if (b && isMound(k, b) && x > b.x0 && x < b.x1 && y > b.y0 - 2 && y < b.y1) return { ...this.onMound(k, b, x, y), near: 0.02 };
      if (!b || x < b.x0 || x > b.x1 || y < b.y0 - Math.min(2.4, 0.3 * (b.y1 - b.y0)) || y > b.y0 + 0.55 * (b.y1 - b.y0) || b.y1 - b.y0 < 1.5) continue;
      const { d, sink = 0 } = k.d === undefined ? this.anchor(k, i, b) : k;
      return { x, d, z: d - y, sink, near: (k.near ?? 0) + 0.02 };
    }
    return this.locate(x, y);
  }
  /** Platz einer noch laufenden Gruppe: Auch sie kann schon auf etwas stehen. */
  anchor(k, i, b) {
    if (k.settled?.n !== k.items.length) k.settled = { n: k.items.length, at: this.rest(footX(k.items, b), b.y1, i) };
    return k.settled.at;
  }
  onMound(k, b, x, y) {
    if (this.plan === 1) { // maßstäblich ist der Hügel eine Ellipse, von der Seite nur so breit, wie er tief ist
      const m = (b.x0 + b.x1) / 2, r = (b.x1 - b.x0) / 2, rd = r * moundDeep(b), base = (k.d ?? this.mid0(b) + k.z) - k.z, h = Math.max(1, base - b.y0), at = this.dome({ x: m, y: base, r, h, deep: rd / r }, x, y);
      const dx = x - m, dd = at.d - base, u = (dx * this.c + dd * this.s) / Math.hypot(r * this.c, rd * this.s), t = Math.max(0, 1 - u * u), low = dd * this.c - dx * this.s;
      return { x, d: at.d + k.z, z: at.d + k.z - y, sink: (k.sink ?? 0) + Math.max(0, -h * t * (2 - t) - low + (at.d - y)) + Math.max(0, dx * this.s - dd * this.c) / r * h * 0.5 };
    }
    const base = (k.d ?? this.mid0(b) + k.z) - k.z, at = this.dome({ x: (b.x0 + b.x1) / 2, y: base, r: (b.x1 - b.x0) / 2, h: Math.max(1, base - b.y0) }, x, y);
    // Was hinter der Kuppe steht, verschwindet hinter ihrem Rand und schwebt nicht darüber
    const mx = (b.x0 + b.x1) / 2, r = (b.x1 - b.x0) / 2, dx = x - mx, q = (at.d - base) / this.plan, u = (dx * this.c + q * this.s) / r, t = Math.max(0, 1 - u * u);
    const foot = (q * this.c - dx * this.s) * this.plan - (at.d - y), rim = -(base - b.y0) * t * (2 - t);
    return { x, d: at.d + k.z, z: at.d + k.z - y, sink: (k.sink ?? 0) + Math.max(0, rim - foot) + Math.max(0, dx * this.s - q * this.c) / r * (base - b.y0) * 0.5 };
  }
  /** Mitte eines Hügels am Boden: Sein gezeichneter Rand liegt davor. */
  mid0(b) { return this.plan === 1 ? b.y1 - ((b.x1 - b.x0) / 2) * moundDeep(b) : b.y1 - Math.min((b.y1 - b.y0) * 0.35, ((b.x1 - b.x0) / 4) * this.plan); }
  frame(k) {
    if (k.kind === "solid") return k.box;
    if (k.size !== k.items.length) { k.size = k.items.length; k.edge = boxOf(k.items, true); }
    return k.edge;
  }

  add(l, tone, ring, f) {
    if (this.mute) return;
    const to = this.open ?? (this.loose ??= this.piece("auto"));
    to.items.push({ l, tone, ring, f });
  }

  piece(kind, o = {}) {
    const q = { kind, items: [], z: this.z, mount: this.mount, plan: this.plan, lift: this.lift, ...o, base: this.z };
    this.pieces.push(q);
    return q;
  }

  /** f zeichnet in ein eigenes Bauteil. Steckt es schon in einem, gehört es dazu. */
  into(kind, o, f) {
    if (this.open || this.mute) return f();
    this.loose = null;
    this.open = this.piece(kind, o);
    try { return f(); } finally { this.open = null; this.loose = null; }
  }

  /** Fertige Flächen in Ansicht-Koordinaten, von hinten nach vorn: { sk, tone, polys, fx, at, flat }. */
  finish() {
    if (this.rocky) this.facade();
    const done = [];
    for (const q of this.pieces.flatMap((k) => (k.kind === "auto" ? apart(k) : k))) {
      if (!q.items.length) continue;
      if (q.kind !== "flat" && q.kind !== "solid" && !q.fix && q.items.every((i) => LOOSE.has(i.tone) || i.f?.soft) && !q.items.every((i) => LYING.has(i.tone))) { // Rauch, Dunst, Schein
        const b = boxOf(q.items), x = q.items[0].tone === T.SMOKE ? footX(q.items, b) : (b.x0 + b.x1) / 2, big = b.x1 - b.x0 > 14;
        const over = big ? null : this.pieces.reduce((best, k) => { // steigt vom nächsten Teil darunter auf
          const e = k !== q && k.kind !== "flat" && k.items.length && !k.items.every((i) => LOOSE.has(i.tone)) && this.frame(k);
          if (!e || x < e.x0 || x > e.x1 || b.y1 < e.y0 - 6 || b.y1 > e.y1 + 0.5) return best;
          const gap = Math.abs(b.y1 - e.y0); return !best || gap < best.gap ? { gap, d: k.d ?? this.spot(k, x, e.y1).d } : best;
        }, null);
        const d = over ? over.d : big ? this.mid : this.spot(q, x, b.y1).d;
        done.push({ ...q, kind: "card", x, d, z: d - b.y1, near: big ? -1e3 : 0.05 });
        continue;
      }
      if (q.kind !== "auto") { if (q.kind === "card") { q.box = boxOf(q.items, true); q.loose = true; }
        const g = q.kind === "flat" && boxOf(q.items), hill = g && done.find((k) => k.box && isMound(k, k.box) && g.x1 - g.x0 < 0.8 * (k.box.x1 - k.box.x0) && (g.x0 + g.x1) / 2 > k.box.x0 && (g.x0 + g.x1) / 2 < k.box.x1 && g.y1 < k.box.y1 - 0.3 && g.y0 > k.box.y0 - 1);
        if (hill) join(hill, q.items, g); else done.push(q); // ein Weg am Hang gehört zum Hang
        continue;
      }
      const firm = q.items.filter((i) => i.tone !== T.SHADOW), shade = q.items.filter((i) => i.tone === T.SHADOW);
      if (shade.length) done.push({ ...q, kind: "flat", items: shade });
      if (!firm.length) continue;
      if (firm.every((i) => (LYING.has(i.tone) || i.tone === T.HATCH) && !i.f?.foot)) { done.push({ ...q, kind: "flat", items: firm }); continue; }
      const b = boxOf(firm, true) ?? boxOf(firm), w = b.x1 - b.x0, h = b.y1 - b.y0, fx0 = footX(firm, b);
      if (isLake({ items: firm }, b)) { done.push({ ...q, kind: "flat", items: firm }); continue; }
      const knoll = done.findLast((k) => k.box && k.base === q.base && isMound(k, k.box) && fx0 > k.box.x0 && fx0 < k.box.x1 && b.y1 > k.box.y0 - 2 && b.y1 < k.box.y1 - 0.2);
      const above = knoll && done.slice(done.indexOf(knoll) + 1).some((k) => k.box && k.kind !== "flat" && fx0 > k.box.x0 && fx0 < k.box.x1 && b.y1 < k.box.y1 - 0.4 && b.y1 > k.box.y0 - 0.4);
      if (knoll && !above) { done.push({ ...q, ...this.onMound(knoll, knoll.box, fx0, b.y1), near: 0.02, ...shapeOf(w, h, this.town), items: firm, box: b, loose: true }); continue; }
      const last = this.holder(done, b, q, fx0);
      if (last) { // sitzt auf oder an einem anderen Teil: Fenster, Dach, Kopf, Fahne
        if (last.kind === "solid") { const { d, z } = last, m = (last.box.x0 + last.box.x1) / 2;
          if ((b.y1 < last.box.y0 + 1.6 || (b.y0 < last.box.y0 - 1.5 && b.y1 < last.box.y0 + 0.5 * (last.box.y1 - last.box.y0))) && Math.abs(fx0 - m) < 1.2) { done.push({ ...q, kind: "card", x: m, d, z: d - b.y1, near: 0.3, items: firm, box: b }); continue; } // Fahne oder Feuer obenauf
          done.push({ ...q, kind: "panel", x: (b.x0 + b.x1) / 2, d: d + 0.02, z: Math.max(z, 0), items: firm, front: true, on: last }); }
        else join(last, firm, b);
        continue;
      }
      const at = this.spot(q, fx0, b.y1), one = { items: firm, kind: "auto" };
      if (w < 3 && h < 1.8 && w > h && b.y1 < -8 && firm.every((i) => BIRD.has(i.tone))) Object.assign(at, { d: this.mid, z: this.mid - b.y1 }); // Vögel kreisen über der Mitte
      if (isMound(one, b)) Object.assign(at, { x: (b.x0 + b.x1) / 2, d: this.mid0(b) + q.z });
      done.push({ ...q, ...at, ...(one.mound ? { kind: "card", slim: this.plan === 1 ? moundDeep(b) : undefined } : shapeOf(w, h, this.town)), items: firm, box: b, loose: true });
    }
    for (let i = done.length - 1; i >= 0 && !this.rocky; i--) if (crag.is?.(done[i])) done.splice(i, 1, ...crag.body(this, done[i], done)); // große Felsen werden Körper
    this.done = done;
    const out = [];
    done.forEach((q, i) => {
      const lies = q.kind === "flat" || q.kind === "under" || q.low || q.deep;
      const v = lies ? -1e6 : this.at(q, q.x, q.d)[1] + (q.near ?? 0) + (q.lift ?? 0);
      out.push([lies ? 0 : 1, v, i, q]);
    });
    out.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    const flat = [];
    let sk = 0;
    for (const [, , , q] of out) sk = this.emit(q, sk, flat);
    return flat;
  }

  /** Tor im Fels: Alles außer Fels, Bäumen und Boden sieht man nur von vorn. */
  facade() {
    const size = (q) => { const b = q.items.length && boxOf(q.items, true); return b ? (b.x1 - b.x0) * (b.y1 - b.y0) : 0; };
    const rock = this.pieces.filter((q) => q.kind !== "flat").reduce((a, q) => (a && size(a) * 1.25 >= size(q) ? a : q), null), rest = this.pieces.filter((q) => q !== rock && q.items.length && q.kind !== "flat" && !q.tree);
    if (!rock || !rest.length) return;
    const items = [];
    rest.forEach((q, n) => q.items.forEach((i) => items.push({ ...i, l: n * 60 + i.l }))); // Ebenen bleiben in der Reihenfolge der Zeichnung
    const b = boxOf(items), r = boxOf(rock.items), y = Math.max(b.y1, r.y1);
    Object.assign(rock, { kind: "card", x: (r.x0 + r.x1) / 2, d: r.y1, z: 0, mirror: false });
    this.pieces = [rock, ...this.pieces.filter((q) => q.kind === "flat" || q.tree), { kind: "panel", x: (b.x0 + b.x1) / 2, d: y, z: 0, plan: this.plan, mount: null, front: true, near: 0.5, items }];
  }

  /** Mittlere Tiefe aller Teile, große zählen mehr. */
  middle() {
    let sum = 0, all = 0;
    for (const { box: b, d, kind } of this.done) if (b && kind !== "flat") { const a = (b.x1 - b.x0) * (b.y1 - b.y0); sum += a * d; all += a; }
    return all ? sum / all : 0;
  }

  spot(q, x, y) {
    const [z, mount, plan] = [this.z, this.mount, this.plan];
    Object.assign(this, { z: q.z, mount: q.mount, plan: q.plan });
    const at = this.locate(x, y);
    Object.assign(this, { z, mount, plan });
    return at;
  }
  at(q, x, d) { const was = this.plan; this.plan = q.plan; const v = this.view(x, d); this.plan = was; return v; }

  /** Steht die Unterkante dieses Teils mitten in einem schon gezeichneten? Dann gehört es dazu. */
  holder(done, b, q, foot) {
    const mid = (b.x0 + b.x1) / 2, area = (b.x1 - b.x0) * (b.y1 - b.y0);
    for (let i = done.length - 1, n = 0; i >= 0 && n < 40; i--, n++) {
      const o = done[i], k = o.box;
      if (!k || o.base !== q.base || (o.kind === "panel" && !o.loose)) continue;
      if ((mid < k.x0 - 0.2 || mid > k.x1 + 0.2) && (foot < k.x0 || foot > k.x1) || b.y1 < k.y0 - 0.7) continue;
      const cut = Math.max(0, Math.min(b.x1, k.x1) - Math.max(b.x0, k.x0)) * Math.max(0, Math.min(b.y1, k.y1) - Math.max(b.y0, k.y0));
      const rests = b.y1 < k.y1 - 0.25 * Math.min(4, k.y1 - k.y0), same = cut > 0.5 * area && Math.abs(b.y1 - k.y1) < 0.3 * (k.y1 - k.y0);
      if ((rests && (cut > 0 || b.y1 <= k.y0 + 0.4)) || same) return o;
    }
    return null;
  }

  /** Legt ein Bauteil in die Ansicht und hängt seine Flächen an. */
  emit(q, sk0, out) {
    const { c, s } = this, plain = q.kind === "flat" && q.plan === 1 && !q.z && !q.mount;
    let place, put, dy = 0;
    // Jeder Eckpunkt trägt seinen Platz im Grundriss (nach Osten, nach Süden, neben `at`). Damit dreht der Shader ihn auf der
    // Karte weiter, statt das ganze Bild mit der Kamera zu drehen. squash staucht die Tiefe, mid ist die Drehachse.
    const own = q.plan < 1, mid = own ? this.mid : 0, X = own ? q.x : 0, D = own ? (q.d - mid) / q.plan : 0;
    if (plain) { place = { flat: true }; put = (p) => p; }
    else if (q.kind === "flat") {
      place = { at: [0, mid], from: [0, mid], squash: q.plan };
      put = ([x, y]) => { const g = this.spot(q, x, y), v = this.at(q, g.x, g.d); return [v[0], v[1] - g.z, g.x, (g.d - mid) / q.plan]; };
    } else {
      const v = this.at(q, q.x, q.d), sink = q.sink ?? 0, turnedFoot = back(this.dir, v[0], v[1] - mid), foot = [turnedFoot[0], turnedFoot[1] + mid];
      place = own ? { at: [0, mid], from: [0, mid], foot, squash: q.plan, base: [X, D] } : { at: foot, from: v, foot, squash: q.squash ?? DEPTH, base: [0, 0] };
      place.solid = q.kind === "solid" && !q.both;
      if (q.kind === "solid") { fixAll(q.items); put = ([x, y, a = 0, b = 0]) => [x, y, X + a, D + b]; }
      else {
        const side = c < 0 && q.mirror !== false ? -1 : 1;
        if (q.kind === "panel") {
          if (q.front && c < 0.12) return sk0;
          const thin = q.loose ? 0.3 : 0.1, k = Math.abs(c) < thin ? (c < 0 ? -thin : thin) : c;
          put = ([x, y]) => [v[0] + (x - q.x) * k, v[1] + sink + (y - q.d) - (x - q.x) * s * (own ? q.plan : DEPTH), X + x - q.x, D];
        } else { const slim = q.slim ? Math.hypot(c, q.slim * s) : 1; put = ([x, y]) => [v[0] + (x - q.x) * side * slim, v[1] + sink + (y - q.d), X, D]; }
        dy = v[1] + sink - q.d;
      }
    }
    const items = q.items.map((i, n) => [i.l, n, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), moved = new Map();
    let last = null, sk = sk0 - 1;
    for (const [l, , { tone, ring, f }] of items) {
      if (l !== last) { sk++; last = l; }
      let g = f;
      if (f?.foot && dy) { g = moved.get(f); if (!g) moved.set(f, (g = fx({ ...f, foot: { y: f.foot.y + dy, len: f.foot.len } }))); }
      const polys = [ring.map(put)], prev = out.at(-1);
      if (prev && prev.sk === sk && prev.tone === tone && prev.fx === g && prev.place === place) prev.polys.push(polys[0]);
      else out.push({ sk, l, tone, polys, fx: g, place });
    }
    return sk + 1;
  }
}

/** Eine Gruppe aus getrennten Stücken, etwa vier Steine nebeneinander, zerfällt in ihre Stücke: Jedes steht für sich. */
function apart(k) {
  const n = k.items.length;
  if (n < 2 || n > 260) return [k];
  const all = boxOf(k.items), wide = all.x1 - all.x0;
  if (wide < 3) return [k];
  const sets = []; // { b, items }
  const touch = (a, b, m) => a.x0 - m < b.x1 && b.x0 - m < a.x1 && a.y0 - m < b.y1 && b.y0 - m < a.y1;
  for (const [at, i] of k.items.entries()) {
    const b = boxOf([i]), one = { b, at: [at] };
    for (let j = sets.length - 1; j >= 0; j--) if (touch(sets[j].b, one.b, 0.12)) { const [s] = sets.splice(j, 1); one.b = boxUnion(s.b, one.b); one.at.push(...s.at); j = sets.length; }
    sets.push(one);
  }
  if (sets.length < 2 || sets.length > 60) return [k];
  // Was über einem anderen Stück schwebt, gehört dazu: Krone und Stamm, Fahne und Mast
  sets.sort((a, b) => b.b.y1 - a.b.y1);
  const out = [];
  for (const s of sets) {
    const mid = (s.b.x0 + s.b.x1) / 2, under = out.find((o) => mid > o.b.x0 - 0.1 && mid < o.b.x1 + 0.1 && s.b.y1 < o.b.y1 - 0.2 && s.b.y1 > o.b.y0 - 3);
    if (under) { under.at.push(...s.at); under.b = boxUnion(under.b, s.b); } else out.push(s);
  }
  if (out.length < 2 || out.some((s) => s.b.x1 - s.b.x0 > 0.75 * wide)) return [k];
  return out.map((s) => ({ ...k, size: undefined, edge: undefined, settled: undefined, items: s.at.sort((a, b) => a - b).map((i) => k.items[i]) })).sort((a, b) => a.items[0].l - b.items[0].l);
}
const boxUnion = (a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });

/** Hängt Flächen an ein vorhandenes Teil an, über alles, was es schon hat. */
function join(k, items, b) {
  const l0 = k.items.reduce((m, i) => Math.max(m, i.l), 0) + 1, l1 = items.reduce((m, i) => Math.min(m, i.l), Infinity), a = k.box;
  k.items.push(...items.map((i) => ({ ...i, l: i.l - l1 + l0 })));
  k.box = { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) };
}

/** Mitte der untersten Kante: Darauf steht eine Gestalt, auch wenn Arme oder Fahnen zur Seite ragen. */
function footX(items, b) {
  const low = b.y1 - Math.max(0.4, (b.y1 - b.y0) * 0.12);
  let a = Infinity, z = -Infinity;
  for (const { ring } of items) for (const [x, y] of ring) if (y >= low) { if (x < a) a = x; if (x > z) z = x; }
  return a < z ? (a + z) / 2 : (b.x0 + b.x1) / 2;
}

/**
 * Striche und Muster auf einer Wand kennen nur ihre Stelle im Bild. Sie liegen auf der Fläche, die zuletzt gezeichnet wurde:
 * Aus deren Ecken folgt für jeden Bildpunkt der Platz im Grundriss.
 */
function fixAll(items) {
  let wall = null;
  const loose = [];
  for (const i of items) {
    if (i.ring.every((q) => q.length > 3)) { wall = planeOf(i.ring) ?? wall; continue; }
    if (wall) i.ring = i.ring.map((q) => (q.length > 3 ? q : [q[0], q[1], ...wall(q)])); else loose.push(i);
  }
  if (wall) for (const i of loose) i.ring = i.ring.map((q) => (q.length > 3 ? q : [q[0], q[1], ...wall(q)]));
}
function planeOf(ring) {
  const a = ring[0], b = ring.reduce((m, q) => (Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.hypot(m[0] - a[0], m[1] - a[1]) ? q : m), a);
  const cross = (q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), c = ring.reduce((m, q) => (Math.abs(cross(q)) > Math.abs(cross(m)) ? q : m), a), area = cross(c);
  if (Math.abs(area) < 0.05) return null; // von der Kante gesehen
  const range = [2, 3].map((k) => [Math.min(...ring.map((q) => q[k])) - 0.3, Math.max(...ring.map((q) => q[k])) + 0.3]);
  return (q) => {
    const v = cross(q) / area, u = ((q[0] - a[0]) * (c[1] - a[1]) - (q[1] - a[1]) * (c[0] - a[0])) / area;
    return [2, 3].map((k, n) => Math.max(range[n][0], Math.min(range[n][1], a[k] + u * (b[k] - a[k]) + v * (c[k] - a[k]))));
  };
}

/** Stift-Methoden für den Raum. Von Süden zeichnen sie einfach. */
const TOOLS = {
  on(z, f, lift = 0) { const t = this.stage; if (!t) return f(); const [was, up] = [t.z, t.lift]; t.next(); t.z = was + z; t.lift = up + lift; try { return f(); } finally { t.z = was; t.lift = up; t.next(); } },
  hill(form, f) { const t = this.stage; if (!t) return f(); const was = t.mount; t.next(); t.mount = form; try { return f(); } finally { t.mount = was; t.next(); } },
  flat(f, key) {
    const t = this.stage;
    if (!t || t.open || t.mute || !key) return t ? t.into("flat", {}, f) : f();
    t.next();
    t.open = (t.beds ??= new Map()).get(key) ?? t.piece("flat");
    t.beds.set(key, t.open);
    try { return f(); } finally { t.open = null; }
  },
  card(x, y, f, o) { const t = this.stage; return t ? t.into("card", { ...t.rest(x, y), ...o }, f) : f(); },
  panel(x, y, f, o) { const t = this.stage; return t ? t.into("panel", { ...t.rest(x, y), ...o }, f) : f(); },
  under(f) {
    const t = this.stage;
    if (!t) return f();
    if (t.open || t.mute) return f();
    t.into("under", { x: 0, d: 0 }, f);
    const q = t.pieces.at(-1), b = q.items.length && boxOf(q.items);
    if (b) Object.assign(q, { x: (b.x0 + b.x1) / 2, d: b.y1 - (b.y1 - b.y0) * 0.1 });
  },
  /** Fläche, die h über Wasser oder Ebene liegt, etwa eine Insel: Der Rand ist aus jeder Richtung vorn zu sehen. */
  shelf(ring, h, edge, top) {
    const t = this.stage;
    if (t && !t.open && !t.mute) {
      t.into("solid", { ...t.locate(0, 0), low: true }, () => {
        const q = t.open, o = ring.map(([x, y]) => { const g = t.spot(q, x, y), v = t.at(q, g.x, g.d); return [v[0], v[1] - g.z, g.x, g.d / q.plan]; });
        q.squash = q.plan;
        q.both = true; // auch von hinten zu sehen
        for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; this.add(0, edge, [a, b, [b[0], b[1] + h, b[2], b[3]], [a[0], a[1] + h, a[2], a[3]]]); }
        this.add(0, edge, o.map(([x, y, ...g]) => [x, y + h, ...g]));
      });
    } else this.add(0, edge, ring.map(([x, y]) => [x, y + h]));
    this.flat(() => this.add(1, top, ring));
  },
  more(f) { if (this.stage && !this.stage.mute && !this.stage.open) f(); },
  south(f) { if (!this.stage) return f(); this.stage.mute++; try { return f(); } finally { this.stage.mute--; } },
  /** Wird gerade ein eigenes Bauteil für eine andere Richtung als Süden gebraucht? */
  get spinning() { return Boolean(this.stage) && !this.stage.open && !this.stage.mute; },
};
export const spatial = (Pen) => Object.defineProperties(Pen.prototype, Object.getOwnPropertyDescriptors(TOOLS));

/** f zeichnet etwas, das als Ganzes am Boden liegt: Es dreht sich genau mit der Karte. */
export function lying(f) {
  const spin = turned(), items = southward(f);
  return spin ? items.map((i) => ({ ...i, place: FLAT })) : items;
}
const FLAT = { flat: true };

export const newStage = () => (turned() ? new Stage(sight.dir) : null);

/** Nur die Mitte des Grundrisses, ohne die Zeichnung ein zweites Mal zu füllen. */
export function middleOf(paint) {
  sight.mid = 0;
  const { stage } = paint(), done = stage && stage.plan !== 1 && stage.finish();
  return done ? stage.middle() : 0;
}

/** paint() füllt einen Stift. Gedreht läuft es zweimal: Erst wird gemessen, wo die Mitte liegt, dann um sie gedreht. */
export function around(paint) {
  sight.mid = 0;
  const first = paint(), items = first.result();
  if (!first.stage || first.stage.plan === 1) return items;
  sight.mid = first.stage.middle();
  try { return Object.assign(paint().result(), { axis: sight.mid }); } finally { sight.mid = 0; }
}

/** Gibt die Flächen eines Stifts in Daten-Pixeln weiter. Der Ort liegt bei (x, y), eine Einheit ist scale Daten-Pixel. */
export function layDown(items, out, sk0, x, y, scale, placeFx) {
  for (const { sk, tone, polys, fx: f, place } of items) {
    const at = place?.at && { origin: [x, y], at: [x + place.at[0] * scale, y + place.at[1] * scale], move: [(place.at[0] - place.from[0]) * scale, (place.at[1] - place.from[1]) * scale], foot: place.foot && [x + place.foot[0] * scale, y + place.foot[1] * scale], squash: place.squash, solid: place.solid, base: place.base?.map((v) => v * scale) };
    out.raw(sk0(sk), tone, polys.map((ring) => ring.map((q) => (q.length > 3 ? [x + q[0] * scale, y + q[1] * scale, q[2] * scale, q[3] * scale] : [x + q[0] * scale, y + q[1] * scale]))), placeFx(f, y, scale), place && (at || place));
  }
}
