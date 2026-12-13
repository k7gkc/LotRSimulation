"""
Eigene prozedural gezeichnete Kartensymbole im Federzeichnungs-Stil (Paket B.1):
  - Drei Bergformen (spitz, verwittert-rund, Fels/Tafel) mit je >= 8 Varianten,
    dazu Schneegipfel (8), Mordor-Grate (8) und Vulkan (Schicksalsberg)
  - Abwechslungsreiche Wälder (8–10 Varianten je Typ, lockere Gruppen & Einzelbäume)
  - Detail-Symbole für Stufe 3/4: Dörfer (Siedlungsgruppen), Feldmuster im Ackerland,
    Büsche, Grasbüschel und Felsbrocken

Alle Symbole werden bei 4x Übersampling mit Pillow gezeichnet und mit LANCZOS
herunterskaliert, sodass feine Sepia-Federstriche auch bei starkem Zoom sauber
und organisch wirken. Keine fremden Grafiken oder Mod-Assets.
"""

import math
import random
from PIL import Image, ImageDraw

INK = (50, 36, 25, 255)
INK_SOFT = (72, 54, 38, 215)
INK_FAINT = (88, 68, 50, 155)
SHADE_MTN = (108, 86, 64, 240)
SHADE_MTN_DARK = (76, 58, 42, 248)
LIGHT_MTN = (214, 200, 173, 255)
SNOW_CAP = (236, 233, 224, 255)
VOLCANO_SHADE = (74, 56, 46, 248)
VOLCANO_LIGHT = (168, 150, 134, 255)

TREE_LEAF_LIGHT = (176, 168, 136, 245)
TREE_LEAF_DARK = (96, 80, 58, 242)
TREE_PINE_LIGHT = (126, 116, 88, 245)
TREE_PINE_DARK = (70, 58, 42, 250)
TREE_JUNGLE_LIGHT = (146, 148, 112, 245)
TREE_JUNGLE_DARK = (80, 72, 50, 245)


def _downscale(img, w, h):
    return img.resize((w, h), Image.Resampling.LANCZOS)


def _jitter_col(col, rng, amt=10):
    r, g, b, a = col
    dr = int(rng.uniform(-amt, amt))
    dg = int(rng.uniform(-amt, amt))
    db = int(rng.uniform(-amt * 0.8, amt * 0.8))
    return (
        max(0, min(255, r + dr)),
        max(0, min(255, g + dg)),
        max(0, min(255, b + db)),
        a,
    )


def make_mountain(variant=0, shape="sharp", snow=False, volcano=False, size=(104, 66), palette=None):
    """
    Handgezeichnetes Bergmassiv im Tolkien-/Realms-in-Exile-Stil in drei klar
    unterscheidbaren Formen (Paket B.1):
      - shape='sharp': spitze, zerklüftete Hochgebirgsgipfel & Grate
      - shape='round': verwitterte, breite, abgerundete Kuppen & Rücken
      - shape='crag' : steile Felswände, Scharten und Tafel-/Klippenmassive

    Varianten 0..7 variieren Neigung (links/mitte/rechts), Nebengipfel,
    Gratverlauf und Schraffur, sodass bei 4x keine gleichförmigen Reihen entstehen.
    """
    shape_seed = {"sharp": 1100, "round": 1500, "crag": 1900}.get(shape, 1100)
    rng = random.Random(shape_seed + variant * 67 + (500 if snow else 0))
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Gezielte Neigung je nach Variante (0..2 links, 3..4 mittig, 5..7 rechts)
    # -> ermöglicht Ausrichtung an lokalen Kammrichtungen aus der Höhenkarte
    lean_map = (-0.11, -0.07, -0.04, -0.01, 0.02, 0.05, 0.08, 0.11)
    lean = lean_map[variant % len(lean_map)] + rng.uniform(-0.02, 0.02)

    px = W * (0.50 + lean)
    if shape == "round":
        py = H * (0.24 + rng.uniform(0.0, 0.10))
    elif shape == "crag":
        py = H * (0.16 + rng.uniform(0.0, 0.10))
    else:
        py = H * (0.10 + rng.uniform(0.0, 0.10))

    lx = W * (0.04 + rng.uniform(0.0, 0.06))
    rx = W * (0.96 - rng.uniform(0.0, 0.06))
    base_y = H * 0.87

    pal = palette or {}
    ink_col = pal.get("ink", INK)
    ink_soft = pal.get("ink_soft", INK_SOFT)
    ink_faint = pal.get("ink_faint", INK_FAINT)
    light_col = _jitter_col(pal.get("light", VOLCANO_LIGHT if volcano else LIGHT_MTN), rng, 8)
    shade_col = _jitter_col(pal.get("shade", VOLCANO_SHADE if volcano else SHADE_MTN), rng, 7)
    dark_col = _jitter_col(pal.get("dark", VOLCANO_SHADE if volcano else SHADE_MTN_DARK), rng, 6)
    snow_col = pal.get("snow", SNOW_CAP)
    fiery_volcano = pal.get("fiery", False)

    def draw_sharp_peak(cx, cy, bx0, bx1, by, is_main=True):
        w_pts = [
            (bx0, by),
            (bx0 * 0.72 + cx * 0.28, by * 0.76 + cy * 0.24 + rng.uniform(-H * 0.04, H * 0.04)),
            (bx0 * 0.36 + cx * 0.64, by * 0.44 + cy * 0.56 + rng.uniform(-H * 0.05, H * 0.03)),
            (cx, cy),
        ]
        e_pts = [
            (cx, cy),
            (cx * 0.62 + bx1 * 0.38, cy * 0.58 + by * 0.42 + rng.uniform(-H * 0.04, H * 0.05)),
            (cx * 0.28 + bx1 * 0.72, cy * 0.24 + by * 0.76 + rng.uniform(-H * 0.04, H * 0.04)),
            (bx1, by),
        ]
        r1 = (cx + rng.uniform(-W * 0.05, W * 0.03), cy + (by - cy) * 0.30)
        r2 = (cx + rng.uniform(-W * 0.08, W * 0.04), cy + (by - cy) * 0.62)
        r3 = (cx + rng.uniform(-W * 0.10, W * 0.05), by * 0.99)
        ridge = [(cx, cy), r1, r2, r3]
        wb_mid = ((bx0 + r3[0]) * 0.5, by + rng.uniform(-H * 0.04, H * 0.03))
        eb_mid = ((bx1 + r3[0]) * 0.5, by + rng.uniform(-H * 0.04, H * 0.04))

        d.polygon(w_pts + [r1, r2, r3, wb_mid], fill=light_col)
        d.polygon(e_pts + [eb_mid, r3, r2, r1], fill=shade_col)
        d.polygon([
            (cx, cy),
            (cx * 0.48 + e_pts[1][0] * 0.52, cy * 0.48 + e_pts[1][1] * 0.52),
            (r2[0] * 0.44 + bx1 * 0.56, by * 0.94),
            r3, r2, r1,
        ], fill=dark_col)

        if snow and is_main and not volcano:
            t = 0.44 if pal else 0.40
            sl = (cx + (w_pts[2][0] - cx) * t * 1.4, cy + (w_pts[2][1] - cy) * t * 1.4)
            sr = (cx + (e_pts[1][0] - cx) * t * 1.4, cy + (e_pts[1][1] - cy) * t * 1.4)
            d.polygon([(cx, cy), sl, r1, sr], fill=snow_col)

        for k in range(5 if is_main else 3):
            f = 0.16 + k * 0.15
            sx = cx + (r3[0] - cx) * f
            sy = cy + (r3[1] - cy) * f
            ex = sx + (bx1 - r3[0]) * rng.uniform(0.32, 0.74)
            ey = sy + (by - sy) * rng.uniform(0.26, 0.52)
            d.line([(sx, sy), (ex, ey)], fill=ink_soft, width=max(1, int(0.95 * ss)))

        for f in (0.34, 0.62):
            sx = cx + (r3[0] - cx) * f
            sy = cy + (r3[1] - cy) * f
            ex = sx - (r3[0] - bx0) * rng.uniform(0.22, 0.46)
            ey = sy + (by - sy) * 0.22
            d.line([(sx, sy), (ex, ey)], fill=ink_faint, width=max(1, int(0.85 * ss)))

        lw = max(2, int((1.70 if is_main else 1.38) * ss))
        d.line(w_pts, fill=ink_col, width=lw, joint="curve")
        d.line(e_pts, fill=ink_col, width=lw, joint="curve")
        d.line(ridge, fill=ink_col, width=max(1, int(1.30 * ss)), joint="curve")

    def draw_round_peak(cx, cy, bx0, bx1, by, is_main=True):
        # Verwitterte, runde Bergkuppe mit sanft gewölbter Silhouette
        n_w, n_e = 7, 7
        w_pts, e_pts = [], []
        for i in range(n_w + 1):
            t = i / n_w
            ang = math.pi * 0.5 * t
            x = bx0 + (cx - bx0) * (1.0 - math.cos(ang))
            y = by - (by - cy) * (math.sin(ang) ** 1.15)
            if 0 < i < n_w:
                y += rng.uniform(-H * 0.025, H * 0.025)
            w_pts.append((x, y))
        for i in range(n_e + 1):
            t = i / n_e
            ang = math.pi * 0.5 * t
            x = cx + (bx1 - cx) * math.sin(ang)
            y = cy + (by - cy) * (1.0 - math.cos(ang) ** 1.15)
            if 0 < i < n_e:
                y += rng.uniform(-H * 0.025, H * 0.025)
            e_pts.append((x, y))

        r1 = (cx + rng.uniform(-W * 0.02, W * 0.04), cy + (by - cy) * 0.34)
        r2 = (cx + rng.uniform(-W * 0.03, W * 0.06), cy + (by - cy) * 0.68)
        r3 = (cx + rng.uniform(-W * 0.04, W * 0.07), by * 0.99)
        ridge = [(cx, cy), r1, r2, r3]

        d.polygon(w_pts + [r1, r2, r3, ((bx0 + r3[0]) * 0.5, by + H * 0.02)], fill=light_col)
        d.polygon(e_pts + [((bx1 + r3[0]) * 0.5, by + H * 0.02), r3, r2, r1], fill=shade_col)
        # Weicher Schattenstreifen am östlichen Rücken
        d.polygon([(cx, cy), e_pts[2], e_pts[4], (r2[0] * 0.5 + bx1 * 0.5, by * 0.95), r3, r2, r1], fill=dark_col)

        if snow and is_main and not volcano:
            d.polygon([w_pts[-3], w_pts[-2], (cx, cy), e_pts[1], e_pts[2], r1], fill=snow_col)

        # Weiche, leicht gebogene Schraffurstriche
        for k in range(5 if is_main else 3):
            f = 0.20 + k * 0.15
            sx = cx + (r3[0] - cx) * f
            sy = cy + (r3[1] - cy) * f
            ex = sx + (bx1 - r3[0]) * rng.uniform(0.36, 0.72)
            ey = sy + (by - sy) * rng.uniform(0.18, 0.36)
            d.line([(sx, sy), ((sx + ex) * 0.5, (sy + ey) * 0.5 - ss * 2), (ex, ey)],
                   fill=ink_soft, width=max(1, int(0.9 * ss)), joint="curve")

        lw = max(2, int((1.55 if is_main else 1.30) * ss))
        d.line(w_pts + e_pts[1:], fill=ink_col, width=lw, joint="curve")
        d.line(ridge[1:], fill=ink_faint, width=max(1, int(1.10 * ss)), joint="curve")

    def draw_crag_peak(cx, cy, bx0, bx1, by, is_main=True):
        # Kantiger Fels-/Tafelberg mit abgeflachter oder gestufter Krone und steilen Felswänden
        top_w = (bx1 - bx0) * rng.uniform(0.14, 0.24)
        tl = (cx - top_w * 0.52, cy + rng.uniform(-H * 0.02, H * 0.03))
        tr = (cx + top_w * 0.48, cy + rng.uniform(-H * 0.03, H * 0.02))
        tm = (cx + rng.uniform(-top_w * 0.18, top_w * 0.18), cy - rng.uniform(0.0, H * 0.04))

        w_cliff = [
            (bx0, by),
            (bx0 * 0.60 + tl[0] * 0.40, by * 0.58 + tl[1] * 0.42),
            (bx0 * 0.18 + tl[0] * 0.82, by * 0.34 + tl[1] * 0.66 + rng.uniform(-H * 0.03, H * 0.03)),
            tl,
        ]
        e_cliff = [
            tr,
            (tr[0] * 0.84 + bx1 * 0.16, tr[1] * 0.62 + by * 0.38),
            (tr[0] * 0.38 + bx1 * 0.62, tr[1] * 0.28 + by * 0.72),
            (bx1, by),
        ]
        # Steile Felskante von tr/tm hinab zur Basis
        c1 = (tr[0] + rng.uniform(-W * 0.03, W * 0.02), tr[1] + (by - tr[1]) * 0.36)
        c2 = (tr[0] + rng.uniform(-W * 0.05, W * 0.04), tr[1] + (by - tr[1]) * 0.72)
        c3 = (tr[0] + rng.uniform(-W * 0.05, W * 0.05), by * 0.98)
        crag_ridge = [tr, c1, c2, c3]

        d.polygon(w_cliff + [tm, tr, c1, c2, c3, ((bx0 + c3[0]) * 0.5, by)], fill=light_col)
        d.polygon(e_cliff + [((bx1 + c3[0]) * 0.5, by), c3, c2, c1], fill=shade_col)
        d.polygon([tr, e_cliff[1], (c2[0] * 0.45 + bx1 * 0.55, by * 0.94), c3, c2, c1], fill=dark_col)

        if snow and is_main and not volcano:
            sl = (tl[0] - top_w * 0.35, tl[1] + (by - tl[1]) * 0.22)
            sr = (tr[0] + top_w * 0.28, tr[1] + (by - tr[1]) * 0.20)
            d.polygon([sl, tl, tm, tr, sr, c1], fill=snow_col)

        # Vertikale Felsklüfte (charakteristisch für Klippen & Tafelberge!)
        for k in range(4 if is_main else 2):
            f = 0.20 + k * 0.20
            fx = tl[0] + (tr[0] - tl[0]) * f
            fy = min(tl[1], tr[1]) + H * 0.04
            d.line([(fx, fy), (fx + rng.uniform(-ss * 3, ss * 4), fy + (by - fy) * rng.uniform(0.35, 0.65))],
                   fill=ink_faint, width=max(1, int(0.85 * ss)))
        for k in range(4 if is_main else 2):
            f = 0.16 + k * 0.20
            sx = tr[0] + (c3[0] - tr[0]) * f
            sy = tr[1] + (c3[1] - tr[1]) * f
            ex = sx + (bx1 - c3[0]) * rng.uniform(0.35, 0.72)
            ey = sy + (by - sy) * rng.uniform(0.28, 0.52)
            d.line([(sx, sy), (ex, ey)], fill=ink_soft, width=max(1, int(1.0 * ss)))

        lw = max(2, int((1.70 if is_main else 1.38) * ss))
        d.line(w_cliff + [tm] + e_cliff, fill=ink_col, width=lw)
        d.line(crag_ridge, fill=ink_col, width=max(1, int(1.30 * ss)))

    draw_fn = {"sharp": draw_sharp_peak, "round": draw_round_peak, "crag": draw_crag_peak}.get(shape, draw_sharp_peak)

    # Abwechslungsreiche Neben- und Schultergipfel je Variante
    if not volcano:
        if variant in (0, 2, 4, 6):
            draw_fn(
                lx + (px - lx) * rng.uniform(0.42, 0.60),
                py + (base_y - py) * rng.uniform(0.26, 0.42),
                lx * 0.45,
                px + (rx - px) * 0.24,
                base_y * 0.94,
                is_main=False,
            )
        if variant in (1, 2, 5, 7):
            draw_fn(
                px + (rx - px) * rng.uniform(0.42, 0.58),
                py + (base_y - py) * rng.uniform(0.28, 0.44),
                px - (px - lx) * 0.22,
                rx * 1.01,
                base_y * 0.95,
                is_main=False,
            )

    draw_fn(px, py, lx, rx, base_y, is_main=True)

    if volcano:
        # Ruhiger, erloschener Vulkankegel direkt in der Karte (KEINE fest eingebrannte rote Lava!).
        # Die rote Kraterglut & der Ausbruch werden zur Laufzeit bis Tag 185 in atmosphaere.py
        # passgenau auf den Krater gelegt und erlöschen nach Vernichtung des Rings vollständig.
        cw = W * 0.088
        crater_rim = (
            (int(shade_col[0] * 0.72), int(shade_col[1] * 0.70), int(shade_col[2] * 0.68), 248)
        )
        crater_inner = (
            (int(dark_col[0] * 0.68), int(dark_col[1] * 0.66), int(dark_col[2] * 0.65), 252)
        )
        d.ellipse([px - cw, py - cw * 0.28, px + cw, py + cw * 0.40], fill=crater_rim, outline=ink_col, width=max(2, ss))
        d.ellipse([px - cw * 0.56, py - cw * 0.14, px + cw * 0.56, py + cw * 0.22], fill=crater_inner)

    return _downscale(img, w, h)


def _build_craggy_slope(p0, p1, n_seg, rng, x_jit=0.0, y_jit=0.0, curve_pow=1.0, flip_curve=False):
    """Erzeugt eine leicht unregelmäßige, zerklüftete Felskante zwischen p0 und p1."""
    pts = [p0]
    for i in range(1, n_seg):
        t = i / n_seg
        ty = (1.0 - (1.0 - t) ** curve_pow) if flip_curve else (t ** curve_pow)
        x = p0[0] + (p1[0] - p0[0]) * t + rng.uniform(-x_jit, x_jit)
        y = p0[1] + (p1[1] - p0[1]) * ty + rng.uniform(-y_jit, y_jit)
        pts.append((x, y))
    pts.append(p1)
    return pts


def _polyline_at(pts, frac):
    """Interpoliert einen Punkt entlang eines Polygonzugs für Schraffur-Ansätze."""
    if len(pts) == 1:
        return pts[0]
    segs = []
    total = 0.0
    for i in range(len(pts) - 1):
        dx = pts[i + 1][0] - pts[i][0]
        dy = pts[i + 1][1] - pts[i][1]
        ln = math.hypot(dx, dy)
        segs.append((pts[i], pts[i + 1], ln))
        total += ln
    if total <= 1e-6:
        return pts[0]
    target = max(0.0, min(total, frac * total))
    acc = 0.0
    for a, b, ln in segs:
        if acc + ln >= target and ln > 1e-6:
            u = (target - acc) / ln
            return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
        acc += ln
    return pts[-1]


def _x_at_y(pts, y):
    """Findet die x-Koordinate auf einer monotonen Hangkontur bei Höhe y."""
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        if (y0 <= y <= y1) or (y1 <= y <= y0):
            if abs(y1 - y0) < 1e-6:
                return (x0 + x1) * 0.5
            u = (y - y0) / (y1 - y0)
            return x0 + (x1 - x0) * u
    return pts[-1][0] if abs(y - pts[-1][1]) < abs(y - pts[0][1]) else pts[0][0]


def _slope_snow_poly(w_pts, e_pts, ridge, top_pt, y_bot_w, y_bot_e, w_in=0.35, e_in=0.25):
    """Erzeugt ein organisches Schneegrat-Polygon strikt innerhalb der Gipfelkontur."""
    xw = _x_at_y(w_pts, y_bot_w)
    xe = _x_at_y(e_pts, y_bot_e)
    rm = _polyline_at(ridge, 0.18)
    w_mid = (xw + (rm[0] - xw) * w_in, (y_bot_w + rm[1]) * 0.5 + (y_bot_w - top_pt[1]) * 0.18)
    e_mid = (xe - (xe - rm[0]) * e_in, (y_bot_e + rm[1]) * 0.5 + (y_bot_e - top_pt[1]) * 0.16)
    upper_w = [p for p in w_pts if p[1] < y_bot_w]
    upper_e = [p for p in e_pts if p[1] < y_bot_e]
    return [(xw, y_bot_w)] + upper_w + [top_pt] + upper_e + [(xe, y_bot_e), e_mid, rm, w_mid]


def _draw_hero_peak(
    d, W, H, ss, rng,
    w_pts, e_pts, ridge,
    cols,
    lw_outer, lw_ridge,
    n_east_hatch=5, n_west_hatch=3,
    snow_polys=None,
    crown_pts=None,
):
    """Zeichnet einen Bergteil (Gipfel, Schulter oder Felsausläufer) exakt in der
    Tusche-/Schraffur-Handschrift von make_mountain.
    """
    light_col, shade_col, dark_col, ink_col, ink_soft, ink_faint = cols
    bx0, by_l = w_pts[0]
    bx1, by_r = e_pts[-1]
    rx_b, by_m = ridge[-1]

    wb_mid = ((bx0 + rx_b) * 0.5, (by_l + by_m) * 0.5 + rng.uniform(-H * 0.012, H * 0.012))
    eb_mid = ((bx1 + rx_b) * 0.5, (by_r + by_m) * 0.5 + rng.uniform(-H * 0.012, H * 0.012))

    if crown_pts:
        try:
            r_idx = crown_pts.index(ridge[0])
        except ValueError:
            r_idx = len(crown_pts) // 2
        crown_w = crown_pts[1:r_idx + 1]
        crown_e = crown_pts[r_idx:-1]
        light_poly = w_pts + crown_w + ridge[1:] + [wb_mid]
        shade_poly = [ridge[0]] + crown_e + e_pts + [eb_mid] + list(reversed(ridge[1:]))
        dark_anchor_idx = min(2, len(ridge) - 1)
        dark_poly = (
            [ridge[0]] + crown_e
            + [e_pts[min(1, len(e_pts) - 1)],
               (ridge[dark_anchor_idx][0] * 0.44 + bx1 * 0.56, by_r * 0.94)]
            + list(reversed(ridge[1:]))
        )
        outline_pts = w_pts + crown_pts[1:-1] + e_pts
    else:
        light_poly = w_pts + ridge[1:] + [wb_mid]
        shade_poly = e_pts + [eb_mid] + list(reversed(ridge[1:]))
        dark_anchor_idx = min(2, len(ridge) - 1)
        dark_poly = [
            e_pts[0],
            (e_pts[0][0] * 0.48 + e_pts[1][0] * 0.52, e_pts[0][1] * 0.48 + e_pts[1][1] * 0.52),
            (ridge[dark_anchor_idx][0] * 0.44 + bx1 * 0.56, by_r * 0.94),
            *reversed(ridge[1:]),
        ]
        outline_pts = w_pts + e_pts[1:]

    d.polygon(light_poly, fill=light_col)
    d.polygon(shade_poly, fill=shade_col)
    d.polygon(dark_poly, fill=dark_col)

    if snow_polys:
        for sp_poly, sp_col in snow_polys:
            d.polygon(sp_poly, fill=sp_col)

    # Kartografische Feder-Schraffur an der schattigen Ostflanke (strikt innerhalb e_pts)
    for k in range(n_east_hatch):
        f = 0.16 + (k / max(1, n_east_hatch)) * 0.70
        sx, sy = _polyline_at(ridge, f)
        ey = min(by_r - ss * 1.5, sy + (by_r - sy) * rng.uniform(0.24, 0.46))
        max_ex = _x_at_y(e_pts, ey) - ss * 1.2
        span_x = max(0.0, max_ex - sx)
        ex = sx + span_x * rng.uniform(0.55, 0.90)
        if ex > sx + ss:
            d.line([(sx, sy), (ex, ey)], fill=ink_soft, width=max(1, int(0.95 * ss)))

    # Zarte Gegenschraffur an der Westflanke (strikt innerhalb w_pts)
    for k in range(n_west_hatch):
        f = 0.22 + (k / max(1, n_west_hatch)) * 0.56
        sx, sy = _polyline_at(ridge, f)
        ey = min(by_l - ss * 1.5, sy + (by_l - sy) * rng.uniform(0.18, 0.30))
        min_ex = _x_at_y(w_pts, ey) + ss * 1.2
        span_x = max(0.0, sx - min_ex)
        ex = sx - span_x * rng.uniform(0.36, 0.68)
        if ex < sx - ss:
            d.line([(sx, sy), (ex, ey)], fill=ink_faint, width=max(1, int(0.85 * ss)))

    d.line(outline_pts, fill=ink_col, width=max(2, int(lw_outer * ss)), joint="curve")
    d.line(ridge, fill=ink_col, width=max(1, int(lw_ridge * ss)), joint="curve")


def _draw_radial_arm(
    d, ss, rng,
    spine, flank_lit, flank_shade,
    cols,
    lw_outer=1.22, lw_ridge=1.08,
    n_shade_hatch=5, n_lit_hatch=2,
    stroke_lit=True, stroke_shade=True,
    snow_poly=None,
    dark_frac=0.58,
):
    """Zeichnet einen radial abfallenden Berggrat (Arm/Rücken) im Tusche-/Schraffur-Stil."""
    light_col, shade_col, dark_col, ink_col, ink_soft, ink_faint = cols[:6]

    lit_poly = list(spine) + list(reversed(flank_lit))
    shade_poly = list(spine) + list(reversed(flank_shade))

    n_dark = max(2, int(round(len(spine) * dark_frac)))
    dark_mid = []
    for k in range(n_dark - 1, 0, -1):
        u = k / max(1, len(spine) - 1)
        sx, sy = spine[k]
        fx, fy = _polyline_at(flank_shade, u * 0.92)
        dark_mid.append((sx + (fx - sx) * 0.42, sy + (fy - sy) * 0.42))
    dark_poly = list(spine[:n_dark]) + dark_mid

    d.polygon(lit_poly, fill=light_col)
    d.polygon(shade_poly, fill=shade_col)
    if len(dark_poly) >= 3:
        d.polygon(dark_poly, fill=dark_col)

    if snow_poly is not None:
        sp_poly, sp_col = snow_poly
        d.polygon(sp_poly, fill=sp_col)

    # Feine Feder-Schraffur auf der Schattenseite (strikt zwischen spine und flank_shade)
    for k in range(n_shade_hatch):
        f = 0.12 + (k / max(1, n_shade_hatch)) * 0.76
        sx, sy = _polyline_at(spine, f)
        fx, fy = _polyline_at(flank_shade, min(0.96, f + rng.uniform(0.02, 0.10)))
        t_len = rng.uniform(0.42, 0.78)
        ex = sx + (fx - sx) * t_len
        ey = sy + (fy - sy) * t_len
        if math.hypot(ex - sx, ey - sy) > ss * 1.4:
            d.line([(sx, sy), (ex, ey)], fill=ink_soft, width=max(1, int(0.80 * ss)))

    # Zarte Gegenschraffur auf der Lichtseite
    for k in range(n_lit_hatch):
        f = 0.18 + (k / max(1, n_lit_hatch)) * 0.60
        sx, sy = _polyline_at(spine, f)
        fx, fy = _polyline_at(flank_lit, min(0.94, f + rng.uniform(0.0, 0.08)))
        t_len = rng.uniform(0.28, 0.50)
        ex = sx + (fx - sx) * t_len
        ey = sy + (fy - sy) * t_len
        if math.hypot(ex - sx, ey - sy) > ss * 1.3:
            d.line([(sx, sy), (ex, ey)], fill=ink_faint, width=max(1, int(0.74 * ss)))

    if stroke_lit and len(flank_lit) >= 2:
        d.line(flank_lit, fill=ink_col, width=max(1, int(lw_outer * ss)), joint="curve")
    if stroke_shade and len(flank_shade) >= 2:
        d.line(flank_shade, fill=ink_col, width=max(1, int(lw_outer * ss)), joint="curve")
    d.line(spine, fill=ink_col, width=max(1, int(lw_ridge * ss)), joint="curve")


def make_erebor_mountain(size=(188, 126), palette=None):
    """Erebor (Einsamer Berg) nach Tolkiens Illustration auf Thrórs Karte:
    hoch aufragender Zentralgipfel mit 6 radial abfallenden Graten (NW/NO-Rücken,
    langer West-Grat mit Rabenberg-Schulter, Ost-Grat sowie zwei markante
    Südwest-/Südost-Arme, die vorne das geschützte Südtal samt Haupttor einrahmen).
    """
    rng = random.Random(3107)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pal = palette or {}
    ink_col = pal.get("ink", INK)
    ink_soft = pal.get("ink_soft", INK_SOFT)
    ink_faint = pal.get("ink_faint", INK_FAINT)
    light_col = pal.get("light", (214, 200, 173, 255))
    shade_col = pal.get("shade", (108, 86, 64, 240))
    dark_col = pal.get("dark", (76, 58, 42, 248))
    snow_col = pal.get("snow", SNOW_CAP)
    cols = (light_col, shade_col, dark_col, ink_col, ink_soft, ink_faint)

    # 0. Durchgehender Gebirgsrumpf im Hintergrund, damit alle 6 Grate organisch verwachsen sind
    core_l = _build_craggy_slope((W * 0.050, H * 0.68), (W * 0.220, H * 0.30), 4, rng, W * 0.008, H * 0.012)
    core_ul = _build_craggy_slope((W * 0.220, H * 0.30), (W * 0.474, H * 0.13), 4, rng, W * 0.008, H * 0.012)
    core_ur = _build_craggy_slope((W * 0.526, H * 0.13), (W * 0.780, H * 0.29), 4, rng, W * 0.008, H * 0.012, 1.0, True)
    core_r = _build_craggy_slope((W * 0.780, H * 0.29), (W * 0.950, H * 0.67), 4, rng, W * 0.008, H * 0.012, 1.0, True)
    d.polygon(
        core_l + core_ul[1:] + [(W * 0.498, H * 0.08)] + core_ur + core_r[1:]
        + [(W * 0.840, H * 0.79), (W * 0.680, H * 0.86), (W * 0.500, H * 0.84), (W * 0.320, H * 0.86), (W * 0.160, H * 0.79)],
        fill=light_col,
    )
    d.polygon(
        [(W * 0.498, H * 0.08)] + core_ur + core_r[1:]
        + [(W * 0.840, H * 0.79), (W * 0.680, H * 0.86), (W * 0.500, H * 0.84)],
        fill=shade_col,
    )

    # 1. Perspektivische NW- & NO-Rücken nach hinten/oben (klar getrennt vom W- & O-Grat)
    nw_tip = (W * 0.215, H * 0.275)
    nw_spine = (
        [(W * 0.458, H * 0.195)]
        + _build_craggy_slope((W * 0.458, H * 0.195), (W * 0.335, H * 0.225), 3, rng, W * 0.006, H * 0.009)[1:]
        + _build_craggy_slope((W * 0.335, H * 0.225), nw_tip, 3, rng, W * 0.007, H * 0.010)[1:]
    )
    nw_lit = _build_craggy_slope((W * 0.455, H * 0.162), nw_tip, 5, rng, W * 0.007, H * 0.010, 1.05)
    nw_shade = _build_craggy_slope((W * 0.405, H * 0.325), nw_tip, 4, rng, W * 0.006, H * 0.010)
    nw_snow = (
        [nw_lit[1], nw_lit[2], (W * 0.335, H * 0.225), (W * 0.395, H * 0.222), (W * 0.448, H * 0.210), nw_spine[0]],
        snow_col,
    )
    _draw_radial_arm(
        d, ss, rng, nw_spine, nw_lit, nw_shade, cols,
        lw_outer=1.22, lw_ridge=1.08, n_shade_hatch=5, n_lit_hatch=2,
        stroke_lit=True, stroke_shade=False, snow_poly=nw_snow, dark_frac=0.45,
    )

    ne_tip = (W * 0.785, H * 0.268)
    ne_spine = (
        [(W * 0.542, H * 0.190)]
        + _build_craggy_slope((W * 0.542, H * 0.190), (W * 0.665, H * 0.218), 3, rng, W * 0.006, H * 0.009)[1:]
        + _build_craggy_slope((W * 0.665, H * 0.218), ne_tip, 3, rng, W * 0.007, H * 0.010)[1:]
    )
    ne_lit = _build_craggy_slope((W * 0.545, H * 0.158), ne_tip, 5, rng, W * 0.007, H * 0.010, 1.05)
    ne_shade = _build_craggy_slope((W * 0.595, H * 0.320), ne_tip, 4, rng, W * 0.006, H * 0.010)
    ne_snow = (
        [ne_spine[0], ne_lit[1], ne_lit[2], (W * 0.665, H * 0.218), (W * 0.605, H * 0.215), (W * 0.552, H * 0.205)],
        snow_col,
    )
    _draw_radial_arm(
        d, ss, rng, ne_spine, ne_lit, ne_shade, cols,
        lw_outer=1.22, lw_ridge=1.08, n_shade_hatch=6, n_lit_hatch=2,
        stroke_lit=True, stroke_shade=False, snow_poly=ne_snow, dark_frac=0.52,
    )

    # 2. Langer West-Grat (Rabenberg-Schulter / Geheimer Pfad) & Ost-Grat
    w_sh = (W * 0.220, H * 0.445)
    w_tip = (W * 0.032, H * 0.715)
    w_spine = (
        [(W * 0.422, H * 0.312)]
        + _build_craggy_slope((W * 0.422, H * 0.312), w_sh, 3, rng, W * 0.009, H * 0.012)[1:]
        + _build_craggy_slope(w_sh, w_tip, 5, rng, W * 0.009, H * 0.014, 1.08)[1:]
    )
    w_lit = (
        _build_craggy_slope((W * 0.415, H * 0.265), (W * 0.215, H * 0.405), 3, rng, W * 0.008, H * 0.011)
        + _build_craggy_slope((W * 0.215, H * 0.405), w_tip, 5, rng, W * 0.009, H * 0.013, 1.08)[1:]
    )
    w_shade = _build_craggy_slope((W * 0.315, H * 0.705), w_tip, 5, rng, W * 0.010, H * 0.012)
    w_snow = (
        [(W * 0.380, H * 0.292), (W * 0.415, H * 0.265), (W * 0.422, H * 0.312), (W * 0.360, H * 0.335), (W * 0.342, H * 0.315)],
        snow_col,
    )
    _draw_radial_arm(
        d, ss, rng, w_spine, w_lit, w_shade, cols,
        lw_outer=1.28, lw_ridge=1.14, n_shade_hatch=7, n_lit_hatch=3,
        stroke_lit=True, stroke_shade=False, snow_poly=w_snow, dark_frac=0.46,
    )
    # Feine Kerbe der Rabenberg-Schulter (Geheimer Pfad)
    d.line(
        [(w_sh[0] - W * 0.016, w_sh[1] + H * 0.018), (w_sh[0] + W * 0.012, w_sh[1] + H * 0.044)],
        fill=ink_soft, width=max(1, int(0.85 * ss)),
    )
    d.line(
        [(W * 0.055, H * 0.728), (W * 0.135, H * 0.758), (W * 0.215, H * 0.742)],
        fill=ink_faint, width=max(1, int(0.82 * ss)), joint="curve",
    )

    e_sh = (W * 0.780, H * 0.435)
    e_tip = (W * 0.968, H * 0.705)
    e_spine = (
        [(W * 0.578, H * 0.308)]
        + _build_craggy_slope((W * 0.578, H * 0.308), e_sh, 3, rng, W * 0.009, H * 0.012)[1:]
        + _build_craggy_slope(e_sh, e_tip, 5, rng, W * 0.009, H * 0.014, 1.08)[1:]
    )
    e_lit = (
        _build_craggy_slope((W * 0.585, H * 0.262), (W * 0.785, H * 0.395), 3, rng, W * 0.008, H * 0.011)
        + _build_craggy_slope((W * 0.785, H * 0.395), e_tip, 5, rng, W * 0.009, H * 0.013, 1.08)[1:]
    )
    e_shade = _build_craggy_slope((W * 0.685, H * 0.698), e_tip, 5, rng, W * 0.010, H * 0.012)
    e_snow = (
        [(W * 0.585, H * 0.262), (W * 0.620, H * 0.288), (W * 0.658, H * 0.312), (W * 0.640, H * 0.332), (W * 0.578, H * 0.308)],
        snow_col,
    )
    _draw_radial_arm(
        d, ss, rng, e_spine, e_lit, e_shade, cols,
        lw_outer=1.28, lw_ridge=1.14, n_shade_hatch=8, n_lit_hatch=3,
        stroke_lit=True, stroke_shade=False, snow_poly=e_snow, dark_frac=0.56,
    )
    d.line(
        [(W * 0.945, H * 0.718), (W * 0.865, H * 0.748), (W * 0.785, H * 0.732)],
        fill=ink_faint, width=max(1, int(0.82 * ss)), joint="curve",
    )

    # 3. Hoch aufragender, schneebedeckter Zentralgipfel + Rückwand des Südtals
    c_wl = (W * 0.474, H * 0.125)
    c_pk = (W * 0.498, H * 0.072)
    c_er = (W * 0.526, H * 0.130)
    main_w = _build_craggy_slope((W * 0.345, H * 0.560), c_wl, 6, rng, W * 0.011, H * 0.016, 1.15)
    main_e = _build_craggy_slope(c_er, (W * 0.655, H * 0.560), 6, rng, W * 0.011, H * 0.016, 1.15, True)
    main_ridge = [
        c_pk,
        (W * 0.488, H * 0.245),
        (W * 0.512, H * 0.405),
        (W * 0.496, H * 0.565),
        (W * 0.500, H * 0.700),
    ]
    xw_sn = _x_at_y(main_w, H * 0.245)
    xe_sn = _x_at_y(main_e, H * 0.240)
    main_snow = [
        ([(xw_sn, H * 0.245), c_wl, c_pk, (W * 0.492, H * 0.225), (W * 0.456, H * 0.258)], snow_col),
        ([c_pk, c_er, (xe_sn, H * 0.240), (W * 0.534, H * 0.252), (W * 0.496, H * 0.195)], snow_col),
    ]
    _draw_hero_peak(
        d, W, H, ss, rng,
        main_w, main_e, main_ridge,
        cols, lw_outer=1.58, lw_ridge=1.26, n_east_hatch=8, n_west_hatch=5,
        snow_polys=main_snow,
        crown_pts=[c_wl, c_pk, c_er],
    )

    # 4. Geschütztes Südtal (konkave Rückwand & Talgrund ohne spitzen Mini-Berg)
    d.polygon(
        [(W * 0.415, H * 0.565), (W * 0.500, H * 0.640), (W * 0.500, H * 0.855), (W * 0.410, H * 0.855)],
        fill=shade_col,
    )
    d.polygon(
        [(W * 0.500, H * 0.640), (W * 0.585, H * 0.565), (W * 0.590, H * 0.855), (W * 0.500, H * 0.855)],
        fill=light_col,
    )
    # Eingetiefte Felsnische direkt über dem Haupttor
    d.polygon(
        [(W * 0.445, H * 0.650), (W * 0.500, H * 0.670), (W * 0.500, H * 0.805), (W * 0.435, H * 0.835)],
        fill=dark_col,
    )
    for k in range(6):
        hx = W * (0.448 + k * 0.020)
        hy0 = H * (0.645 + (k % 2) * 0.012)
        d.line([(hx, hy0), (hx + W * 0.004, hy0 + H * 0.085)], fill=ink_soft, width=max(1, int(0.78 * ss)))

    # 5. Zwei markante Südwest-/Südost-Arme mit organischer Krümmung, die das Südtal einrahmen
    sw_tip = (W * 0.285, H * 0.895)
    sw_spine = (
        [(W * 0.442, H * 0.390)]
        + _build_craggy_slope((W * 0.442, H * 0.390), (W * 0.320, H * 0.680), 4, rng, W * 0.010, H * 0.014)[1:]
        + _build_craggy_slope((W * 0.320, H * 0.680), sw_tip, 3, rng, W * 0.008, H * 0.012)[1:]
    )
    sw_lit = _build_craggy_slope((W * 0.370, H * 0.450), (W * 0.160, H * 0.820), 5, rng, W * 0.011, H * 0.015, 1.12)
    sw_lit.extend([(W * 0.215, H * 0.865), sw_tip])
    sw_shade = _build_craggy_slope((W * 0.448, H * 0.460), (W * 0.435, H * 0.840), 5, rng, W * 0.008, H * 0.012)
    sw_shade.extend([(W * 0.365, H * 0.882), sw_tip])
    _draw_radial_arm(
        d, ss, rng, sw_spine, sw_lit, sw_shade, cols,
        lw_outer=1.32, lw_ridge=1.18, n_shade_hatch=7, n_lit_hatch=5,
        stroke_lit=True, stroke_shade=True, dark_frac=0.62,
    )
    # Feine Feder-Schraffur am Südwesthang des SW-Arms
    for k in range(5):
        f = 0.22 + k * 0.14
        sx, sy = _polyline_at(sw_spine, f)
        fx, fy = _polyline_at(sw_lit, min(0.82, f + 0.05))
        d.line(
            [(sx, sy), (sx + (fx - sx) * 0.50, sy + (fy - sy) * 0.50)],
            fill=ink_soft, width=max(1, int(0.78 * ss)),
        )

    se_tip = (W * 0.715, H * 0.895)
    se_spine = (
        [(W * 0.558, H * 0.385)]
        + _build_craggy_slope((W * 0.558, H * 0.385), (W * 0.680, H * 0.675), 4, rng, W * 0.010, H * 0.014)[1:]
        + _build_craggy_slope((W * 0.680, H * 0.675), se_tip, 3, rng, W * 0.008, H * 0.012)[1:]
    )
    se_lit = _build_craggy_slope((W * 0.552, H * 0.460), (W * 0.565, H * 0.840), 5, rng, W * 0.008, H * 0.012)
    se_lit.extend([(W * 0.635, H * 0.882), se_tip])
    se_shade = _build_craggy_slope((W * 0.630, H * 0.445), (W * 0.840, H * 0.820), 5, rng, W * 0.011, H * 0.015, 1.12)
    se_shade.extend([(W * 0.785, H * 0.865), se_tip])
    _draw_radial_arm(
        d, ss, rng, se_spine, se_lit, se_shade, cols,
        lw_outer=1.32, lw_ridge=1.18, n_shade_hatch=8, n_lit_hatch=3,
        stroke_lit=True, stroke_shade=True, dark_frac=0.65,
    )

    # 6. Fein in die Felswand des Südtals graviertes Haupttor des Erebor (klein & architektonisch)
    gx = W * 0.500
    gy1 = H * 0.805
    gw, gh = W * 0.026, H * 0.048
    gate_fill = (max(12, dark_col[0] - 30), max(10, dark_col[1] - 24), max(8, dark_col[2] - 20), 240)
    frame_box = [gx - gw * 0.68, gy1 - gh * 1.15, gx + gw * 0.68, gy1 + gh * 0.18]
    d.pieslice(frame_box, 180, 360, fill=light_col, outline=ink_soft, width=max(1, int(0.82 * ss)))
    d.rectangle(
        [gx - gw * 0.68, gy1 - gh * 0.52, gx + gw * 0.68, gy1],
        fill=light_col, outline=ink_soft, width=max(1, int(0.82 * ss)),
    )
    d.pieslice([gx - gw * 0.44, gy1 - gh * 0.96, gx + gw * 0.44, gy1 - gh * 0.08], 180, 360, fill=gate_fill)
    d.rectangle([gx - gw * 0.44, gy1 - gh * 0.52, gx + gw * 0.44, gy1], fill=gate_fill)
    d.arc([gx - gw * 0.44, gy1 - gh * 0.96, gx + gw * 0.44, gy1 - gh * 0.08], 180, 360, fill=ink_col, width=max(1, int(0.92 * ss)))
    d.line([(gx - gw * 0.44, gy1), (gx - gw * 0.44, gy1 - gh * 0.52)], fill=ink_col, width=max(1, int(0.92 * ss)))
    d.line([(gx + gw * 0.44, gy1), (gx + gw * 0.44, gy1 - gh * 0.52)], fill=ink_col, width=max(1, int(0.92 * ss)))
    d.line([(gx - gw * 0.85, gy1), (gx + gw * 0.85, gy1)], fill=ink_soft, width=max(1, int(0.82 * ss)))
    d.line(
        [(gx, gy1 + H * 0.008), (gx + W * 0.006, H * 0.850), (gx - W * 0.004, H * 0.892)],
        fill=ink_faint, width=max(1, int(0.78 * ss)), joint="curve",
    )

    return _downscale(img, w, h)


def make_caradhras_mountain(size=(144, 98), palette=None):
    """Caradhras (Rothorn): schroffer, hoch aufragender Schneeberg im Nebelgebirge
    mit feinen Felskanten, Feder-Schraffur und organischen Schneegraten.
    """
    rng = random.Random(3311)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pal = palette or {}
    ink_col = pal.get("ink", INK)
    ink_soft = pal.get("ink_soft", INK_SOFT)
    ink_faint = pal.get("ink_faint", INK_FAINT)
    light_col = pal.get("light", LIGHT_MTN)
    shade_col = pal.get("shade", SHADE_MTN)
    dark_col = pal.get("dark", SHADE_MTN_DARK)
    snow_col = pal.get("snow", SNOW_CAP)
    cols = (light_col, shade_col, dark_col, ink_col, ink_soft, ink_faint)

    by = H * 0.88

    # Vorgelagerte Felsausläufer
    ls_top = (W * 0.12, H * 0.63)
    _draw_hero_peak(
        d, W, H, ss, rng,
        _build_craggy_slope((W * 0.03, H * 0.89), ls_top, 3, rng, W * 0.011, H * 0.018, 1.12),
        _build_craggy_slope(ls_top, (W * 0.25, H * 0.88), 3, rng, W * 0.010, H * 0.018, 1.12, True),
        [ls_top, (W * 0.13, H * 0.74), (W * 0.12, H * 0.88)],
        cols, lw_outer=1.18, lw_ridge=1.02, n_east_hatch=2, n_west_hatch=1,
    )
    rs_top = (W * 0.88, H * 0.60)
    _draw_hero_peak(
        d, W, H, ss, rng,
        _build_craggy_slope((W * 0.74, H * 0.88), rs_top, 3, rng, W * 0.010, H * 0.018, 1.12),
        _build_craggy_slope(rs_top, (W * 0.97, H * 0.89), 3, rng, W * 0.011, H * 0.018, 1.12, True),
        [rs_top, (W * 0.87, H * 0.73), (W * 0.89, H * 0.885)],
        cols, lw_outer=1.18, lw_ridge=1.02, n_east_hatch=2, n_west_hatch=1,
    )

    # Schroffe Nebenzacken links & rechts mit organischen Schneegraten
    wc_top = (W * 0.26, H * 0.35)
    wc_w = _build_craggy_slope((W * 0.11, by), wc_top, 4, rng, W * 0.014, H * 0.022, 1.15)
    wc_e = _build_craggy_slope(wc_top, (W * 0.43, by), 4, rng, W * 0.012, H * 0.020, 1.14, True)
    wc_ridge = [wc_top, (W * 0.275, H * 0.52), (W * 0.255, H * 0.70), (W * 0.28, by * 0.99)]
    _draw_hero_peak(
        d, W, H, ss, rng,
        wc_w, wc_e, wc_ridge,
        cols, lw_outer=1.35, lw_ridge=1.15, n_east_hatch=4, n_west_hatch=2,
        snow_polys=[(_slope_snow_poly(wc_w, wc_e, wc_ridge, wc_top, H * 0.46, H * 0.45, 0.42, 0.35), snow_col)],
    )

    ec_top = (W * 0.73, H * 0.30)
    ec_w = _build_craggy_slope((W * 0.56, by), ec_top, 4, rng, W * 0.012, H * 0.020, 1.15)
    ec_e = _build_craggy_slope(ec_top, (W * 0.89, by), 4, rng, W * 0.014, H * 0.024, 1.15, True)
    ec_ridge = [ec_top, (W * 0.745, H * 0.48), (W * 0.72, H * 0.69), (W * 0.745, by * 0.99)]
    _draw_hero_peak(
        d, W, H, ss, rng,
        ec_w, ec_e, ec_ridge,
        cols, lw_outer=1.35, lw_ridge=1.15, n_east_hatch=4, n_west_hatch=2,
        snow_polys=[(_slope_snow_poly(ec_w, ec_e, ec_ridge, ec_top, H * 0.41, H * 0.42, 0.40, 0.30), snow_col)],
    )

    # Hoch aufragendes Rothorn (Hauptgipfel) mit feinen Felskanten & Schneegraten
    pk = (W * 0.48, H * 0.075)
    mw = _build_craggy_slope((W * 0.23, by), pk, 6, rng, W * 0.015, H * 0.025, 1.18)
    me = _build_craggy_slope(pk, (W * 0.75, by), 6, rng, W * 0.015, H * 0.025, 1.18, True)
    m_ridge = [pk, (W * 0.502, H * 0.29), (W * 0.480, H * 0.52), (W * 0.508, H * 0.72), (W * 0.495, by * 0.99)]
    m_snow = [(_slope_snow_poly(mw, me, m_ridge, pk, H * 0.29, H * 0.27, 0.36, 0.32), snow_col)]
    _draw_hero_peak(
        d, W, H, ss, rng,
        mw, me, m_ridge,
        cols, lw_outer=1.65, lw_ridge=1.28, n_east_hatch=6, n_west_hatch=4,
        snow_polys=m_snow,
    )

    return _downscale(img, w, h)


def make_gundabad_mountain(size=(170, 116), mode="papier"):
    """Berg Gundabad: düstere Basalt-Orkfeste im Norden mit zerklüfteter Drei-Zacken-Krone
    ('Cloven Peak': Great, Cloven & Twisted Spire), tiefen Scharten, reicher Schraffur,
    schmalen Froststreifen und tief eingeschnittenem, eisenbewehrtem Tor.
    """
    rng = random.Random(3209)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "nacht":
        light_col = (128, 134, 142, 255)
        shade_col = (54, 58, 66, 252)
        dark_col = (26, 28, 34, 255)
        ink_col = (218, 214, 196, 245)
        ink_soft = (176, 174, 160, 205)
        ink_faint = (132, 134, 128, 150)
        snow_col = (224, 230, 236, 220)
    elif mode == "farbe":
        light_col = (112, 114, 120, 255)
        shade_col = (66, 70, 78, 250)
        dark_col = (38, 42, 48, 255)
        ink_col = (24, 26, 30, 255)
        ink_soft = (42, 46, 52, 228)
        ink_faint = (62, 66, 74, 170)
        snow_col = (214, 222, 232, 225)
    else:
        light_col = (136, 130, 124, 255)
        shade_col = (82, 76, 72, 248)
        dark_col = (48, 44, 42, 255)
        ink_col = (32, 26, 22, 255)
        ink_soft = (52, 46, 42, 220)
        ink_faint = (72, 64, 58, 165)
        snow_col = (224, 220, 212, 220)

    cols = (light_col, shade_col, dark_col, ink_col, ink_soft, ink_faint)
    by = H * 0.885

    # 1. Vorgelagerte niedrige Basalt-Felsausläufer links & rechts
    ls_top = (W * 0.095, H * 0.65)
    _draw_hero_peak(
        d, W, H, ss, rng,
        _build_craggy_slope((W * 0.025, H * 0.86), ls_top, 3, rng, W * 0.010, H * 0.015, 1.12),
        _build_craggy_slope(ls_top, (W * 0.225, H * 0.875), 3, rng, W * 0.009, H * 0.014, 1.12, True),
        [ls_top, (W * 0.105, H * 0.76), (W * 0.095, H * 0.87)],
        cols, lw_outer=1.18, lw_ridge=1.02, n_east_hatch=3, n_west_hatch=2,
    )
    rs_top = (W * 0.905, H * 0.64)
    _draw_hero_peak(
        d, W, H, ss, rng,
        _build_craggy_slope((W * 0.775, H * 0.875), rs_top, 3, rng, W * 0.009, H * 0.014, 1.12),
        _build_craggy_slope(rs_top, (W * 0.975, H * 0.86), 3, rng, W * 0.010, H * 0.015, 1.12, True),
        [rs_top, (W * 0.895, H * 0.75), (W * 0.905, H * 0.87)],
        cols, lw_outer=1.18, lw_ridge=1.02, n_east_hatch=3, n_west_hatch=2,
    )

    # 2. Geduckte, schroffe Basalt-Flankenschultern (unterhalb der Drei-Zacken-Krone)
    lw_pk = (W * 0.185, H * 0.49)
    lw_w = _build_craggy_slope((W * 0.075, H * 0.875), lw_pk, 5, rng, W * 0.012, H * 0.016, 1.15)
    lw_e = _build_craggy_slope(lw_pk, (W * 0.340, H * 0.880), 4, rng, W * 0.010, H * 0.015, 1.14, True)
    lw_ridge = [lw_pk, (W * 0.198, H * 0.62), (W * 0.182, H * 0.76), (W * 0.200, H * 0.88)]
    _draw_hero_peak(
        d, W, H, ss, rng,
        lw_w, lw_e, lw_ridge,
        cols, lw_outer=1.30, lw_ridge=1.14, n_east_hatch=5, n_west_hatch=4,
        snow_polys=[(_slope_snow_poly(lw_w, lw_e, lw_ridge, lw_pk, H * 0.545, H * 0.540, 0.20, 0.12), snow_col)],
    )

    rw_pk = (W * 0.815, H * 0.47)
    rw_w = _build_craggy_slope((W * 0.660, H * 0.880), rw_pk, 4, rng, W * 0.010, H * 0.015, 1.15)
    rw_e = _build_craggy_slope(rw_pk, (W * 0.925, H * 0.875), 5, rng, W * 0.012, H * 0.016, 1.15, True)
    rw_ridge = [rw_pk, (W * 0.802, H * 0.60), (W * 0.822, H * 0.75), (W * 0.802, H * 0.88)]
    _draw_hero_peak(
        d, W, H, ss, rng,
        rw_w, rw_e, rw_ridge,
        cols, lw_outer=1.30, lw_ridge=1.14, n_east_hatch=5, n_west_hatch=4,
        snow_polys=[(_slope_snow_poly(rw_w, rw_e, rw_ridge, rw_pk, H * 0.525, H * 0.520, 0.20, 0.12), snow_col)],
    )

    # 3. Hoch aufragende Drei-Zacken-Krone ("Cloven Peak": Twisted, Great & Cloven Spire)
    sp_twist = (W * 0.342, H * 0.185)
    cleft_l = (W * 0.415, H * 0.335)
    sp_great = (W * 0.502, H * 0.068)
    cleft_r = (W * 0.588, H * 0.305)
    sp_cloven = (W * 0.658, H * 0.155)

    cw_slope = _build_craggy_slope((W * 0.195, H * 0.895), sp_twist, 6, rng, W * 0.014, H * 0.020, 1.18)
    ce_slope = _build_craggy_slope(sp_cloven, (W * 0.805, H * 0.895), 6, rng, W * 0.014, H * 0.020, 1.18, True)
    great_ridge = [
        sp_great,
        (W * 0.492, H * 0.27),
        (W * 0.512, H * 0.46),
        (W * 0.492, H * 0.67),
        (W * 0.506, H * 0.905),
    ]
    x_tw = _x_at_y(cw_slope, H * 0.300)
    x_cl = _x_at_y(ce_slope, H * 0.270)
    gundabad_snow = [
        ([(x_tw, H * 0.300), sp_twist, (W * 0.362, H * 0.275), (W * 0.332, H * 0.310)], snow_col),
        ([(W * 0.476, H * 0.205), sp_great, (W * 0.520, H * 0.195), (W * 0.504, H * 0.230), (W * 0.484, H * 0.245)], snow_col),
        ([(W * 0.636, H * 0.240), sp_cloven, (x_cl, H * 0.270), (W * 0.664, H * 0.275), (W * 0.644, H * 0.270)], snow_col),
    ]
    # Für tiefe Basalt-Kontraste über dark_col nutzen wir ink_col als Tuscheschraffur
    hatch_cols = (light_col, shade_col, dark_col, ink_col, ink_col, ink_soft)
    _draw_hero_peak(
        d, W, H, ss, rng,
        cw_slope, ce_slope, great_ridge,
        hatch_cols, lw_outer=1.62, lw_ridge=1.26, n_east_hatch=8, n_west_hatch=6,
        snow_polys=gundabad_snow,
        crown_pts=[sp_twist, cleft_l, sp_great, cleft_r, sp_cloven],
    )

    # Steile Basalt-Grate & feine Schraffur unter Twisted Spire und Cloven Spire
    tw_rib = _build_craggy_slope(sp_twist, (W * 0.398, H * 0.72), 5, rng, W * 0.008, H * 0.012)
    d.polygon(tw_rib + [cleft_l], fill=shade_col)
    d.polygon([sp_twist, tw_rib[1], tw_rib[2], cleft_l], fill=dark_col)
    for k in range(6):
        p0 = _polyline_at(tw_rib, 0.12 + k * 0.14)
        d.line([p0, (p0[0] + W * 0.024, p0[1] + H * 0.052)], fill=ink_col, width=max(1, int(0.80 * ss)))
    d.line(tw_rib, fill=ink_col, width=max(1, int(1.16 * ss)), joint="curve")

    cl_rib = _build_craggy_slope(sp_cloven, (W * 0.618, H * 0.71), 5, rng, W * 0.008, H * 0.012)
    d.polygon([cleft_r] + cl_rib, fill=light_col)
    d.polygon(cl_rib + [(W * 0.695, H * 0.67), sp_cloven], fill=dark_col)
    for k in range(6):
        p0 = _polyline_at(cl_rib, 0.12 + k * 0.14)
        d.line([p0, (p0[0] + W * 0.030, p0[1] + H * 0.058)], fill=ink_col, width=max(1, int(0.80 * ss)))
    d.line(cl_rib, fill=ink_col, width=max(1, int(1.16 * ss)), joint="curve")

    # Dichte Kerben-Schraffur in beiden tiefen Scharten
    for cleft_pt in (cleft_l, cleft_r):
        cx_c, cy_c = cleft_pt
        for k in range(-2, 3):
            d.line(
                [(cx_c + k * W * 0.008, cy_c + abs(k) * H * 0.008),
                 (cx_c + k * W * 0.010 + W * 0.005, cy_c + H * 0.072)],
                fill=ink_col, width=max(1, int(0.78 * ss)),
            )

    # Feine Fuß-Konturstriche für weichen Übergang ins Gebirgsvorland
    for bx0, by0, bx1, by1 in (
        (0.05, 0.875, 0.16, 0.895), (0.24, 0.898, 0.41, 0.912),
        (0.59, 0.912, 0.76, 0.898), (0.84, 0.895, 0.95, 0.875),
    ):
        d.line([(W * bx0, H * by0), (W * bx1, H * by1)], fill=ink_faint, width=max(1, int(0.80 * ss)), joint="curve")

    # 4. Tief in den Fuß geschnittenes, eisenbewehrtes Ork-Tor mit seitlichen Fels-Pfeilern
    gx = great_ridge[-1][0] - W * 0.004
    gy1 = H * 0.895
    gw, gh = W * 0.036, H * 0.068
    gate_fill = (max(10, dark_col[0] - 26), max(10, dark_col[1] - 24), max(12, dark_col[2] - 24), 245)

    d.polygon([
        (gx - gw * 0.92, gy1), (gx - gw * 0.70, gy1 - gh * 1.18),
        (gx, gy1 - gh * 1.38), (gx + gw * 0.70, gy1 - gh * 1.18),
        (gx + gw * 0.92, gy1),
    ], fill=dark_col, outline=ink_col)
    gate_poly = [
        (gx - gw * 0.48, gy1),
        (gx - gw * 0.44, gy1 - gh * 0.66),
        (gx, gy1 - gh * 1.04),
        (gx + gw * 0.44, gy1 - gh * 0.66),
        (gx + gw * 0.48, gy1),
    ]
    d.polygon(gate_poly, fill=gate_fill)
    for x_bar in (-0.18, 0.18):
        d.line([(gx + gw * x_bar, gy1), (gx + gw * x_bar, gy1 - gh * 0.74)], fill=ink_soft, width=max(1, int(0.80 * ss)))
    d.line([(gx - gw * 0.42, gy1 - gh * 0.44), (gx + gw * 0.42, gy1 - gh * 0.44)], fill=ink_soft, width=max(1, int(0.85 * ss)))
    d.line(gate_poly, fill=ink_col, width=max(1, int(1.05 * ss)), joint="curve")
    d.line([(gx - gw * 1.05, gy1), (gx + gw * 1.05, gy1)], fill=ink_soft, width=max(1, int(0.85 * ss)))

    return _downscale(img, w, h)


def make_mount_doom(size=(164, 114), mode="papier", palette=None):
    """Schicksalsberg (Orodruin): organischer, zerklüfteter Schichtvulkan mit leicht konkaven,
    steil zur abgesprengten Kaldera (Mitte bei 0.50*W, 0.17*H) aufsteigenden Flanken,
    strahlenförmigen Basalt-Ausläufern (West-Grat, Südwest-Ausläufer, Ost-Schulter/Sammath Naur),
    erkalteten Lavarinnen und kräftiger Feder-Schraffur (keine fest eingebrannte rote Lava).
    """
    rng = random.Random(3319)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pal = palette or {}
    if mode == "nacht":
        light_col = pal.get("light", (96, 82, 80, 255))
        shade_col = pal.get("shade", (46, 38, 42, 252))
        dark_col = pal.get("dark", (24, 18, 22, 255))
        ink_col = pal.get("ink", (214, 206, 190, 245))
        ink_soft = pal.get("ink_soft", (168, 160, 148, 205))
        ink_faint = pal.get("ink_faint", (128, 122, 116, 150))
    elif mode == "farbe":
        light_col = pal.get("light", (92, 80, 78, 255))
        shade_col = pal.get("shade", (50, 42, 44, 252))
        dark_col = pal.get("dark", (28, 22, 24, 255))
        ink_col = pal.get("ink", (20, 16, 18, 255))
        ink_soft = pal.get("ink_soft", (36, 28, 30, 232))
        ink_faint = pal.get("ink_faint", (62, 50, 50, 175))
    else:
        light_col = pal.get("light", (142, 128, 118, 255))
        shade_col = pal.get("shade", (82, 68, 60, 250))
        dark_col = pal.get("dark", (52, 42, 38, 255))
        ink_col = pal.get("ink", (34, 26, 20, 255))
        ink_soft = pal.get("ink_soft", (58, 46, 38, 220))
        ink_faint = pal.get("ink_faint", (84, 68, 56, 165))

    cols = (light_col, shade_col, dark_col, ink_col, ink_soft, ink_faint)
    cx = W * 0.50
    cy = H * 0.17
    cw = W * 0.082

    # 1. Weit auslaufende vorgelagerte Basalt-Schulter (West- & Ost-Grat am Fuß des Massivs)
    arm_w_spine = [(W * 0.34, H * 0.52), (W * 0.25, H * 0.65), (W * 0.14, H * 0.78), (W * 0.04, H * 0.87)]
    arm_w_n = [(W * 0.36, H * 0.48), (W * 0.24, H * 0.61), (W * 0.11, H * 0.75), (W * 0.04, H * 0.87)]
    arm_w_s = [(W * 0.37, H * 0.59), (W * 0.27, H * 0.72), (W * 0.17, H * 0.84), (W * 0.04, H * 0.87)]
    _draw_radial_arm(d, ss, rng, arm_w_spine, arm_w_n, arm_w_s, cols, lw_outer=1.22, lw_ridge=1.05, n_shade_hatch=4, n_lit_hatch=2)

    arm_e_spine = [(W * 0.64, H * 0.49), (W * 0.76, H * 0.61), (W * 0.87, H * 0.74), (W * 0.96, H * 0.86)]
    arm_e_n = [(W * 0.62, H * 0.45), (W * 0.77, H * 0.57), (W * 0.89, H * 0.70), (W * 0.96, H * 0.86)]
    arm_e_s = [(W * 0.63, H * 0.58), (W * 0.74, H * 0.70), (W * 0.85, H * 0.82), (W * 0.96, H * 0.86)]
    _draw_radial_arm(d, ss, rng, arm_e_spine, arm_e_n, arm_e_s, cols, lw_outer=1.22, lw_ridge=1.05, n_shade_hatch=5, n_lit_hatch=2)

    # 2. Hauptkegel des Orodruin mit konkav geschwungenen, zerklüfteten Vulkanflanken bis zur Kaldera
    rim_l = (cx - cw * 1.02, cy + H * 0.008)
    rim_m = (cx - cw * 0.18, cy - H * 0.012)
    rim_r = (cx + cw * 1.02, cy + H * 0.005)
    rim_dip = (cx + cw * 0.40, cy + H * 0.014)

    w_slope = _build_craggy_slope((W * 0.11, H * 0.885), rim_l, 8, rng, W * 0.009, H * 0.014, curve_pow=1.55, flip_curve=False)
    e_slope = _build_craggy_slope(rim_r, (W * 0.89, H * 0.885), 8, rng, W * 0.009, H * 0.014, curve_pow=1.55, flip_curve=True)
    main_ridge = [
        rim_dip,
        (cx + W * 0.018, H * 0.34),
        (cx - W * 0.008, H * 0.54),
        (cx + W * 0.012, H * 0.73),
        (cx - W * 0.004, H * 0.905),
    ]
    crown = [rim_l, rim_m, rim_dip, rim_r]
    _draw_hero_peak(
        d, W, H, ss, rng,
        w_slope, e_slope, main_ridge,
        cols, lw_outer=1.55, lw_ridge=1.18, n_east_hatch=8, n_west_hatch=4,
        crown_pts=crown,
    )

    # 3. Vorgewölbte Felsrippen & Sammath-Naur-Schulter am unteren Hang
    sw_rib_sp = [(W * 0.41, H * 0.42), (W * 0.34, H * 0.62), (W * 0.25, H * 0.79), (W * 0.19, H * 0.90)]
    sw_rib_l = [(W * 0.39, H * 0.43), (W * 0.30, H * 0.62), (W * 0.20, H * 0.79), (W * 0.19, H * 0.90)]
    sw_rib_r = [(W * 0.44, H * 0.45), (W * 0.38, H * 0.66), (W * 0.31, H * 0.83), (W * 0.19, H * 0.90)]
    _draw_radial_arm(d, ss, rng, sw_rib_sp, sw_rib_l, sw_rib_r, cols, lw_outer=1.08, lw_ridge=1.02, n_shade_hatch=4, n_lit_hatch=2, stroke_lit=False)

    se_rib_sp = [(W * 0.59, H * 0.40), (W * 0.67, H * 0.59), (W * 0.75, H * 0.77), (W * 0.81, H * 0.89)]
    se_rib_l = [(W * 0.56, H * 0.43), (W * 0.62, H * 0.63), (W * 0.69, H * 0.82), (W * 0.81, H * 0.89)]
    se_rib_r = [(W * 0.62, H * 0.40), (W * 0.71, H * 0.59), (W * 0.79, H * 0.77), (W * 0.81, H * 0.89)]
    _draw_radial_arm(d, ss, rng, se_rib_sp, se_rib_l, se_rib_r, cols, lw_outer=1.08, lw_ridge=1.02, n_shade_hatch=5, n_lit_hatch=1, stroke_shade=False)

    # Erkaltete erstarrte Lavarinne / Basalt-Kluft entlang der Hänge
    gully_col = (
        max(8, dark_col[0] - 12),
        max(8, dark_col[1] - 12),
        max(8, dark_col[2] - 12),
        215,
    )
    for pts_g in (
        [(cx - cw * 0.35, cy + H * 0.04), (cx - W * 0.045, H * 0.35), (cx - W * 0.075, H * 0.57)],
        [(cx + cw * 0.15, cy + H * 0.045), (cx + W * 0.032, H * 0.38), (cx + W * 0.068, H * 0.64)],
    ):
        d.line(pts_g, fill=gully_col, width=max(1, int(1.05 * ss)), joint="curve")

    # 4. Zerklüftete, abgesprengte Kaldera exakt zentriert bei (W * 0.50, H * 0.17)
    # Hellerer, natürlich modellierter Basalt-Kraterrand ohne dunkle Kappe am Gipfel
    crater_box = [cx - cw, cy - cw * 0.25, cx + cw, cy + cw * 0.35]
    crater_inner = [cx - cw * 0.64, cy - cw * 0.12, cx + cw * 0.64, cy + cw * 0.22]
    rim_col = (
        min(255, int(light_col[0])),
        min(255, int(light_col[1])),
        min(255, int(light_col[2])),
        252,
    )
    bowl_col = (
        min(255, int(shade_col[0])),
        min(255, int(shade_col[1])),
        min(255, int(shade_col[2])),
        248,
    )
    d.ellipse(crater_box, fill=rim_col, outline=ink_soft, width=max(1, int(1.05 * ss)))
    d.ellipse(crater_inner, fill=bowl_col)
    # Zarte vordere Kraterlippe (Westseite heller, Ostschatten dezent)
    front_lip = [
        (cx - cw * 0.92, cy + cw * 0.08),
        (cx - cw * 0.52, cy + cw * 0.26),
        (cx - cw * 0.10, cy + cw * 0.22),
        (cx + cw * 0.32, cy + cw * 0.30),
        (cx + cw * 0.72, cy + cw * 0.22),
        (cx + cw * 0.93, cy + cw * 0.08),
    ]
    d.line(front_lip, fill=ink_col, width=max(1, int(0.95 * ss)), joint="curve")

    # Feine Fuß-Konturstriche für weichen Übergang ins Gorgoroth-Aschefeld
    for bx0, by0, bx1, by1 in (
        (0.08, 0.885, 0.22, 0.902),
        (0.32, 0.905, 0.48, 0.914),
        (0.54, 0.914, 0.72, 0.902),
        (0.79, 0.898, 0.92, 0.882),
    ):
        d.line([(W * bx0, H * by0), (W * bx1, H * by1)], fill=ink_faint, width=max(1, int(0.85 * ss)), joint="curve")

    return _downscale(img, w, h)


def make_hill(variant=0, size=(72, 28), mode="papier"):
    """Sehr dezente, flache Hügel-Bögen im Stil von flatmap.dds."""
    rng = random.Random(2100 + variant * 41)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "nacht":
        main_col = (196, 186, 162, 195)
        shade_col = (138, 128, 110, 128)
    else:
        main_col = (76, 58, 42, 192)
        shade_col = (102, 82, 60, 120)

    curves = [(0.08, 0.88, 0.80, 0.28 + rng.uniform(-0.06, 0.10))]
    if variant % 2 == 0:
        curves.append((0.34, 0.95, 0.88, 0.52 + rng.uniform(-0.04, 0.06)))

    for x0f, x1f, ybf, ytf in curves:
        pts = []
        n = 18
        for i in range(n + 1):
            t = i / n
            x = W * (x0f + (x1f - x0f) * t)
            arch = math.sin(math.pi * (t ** rng.uniform(0.88, 0.98))) ** 1.15
            y = H * (ybf - (ybf - ytf) * arch)
            pts.append((x, y))
        mid = int(n * 0.52)
        for k in range(4):
            idx = mid + k * 2
            if idx < len(pts) - 1:
                ax, ay = pts[idx]
                d.line(
                    [(ax, ay + ss * 1.5), (ax + ss * 3.5, min(H * ybf, ay + ss * 6.5))],
                    fill=shade_col,
                    width=max(1, int(0.95 * ss)),
                )
        d.line(pts, fill=main_col, width=max(1, int(1.35 * ss)), joint="curve")

    return _downscale(img, w, h)


def make_tree_leaf(variant=0, size=(30, 34), light_col=TREE_LEAF_LIGHT, dark_col=TREE_LEAF_DARK, ink_col=INK, ancient=False):
    """Abwechslungsreicher Laubbaum / lockere Baumgruppe (10+ distinkte Varianten)."""
    rng = random.Random(3100 + variant * 79 + (900 if ancient else 0))
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    lc = _jitter_col(light_col, rng, 11)
    dc = _jitter_col(dark_col, rng, 9)

    # 4 verschiedene Kompositionen: Einzelbaum, breite Krone, 2er-Paar, 3er-Gruppe
    comp = variant % 4
    if comp == 0:
        trees = [(W * (0.50 + rng.uniform(-0.05, 0.05)), H * 0.42, W * rng.uniform(0.24, 0.30))]
    elif comp == 1:
        trees = [
            (W * 0.36, H * 0.48, W * rng.uniform(0.18, 0.22)),
            (W * 0.64, H * 0.43, W * rng.uniform(0.21, 0.25)),
        ]
    elif comp == 2:
        trees = [
            (W * 0.28, H * 0.52, W * rng.uniform(0.16, 0.20)),
            (W * 0.72, H * 0.50, W * rng.uniform(0.16, 0.20)),
            (W * 0.50, H * 0.40, W * rng.uniform(0.20, 0.25)),
        ]
    else:
        trees = [(W * 0.50, H * 0.46, W * rng.uniform(0.27, 0.32))]

    for cx, cy, r in trees:
        trunk_w = max(2, int(r * (0.24 if ancient else 0.17)))
        lean_x = rng.uniform(-r * 0.14, r * 0.14)
        d.line([(cx, cy + r * 0.48), (cx + lean_x, cy + r * 1.38)], fill=ink_col, width=trunk_w)
        if ancient:
            d.line([(cx + lean_x, cy + r * 1.30), (cx + lean_x - r * 0.28, cy + r * 1.44)], fill=ink_col, width=max(2, trunk_w // 2))
            d.line([(cx + lean_x, cy + r * 1.30), (cx + lean_x + r * 0.26, cy + r * 1.42)], fill=ink_col, width=max(2, trunk_w // 2))
        lobes = []
        n = 16
        k_freq = 3 + (variant % 3)
        aspect = rng.uniform(0.78, 1.02)
        for i in range(n):
            a = 2 * math.pi * i / n
            rr = r * (0.84 + 0.18 * math.sin(a * k_freq + variant * 1.3) + rng.uniform(-0.07, 0.07))
            lobes.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr * aspect))
        d.polygon(lobes, fill=lc)
        sh = [(cx + r * 0.04, cy - r * 0.58 * aspect)]
        for i in range(n):
            a = -math.pi * 0.32 + math.pi * 0.94 * i / (n - 1)
            rr = r * (0.84 + 0.15 * math.sin(a * k_freq + variant * 1.3))
            sh.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr * aspect))
        d.polygon(sh, fill=dc)
        d.polygon(lobes, outline=ink_col, width=max(2, int(1.15 * ss)))

    return _downscale(img, w, h)


def make_tree_ancient(variant=0, size=(48, 56), light_col=TREE_LEAF_LIGHT, dark_col=TREE_LEAF_DARK, ink_col=INK):
    """Mächtige, vielfältige Urwald-Bäume für Fangorn & den Alten Wald (12 stark verschiedene Varianten):
    knorrige Uralt-Eichen/Ents, überhängende Weiden/Huorns, schiefe Riesen-Eiben und verwachsene Doppelstämme.
    """
    rng = random.Random(3900 + variant * 131)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Kräftige natürliche Farbvariation zwischen Moosgrün, tiefem Waldgrün und warmem Oliv-Umbra
    tint_shifts = (
        (0, 0, 0),
        (-10, 8, -6),
        (10, 4, -10),
        (-14, -4, 4),
    )
    ts = tint_shifts[variant % 4]
    lc_base = tuple(max(0, min(255, light_col[i] + ts[i])) for i in range(3)) + (light_col[3],)
    dc_base = tuple(max(0, min(255, dark_col[i] + ts[i] // 2)) for i in range(3)) + (dark_col[3],)
    lc = _jitter_col(lc_base, rng, 10)
    dc = _jitter_col(dc_base, rng, 8)
    hi = _jitter_col((min(255, lc[0] + 20), min(255, lc[1] + 22), min(255, lc[2] + 10), lc[3]), rng, 6)
    bark = (max(0, ink_col[0] + 18), max(0, ink_col[1] + 10), max(0, ink_col[2] + 4), 255)
    lw_out = max(2, int(1.20 * ss))

    arch = variant % 4

    def _draw_roots(bx, by, tw, spread):
        # Ausladende knorrige Wurzelanläufe
        for dir_x, rf in ((-1.0, 1.0), (1.0, 0.95), (-0.45, 0.72), (0.45, 0.78)):
            rx = bx + dir_x * spread * rf * rng.uniform(0.85, 1.15)
            ry = min(H * 0.96, by + H * 0.08 * rf)
            d.line([(bx, by - H * 0.05), (bx + dir_x * spread * 0.45, by + H * 0.01), (rx, ry)],
                   fill=ink_col, width=max(2, int(tw * 0.55)), joint="curve")

    def _canopy_puff(cx, cy, rx, ry, k_lobes, fill_l, fill_d):
        n = 20
        pts = []
        ph = variant * 1.17 + cx * 0.01
        for i in range(n):
            a = 2 * math.pi * i / n
            j = 0.84 + 0.19 * math.sin(a * k_lobes + ph) + rng.uniform(-0.05, 0.05)
            pts.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
        d.polygon(pts, fill=fill_l)
        sh = [(cx + rx * 0.02, cy - ry * 0.52)]
        for i in range(n):
            a = -math.pi * 0.28 + math.pi * 0.98 * i / (n - 1)
            j = 0.84 + 0.16 * math.sin(a * k_lobes + ph)
            sh.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
        d.polygon(sh, fill=fill_d)
        # Kleiner Moos-Lichtreflex links oben
        d.ellipse(
            [cx - rx * 0.55, cy - ry * 0.58, cx - rx * 0.05, cy - ry * 0.12],
            fill=(*hi[:3], 130),
        )
        d.polygon(pts, outline=ink_col, width=lw_out)

    if arch == 0:
        # 1. Mächtige knorrige Uralt-Eiche / Baumhirten-Riese mit mehrstufiger ausladender Krone
        bx = W * (0.50 + rng.uniform(-0.05, 0.05))
        by = H * 0.88
        tw = max(4, int(W * 0.12))
        lean = W * rng.uniform(-0.07, 0.07)
        trunk = [
            (bx - tw * 0.72, by), (bx - tw * 0.42 + lean * 0.4, H * 0.62),
            (bx - tw * 0.28 + lean, H * 0.40), (bx + tw * 0.28 + lean, H * 0.40),
            (bx + tw * 0.46 + lean * 0.4, H * 0.62), (bx + tw * 0.72, by),
        ]
        d.polygon(trunk, fill=bark)
        d.polygon(trunk, outline=ink_col, width=lw_out)
        _draw_roots(bx, by, tw, W * 0.20)
        # Kräftige Hauptäste
        d.line([(bx + lean * 0.7, H * 0.50), (W * 0.24, H * 0.36)], fill=ink_col, width=max(2, tw // 2))
        d.line([(bx + lean * 0.7, H * 0.48), (W * 0.78, H * 0.34)], fill=ink_col, width=max(2, tw // 2))
        # Drei üppig überlappende Kronen-Etagen
        _canopy_puff(W * 0.28, H * 0.40, W * 0.23, H * 0.19, 4, lc, dc)
        _canopy_puff(W * 0.73, H * 0.38, W * 0.23, H * 0.19, 5, lc, dc)
        _canopy_puff(W * 0.50 + lean * 0.6, H * 0.24, W * 0.30, H * 0.21, 5, lc, dc)

    elif arch == 1:
        # 2. Moosige Urwald-Weide / Huorn mit breiter überhängender Laubkaskade
        bx = W * (0.50 + rng.uniform(-0.06, 0.06))
        by = H * 0.89
        tw = max(4, int(W * 0.11))
        lean = W * rng.uniform(-0.09, 0.09)
        d.line([(bx, by), (bx + lean * 0.5, H * 0.60), (bx + lean, H * 0.38)], fill=bark, width=tw, joint="curve")
        d.line([(bx - tw * 0.35, by), (bx + lean - tw * 0.2, H * 0.40)], fill=ink_col, width=max(2, int(1.1 * ss)))
        d.line([(bx + tw * 0.35, by), (bx + lean + tw * 0.2, H * 0.40)], fill=ink_col, width=max(2, int(1.1 * ss)))
        _draw_roots(bx, by, tw, W * 0.22)
        # Breite hängende Krone mit tiefen Lappen
        cx, cy = W * 0.50 + lean * 0.6, H * 0.33
        rx, ry = W * 0.40, H * 0.24
        pts = []
        for i in range(24):
            a = 2 * math.pi * i / 24
            droop = 1.24 if math.sin(a) > 0.15 else 0.92
            j = (0.86 + 0.15 * math.sin(a * 6 + variant)) * droop
            pts.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
        d.polygon(pts, fill=lc)
        sh = [(cx, cy - ry * 0.45)] + [p for p in pts if p[0] >= cx - rx * 0.05]
        if len(sh) >= 3:
            d.polygon(sh, fill=dc)
        # Hängende Moos-Strähnen innen
        for sx_f in (-0.52, -0.22, 0.10, 0.42):
            sx = cx + rx * sx_f
            d.line([(sx, cy + ry * 0.15), (sx + rng.uniform(-3 * ss, 3 * ss), cy + ry * 0.92)],
                   fill=(*ink_col[:3], 150), width=max(1, int(0.85 * ss)))
        d.polygon(pts, outline=ink_col, width=lw_out)

    elif arch == 2:
        # 3. Hoch aufragende Urwald-Eibe / knorriger Riesen-Nadelbaum + Moos-Unterholz
        cx = W * (0.50 + rng.uniform(-0.06, 0.06))
        by = H * 0.90
        tw = max(3, int(W * 0.085))
        d.line([(cx, H * 0.30), (cx + W * 0.03, H * 0.64), (cx, by)], fill=ink_col, width=tw, joint="curve")
        _draw_roots(cx, by, tw, W * 0.17)
        tiers = 5
        top_y = H * 0.06
        bot_y = H * 0.78
        for t in range(tiers):
            f0 = t / tiers
            f1 = (t + 1.22) / tiers
            y0 = top_y + (bot_y - top_y) * f0 * 0.80
            y1 = top_y + (bot_y - top_y) * min(1.0, f1)
            hw_l = W * (0.14 + 0.29 * (t + 1) / tiers) * rng.uniform(0.86, 1.14)
            hw_r = W * (0.14 + 0.29 * (t + 1) / tiers) * rng.uniform(0.86, 1.14)
            droop_l = rng.uniform(0.0, H * 0.04)
            droop_r = rng.uniform(0.0, H * 0.04)
            d.polygon([(cx, y0), (cx - hw_l, y1 + droop_l), (cx, y1 + ss * 2.0)], fill=lc)
            d.polygon([(cx, y0), (cx + hw_r, y1 + droop_r), (cx, y1 + ss * 2.0)], fill=dc)
            d.line([(cx - hw_l, y1 + droop_l), (cx, y0), (cx + hw_r, y1 + droop_r)], fill=ink_col, width=lw_out)
        # Kleiner knorriger Begleit-Busch am Fuß
        _canopy_puff(cx + W * (0.24 if variant % 2 == 0 else -0.24), H * 0.68, W * 0.16, H * 0.13, 4, lc, dc)

    else:
        # 4. Verwachsenes Urwald-Doppelbaum-Paar (zwei geneigte alte Stämme mit dichter Zwillingskrone)
        for bx_f, top_y_f, rx_f, ry_f, tilt in (
            (0.36, 0.34, 0.26, 0.22, -0.07),
            (0.66, 0.24, 0.28, 0.23, 0.06),
        ):
            bx = W * bx_f
            by = H * 0.89
            tw = max(3, int(W * 0.085))
            tx = bx + W * tilt
            d.line([(bx, by), (tx, H * (top_y_f + 0.16))], fill=bark, width=tw)
            d.line([(bx, by), (tx, H * (top_y_f + 0.16))], fill=ink_col, width=max(2, int(tw * 0.45)))
            _draw_roots(bx, by, tw, W * 0.14)
            _canopy_puff(tx, H * top_y_f, W * rx_f, H * ry_f, 4 + (variant % 2), lc, dc)

    return _downscale(img, w, h)


def make_tree_pine(variant=0, size=(24, 38), light_col=TREE_PINE_LIGHT, dark_col=TREE_PINE_DARK, ink_col=INK):
    """Abwechslungsreicher Nadelbaum / Nadelbaum-Paar (10 distinkte Varianten)."""
    rng = random.Random(4100 + variant * 83)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    lc = _jitter_col(light_col, rng, 10)
    dc = _jitter_col(dark_col, rng, 8)

    # Manche Varianten zeichnen ein kleines Doppel-Tannenpaar (vermeidet Gleichförmigkeit!)
    if variant % 3 == 1:
        stems = [
            (W * 0.34, H * 0.22, H * 0.84, 0.72),
            (W * 0.64, H * 0.08, H * 0.82, 0.88),
        ]
    else:
        stems = [(W * (0.50 + rng.uniform(-0.06, 0.06)), H * (0.08 + rng.uniform(0.0, 0.10)), H * 0.81, 1.0)]

    for cx, top_y, bot_y, wf in stems:
        trunk_y = min(H * 0.94, bot_y + H * 0.13)
        d.line([(cx, bot_y - ss * 2), (cx, trunk_y)], fill=ink_col, width=max(2, int(1.4 * ss)))
        tiers = 3 + ((variant + int(cx)) % 3)  # 3, 4 oder 5 Stufen
        for t in range(tiers):
            f0 = t / tiers
            f1 = (t + 1.18) / tiers
            y0 = top_y + (bot_y - top_y) * f0 * 0.82
            y1 = top_y + (bot_y - top_y) * min(1.0, f1)
            hw_l = W * wf * (0.13 + 0.23 * (t + 1) / tiers) * rng.uniform(0.88, 1.12)
            hw_r = W * wf * (0.13 + 0.23 * (t + 1) / tiers) * rng.uniform(0.88, 1.12)
            d.polygon([(cx, y0), (cx - hw_l, y1), (cx, y1 + ss * 1.2)], fill=lc)
            d.polygon([(cx, y0), (cx + hw_r, y1), (cx, y1 + ss * 1.2)], fill=dc)
            d.line([(cx - hw_l, y1), (cx, y0), (cx + hw_r, y1)], fill=ink_col, width=max(2, int(1.15 * ss)))

    return _downscale(img, w, h)


def make_tree_pine_snow(
    variant=0,
    size=(24, 38),
    light_col=(118, 128, 108, 245),
    dark_col=(62, 68, 56, 250),
    snow_col=(240, 243, 245, 250),
    ink_col=INK,
):
    """Schneebedeckte Nord-Tanne für Forodwaith und Nordwest-Angmar (10 Varianten)."""
    rng = random.Random(4600 + variant * 89)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    lc = _jitter_col(light_col, rng, 8)
    dc = _jitter_col(dark_col, rng, 7)
    sc = _jitter_col(snow_col, rng, 4)

    if variant % 3 == 1:
        stems = [
            (W * 0.34, H * 0.22, H * 0.84, 0.72),
            (W * 0.64, H * 0.08, H * 0.82, 0.88),
        ]
    else:
        stems = [(W * (0.50 + rng.uniform(-0.06, 0.06)), H * (0.08 + rng.uniform(0.0, 0.10)), H * 0.81, 1.0)]

    for cx, top_y, bot_y, wf in stems:
        trunk_y = min(H * 0.94, bot_y + H * 0.13)
        d.line([(cx, bot_y - ss * 2), (cx, trunk_y)], fill=ink_col, width=max(2, int(1.4 * ss)))
        tiers = 3 + ((variant + int(cx)) % 3)
        for t in range(tiers):
            f0 = t / tiers
            f1 = (t + 1.18) / tiers
            y0 = top_y + (bot_y - top_y) * f0 * 0.82
            y1 = top_y + (bot_y - top_y) * min(1.0, f1)
            hw_l = W * wf * (0.13 + 0.23 * (t + 1) / tiers) * rng.uniform(0.88, 1.12)
            hw_r = W * wf * (0.13 + 0.23 * (t + 1) / tiers) * rng.uniform(0.88, 1.12)
            d.polygon([(cx, y0), (cx - hw_l, y1), (cx, y1 + ss * 1.2)], fill=lc)
            d.polygon([(cx, y0), (cx + hw_r, y1), (cx, y1 + ss * 1.2)], fill=dc)
            # Weiche Schneehaube auf den oberen Ästen jeder Nadelbaum-Stufe
            snow_f = 0.48 if t == 0 else (0.38 if t % 2 == 1 else 0.34)
            sy_l = y0 + (y1 - y0) * snow_f * rng.uniform(0.85, 1.15)
            sy_r = y0 + (y1 - y0) * snow_f * 0.78 * rng.uniform(0.85, 1.15)
            sx_l = cx - hw_l * snow_f * rng.uniform(0.92, 1.04)
            sx_r = cx + hw_r * snow_f * 0.86 * rng.uniform(0.90, 1.04)
            d.polygon([(cx, y0), (sx_l, sy_l), (cx, y0 + (y1 - y0) * 0.36), (sx_r, sy_r)], fill=sc)
            d.line([(cx - hw_l, y1), (cx, y0), (cx + hw_r, y1)], fill=ink_col, width=max(2, int(1.15 * ss)))

    return _downscale(img, w, h)


def make_tree_jungle(variant=0, size=(32, 32), light_col=TREE_JUNGLE_LIGHT, dark_col=TREE_JUNGLE_DARK, ink_col=INK):
    """Breitkroniger Dschungelbaum für den tiefen Süden (8 Varianten)."""
    rng = random.Random(5100 + variant * 61)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    lc = _jitter_col(light_col, rng, 10)
    dc = _jitter_col(dark_col, rng, 9)
    cx = W * (0.50 + rng.uniform(-0.06, 0.06))
    cy = H * (0.42 + rng.uniform(-0.04, 0.06))
    rx, ry = W * rng.uniform(0.30, 0.37), H * rng.uniform(0.20, 0.27)
    d.line([(cx, cy + ry * 0.6), (cx + rng.uniform(-ss * 2, ss * 2), H * 0.88)], fill=ink_col, width=int(1.5 * ss))
    pts = []
    k = 4 + (variant % 3)
    for i in range(18):
        a = 2 * math.pi * i / 18
        j = 0.86 + 0.18 * math.sin(a * k + variant) + rng.uniform(-0.04, 0.04)
        pts.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
    d.polygon(pts, fill=lc)
    sh = [(cx, cy - ry * 0.4)] + pts[0:7]
    d.polygon(sh, fill=dc)
    d.polygon(pts, outline=ink_col, width=int(1.15 * ss))
    return _downscale(img, w, h)


def make_mordor_pit(variant=0, size=(46, 30), mode="papier"):
    """Dunkle Asche- & Schlackegrube / Vulkankrater für Mordor (Gorgoroth & Udûn)."""
    rng = random.Random(8100 + variant * 67)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (32, 22, 18, 240) if mode == "papier" else (18, 12, 14, 248)
    rim_l = (118, 98, 86, 225) if mode == "papier" else (68, 56, 56, 232)
    rim_d = (72, 56, 48, 235) if mode == "papier" else (38, 30, 32, 242)
    pit_c = (38, 26, 22, 240) if mode == "papier" else (20, 14, 16, 248)
    ember = (196, 78, 32, 175) if mode == "farbe" else (164, 72, 36, 130)
    smoke = (128, 118, 108, 92) if mode == "papier" else (88, 82, 84, 105)

    cx = W * (0.50 + rng.uniform(-0.05, 0.05))
    cy = H * (0.58 + rng.uniform(-0.04, 0.04))
    rx = W * rng.uniform(0.32, 0.42)
    ry = H * rng.uniform(0.20, 0.27)

    # Äußerer ausgefranzter Kraterwall
    outer = []
    inner = []
    n = 18
    for i in range(n):
        a = 2 * math.pi * i / n
        j = 0.88 + 0.16 * math.sin(a * 3 + variant * 1.4) + rng.uniform(-0.06, 0.06)
        outer.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
        inner.append((cx + math.cos(a) * rx * 0.62 * j, cy + math.sin(a) * ry * 0.56 * j + ry * 0.08))
    d.polygon(outer, fill=rim_l)
    # Schattenseite rechts/unten am Kraterwall
    d.polygon([(cx, cy)] + outer[0:n // 2 + 1], fill=rim_d)
    d.polygon(outer, outline=ink, width=max(2, int(1.1 * ss)))
    # Tiefes dunkles Loch im Zentrum
    d.polygon(inner, fill=pit_c)
    d.polygon(inner, outline=ink, width=max(1, int(0.95 * ss)))

    # Feine Schraffur innen am Kraterhang + winzige Glutader bei manchen Varianten
    for k in range(5):
        ang = math.pi * (1.15 + k * 0.16)
        p0 = (cx + math.cos(ang) * rx * 0.60, cy + math.sin(ang) * ry * 0.54)
        p1 = (cx + math.cos(ang) * rx * 0.30, cy + math.sin(ang) * ry * 0.28 + ry * 0.12)
        d.line([p0, p1], fill=(24, 16, 14, 180), width=max(1, int(0.8 * ss)))
    if variant % 2 == 0:
        d.line([(cx - rx * 0.24, cy + ry * 0.08), (cx, cy + ry * 0.14), (cx + rx * 0.22, cy + ry * 0.04)],
               fill=ember, width=max(1, int(1.0 * ss)))
    # Zarte Rauchschwade aufsteigend
    if variant % 3 != 2:
        pts_sm = [
            (cx - rx * 0.06, cy - ry * 0.05),
            (cx + rx * 0.08, cy - ry * 0.65),
            (cx - rx * 0.05, cy - ry * 1.25),
            (cx + rx * 0.12, cy - ry * 1.75),
        ]
        d.line(pts_sm, fill=smoke, width=max(2, int(1.7 * ss)), joint="curve")

    return _downscale(img, w, h)


def make_mordor_crack(variant=0, size=(54, 28), mode="papier"):
    """Zackiger vulkanischer Bodenriss / Felsspalte in Gorgoroth & Mordor."""
    rng = random.Random(8200 + variant * 79)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (30, 20, 16, 238) if mode == "papier" else (16, 10, 12, 246)
    shade = (86, 68, 58, 165) if mode == "papier" else (48, 36, 36, 190)
    ember = (198, 74, 28, 150) if mode == "farbe" else (152, 68, 36, 105)

    # Hauptspalte (leicht schräger Zickzack)
    pts = []
    n_seg = 7
    y_cur = H * rng.uniform(0.38, 0.62)
    for i in range(n_seg + 1):
        t = i / float(n_seg)
        x = W * (0.08 + 0.84 * t)
        y = y_cur + rng.uniform(-H * 0.16, H * 0.16)
        pts.append((x, max(H * 0.15, min(H * 0.85, y))))

    # Breiter Schattenrand, dann tiefschwarzer Riss, optional zarte Glutlinie im Kern
    d.line([(x, y + 1.1 * ss) for x, y in pts], fill=shade, width=max(2, int(2.6 * ss)), joint="curve")
    d.line(pts, fill=ink, width=max(2, int(1.5 * ss)))
    if variant % 2 == 0:
        d.line(pts[2:-2], fill=ember, width=max(1, int(0.65 * ss)))

    # 2–3 kleine Seitenrisse
    for k in (2, 4):
        bx, by = pts[k]
        dir_y = -1.0 if (k + variant) % 2 == 0 else 1.0
        b1 = (bx + rng.uniform(-W * 0.08, W * 0.10), by + dir_y * H * rng.uniform(0.16, 0.28))
        b2 = (b1[0] + rng.uniform(-W * 0.06, W * 0.08), b1[1] + dir_y * H * rng.uniform(0.08, 0.16))
        d.line([(bx, by), b1, b2], fill=ink, width=max(1, int(0.95 * ss)))

    return _downscale(img, w, h)


def make_orc_camp(variant=0, size=(48, 34), mode="papier"):
    """Ork-Heerlager in Mordor: dunkle spitze Kriegszelte, schräge Palisaden-Pfähle,
    kleine Feuergrube & zerrissenes schwarzes/karmesinrotes Banner.
    """
    rng = random.Random(8300 + variant * 97)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (28, 20, 18, 245) if mode == "papier" else (16, 12, 14, 250)
    tent_l = (78, 62, 54, 242) if mode == "papier" else (58, 46, 46, 245)
    tent_d = (48, 38, 34, 246) if mode == "papier" else (32, 24, 26, 250)
    banner_c = (138, 42, 34, 232) if mode == "papier" else (164, 42, 34, 240)
    fire_c = (218, 96, 32, 220)
    lw = max(2, int(1.05 * ss))
    lw_t = max(1, int(0.75 * ss))

    # Schmutziger Lager-Schatten am Boden
    d.ellipse([W * 0.10, H * 0.62, W * 0.90, H * 0.90], fill=(32, 22, 18, 56))

    # Schiefe schwarze Palisaden-Stacheln im Hintergrund
    for i in range(6):
        px = W * (0.14 + i * 0.14 + rng.uniform(-0.02, 0.02))
        py = H * (0.64 + rng.uniform(-0.04, 0.04))
        lean = rng.uniform(-W * 0.04, W * 0.04)
        d.line([(px, py), (px + lean, py - H * rng.uniform(0.16, 0.24))], fill=ink, width=lw_t)

    # 2–3 spitze, kantige Ork-Zelte mit gekreuzten Stangenspitzen
    tents = [
        (W * 0.30, H * 0.76, W * 0.22, H * 0.36),
        (W * 0.68, H * 0.78, W * 0.20, H * 0.33),
        (W * 0.50, H * 0.84, W * 0.24, H * 0.40),
    ]
    if variant % 2 == 1:
        tents = [tents[1], tents[0], (W * 0.46, H * 0.84, W * 0.25, H * 0.42)]

    for tx, ty, tw, th in tents:
        apex = (tx + rng.uniform(-tw * 0.08, tw * 0.08), ty - th)
        bl = (tx - tw * 0.54, ty)
        br = (tx + tw * 0.54, ty)
        bm = (tx + tw * 0.04, ty + H * 0.04)
        # Gekreuzte Zeltstangen über der Spitze (Ork-Look!)
        d.line([(apex[0] - tw * 0.12, apex[1] - th * 0.18), (apex[0] + tw * 0.08, apex[1] + th * 0.12)], fill=ink, width=lw_t)
        d.line([(apex[0] + tw * 0.12, apex[1] - th * 0.16), (apex[0] - tw * 0.08, apex[1] + th * 0.12)], fill=ink, width=lw_t)
        d.polygon([apex, bl, bm], fill=tent_l)
        d.polygon([apex, bm, br], fill=tent_d)
        # Dunkler Zelteingang
        d.polygon([
            (tx - tw * 0.10, ty + H * 0.02),
            (tx, ty - th * 0.34),
            (tx + tw * 0.10, ty + H * 0.02),
        ], fill=ink)
        d.line([bl, apex, br, bm, bl], fill=ink, width=lw)

    # Zerrissene Kriegsstandarte & winzige Lagerfeuer-Glut
    bx = W * (0.76 if variant % 2 == 0 else 0.22)
    d.line([(bx, H * 0.80), (bx, H * 0.26)], fill=ink, width=lw)
    d.polygon([(bx, H * 0.27), (bx + W * 0.15, H * 0.32), (bx + W * 0.10, H * 0.36),
               (bx + W * 0.14, H * 0.41), (bx, H * 0.42)], fill=banner_c, outline=ink)
    fx, fy = W * (0.20 if variant % 2 == 0 else 0.80), H * 0.82
    d.ellipse([fx - 2.6 * ss, fy - 1.6 * ss, fx + 2.6 * ss, fy + 1.6 * ss], fill=ink)
    d.ellipse([fx - 1.5 * ss, fy - 1.2 * ss, fx + 1.5 * ss, fy + 1.0 * ss], fill=fire_c)

    return _downscale(img, w, h)


def make_dead_tree(variant=0, size=(28, 36), mode="papier"):
    """Verdorrter, verkohlter Dornenbaum / kahler Stumpf für Mordor & Totensümpfe."""
    rng = random.Random(8400 + variant * 71)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (42, 32, 26, 232) if mode == "papier" else (24, 20, 20, 240)
    bark = (74, 58, 48, 220) if mode == "papier" else (48, 40, 38, 230)
    bx = W * (0.50 + rng.uniform(-0.08, 0.08))
    by = H * 0.88
    mid = (bx + W * rng.uniform(-0.10, 0.10), H * 0.56)
    top = (mid[0] + W * rng.uniform(-0.12, 0.12), H * 0.22)
    tw = max(2, int(2.1 * ss))

    d.line([(bx, by), mid, top], fill=bark, width=tw, joint="curve")
    d.line([(bx, by), mid, top], fill=ink, width=max(1, int(1.2 * ss)), joint="curve")
    # Knorrige kahle Äste & Dornen
    for side in (-1, 1):
        b0 = (mid[0], mid[1] + H * rng.uniform(-0.06, 0.06))
        b1 = (b0[0] + side * W * rng.uniform(0.18, 0.28), b0[1] - H * rng.uniform(0.14, 0.24))
        b2 = (b1[0] + side * W * rng.uniform(0.06, 0.14), b1[1] - H * rng.uniform(0.08, 0.16))
        d.line([b0, b1, b2], fill=ink, width=max(1, int(1.0 * ss)))
        # Kleiner Seiten-Zweig
        d.line([b1, (b1[0] - side * W * 0.06, b1[1] - H * 0.11)], fill=ink, width=max(1, int(0.75 * ss)))
    # Wurzeln
    d.line([(bx, by), (bx - W * 0.14, H * 0.94)], fill=ink, width=max(1, int(0.95 * ss)))
    d.line([(bx, by), (bx + W * 0.14, H * 0.93)], fill=ink, width=max(1, int(0.95 * ss)))

    return _downscale(img, w, h)


def make_marsh_fallen(variant=0, size=(44, 32), mode="papier"):
    """Totensümpfe (Dead Marshes): dunkler Moor-Tümpel mit Schilf, versunkenen Schilden,
    gebrochenen Schwertern/Speeren, blassen Gefallenen-Umrissen im Wasser und Irrlichtern.
    """
    rng = random.Random(8500 + variant * 89)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (42, 38, 32, 224) if mode == "papier" else (24, 30, 28, 232)
    pool_c = (78, 92, 86, 152) if mode == "papier" else (42, 58, 56, 178)
    pool_rim = (58, 66, 58, 175) if mode == "papier" else (30, 42, 40, 195)
    ghost_c = (212, 220, 204, 148) if mode == "papier" else (188, 212, 196, 165)
    rust = (118, 92, 68, 224) if mode == "papier" else (112, 86, 64, 232)
    steel = (146, 150, 144, 215)
    wisp_glow = (196, 234, 178, 118)
    wisp_core = (242, 252, 222, 225)
    lw = max(1, int(0.90 * ss))
    lw_f = max(1, int(0.65 * ss))

    # 1. Dunkler Moor-Tümpel (flache organische Lache)
    cx, cy = W * 0.50, H * 0.66
    rx, ry = W * 0.40, H * 0.21
    pool = []
    for i in range(16):
        a = 2 * math.pi * i / 16.0
        j = 0.88 + 0.14 * math.sin(a * 3 + variant)
        pool.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
    d.polygon(pool, fill=pool_c)
    d.line(pool + [pool[0]], fill=pool_rim, width=lw_f)

    # 2. Blasser versunkener Gefallener / Helm / Schädel schwach unter der Wasseroberfläche
    gx = cx + W * rng.uniform(-0.12, 0.10)
    gy = cy + H * rng.uniform(-0.04, 0.04)
    if variant % 3 != 2:
        # Blasses geisterhaftes Antlitz / Helm-Silhouette im dunklen Wasser
        d.ellipse([gx - W * 0.09, gy - H * 0.075, gx + W * 0.09, gy + H * 0.075], fill=ghost_c)
        d.ellipse([gx - W * 0.04, gy - H * 0.02, gx - W * 0.012, gy + H * 0.015], fill=pool_rim)
        d.ellipse([gx + W * 0.012, gy - H * 0.02, gx + W * 0.04, gy + H * 0.015], fill=pool_rim)
        # Versunkener Brustpanzer / Körper-Umriss im Wasser
        d.ellipse([gx + W * 0.06, gy - H * 0.06, gx + W * 0.22, gy + H * 0.08], fill=(*ghost_c[:3], 88))
    else:
        # Halb versunkener zerbrochener Elben-/Gondor-Schild im Moor
        sh_r = [cx - W * 0.16, cy - H * 0.11, cx + W * 0.10, cy + H * 0.11]
        d.ellipse(sh_r, fill=rust, outline=ink, width=lw)
        d.line([(cx - W * 0.10, cy - H * 0.06), (cx + W * 0.04, cy + H * 0.06)], fill=ink, width=lw_f)

    # 3. Aus dem Sumpf ragende Waffen der Letzten Allianz (gebrochenes Schwert / schiefer Speer / Schild)
    if variant % 2 == 0:
        # Schief steckendes Schwert (Heft ragt aus dem Moor)
        sx, sy = cx + W * rng.uniform(-0.18, 0.16), cy - H * 0.02
        tilt = W * rng.uniform(-0.08, 0.08)
        top = (sx + tilt, sy - H * 0.36)
        d.line([(sx, sy), top], fill=steel, width=max(2, int(1.3 * ss)))
        d.line([(sx, sy), top], fill=ink, width=lw_f)
        # Parierstange
        gx0, gy0 = sx + tilt * 0.65, sy - H * 0.24
        d.line([(gx0 - W * 0.08, gy0 + H * 0.02), (gx0 + W * 0.08, gy0 - H * 0.02)], fill=ink, width=max(2, int(1.25 * ss)))
    else:
        # Gebrochener Speerschaft mit zerfetztem Banner-Rest
        sx, sy = cx + W * rng.uniform(-0.16, 0.14), cy
        top = (sx + W * 0.14, sy - H * 0.44)
        d.line([(sx, sy), top], fill=ink, width=lw)
        d.polygon([top, (top[0] - W * 0.10, top[1] + H * 0.07), (top[0] - W * 0.03, top[1] + H * 0.12)],
                  fill=(*rust[:3], 185), outline=ink)

    # 4. Gebogene Sumpf-Schilfhalme am Rand
    for rx_f in (0.16, 0.22, 0.78, 0.84):
        rx0 = W * rx_f
        ry0 = H * 0.70
        bend = W * (0.04 if rx_f < 0.5 else -0.04)
        d.line([(rx0, ry0), (rx0 + bend, ry0 - H * 0.22)], fill=ink, width=lw_f)

    # 5. Kleines fahles Irrlicht (Corpse-Candle) über dem dunklen Tümpel
    if variant % 3 != 1:
        wx = cx + W * rng.uniform(-0.16, 0.18)
        wy = cy - H * rng.uniform(0.18, 0.30)
        d.ellipse([wx - 2.8 * ss, wy - 2.8 * ss, wx + 2.8 * ss, wy + 2.8 * ss], fill=wisp_glow)
        d.ellipse([wx - 1.1 * ss, wy - 1.4 * ss, wx + 1.1 * ss, wy + 1.1 * ss], fill=wisp_core)

    return _downscale(img, w, h)


def make_spiderweb(variant=0, size=(42, 42)):
    """Feines, unheimliches Spinnennetz-Symbol für den dunklen Düsterwald (Mirkwood)."""
    rng = random.Random(9100 + variant * 73)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    cx = W * (0.5 + rng.uniform(-0.06, 0.06))
    cy = H * (0.5 + rng.uniform(-0.06, 0.06))
    rad = W * 0.43
    n_spokes = 7 + (variant % 2)
    angles = [2 * math.pi * i / n_spokes + rng.uniform(-0.14, 0.14) for i in range(n_spokes)]

    for col, lw_k, off in (((12, 14, 14, 185), 1.55, ss), ((198, 206, 200, 175), 0.95, 0)):
        lw = max(1, int(round(lw_k * ss)))
        for a in angles:
            ex = cx + math.cos(a) * rad + off
            ey = cy + math.sin(a) * rad + off
            d.line([(cx + off, cy + off), (ex, ey)], fill=col, width=lw)
        for rf in (0.28, 0.54, 0.80):
            r = rad * rf
            for i in range(n_spokes):
                a0 = angles[i]
                a1 = angles[(i + 1) % n_spokes]
                am = a0 + ((a1 - a0 + math.pi) % (2 * math.pi) - math.pi) * 0.5
                p0 = (cx + math.cos(a0) * r + off, cy + math.sin(a0) * r + off)
                pm = (cx + math.cos(am) * (r * 0.86) + off, cy + math.sin(am) * (r * 0.86) + off)
                p1 = (cx + math.cos(a1) * r + off, cy + math.sin(a1) * r + off)
                d.line([p0, pm, p1], fill=col, width=lw, joint="curve")

    return _downscale(img, w, h)


def make_marsh(variant=0, size=(38, 22), mode="papier"):
    """Sumpf-Signatur: gestaffelte Wasserstriche mit feinen Binsen- & Schilfhalmen."""
    rng = random.Random(6100 + variant * 29)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "nacht":
        c_reed = (178, 186, 168, 200)
        c_water = (128, 140, 132, 165)
        c_faint = (108, 124, 120, 120)
    else:
        c_reed = INK
        c_water = INK_SOFT
        c_faint = INK_FAINT

    y0 = H * 0.68
    d.line([(W * 0.12, y0), (W * 0.88, y0)], fill=c_water, width=int(1.05 * ss))
    d.line([(W * 0.24, y0 + ss * 2.8), (W * 0.78, y0 + ss * 2.8)], fill=c_faint, width=int(0.85 * ss))
    d.line([(W * 0.36, y0 + ss * 5.2), (W * 0.66, y0 + ss * 5.2)], fill=c_faint, width=int(0.75 * ss))

    blades = [(-0.26, -0.40), (-0.15, -0.52), (-0.05, -0.60), (0.04, -0.56), (0.14, -0.48), (0.24, -0.36)]
    for bx, bh in blades:
        if rng.random() < 0.14:
            continue
        sx = W * (0.5 + bx * 0.82)
        ex = sx + W * bx * 0.48
        ey = y0 + H * bh * rng.uniform(0.78, 1.08)
        d.line([(sx, y0), (ex, ey)], fill=c_reed, width=max(1, int(0.95 * ss)))

    return _downscale(img, w, h)


def make_dune(variant=0, size=(64, 22), mode="papier"):
    """Zarte Wüstendünen-Welle mit leichter Punktierung."""
    rng = random.Random(7100 + variant * 31)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    col = (176, 152, 118, 175) if mode == "nacht" else INK_FAINT
    pts = []
    for i in range(17):
        t = i / 16
        x = W * (0.08 + 0.84 * t)
        y = H * (0.68 - 0.34 * math.sin(math.pi * t) ** 1.2 + 0.08 * math.sin(2 * math.pi * t + variant))
        pts.append((x, y))
    d.line(pts, fill=col, width=int(1.2 * ss))
    for _ in range(8):
        dx = rng.uniform(W * 0.22, W * 0.78)
        dy = rng.uniform(H * 0.56, H * 0.84)
        d.ellipse([dx - ss, dy - ss, dx + ss, dy + ss], fill=col)

    return _downscale(img, w, h)


# --------------------------------------------------------------------------- Detail-Symbole für Stufe 3 / 4 (Paket B.1)
def make_village(variant=0, size=(34, 24), mode="papier"):
    """Kleine handgezeichnete Häusergruppe (Dorf/Weiler aus map_object_data) für Stufe 3–4."""
    rng = random.Random(8100 + variant * 59)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    wall_col = (232, 222, 198, 245) if mode == "papier" else (228, 218, 196, 245)
    roof_cols = (
        [(142, 92, 62, 245), (126, 84, 58, 245), (156, 114, 72, 245)]
        if mode == "farbe"
        else [(132, 98, 70, 240), (114, 86, 62, 240), (148, 118, 84, 240)]
    )
    ink = (54, 38, 26, 235)
    lw = max(1, int(0.95 * ss))

    # 3 bis 4 winzige Häuschen leicht gestaffelt
    n_h = 3 + (variant % 2)
    offsets = [
        (0.24, 0.72, 0.22, 0.24),
        (0.52, 0.64, 0.25, 0.28),
        (0.76, 0.76, 0.20, 0.22),
        (0.42, 0.82, 0.20, 0.22),
    ][:n_h]
    for idx, (xf, yf, wf, hf) in enumerate(offsets):
        cx = W * (xf + rng.uniform(-0.04, 0.04))
        by = H * (yf + rng.uniform(-0.03, 0.03))
        bw = W * wf
        bh = H * hf
        roof_c = roof_cols[(variant + idx) % len(roof_cols)]
        d.rectangle([cx - bw * 0.5, by - bh, cx + bw * 0.5, by], fill=wall_col, outline=ink, width=lw)
        roof = [(cx - bw * 0.62, by - bh), (cx, by - bh - bh * 0.75), (cx + bw * 0.62, by - bh)]
        d.polygon(roof, fill=roof_c, outline=ink, width=lw)
        # Kleiner Schattenstrich unter dem Dorf
        d.line([(cx - bw * 0.55, by + ss), (cx + bw * 0.60, by + ss)], fill=(78, 58, 40, 90), width=lw)

    return _downscale(img, w, h)


def make_field_patch(variant=0, size=(56, 36), mode="papier"):
    """Subtiles handgezeichnetes Feld-/Parzellenmuster im Ackerland um Siedlungen (Stufe 3–4)."""
    rng = random.Random(8300 + variant * 47)
    ss = 3
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    furrow = (118, 96, 62, 92) if mode == "papier" else (96, 118, 62, 110)
    hedge = (86, 72, 46, 125) if mode == "papier" else (58, 88, 46, 138)
    angle = rng.uniform(-0.45, 0.45)
    ca, sa = math.cos(angle), math.sin(angle)

    def rot(px, py):
        rx = (px - W * 0.5) * ca - (py - H * 0.5) * sa + W * 0.5
        ry = (px - W * 0.5) * sa + (py - H * 0.5) * ca + H * 0.5
        return (rx, ry)

    # 2 kleine aneinandergrenzende Parzellen mit feinen Furchenstrichen
    for box in ((W * 0.14, H * 0.18, W * 0.52, H * 0.78), (W * 0.54, H * 0.24, W * 0.86, H * 0.82)):
        x0, y0, x1, y1 = box
        corners = [rot(x0, y0), rot(x1, y0), rot(x1, y1), rot(x0, y1), rot(x0, y0)]
        d.line(corners, fill=hedge, width=max(1, int(0.85 * ss)))
        n_lines = 4
        for k in range(1, n_lines):
            f = k / n_lines
            if (variant + int(x0)) % 2 == 0:
                p0, p1 = rot(x0 + 3, y0 + (y1 - y0) * f), rot(x1 - 3, y0 + (y1 - y0) * f)
            else:
                p0, p1 = rot(x0 + (x1 - x0) * f, y0 + 3), rot(x0 + (x1 - x0) * f, y1 - 3)
            d.line([p0, p1], fill=furrow, width=max(1, int(0.75 * ss)))

    return _downscale(img, w, h)


def make_bush(variant=0, size=(20, 14), mode="papier"):
    """Kleiner Busch / Strauchbüschel für Waldränder und Hügel (nur Stufe 4)."""
    rng = random.Random(8500 + variant * 37)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    fill_c = _jitter_col((154, 148, 114, 185) if mode == "papier" else (92, 134, 68, 195), rng, 10)
    sh_c = _jitter_col((104, 92, 68, 185) if mode == "papier" else (54, 88, 46, 195), rng, 8)
    ink = (68, 52, 36, 185) if mode == "papier" else (32, 52, 28, 190)

    n_blobs = 2 + (variant % 2)
    for i in range(n_blobs):
        cx = W * (0.30 + i * (0.42 / max(1, n_blobs - 1)) + rng.uniform(-0.06, 0.06))
        cy = H * (0.58 + rng.uniform(-0.08, 0.08))
        rx = W * rng.uniform(0.18, 0.25)
        ry = H * rng.uniform(0.24, 0.34)
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=fill_c, outline=ink, width=max(1, int(0.85 * ss)))
        d.pieslice([cx - rx, cy - ry, cx + rx, cy + ry], -20, 120, fill=sh_c)
    return _downscale(img, w, h)


def make_grass(variant=0, size=(18, 12), mode="papier"):
    """Zartes Grasbüschel für weite Ebenen & Steppen (nur Stufe 4)."""
    rng = random.Random(8700 + variant * 29)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    col = (102, 86, 62, 145) if mode == "papier" else (68, 98, 52, 160)
    by = H * 0.84
    lw = max(1, int(0.85 * ss))
    for bx in (-0.28, -0.10, 0.08, 0.26):
        sx = W * (0.50 + bx)
        ex = sx + W * bx * rng.uniform(0.45, 0.85)
        ey = by - H * rng.uniform(0.38, 0.66)
        d.line([(sx, by), (ex, ey)], fill=col, width=lw)
    return _downscale(img, w, h)


def make_landmark_beorns_house(size=(60, 48), mode="papier"):
    """Beorns Haus (Halle des Hautwechslers östlich der Felsenklippe):
    langgestrecktes nordisches Holz-Langhaus mit steilem Giebeldach, Veranda,
    niedriger Eichenhecke und angedeutetem Bienen-/Blumengarten am Rand."""
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "farbe":
        ink = (38, 26, 18, 248)
        ink_soft = (64, 46, 30, 210)
        wall = (196, 168, 128, 250)
        wall_sh = (154, 124, 88, 250)
        roof = (118, 82, 48, 252)
        roof_sh = (82, 56, 34, 252)
        hedge = (72, 114, 58, 232)
        hedge_sh = (46, 82, 38, 238)
        glow = (232, 186, 98, 215)
        meadow = (152, 174, 116, 130)
    else:
        ink = (46, 32, 22, 245)
        ink_soft = (76, 56, 40, 205)
        wall = (224, 208, 178, 248)
        wall_sh = (176, 154, 122, 248)
        roof = (138, 106, 72, 250)
        roof_sh = (98, 72, 48, 250)
        hedge = (116, 122, 84, 225)
        hedge_sh = (84, 88, 58, 232)
        glow = (212, 176, 108, 205)
        meadow = (182, 174, 138, 120)

    lw = max(2, int(1.15 * ss))
    lw_f = max(1, int(0.85 * ss))

    # Zarter Wiesenfleck und niedrige Eichenhecke im Hintergrund
    d.ellipse([W * 0.08, H * 0.44, W * 0.92, H * 0.88], fill=meadow)
    for hx, hy, rx, ry in (
        (0.16, 0.56, 0.09, 0.08), (0.26, 0.48, 0.08, 0.07),
        (0.76, 0.48, 0.08, 0.07), (0.84, 0.58, 0.09, 0.08),
    ):
        d.ellipse([(hx - rx) * W, (hy - ry) * H, (hx + rx) * W, (hy + ry) * H], fill=hedge, outline=ink_soft, width=lw_f)
        d.pieslice([(hx - rx) * W, (hy - ry) * H, (hx + rx) * W, (hy + ry) * H], -15, 135, fill=hedge_sh)

    # Holzwände des Langhauses (Hauptschiff + östliche Giebelfront)
    d.polygon([(W * 0.20, H * 0.48), (W * 0.58, H * 0.48), (W * 0.58, H * 0.74), (W * 0.20, H * 0.74)],
              fill=wall, outline=ink, width=lw)
    d.polygon([(W * 0.58, H * 0.48), (W * 0.80, H * 0.52), (W * 0.80, H * 0.74), (W * 0.58, H * 0.74)],
              fill=wall_sh, outline=ink, width=lw)
    # Eingangsveranda & Balken
    d.rectangle([W * 0.25, H * 0.54, W * 0.38, H * 0.74], fill=wall_sh, outline=ink, width=lw_f)
    d.rectangle([W * 0.64, H * 0.58, W * 0.73, H * 0.74], fill=ink_soft)
    d.ellipse([W * 0.29, H * 0.60, W * 0.34, H * 0.66], fill=glow)

    # Steiles Giebeldach mit First und Rauchabzug
    d.polygon([(W * 0.16, H * 0.50), (W * 0.32, H * 0.24), (W * 0.66, H * 0.24), (W * 0.58, H * 0.50)],
              fill=roof, outline=ink, width=lw)
    d.polygon([(W * 0.66, H * 0.24), (W * 0.84, H * 0.54), (W * 0.58, H * 0.50)],
              fill=roof_sh, outline=ink, width=lw)
    # Gekreuzte Pferde-/Balkenköpfe am Giebel
    d.line([(W * 0.64, H * 0.26), (W * 0.69, H * 0.17)], fill=ink, width=lw)
    d.line([(W * 0.68, H * 0.26), (W * 0.63, H * 0.17)], fill=ink, width=lw)
    # Kleine Bienenkörbe / Garten-Akzente vorne rechts
    for bx, by in ((0.83, 0.72), (0.88, 0.75)):
        d.ellipse([bx * W - 2.2 * ss, by * H - 2.6 * ss, bx * W + 2.2 * ss, by * H + 2.2 * ss],
                  fill=glow, outline=ink, width=lw_f)
    d.line([(W * 0.15, H * 0.76), (W * 0.88, H * 0.76)], fill=ink_soft, width=lw_f)
    return _downscale(img, w, h)


def make_landmark_stone_trolls(size=(56, 44), mode="papier"):
    """Die drei zu Stein gewordenen Trolle (Bert, Tom & Bill) auf einer Lichtung
    in den Trollhöhen: drei geduckte Felssilhouetten um eine alte Feuerstelle."""
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "farbe":
        ink = (34, 30, 26, 248)
        ink_soft = (58, 52, 46, 210)
        stone_lt = (164, 162, 152, 250)
        stone_sh = (106, 108, 102, 252)
        moss = (82, 118, 66, 220)
        ash = (78, 68, 62, 225)
    else:
        ink = (42, 34, 26, 245)
        ink_soft = (74, 62, 48, 205)
        stone_lt = (196, 188, 170, 248)
        stone_sh = (132, 122, 106, 248)
        moss = (108, 114, 78, 215)
        ash = (96, 82, 68, 220)

    lw = max(2, int(1.10 * ss))
    lw_f = max(1, int(0.82 * ss))

    # Kleine Feuerstelle / Aschekreis in der Mitte
    d.ellipse([W * 0.37, H * 0.68, W * 0.61, H * 0.82], fill=ash, outline=ink_soft, width=lw_f)
    d.line([(W * 0.43, H * 0.75), (W * 0.55, H * 0.72)], fill=ink, width=lw_f)
    d.line([(W * 0.44, H * 0.71), (W * 0.54, H * 0.77)], fill=ink, width=lw_f)

    # Drei verschieden große, geduckte Steintroll-Figuren
    trolls = [
        # (cx_frac, base_y_frac, w_frac, h_frac, lean)
        (0.24, 0.74, 0.16, 0.40,  0.04),
        (0.50, 0.64, 0.18, 0.46, -0.02),
        (0.76, 0.75, 0.17, 0.38, -0.05),
    ]
    for cx_f, by_f, wf, hf, lean in trolls:
        cx, by = W * cx_f, H * by_f
        tw, th = W * wf, H * hf
        hx, hy = cx + W * lean, by - th * 0.88
        body = [
            (cx - tw * 0.52, by),
            (cx - tw * 0.58, by - th * 0.48),
            (cx - tw * 0.36, by - th * 0.76),
            (hx - tw * 0.22, hy),
            (hx + tw * 0.22, hy + th * 0.04),
            (cx + tw * 0.44, by - th * 0.66),
            (cx + tw * 0.56, by - th * 0.34),
            (cx + tw * 0.48, by),
        ]
        shade = [
            (hx, hy), (hx + tw * 0.22, hy + th * 0.04),
            (cx + tw * 0.44, by - th * 0.66), (cx + tw * 0.56, by - th * 0.34),
            (cx + tw * 0.48, by), (cx + tw * 0.02, by),
        ]
        d.polygon(body, fill=stone_lt)
        d.polygon(shade, fill=stone_sh)
        d.ellipse([hx - tw * 0.16, hy + th * 0.12, hx + tw * 0.24, hy + th * 0.30], fill=moss)
        d.polygon(body, outline=ink, width=lw)
        d.line([(cx + tw * 0.04, hy + th * 0.10), (cx - tw * 0.04, by - th * 0.12)], fill=ink_soft, width=lw_f)

    return _downscale(img, w, h)


def make_landmark_goblin_town(size=(62, 50), mode="papier"):
    """Höhlen des Goblinkönigs (Orkstadt unter dem Hohen Pass im Nebelgebirge):
    zerklüfteter Felsenschlund in tiefem Dunkelgrau (kein Pechschwarz) mit Holzsteg & Fackelglut."""
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "nacht":
        ink = (214, 204, 182, 238)
        ink_soft = (168, 158, 140, 205)
        rock_lt = (162, 154, 136, 248)
        rock_sh = (58, 54, 52, 250)
        rock_dk = (34, 32, 34, 252)
        cave = (38, 38, 42, 246)
        cave_deep = (30, 30, 34, 248)
        wood = (138, 108, 76, 230)
        ember = (232, 136, 54, 225)
    elif mode == "farbe":
        ink = (42, 38, 36, 248)
        ink_soft = (64, 60, 58, 210)
        rock_lt = (164, 158, 148, 252)
        rock_sh = (108, 104, 102, 250)
        rock_dk = (74, 72, 74, 252)
        cave = (56, 54, 58, 244)
        cave_deep = (46, 44, 48, 246)
        wood = (118, 88, 58, 235)
        ember = (224, 126, 48, 218)
    else:
        ink = (50, 38, 28, 246)
        ink_soft = (76, 60, 46, 205)
        rock_lt = (186, 172, 150, 250)
        rock_sh = (122, 108, 92, 250)
        rock_dk = (86, 74, 62, 252)
        cave = (74, 66, 58, 242)
        cave_deep = (62, 54, 48, 244)
        wood = (128, 96, 66, 235)
        ember = (218, 128, 56, 210)

    lw = max(2, int(1.15 * ss))
    lw_f = max(1, int(0.85 * ss))

    # Zerklüfteter Nebelgebirgs-Fels um den Höhleneingang
    outer = [
        (W * 0.08, H * 0.84), (W * 0.18, H * 0.44), (W * 0.34, H * 0.24),
        (W * 0.50, H * 0.12), (W * 0.68, H * 0.26), (W * 0.84, H * 0.48),
        (W * 0.92, H * 0.84),
    ]
    east_sh = [
        (W * 0.50, H * 0.12), (W * 0.68, H * 0.26), (W * 0.84, H * 0.48),
        (W * 0.92, H * 0.84), (W * 0.52, H * 0.84), (W * 0.54, H * 0.42),
    ]
    d.polygon(outer, fill=rock_lt)
    d.polygon(east_sh, fill=rock_sh)
    d.polygon([(W * 0.54, H * 0.42), (W * 0.84, H * 0.48), (W * 0.92, H * 0.84), (W * 0.62, H * 0.84)], fill=rock_dk)
    d.line(outer, fill=ink, width=lw, joint="curve")
    d.line([(W * 0.50, H * 0.12), (W * 0.54, H * 0.38)], fill=ink, width=lw)

    # Gezackter dunkelgrauer Höhlenschlund (Goblin-Gate) + innere Tiefe
    mouth = [
        (W * 0.34, H * 0.84), (W * 0.36, H * 0.58), (W * 0.45, H * 0.49),
        (W * 0.51, H * 0.53), (W * 0.59, H * 0.48), (W * 0.64, H * 0.60),
        (W * 0.66, H * 0.84),
    ]
    d.polygon(mouth, fill=cave, outline=ink, width=lw)
    inner_mouth = [
        (W * 0.40, H * 0.84), (W * 0.42, H * 0.63), (W * 0.50, H * 0.56),
        (W * 0.58, H * 0.62), (W * 0.60, H * 0.84),
    ]
    d.polygon(inner_mouth, fill=cave_deep)
    # Grobes Ork-Holzgerüst & dezenter glimmender Fackelschein
    d.line([(W * 0.28, H * 0.82), (W * 0.43, H * 0.70), (W * 0.65, H * 0.73), (W * 0.76, H * 0.84)], fill=wood, width=max(2, int(1.2 * ss)))
    d.line([(W * 0.43, H * 0.70), (W * 0.41, H * 0.84)], fill=ink_soft, width=lw_f)
    d.line([(W * 0.62, H * 0.72), (W * 0.64, H * 0.84)], fill=ink_soft, width=lw_f)
    d.ellipse([W * 0.475, H * 0.64, W * 0.535, H * 0.70], fill=ember)
    return _downscale(img, w, h)


def make_landmark_carrock(size=(54, 48), mode="papier"):
    """Die Felsenklippe (The Carrock): steiler einsamer Felszacken mitten im Anduin
    mit gehauenen Steinstufen und zarten Wasserwellen am Fuß."""
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "farbe":
        ink = (36, 30, 26, 248)
        ink_soft = (64, 56, 48, 210)
        rock_lt = (182, 174, 158, 252)
        rock_sh = (114, 108, 100, 252)
        rock_dk = (74, 70, 68, 255)
        wave = (96, 146, 174, 195)
    else:
        ink = (46, 34, 24, 245)
        ink_soft = (78, 60, 44, 205)
        rock_lt = (210, 196, 170, 250)
        rock_sh = (138, 120, 96, 250)
        rock_dk = (92, 76, 58, 252)
        wave = (116, 148, 156, 185)

    lw = max(2, int(1.18 * ss))
    lw_f = max(1, int(0.82 * ss))

    # Zarte Wasserwellen um den Fuß der Flussinsel
    for y_w, x0_w, x1_w in ((0.81, 0.14, 0.86), (0.87, 0.24, 0.76)):
        d.line([(W * x0_w, H * y_w), (W * 0.50, H * (y_w + 0.025)), (W * x1_w, H * y_w)], fill=wave, width=lw_f, joint="curve")

    # Steiler, schroffer Felsklotz mit flachem Gipfelplateau
    rock = [
        (W * 0.22, H * 0.80), (W * 0.30, H * 0.44), (W * 0.41, H * 0.18),
        (W * 0.57, H * 0.16), (W * 0.69, H * 0.42), (W * 0.78, H * 0.80),
    ]
    sh_poly = [
        (W * 0.52, H * 0.165), (W * 0.57, H * 0.16), (W * 0.69, H * 0.42),
        (W * 0.78, H * 0.80), (W * 0.50, H * 0.80), (W * 0.53, H * 0.45),
    ]
    dk_poly = [
        (W * 0.57, H * 0.16), (W * 0.69, H * 0.42), (W * 0.78, H * 0.80), (W * 0.64, H * 0.80),
    ]
    d.polygon(rock, fill=rock_lt)
    d.polygon(sh_poly, fill=rock_sh)
    d.polygon(dk_poly, fill=rock_dk)
    d.polygon(rock, outline=ink, width=lw)
    d.line([(W * 0.52, H * 0.165), (W * 0.53, H * 0.45), (W * 0.50, H * 0.80)], fill=ink, width=lw_f)
    # Eingehauene Stufen & Felsrisse an der Westflanke
    for sy in (0.34, 0.44, 0.54, 0.64):
        sx = W * (0.40 - (sy - 0.34) * 0.14)
        d.line([(sx, H * sy), (sx + W * 0.07, H * (sy + 0.025))], fill=ink_soft, width=lw_f)
    return _downscale(img, w, h)


def make_rock(variant=0, size=(22, 14), mode="papier"):
    """Kleine Felsbrocken & Geröllgruppe für Gebirgsränder (nur Stufe 4)."""
    rng = random.Random(8900 + variant * 53)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    light_c = (188, 174, 152, 215) if mode == "papier" else (146, 150, 156, 220)
    shade_c = (112, 94, 74, 215) if mode == "papier" else (86, 92, 100, 220)
    ink = (64, 48, 34, 210) if mode == "papier" else (40, 44, 52, 215)
    lw = max(1, int(0.85 * ss))

    for cx, by, rw, rh in ((W * 0.42, H * 0.84, W * 0.28, H * 0.56), (W * 0.72, H * 0.88, W * 0.18, H * 0.36)):
        p_top = (cx + rng.uniform(-rw * 0.25, rw * 0.15), by - rh)
        p_l = (cx - rw, by)
        p_r = (cx + rw, by)
        p_m = (cx + rw * 0.18, by)
        d.polygon([p_l, (cx - rw * 0.6, by - rh * 0.72), p_top, p_m], fill=light_c)
        d.polygon([p_top, (cx + rw * 0.7, by - rh * 0.55), p_r, p_m], fill=shade_c)
        d.line([p_l, (cx - rw * 0.6, by - rh * 0.72), p_top, (cx + rw * 0.7, by - rh * 0.55), p_r], fill=ink, width=lw)
    return _downscale(img, w, h)


def _to_nacht_engraving(img):
    """Wandelt ein Papier-Sprite in warmen Kupferstich für dunklen Nachtgrund um."""
    import numpy as np
    arr = np.array(img, dtype=np.float32)
    a = arr[:, :, 3]
    vis = a > 2.0
    if not np.any(vis):
        return img
    rgb = arr[:, :, :3]
    mx = rgb.max(axis=2)
    mn = rgb.min(axis=2)
    lum = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]) / 255.0
    sat = np.where(mx > 1e-3, (mx - mn) / np.maximum(1.0, mx), 0.0)

    out = rgb.copy()
    dark_ink = vis & (lum < 0.34) & (sat < 0.42)
    if np.any(dark_ink):
        t = np.clip((0.34 - lum[dark_ink]) / 0.34, 0.0, 1.0)
        out[dark_ink, 0] = 152.0 + 66.0 * t
        out[dark_ink, 1] = 144.0 + 62.0 * t
        out[dark_ink, 2] = 128.0 + 54.0 * t

    bright_paper = vis & (lum > 0.62) & (sat < 0.24)
    if np.any(bright_paper):
        out[bright_paper, 0] = 96.0 + (rgb[bright_paper, 0] - 160.0) * 0.28
        out[bright_paper, 1] = 90.0 + (rgb[bright_paper, 1] - 160.0) * 0.28
        out[bright_paper, 2] = 78.0 + (rgb[bright_paper, 2] - 160.0) * 0.26

    mid = vis & (~dark_ink) & (~bright_paper)
    if np.any(mid):
        scale_c = np.where(sat[mid] >= 0.24, 0.66, 0.56)[:, None]
        out[mid] = rgb[mid] * scale_c + 16.0

    arr[:, :, :3] = np.clip(out, 0.0, 255.0)
    return Image.fromarray(arr.astype(np.uint8))


def build_symbol_bank(mode="papier"):
    """Erzeugt alle Symbol-Varianten einmalig im Speicher (für 'papier', 'farbe' oder 'nacht')."""
    if mode == "nacht":
        nacht_mtn = {
            "ink": (224, 214, 190, 245), "ink_soft": (184, 174, 152, 205), "ink_faint": (140, 132, 116, 150),
            "light": (176, 166, 144, 255), "shade": (58, 54, 52, 252), "dark": (26, 24, 26, 255),
            "snow": (228, 232, 236, 255),
        }
        nacht_round = {
            "ink": (212, 202, 178, 240), "ink_soft": (172, 162, 142, 198), "ink_faint": (132, 124, 110, 145),
            "light": (154, 146, 126, 255), "shade": (52, 48, 44, 250), "dark": (26, 24, 22, 252),
            "snow": (222, 226, 230, 255),
        }
        nacht_mordor = {
            "ink": (206, 168, 146, 240), "ink_soft": (166, 128, 112, 210), "ink_faint": (122, 92, 84, 165),
            "light": (118, 88, 80, 255), "shade": (44, 30, 32, 254), "dark": (20, 14, 16, 255),
        }
        nacht_volcano = {
            "ink": (218, 176, 146, 245), "ink_soft": (178, 134, 112, 215), "ink_faint": (136, 94, 78, 175),
            "light": (118, 84, 74, 255), "shade": (42, 28, 30, 255), "dark": (20, 14, 14, 255),
            "fiery": True,
        }
        return {
            "mtn_sharp":   [make_mountain(i, shape="sharp", size=(108, 72), palette=nacht_mtn) for i in range(8)],
            "mtn_round":   [make_mountain(i, shape="round", size=(106, 62), palette=nacht_round) for i in range(8)],
            "mtn_crag":    [make_mountain(i, shape="crag",  size=(106, 68), palette=nacht_mtn) for i in range(8)],
            "mtn_snow":    [make_mountain(i, shape="sharp" if i % 3 != 2 else "crag", snow=True, size=(120, 78), palette=nacht_mtn) for i in range(8)],
            "mtn_mordor":    [make_mountain(i, shape="sharp" if i % 2 == 0 else "crag", size=(122, 78), palette=nacht_mordor) for i in range(8)],
            "mtn_volcano":   [make_mount_doom(size=(164, 114), mode="nacht", palette=nacht_volcano)],
            "mtn_erebor":    [make_erebor_mountain(size=(188, 126), palette=nacht_mtn)],
            "mtn_caradhras": [make_caradhras_mountain(size=(144, 98), palette=nacht_mtn)],
            "mtn_gundabad":  [make_gundabad_mountain(size=(170, 116), mode="nacht")],
            "hill":          [make_hill(i, size=(68, 26), mode="nacht") for i in range(8)],
            "tree_leaf":     [make_tree_leaf(i, size=(28, 32), light_col=(74, 96, 68, 238), dark_col=(36, 52, 38, 246), ink_col=(204, 198, 174, 232)) for i in range(10)],
            "tree_pine":     [make_tree_pine(i, size=(24, 36), light_col=(54, 78, 64, 240), dark_col=(26, 40, 34, 248), ink_col=(196, 194, 172, 228)) for i in range(10)],
            "tree_pine_snow": [make_tree_pine_snow(i, size=(24, 36), light_col=(56, 74, 68, 242), dark_col=(28, 38, 36, 250), snow_col=(214, 222, 228, 248), ink_col=(198, 198, 180, 230)) for i in range(10)],
            "tree_ancient":  [make_tree_ancient(i, size=(48, 56), light_col=(58, 86, 60, 244), dark_col=(24, 42, 30, 250), ink_col=(208, 200, 176, 235)) for i in range(12)],
            "tree_mallorn":  [make_tree_leaf(i, size=(30, 34), light_col=(188, 156, 76, 246), dark_col=(114, 88, 38, 248), ink_col=(236, 214, 148, 240)) for i in range(8)],
            "tree_mirkwood": [make_tree_pine(i, size=(25, 40), light_col=(42, 54, 48, 246), dark_col=(18, 24, 22, 252), ink_col=(172, 174, 162, 218)) for i in range(8)],
            "spiderweb":     [_to_nacht_engraving(make_spiderweb(i, size=(44, 44))) for i in range(4)],
            "tree_jungle":   [make_tree_jungle(i, size=(30, 30), light_col=(62, 92, 58, 240), dark_col=(28, 48, 32, 248), ink_col=(194, 188, 162, 228)) for i in range(8)],
            "marsh":         [make_marsh(i, size=(38, 22), mode="nacht") for i in range(6)],
            "marsh_fallen":  [_to_nacht_engraving(make_marsh_fallen(i, size=(44, 32), mode="papier")) for i in range(8)],
            "dune":          [make_dune(i, size=(62, 22), mode="nacht") for i in range(6)],
            "mordor_pit":    [_to_nacht_engraving(make_mordor_pit(i, size=(46, 30), mode="papier")) for i in range(6)],
            "mordor_crack":  [_to_nacht_engraving(make_mordor_crack(i, size=(54, 28), mode="papier")) for i in range(6)],
            "orc_camp":      [_to_nacht_engraving(make_orc_camp(i, size=(48, 34), mode="papier")) for i in range(6)],
            "dead_tree":     [_to_nacht_engraving(make_dead_tree(i, size=(28, 36), mode="papier")) for i in range(6)],
            "village":     [_to_nacht_engraving(make_village(i, mode="papier")) for i in range(6)],
            "field_patch": [_to_nacht_engraving(make_field_patch(i, mode="papier")) for i in range(6)],
            "bush":        [_to_nacht_engraving(make_bush(i, mode="papier")) for i in range(6)],
            "grass":       [_to_nacht_engraving(make_grass(i, mode="papier")) for i in range(6)],
            "rock":        [_to_nacht_engraving(make_rock(i, mode="papier")) for i in range(6)],
            "landmark_beorns_house": [_to_nacht_engraving(make_landmark_beorns_house(mode="papier"))],
            "landmark_stone_trolls": [_to_nacht_engraving(make_landmark_stone_trolls(mode="papier"))],
            "landmark_goblin_town":  [make_landmark_goblin_town(mode="nacht")],
            "landmark_carrock":      [_to_nacht_engraving(make_landmark_carrock(mode="papier"))],
        }

    if mode != "farbe":
        mordor_paper = {
            "light": (144, 130, 120, 255), "shade": (82, 68, 60, 250), "dark": (56, 44, 38, 255),
        }
        return {
            # 3 Bergformen x 8 Varianten + Schnee (8) + Mordor (8) + Vulkan (Paket B.1)
            "mtn_sharp":   [make_mountain(i, shape="sharp", size=(108, 72)) for i in range(8)],
            "mtn_round":   [make_mountain(i, shape="round", size=(106, 62)) for i in range(8)],
            "mtn_crag":    [make_mountain(i, shape="crag",  size=(106, 68)) for i in range(8)],
            "mtn_snow":    [make_mountain(i, shape="sharp" if i % 3 != 2 else "crag", snow=True, size=(120, 78)) for i in range(8)],
            "mtn_mordor":    [make_mountain(i, shape="sharp" if i % 2 == 0 else "crag", size=(118, 76), palette=mordor_paper) for i in range(8)],
            "mtn_volcano":   [make_mount_doom(size=(164, 114), mode="papier", palette=mordor_paper)],
            "mtn_erebor":    [make_erebor_mountain(size=(188, 126))],
            "mtn_caradhras": [make_caradhras_mountain(size=(144, 98))],
            "mtn_gundabad":  [make_gundabad_mountain(size=(170, 116), mode="papier")],
            "hill":          [make_hill(i, size=(68, 26)) for i in range(8)],
            # Abwechslungsreiche Wälder (8–10 Varianten)
            "tree_leaf":     [make_tree_leaf(i, size=(28, 32)) for i in range(10)],
            "tree_pine":     [make_tree_pine(i, size=(24, 36)) for i in range(10)],
            "tree_pine_snow": [make_tree_pine_snow(i, size=(24, 36), light_col=(118, 118, 98, 245), dark_col=(66, 60, 48, 250), snow_col=(240, 238, 230, 250), ink_col=INK) for i in range(10)],
            "tree_ancient":  [make_tree_ancient(i, size=(48, 56)) for i in range(12)],
            "tree_mallorn":  [make_tree_leaf(i, size=(28, 34)) for i in range(8)],
            "tree_mirkwood": [make_tree_pine(i, size=(25, 38)) for i in range(8)],
            "tree_jungle":   [make_tree_jungle(i, size=(30, 30)) for i in range(8)],
            "marsh":         [make_marsh(i, size=(38, 22)) for i in range(6)],
            "marsh_fallen":  [make_marsh_fallen(i, size=(44, 32), mode="papier") for i in range(8)],
            "dune":          [make_dune(i, size=(62, 22)) for i in range(6)],
            # Mordor-Spezialdetails (Aschegruben, Bodenrisse, Orklager, verdorrte Stümpfe)
            "mordor_pit":    [make_mordor_pit(i, size=(46, 30), mode="papier") for i in range(6)],
            "mordor_crack":  [make_mordor_crack(i, size=(54, 28), mode="papier") for i in range(6)],
            "orc_camp":      [make_orc_camp(i, size=(48, 34), mode="papier") for i in range(6)],
            "dead_tree":     [make_dead_tree(i, size=(28, 36), mode="papier") for i in range(6)],
            # Detail-Symbole (Stufe 3 / 4)
            "village":     [make_village(i, mode="papier") for i in range(6)],
            "field_patch": [make_field_patch(i, mode="papier") for i in range(6)],
            "bush":        [make_bush(i, mode="papier") for i in range(6)],
            "grass":       [make_grass(i, mode="papier") for i in range(6)],
            "rock":        [make_rock(i, mode="papier") for i in range(6)],
            "landmark_beorns_house": [make_landmark_beorns_house(mode="papier")],
            "landmark_stone_trolls": [make_landmark_stone_trolls(mode="papier")],
            "landmark_goblin_town":  [make_landmark_goblin_town(mode="papier")],
            "landmark_carrock":      [make_landmark_carrock(mode="papier")],
        }

    # --- Tolkien-Farb-Atlas-Stil ---
    grey_mtn = {
        "ink": (42, 38, 36, 255), "ink_soft": (58, 54, 50, 220), "ink_faint": (82, 76, 72, 160),
        "light": (182, 176, 162, 255), "shade": (114, 112, 108, 248), "dark": (72, 70, 72, 255),
        "snow": (246, 248, 252, 255),
    }
    round_mtn = {
        "ink": (44, 42, 38, 255), "ink_soft": (62, 58, 54, 215), "ink_faint": (86, 82, 78, 155),
        "light": (174, 170, 154, 255), "shade": (112, 110, 102, 246), "dark": (74, 72, 68, 252),
        "snow": (244, 246, 250, 255),
    }
    mordor_mtn = {
        "ink": (22, 18, 20, 255), "ink_soft": (38, 30, 32, 230), "ink_faint": (64, 52, 52, 175),
        "light": (86, 76, 76, 255), "shade": (48, 40, 42, 252), "dark": (28, 22, 24, 255),
    }
    volcano_pal = {
        "ink": (24, 16, 16, 255), "ink_soft": (46, 28, 26, 235), "ink_faint": (76, 44, 38, 185),
        "light": (78, 62, 58, 255), "shade": (42, 32, 32, 255), "dark": (24, 18, 18, 255),
        "fiery": True,
    }
    return {
        "mtn_sharp":   [make_mountain(i, shape="sharp", size=(108, 72), palette=grey_mtn) for i in range(8)],
        "mtn_round":   [make_mountain(i, shape="round", size=(106, 62), palette=round_mtn) for i in range(8)],
        "mtn_crag":    [make_mountain(i, shape="crag",  size=(106, 68), palette=grey_mtn) for i in range(8)],
        "mtn_snow":    [make_mountain(i, shape="sharp" if i % 3 != 2 else "crag", snow=True, size=(120, 78), palette=grey_mtn) for i in range(8)],
        "mtn_mordor":    [make_mountain(i, shape="sharp" if i % 2 == 0 else "crag", size=(122, 78), palette=mordor_mtn) for i in range(8)],
        "mtn_volcano":   [make_mount_doom(size=(164, 114), mode="farbe", palette=mordor_mtn)],
        "mtn_erebor":    [make_erebor_mountain(size=(188, 126), palette=grey_mtn)],
        "mtn_caradhras": [make_caradhras_mountain(size=(144, 98), palette=grey_mtn)],
        "mtn_gundabad":  [make_gundabad_mountain(size=(170, 116), mode="farbe")],
        "hill":          [make_hill(i, size=(68, 26)) for i in range(8)],
        "tree_leaf":     [make_tree_leaf(i, size=(28, 32), light_col=(118, 158, 86, 248), dark_col=(56, 94, 48, 248), ink_col=(28, 44, 24, 255)) for i in range(10)],
        "tree_pine":     [make_tree_pine(i, size=(24, 36), light_col=(74, 114, 72, 248), dark_col=(36, 66, 42, 252), ink_col=(20, 36, 24, 255)) for i in range(10)],
        "tree_pine_snow": [make_tree_pine_snow(i, size=(24, 36), light_col=(72, 108, 76, 248), dark_col=(34, 62, 46, 252), snow_col=(244, 248, 252, 252), ink_col=(24, 38, 32, 255)) for i in range(10)],
        "tree_ancient":  [make_tree_ancient(i, size=(48, 56), light_col=(74, 126, 64, 252), dark_col=(28, 66, 36, 255), ink_col=(18, 34, 20, 255)) for i in range(12)],
        "tree_mallorn":  [make_tree_leaf(i, size=(30, 34), light_col=(226, 186, 72, 252), dark_col=(168, 122, 38, 252), ink_col=(76, 54, 22, 255)) for i in range(8)],
        "tree_mirkwood": [make_tree_pine(i, size=(25, 40), light_col=(44, 62, 48, 252), dark_col=(18, 28, 24, 255), ink_col=(10, 14, 14, 255)) for i in range(8)],
        "spiderweb":     [make_spiderweb(i, size=(44, 44)) for i in range(4)],
        "tree_jungle":   [make_tree_jungle(i, size=(30, 30), light_col=(82, 138, 72, 248), dark_col=(38, 78, 42, 250), ink_col=(22, 42, 24, 255)) for i in range(8)],
        "marsh":         [make_marsh(i, size=(38, 22)) for i in range(6)],
        "marsh_fallen":  [make_marsh_fallen(i, size=(44, 32), mode="farbe") for i in range(8)],
        "dune":          [make_dune(i, size=(62, 22)) for i in range(6)],
        "mordor_pit":    [make_mordor_pit(i, size=(46, 30), mode="farbe") for i in range(6)],
        "mordor_crack":  [make_mordor_crack(i, size=(54, 28), mode="farbe") for i in range(6)],
        "orc_camp":      [make_orc_camp(i, size=(48, 34), mode="farbe") for i in range(6)],
        "dead_tree":     [make_dead_tree(i, size=(28, 36), mode="farbe") for i in range(6)],
        "village":       [make_village(i, mode="farbe") for i in range(6)],
        "field_patch":   [make_field_patch(i, mode="farbe") for i in range(6)],
        "bush":          [make_bush(i, mode="farbe") for i in range(6)],
        "grass":         [make_grass(i, mode="farbe") for i in range(6)],
        "rock":          [make_rock(i, mode="farbe") for i in range(6)],
        "landmark_beorns_house": [make_landmark_beorns_house(mode="farbe")],
        "landmark_stone_trolls": [make_landmark_stone_trolls(mode="farbe")],
        "landmark_goblin_town":  [make_landmark_goblin_town(mode="farbe")],
        "landmark_carrock":      [make_landmark_carrock(mode="farbe")],
    }
