/**
 * Wasser ohne Nahtstellen (hires_water.js, läuft in water_worker.js). Im Export sind breite Flüsse Seen und
 * die Mündungen Meer, beide mit eigener Uferlinie quer durch den Strom. Hier fallen die Linien weg, auf deren
 * beiden Seiten Wasser liegt, und das Meer bekommt eine eigene Fläche in der Farbe der Seen und Flüsse.
 * Flüsse enden an der Küste, im Export laufen sie als Strich ins Meer weiter. Wo ein breiter Strom im Export
 * stumpf abbricht und als dünner Strich weitergeht, entsteht ein Lauf, der nach oben hin schmaler wird.
 */

import { DATA_H, DATA_W, dataToLngLat, lngLatToData } from "./proj.js";

const STEP = 3; // Länge der geprüften Uferstücke in Daten-Pixeln
const REACH = [-5, -2.5, 0, 2.5, 5]; // so weit wird quer zum Ufer geprüft

const NARROW = 24; // schmaler als das ist ein Gewässer ein Fluss, kein Meer und kein See
const MIN_RUN = 6;  // so viele Uferstücke muss ein Wechsel zwischen Küste und Flussufer lang sein

/** Zerlegt eine Uferlinie in Stücke, an denen wirklich Land liegt, getrennt nach Küste und Flussufer. */
function openShore(ring, ground, wet, shores, banksOut) {
  let run = []; // [Anfang, Ende, Flussufer?] je Uferstück
  const flush = () => {
    const parts = [];
    for (const s of run) { const last = parts[parts.length - 1]; if (last && last.bank === s[2]) last.list.push(s); else parts.push({ bank: s[2], list: [s] }); }
    parts.forEach((q, i) => { if (i && q.list.length < MIN_RUN) q.bank = parts[i - 1].bank; }); // kurze Ausreißer
    let line = null, bank = null;
    for (const q of parts) {
      if (q.bank !== bank) { line = [dataToLngLat(...q.list[0][0])]; (q.bank ? banksOut : shores).push(line); bank = q.bank; }
      for (const s of q.list) line.push(dataToLngLat(...s[1]));
    }
    run = [];
  };
  for (let i = 1; i < ring.length; i++) {
    const [ax, ay] = lngLatToData(...ring[i - 1]), [bx, by] = lngLatToData(...ring[i]);
    const len = Math.hypot(bx - ax, by - ay);
    if (!len) continue;
    const n = Math.ceil(len / STEP), nx = -(by - ay) / len, ny = (bx - ax) / len;
    for (let j = 0; j < n; j++) {
      const at = (t) => [ax + (bx - ax) * t, ay + (by - ay) * t];
      const [mx, my] = at((j + 0.5) / n);
      if (REACH.every((r) => { const c = ground(mx + nx * r, my + ny * r); return c === 1 || c === 2; })) { flush(); continue; }
      const s = wet(mx + nx, my + ny) ? 1 : -1;
      let wide = 1;
      while (wide < NARROW && wet(mx + nx * s * wide, my + ny * s * wide)) wide += 1.5;
      run.push([at(j / n), at((j + 1) / n), wide < NARROW]);
    }
  }
  flush();
}

/** Eigene Läufe, wo der Export nur einen geraden Streifen hat: x, y, halbe Breite. */
const COURSES = [
  // Anduin vom Fuß der Rauros-Fälle bis unter die Mündung der Entwasser
  [[4031, 1680, 3], [4033, 1690, 4.2], [4035, 1701, 4.6], [4034, 1712, 4.6], [4039, 1723, 4.8], [4050, 1732, 5], [4063, 1739, 5.2], [4077, 1745, 5.2], [4091, 1750, 4.6], [4101, 1756, 3.4], [4109, 1763, 2]],
  // Isen am Ende des breiten Unterlaufs
  [[3336, 1648, 3.6], [3345, 1646.5, 3.9], [3354, 1641.5, 3.5], [3366, 1641, 3], [3380, 1644, 2.4], [3391, 1641, 1.9], [3403, 1631, 1.3], [3412, 1628, 0.9]],
];
const TAPER = 11;       // Länge der Verjüngung im Verhältnis zur halben Breite
const WIDEST_END = 9;   // Wasser weiter als das zur Seite: kein Ende, sondern eine Einmündung

const smooth = (pts) => [pts[0], ...pts.slice(1).flatMap((b, i) => { const a = pts[i]; return [0.25, 0.75].map((t) => a.map((v, j) => v + (b[j] - v) * t)); }), pts[pts.length - 1]];

/** Beide Ufer eines Laufs [[x, y, halbe Breite]], leicht ungleichmäßig wie von Hand gezogen. */
function banks(course) {
  const pts = smooth(smooth(course)), left = [], right = [];
  pts.forEach(([x, y, w], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, wl = w * (1 + 0.1 * Math.sin(i * 1.7 + x)), wr = w * (1 + 0.1 * Math.sin(i * 1.3 + y));
    left.push([x + nx * wl, y + ny * wl]);
    right.push([x - nx * wr, y - ny * wr]);
  });
  return { left, right, ring: [...left, ...right.reverse(), left[0]] };
}

/** Findet stumpfe Enden breiter Flüsse und liefert je Ende einen Lauf, der entlang des dünnen Flusses ausläuft. */
function taperedEnds(rivers, wet) {
  const lines = rivers.features.map((f) => f.geometry.coordinates.map((q) => lngLatToData(...q)));
  const key = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`, joints = new Map();
  lines.forEach((l, i) => { for (const [end, q] of [[0, l[0]], [1, l[l.length - 1]]]) { const k = key(q); if (!joints.has(k)) joints.set(k, []); joints.get(k).push([i, end]); } });
  /** Lauf ab Punkt n der Linie i in Richtung dir, über Abschnittsgrenzen hinweg. */
  const follow = (i, n, dir, length) => {
    const out = [];
    let line = i, at = n, len = 0;
    for (let guard = 0; guard < 400 && len < length; guard++) {
      if (!lines[line][at]) {
        const last = lines[line][at - dir], next = (joints.get(key(last)) ?? []).filter(([j]) => j !== line);
        if (next.length !== 1) break;
        [[line]] = next;
        dir = next[0][1] ? -1 : 1;
        at = dir > 0 ? 1 : lines[line].length - 2;
        continue;
      }
      const q = lines[line][at];
      if (out.length) len += Math.hypot(q[0] - out[out.length - 1][0], q[1] - out[out.length - 1][1]);
      out.push(q);
      at += dir;
    }
    return out;
  };
  const found = [];
  lines.forEach((l, i) => {
    for (let n = 1; n < l.length; n++) {
      const a = wet(...l[n - 1]), b = wet(...l[n]);
      if (a === b) continue;
      const [inner, outer] = a ? [l[n - 1], l[n]] : [l[n], l[n - 1]], len = Math.hypot(outer[0] - inner[0], outer[1] - inner[1]) || 1;
      const ux = (outer[0] - inner[0]) / len, uy = (outer[1] - inner[1]) / len;
      let t = 0;
      while (t < len && wet(inner[0] + ux * (t + 0.5), inner[1] + uy * (t + 0.5))) t += 0.5;
      const x = inner[0] + ux * (t - 5), y = inner[1] + uy * (t - 5); // ein Stück vor dem Ende messen
      const back = (a) => [0, 4, 8, 12].every((d) => wet(x - (ux * Math.cos(a) - uy * Math.sin(a)) * d, y - (uy * Math.cos(a) + ux * Math.sin(a)) * d));
      if (![0, 0.35, -0.35, 0.7, -0.7].some(back)) continue; // quer in einen Strom, nicht dessen Ende
      const side = (s) => { let w = 0; while (w <= WIDEST_END && wet(x - uy * s * w, y + ux * s * w)) w += 0.5; return w; };
      const p = side(1), m = side(-1), w = (p + m) / 2;
      if (p > WIDEST_END || m > WIDEST_END || w < 2) continue;
      const path = follow(i, a ? n : n - 1, a ? 1 : -1, w * TAPER);
      const course = [[x - (uy * (p - m)) / 2, y + (ux * (p - m)) / 2]];
      for (const [n, q] of path.entries()) { // weite Schritte, sonst werden die Ufer zackig
        const last = course[course.length - 1];
        if (Math.hypot(q[0] - x, q[1] - y) > 6 && (Math.hypot(q[0] - last[0], q[1] - last[1]) > w * 1.4 || n === path.length - 1)) course.push(q);
      }
      if (course.length < 3 || course.slice(2).some((q) => wet(...q))) continue; // läuft gleich wieder in einen Strom
      const at = course.map((q, j) => (j ? Math.hypot(q[0] - course[j - 1][0], q[1] - course[j - 1][1]) : 0));
      const total = at.reduce((s, v) => s + v, 0);
      let run = 0;
      found.push(course.map((q, j) => { run += at[j]; const k = 1 - run / total; return [...q, 0.7 + (w - 0.7) * k * (0.55 + 0.45 * k)]; }));
    }
  });
  return found;
}

const polygonsOf = ({ type, coordinates }) => (type === "MultiPolygon" ? coordinates : [coordinates]);
/** Uferlinien von Flächen: { shores, banks }, Küsten und Flussufer getrennt. */
function shoreLines(geometries, ground, wet) {
  const shores = [], banks = [];
  for (const g of geometries) for (const poly of polygonsOf(g)) for (const ring of poly) openShore(ring, ground, wet, shores, banks);
  return { shores, banks };
}

const BAND = 8; // Höhe der Streifen, nach denen die Küstenlinien sortiert sind

/** Baut (x, y) => liegt der Punkt auf Land. Zählt, wie viele Küstenlinien rechts davon liegen. */
function landTest(polys) {
  const bands = Array.from({ length: Math.ceil(DATA_H / BAND) + 1 }, () => []);
  for (const poly of polys) for (const ring of poly) {
    const pts = ring.map((q) => lngLatToData(...q));
    for (let i = 1; i < pts.length; i++) {
      const edge = [...pts[i - 1], ...pts[i]], lo = Math.min(edge[1], edge[3]), hi = Math.max(edge[1], edge[3]);
      for (let b = Math.max(0, Math.floor(lo / BAND)); b <= Math.min(bands.length - 1, Math.floor(hi / BAND)); b++) bands[b].push(edge);
    }
  }
  return (x, y) => {
    let land = false;
    for (const [ax, ay, bx, by] of bands[Math.floor(y / BAND)] ?? []) if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) land = !land;
    return land;
  };
}

/** Schneidet die Teile der Flüsse weg, die im Meer oder in einem breiten Lauf liegen. */
function endAtCoast(rivers, isLand) {
  return rivers.features.flatMap((f) => {
    const pts = f.geometry.coordinates.map((q) => lngLatToData(...q)), lines = [];
    let line = isLand(...pts[0]) ? [f.geometry.coordinates[0]] : [], whole = line.length > 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let j = 1; j <= n; j++) {
        const x = ax + ((bx - ax) * j) / n, y = ay + ((by - ay) * j) / n, land = isLand(x, y);
        if (land && (j === n || !line.length)) line.push(j === n ? f.geometry.coordinates[i] : dataToLngLat(x, y));
        if (land) continue;
        whole = false;
        if (line.length) { line.push(dataToLngLat(x, y)); lines.push(line); line = []; } // reicht höchstens einen Pixel ins Wasser
      }
    }
    if (whole) return [f];
    if (line.length > 1) lines.push(line);
    return lines.map((coordinates) => ({ ...f, geometry: { type: "LineString", coordinates } }));
  });
}

/** Behält die Stücke einer Linie, deren Punkte keep(x, y) erfüllen. */
function splitLine(line, keep) {
  const out = [];
  let part = [];
  for (const q of line) {
    if (keep(...lngLatToData(...q))) { part.push(q); continue; }
    if (part.length > 1) out.push(part);
    part = [];
  }
  if (part.length > 1) out.push(part);
  return out;
}

/** Totes Wasser: das Núrnen-Meer und der Tümpel von Dagorlad, dazu die Gegenden mit trüben Bächen [x0, y0, x1, y1]. */
const BITTER = { lakes: [[4640, 2020, "bitter"], [4400, 1616]], land: [[4290, 1700, 5060, 2330], [4270, 1560, 4570, 1740]] };
function bitterLake(f) {
  const inside = landTest(polygonsOf(f.geometry)), hit = BITTER.lakes.find(([x, y]) => inside(x, y));
  return hit ? { ...f, properties: { ...f.properties, bitter: true, kind: hit[2] ?? f.properties.kind } } : f;
}
function bitterRiver(f) {
  const pts = f.geometry.coordinates.map((q) => lngLatToData(...q)), n = pts.filter(([x, y]) => BITTER.land.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)).length;
  return n * 2 > pts.length ? { ...f, properties: { ...f.properties, bitter: true } } : f;
}

/** Liefert { coast, lakes, lakeShore, sea, rivers } als Feature-Listen für die gleichnamigen Quellen in map_styles.js. */
export function joinWater(coastline, lakes, rivers, ground) {
  const land = coastline.features.filter((f) => f.properties.kind === "land"), polys = land.flatMap((f) => polygonsOf(f.geometry));
  const isLand = landTest(polys), inLake = landTest(lakes.features.flatMap((f) => polygonsOf(f.geometry)));
  const inBody = landTest(lakes.features.filter((f) => f.properties.kind === "river_body").flatMap((f) => polygonsOf(f.geometry)));
  const courses = [...COURSES, ...taperedEnds(rivers, (x, y) => inBody(x, y) || !isLand(x, y))].map(banks), toMap = (ring) => ring.map((q) => dataToLngLat(...q));
  const inCourse = landTest(courses.map(({ ring }) => [toMap(ring)])), wet = (x, y) => !isLand(x, y) || inLake(x, y);
  const frame = [[0, 0], [DATA_W, 0], [DATA_W, DATA_H], [0, DATA_H], [0, 0]].map((q) => dataToLngLat(...q));
  // Inseln in Binnenseen gehören zu ihrem See. Im Meer eingetragen, zöge die Fläche einen Streifen quer durchs Land
  const pools = polys.flatMap((p) => p.slice(1).map((hole) => ({ rings: [hole], has: landTest([[hole]]) })));
  const outer = polys.map((p) => p[0]).filter((ring) => { const pool = pools.find((q) => q.has(...lngLatToData(...ring[0]))); pool?.rings.push(ring); return !pool; });
  const sea = [[frame, ...outer], ...pools.map((q) => q.rings)];
  const own = courses.flatMap(({ left, right }) => [left, right].flatMap((l) => splitLine(toMap(l), (x, y) => !wet(x, y))));
  const atSea = shoreLines(land.map((f) => f.geometry), ground, wet), atLake = shoreLines(lakes.features.map((f) => f.geometry), ground, wet);
  const lines = (kind, list) => ({ type: "Feature", properties: { kind }, geometry: { type: "MultiLineString", coordinates: list.flatMap((l) => splitLine(l, (x, y) => !inCourse(x, y))) } });
  const river = lines("bank", [...atSea.banks, ...atLake.banks]);
  river.geometry.coordinates.push(...own); // Alle Flussufer in einer Ebene, ob der Export den Strom als Meer führt oder als See
  const coast = [...coastline.features.filter((f) => f.properties.kind !== "land"), lines("land", atSea.shores), river];
  return {
    coast,
    lakes: [...lakes.features.map(bitterLake), ...courses.map(({ ring }) => ({ type: "Feature", properties: { kind: "river_body" }, geometry: { type: "Polygon", coordinates: [toMap(ring)] } }))],
    lakeShore: [lines("lake", atLake.shores)],
    rivers: endAtCoast(rivers, (x, y) => isLand(x, y) && !inCourse(x, y)).map(bitterRiver),
    sea: sea.map((coordinates) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates } })),
  };
}

const HOLE = 800; // Umfang, bis zu dem ein einseitiger Ring als Loch gilt

/**
 * Grenzen ohne Kringel: Seen und unbewohnte Berge sind im Export Löcher im Reich und bekommen dort eine eigene
 * Grenze. Ein Ring bleibt, wenn auf der anderen Seite ein zweites Reich liegt oder das Gebiet groß genug ist. Die
 * Freien Völker sind kein Reich, ihre Linie zählt nur dort, wo ein anderes anschließt.
 */
export function cleanBorders(borders) {
  const span = (l) => [0, 1].flatMap((i) => { const v = l.map((q) => q[i]); return [Math.min(...v), Math.max(...v)]; });
  const close = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.03);
  const lines = borders.features.flatMap((f) => f.geometry.coordinates.map((l) => ({ phase: f.properties.phase_idx, faction: f.properties.faction, box: span(l) })));
  return borders.features.map((f) => {
    const { phase_idx: phase, faction } = f.properties;
    const coordinates = f.geometry.coordinates.filter((l) => {
      if (!isRing(l) && faction !== "free") return true;
      const pts = l.map((q) => lngLatToData(...q));
      let around = 0;
      for (let i = 1; i < pts.length; i++) around += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (around > HOLE && faction !== "free") return true;
      const box = span(l);
      return lines.some((r) => r.phase === phase && r.faction !== faction && close(r.box, box));
    });
    return { ...f, geometry: { type: "MultiLineString", coordinates } };
  });
}
const isRing = (l) => l.length > 3 && Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]) < 0.01;
