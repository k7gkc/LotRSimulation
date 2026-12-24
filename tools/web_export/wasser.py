#!/usr/bin/env python3
"""Wasser aus einem Guss: Meer, Seen, Ströme und Bäche der Web-Karte.

Schreibt .mapcache/web_vectors/water.geojson. Im Export sind Meer, Seen, breite Flüsse und Bäche getrennte
Formen mit eigenen Rändern. Hier werden alle Flächen zu einer verschmolzen, geglättet und neu umrissen, damit
kein Ufer quer durchs Wasser läuft. Bäche beginnen dünn an der Quelle, werden stufenlos breiter und öffnen sich
an der Mündung. Die Merkmale (properties.kind):

  sea, lake, river_body   Flächen, dazu bitter für das Núrnen-Meer. bitter: true heißt trübes Wasser
  shore                   Uferlinie. t: 1 Meeresküste, 0 Flussufer. s: 1 Ufer im Schatten (Licht von links oben), 0 im Licht
  ripple                  feine, unterbrochene Linien im Wasser entlang der Flussufer. n: 1 außen, 2 innen
  stream                  Lauf. w: Breite 0 bis 5, c: Nähe zur Farbe der Ströme, tier: ab welcher Zoomstufe zu sehen

Braucht coastline-Rohdaten (import/water_mask.npy) und rivers.geojson. Liest beides nur.
"""

import collections
import heapq
import json
import math
import os
import sys
import time

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proj  # noqa: E402

CACHE = os.path.join(os.path.dirname(os.path.dirname(HERE)), ".mapcache")
VECTORS = os.path.join(CACHE, "web_vectors")

SIGMA = 1.7      # Glättung der Ufer in Daten-Pixeln
WIDE = 12        # Wasser, in das ein Quadrat dieser halben Breite passt, ist Meer oder großer See
PAD = 2          # trockener Rahmen, damit sich das Meer am Kartenrand schließt
SPRING = 34.0    # so lang wird ein Bach von der Quelle an breiter
RIPPLES = ((0.82, 1), (0.965, 2))  # Höhe im geglätteten Feld: rund 1,6 und 3,1 Pixel vom Ufer

# Trübe Bäche: Mordor innerhalb seiner Gebirge und die Dagorlad
BITTER = tuple(np.array(area, dtype=float) for area in (
    ((4290, 1690), (4690, 1735), (4920, 1700), (4892, 1760), (4890, 1900), (4862, 1990), (4800, 2060), (4735, 2145), (4640, 2205), (4480, 2238), (4250, 2238), (4250, 1890), (4290, 1890)),
    ((4270, 1560), (4570, 1560), (4570, 1740), (4270, 1740)),
))

# Totes Wasser: Punkt im See und wie er heißt. "bitter" bekommt Salzränder
BITTER_LAKES = ((4640, 2020, "bitter"), (4400, 1616, "lake"))

# Eigene Läufe, wo der Export nur einen geraden Streifen hat: x, y, halbe Breite
COURSES = (
    # Anduin vom Fuß der Rauros-Fälle bis unter die Mündung der Entwasser
    ((4027, 1664, 2.6), (4028, 1672, 3.4), (4031, 1680, 4), (4033, 1690, 4.4), (4035, 1701, 4.6), (4034, 1712, 4.6), (4039, 1723, 4.8), (4050, 1732, 5), (4063, 1739, 5.2),
     (4077, 1745, 5.2), (4091, 1750, 4.6), (4101, 1756, 3.4), (4109, 1763, 2)),
    # Isen am Ende des breiten Unterlaufs
    ((3336, 1648, 3.6), (3345, 1646.5, 3.9), (3354, 1641.5, 3.5), (3366, 1641, 3), (3380, 1644, 2.4), (3391, 1641, 1.9), (3403, 1631, 1.3), (3412, 1628, 0.9)),
    # Harnen, im Export dreimal unterbrochen
    ((4202, 2455, 2), (4208, 2460, 1.9), (4213, 2465, 1.6), (4220, 2467, 1.4), (4236, 2468.6, 1.5), (4245, 2469.6, 1.5), (4252, 2468, 1.4), (4261, 2461.5, 1.4),
     (4268, 2454.5, 1.4), (4274, 2451.4, 1.4), (4282, 2453, 1.4), (4289, 2453.4, 1.4), (4297, 2448.5, 1.5)),
)


# Flussinseln, die im Export fehlen: Ort in der Karte, Maßstab der Zeichnung, Umriss des Wassers und der Insel in deren Koordinaten
ISLES = (
    # Cair Andros, Zeichnung in web/js/areas/gondor/places.js
    ((4130.0, 1810.6), 0.55,
     ((-13.3, -41.1), (-11.8, -33.8), (-11.6, -24.7), (-12.9, -12), (-13.5, 0.7), (-11.5, 13.5), (-5.8, 26.2), (0.7, 37.1), (2.9, 44.4),
      (10.2, 42.5), (8.7, 37.1), (11.3, 28), (14.9, 15.3), (15.6, 2.5), (12, -10.2), (4.7, -22), (-2.7, -31.3), (-6.5, -41.1)),
     ((-1.4, -21), (4.6, -11), (7.4, -2), (7.6, 6), (6, 13), (3, 18), (-1.6, 14), (-5, 6), (-6, -2), (-4.6, -10))),
)


# ---------------------------------------------------------------------------------------------- Bäche als Netz
class Netz:
    """Alle Läufe als Punkte im Abstand von rund 2,5 Pixeln, an Zusammenflüssen verbunden."""

    def __init__(self, lines):
        self.xy, self.tier, self.runs, at = [], [], [], {}
        for tier, pts in lines:
            run = []
            for i, q in enumerate(pts):
                if i:
                    p = pts[i - 1]
                    n = max(1, round(math.dist(p, q) / 2.5))
                    run += [self._neu(p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n, tier) for j in range(1, n)]
                if i in (0, len(pts) - 1):
                    key = (round(q[0], 1), round(q[1], 1))
                    if key not in at:
                        at[key] = self._neu(*q, tier)
                    self.tier[at[key]] = max(self.tier[at[key]], tier)
                    run.append(at[key])
                else:
                    run.append(self._neu(*q, tier))
            self.runs.append((tier, run))
        self.xy = np.array(self.xy)
        self.tier = np.array(self.tier, dtype=float)
        self.near = [[] for _ in self.xy]
        for _, run in self.runs:
            for a, b in zip(run, run[1:]):
                if a != b:
                    self.near[a].append(b)
                    self.near[b].append(a)
        self.degree = np.array([len(n) for n in self.near])
        self.mid = np.flatnonzero(self.degree == 2)
        self.sides = np.array([self.near[i] for i in self.mid])
        self.forks = np.flatnonzero(self.degree > 2)

    def _neu(self, x, y, tier):
        self.xy.append((x, y))
        self.tier.append(tier)
        return len(self.xy) - 1

    def glaetten(self, times=10):
        """Knicke herausnehmen. Quellen, Mündungen und Zusammenflüsse bleiben liegen."""
        for _ in range(times):
            self.xy[self.mid] = self.xy[self.mid] * 0.5 + self.xy[self.sides].mean(axis=1) * 0.5

    def ausgleichen(self, v, fixed, times=45):
        """Werte entlang der Läufe angleichen. An Zusammenflüssen zählen die zwei größten Nachbarn, damit der Strom breit bleibt."""
        start = v.copy()
        for _ in range(times):
            v[self.mid] = v[self.mid] * 0.4 + v[self.sides].mean(axis=1) * 0.6
            for i in self.forks:
                v[i] = sum(sorted(v[j] for j in self.near[i])[-2:]) / 2
            v[fixed] = start[fixed]
        return v

    def ab_quelle(self, wet):
        """Entfernung jedes Punkts zur Quelle, nur bis zum ersten Zusammenfluss."""
        d = np.full(len(self.xy), np.inf)
        heap = [(0.0, i) for i in np.flatnonzero((self.degree == 1) & ~wet)]
        while heap:
            s, i = heapq.heappop(heap)
            if s >= d[i] or s > SPRING:
                continue
            d[i] = s
            if self.degree[i] > 2:
                continue
            for j in self.near[i]:
                heapq.heappush(heap, (s + math.dist(self.xy[i], self.xy[j]), j))
        return d

    def folgen(self, a, b, length):
        """Punkte ab a in Richtung b, bis zur Länge oder zum nächsten Zusammenfluss."""
        out, s = [a, b], math.dist(self.xy[a], self.xy[b])
        while s < length and self.degree[out[-1]] == 2:
            nxt = [j for j in self.near[out[-1]] if j != out[-2]]
            if not nxt:
                break
            s += math.dist(self.xy[out[-1]], self.xy[nxt[0]])
            out.append(nxt[0])
        return out


def auslaufen(netz, water):
    """Breite Flüsse enden im Export stumpf. Liefert je Ende einen Lauf (x, y, halbe Breite), der schmaler wird."""
    def wet(x, y):
        return 0 <= int(y) < water.shape[0] and 0 <= int(x) < water.shape[1] and water[int(y), int(x)]

    out = []
    for i in range(len(netz.xy)):
        if not wet(*netz.xy[i]):
            continue
        for j in netz.near[i]:
            if wet(*netz.xy[j]):
                continue
            (x0, y0), (x1, y1) = netz.xy[i], netz.xy[j]
            length = math.dist((x0, y0), (x1, y1)) or 1
            ux, uy = (x1 - x0) / length, (y1 - y0) / length
            x, y = x0 - ux * 4, y0 - uy * 4  # ein Stück vor dem Ende messen

            def back(a):
                bx, by = ux * math.cos(a) - uy * math.sin(a), uy * math.cos(a) + ux * math.sin(a)
                return all(wet(x - bx * d, y - by * d) for d in (0, 4, 8, 12))
            if not any(back(a) for a in (0, 0.35, -0.35, 0.7, -0.7)):
                continue  # quer in einen Strom, nicht dessen Ende
            ring = [bool(wet(x1 + 22 * math.cos(a), y1 + 22 * math.sin(a))) for a in np.linspace(0, 2 * math.pi, 72, endpoint=False)]
            if sum(v and not ring[k - 1] for k, v in enumerate(ring)) != 1:
                continue  # Der Strom läuft auf zwei Seiten weiter, hier mündet nur ein Bach

            def side(s):
                w = 0
                while w <= 9 and wet(x - uy * s * w, y + ux * s * w):
                    w += 0.5
                return w
            p, m = side(1), side(-1)
            w = (p + m) / 2
            if p > 9 or m > 9 or w < 2:
                continue
            pts = [netz.xy[k] for k in netz.folgen(i, j, w * 13)]
            if sum(bool(wet(*q)) for q in pts[3:]) or len(pts) < 5:
                continue  # läuft gleich wieder in einen Strom
            pts.insert(0, (x - uy * (p - m) / 2, y + ux * (p - m) / 2))
            run = np.concatenate([[0], np.cumsum([math.dist(a, b) for a, b in zip(pts, pts[1:])])])
            k = 1 - run / run[-1]
            out.append([(*q, 0.6 + (w - 0.6) * f * (0.5 + 0.5 * f)) for q, f in zip(pts, k)])
    return out


# ---------------------------------------------------------------------------------------------- Fläche und Umrisse
def weich(field, sigma):
    r = math.ceil(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k = (k / k.sum()).astype(np.float32)
    for axis in (0, 1):
        src = np.pad(field, [(r, r) if a == axis else (0, 0) for a in (0, 1)], mode="edge")
        n = field.shape[axis]
        field = sum(w * (src[i:i + n] if axis == 0 else src[:, i:i + n]) for i, w in enumerate(k))
    return field


# Je Zelle: Bits links oben 1, rechts oben 2, rechts unten 4, links unten 8. Kanten: 0 oben, 1 rechts, 2 unten, 3 links.
# Je Paar (Ende, Anfang): So liegt das Wasser in Laufrichtung rechts (y zeigt nach unten).
CASES = {1: [(3, 0)], 2: [(0, 1)], 3: [(3, 1)], 4: [(1, 2)], 5: [(3, 0), (1, 2)], 6: [(0, 2)], 7: [(3, 2)],
         8: [(2, 3)], 9: [(2, 0)], 10: [(0, 1), (2, 3)], 11: [(2, 1)], 12: [(1, 3)], 13: [(1, 0)], 14: [(0, 3)]}


def hoehenlinien(field, level):
    """Geschlossene Linien field == level als Felder von (x, y)."""
    w = field.shape[1]
    up = field >= level
    case = up[:-1, :-1] + 2 * up[:-1, 1:].astype(np.uint8) + 4 * up[1:, 1:].astype(np.uint8) + 8 * up[1:, :-1].astype(np.uint8)
    ys, xs = np.nonzero((case > 0) & (case < 15))
    kind, cell = case[ys, xs], ys * w + xs
    edge = [2 * cell, 2 * (cell + 1) + 1, 2 * (cell + w), 2 * cell + 1]  # gerade: waagrecht ab dem Punkt, ungerade: senkrecht
    nxt = {}
    for c, pairs in CASES.items():
        hit = kind == c
        for a, b in pairs:
            nxt.update(zip(edge[b][hit].tolist(), edge[a][hit].tolist()))
    rings = []
    while nxt:
        start, e = nxt.popitem()
        ids = [start]
        while e != start:
            ids.append(e)
            e = nxt.pop(e)
        ids = np.array(ids)
        p, down = ids // 2, ids % 2
        y, x = p // w, p % w
        a, b = field[y, x], field[y + down, x + 1 - down]
        t = (level - a) / (b - a)
        rings.append(np.stack([x + t * (1 - down) + 0.5 - PAD, y + t * down + 0.5 - PAD], axis=1))
    return rings


def duenner(pts, tol):
    """Douglas-Peucker, liefert die Nummern der bleibenden Punkte einer offenen Linie."""
    keep, stack = np.zeros(len(pts), bool), [(0, len(pts) - 1)]
    keep[[0, -1]] = True
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        d, rel = pts[b] - pts[a], pts[a + 1:b] - pts[a]
        n = math.hypot(*d)
        off = np.abs(rel[:, 0] * d[1] - rel[:, 1] * d[0]) / n if n > 1e-6 else np.hypot(rel[:, 0], rel[:, 1])
        i = int(off.argmax())
        if off[i] > tol:
            keep[a + 1 + i] = True
            stack += [(a, a + 1 + i), (a + 1 + i, b)]
    return np.flatnonzero(keep)


def flaeche(r):
    return float(np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1])) / 2


def innen(ring, x, y):
    a, b = ring, np.roll(ring, -1, axis=0)
    hit = (a[:, 1] > y) != (b[:, 1] > y)
    a, b = a[hit], b[hit]
    return np.count_nonzero(x < a[:, 0] + (y - a[:, 1]) / (b[:, 1] - a[:, 1]) * (b[:, 0] - a[:, 0])) % 2 == 1


def karte(pts):
    return [[round(v, 5) for v in proj.data_to_lnglat(float(x), float(y))] for x, y in pts]


def rundum(v, n):
    """Gleitendes Mittel über n Punkte eines Rings."""
    if len(v) < n:
        return np.full(len(v), v.mean())
    c = np.cumsum(np.concatenate([v[-(n // 2):], v, v[:n - n // 2]]))
    return (c[n:] - c[:-n])[:len(v)] / n


def stuecke(classes):
    """Zerlegt einen Ring in Läufe gleicher Klasse: (Klasse, Anfang, Ende), das Ende ist der Anfang des nächsten."""
    cut = np.flatnonzero(classes != np.roll(classes, 1))
    if not len(cut):
        return [(classes[0], 0, len(classes))]
    return [(classes[a], a, b if b > a else b + len(classes)) for a, b in zip(cut, np.roll(cut, -1))]


def main():
    t0 = time.perf_counter()
    water = np.load(os.path.join(CACHE, "import", "water_mask.npy")) > 0
    with open(os.path.join(VECTORS, "rivers.geojson"), encoding="utf-8") as f:
        lines = [(ft["properties"]["width_tier"], [proj.lnglat_to_data(*c) for c in ft["geometry"]["coordinates"]]) for ft in json.load(f)["features"]]
    netz = Netz(lines)
    netz.glaetten()

    # 1. Alles Wasser in eine Fläche
    img = Image.fromarray(np.pad(water, PAD).astype(np.uint8) * 255)
    draw = ImageDraw.Draw(img)
    ends = auslaufen(netz, water)
    for course in [*COURSES, *ends]:
        for (x0, y0, w0), (x1, y1, w1) in zip(course, course[1:]):
            n = max(1, math.ceil(math.dist((x0, y0), (x1, y1))))
            for j in range(n + 1):
                x, y, w = (a + (b - a) * j / n for a, b in ((x0, x1), (y0, y1), (w0, w1)))
                draw.ellipse([x + PAD - w - 0.5, y + PAD - w - 0.5, x + PAD + w - 0.5, y + PAD + w - 0.5], fill=255)
    for (px, py), k, *shapes in ISLES:
        for shape, value in zip(shapes, (255, 0)):
            draw.polygon([(px + x * k + PAD - 0.5, py + y * k + PAD - 0.5) for x, y in shape], fill=value)
    mask = np.asarray(img).astype(np.float32) / 255
    field = weich(mask, SIGMA)
    small = Image.fromarray((mask[::4, ::4] > 0.5).astype(np.uint8) * 255)
    small = small.filter(ImageFilter.MinFilter(2 * (WIDE // 4) + 1)).filter(ImageFilter.MaxFilter(2 * (WIDE // 4) + 3))
    open_water = weich(np.asarray(small).astype(np.float32) / 255, 2.2)

    def at(arr, pts, scale=1):
        x = np.clip(((pts[:, 0] + PAD) / scale).astype(int), 0, arr.shape[1] - 1)
        y = np.clip(((pts[:, 1] + PAD) / scale).astype(int), 0, arr.shape[0] - 1)
        return arr[y, x]

    features = []

    def add(kind, geometry, coordinates, **props):
        features.append({"type": "Feature", "properties": {"kind": kind, **props}, "geometry": {"type": geometry, "coordinates": coordinates}})

    # 2. Flächen und Uferlinien
    rings = [r for r in hoehenlinien(field, 0.5) if abs(flaeche(r)) > 5]
    outer, holes, lines = [], [], collections.defaultdict(list)
    height, width = water.shape
    for r in rings:
        half = len(r) // 2
        keep = np.concatenate([duenner(r[:half + 1], 0.09), half + duenner(np.vstack([r[half:], r[:1]]), 0.09)[1:-1]])
        slim = r[keep]
        (outer if flaeche(r) > 0 else holes).append((abs(flaeche(r)), slim))
        t = np.round(rundum(at(open_water, r, 4), 61) * 4) / 4
        step = np.roll(r, -4, axis=0) - np.roll(r, 4, axis=0)
        # Wasser liegt rechts der Laufrichtung. Ein Ufer, das nach rechts unten zum Wasser abfällt, liegt im Schatten
        shade = (step[:, 0] - step[:, 1]) / (np.hypot(step[:, 0], step[:, 1]) + 1e-6)
        s = np.round((rundum(shade, 15) / math.sqrt(2) + 1) * 1.5) / 3
        frame = (r[:, 0] < 1) | (r[:, 1] < 1) | (r[:, 0] > width - 1) | (r[:, 1] > height - 1)
        code = np.where(frame, -1, (t * 4) * 10 + s * 3).astype(int)
        for c, a, b in stuecke(code):
            if c >= 0:
                part = np.take(r, range(a, b + 1), axis=0, mode="wrap")
                lines[c].append(karte(part[duenner(part, 0.09)]))
    for c, parts in sorted(lines.items()):
        add("shore", "MultiLineString", parts, t=c // 10 / 4, s=round(c % 10 / 3, 2))
    outer.sort(key=lambda q: q[0])
    polys = [[r] for _, r in outer]
    boxes = [(*r.min(axis=0), *r.max(axis=0)) for _, r in outer]
    for _, hole in holes:
        x, y = hole[0]
        for poly, (x0, y0, x1, y1) in zip(polys, boxes):
            if x0 <= x <= x1 and y0 <= y <= y1 and innen(poly[0], x, y):
                poly.append(hole)
                break
    for poly, (x0, y0, x1, y1) in zip(polys, boxes):
        wide = float(at(open_water, poly[0], 4).max())
        kind = "sea" if x0 < 1 or y0 < 1 or x1 > width - 1 or y1 > height - 1 else "lake" if wide > 0.3 else "river_body"
        dead = next((name for x, y, name in BITTER_LAKES if kind != "sea" and x0 <= x <= x1 and y0 <= y <= y1 and innen(poly[0], x, y)), None)
        add(dead or kind, "Polygon", [karte([*r, r[0]]) for r in poly], **({"bitter": True} if dead else {}))

    # 3. Feine Linien im Wasser, unterbrochen wie mit der Feder gezogen
    rng = np.random.default_rng(3018)
    for level, n in RIPPLES:
        parts = []
        for r in hoehenlinien(field, level):
            if len(r) < 24:
                continue
            river = rundum(at(open_water, r, 4), 41) < 0.5
            i = int(rng.integers(0, 20))
            while i < len(r) - 8:
                length = int(rng.integers(22, 70) / n)
                part = r[i:i + length]
                if river[i:i + length].all() and len(part) > 7:
                    parts.append(karte(part[duenner(part, 0.1)]))
                i += length + int(rng.integers(4, 16) * n)
        add("ripple", "MultiLineString", parts, n=n)

    # 4. Bäche: dünn an der Quelle, breiter zur Mündung
    wetness = at(field, netz.xy)
    wet = wetness > 0.5
    source = np.clip(netz.ab_quelle(wet) / SPRING, 0, 1)
    source = source * source * (3 - 2 * source)
    fixed = np.flatnonzero(wet)
    w = netz.tier.copy()
    w[wet] += 1.3
    w = netz.ausgleichen(w, fixed) * (0.22 + 0.78 * source)
    c = np.where(wet, 1.0, np.array([0, 0.45, 0.62, 0.8, 0.9])[netz.tier.astype(int)])
    c = netz.ausgleichen(c, fixed)
    wq, cq = np.round(np.clip(w, 0.2, 5) * 5) / 5, np.round(c * 5) / 5
    streams = collections.defaultdict(list)
    for tier, run in netz.runs:
        xy = netz.xy[run]
        bitter = sum(any(innen(area, x, y) for area in BITTER) for x, y in xy) * 2 > len(xy)
        part, key = [], None
        for i, k in enumerate(run):
            now = None if wetness[k] > 0.86 else (tier, float(wq[k]), float(cq[k]), bitter)
            if part and now != key:
                if now:
                    part.append(xy[i])
                if len(part) > 1:
                    streams[key].append(part)
                part = []
            if now:
                part.append(xy[i])
            key = now
        if len(part) > 1:
            streams[key].append(part)
    for (tier, ww, cc, bitter), parts in sorted(streams.items()):
        coords = [karte(p[duenner(p, 0.06)]) for p in map(np.array, parts)]
        add("stream", "MultiLineString", coords, tier=tier, w=ww, c=cc, **({"bitter": True} if bitter else {}))

    out = os.path.join(VECTORS, "water.geojson")
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"type": "FeatureCollection", "features": features}, f, separators=(",", ":"))
    kinds = collections.Counter(ft["properties"]["kind"] for ft in features)
    print(f"[wasser] {out} ({os.path.getsize(out) / 1e6:.1f} MB) in {time.perf_counter() - t0:.1f} s | {len(ends)} auslaufende Ströme, {dict(kinds)}")


if __name__ == "__main__":
    main()
