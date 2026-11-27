"""
Eigene prozedural gezeichnete Kartensymbole im Federzeichnungs-Stil
(Gebirge, Hügel, Laub- und Nadelbäume, Dschungel, Sumpf-Schilf, Dünen).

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


def make_mountain(variant=0, snow=False, volcano=False, size=(104, 66), palette=None):
    """
    Handgezeichnetes Bergmassiv im Tolkien-/Realms-in-Exile-Stil:
    unregelmäßige, zerklüftete Grate (keine geometrischen Dreiecke), helle
    Westflanke, tief schattierte Ostflanke mit Feder-Schraffur, organisch
    auslaufende Basis. Optional mit Farb-Palette (grau/dunkelgrau/Obsidian/Lava).
    """
    rng = random.Random(1100 + variant * 43 + (500 if snow else 0))
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    px = W * (0.48 + rng.uniform(-0.08, 0.08))
    py = H * (0.12 + rng.uniform(0.0, 0.12))
    lx = W * (0.04 + rng.uniform(0.0, 0.05))
    rx = W * (0.96 - rng.uniform(0.0, 0.05))
    base_y = H * 0.86

    pal = palette or {}
    ink_col = pal.get("ink", INK)
    ink_soft = pal.get("ink_soft", INK_SOFT)
    ink_faint = pal.get("ink_faint", INK_FAINT)
    light_col = pal.get("light", VOLCANO_LIGHT if volcano else LIGHT_MTN)
    shade_col = pal.get("shade", VOLCANO_SHADE if volcano else SHADE_MTN)
    dark_col = pal.get("dark", VOLCANO_SHADE if volcano else SHADE_MTN_DARK)
    snow_col = pal.get("snow", SNOW_CAP)
    fiery_volcano = pal.get("fiery", False)

    def draw_peak(cx, cy, bx0, bx1, by, is_main=True):
        # Zerklüftete West- und Ost-Flanke mit 3 Zwischenpunkten
        w_pts = [
            (bx0, by),
            (bx0 * 0.72 + cx * 0.28, by * 0.74 + cy * 0.26 + rng.uniform(-H * 0.03, H * 0.03)),
            (bx0 * 0.38 + cx * 0.62, by * 0.42 + cy * 0.58 + rng.uniform(-H * 0.04, H * 0.02)),
            (cx, cy),
        ]
        e_pts = [
            (cx, cy),
            (cx * 0.62 + bx1 * 0.38, cy * 0.58 + by * 0.42 + rng.uniform(-H * 0.03, H * 0.04)),
            (cx * 0.28 + bx1 * 0.72, cy * 0.26 + by * 0.74 + rng.uniform(-H * 0.03, H * 0.03)),
            (bx1, by),
        ]
        # Geschwungener Mittelgrat vom Gipfel zur Basis (leicht gezackt)
        r1 = (cx + rng.uniform(-W * 0.04, W * 0.03), cy + (by - cy) * 0.30)
        r2 = (cx + rng.uniform(-W * 0.07, W * 0.03), cy + (by - cy) * 0.62)
        r3 = (cx + rng.uniform(-W * 0.09, W * 0.04), by * 0.99)
        ridge = [(cx, cy), r1, r2, r3]

        # Organisch gewellte Basis (vermeidet harte horizontale Kante)
        wb_mid = ((bx0 + r3[0]) * 0.5, by + rng.uniform(-H * 0.04, H * 0.03))
        eb_mid = ((bx1 + r3[0]) * 0.5, by + rng.uniform(-H * 0.04, H * 0.04))

        d.polygon(w_pts + [r1, r2, r3, wb_mid], fill=light_col)
        d.polygon(e_pts + [eb_mid, r3, r2, r1], fill=shade_col)

        # Dunkler Kernschatten auf dem inneren Teil der Ostflanke
        deep_poly = [
            (cx, cy),
            (cx * 0.50 + e_pts[1][0] * 0.50, cy * 0.50 + e_pts[1][1] * 0.50),
            (r2[0] * 0.45 + bx1 * 0.55, by * 0.94),
            r3, r2, r1,
        ]
        d.polygon(deep_poly, fill=dark_col)

        # Schneekappe (gezackter Rand)
        if snow and is_main and not volcano:
            t = 0.42 if pal else 0.38
            sl = (cx + (w_pts[2][0] - cx) * t * 1.4, cy + (w_pts[2][1] - cy) * t * 1.4)
            sr = (cx + (e_pts[1][0] - cx) * t * 1.4, cy + (e_pts[1][1] - cy) * t * 1.4)
            d.polygon([(cx, cy), sl, r1, sr], fill=snow_col)

        # Schraffurstriche auf Ostflanke (federzeichnerisch)
        for k in range(5 if is_main else 3):
            f = 0.18 + k * 0.15
            sx = cx + (r3[0] - cx) * f
            sy = cy + (r3[1] - cy) * f
            ex = sx + (bx1 - r3[0]) * rng.uniform(0.32, 0.72)
            ey = sy + (by - sy) * rng.uniform(0.28, 0.52)
            d.line([(sx, sy), (ex, ey)], fill=ink_soft, width=max(1, int(1.0 * ss)))

        # Feine Ausläufer-Striche auf der hellen Westflanke
        for f in (0.34, 0.62):
            sx = cx + (r3[0] - cx) * f
            sy = cy + (r3[1] - cy) * f
            ex = sx - (r3[0] - bx0) * rng.uniform(0.24, 0.46)
            ey = sy + (by - sy) * 0.22
            d.line([(sx, sy), (ex, ey)], fill=ink_faint, width=max(1, int(0.85 * ss)))

        # Federkontur (West + Ost + Mittelgrat; Basis bewusst offen lassen!)
        lw = max(2, int((1.75 if is_main else 1.45) * ss))
        d.line(w_pts, fill=ink_col, width=lw, joint="curve")
        d.line(e_pts, fill=ink_col, width=lw, joint="curve")
        d.line(ridge, fill=ink_col, width=max(1, int(1.35 * ss)), joint="curve")

    # Optionaler Schulter-/Nebengipfel links oder rechts -> wirkt wie echtes Massiv
    if not volcano and variant % 2 == 0:
        draw_peak(
            lx + (px - lx) * 0.56, py + (base_y - py) * 0.30,
            lx * 0.5, px + (rx - px) * 0.25, base_y * 0.94, is_main=False,
        )
    if not volcano and variant % 3 == 1:
        draw_peak(
            px + (rx - px) * 0.48, py + (base_y - py) * 0.34,
            px - (px - lx) * 0.20, rx * 1.01, base_y * 0.95, is_main=False,
        )

    draw_peak(px, py, lx, rx, base_y, is_main=True)

    if volcano:
        cw = W * 0.11 if fiery_volcano else W * 0.085
        if fiery_volcano:
            # Schicksalsberg im Farb-Stil: glühend rote Vulkanspitze, Lava-Adern & dunkle Rauchfahne
            # Roter Glutschein um den Gipfel
            d.ellipse([px - cw * 1.9, py - cw * 1.1, px + cw * 1.9, py + cw * 1.3], fill=(220, 48, 22, 105))
            # Glühende rote Spitze am Vulkankegel
            tip_poly = [
                (px - cw * 1.15, py + H * 0.18),
                (px - cw * 0.55, py + H * 0.06),
                (px, py - cw * 0.25),
                (px + cw * 0.65, py + H * 0.07),
                (px + cw * 1.15, py + H * 0.19),
                (px + cw * 0.35, py + H * 0.14),
                (px - cw * 0.15, py + H * 0.22),
            ]
            d.polygon(tip_poly, fill=(216, 46, 22, 238))
            # Zwei feine Lava-Rinnsale die Flanke hinab
            d.line([(px - cw * 0.25, py + cw * 0.2), (px - cw * 0.85, py + H * 0.32), (px - cw * 1.25, py + H * 0.48)],
                   fill=(238, 86, 28, 235), width=max(2, int(1.6 * ss)), joint="curve")
            d.line([(px + cw * 0.20, py + cw * 0.2), (px + cw * 0.90, py + H * 0.35), (px + cw * 1.10, py + H * 0.46)],
                   fill=(228, 64, 24, 225), width=max(2, int(1.4 * ss)), joint="curve")
            # Heller Magmakern im Krater
            d.ellipse([px - cw, py - cw * 0.32, px + cw, py + cw * 0.44],
                      fill=(242, 68, 24, 255), outline=(44, 18, 14, 255), width=ss)
            d.ellipse([px - cw * 0.55, py - cw * 0.16, px + cw * 0.55, py + cw * 0.26],
                      fill=(255, 186, 54, 255))
            # Dunkle aufsteigende Aschewolke
            d.arc([px - cw * 0.2, py - H * 0.28, px + cw * 3.6, py + cw * 0.22],
                  185, 325, fill=(44, 34, 34, 185), width=int(2.4 * ss))
            d.arc([px + cw * 0.3, py - H * 0.22, px + cw * 3.2, py + cw * 0.18],
                  190, 315, fill=(92, 46, 36, 130), width=int(1.6 * ss))
        else:
            # Papier-Stil: dunkler Krater mit dezenter rötlicher Glut & Rauchfahne
            d.ellipse([px - cw, py - cw * 0.30, px + cw, py + cw * 0.42], fill=(138, 46, 30, 245), outline=ink_col, width=ss)
            d.ellipse([px - cw * 0.45, py - cw * 0.12, px + cw * 0.45, py + cw * 0.20], fill=(212, 92, 42, 235))
            d.arc([px - cw * 0.3, py - H * 0.24, px + cw * 3.4, py + cw * 0.25],
                  190, 320, fill=(84, 68, 58, 185), width=int(1.8 * ss))

    return _downscale(img, w, h)


def make_hill(variant=0, size=(72, 28)):
    """
    Sehr dezente, flache Hügel-Bögen im Stil von flatmap.dds:
    offene Federstriche mit zarter Ostschattierung, keine ausgefüllten Kuppeln.
    """
    rng = random.Random(2100 + variant * 41)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # 1 bis 2 flache geschwungene Rückenlinien
    curves = [(0.08, 0.88, 0.78, 0.30 + rng.uniform(-0.06, 0.08))]
    if variant % 2 == 0:
        curves.append((0.36, 0.95, 0.88, 0.54))

    for x0f, x1f, ybf, ytf in curves:
        pts = []
        n = 18
        for i in range(n + 1):
            t = i / n
            x = W * (x0f + (x1f - x0f) * t)
            # Asymmetrischer sanfter Hügelrücken
            arch = math.sin(math.pi * (t ** 0.92)) ** 1.15
            y = H * (ybf - (ybf - ytf) * arch)
            pts.append((x, y))
        # Zarter Schatten nur entlang der rechten Flanke (offen nach unten)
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


def make_tree_leaf(variant=0, size=(30, 34), light_col=TREE_LEAF_LIGHT, dark_col=TREE_LEAF_DARK, ink_col=INK):
    """Laubbaum / kleine Laubbaum-Gruppe mit runder Krone, Schatten und Stamm."""
    rng = random.Random(3100 + variant * 53)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    trees = [(W * 0.50, H * 0.44, W * rng.uniform(0.22, 0.28))]
    if variant % 2 == 1:
        trees.insert(0, (W * 0.30, H * 0.50, W * 0.19))
        trees.append((W * 0.70, H * 0.52, W * 0.19))

    for cx, cy, r in trees:
        trunk_w = max(2, int(r * 0.18))
        d.line([(cx, cy + r * 0.52), (cx, cy + r * 1.35)], fill=ink_col, width=trunk_w)
        lobes = []
        n = 16
        for i in range(n):
            a = 2 * math.pi * i / n
            rr = r * (0.86 + 0.16 * math.sin(a * 3 + variant) + rng.uniform(-0.06, 0.06))
            lobes.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr * 0.90))
        d.polygon(lobes, fill=light_col)
        sh = [(cx + r * 0.05, cy - r * 0.62)]
        for i in range(n):
            a = -math.pi * 0.35 + math.pi * 0.95 * i / (n - 1)
            rr = r * (0.86 + 0.14 * math.sin(a * 3 + variant))
            sh.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr * 0.90))
        d.polygon(sh, fill=dark_col)
        d.polygon(lobes, outline=ink_col, width=max(2, int(1.2 * ss)))

    return _downscale(img, w, h)


def make_tree_pine(variant=0, size=(24, 38), light_col=TREE_PINE_LIGHT, dark_col=TREE_PINE_DARK, ink_col=INK):
    """Spitzer Nadelbaum (Fichte/Tanne) im Federzeichnungs-Stil."""
    rng = random.Random(4100 + variant * 61)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    cx = W * (0.5 + rng.uniform(-0.04, 0.04))
    top_y = H * (0.10 + rng.uniform(0.0, 0.08))
    bot_y = H * 0.80
    trunk_y = H * 0.93

    d.line([(cx, bot_y - ss * 2), (cx, trunk_y)], fill=ink_col, width=max(2, int(1.5 * ss)))

    tiers = 4 if variant % 2 == 0 else 3
    for t in range(tiers):
        f0 = t / tiers
        f1 = (t + 1.15) / tiers
        y0 = top_y + (bot_y - top_y) * f0 * 0.82
        y1 = top_y + (bot_y - top_y) * min(1.0, f1)
        hw = W * (0.14 + 0.24 * (t + 1) / tiers) * rng.uniform(0.92, 1.08)
        d.polygon([(cx, y0), (cx - hw, y1), (cx, y1 + ss * 1.2)], fill=light_col)
        d.polygon([(cx, y0), (cx + hw, y1), (cx, y1 + ss * 1.2)], fill=dark_col)
        d.line([(cx - hw, y1), (cx, y0), (cx + hw, y1)], fill=ink_col, width=max(2, int(1.2 * ss)))

    return _downscale(img, w, h)


def make_tree_jungle(variant=0, size=(32, 32), light_col=TREE_JUNGLE_LIGHT, dark_col=TREE_JUNGLE_DARK, ink_col=INK):
    """Breitkroniger Dschungelbaum für den tiefen Süden (Mûmakan)."""
    rng = random.Random(5100 + variant * 47)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    cx, cy = W * 0.5, H * 0.44
    rx, ry = W * 0.34, H * 0.24
    d.line([(cx, cy + ry * 0.6), (cx, H * 0.88)], fill=ink_col, width=int(1.6 * ss))
    pts = []
    for i in range(18):
        a = 2 * math.pi * i / 18
        j = 0.88 + 0.16 * math.sin(a * 5 + variant)
        pts.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
    d.polygon(pts, fill=light_col)
    sh = [(cx, cy - ry * 0.4)] + pts[0:7]
    d.polygon(sh, fill=dark_col)
    d.polygon(pts, outline=ink_col, width=int(1.2 * ss))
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

    # Zarter dunkler Schatten hinter dem Netz + feine silbergraue Fäden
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


def build_symbol_bank(mode="papier"):
    """Erzeugt alle Symbol-Varianten einmalig im Speicher (für 'papier' oder 'farbe')."""
    if mode != "farbe":
        return {
            "mtn": [make_mountain(i, snow=False, size=(94, 60)) for i in range(6)],
            "mtn_big": [make_mountain(i + 10, snow=False, size=(126, 82)) for i in range(6)],
            "mtn_snow": [make_mountain(i + 20, snow=True, size=(118, 76)) for i in range(4)],
            "mtn_mordor": [make_mountain(i + 30, snow=False, size=(118, 76), palette={
                "light": (144, 130, 120, 255), "shade": (82, 68, 60, 250), "dark": (56, 44, 38, 255),
            }) for i in range(4)],
            "mtn_volcano": [make_mountain(99, volcano=True, size=(128, 86))],
            "hill": [make_hill(i, size=(68, 26)) for i in range(6)],
            "tree_leaf": [make_tree_leaf(i, size=(28, 32)) for i in range(6)],
            "tree_pine": [make_tree_pine(i, size=(22, 36)) for i in range(6)],
            "tree_ancient": [make_tree_leaf(i, size=(30, 34)) for i in range(6)],
            "tree_mallorn": [make_tree_leaf(i, size=(28, 32)) for i in range(6)],
            "tree_mirkwood": [make_tree_pine(i, size=(24, 38)) for i in range(6)],
            "tree_jungle": [make_tree_jungle(i, size=(30, 30)) for i in range(4)],
            "marsh": [make_marsh(i, size=(38, 22)) for i in range(5)],
            "dune": [make_dune(i, size=(62, 22)) for i in range(4)],
        }

    # --- Tolkien-Farb-Atlas-Stil (graue Berge, tiefe grüne Wälder, goldener Lórien, dunkler Düsterwald + Spinnweben, feuriger Schicksalsberg) ---
    grey_mtn = {
        "ink": (34, 38, 44, 255), "ink_soft": (50, 56, 64, 220), "ink_faint": (76, 82, 92, 160),
        "light": (166, 170, 176, 255), "shade": (98, 104, 114, 248), "dark": (62, 68, 78, 255),
        "snow": (244, 248, 252, 255),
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
        "mtn": [make_mountain(i, snow=False, size=(94, 60), palette=grey_mtn) for i in range(6)],
        "mtn_big": [make_mountain(i + 10, snow=False, size=(126, 82), palette=grey_mtn) for i in range(6)],
        "mtn_snow": [make_mountain(i + 20, snow=True, size=(118, 76), palette=grey_mtn) for i in range(4)],
        "mtn_mordor": [make_mountain(i + 30, snow=False, size=(122, 78), palette=mordor_mtn) for i in range(4)],
        "mtn_volcano": [make_mountain(99, volcano=True, size=(142, 96), palette=volcano_pal)],
        "hill": [make_hill(i, size=(68, 26)) for i in range(6)],
        # Normale Laub- & Nadelwälder in sattem Naturgrün
        "tree_leaf": [make_tree_leaf(i, size=(28, 32), light_col=(118, 158, 86, 248), dark_col=(56, 94, 48, 248), ink_col=(28, 44, 24, 255)) for i in range(6)],
        "tree_pine": [make_tree_pine(i, size=(22, 36), light_col=(74, 114, 72, 248), dark_col=(36, 66, 42, 252), ink_col=(20, 36, 24, 255)) for i in range(6)],
        # Fangorn & Alter Wald: tiefes, uriges Moos-/Smaragdgrün
        "tree_ancient": [make_tree_leaf(i, size=(32, 36), light_col=(68, 116, 62, 252), dark_col=(28, 62, 34, 255), ink_col=(18, 34, 20, 255)) for i in range(6)],
        # Lothlórien: leuchtendes Gold der Mallorn-Bäume!
        "tree_mallorn": [make_tree_leaf(i, size=(30, 34), light_col=(226, 186, 72, 252), dark_col=(168, 122, 38, 252), ink_col=(76, 54, 22, 255)) for i in range(6)],
        # Düsterwald (Mirkwood): tiefdunkles Schwarzgrün + Spinnweben!
        "tree_mirkwood": [make_tree_pine(i, size=(25, 40), light_col=(44, 62, 48, 252), dark_col=(18, 28, 24, 255), ink_col=(10, 14, 14, 255)) for i in range(6)],
        "spiderweb": [make_spiderweb(i, size=(44, 44)) for i in range(4)],
        "tree_jungle": [make_tree_jungle(i, size=(30, 30), light_col=(82, 138, 72, 248), dark_col=(38, 78, 42, 250), ink_col=(22, 42, 24, 255)) for i in range(4)],
        "marsh": [make_marsh(i, size=(38, 22)) for i in range(5)],
        "dune": [make_dune(i, size=(62, 22)) for i in range(4)],
    }
