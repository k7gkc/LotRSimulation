"""
Tolkien-Meereskunst im Kupferstich- & Federzeichnungs-Stil (direkt in die Kartenkacheln gebacken).

Zeichnet alle Meeresmotive hochaufgelöst mit Übersampling (Pillow) in warmen Sepia-/Schiefer-
Tuschetönen (Papier-Stil) bzw. edlem Antik-See-Stich (Farb-Stil), sodass Schiffe, Seeungeheuer
und die zentrale Kompassrose organisch Teil der Karte selbst sind (kein aufgelegtes Overlay):
  - elven_ship:   Teleri-/Círdan-Schwanenschiff mit geschwungenem Schwanenhals, Flügelkamm,
                  Klinkerplanken, geblähtem Sternensegel, Takelage und feinen Wellenlinien
  - gondor_ship:  Númenórisch-gondorische Zweimast-Karavelle mit Kastell-Aufbauten, Rahsegeln,
                  Weißem-Baum-Zeichen, Wanten-Takelage und gestochener Bugwelle
  - corsair_ship: Schwarzer Korsaren-Dromon aus Umbar mit Rammsporn, schräger Ruderreihe,
                  doppeltem dunklem Lateinsegel mit verwittertem Purpurband und Kielwasser
  - sea_serpent:  Antike Carta-Marina-/Tolkien-Seeschlange mit gehörntem Drachenkopf,
                  geschuppten Windungen, Rückenkamm, gegabeltem Schwanz und Wellenschraffur
  - leviathan:    Großes gepanzertes Seeungeheuer (Fastitocalon) der Südsee mit Rückenkamm,
                  Hauern, breiter Fluke, fein gestrichelter Gischt-Fontäne und Dünung
  - compass_rose: Filigrane 16-strahlige antike Windrose mit Gradring, Ornamentkern und
                  zarten Kompass-Strahlen (Loxodromen) ins offene Meer
"""

import json
import math
import os
from PIL import Image, ImageDraw

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCHMUCK_JSON = os.path.join(REPO_DIR, "kartenschmuck.json")


def _bez(p0, p1, p2, p3, n=20):
    """Kubische Bézier-Kurve für organisch geschwungene Federstriche."""
    pts = []
    for i in range(n + 1):
        t = i / float(n)
        mt = 1.0 - t
        x = (mt ** 3) * p0[0] + 3 * (mt ** 2) * t * p1[0] + 3 * mt * (t ** 2) * p2[0] + (t ** 3) * p3[0]
        y = (mt ** 3) * p0[1] + 3 * (mt ** 2) * t * p1[1] + 3 * mt * (t ** 2) * p2[1] + (t ** 3) * p3[1]
        pts.append((x, y))
    return pts


def _qbez(p0, p1, p2, n=16):
    """Quadratische Bézier-Kurve."""
    pts = []
    for i in range(n + 1):
        t = i / float(n)
        mt = 1.0 - t
        x = (mt ** 2) * p0[0] + 2 * mt * t * p1[0] + (t ** 2) * p2[0]
        y = (mt ** 2) * p0[1] + 2 * mt * t * p1[1] + (t ** 2) * p2[1]
        pts.append((x, y))
    return pts


def _palette(mode):
    if mode == "farbe":
        return {
            "ink":        (22, 34, 46, 228),
            "ink_soft":   (34, 52, 68, 168),
            "ink_faint":  (46, 68, 86, 108),
            "sail_hi":    (238, 232, 214, 236),
            "sail_sh":    (194, 186, 166, 228),
            "wood_hi":    (142, 112, 84, 238),
            "wood_sh":    (86, 64, 46, 240),
            "dark_hull":  (44, 38, 42, 242),
            "dark_sail":  (62, 52, 54, 234),
            "dark_sh":    (38, 30, 32, 240),
            "crimson":    (148, 52, 44, 224),
            "gold":       (206, 168, 84, 232),
            "gold_soft":  (184, 148, 72, 168),
            "gondor_blu": (64, 98, 142, 224),
            "beast_hi":   (108, 134, 142, 212),
            "beast_mid":  (68, 96, 108, 222),
            "beast_sh":   (36, 56, 70, 230),
            "beast_bell": (182, 196, 192, 205),
            "foam":       (218, 234, 242, 185),
            "wave":       (26, 48, 66, 155),
            "compass_l":  (228, 220, 198, 200),
            "compass_d":  (42, 64, 84, 210),
            "rhumb":      (214, 224, 232, 46),
        }
    return {
        "ink":        (52, 38, 26, 214),
        "ink_soft":   (76, 58, 42, 154),
        "ink_faint":  (98, 78, 58, 96),
        "sail_hi":    (242, 235, 214, 228),
        "sail_sh":    (208, 196, 170, 220),
        "wood_hi":    (156, 130, 100, 226),
        "wood_sh":    (102, 78, 56, 230),
        "dark_hull":  (68, 54, 44, 228),
        "dark_sail":  (88, 72, 60, 222),
        "dark_sh":    (58, 46, 38, 228),
        "crimson":    (142, 60, 48, 206),
        "gold":       (168, 128, 58, 215),
        "gold_soft":  (156, 118, 54, 150),
        "gondor_blu": (76, 98, 120, 206),
        "beast_hi":   (146, 142, 122, 196),
        "beast_mid":  (108, 106, 92, 208),
        "beast_sh":   (72, 64, 52, 216),
        "beast_bell": (212, 204, 182, 196),
        "foam":       (236, 232, 216, 175),
        "wave":       (74, 62, 48, 142),
        "compass_l":  (236, 228, 206, 196),
        "compass_d":  (84, 66, 48, 196),
        "rhumb":      (78, 60, 42, 42),
    }


def _draw_engraved_waves(d, W, H, y_base, x0f, x1f, pal, ss, rows=4, amp=0.011):
    """Feine horizontale Kupferstich-Wellenschraffur mit Gischt-Lichtern unter einem Schiff/Wesen."""
    lw = max(1, int(round(0.75 * ss)))
    lw_f = max(1, int(round(0.55 * ss)))
    for r in range(rows):
        yr = y_base + r * H * 0.036
        pad = r * 0.055
        xa = W * (x0f + pad)
        xb = W * (x1f - pad)
        if xb <= xa:
            continue
        # Sanft gewellter Hauptstrich + unterbrochene Begleitstriche
        pts = []
        steps = 28
        for i in range(steps + 1):
            t = i / float(steps)
            x = xa + (xb - xa) * t
            y = yr + math.sin(t * math.pi * (4.5 + r * 0.8) + r * 1.1) * H * amp * (1.0 - r * 0.15)
            pts.append((x, y))
        col = pal["wave"] if r < 2 else pal["ink_faint"]
        d.line(pts, fill=col, width=lw if r == 0 else lw_f, joint="curve")
        # Helle Schaum-Kämme in den vorderen zwei Reihen
        if r < 2:
            for k in range(3):
                i0 = 3 + k * 8 + r * 2
                i1 = min(steps, i0 + 4)
                if i1 > i0:
                    fpts = [(p[0], p[1] - 0.9 * ss) for p in pts[i0:i1 + 1]]
                    d.line(fpts, fill=pal["foam"], width=lw_f, joint="curve")


def _hatch_poly_lines(d, pts_top, pts_bot, n_lines, col, width):
    """Feine parallele Kupferstich-Schraffur zwischen zwei Konturen."""
    n = min(len(pts_top), len(pts_bot))
    if n < 2 or n_lines < 1:
        return
    for k in range(1, n_lines + 1):
        u = k / float(n_lines + 1)
        idx = u * (n - 1)
        i0 = int(math.floor(idx))
        i1 = min(n - 1, i0 + 1)
        f = idx - i0
        x0 = pts_top[i0][0] * (1 - f) + pts_top[i1][0] * f
        y0 = pts_top[i0][1] * (1 - f) + pts_top[i1][1] * f
        x1 = pts_bot[i0][0] * (1 - f) + pts_bot[i1][0] * f
        y1 = pts_bot[i0][1] * (1 - f) + pts_bot[i1][1] * f
        d.line([(x0, y0), (x1, y1)], fill=col, width=width)


def _draw_elven_ship(d, W, H, pal, ss):
    """Teleri-/Círdan-Schwanenschiff: schlanker weiß-goldener Sichelrumpf, geschwungener
    Schwanenhals mit Flügelkamm, hohes geblähtes Sternensegel und feine Takelage.
    """
    lw = max(2, int(round(1.05 * ss)))
    lw_thin = max(1, int(round(0.62 * ss)))

    # 1. Zarte Hintergrund-Wanten & Stag-Leinen
    mast_x = W * 0.49
    mast_top = (mast_x, H * 0.13)
    mast_bot = (mast_x, H * 0.67)
    d.line([mast_top, (W * 0.23, H * 0.56)], fill=pal["ink_soft"], width=lw_thin)
    d.line([mast_top, (W * 0.77, H * 0.55)], fill=pal["ink_soft"], width=lw_thin)
    d.line([(mast_x, H * 0.24), (W * 0.62, H * 0.64)], fill=pal["ink_faint"], width=lw_thin)
    d.line([(mast_x, H * 0.24), (W * 0.40, H * 0.64)], fill=pal["ink_faint"], width=lw_thin)

    # 2. Geschwungener Elben-Wimpel am Topp
    penn = (
        _qbez((mast_x, H * 0.13), (W * 0.36, H * 0.10), (W * 0.24, H * 0.15), 12)
        + list(reversed(_qbez((mast_x, H * 0.165), (W * 0.36, H * 0.135), (W * 0.28, H * 0.16), 12)))
    )
    d.polygon(penn, fill=pal["gold"])
    d.line(penn + [penn[0]], fill=pal["ink"], width=lw_thin)

    # 3. Schlanker Mast & geschwungene Rah
    d.line([mast_bot, mast_top], fill=pal["ink"], width=max(2, int(round(1.55 * ss))))
    yard = _qbez((W * 0.27, H * 0.27), (W * 0.49, H * 0.22), (W * 0.69, H * 0.26), 14)
    d.line(yard, fill=pal["ink"], width=max(2, int(round(1.25 * ss))))

    # 4. Geblähtes weißes Elbensegel mit feiner Falten-Schraffur & 8-strahligem Stern
    s_top = _qbez((W * 0.30, H * 0.265), (W * 0.49, H * 0.225), (W * 0.66, H * 0.26), 16)
    s_right = _bez((W * 0.66, H * 0.26), (W * 0.62, H * 0.40), (W * 0.60, H * 0.50), (W * 0.63, H * 0.59), 14)
    s_bot = _qbez((W * 0.63, H * 0.59), (W * 0.44, H * 0.54), (W * 0.25, H * 0.58), 16)
    s_left = _bez((W * 0.25, H * 0.58), (W * 0.21, H * 0.46), (W * 0.23, H * 0.35), (W * 0.30, H * 0.265), 14)
    sail = s_top + s_right[1:] + s_bot[1:] + s_left[1:]
    d.polygon(sail, fill=pal["sail_hi"])
    # Sanfte Windbauch-Schattierung rechts am Segel
    sh_left = _bez((W * 0.50, H * 0.238), (W * 0.46, H * 0.39), (W * 0.47, H * 0.49), (W * 0.50, H * 0.558), 14)
    sail_sh = s_top[8:] + s_right[1:] + s_bot[:8] + list(reversed(sh_left))
    d.polygon(sail_sh, fill=pal["sail_sh"])
    # Feine Kupferstich-Segelnähte
    _hatch_poly_lines(d, s_top, list(reversed(s_bot)), 5, pal["ink_faint"], lw_thin)
    # 8-strahliger goldener Elbenstern auf dem Segel
    scx, scy = W * 0.435, H * 0.405
    sr = W * 0.055
    star_pts = []
    for i in range(16):
        a = i * math.pi / 8.0 - math.pi / 2.0
        rr = sr if i % 2 == 0 else sr * 0.30
        star_pts.append((scx + math.cos(a) * rr, scy + math.sin(a) * rr))
    d.polygon(star_pts, fill=pal["gold"])
    d.line(star_pts + [star_pts[0]], fill=pal["ink_soft"], width=lw_thin)
    d.line(sail + [sail[0]], fill=pal["ink"], width=lw, joint="curve")

    # 5. Sichelförmiger Schwanenschiff-Rumpf mit Klinkerplanken & feinem Flügelkamm
    gunwale = _bez((W * 0.21, H * 0.60), (W * 0.36, H * 0.67), (W * 0.62, H * 0.67), (W * 0.80, H * 0.56), 20)
    keel = _bez((W * 0.80, H * 0.56), (W * 0.75, H * 0.74), (W * 0.34, H * 0.75), (W * 0.21, H * 0.60), 20)
    hull = gunwale + keel[1:]
    d.polygon(hull, fill=pal["sail_hi"])
    # Unterer Rumpfschatten
    mid_line = _bez((W * 0.24, H * 0.66), (W * 0.40, H * 0.705), (W * 0.62, H * 0.705), (W * 0.76, H * 0.64), 18)
    hull_sh = mid_line + keel[3:-2]
    d.polygon(hull_sh, fill=pal["sail_sh"])
    # Klinkerplanken-Linien
    for frac in (0.35, 0.68):
        plank = [
            (gunwale[i][0] * (1 - frac) + keel[len(keel) - 1 - i][0] * frac,
             gunwale[i][1] * (1 - frac) + keel[len(keel) - 1 - i][1] * frac)
            for i in range(2, len(gunwale) - 2)
        ]
        d.line(plank, fill=pal["ink_faint"], width=lw_thin, joint="curve")
    d.line(hull + [hull[0]], fill=pal["ink"], width=lw, joint="curve")

    # 6. Geschwungener Schwanenhals & Kopf am Bug (links) + geschnitzte Flügel-Reling
    neck_out = _bez((W * 0.22, H * 0.64), (W * 0.13, H * 0.55), (W * 0.14, H * 0.40), (W * 0.19, H * 0.37), 16)
    neck_in = _bez((W * 0.19, H * 0.37), (W * 0.18, H * 0.44), (W * 0.19, H * 0.54), (W * 0.25, H * 0.62), 16)
    swan_neck = neck_out + neck_in[1:]
    d.polygon(swan_neck, fill=pal["sail_hi"])
    d.line(swan_neck, fill=pal["ink"], width=lw, joint="curve")
    # Schwanenkopf & goldener Schnabel
    head = [
        (W * 0.19, H * 0.36), (W * 0.155, H * 0.355), (W * 0.115, H * 0.395),
        (W * 0.155, H * 0.405), (W * 0.195, H * 0.395),
    ]
    d.polygon(head, fill=pal["sail_hi"])
    d.polygon([(W * 0.145, H * 0.372), (W * 0.112, H * 0.395), (W * 0.145, H * 0.398)], fill=pal["gold"])
    d.line(head + [head[0]], fill=pal["ink"], width=lw_thin)
    # Feine Schwanenflügel-Federn entlang der Bordwand
    for k in range(4):
        fx0 = W * (0.25 + k * 0.045)
        fy0 = H * (0.62 + k * 0.010)
        wing = _qbez((fx0, fy0), (fx0 + W * 0.04, fy0 - H * 0.065), (fx0 + W * 0.09, fy0 - H * 0.03), 10)
        d.line(wing, fill=pal["ink_soft"], width=lw_thin, joint="curve")
    # Zarter goldener Heck-Bogen rechts
    stern = _qbez((W * 0.78, H * 0.58), (W * 0.85, H * 0.50), (W * 0.81, H * 0.44), 12)
    d.line(stern, fill=pal["ink"], width=lw, joint="curve")
    d.ellipse([W * 0.798, H * 0.428, W * 0.822, H * 0.452], fill=pal["gold"], outline=pal["ink"], width=lw_thin)

    # 7. Gestochene Wasserlinien & Gischt
    _draw_engraved_waves(d, W, H, H * 0.745, 0.10, 0.90, pal, ss, rows=4)


def _draw_gondor_ship(d, W, H, pal, ss):
    """Númenórisch-gondorische Zweimast-Karavelle mit hohem Achterkastell, Rahsegeln,
    Weißem-Baum-Zeichen, Wanten-Takelage und feiner Wellenschraffur.
    """
    lw = max(2, int(round(1.05 * ss)))
    lw_thin = max(1, int(round(0.60 * ss)))

    m1x, m2x = W * 0.43, W * 0.64
    # 1. Takelage, Bugspriet & Wanten
    d.line([(W * 0.22, H * 0.56), (W * 0.11, H * 0.45)], fill=pal["ink"], width=max(2, int(round(1.2 * ss))))
    d.line([(m1x, H * 0.14), (W * 0.13, H * 0.46)], fill=pal["ink_soft"], width=lw_thin)
    d.line([(m1x, H * 0.18), (m2x, H * 0.24)], fill=pal["ink_soft"], width=lw_thin)
    d.line([(m2x, H * 0.24), (W * 0.82, H * 0.49)], fill=pal["ink_soft"], width=lw_thin)
    # Feine Strickleitern (Wanten)
    for mx, top_f in ((m1x, 0.24), (m2x, 0.30)):
        for off in (-0.04, 0.04):
            d.line([(mx, H * top_f), (mx + W * off, H * 0.61)], fill=pal["ink_faint"], width=lw_thin)

    # 2. Masten & Krähennester
    d.line([(m1x, H * 0.62), (m1x, H * 0.13)], fill=pal["ink"], width=max(2, int(round(1.5 * ss))))
    d.line([(m2x, H * 0.60), (m2x, H * 0.22)], fill=pal["ink"], width=max(2, int(round(1.3 * ss))))
    # Königliche Gondor-Wimpel
    for mx, ty, plen in ((m1x, H * 0.13, 0.16), (m2x, H * 0.22, 0.11)):
        p_pts = [
            (mx, ty), (mx - W * plen, ty + H * 0.025),
            (mx - W * (plen * 0.72), ty + H * 0.036), (mx, ty + H * 0.048),
        ]
        d.polygon(p_pts, fill=pal["gondor_blu"])
        d.line(p_pts + [p_pts[0]], fill=pal["ink"], width=lw_thin)

    # 3. Geblähte Rahsegel (Großsegel + Toppsegel + Besan)
    def _square_sail(cx, y0, y1, hw_top, hw_bot, emblem=False):
        top = _qbez((cx - hw_top, y0), (cx, y0 - H * 0.018), (cx + hw_top, y0), 12)
        right = _qbez((cx + hw_top, y0), (cx + hw_bot * 0.88, (y0 + y1) * 0.52), (cx + hw_bot, y1), 12)
        bot = _qbez((cx + hw_bot, y1), (cx, y1 - H * 0.028), (cx - hw_bot, y1), 12)
        left = _qbez((cx - hw_bot, y1), (cx - hw_bot * 1.16, (y0 + y1) * 0.50), (cx - hw_top, y0), 12)
        poly = top + right[1:] + bot[1:] + left[1:]
        d.polygon(poly, fill=pal["sail_hi"])
        # Schattierte rechte Seite des Windbauchs
        mid = _qbez((cx + hw_top * 0.12, y0), (cx + hw_bot * 0.04, (y0 + y1) * 0.5), (cx + hw_bot * 0.18, y1), 12)
        d.polygon(top[6:] + right[1:] + bot[:6] + list(reversed(mid)), fill=pal["sail_sh"])
        _hatch_poly_lines(d, top, list(reversed(bot)), 4, pal["ink_faint"], lw_thin)
        if emblem:
            # Feines Weißer-Baum- & Kronen-Zeichen Gondors auf dem Großsegel
            ex, ey = cx - hw_top * 0.10, (y0 + y1) * 0.50
            eh = (y1 - y0) * 0.30
            d.line([(ex, ey + eh * 0.65), (ex, ey - eh * 0.55)], fill=pal["gondor_blu"], width=max(1, int(0.85 * ss)))
            for ang in (-0.85, -0.45, 0.45, 0.85):
                d.line([(ex, ey - eh * 0.1), (ex + math.sin(ang) * eh * 0.72, ey - eh * 0.58)],
                       fill=pal["gondor_blu"], width=lw_thin)
            d.ellipse([ex - eh * 0.16, ey - eh * 0.90, ex + eh * 0.16, ey - eh * 0.62], fill=pal["gold"])
        d.line(poly + [poly[0]], fill=pal["ink"], width=lw, joint="curve")
        # Rah-Stange
        d.line([(cx - hw_top * 1.12, y0), (cx + hw_top * 1.12, y0)], fill=pal["ink"], width=max(2, int(1.15 * ss)))

    _square_sail(m1x, H * 0.22, H * 0.35, W * 0.085, W * 0.095, emblem=False)
    _square_sail(m1x, H * 0.365, H * 0.56, W * 0.135, W * 0.145, emblem=True)
    _square_sail(m2x, H * 0.31, H * 0.51, W * 0.095, W * 0.105, emblem=False)

    # 4. Hoher Holzrumpf mit Vorderkastell & hohem Achterkastell + Plankenschraffur
    deck = [
        (W * 0.19, H * 0.57), (W * 0.28, H * 0.57), (W * 0.31, H * 0.61),
        (W * 0.60, H * 0.61), (W * 0.64, H * 0.54), (W * 0.76, H * 0.50), (W * 0.84, H * 0.50),
    ]
    keel = _bez((W * 0.84, H * 0.50), (W * 0.82, H * 0.74), (W * 0.32, H * 0.76), (W * 0.19, H * 0.57), 20)
    hull = deck + keel[1:]
    d.polygon(hull, fill=pal["wood_hi"])
    # Untere Schattenseite des Rumpfes
    sh_line = _qbez((W * 0.24, H * 0.65), (W * 0.52, H * 0.68), (W * 0.81, H * 0.61), 16)
    d.polygon(sh_line + keel[5:-3], fill=pal["wood_sh"])
    # Waagerechte Barkhölzer (Rumpfplanken) & kleine Heck-Fenster
    for dy_f in (0.04, 0.08):
        pl = _qbez((W * 0.23, H * (0.61 + dy_f)), (W * 0.52, H * (0.64 + dy_f)), (W * 0.80, H * (0.56 + dy_f)), 14)
        d.line(pl, fill=pal["ink_soft"], width=lw_thin, joint="curve")
    for wx in (0.71, 0.755, 0.795):
        d.rectangle([W * wx, H * 0.535, W * (wx + 0.022), H * 0.57], fill=pal["gold"], outline=pal["ink"], width=lw_thin)
    d.line(hull + [hull[0]], fill=pal["ink"], width=lw, joint="curve")

    # 5. Gestochene Wasserlinien & Bugwelle
    _draw_engraved_waves(d, W, H, H * 0.745, 0.10, 0.90, pal, ss, rows=4)


def _draw_corsair_ship(d, W, H, pal, ss):
    """Schwarzer Korsaren-Dromon aus Umbar: flacher Kriegsrumpf mit bronzenem Rammsporn,
    schrägen Ruderreihen, zwei dunklen Lateinsegeln mit Purpurstreifen und geschwungenen Hörnern.
    """
    lw = max(2, int(round(1.05 * ss)))
    lw_thin = max(1, int(round(0.60 * ss)))

    # 1. Zwei schräg stehende Latein-Rahen & Masten
    for mx, mtop, y0, y1 in (
        (W * 0.45, H * 0.22, (W * 0.21, H * 0.52), (W * 0.62, H * 0.14)),
        (W * 0.66, H * 0.30, (W * 0.52, H * 0.55), (W * 0.82, H * 0.25)),
    ):
        d.line([(mx, H * 0.63), (mx, mtop)], fill=pal["ink"], width=max(2, int(1.35 * ss)))
        # Geblähtes dunkles Lateinsegel
        leach = _qbez(y1, ((y0[0] + y1[0]) * 0.55, (y0[1] + y1[1]) * 0.55 + H * 0.10), (y1[0] * 0.92 + mx * 0.08, H * 0.57), 14)
        foot = _qbez(leach[-1], ((leach[-1][0] + y0[0]) * 0.5, H * 0.54), y0, 12)
        luff = _qbez(y0, ((y0[0] + y1[0]) * 0.48, (y0[1] + y1[1]) * 0.48), y1, 14)
        poly = luff + leach[1:] + foot[1:]
        d.polygon(poly, fill=pal["dark_sail"])
        # Schattierte Falte
        sh_mid = _qbez(y1, (mx + W * 0.04, H * 0.42), leach[-1], 12)
        d.polygon(sh_mid + [foot[3], foot[1]], fill=pal["dark_sh"])
        # Verwitterter karmesinroter Korsarenstreifen über das Segel
        p_a = luff[6]
        p_b = leach[6]
        p_c = leach[9]
        p_d = luff[3]
        d.polygon([p_a, p_b, p_c, p_d], fill=pal["crimson"])
        _hatch_poly_lines(d, luff, list(reversed(leach)), 4, pal["ink_faint"], lw_thin)
        d.line(poly + [poly[0]], fill=pal["ink"], width=lw, joint="curve")
        # Lange gebogene Lateinrah
        d.line(luff, fill=pal["ink"], width=max(2, int(1.25 * ss)))

    # Zerrissener schwarzer Kriegswimpel
    d.polygon([(W * 0.62, H * 0.14), (W * 0.47, H * 0.11), (W * 0.51, H * 0.145), (W * 0.46, H * 0.175)],
              fill=pal["crimson"], outline=pal["ink"])

    # 2. Flacher, langer dunkler Kriegsrumpf mit spitzem Rammsporn (links) & gehörntem Heck (rechts)
    top_h = _bez((W * 0.18, H * 0.58), (W * 0.34, H * 0.65), (W * 0.66, H * 0.65), (W * 0.84, H * 0.55), 18)
    bot_h = _bez((W * 0.84, H * 0.55), (W * 0.78, H * 0.74), (W * 0.28, H * 0.75), (W * 0.16, H * 0.65), 18)
    hull = top_h + bot_h[1:]
    d.polygon(hull, fill=pal["dark_hull"])
    # Rammsporn aus dunkler Bronze
    ram = [(W * 0.19, H * 0.65), (W * 0.09, H * 0.675), (W * 0.18, H * 0.715)]
    d.polygon(ram, fill=pal["wood_hi"])
    d.line(ram + [ram[0]], fill=pal["ink"], width=lw_thin)
    # Gekrümmtes Heck-Horn
    horn = _qbez((W * 0.83, H * 0.56), (W * 0.89, H * 0.46), (W * 0.83, H * 0.41), 10)
    d.line(horn, fill=pal["ink"], width=max(2, int(1.35 * ss)), joint="curve")
    d.line(hull + [hull[0]], fill=pal["ink"], width=lw, joint="curve")

    # 3. 9 feine schräge Ruder + zarte Eintauch-Ringe
    for i in range(9):
        rx = W * (0.27 + i * 0.056)
        ry0 = H * 0.685
        rx1 = rx - W * 0.048
        ry1 = H * 0.795
        d.line([(rx, ry0), (rx1, ry1)], fill=pal["ink"], width=max(1, int(0.85 * ss)))
        d.arc([rx1 - W * 0.018, ry1 - H * 0.010, rx1 + W * 0.018, ry1 + H * 0.014],
              0, 180, fill=pal["foam"], width=lw_thin)

    # 4. Gestochene Wasserlinien
    _draw_engraved_waves(d, W, H, H * 0.76, 0.08, 0.92, pal, ss, rows=4)


def _draw_sea_serpent(d, W, H, pal, ss):
    """Klassischer Tolkien-/Carta-Marina-Seewurm im feinen Kupferstich (lasierende Tusche,
    durchgehende wellige Rückenflosse mit feinen Strahlen, geschwungener Drachenhals,
    Barteln, Schuppenbögen und wirbelnde Kupferstich-Wellen über den Wasser-Übergängen).
    """
    lw = max(2, int(round(0.92 * ss)))
    lw_thin = max(1, int(round(0.50 * ss)))
    lw_hair = max(1, int(round(0.38 * ss)))

    # Zarte, durchscheinende Tusche-Lasuren (Karten-Pergament scheint durch -> echter Kupferstich!)
    wash_l = (*pal["beast_hi"][:3], 138)
    wash_m = (*pal["beast_mid"][:3], 158)
    wash_d = (*pal["beast_sh"][:3], 168)
    wash_b = (*pal["beast_bell"][:3], 145)
    fin_col = (*pal["beast_mid"][:3], 112)
    ink = pal["ink"]
    ink_s = pal["ink_soft"]
    ink_f = pal["ink_faint"]

    def _draw_wavy_fin(spine_pts, heights, flip_normal=False):
        """Durchgehende organische Drachen-Rückenflosse mit feinen Flossenstrahlen (statt klobiger Zacken)."""
        n = len(spine_pts)
        if n < 3:
            return
        outer = []
        rays = []
        for i, (px, py) in enumerate(spine_pts):
            p_prev = spine_pts[max(0, i - 1)]
            p_next = spine_pts[min(n - 1, i + 1)]
            tx, ty = p_next[0] - p_prev[0], p_next[1] - p_prev[1]
            tl = math.hypot(tx, ty) or 1.0
            nx, ny = (ty / tl, -tx / tl) if not flip_normal else (-ty / tl, tx / tl)
            u = i / float(max(1, n - 1))
            scallop = 0.72 + 0.28 * abs(math.sin(u * math.pi * 6.0))
            fh = heights[i] * scallop
            ox, oy = px + nx * fh, py + ny * fh
            outer.append((ox, oy))
            if i % 2 == 1 and i < n - 1:
                rays.append(((px, py), (ox, oy)))
        poly = spine_pts + list(reversed(outer))
        d.polygon(poly, fill=fin_col)
        for a, b in rays:
            d.line([a, b], fill=ink_s, width=lw_hair)
        d.line(outer, fill=ink_s, width=lw_thin, joint="curve")

    def _engraved_coil(x0, x1, y_water, peak_y, thick_l, thick_r):
        span = x1 - x0
        top = _bez((x0, y_water + H * 0.02),
                   (x0 + span * 0.16, peak_y),
                   (x0 + span * 0.80, peak_y - H * 0.02),
                   (x1, y_water + H * 0.02), 24)
        bot = _bez((x1 - span * 0.06, y_water + H * 0.03),
                   (x0 + span * 0.74, peak_y + (thick_l + thick_r) * 0.50),
                   (x0 + span * 0.24, peak_y + (thick_l + thick_r) * 0.54),
                   (x0 + span * 0.06, y_water + H * 0.03), 24)
        # Fließende Rückenflosse außen entlang der Windung
        heights = [
            (thick_l + thick_r) * 0.22 * math.sin(math.pi * i / float(len(top) - 1)) ** 0.7
            for i in range(len(top))
        ]
        _draw_wavy_fin(top[2:-2], heights[2:-2])

        poly = top + bot
        d.polygon(poly, fill=wash_l)
        # Fein schattierte untere Flanke
        mid = [
            (top[i][0] * 0.42 + bot[len(bot) - 1 - i][0] * 0.58,
             top[i][1] * 0.42 + bot[len(bot) - 1 - i][1] * 0.58)
            for i in range(len(top))
        ]
        d.polygon(mid + bot, fill=wash_m)
        # Feine Schuppen- & Kupferstich-Schraffur (eng, gebogen, antik)
        _hatch_poly_lines(d, top[2:-2], list(reversed(bot))[2:-2], 14, ink_f, lw_hair)
        _hatch_poly_lines(d, mid[3:-3], list(reversed(bot))[3:-3], 14, ink_s, lw_hair)
        d.line(top, fill=ink, width=lw, joint="curve")
        d.line(bot, fill=ink, width=lw, joint="curve")

    yw = H * 0.72
    # 1. Zwei elegante, sich sanft verjüngende Windungen
    _engraved_coil(W * 0.34, W * 0.57, yw, H * 0.46, H * 0.125, H * 0.105)
    _engraved_coil(W * 0.59, W * 0.76, yw + H * 0.01, H * 0.53, H * 0.095, H * 0.075)

    # 2. Geschwungener, sich einrollender barocker Seedrachen-Schwanz rechts
    t_out = _bez((W * 0.77, yw + H * 0.01), (W * 0.85, H * 0.62), (W * 0.91, H * 0.47), (W * 0.84, H * 0.37), 18)
    t_in = _bez((W * 0.84, H * 0.37), (W * 0.86, H * 0.48), (W * 0.81, H * 0.60), (W * 0.74, yw + H * 0.02), 18)
    d.polygon(t_out + t_in, fill=wash_m)
    _hatch_poly_lines(d, t_out[2:-2], list(reversed(t_in))[2:-2], 9, ink_f, lw_hair)
    d.line(t_out, fill=ink, width=lw, joint="curve")
    d.line(t_in, fill=ink, width=lw, joint="curve")
    # Organisch geschwungene Blatt-/Drachen-Schwanzflosse mit feinen Strahlen
    fl_l = _qbez((W * 0.84, H * 0.38), (W * 0.78, H * 0.32), (W * 0.80, H * 0.25), 10)
    fl_m = _qbez((W * 0.80, H * 0.25), (W * 0.84, H * 0.32), (W * 0.91, H * 0.28), 10)
    fl_r = _qbez((W * 0.91, H * 0.28), (W * 0.88, H * 0.36), (W * 0.92, H * 0.43), 10)
    fl_b = _qbez((W * 0.92, H * 0.43), (W * 0.86, H * 0.40), (W * 0.84, H * 0.38), 10)
    fluke = fl_l + fl_m[1:] + fl_r[1:] + fl_b[1:]
    d.polygon(fluke, fill=wash_d)
    for fx, fy in ((0.81, 0.27), (0.89, 0.30), (0.90, 0.40)):
        d.line([(W * 0.84, H * 0.38), (W * fx, H * fy)], fill=ink_s, width=lw_hair)
    d.line(fluke + [fluke[0]], fill=ink, width=lw_thin, joint="curve")

    # 3. S-förmig geschwungener, schlanker Drachenhals links (anmutig statt steif!)
    neck_front = _bez((W * 0.24, yw + H * 0.02), (W * 0.19, H * 0.56), (W * 0.27, H * 0.38), (W * 0.22, H * 0.25), 22)
    neck_back = _bez((W * 0.26, H * 0.26), (W * 0.33, H * 0.40), (W * 0.26, H * 0.56), (W * 0.32, yw + H * 0.02), 22)
    # Zarte wellige Nackenflosse entlang des Halsrückens
    nh = [H * 0.036 * (0.4 + 0.6 * math.sin(math.pi * i / float(len(neck_back) - 1))) for i in range(len(neck_back))]
    _draw_wavy_fin(neck_back[1:-2], nh[1:-2], flip_normal=True)

    d.polygon(neck_front + neck_back, fill=wash_l)
    # Feine helle Bauchplatten vorne + Schraffur hinten
    neck_mid = [
        (neck_front[i][0] * 0.58 + neck_back[len(neck_back) - 1 - i][0] * 0.42,
         neck_front[i][1] * 0.58 + neck_back[len(neck_back) - 1 - i][1] * 0.42)
        for i in range(len(neck_front))
    ]
    d.polygon(neck_front + list(reversed(neck_mid)), fill=wash_b)
    _hatch_poly_lines(d, neck_front[2:-2], neck_mid[2:-2], 12, ink_f, lw_hair)
    _hatch_poly_lines(d, neck_mid[2:-2], list(reversed(neck_back))[2:-2], 12, ink_s, lw_hair)
    d.line(neck_front, fill=ink, width=lw, joint="curve")
    d.line(neck_back, fill=ink, width=lw, joint="curve")

    # 4. Klassischer, schlanker Seewurm-/Drachenkopf mit geschwungenen Hörnern & Barteln
    snout_t = _bez((W * 0.26, H * 0.25), (W * 0.23, H * 0.19), (W * 0.16, H * 0.20), (W * 0.095, H * 0.235), 14)
    snout_b = _qbez((W * 0.095, H * 0.235), (W * 0.14, H * 0.27), (W * 0.22, H * 0.265), 12)
    upper_head = snout_t + snout_b[1:]
    d.polygon(upper_head, fill=wash_m)
    lower_jaw = _qbez((W * 0.22, H * 0.28), (W * 0.16, H * 0.305), (W * 0.115, H * 0.295), 10) + \
                _qbez((W * 0.115, H * 0.295), (W * 0.16, H * 0.325), (W * 0.24, H * 0.305), 10)[1:]
    d.polygon(lower_jaw, fill=wash_m)
    # Feine, lang geschwungene Drachenhörner nach hinten
    for h_end, h_ctrl in (((W * 0.33, H * 0.13), (W * 0.28, H * 0.15)), ((W * 0.35, H * 0.19), (W * 0.30, H * 0.20))):
        hc = _qbez((W * 0.24, H * 0.21), h_ctrl, h_end, 12)
        d.line(hc, fill=ink, width=lw, joint="curve")
    # Zarte geschwungene Barteln / Schnurrhaare wie auf antiken Seekarten
    barbel = _bez((W * 0.12, H * 0.255), (W * 0.07, H * 0.28), (W * 0.08, H * 0.35), (W * 0.14, H * 0.365), 14)
    d.line(barbel, fill=ink_s, width=lw_thin, joint="curve")
    # Feine Zunge & kleines Auge
    d.line([(W * 0.15, H * 0.278), (W * 0.07, H * 0.285)], fill=ink_s, width=lw_hair)
    d.ellipse([W * 0.195, H * 0.218, W * 0.218, H * 0.236], fill=pal["gold"], outline=ink, width=lw_hair)
    d.ellipse([W * 0.203, H * 0.222, W * 0.211, H * 0.233], fill=ink)
    d.line(upper_head + [upper_head[0]], fill=ink, width=lw, joint="curve")
    d.line(lower_jaw + [lower_jaw[0]], fill=ink, width=lw_thin, joint="curve")

    # 5. Kräuselnde Kupferstich-Wellen über die Wasserübergänge zeichnen (echtes Eintauchen!)
    _draw_engraved_waves(d, W, H, yw + H * 0.005, 0.07, 0.94, pal, ss, rows=5, amp=0.014)


def _draw_leviathan(d, W, H, pal, ss):
    """Antiker Kupferstich-Leviathan (Fastitocalon / Südsee-Ungeheuer nach Carta Marina):
    durchscheinende Tusche-Lasur, feine gekreuzte Gravur-Schraffur, ornamentale Stirn- &
    Flossenbögen, geschwungener barocker Schwanz mit fächeriger Fluke und feine Gischt-Gravur.
    """
    lw = max(2, int(round(0.95 * ss)))
    lw_thin = max(1, int(round(0.50 * ss)))
    lw_hair = max(1, int(round(0.38 * ss)))
    yw = H * 0.72

    wash_l = (*pal["beast_hi"][:3], 132)
    wash_m = (*pal["beast_mid"][:3], 155)
    wash_d = (*pal["beast_sh"][:3], 168)
    wash_b = (*pal["beast_bell"][:3], 140)
    ink = pal["ink"]
    ink_s = pal["ink_soft"]
    ink_f = pal["ink_faint"]

    # 1. Gewölbter, schwerer Leviathan-Leib mit feinem Rücken-Kamm (wie ein Inselrücken)
    back = _bez((W * 0.12, yw + H * 0.01), (W * 0.20, H * 0.37), (W * 0.56, H * 0.34), (W * 0.72, H * 0.65), 28)
    belly = _bez((W * 0.72, H * 0.65), (W * 0.54, H * 0.76), (W * 0.26, H * 0.76), (W * 0.12, yw + H * 0.01), 24)
    body = back + belly[1:]
    d.polygon(body, fill=wash_l)

    # Fließender, fein gezähnter Rückenkamm (flach & graviert, keine Comic-Zacken!)
    crest_out = []
    for i, (px, py) in enumerate(back[5:-4]):
        u = i / float(max(1, len(back) - 10))
        h_c = H * 0.030 * math.sin(math.pi * u) * (0.65 + 0.35 * abs(math.sin(u * math.pi * 8.0)))
        crest_out.append((px, py - h_c))
    if len(crest_out) >= 3:
        d.polygon(back[5:-4] + list(reversed(crest_out)), fill=wash_d)
        d.line(crest_out, fill=ink_s, width=lw_thin, joint="curve")

    # Tiefere Rückenschattierung & enge parallele Kupferstich-Schraffur (wie 16.-Jh.-Stiche)
    mid = _bez((W * 0.14, H * 0.64), (W * 0.32, H * 0.51), (W * 0.56, H * 0.51), (W * 0.70, H * 0.66), 28)
    d.polygon(back + list(reversed(mid)), fill=wash_m)
    d.polygon(mid + belly[1:], fill=wash_b)
    # Dichte gravierte Höhen- & Rippen-Schraffur auf Rücken und Flanke
    _hatch_poly_lines(d, back[3:-3], mid[3:-3], 22, ink_s, lw_hair)
    _hatch_poly_lines(d, mid[4:-4], list(reversed(belly))[4:-4], 16, ink_f, lw_hair)
    # Feine horizontale Kontur-Gravurlinien längs des Rückens (Kreuzschraffur-Effekt)
    for frac in (0.30, 0.62):
        rib = [
            (back[i][0] * (1 - frac) + mid[i][0] * frac, back[i][1] * (1 - frac) + mid[i][1] * frac)
            for i in range(4, len(back) - 4)
        ]
        d.line(rib, fill=ink_f, width=lw_hair, joint="curve")
    d.line(body + [body[0]], fill=ink, width=lw, joint="curve")

    # 2. Anmutig geschwungener barocker Schwanz & fächerige Fluke rechts
    tail_t = _bez((W * 0.65, H * 0.59), (W * 0.76, H * 0.59), (W * 0.82, H * 0.48), (W * 0.81, H * 0.37), 16)
    tail_b = _bez((W * 0.81, H * 0.37), (W * 0.85, H * 0.52), (W * 0.80, H * 0.70), (W * 0.65, H * 0.71), 16)
    d.polygon(tail_t + tail_b, fill=wash_m)
    _hatch_poly_lines(d, tail_t[2:-2], list(reversed(tail_b))[2:-2], 10, ink_f, lw_hair)
    d.line(tail_t, fill=ink, width=lw, joint="curve")
    d.line(tail_b, fill=ink, width=lw, joint="curve")
    # Organisch geschwungene Wal-Fluke mit feinen Strahlen
    fl_a = _qbez((W * 0.81, H * 0.39), (W * 0.74, H * 0.35), (W * 0.70, H * 0.27), 12)
    fl_b = _qbez((W * 0.70, H * 0.27), (W * 0.78, H * 0.32), (W * 0.82, H * 0.36), 10)
    fl_c = _qbez((W * 0.82, H * 0.36), (W * 0.87, H * 0.31), (W * 0.93, H * 0.26), 12)
    fl_d = _qbez((W * 0.93, H * 0.26), (W * 0.91, H * 0.38), (W * 0.81, H * 0.41), 12)
    fluke = fl_a + fl_b[1:] + fl_c[1:] + fl_d[1:]
    d.polygon(fluke, fill=wash_d)
    for fx, fy in ((0.73, 0.30), (0.76, 0.33), (0.89, 0.30), (0.87, 0.35)):
        d.line([(W * 0.81, H * 0.39), (W * fx, H * fy)], fill=ink_s, width=lw_hair)
    d.line(fluke + [fluke[0]], fill=ink, width=lw_thin, joint="curve")

    # 3. Geschwungene, organische Seitenflosse (kein gerades Rechteck!) + feine Flossenstrahlen
    fin_t = _qbez((W * 0.34, H * 0.63), (W * 0.42, H * 0.70), (W * 0.51, H * 0.79), 12)
    fin_b = _qbez((W * 0.51, H * 0.79), (W * 0.42, H * 0.76), (W * 0.37, H * 0.67), 12)
    fin = fin_t + fin_b[1:]
    d.polygon(fin, fill=wash_d)
    for fx, fy in ((0.44, 0.74), (0.48, 0.77)):
        d.line([(W * 0.36, H * 0.65), (W * fx, H * fy)], fill=ink_s, width=lw_hair)
    d.line(fin + [fin[0]], fill=ink, width=lw_thin, joint="curve")

    # 4. Antiker Seeungeheuer-Kopf: geschwungene Braue, Bartflosse, Maul & kleines Auge
    brow = _qbez((W * 0.17, H * 0.58), (W * 0.24, H * 0.51), (W * 0.31, H * 0.54), 12)
    d.line(brow, fill=ink, width=lw_thin, joint="curve")
    jaw = _bez((W * 0.13, H * 0.68), (W * 0.21, H * 0.68), (W * 0.27, H * 0.65), (W * 0.33, H * 0.60), 14)
    d.line(jaw, fill=ink, width=lw, joint="curve")
    # Zarte gekrümmte Schnauzen-Volute (typisch für antike Seekarten)
    vol = _qbez((W * 0.14, H * 0.65), (W * 0.10, H * 0.62), (W * 0.125, H * 0.585), 10)
    d.line(vol, fill=ink_s, width=lw_thin, joint="curve")
    d.ellipse([W * 0.228, H * 0.558, W * 0.254, H * 0.580], fill=pal["gold"], outline=ink, width=lw_hair)
    d.ellipse([W * 0.237, H * 0.563, W * 0.246, H * 0.575], fill=ink)

    # 5. Zarte gravierte Atem-Gischt (feine unterbrochene Bögen wie in antiken Stichen)
    for side, span in ((-1, 0.09), (1, 0.11)):
        spray = _bez(
            (W * 0.29, H * 0.45),
            (W * (0.29 + side * 0.01), H * 0.32),
            (W * (0.29 + side * span * 0.6), H * 0.23),
            (W * (0.29 + side * span), H * 0.28),
            18,
        )
        for i in range(0, len(spray) - 1, 2):
            d.line([spray[i], spray[i + 1]], fill=ink_f, width=lw_hair)
            d.line([(spray[i][0], spray[i][1] - 0.7 * ss), (spray[i + 1][0], spray[i + 1][1] - 0.7 * ss)],
                   fill=pal["foam"], width=lw_hair)

    # 6. Tiefe gravierte Dünung über die Wasserlinie
    _draw_engraved_waves(d, W, H, yw + H * 0.005, 0.05, 0.95, pal, ss, rows=5, amp=0.015)


def make_sea_art(kind, size_2x, flip_x=False, mode="papier"):
    """Rendert ein einzelnes Meeresmotiv im Tolkien-Kupferstich-Stil bei 2x-Zielgröße (mit 3x-Supersampling)."""
    ss = 3
    w = max(48, int(round(size_2x)))
    h = max(36, int(round(size_2x * 0.72)))
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _palette(mode)

    if kind == "elven_ship":
        _draw_elven_ship(d, W, H, pal, ss)
    elif kind == "gondor_ship":
        _draw_gondor_ship(d, W, H, pal, ss)
    elif kind == "corsair_ship":
        _draw_corsair_ship(d, W, H, pal, ss)
    elif kind == "sea_serpent":
        _draw_sea_serpent(d, W, H, pal, ss)
    else:
        _draw_leviathan(d, W, H, pal, ss)

    if flip_x:
        img = img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return img.resize((w, h), Image.Resampling.LANCZOS)


def make_compass_rose(radius_2x, mode="papier"):
    """Filigrane 16-strahlige antike Tolkien-Windrose (ohne Buchstaben – die zweisprachigen
    Himmelsrichtungen N/O/S/W bzw. N/E/S/W rendert kartenschmuck.py live beim Sprachwechsel).
    Inklusive zarter, sanft auslaufender Kompass-Strahlen (Loxodromen).
    """
    ss = 3
    # Loxodromen-Halo bis 2.3x Radius, Rose selbst im Kern
    r_core = max(48, int(round(radius_2x)))
    pad_rays = int(round(r_core * 1.15))
    dim = (r_core + pad_rays) * 2
    W = H = dim * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _palette(mode)

    cx = cy = W * 0.5
    R = r_core * 0.88 * ss
    lw = max(2, int(round(0.95 * ss)))
    lw_f = max(1, int(round(0.55 * ss)))

    # 1. Zarte Kompass-Strahlen (16 Loxodromen) sanft nach außen verblassend
    r_max = (r_core + pad_rays - 8) * ss
    for k in range(16):
        a = math.radians(k * 22.5)
        ca, sa = math.cos(a), math.sin(a)
        segs = 6
        for s_i in range(segs):
            f0 = s_i / float(segs)
            f1 = (s_i + 1) / float(segs)
            ra = R * 0.96 + (r_max - R * 0.96) * f0
            rb = R * 0.96 + (r_max - R * 0.96) * f1
            alpha = int(round(pal["rhumb"][3] * (1.0 - f0) * (1.0 if k % 2 == 0 else 0.65)))
            if alpha >= 3:
                d.line(
                    [(cx + ca * ra, cy + sa * ra), (cx + ca * rb, cy + sa * rb)],
                    fill=(*pal["rhumb"][:3], alpha),
                    width=lw_f,
                )

    # 2. Doppelter feiner Gradring mit 32 Teilstrichen
    for rf, col, w_r in (
        (0.92, pal["ink_soft"], lw),
        (0.86, pal["ink_faint"], lw_f),
        (0.81, pal["gold_soft"], lw_f),
        (0.36, pal["ink_faint"], lw_f),
    ):
        rr = R * rf
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=col, width=w_r)
    for deg in range(0, 360, 15):
        a = math.radians(deg)
        r0 = R * (0.81 if deg % 45 == 0 else 0.86)
        r1 = R * 0.92
        d.line([(cx + math.cos(a) * r0, cy + math.sin(a) * r0),
                (cx + math.cos(a) * r1, cy + math.sin(a) * r1)],
               fill=pal["ink_soft"], width=lw_f)

    # 3. 8 Nebenstrahlen (22.5°)
    for k in range(8):
        a = math.radians(k * 45.0 + 22.5)
        tip = (cx + math.cos(a) * R * 0.64, cy + math.sin(a) * R * 0.64)
        pl = (cx + math.cos(a - 0.14) * R * 0.19, cy + math.sin(a - 0.14) * R * 0.19)
        pr = (cx + math.cos(a + 0.14) * R * 0.19, cy + math.sin(a + 0.14) * R * 0.19)
        d.polygon([(cx, cy), pl, tip], fill=pal["compass_l"])
        d.polygon([(cx, cy), pr, tip], fill=pal["compass_d"])
        d.line([pl, tip, pr], fill=pal["ink"], width=lw_f)

    # 4. 4 Zwischenhimmelsrichtungen (NO, SO, SW, NW)
    for k in range(4):
        a = math.radians(k * 90.0 + 45.0)
        tip = (cx + math.cos(a) * R * 0.84, cy + math.sin(a) * R * 0.84)
        pl = (cx + math.cos(a - 0.21) * R * 0.23, cy + math.sin(a - 0.21) * R * 0.23)
        pr = (cx + math.cos(a + 0.21) * R * 0.23, cy + math.sin(a + 0.21) * R * 0.23)
        d.polygon([(cx, cy), pl, tip], fill=pal["compass_l"])
        d.polygon([(cx, cy), pr, tip], fill=pal["compass_d"])
        d.line([pl, tip, pr], fill=pal["ink"], width=lw)

    # 5. 4 Hauptstrahlen (N mit zarter Fleur-de-Lis / Elben-Spitze in Gold)
    for k in range(4):
        a = math.radians(k * 90.0 - 90.0)
        r_tip = R * (1.06 if k == 0 else 0.98)
        tip = (cx + math.cos(a) * r_tip, cy + math.sin(a) * r_tip)
        pl = (cx + math.cos(a - 0.23) * R * 0.23, cy + math.sin(a - 0.23) * R * 0.23)
        pr = (cx + math.cos(a + 0.23) * R * 0.23, cy + math.sin(a + 0.23) * R * 0.23)
        d.polygon([(cx, cy), pl, tip], fill=pal["gold"] if k == 0 else pal["compass_l"])
        d.polygon([(cx, cy), pr, tip], fill=pal["compass_d"])
        d.line([pl, tip, pr], fill=pal["ink"], width=lw)
        if k == 0:
            # Zierliche Nord-Lilie / Spitzen-Ornament
            ly = cy - R * 0.88
            d.ellipse([cx - R * 0.055, ly - R * 0.055, cx + R * 0.055, ly + R * 0.055],
                      fill=pal["gold"], outline=pal["ink"], width=lw_f)

    # 6. Filigranes Zentrum (doppelte Rosette)
    rc1 = R * 0.13
    rc2 = R * 0.06
    d.ellipse([cx - rc1, cy - rc1, cx + rc1, cy + rc1], fill=pal["compass_l"], outline=pal["ink"], width=lw)
    d.ellipse([cx - rc2, cy - rc2, cx + rc2, cy + rc2], fill=pal["gold"], outline=pal["ink"], width=lw_f)

    return img.resize((dim, dim), Image.Resampling.LANCZOS)


def build_ocean_art_sprites(mode="papier", scale=2):
    """Lädt Positionen & Größen aus kartenschmuck.json und erzeugt alle vorgebackenen
    Meeres-Sprites für den Kachel-Zeichner: Liste von `(x_2x, y_2x, pil_rgba, kind)`.
    """
    if not os.path.isfile(SCHMUCK_JSON):
        return []
    with open(SCHMUCK_JSON, encoding="utf-8") as f:
        cfg = json.load(f)

    sprites = []
    comp = cfg.get("compass")
    if comp:
        sp_c = make_compass_rose(float(comp["radius_1x"]) * scale, mode=mode)
        sprites.append((float(comp["x"]) * scale, float(comp["y"]) * scale, sp_c, "compass"))

    for item in cfg.get("sea_art", []):
        sp = make_sea_art(
            item["kind"],
            float(item["size_1x"]) * scale,
            flip_x=bool(item.get("flip_x")),
            mode=mode,
        )
        sprites.append((float(item["x"]) * scale, float(item["y"]) * scale, sp, item["kind"]))

    return sprites
