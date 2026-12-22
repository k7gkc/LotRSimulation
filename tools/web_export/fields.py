#!/usr/bin/env python3
"""Teilt das Kulturland der Web-Karte in Parzellen auf, die ins Gelände passen.

Jede Gegend zerfällt in Gewanne mit eigener Richtung, jedes Gewann in Parzellen. Eine Parzelle endet am
Nachbarn oder an dem, was im Weg liegt: Ufer, Fluss, Straße, Dorf, Berg. Deshalb gleicht keine der anderen.
Gezeichnet werden sie in web/js/hires_fields.js, hier entstehen nur Umriss, Furchenrichtung und Frucht.
"""

import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SUB = 2          # Rasterpunkte je Daten-Pixel
RAYS = 40        # Strahlen je Parzelle, aus ihnen entsteht der Umriss
GAP = 0.55       # halber Feldrain zwischen zwei Parzellen
MIN_AREA = 26.0  # kleinere Reste bleiben Wiese

# Anteile der Früchte je Gegend
CROPS = {
    "hedgerow_fields": {"wheat": 28, "meadow": 20, "plough": 14, "veg": 14, "orchard": 14, "flower": 10},
    "village_plots": {"wheat": 25, "veg": 30, "plough": 15, "orchard": 20, "meadow": 10},
    "open_pastures": {"pasture": 62, "wheat": 18, "meadow": 20},
    "walled_farmland": {"wheat": 34, "veg": 20, "plough": 18, "orchard": 20, "meadow": 8},
    "orchards_vineyards": {"vine": 34, "orchard": 26, "wheat": 16, "flower": 12, "meadow": 12},
    "vines": {"vine": 76, "orchard": 9, "wheat": 8, "meadow": 7},
}


def _groups(spots, dist):
    """Fasst nahe Punkte zu Gruppen zusammen."""
    left, out = list(spots), []
    while left:
        group = [left.pop()]
        for a in group:
            near = [b for b in left if math.dist(a[:2], b[:2]) < dist]
            left = [b for b in left if b not in near]
            group.extend(near)
        out.append(group)
    return out


def _simplify(pts, eps):
    """Douglas-Peucker für einen offenen Linienzug."""
    if len(pts) < 3:
        return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    ln = math.hypot(bx - ax, by - ay) or 1e-9
    d = [abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / ln for x, y in pts]
    k = max(range(len(pts)), key=d.__getitem__)
    if d[k] <= eps:
        return [pts[0], pts[-1]]
    return _simplify(pts[:k + 1], eps)[:-1] + _simplify(pts[k:], eps)


def _pick(rng, weights, avoid):
    names = [n for n in weights if n not in avoid or n in ("vine", "pasture")]
    w = np.array([weights[n] for n in names], dtype=float)
    return names[int(rng.choice(len(names), p=w / w.sum()))]


def _nearest(gx, gy, seeds):
    """Index des nächsten Kerns je Rasterpunkt. Kern: x, y, Richtung, halbe Länge, halbe Breite."""
    best = np.full(gx.shape, np.inf, dtype=np.float32)
    lab = np.full(gx.shape, -1, dtype=np.int32)
    for i, (sx, sy, th, la, lb) in enumerate(seeds):
        dx, dy = gx - sx, gy - sy
        c, s = math.cos(th), math.sin(th)
        d = ((dx * c + dy * s) / la) ** 2 + ((dy * c - dx * s) / lb) ** 2
        m = d < best
        best[m], lab[m] = d[m], i
    return lab


def _region(mask_img, x0, y0, blocked, cell, base_dir, weights, keep_p, rng):
    w, h = mask_img.size
    zone = np.asarray(mask_img) > 0
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    gx, gy = x0 + (xs + 0.5) / SUB, y0 + (ys + 0.5) / SUB
    free = ~np.repeat(np.repeat(blocked[y0:y0 + h // SUB, x0:x0 + w // SUB], SUB, 0), SUB, 1)

    # 1. Gewanne: unregelmäßige Gruppen mit eigener Richtung
    step, blocks = cell * 2.9, []
    for by in np.arange(y0 - step, y0 + h / SUB + step, step):
        for bx in np.arange(x0 - step, x0 + w / SUB + step, step):
            jx, jy = bx + rng.uniform(-0.48, 0.48) * step, by + rng.uniform(-0.48, 0.48) * step
            r = rng.uniform(0.75, 1.3)
            blocks.append((jx, jy, base_dir + rng.normal(0, 0.95), r * 1.2, r))
    block_of = _nearest(gx, gy, blocks)
    out = []
    for bi, (bx, by, th, _, _) in enumerate(blocks):
        ix, iy = int((bx - x0) * SUB), int((by - y0) * SUB)
        if not (0 <= ix < w and 0 <= iy < h) or not zone[iy, ix] or rng.random() > keep_p:
            continue
        area = (block_of == bi) & free
        if area.sum() < MIN_AREA * SUB * SUB:
            continue
        rows, cols = np.nonzero(area)
        r0, r1, c0, c1 = rows.min(), rows.max() + 1, cols.min(), cols.max() + 1
        sub, sx, sy = area[r0:r1, c0:c1], gx[r0:r1, c0:c1], gy[r0:r1, c0:c1]
        # 2. Parzellenkerne: Abstand entlang der Furche größer als quer dazu
        lb = cell * rng.uniform(0.62, 0.95)
        la = lb * rng.uniform(1.15, 2.1)
        c, s = math.cos(th), math.sin(th)
        seeds = []
        for k in rng.permutation(len(rows))[:220]:
            px, py = float(gx[rows[k], cols[k]]), float(gy[rows[k], cols[k]])
            if all((((px - q[0]) * c + (py - q[1]) * s) / la) ** 2 + (((py - q[1]) * c - (px - q[0]) * s) / lb) ** 2 > 1 for q in seeds):
                seeds.append((px, py, th + rng.normal(0, 0.07), la * rng.uniform(0.8, 1.25), lb * rng.uniform(0.8, 1.25)))
        lab = np.where(sub, _nearest(sx, sy, seeds), -1)
        done = []
        for i, seed in enumerate(seeds):
            m = lab == i
            if m.sum() < MIN_AREA * SUB * SUB:
                continue
            mr, mc = np.nonzero(m)
            k = int(np.argmin((mr - mr.mean()) ** 2 + (mc - mc.mean()) ** 2))
            cy, cx = mr[k] + 0.5, mc[k] + 0.5
            ring, radii = [], []
            for a in np.arange(RAYS) * math.tau / RAYS:
                ca, sa, r = math.cos(a), math.sin(a), 0.0
                while True:
                    yy, xx = int(cy + sa * (r + 0.5)), int(cx + ca * (r + 0.5))
                    if not (0 <= yy < m.shape[0] and 0 <= xx < m.shape[1]) or not m[yy, xx]:
                        break
                    r += 0.5
                radii.append(max(0.0, r / SUB - GAP))
                ring.append((ca * radii[-1], sa * radii[-1]))
            size = 0.5 * sum(ring[j - 1][0] * ring[j][1] - ring[j][0] * ring[j - 1][1] for j in range(RAYS))
            if size < MIN_AREA or np.percentile(radii, 15) < 1.7:
                continue
            half = RAYS // 2
            ring = _simplify(ring[:half + 1], 0.4)[:-1] + _simplify(ring[half:] + ring[:1], 0.4)[:-1]
            if len(ring) < 4:
                continue
            x, y = x0 + (c0 + cx) / SUB, y0 + (r0 + cy) / SUB
            near = [q[2] for q in sorted(done, key=lambda q: math.dist(q[:2], (x, y)))[:2]]
            crop = _pick(rng, weights, near)
            done.append((x, y, crop))
            out.append({"x": x, "y": y, "dir": round(seed[2], 3), "crop": crop, "ring": [round(v, 1) for p in ring for v in p]})
    return out


def build_fields(zones, vine_spots, blocked, seed=3019):
    """Liste der Parzellen {x, y, dir, crop, ring}, ring als x, y, x, y ... relativ zur Mitte."""
    rng = np.random.default_rng(seed)
    height, width = blocked.shape

    def region(draw, box, cell, base, weights, keep_p):
        x0, y0 = max(0, int(box[0]) - 12), max(0, int(box[1]) - 12)
        x1, y1 = min(width, int(box[2]) + 12), min(height, int(box[3]) + 12)
        img = Image.new("L", ((x1 - x0) * SUB, (y1 - y0) * SUB), 0)
        draw(ImageDraw.Draw(img), lambda p: ((p[0] - x0) * SUB, (p[1] - y0) * SUB))
        return _region(img.filter(ImageFilter.MaxFilter(9)), x0, y0, blocked, cell, base, weights, keep_p, rng)

    out = []
    for z in zones:
        polys = [p for p in z.get("polygons", []) if len(p) >= 3]
        pts = [p for poly in polys for p in poly]
        if not pts:
            continue
        kind = z.get("pattern_type", "hedgerow_fields")
        found = region(
            lambda d, t, polys=polys: [d.polygon([t(p) for p in poly], fill=255) for poly in polys],
            (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)),
            min(15.0, float(z.get("cell_1x", 12.0))), math.radians(z.get("orientation_deg", 0.0)),
            CROPS.get(kind, CROPS["hedgerow_fields"]), 0.45 if kind == "open_pastures" else 0.72,
        )
        for f in found:
            f["name"] = z.get("name") or {}
        out += found
    taken = blocked.copy()
    img = Image.new("L", (width, height), 0)
    paint_fields(ImageDraw.Draw(img), out)
    blocked = taken | (np.asarray(img.filter(ImageFilter.MaxFilter(3))) > 0)
    for group in _groups(vine_spots, 60.0):
        discs = [(x, y, rng.uniform(9, 19)) for x, y in group]
        out += region(
            lambda d, t, discs=discs: [d.ellipse([t((x - r, y - r * 0.8)), t((x + r, y + r * 0.8))], fill=255) for x, y, r in discs],
            (min(q[0] for q in discs) - 20, min(q[1] for q in discs) - 20, max(q[0] for q in discs) + 20, max(q[1] for q in discs) + 20),
            11.0, rng.uniform(-0.5, 0.5), CROPS["vines"], 0.95,
        )
    return out


def paint_fields(draw, fields):
    for f in fields:
        r = f["ring"]
        draw.polygon([(f["x"] + r[i], f["y"] + r[i + 1]) for i in range(0, len(r), 2)], fill=255)
