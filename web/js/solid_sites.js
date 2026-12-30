/**
 * Orte, die im Gelände als echte Körper stehen (solid_sites.js). Reine Zahlen ohne Grafikkarte: hires_worker.js lässt dafür die
 * Zeichnung weg, führt die Wege ans Tor und rückt Namen und Entdeckungen mit. Das Modell steht in solid_<ort>.js, eingetragen in
 * solid_layer.js. Neue Orte kommen paketweise nach orte/. Winkel im Bogenmaß von Osten über Süden.
 */

import { ORTE } from "./orte/index.js";

const GATE = 0.42; // Das Große Tor schaut nach Osten, etwas zum Harlond hin: Dort kommt die Straße an
/** Osgiliath und der Harlond stehen in Daten-Pixeln, die Kais folgen der Uferlinie. */
const place = ({ at, scale }, r, a, z) => ({ x: at[0] + Math.cos(a) * r * scale, ground: at[1] + Math.sin(a) * r * scale, high: z * scale });

/** Helms Klamm: der Klammbach vom Quelltopf hinten in der Klamm durch Wall und Damm bis zum Bach der Westfold, dazu die Lücke im Damm [x, y, halbe Breite]. */
export const DEEP = {
  culvert: 0.46, // Lage des Durchlasses auf der Länge des Walls
  brook: [[3568.9, 1650.2], [3568.8, 1649.2], [3568.8, 1648.4], [3569.1, 1647.5], [3569.5, 1646.7], [3569.9, 1645.8], [3570.2, 1644.9], [3570.4, 1643.9], [3570.4, 1642.9], [3570.2, 1642.0], [3570.0, 1641.3], [3569.7, 1640.3], [3570.2, 1639.4], [3570.8, 1638.7], [3571.6, 1638.1], [3572.2, 1637.3], [3572.6, 1636.3], [3573.0, 1635.2], [3573.2, 1633.9], [3573.6, 1632.8], [3574.2, 1632.0], [3575.2, 1631.5], [3576.5, 1631.4], [3578.0, 1631.7], [3578.7, 1632.0], [3579.5, 1632.4], [3580.2, 1632.9], [3581.0, 1633.4], [3581.8, 1634.0], [3582.6, 1634.6], [3583.4, 1635.3], [3584.2, 1636.0], [3585.0, 1636.7], [3585.8, 1637.5], [3586.6, 1638.2], [3587.5, 1638.9], [3588.4, 1639.5], [3589.2, 1640.1], [3590.2, 1640.7], [3591.1, 1641.3], [3592.1, 1641.9], [3593.2, 1642.6], [3593.9, 1643.0], [3594.7, 1643.5]],
  breaches: [[3573.4, 1632.9, 0.7]],
};
const CITY = { at: [4100.3, 1887.4], scale: 0.37 };
const HOUSE = { at: [3656.2, 1059.5], scale: 1 };
export const SITES = {
  "Minas Tirith": {
    ...CITY, gate: GATE, ring: 8.1, // Halbmesser samt Felsfuß in Daten-Pixeln
    frame: [-10, -9.4, 6.8, 13, -1.7], // Platz der Zeichnung vom Punkt des Ortes aus: links, oben, rechts, unten, Mitte
    finds: { "gondor-weisser-baum": place(CITY, 3.6, GATE, 17.6), "gondor-kraeutergarten": place(CITY, 6.9, GATE + 1.15, 14.9) },
  },
  Osgiliath: { at: [4135, 1877.5], scale: 1, frame: [-11, -9, 13, 17.5, 3], finds: {}, clear: 18, gap: [4131.7, 4138.3] }, // zwischen diesen x liegt kein Weg, dort ist die Brücke fort
  Harlond: { at: [4120.4, 1896], scale: 1, frame: [3, -13, 17, -1.6, 10], finds: {} },
  "Minas Morgul": {
    at: [4206.3, 1846.8], scale: 0.36, gate: 1.88, ring: 7.4, tip: 1830.5, frame: [-6.5, -23.5, 9, 4.5, 1.3], finds: {},
    brook: [[4216.2, 1854.6], [4214.8, 1855.2], [4213.2, 1855.7], [4211.4, 1856.5], [4209.6, 1856.9], [4207.8, 1856.8], [4206, 1857], [4204.2, 1857.1], [4202.4, 1856.9], [4200.8, 1856.4], [4199.2, 1856], [4197.7, 1855.9]], // der Morgulduin läuft vor der Stadt vorbei, die Karte ließ ihn mitten darin entspringen
    spur: [[4200.6, 1861.5], [4201.8, 1861.1], [4202.8, 1860.5], [4203.5, 1859.6], [4203.9, 1858.5]], // Abzweig von der Morgul-Straße zur Brücke
  },
  Isengard: { at: [3527.6, 1543], scale: 1, gate: Math.PI / 2, ring: 9.6, frame: [-11.6, -1, 9.2, 22.4, -1.3], finds: {}, clear: 13, hit: [-1.3, 9.5] }, // auf dem flachen Talboden südlich des Punkts, der Isen fließt östlich vorbei. hit: so weit rückt die Klickfläche mit
  Rivendell: {
    ...HOUSE, ring: 7.5, frame: [-5, -6, 16, 11, 1], clear: 21, valley: { at: [3652, 1061], scale: 1 }, // valley: Talwände, Pfad und Brücke
    finds: { "eriador-ratsrund-bruchtal": { x: 3660.8, ground: 1060.05, high: 2.4 }, "eriador-elbenlaternen-bruchtal": { x: 3653.7, ground: 1064.3, high: 2.4 } },
    // Wege enden am Rand des Tals und führen jenseits der Terrasse weiter: Der Rest steckt im Körper
    trails: { oststrasse: [[3632.8, 1077.3], [3634.9, 1077.1]], hulsten: [[3639.9, 1080.4], [3637.8, 1079], [3636.2, 1077.4]], hoher_pass: [[3667.2, 1060.9]] }, // letzte Punkte des Wegs, der Rest fällt weg
  },
  Rammas: { // walls: Verlauf der Mauer, gates: Tore mit der Richtung der Straße. Das Tor im Osten sind die Dammfesten
    at: [4109, 1879], scale: 1, finds: { "gondor-rammas": { x: 4119.4, ground: 1886, high: 0, solid: true } },
    walls: Object.assign([
      [[4112, 1863], [4115, 1865.6], [4117.2, 1869], [4118.4, 1873], [4118.4, 1877.4], [4117.4, 1881.4], [4117.5, 1884.4], [4119.4, 1886], [4121.4, 1887.4], [4122.4, 1889.6], [4122.2, 1892]],
      [[4102.3, 1899.4], [4099.7, 1898], [4096.4, 1895.4], [4094, 1892.6]],
    ], { out: 1 }),
    gates: [{ at: [4119.4, 1886], angle: 2.13, big: true }, { at: [4099.7, 1898], angle: 1.97 }],
  },
  "Helm's Deep": { at: [3567, 1645.5], scale: 1, ring: 7, frame: [-10, -10, 10, 8, 0], finds: { "gondor-grotten": { x: 3573.75, ground: 1647.15, high: 0.4 } }, clear: 14 },
  Edoras: { at: [3680.8, 1698.5], scale: 1, gate: Math.PI / 2, ring: 5.4, frame: [-5.8, -5.2, 5.8, 6.4, 0], finds: {}, clear: 9, bare: 7 },
  "Black Gate": { at: [4215.6, 1705.2], scale: 1, ring: 11.5, frame: [-17, -12, 14, 7, 0], finds: {}, clear: 15 },
  ...Object.fromEntries(Object.entries(ORTE).map(([name, { site }]) => [name, site])),
};

/** Der Morgulduin beginnt am Berg hinter der Stadt und fließt unter der Brücke hindurch. */
export function leadBrook(features, toData, toLngLat) {
  const { brook } = SITES["Minas Morgul"], ahead = [[4197.7, 1853, 1855.9], [4195.7, 1853.4, 1855.7], [4191.5, 1854.5, 1855.7]], near = (c, x, y) => { const p = toData(...c); return Math.hypot(p[0] - x, p[1] - y) < 1.5; };
  return features.map((f) => {
    if (f.properties.kind !== "stream" || !f.geometry.coordinates.some((l) => ahead.some(([x, y]) => near(l[0], x, y) || near(l.at(-1), x, y)))) return f;
    const moved = (c) => { const p = ahead.find(([x, y]) => near(c, x, y)); return p ? toLngLat(p[0], p[2]) : c; };
    const coordinates = f.geometry.coordinates.map((l) => (near(l[0], 4206, 1853) ? brook.map((p) => toLngLat(...p)) : l.map(moved)));
    return { ...f, properties: { ...f.properties, w: Math.max(0.4, f.properties.w) }, geometry: { ...f.geometry, coordinates } };
  });
}
/** Kurzer Weg von der Straße zur Brücke, gezeichnet wie die Straße selbst. */
export const withSpur = (ways) => { const main = ways.find((w) => /^Morgul/.test(w.props.name)); return main ? [...ways, { ...main, pts: SITES["Minas Morgul"].spur }] : ways; };

/** Wege enden am Tor statt mitten in der Stadt: Was im Ring liegt, fällt weg, von dort führt ein Bogen außen herum. */
export function leadToGate(pts) {
  for (const { at: [cx, cy], gate, ring } of Object.values(SITES).filter((s) => s.gate !== undefined)) {
    const inside = ([x, y]) => Math.hypot(x - cx, y - cy) < ring + 1.2;
    const lead = (list) => { // list endet in der Stadt
      let n = list.length;
      while (n && inside(list[n - 1])) n--;
      if (n === list.length || !n) return list;
      const [x, y] = list[n - 1], from = Math.atan2(y - cy, x - cx), r0 = Math.hypot(x - cx, y - cy);
      const turn = Math.atan2(Math.sin(gate - from), Math.cos(gate - from)), steps = Math.ceil(Math.abs(turn) / 0.16), arc = [];
      for (let i = 1; i <= steps; i++) { const t = i / steps, a = from + turn * t, r = r0 + (ring + 1.6 - r0) * Math.min(1, t * 1.6); arc.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      return [...list.slice(0, n), ...arc, [cx + Math.cos(gate) * (ring - 0.9), cy + Math.sin(gate) * (ring - 0.9)]];
    };
    pts = lead(pts);
    pts = lead([...pts].reverse()).reverse();
  }
  return pts;
}

/** Über die gebrochene Brücke führt kein Weg mehr: Er endet zu beiden Seiten an der Bruchkante. */
export function breakBridge(way) {
  const { at: [cx, cy], gap: [x0, x1] } = SITES.Osgiliath, over = ([x, y]) => x > x0 && x < x1 && Math.abs(y - cy) < 5, cut = (a, b, x) => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1)];
  const parts = [[]];
  way.pts.forEach((p, i) => {
    const q = way.pts[i - 1], near = q && Math.abs(p[1] - cy) < 5 && Math.abs(p[0] - cx) < 12, jump = near && !over(q) && !over(p) && (q[0] - cx) * (p[0] - cx) < 0;
    if (q && (jump || over(p) !== over(q))) {
      if (!over(q)) parts.at(-1).push(cut(q, p, q[0] < cx ? x0 : x1));
      if (!over(p)) parts.push([cut(q, p, p[0] < cx ? x0 : x1)]);
    }
    if (!over(p)) parts.at(-1).push(p);
  });
  return parts.length === 1 && parts[0].length === way.pts.length ? [way] : parts.filter((l) => l.length > 1).map((pts) => ({ ...way, pts }));
}

const FORD = [3615.9, 1080.2]; // östliches Ufer der Bruinen-Furt
/** Nach Bruchtal: Der Weg endet, wo der Pfad des Körpers beginnt, und führt jenseits der Terrasse weiter. */
export function leadToValley(way) {
  const end = SITES.Rivendell.trails[way.props.id];
  if (!end) return [way];
  const [hx, hy] = SITES.Rivendell.at, home = ([x, y]) => Math.hypot(x - hx, y - hy), back = home(way.pts[0]) < home(way.pts.at(-1)), pts = back ? [...way.pts].reverse() : way.pts;
  const n = pts.findIndex((p) => home(p) < home(end[0]) + 0.8), cut = [...pts.slice(0, n < 0 ? pts.length : n), ...end];
  const whole = back ? cut.reverse() : cut;
  if (way.props.id !== "oststrasse") return [{ ...way, pts: whole }];
  // Hinter der Bruinen-Furt gibt es keine Straße mehr, nur einen schmalen Pfad, den man kennen muss
  const at = whole.reduce((m, p, i) => (Math.hypot(p[0] - FORD[0], p[1] - FORD[1]) < Math.hypot(whole[m][0] - FORD[0], whole[m][1] - FORD[1]) ? i : m), 0), road = back ? whole.slice(at) : whole.slice(0, at + 1), path = back ? whole.slice(0, at + 1) : whole.slice(at);
  return [{ ...way, pts: road }, { ...way, props: { ...way.props, kind: "path" }, pts: path }].filter((w) => w.pts.length > 1);
}

/** Die Pfade der Toten: Der Weg endet am Dunklen Tor und kommt erst auf der Südseite des Bergs wieder ans Licht, oberhalb von Erech. */
const DOOR = [[3671.6, 1757], [3671.9, 1759], [3672.8, 1760.8], [3674.2, 1761.8], [3675.6, 1761.8], [3676.6, 1761.2]], CLEFT = [[3668.2, 1777.4], [3667.9, 1779.4], [3667.6, 1781.4], [3667.3, 1783.6], [3666.8, 1785.6]];
export function underMountain(way) {
  if (way.props.id !== "dunharg") return [way];
  const south = way.pts[0][1] < way.pts.at(-1)[1], pts = south ? way.pts : [...way.pts].reverse();
  return [[...pts.filter((p) => p[1] < 1756), ...DOOR], [...CLEFT, ...pts.filter((p) => p[1] > 1786.8)]].map((l) => ({ ...way, pts: south ? l : l.reverse() }));
}

/** Große Bäume, Ruinen und Meilensteine wären neben einem Ort im wahren Maßstab Riesen. */
export const besideSite = (x, y) => Object.values(SITES).some(({ at, clear }) => clear && Math.hypot(x - at[0], y - at[1]) < clear);

/** Wo ein Körper Fels und Boden selbst mitbringt, liegt keine gezeichnete Streu darauf. bare: Halbmesser um den Ort. */
export const bareOf = (x, y) => Object.values(SITES).some(({ at, bare }) => bare && Math.hypot(x - at[0], y - at[1]) < bare);

/** Vor Osgiliath läuft der Wall der Rammas unter der Straße, am Harlond über den Kai: Dort setzt er aus. */
export function wallBesideRoad(way, ways) {
  if (way.props.kind !== "fort_wall") return [way];
  const main = ways.filter((w) => w.props.kind === "haupt"), under = ([x, y]) => (x > 4104 && x < 4128 && y > 1892.2) || x > 4112 && x < 4127 && y > 1862 && y < 1892 && main.some((w) => w.pts.some(([a, b]) => Math.hypot(a - x, b - y) < 1.3));
  const parts = [[]];
  for (const p of way.pts) if (!under(p)) parts.at(-1).push(p); else if (parts.at(-1).length) parts.push([]);
  const long = (l) => l.length > 1 && (l.length === way.pts.length || l.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - l[i][0], y - l[i][1]), 0) > 4);
  return parts.filter(long).map((pts) => (pts.length === way.pts.length ? way : { ...way, pts }));
}
