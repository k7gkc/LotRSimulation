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


def make_erebor_mountain(size=(164, 114), palette=None):
    """Erebor (Einsamer Berg): direkt in die Karte gezeichneter alleinstehender Massiv-Gipfel
    im selben Tusche-/Aquarell-Stil mit zwei mächtigen Schultern, Schneekrone und Zwergentor.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pal = palette or {}
    ink_col = pal.get("ink", INK)
    ink_soft = pal.get("ink_soft", INK_SOFT)
    ink_faint = pal.get("ink_faint", INK_FAINT)
    light_col = pal.get("light", (222, 206, 174, 255))
    shade_col = pal.get("shade", (134, 116, 94, 248))
    dark_col = pal.get("dark", (88, 72, 58, 255))
    snow_col = pal.get("snow", (246, 243, 234, 255))
    snow_sh = pal.get("snow_sh", (212, 210, 206, 255))

    by = H * 0.90
    cx = W * 0.50
    py = H * 0.08

    # West- und Ost-Ausläufer (solitäre Silhouette des Einsamen Bergs)
    w_arm = [(W * 0.04, by), (W * 0.19, H * 0.54), (W * 0.27, H * 0.42), (W * 0.36, H * 0.52), (W * 0.42, by)]
    e_arm = [(W * 0.58, by), (W * 0.64, H * 0.50), (W * 0.74, H * 0.40), (W * 0.82, H * 0.54), (W * 0.96, by)]
    d.polygon(w_arm, fill=light_col)
    d.polygon([(W * 0.27, H * 0.42), (W * 0.36, H * 0.52), (W * 0.42, by), (W * 0.28, by)], fill=shade_col)
    d.polygon(e_arm, fill=shade_col)
    d.polygon([(W * 0.74, H * 0.40), (W * 0.82, H * 0.54), (W * 0.96, by), (W * 0.76, by)], fill=dark_col)
    d.line(w_arm[:4], fill=ink_col, width=max(2, int(1.5 * ss)), joint="curve")
    d.line(e_arm[1:], fill=ink_col, width=max(2, int(1.5 * ss)), joint="curve")

    # Hauptmassiv
    w_slope = [(W * 0.14, by), (W * 0.28, H * 0.54), (W * 0.39, H * 0.28), (cx, py)]
    e_slope = [(cx, py), (W * 0.62, H * 0.28), (W * 0.73, H * 0.54), (W * 0.86, by)]
    ridge = [(cx, py), (W * 0.51, H * 0.35), (W * 0.49, H * 0.64), (W * 0.52, by * 0.98)]

    d.polygon(w_slope + ridge[1:] + [(W * 0.28, by)], fill=light_col)
    d.polygon(e_slope + [(W * 0.68, by)] + list(reversed(ridge[1:])), fill=shade_col)
    d.polygon([(cx, py), e_slope[1], (W * 0.76, by * 0.95), ridge[3], ridge[2], ridge[1]], fill=dark_col)

    # Schneekrone auf Hauptgipfel & Schultern
    d.polygon([
        (W * 0.37, H * 0.34), (cx, py), (W * 0.63, H * 0.33),
        (W * 0.57, H * 0.38), (W * 0.51, H * 0.33), (W * 0.44, H * 0.39),
    ], fill=snow_col)
    d.polygon([(cx, py), (W * 0.63, H * 0.33), (W * 0.57, H * 0.38), (W * 0.51, H * 0.34)], fill=snow_sh)
    d.polygon([(W * 0.22, H * 0.49), (W * 0.27, H * 0.42), (W * 0.32, H * 0.48)], fill=snow_col)
    d.polygon([(W * 0.69, H * 0.47), (W * 0.74, H * 0.40), (W * 0.79, H * 0.48)], fill=snow_sh)

    # Feine kartografische Schraffur an der Ostflanke
    for k in range(6):
        f = 0.20 + k * 0.13
        sx = cx + (W * 0.52 - cx) * f
        sy = py + (by - py) * f
        d.line([(sx, sy), (sx + W * (0.09 + 0.04 * (k % 2)), sy + H * 0.09)], fill=ink_soft, width=max(1, int(1.0 * ss)))
    for k in range(4):
        f = 0.28 + k * 0.16
        sx = cx - W * 0.08 * f
        sy = py + (by - py) * f
        d.line([(sx, sy), (sx - W * 0.06, sy + H * 0.08)], fill=ink_faint, width=max(1, int(0.85 * ss)))

    d.line(w_slope + e_slope[1:], fill=ink_col, width=max(2, int(1.85 * ss)), joint="curve")
    d.line(ridge, fill=ink_col, width=max(2, int(1.35 * ss)), joint="curve")

    # Dezent in den Fuß des Bergs gehauenes Zwergentor
    gw, gh = W * 0.055, H * 0.11
    gx0, gy0 = cx - gw * 0.5, by - gh
    d.rounded_rectangle([gx0, gy0, gx0 + gw, by], radius=int(gw * 0.45), fill=(36, 28, 22, 235), outline=(168, 134, 72, 240), width=max(1, int(1.1 * ss)))

    return _downscale(img, w, h)


def make_caradhras_mountain(size=(152, 108), palette=None):
    """Caradhras (Rothorn): schroffer, hoch aufragender Schneeberg im Nebelgebirge,
    organisch in den Kartenstil gezeichnet.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pal = palette or {}
    ink_col = pal.get("ink", INK)
    ink_soft = pal.get("ink_soft", INK_SOFT)
    light_col = pal.get("light", (206, 186, 166, 255))
    shade_col = pal.get("shade", (120, 104, 96, 250))
    dark_col = pal.get("dark", (76, 64, 62, 255))
    snow_col = pal.get("snow", (248, 250, 255, 255))
    snow_sh = pal.get("snow_sh", (204, 214, 226, 255))

    by = H * 0.90
    cx = W * 0.48
    py = H * 0.06

    # Zwei schroffe Nebenzacken + mächtiges Rothorn in der Mitte
    outline = [
        (W * 0.06, by), (W * 0.20, H * 0.48), (W * 0.27, H * 0.34), (W * 0.34, H * 0.42),
        (cx, py),
        (W * 0.62, H * 0.38), (W * 0.72, H * 0.30), (W * 0.80, H * 0.48), (W * 0.94, by),
    ]
    ridge = [(cx, py), (W * 0.51, H * 0.36), (W * 0.47, H * 0.64), (W * 0.52, by * 0.98)]

    d.polygon(outline, fill=light_col)
    d.polygon([(cx, py), (W * 0.62, H * 0.38), (W * 0.72, H * 0.30), (W * 0.80, H * 0.48), (W * 0.94, by),
               ridge[3], ridge[2], ridge[1]], fill=shade_col)
    d.polygon([(W * 0.72, H * 0.30), (W * 0.80, H * 0.48), (W * 0.94, by), (W * 0.70, by)], fill=dark_col)

    # Dichter alpiner Schneemantel über alle drei Zacken
    snow_poly = [
        (W * 0.19, H * 0.50), (W * 0.27, H * 0.34), (W * 0.34, H * 0.42), (cx, py),
        (W * 0.62, H * 0.38), (W * 0.72, H * 0.30), (W * 0.79, H * 0.47),
        (W * 0.68, H * 0.44), (W * 0.57, H * 0.50), (W * 0.50, H * 0.41),
        (W * 0.39, H * 0.52), (W * 0.29, H * 0.46),
    ]
    d.polygon(snow_poly, fill=snow_col)
    d.polygon([(cx, py), (W * 0.62, H * 0.38), (W * 0.72, H * 0.30), (W * 0.79, H * 0.47),
               (W * 0.68, H * 0.44), (W * 0.57, H * 0.50), (W * 0.51, H * 0.36)], fill=snow_sh)

    # Schroffe Felsschraffur am Fuß
    for k in range(5):
        f = 0.34 + k * 0.12
        sx = cx + (W * 0.52 - cx) * f
        sy = py + (by - py) * f
        d.line([(sx, sy), (sx + W * 0.10, sy + H * 0.08)], fill=ink_soft, width=max(1, int(1.0 * ss)))

    d.line(outline, fill=ink_col, width=max(2, int(1.8 * ss)), joint="curve")
    d.line(ridge, fill=ink_col, width=max(2, int(1.35 * ss)), joint="curve")
    return _downscale(img, w, h)


def make_gundabad_mountain(size=(162, 114), mode="papier"):
    """Berg Gundabad: düsterer, schroffer dunkelgrauer Dreizack-Berg am Treffpunkt von
    Nebel- und Graugebirge – uralte Erweckungshalle der Zwerge, im Ringkrieg Ork-Festung.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if mode == "farbe":
        ink_col = (20, 22, 26, 255)
        ink_soft = (34, 38, 44, 232)
        light_col = (106, 110, 118, 255)
        shade_col = (62, 66, 74, 252)
        dark_col = (34, 38, 44, 255)
        snow_col = (218, 226, 234, 240)
    else:
        ink_col = (34, 32, 32, 255)
        ink_soft = (54, 50, 48, 225)
        light_col = (132, 128, 124, 255)
        shade_col = (84, 80, 78, 250)
        dark_col = (52, 48, 48, 255)
        snow_col = (224, 222, 214, 230)

    by = H * 0.90
    cx = W * 0.50
    py = H * 0.06

    # Mächtiger dunkelgrauer Dreizack-Gipfel mit gespaltener Mittelkrone ("Cloven Spire")
    outline = [
        (W * 0.05, by), (W * 0.16, H * 0.52), (W * 0.24, H * 0.26), (W * 0.34, H * 0.44),
        (W * 0.45, H * 0.12), (W * 0.49, H * 0.19), (W * 0.54, py),
        (W * 0.65, H * 0.42), (W * 0.76, H * 0.24), (W * 0.84, H * 0.52), (W * 0.95, by),
    ]
    ridge = [(W * 0.54, py), (W * 0.52, H * 0.38), (W * 0.55, H * 0.66), (W * 0.51, by * 0.98)]

    d.polygon(outline, fill=light_col)
    # Schattenseite rechts + tiefe Felsschluchten
    d.polygon([
        (W * 0.54, py), (W * 0.65, H * 0.42), (W * 0.76, H * 0.24), (W * 0.84, H * 0.52),
        (W * 0.95, by), ridge[3], ridge[2], ridge[1],
    ], fill=shade_col)
    d.polygon([
        (W * 0.76, H * 0.24), (W * 0.84, H * 0.52), (W * 0.95, by), (W * 0.72, by),
    ], fill=dark_col)
    # Schattenfacette am linken Zacken
    d.polygon([(W * 0.24, H * 0.26), (W * 0.34, H * 0.44), (W * 0.32, by), (W * 0.24, by)], fill=shade_col)

    # Karge, kalte Frost-/Schneestreifen nur auf den obersten Kämmen
    for sp_poly in (
        [(W * 0.42, H * 0.24), (W * 0.45, H * 0.12), (W * 0.49, H * 0.19), (W * 0.54, py), (W * 0.58, H * 0.22), (W * 0.51, H * 0.28), (W * 0.46, H * 0.22)],
        [(W * 0.21, H * 0.37), (W * 0.24, H * 0.26), (W * 0.28, H * 0.35), (W * 0.24, H * 0.36)],
        [(W * 0.73, H * 0.35), (W * 0.76, H * 0.24), (W * 0.79, H * 0.35), (W * 0.75, H * 0.34)],
    ):
        d.polygon(sp_poly, fill=snow_col)

    # Steile dunkle Felsschraffur
    for k in range(6):
        f = 0.24 + k * 0.11
        sx = W * 0.53
        sy = py + (by - py) * f
        d.line([(sx, sy), (sx + W * (0.10 + 0.03 * (k % 2)), sy + H * 0.08)], fill=ink_soft, width=max(1, int(1.0 * ss)))

    d.line(outline, fill=ink_col, width=max(2, int(1.85 * ss)), joint="curve")
    d.line(ridge, fill=ink_col, width=max(2, int(1.35 * ss)), joint="curve")

    # Düsteres, eisenbeschlagenes Bergtor am Fuß des Gundabad
    gw, gh = W * 0.075, H * 0.13
    gx0, gy0 = cx - gw * 0.5, by - gh
    d.polygon([
        (gx0 - W * 0.015, by), (gx0, gy0 + gh * 0.25), (cx, gy0),
        (gx0 + gw, gy0 + gh * 0.25), (gx0 + gw + W * 0.015, by),
    ], fill=(22, 20, 24, 248), outline=(92, 96, 106, 240), width=max(1, int(1.15 * ss)))

    return _downscale(img, w, h)


def make_hill(variant=0, size=(72, 28)):
    """Sehr dezente, flache Hügel-Bögen im Stil von flatmap.dds."""
    rng = random.Random(2100 + variant * 41)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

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
                    fill=(102, 82, 60, 120),
                    width=max(1, int(0.95 * ss)),
                )
        d.line(pts, fill=(82, 62, 44, 185), width=max(1, int(1.35 * ss)), joint="curve")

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


def make_marsh(variant=0, size=(38, 22)):
    """Sumpf-Signatur: feine Schilfbüschel über kurzem horizontalen Wasserstrich."""
    rng = random.Random(6100 + variant * 29)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    y0 = H * 0.72
    d.line([(W * 0.14, y0), (W * 0.86, y0)], fill=INK_SOFT, width=int(1.1 * ss))
    d.line([(W * 0.26, y0 + ss * 3), (W * 0.74, y0 + ss * 3)], fill=INK_FAINT, width=int(0.9 * ss))

    blades = [(-0.22, -0.45), (-0.09, -0.58), (0.02, -0.62), (0.14, -0.52), (0.24, -0.40)]
    for bx, bh in blades:
        if rng.random() < 0.18:
            continue
        sx = W * (0.5 + bx * 0.85)
        ex = sx + W * bx * 0.45
        ey = y0 + H * bh * rng.uniform(0.8, 1.1)
        d.line([(sx, y0), (ex, ey)], fill=INK, width=int(1.1 * ss))

    return _downscale(img, w, h)


def make_dune(variant=0, size=(64, 22)):
    """Zarte Wüstendünen-Welle mit leichter Punktierung."""
    rng = random.Random(7100 + variant * 31)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pts = []
    for i in range(17):
        t = i / 16
        x = W * (0.08 + 0.84 * t)
        y = H * (0.68 - 0.34 * math.sin(math.pi * t) ** 1.2 + 0.08 * math.sin(2 * math.pi * t + variant))
        pts.append((x, y))
    d.line(pts, fill=INK_FAINT, width=int(1.2 * ss))
    for _ in range(8):
        dx = rng.uniform(W * 0.22, W * 0.78)
        dy = rng.uniform(H * 0.56, H * 0.84)
        d.ellipse([dx - ss, dy - ss, dx + ss, dy + ss], fill=INK_FAINT)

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


def build_symbol_bank(mode="papier"):
    """Erzeugt alle Symbol-Varianten einmalig im Speicher (für 'papier' oder 'farbe')."""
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
            "mtn_volcano":   [make_mountain(99, shape="sharp", volcano=True, size=(136, 92), palette=mordor_paper)],
            "mtn_erebor":    [make_erebor_mountain(size=(164, 114))],
            "mtn_caradhras": [make_caradhras_mountain(size=(152, 108))],
            "mtn_gundabad":  [make_gundabad_mountain(size=(162, 114), mode="papier")],
            "hill":          [make_hill(i, size=(68, 26)) for i in range(8)],
            # Abwechslungsreiche Wälder (8–10 Varianten)
            "tree_leaf":     [make_tree_leaf(i, size=(28, 32)) for i in range(10)],
            "tree_pine":     [make_tree_pine(i, size=(24, 36)) for i in range(10)],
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
        }

    # --- Tolkien-Farb-Atlas-Stil ---
    grey_mtn = {
        "ink": (34, 38, 44, 255), "ink_soft": (50, 56, 64, 220), "ink_faint": (76, 82, 92, 160),
        "light": (166, 170, 176, 255), "shade": (98, 104, 114, 248), "dark": (62, 68, 78, 255),
        "snow": (244, 248, 252, 255),
    }
    round_mtn = {
        "ink": (40, 44, 48, 255), "ink_soft": (58, 62, 68, 215), "ink_faint": (82, 86, 92, 155),
        "light": (158, 164, 162, 255), "shade": (98, 104, 106, 246), "dark": (66, 72, 76, 252),
        "snow": (242, 246, 250, 255),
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
        "mtn_volcano":   [make_mountain(99, shape="sharp", volcano=True, size=(146, 98), palette=mordor_mtn)],
        "mtn_erebor":    [make_erebor_mountain(size=(164, 114), palette=grey_mtn)],
        "mtn_caradhras": [make_caradhras_mountain(size=(152, 108), palette=grey_mtn)],
        "mtn_gundabad":  [make_gundabad_mountain(size=(162, 114), mode="farbe")],
        "hill":          [make_hill(i, size=(68, 26)) for i in range(8)],
        "tree_leaf":     [make_tree_leaf(i, size=(28, 32), light_col=(118, 158, 86, 248), dark_col=(56, 94, 48, 248), ink_col=(28, 44, 24, 255)) for i in range(10)],
        "tree_pine":     [make_tree_pine(i, size=(24, 36), light_col=(74, 114, 72, 248), dark_col=(36, 66, 42, 252), ink_col=(20, 36, 24, 255)) for i in range(10)],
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
    }
