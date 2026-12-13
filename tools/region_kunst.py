"""
Regionale Tolkien-Landschaftskunst (direkt in beide Kachelstile 'papier' & 'farbe' gebacken).

Verleiht jeder Region Mittelerdes eine unverwechselbare, nicht-repetitive Handschrift
nach dem Vorbild der CK3-Mod 'Realms in Exile' (flatmap.dds) und klassischer Tolkien-Atlanten:

1. 5 kulturspezifische Dorfstile (ersetzen das einheitliche graue Standard-Dorf):
   - village_shire:  Runde grüne Hobbithöhlen (Smials) mit runden Holztüren & Windmühlen
   - village_rohan:  Steile nordische Holzhallen & strohgedeckte Gehöfte mit Pferdekoppeln
   - village_gondor: Helle Stein-Gehöfte & schlanke Wachtürmchen (Gondor, Arnor, Belfalas)
   - village_harad:  Lehmziegel-Kasbahs mit Terrakotta-Kuppeln & Hofpalmen (Harad, Umbar, Bellakar)
   - village_rhun:   Verzierte Jurten & Steppen-Pavillons in Rot-Ocker & Gold (Rhûn, Khand)

2. 8 regionale Landschafts-Kleinsymbole gegen Eintönigkeit:
   - ruin_arnor:     Verfallene Dúnedain-Wachtürme, Steinbögen & Hügelgräber-Monolithen (Arnor/Eriador)
   - ruin_elven:     Zerbrochene schlanke Elbensäulen & Stechpalmen-Haine (Eregion/Lindon)
   - angmar_spire:   Zackige schwarze Eisen-Monolithen & Hexen-Hügelgräber (Angmar)
   - barrow_rohan:   Grüne Reiter-Grabhügel mit weißen Simbelmynë-Blüten (Rohan)
   - vineyard:       Gepflegte Weinterrassen (Dorwinion & Süd-Gondor)
   - oasis:          Türkisfarbene Wüstenoasen mit geschwungenen Dattelpalmen (Harad/Dünenmeer)
   - desert_mesa:    Verwitterte rote Sandstein-Tafelberge & Felsbögen (Dünenmeer/Fernharad)
   - ice_floe:       Gravierte Packeis-Schollen in der Eisbucht von Forochel

3. 5 große, fein gravierte Tolkien-Folio-Vignetten (Kupferstich- & Lasurstil):
   - withered_dragon: Großer geflügelter Drache in der Verdorrten Heide (Vorbild CK3 flatmap.dds!)
   - rohan_horses:    Galoppierende Pferdeherde in der Ostmark Rohans
   - harad_caravan:   Wüsten-Kamelkarawane im Dünenmeer (Vorbild CK3 flatmap.dds!)
   - mumakil_train:   Schreitende Olifanten (Mûmakil) mit Kriegstürmen in Harad & Mûmakan
"""

import math
import random
from PIL import Image, ImageDraw


def _down(img, w, h):
    return img.resize((w, h), Image.Resampling.LANCZOS)


def _bez(p0, p1, p2, p3, n=18):
    pts = []
    for i in range(n + 1):
        t = i / float(n)
        mt = 1.0 - t
        x = (mt ** 3) * p0[0] + 3 * (mt ** 2) * t * p1[0] + 3 * mt * (t ** 2) * p2[0] + (t ** 3) * p3[0]
        y = (mt ** 3) * p0[1] + 3 * (mt ** 2) * t * p1[1] + 3 * mt * (t ** 2) * p2[1] + (t ** 3) * p3[1]
        pts.append((x, y))
    return pts


def _qbez(p0, p1, p2, n=14):
    pts = []
    for i in range(n + 1):
        t = i / float(n)
        mt = 1.0 - t
        x = (mt ** 2) * p0[0] + 2 * mt * t * p1[0] + (t ** 2) * p2[0]
        y = (mt ** 2) * p0[1] + 2 * mt * t * p1[1] + (t ** 2) * p2[1]
        pts.append((x, y))
    return pts


# --------------------------------------------------------------------------- 1. 5 Regionale Dorfstile
def make_village_shire(variant=0, size=(38, 28), mode="papier"):
    """Auenland: runde grüne Hobbithöhlen (Smials) mit runden Türen, Schornstein & gelegentlich Windmühle."""
    rng = random.Random(6100 + variant * 53)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (52, 38, 26, 232) if mode == "papier" else (34, 28, 20, 240)
    turf_l = (146, 174, 102, 238) if mode == "farbe" else (164, 174, 126, 232)
    turf_d = (98, 128, 66, 240) if mode == "farbe" else (124, 134, 92, 235)
    wall = (232, 222, 196, 242)
    door_cols = ((168, 124, 46, 245), (72, 124, 72, 245), (156, 68, 52, 245), (68, 102, 146, 245))
    lw = max(2, int(1.0 * ss))

    # Zwei runde grüne Smial-Hügel mit runder Holztür & rauchendem Schornstein
    spots = [(W * 0.34, H * 0.72, W * 0.25, H * 0.32), (W * 0.68, H * 0.76, W * 0.23, H * 0.28)]
    for idx, (cx, by, rx, ry) in enumerate(spots):
        # Hügelkuppe
        d.pieslice([cx - rx, by - ry, cx + rx, by + ry * 0.72], 180, 360, fill=turf_l, outline=ink, width=lw)
        d.pieslice([cx, by - ry, cx + rx, by + ry * 0.72], 270, 360, fill=turf_d)
        d.line([(cx - rx, by), (cx + rx, by)], fill=ink, width=lw)
        # Helle Stirnwand + runde Hobbits-Tür
        fw = rx * 0.62
        fh = ry * 0.60
        d.pieslice([cx - fw, by - fh, cx + fw, by + fh * 0.55], 180, 360, fill=wall, outline=ink, width=max(1, lw - 1))
        dr = min(fw, fh) * 0.44
        dc = door_cols[(variant + idx) % len(door_cols)]
        d.ellipse([cx - dr, by - dr * 1.9, cx + dr, by + dr * 0.1], fill=dc, outline=ink, width=max(1, int(0.8 * ss)))
        # Kleiner Kamin auf dem Dach
        kx = cx + rx * 0.28
        d.rectangle([kx - 1.4 * ss, by - ry * 1.15, kx + 1.4 * ss, by - ry * 0.70], fill=(142, 92, 68, 240), outline=ink, width=max(1, int(0.7 * ss)))

    # Bei jeder 3. Variante kleine hölzerne Windmühle im Hintergrund
    if variant % 3 == 0:
        mx, my = W * 0.52, H * 0.50
        d.polygon([(mx - 3.2 * ss, my + 8 * ss), (mx - 2.0 * ss, my - 4 * ss),
                   (mx + 2.0 * ss, my - 4 * ss), (mx + 3.2 * ss, my + 8 * ss)], fill=wall, outline=ink)
        d.polygon([(mx - 2.6 * ss, my - 4 * ss), (mx, my - 7.5 * ss), (mx + 2.6 * ss, my - 4 * ss)], fill=(154, 96, 62, 242), outline=ink)
        for ang in (0.55, 2.12, 3.69, 5.26):
            d.line([(mx, my - 3.2 * ss), (mx + math.cos(ang) * 7.2 * ss, my - 3.2 * ss + math.sin(ang) * 7.2 * ss)],
                   fill=ink, width=max(1, int(0.95 * ss)))

    return _down(img, w, h)


def make_village_rohan(variant=0, size=(38, 28), mode="papier"):
    """Rohan & Rhovanion: steil gegiebelte Holzhallen mit Strohdach, Firsthörnern & Holzzaun."""
    rng = random.Random(6200 + variant * 59)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (50, 36, 24, 232) if mode == "papier" else (34, 26, 18, 240)
    wood = (168, 134, 94, 240)
    thatch_l = (206, 176, 108, 242) if mode == "farbe" else (196, 174, 126, 236)
    thatch_d = (146, 118, 66, 242)
    lw = max(2, int(1.0 * ss))

    # Kleine Holz-Palisade/Koppel im Hintergrund
    d.line([(W * 0.12, H * 0.76), (W * 0.88, H * 0.76)], fill=ink, width=max(1, int(0.75 * ss)))
    for px_f in (0.16, 0.28, 0.74, 0.84):
        d.line([(W * px_f, H * 0.68), (W * px_f, H * 0.80)], fill=ink, width=max(1, int(0.8 * ss)))

    # Steile Langhalle + kleines Nebengehöft
    halls = [(W * 0.44, H * 0.78, W * 0.34, H * 0.42), (W * 0.74, H * 0.82, W * 0.22, H * 0.28)]
    if variant % 2 == 1:
        halls = [(W * 0.58, H * 0.78, W * 0.34, H * 0.42), (W * 0.26, H * 0.82, W * 0.22, H * 0.28)]

    for cx, by, hw, hh in halls:
        wh = hh * 0.44
        d.rectangle([cx - hw * 0.46, by - wh, cx + hw * 0.46, by], fill=wood, outline=ink, width=lw)
        # Steiles Strohdach mit gekreuzten Firsthörnern
        apex = (cx, by - hh)
        d.polygon([(cx - hw * 0.56, by - wh + ss), apex, (cx, by - wh + ss)], fill=thatch_l)
        d.polygon([apex, (cx + hw * 0.56, by - wh + ss), (cx, by - wh + ss)], fill=thatch_d)
        d.line([(cx - hw * 0.56, by - wh + ss), apex, (cx + hw * 0.56, by - wh + ss)], fill=ink, width=lw)
        d.line([(cx - 1.8 * ss, by - hh - 1.8 * ss), (cx + 1.8 * ss, by - hh + 1.4 * ss)], fill=ink, width=max(1, int(0.85 * ss)))
        d.line([(cx + 1.8 * ss, by - hh - 1.8 * ss), (cx - 1.8 * ss, by - hh + 1.4 * ss)], fill=ink, width=max(1, int(0.85 * ss)))
        # Dunkle Tür
        d.rectangle([cx - 1.5 * ss, by - wh * 0.65, cx + 1.5 * ss, by], fill=ink)

    return _down(img, w, h)


def make_village_gondor(variant=0, size=(38, 28), mode="papier"):
    """Gondor & Belfalas: weiße/helle Steinhäuser, Ziegeldächer & schlankes Wachtürmchen."""
    rng = random.Random(6300 + variant * 61)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (50, 40, 30, 232) if mode == "papier" else (34, 32, 28, 240)
    stone = (238, 232, 214, 242)
    stone_sh = (196, 188, 168, 240)
    roof = (118, 132, 148, 242) if mode == "farbe" else (142, 128, 112, 238)
    lw = max(2, int(1.0 * ss))

    # Schlankes weißes Wachtürmchen + 2 Steinhäuser
    tx = W * (0.32 if variant % 2 == 0 else 0.68)
    d.rectangle([tx - 3.6 * ss, H * 0.24, tx + 3.6 * ss, H * 0.80], fill=stone, outline=ink, width=lw)
    d.rectangle([tx, H * 0.24, tx + 3.6 * ss, H * 0.80], fill=stone_sh)
    d.polygon([(tx - 4.4 * ss, H * 0.24), (tx, H * 0.10), (tx + 4.4 * ss, H * 0.24)], fill=roof, outline=ink)

    for hx, hy, hw, hh in ((W * 0.56, H * 0.82, W * 0.28, H * 0.34), (W * 0.22 if variant % 2 == 1 else W * 0.78, H * 0.84, W * 0.22, H * 0.26)):
        wh = hh * 0.55
        d.rectangle([hx - hw * 0.46, hy - wh, hx + hw * 0.46, hy], fill=stone, outline=ink, width=lw)
        d.polygon([(hx - hw * 0.54, hy - wh), (hx, hy - hh), (hx + hw * 0.54, hy - wh)], fill=roof, outline=ink)
        d.rectangle([hx - 1.2 * ss, hy - wh * 0.58, hx + 1.2 * ss, hy], fill=ink)

    return _down(img, w, h)


def make_village_harad(variant=0, size=(38, 28), mode="papier"):
    """Harad, Umbar & Bellakar: sonnengebackene Lehmziegel-Kasbahs mit Kuppeldächern & Hofpalme."""
    rng = random.Random(6400 + variant * 67)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (62, 42, 26, 232) if mode == "papier" else (46, 30, 18, 240)
    mud_l = (224, 192, 146, 242) if mode == "farbe" else (218, 198, 162, 238)
    mud_d = (176, 138, 96, 242)
    dome_c = (196, 118, 72, 242) if mode == "farbe" else (182, 132, 92, 236)
    palm_c = (94, 128, 68, 235) if mode == "farbe" else (112, 124, 86, 225)
    lw = max(2, int(1.0 * ss))

    # Flachdach-Kasbah mit Terrakotta-Kuppel + Nebengebäude
    cx = W * 0.44
    by = H * 0.82
    d.rectangle([cx - 8.5 * ss, by - 9.5 * ss, cx + 8.5 * ss, by], fill=mud_l, outline=ink, width=lw)
    d.rectangle([cx + 1.5 * ss, by - 9.5 * ss, cx + 8.5 * ss, by], fill=mud_d)
    # Runde Kuppel obenauf
    d.pieslice([cx - 5.2 * ss, by - 15.0 * ss, cx + 5.2 * ss, by - 4.8 * ss], 180, 360, fill=dome_c, outline=ink, width=lw)
    # Bogen-Tor
    d.pieslice([cx - 2.2 * ss, by - 5.2 * ss, cx + 2.2 * ss, by + 2.0 * ss], 180, 360, fill=ink)
    # Kleines kubisches Nebenhaus
    nx = W * 0.72
    d.rectangle([nx - 4.8 * ss, by - 7.0 * ss, nx + 4.8 * ss, by], fill=mud_l, outline=ink, width=lw)
    # Kleine geschwungene Dattelpalme neben dem Hof
    px = W * (0.18 if variant % 2 == 0 else 0.84)
    d.line([(px, by), (px + (1.6 if px < W * 0.5 else -1.6) * ss, by - 11.5 * ss)], fill=ink, width=max(1, int(1.1 * ss)))
    top_p = (px + (1.6 if px < W * 0.5 else -1.6) * ss, by - 11.5 * ss)
    for ang in (-2.6, -2.0, -1.1, -0.5, 0.1):
        d.line([top_p, (top_p[0] + math.cos(ang) * 4.5 * ss, top_p[1] + math.sin(ang) * 3.8 * ss)],
               fill=palm_c, width=max(1, int(1.0 * ss)))

    return _down(img, w, h)


def make_village_rhun(variant=0, size=(38, 28), mode="papier"):
    """Rhûn & Khand: runde Steppen-Jurten & rote/goldene Nomaden-Pavillons."""
    rng = random.Random(6500 + variant * 73)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (56, 36, 24, 232) if mode == "papier" else (38, 24, 16, 240)
    felt = (232, 220, 192, 242)
    band = (168, 62, 46, 238)
    gold = (196, 154, 68, 238)
    lw = max(2, int(1.0 * ss))

    for cx, by, rw, rh in ((W * 0.34, H * 0.80, W * 0.24, H * 0.32), (W * 0.68, H * 0.82, W * 0.22, H * 0.29)):
        # Zylinderwand der Jurte
        d.rectangle([cx - rw * 0.5, by - rh * 0.52, cx + rw * 0.5, by], fill=felt, outline=ink, width=lw)
        # Kegeldach mit rotem Dekorband
        d.polygon([(cx - rw * 0.56, by - rh * 0.50), (cx, by - rh * 1.04), (cx + rw * 0.56, by - rh * 0.50)], fill=felt, outline=ink)
        d.line([(cx - rw * 0.50, by - rh * 0.50), (cx + rw * 0.50, by - rh * 0.50)], fill=band, width=max(2, int(1.3 * ss)))
        d.ellipse([cx - 1.3 * ss, by - rh * 1.12, cx + 1.3 * ss, by - rh * 0.96], fill=gold, outline=ink, width=max(1, int(0.6 * ss)))
        d.rectangle([cx - 1.4 * ss, by - rh * 0.38, cx + 1.4 * ss, by], fill=ink)

    return _down(img, w, h)


# --------------------------------------------------------------------------- 2. 8 Regionale Landschafts-Kleinsymbole
def make_ruin_arnor(variant=0, size=(34, 34), mode="papier"):
    """Arnor & Hügelgräberhöhen: verwitterte Dúnedain-Wachturmruinen, gebrochene Bögen & Hügelgräber."""
    rng = random.Random(7100 + variant * 47)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (58, 46, 36, 224) if mode == "papier" else (40, 36, 32, 232)
    stone_l = (204, 196, 178, 228)
    stone_d = (146, 138, 122, 232)
    moss = (118, 142, 92, 185) if mode == "farbe" else (136, 146, 108, 170)
    lw = max(1, int(0.95 * ss))

    if variant % 3 == 0:
        # Zerbrochener Dúnedain-Wachturm mit schräger Abbruchkante
        pts = [
            (W * 0.30, H * 0.84), (W * 0.32, H * 0.28), (W * 0.44, H * 0.36),
            (W * 0.54, H * 0.22), (W * 0.66, H * 0.42), (W * 0.68, H * 0.84),
        ]
        d.polygon(pts, fill=stone_l)
        d.polygon([(W * 0.50, H * 0.30), (W * 0.54, H * 0.22), (W * 0.66, H * 0.42), (W * 0.68, H * 0.84), (W * 0.50, H * 0.84)], fill=stone_d)
        d.polygon(pts, outline=ink, width=lw)
        d.ellipse([W * 0.20, H * 0.78, W * 0.80, H * 0.88], fill=moss)
    elif variant % 3 == 1:
        # Hügelgrab (Barrow) mit verwittertem Menhir / Monolith obenauf
        d.pieslice([W * 0.12, H * 0.52, W * 0.88, H * 1.02], 180, 360, fill=moss, outline=ink, width=lw)
        # Schiefer Grab-Monolith
        mon = [(W * 0.44, H * 0.58), (W * 0.46, H * 0.24), (W * 0.55, H * 0.22), (W * 0.58, H * 0.58)]
        d.polygon(mon, fill=stone_l, outline=ink)
        # Kleiner Steinbogen-Eingang
        d.pieslice([W * 0.41, H * 0.68, W * 0.59, H * 0.90], 180, 360, fill=(44, 38, 34, 220), outline=ink, width=lw)
    else:
        # Zerbrochene Stein-Arkade / Ruinenmauer
        for sx, sh in ((0.24, 0.36), (0.58, 0.44)):
            d.rectangle([W * sx, H * sh, W * (sx + 0.16), H * 0.84], fill=stone_l, outline=ink, width=lw)
        d.arc([W * 0.28, H * 0.36, W * 0.68, H * 0.68], 185, 340, fill=ink, width=max(2, int(1.6 * ss)))
        d.line([(W * 0.14, H * 0.84), (W * 0.86, H * 0.84)], fill=ink, width=lw)

    return _down(img, w, h)


def make_ruin_elven(variant=0, size=(34, 34), mode="papier"):
    """Eregion (Hulsten) & Lindon: zerbrochene schlanke weiße Elbensäulen & Stechpalmen-Hain."""
    rng = random.Random(7200 + variant * 53)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (64, 54, 42, 215)
    marble = (242, 238, 226, 232)
    holly = (76, 114, 72, 224) if mode == "farbe" else (106, 124, 92, 212)
    lw = max(1, int(0.85 * ss))

    # 2–3 schlanke gebrochene Elbensäulen
    cols = [(0.30, 0.24), (0.52, 0.38), (0.72, 0.48)] if variant % 2 == 0 else [(0.28, 0.42), (0.54, 0.22)]
    for cx_f, top_f in cols:
        cx = W * cx_f
        d.rectangle([cx - 2.0 * ss, H * top_f, cx + 2.0 * ss, H * 0.84], fill=marble, outline=ink, width=lw)
        d.rectangle([cx - 3.0 * ss, H * 0.80, cx + 3.0 * ss, H * 0.85], fill=marble, outline=ink, width=lw)
    # Dunkelgrüne Stechpalmen-Büsche am Fuß
    for bx, by, br in ((0.22, 0.78, 0.14), (0.66, 0.80, 0.16)):
        d.ellipse([W * (bx - br), H * (by - br * 0.8), W * (bx + br), H * (by + br * 0.6)], fill=holly, outline=ink, width=lw)

    return _down(img, w, h)


def make_angmar_spire(variant=0, size=(34, 38), mode="papier"):
    """Angmar: schroffe schwarze Eisen-Monolithen & düstere Hexen-Felsen."""
    rng = random.Random(7300 + variant * 59)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (28, 24, 28, 238)
    iron_l = (92, 86, 94, 232) if mode == "papier" else (68, 66, 76, 238)
    iron_d = (44, 38, 46, 240)
    lw = max(1, int(0.95 * ss))

    # 2–3 spitze, leicht geneigte schwarze Zacken-Monolithen
    spires = [
        (0.32, 0.36, 0.14, -0.05),
        (0.54, 0.16, 0.18, 0.03),
        (0.72, 0.44, 0.13, 0.06),
    ]
    for cx_f, top_f, bw_f, tilt in spires:
        cx, by = W * cx_f, H * 0.86
        tip = (cx + W * tilt, H * top_f)
        bl, br = (cx - W * bw_f * 0.5, by), (cx + W * bw_f * 0.5, by)
        d.polygon([bl, tip, (cx, by)], fill=iron_l)
        d.polygon([tip, br, (cx, by)], fill=iron_d)
        d.line([bl, tip, br], fill=ink, width=lw)
    d.line([(W * 0.16, H * 0.86), (W * 0.84, H * 0.86)], fill=ink, width=lw)

    return _down(img, w, h)


def make_barrow_rohan(variant=0, size=(36, 22), mode="papier"):
    """Rohan: sanfte grüne Reiter-Grabhügel mit winzigen weißen Simbelmynë-Sternblüten."""
    rng = random.Random(7400 + variant * 61)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (66, 56, 40, 195)
    mound_l = (162, 178, 108, 220) if mode == "farbe" else (178, 182, 138, 215)
    mound_d = (122, 138, 82, 222) if mode == "farbe" else (142, 146, 108, 218)
    blossom = (252, 250, 238, 240)
    lw = max(1, int(0.85 * ss))

    for cx, by, rx, ry in ((W * 0.36, H * 0.80, W * 0.28, H * 0.38), (W * 0.68, H * 0.84, W * 0.24, H * 0.32)):
        d.pieslice([cx - rx, by - ry, cx + rx, by + ry * 0.72], 180, 360, fill=mound_l, outline=ink, width=lw)
        d.pieslice([cx, by - ry, cx + rx, by + ry * 0.72], 270, 360, fill=mound_d)
        d.line([(cx - rx, by), (cx + rx, by)], fill=ink, width=lw)
        # Winzige weiße Simbelmynë-Blüten auf dem Hügel
        for _ in range(4):
            fx = cx + rng.uniform(-rx * 0.55, rx * 0.55)
            fy = by - rng.uniform(ry * 0.18, ry * 0.68)
            d.ellipse([fx - 0.85 * ss, fy - 0.85 * ss, fx + 0.85 * ss, fy + 0.85 * ss], fill=blossom)

    return _down(img, w, h)


def make_vineyard(variant=0, size=(42, 24), mode="papier"):
    """Dorwinion & Süd-Gondor: gepflegte, leicht gewellte Weinterrassen-Reihen."""
    rng = random.Random(7500 + variant * 67)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    vine_g = (96, 134, 72, 205) if mode == "farbe" else (112, 126, 86, 190)
    grape = (118, 62, 86, 185) if mode == "farbe" else (114, 76, 78, 165)
    ink = (68, 54, 38, 165)
    lw = max(1, int(0.85 * ss))

    for row in range(4):
        y = H * (0.24 + row * 0.18)
        x0 = W * (0.10 + (row % 2) * 0.06)
        x1 = W * (0.90 - ((row + 1) % 2) * 0.06)
        d.line([(x0, y), (x1, y + rng.uniform(-2 * ss, 2 * ss))], fill=ink, width=lw)
        for k in range(5):
            vx = x0 + (x1 - x0) * (k + 0.5) / 5.0
            vy = y - 1.2 * ss
            d.ellipse([vx - 2.2 * ss, vy - 1.5 * ss, vx + 2.2 * ss, vy + 1.5 * ss], fill=vine_g)
            if (k + row + variant) % 3 == 0:
                d.ellipse([vx - 0.8 * ss, vy - 0.4 * ss, vx + 0.8 * ss, vy + 1.1 * ss], fill=grape)

    return _down(img, w, h)


def make_oasis(variant=0, size=(46, 32), mode="papier"):
    """Harad & Dünenmeer: türkisfarbene Oasen-Quelle mit geschwungenen Dattelpalmen."""
    rng = random.Random(7600 + variant * 71)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (58, 42, 26, 224)
    pool = (84, 152, 154, 212) if mode == "farbe" else (116, 148, 142, 198)
    green = (118, 156, 82, 205) if mode == "farbe" else (138, 152, 102, 192)
    palm_d = (68, 108, 56, 232) if mode == "farbe" else (88, 106, 72, 224)
    lw = max(1, int(0.95 * ss))

    # Grüner Uferkranz + türkises Oasenbecken
    d.ellipse([W * 0.14, H * 0.56, W * 0.86, H * 0.90], fill=green)
    d.ellipse([W * 0.24, H * 0.62, W * 0.76, H * 0.85], fill=pool, outline=ink, width=lw)

    # 3 anmutig gebogene Dattelpalmen rund um das Wasser
    palms = [(0.26, 0.68, -0.08, 0.38), (0.50, 0.60, 0.04, 0.44), (0.74, 0.68, 0.09, 0.36)]
    for bx_f, by_f, lean_f, h_f in palms:
        bx, by = W * bx_f, H * by_f
        top = (bx + W * lean_f, by - H * h_f)
        mid = (bx + W * lean_f * 0.35, by - H * h_f * 0.55)
        d.line([(bx, by), mid, top], fill=ink, width=max(2, int(1.3 * ss)), joint="curve")
        for ang in (-2.7, -2.1, -1.5, -0.8, -0.2, 0.3):
            frond = _qbez(
                top,
                (top[0] + math.cos(ang) * W * 0.09, top[1] + math.sin(ang) * H * 0.09 - H * 0.03),
                (top[0] + math.cos(ang) * W * 0.15, top[1] + math.sin(ang) * H * 0.11 + H * 0.05),
                8,
            )
            d.line(frond, fill=palm_d, width=max(1, int(1.1 * ss)), joint="curve")

    return _down(img, w, h)


def make_desert_mesa(variant=0, size=(58, 30), mode="papier"):
    """Dünenmeer & Fernharad: verwitterte rote Sandstein-Tafelberge & Steilklippen."""
    rng = random.Random(7700 + variant * 79)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (68, 44, 28, 224)
    mesa_l = (206, 152, 102, 232) if mode == "farbe" else (196, 166, 126, 226)
    mesa_d = (146, 94, 62, 236) if mode == "farbe" else (142, 112, 82, 230)
    top_c = (224, 182, 134, 232) if mode == "farbe" else (216, 194, 158, 228)
    lw = max(2, int(1.0 * ss))

    # Gestufter Tafelberg (flaches Plateau + schroffe Sandstein-Flanken)
    poly = [
        (W * 0.08, H * 0.86), (W * 0.22, H * 0.42), (W * 0.30, H * 0.24),
        (W * 0.68, H * 0.24), (W * 0.78, H * 0.44), (W * 0.92, H * 0.86),
    ]
    d.polygon(poly, fill=mesa_l)
    d.polygon([(W * 0.54, H * 0.24), (W * 0.68, H * 0.24), (W * 0.78, H * 0.44), (W * 0.92, H * 0.86), (W * 0.50, H * 0.86)], fill=mesa_d)
    # Flache Plateau-Oberkante
    d.polygon([(W * 0.28, H * 0.26), (W * 0.32, H * 0.21), (W * 0.66, H * 0.21), (W * 0.70, H * 0.26)], fill=top_c)
    # Horizontale Sandstein-Schichten & vertikale Felsschraffur
    for yf in (0.44, 0.62):
        d.line([(W * 0.24, H * yf), (W * 0.76, H * yf)], fill=(*ink[:3], 110), width=max(1, int(0.75 * ss)))
    d.line(poly, fill=ink, width=lw)

    return _down(img, w, h)


def make_ice_floe(variant=0, size=(52, 26), mode="papier"):
    """Eisbucht von Forochel: gravierte Packeis-Schollen & Schneekanten auf dem Eismeer."""
    rng = random.Random(7800 + variant * 83)
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (58, 76, 90, 175) if mode == "papier" else (34, 58, 78, 195)
    ice_top = (242, 248, 252, 215)
    ice_side = (182, 206, 222, 215)
    lw = max(1, int(0.85 * ss))

    # 2 kantige Eisschollen mit plastischer Eiskante
    floes = [(W * 0.36, H * 0.56, W * 0.28, H * 0.22), (W * 0.72, H * 0.64, W * 0.20, H * 0.16)]
    for cx, cy, rx, ry in floes:
        top = [
            (cx - rx, cy), (cx - rx * 0.55, cy - ry), (cx + rx * 0.45, cy - ry * 0.85),
            (cx + rx, cy + ry * 0.15), (cx + rx * 0.40, cy + ry * 0.75), (cx - rx * 0.65, cy + ry * 0.65),
        ]
        bot = [(x, y + 2.4 * ss) for x, y in top[3:]] + list(reversed(top[3:]))
        d.polygon(bot, fill=ice_side)
        d.polygon(top, fill=ice_top)
        d.polygon(top, outline=ink, width=lw)

    return _down(img, w, h)


def make_barrow_eriador(variant=0, size=(44, 34), mode="papier"):
    """Hügelgräberhöhen (Tyrn Gorthad): alte Dúnedain-/Cardolan-Grabhügel mit
    Steinkammer-Eingängen, verwitterten Menhiren & grauem Nebelgras.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (52, 46, 38, 228) if mode == "papier" else (36, 38, 34, 238)
    turf_l = (144, 152, 118, 232) if mode == "farbe" else (168, 166, 134, 226)
    turf_d = (98, 108, 84, 234) if mode == "farbe" else (130, 128, 102, 228)
    stone_l = (206, 204, 194, 238)
    stone_d = (140, 138, 130, 238)
    portal = (34, 32, 36, 232)
    lw = max(1, int(0.95 * ss))

    # Großer Grabhügel (bei geraden Varianten Doppelhügel für charakteristische Silhouette)
    by = H * 0.84
    if variant % 2 == 0:
        d.pieslice([W * 0.44, H * 0.44, W * 0.94, H * 1.12], 180, 360, fill=turf_d, outline=ink, width=lw)
        d.pieslice([W * 0.08, H * 0.34, W * 0.72, H * 1.18], 180, 360, fill=turf_l, outline=ink, width=lw)
        d.pieslice([W * 0.40, H * 0.34, W * 0.72, H * 1.18], 270, 360, fill=turf_d)
        cx = W * 0.40
    else:
        d.pieslice([W * 0.12, H * 0.36, W * 0.88, H * 1.16], 180, 360, fill=turf_l, outline=ink, width=lw)
        d.pieslice([W * 0.50, H * 0.36, W * 0.88, H * 1.16], 270, 360, fill=turf_d)
        cx = W * 0.50
    d.line([(W * 0.06, by), (W * 0.94, by)], fill=ink, width=lw)

    # Dunkler Steinkammer-Eingang (Dolmen / Trilithen-Tor) im Hügel
    pw = W * 0.14
    ph = H * 0.22
    d.rectangle([cx - pw * 0.72, by - ph, cx + pw * 0.72, by], fill=portal, outline=ink, width=lw)
    # Deckstein & zwei seitliche Tragsteine
    d.rectangle([cx - pw * 1.05, by - ph - 2.2 * ss, cx + pw * 1.05, by - ph + 0.8 * ss], fill=stone_l, outline=ink, width=lw)
    d.rectangle([cx - pw * 0.95, by - ph, cx - pw * 0.62, by], fill=stone_d, outline=ink, width=max(1, lw - 1))
    d.rectangle([cx + pw * 0.62, by - ph, cx + pw * 0.95, by], fill=stone_d, outline=ink, width=max(1, lw - 1))

    # Verwitterte stehende Menhire auf oder neben dem Hügel
    menhirs = [
        (cx - W * 0.05, H * 0.40, W * 0.07, H * 0.22),
        (cx + W * 0.24, by, W * 0.06, H * 0.20),
    ]
    if variant % 3 == 1:
        menhirs.append((cx - W * 0.26, by, W * 0.055, H * 0.18))
    for mx, my, mw_m, mh_m in menhirs:
        pts = [
            (mx - mw_m * 0.5, my), (mx - mw_m * 0.36, my - mh_m * 0.88),
            (mx + mw_m * 0.12, my - mh_m), (mx + mw_m * 0.5, my - mh_m * 0.72),
            (mx + mw_m * 0.45, my),
        ]
        d.polygon(pts, fill=stone_l, outline=ink)

    return _down(img, w, h)


def make_elven_spire(variant=0, size=(36, 44), mode="papier"):
    """Graue Anfurten (Mithlond) & Lindon: schlanke weiße Elben-Hafentürme,
    lichte Kuppeln & geschwungene Arkaden direkt im Kachelbild.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (54, 48, 42, 224) if mode == "papier" else (36, 42, 52, 232)
    marble = (248, 246, 238, 244)
    marble_sh = (210, 214, 220, 242) if mode == "farbe" else (216, 210, 196, 240)
    roof = (118, 152, 184, 244) if mode == "farbe" else (146, 156, 162, 238)
    gold = (212, 178, 92, 240)
    lw = max(1, int(0.85 * ss))
    by = H * 0.88

    # Terrassen-Sockel mit Elbenbogen
    d.rectangle([W * 0.16, by - H * 0.14, W * 0.84, by], fill=marble, outline=ink, width=lw)
    d.pieslice([W * 0.38, by - H * 0.12, W * 0.62, by + H * 0.04], 180, 360, fill=ink)

    # Schlanker Hauptturm + 1–2 zierliche Begleittürmchen
    towers = [(W * 0.50, H * 0.14, W * 0.20)]
    if variant % 2 == 0:
        towers.append((W * 0.28, H * 0.36, W * 0.14))
        towers.append((W * 0.74, H * 0.42, W * 0.13))
    else:
        towers.append((W * 0.72, H * 0.32, W * 0.15))

    for tx, ty, tw_t in towers:
        d.rectangle([tx - tw_t * 0.5, ty + H * 0.14, tx + tw_t * 0.5, by - H * 0.13], fill=marble, outline=ink, width=lw)
        d.rectangle([tx, ty + H * 0.14, tx + tw_t * 0.5, by - H * 0.13], fill=marble_sh)
        # Geschwungener Spitzhelm / silberblaue Elben-Kuppel
        spire = [(tx - tw_t * 0.64, ty + H * 0.14), (tx, ty), (tx + tw_t * 0.64, ty + H * 0.14)]
        d.polygon(spire, fill=roof, outline=ink)
        d.ellipse([tx - 1.1 * ss, ty - 1.6 * ss, tx + 1.1 * ss, ty + 0.6 * ss], fill=gold)

    return _down(img, w, h)


# --------------------------------------------------------------------------- 3. Große Tolkien-Folio-Vignetten
def _vignette_palette(mode):
    if mode == "farbe":
        return {
            "ink":       (42, 28, 18, 222),
            "ink_s":     (70, 50, 34, 155),
            "ink_f":     (92, 70, 48, 98),
            "dragon_l":  (166, 62, 46, 178),
            "dragon_d":  (112, 34, 28, 195),
            "dragon_w":  (192, 92, 62, 148),
            "gold":      (204, 162, 72, 210),
            "cloth":     (228, 216, 186, 212),
            "crimson":   (156, 48, 38, 210),
            "hide_l":    (128, 114, 98, 195),
            "hide_d":    (82, 70, 58, 210),
            "horse_l":   (238, 232, 212, 218),
            "horse_b":   (148, 108, 72, 210),
        }
    return {
        "ink":       (54, 38, 24, 210),
        "ink_s":     (84, 62, 42, 145),
        "ink_f":     (108, 86, 62, 92),
        "dragon_l":  (156, 68, 52, 162),
        "dragon_d":  (108, 42, 34, 178),
        "dragon_w":  (178, 96, 68, 134),
        "gold":      (178, 136, 64, 196),
        "cloth":     (234, 224, 198, 204),
        "crimson":   (146, 56, 44, 195),
        "hide_l":    (138, 122, 102, 182),
        "hide_d":    (94, 78, 62, 198),
        "horse_l":   (242, 236, 216, 208),
        "horse_b":   (146, 112, 78, 196),
    }


def make_withered_dragon(size_2x=270, mode="papier"):
    """Fein gravierter Tolkien-Drache (Kupferstich-Stil wie auf Tolkiens Hobbit-Karte)
    für die Verdorrte Heide – geschwungener, geringelter Drachenleib, gefächerte Schwingen
    und gehörnter Kopf ohne steife Strichbeine.
    """
    ss = 3
    w = int(round(size_2x))
    h = int(round(size_2x * 0.56))
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _vignette_palette(mode)
    lw = max(2, int(round(0.85 * ss)))
    lw_t = max(1, int(round(0.48 * ss)))

    # 1. Eleganter S-geschwungener Drachenleib (eingerollter Schwanz links -> Brust -> hochgereckter Hals rechts)
    tail_c = _bez((W * 0.14, H * 0.68), (W * 0.04, H * 0.52), (W * 0.18, H * 0.38), (W * 0.28, H * 0.62), 16)
    torso = _bez((W * 0.28, H * 0.62), (W * 0.38, H * 0.80), (W * 0.52, H * 0.44), (W * 0.68, H * 0.56), 20)
    neck = _bez((W * 0.68, H * 0.56), (W * 0.76, H * 0.60), (W * 0.74, H * 0.36), (W * 0.82, H * 0.32), 14)
    full_s = tail_c + torso[1:] + neck[1:]

    upper, lower = [], []
    n = len(full_s)
    for i, (px, py) in enumerate(full_s):
        u = i / float(n - 1)
        # Schlanke, harmonische Verjüngung: spitzer Schwanz -> kräftige Brust (u~0.62) -> edler Hals
        rad = H * (0.012 + 0.072 * math.sin(math.pi * min(1.0, u * 1.04)) ** 1.05)
        if u > 0.76:
            rad *= 0.62
        p0 = full_s[max(0, i - 1)]
        p1 = full_s[min(n - 1, i + 1)]
        tx, ty = p1[0] - p0[0], p1[1] - p0[1]
        tl = math.hypot(tx, ty) or 1.0
        nx, ny = ty / tl, -tx / tl
        upper.append((px + nx * rad, py + ny * rad))
        lower.append((px - nx * rad, py - ny * rad))

    # 2. Hinterer Flügel (dunkler schattiert, leicht nach vorn geschwungen)
    b_root = (W * 0.54, H * 0.50)
    b_elbow = (W * 0.50, H * 0.18)
    b_tips = [(W * 0.64, H * 0.14), (W * 0.67, H * 0.28), (W * 0.62, H * 0.38), (W * 0.58, H * 0.48)]
    d.polygon([b_root, b_elbow] + b_tips, fill=pal["dragon_d"])
    for tp in b_tips:
        d.line([b_elbow, tp], fill=pal["ink_s"], width=lw_t)
    d.line([b_root, b_elbow, b_tips[0]], fill=pal["ink"], width=lw)
    for i in range(len(b_tips) - 1):
        arc = _qbez(b_tips[i], ((b_tips[i][0] + b_tips[i + 1][0]) * 0.5 - W * 0.015,
                                (b_tips[i][1] + b_tips[i + 1][1]) * 0.5 - H * 0.025), b_tips[i + 1], 7)
        d.line(arc, fill=pal["ink"], width=lw_t, joint="curve")

    # 3. Drachenkörper mit feinen Bauchschuppen & zarten Rückenzacken
    body_poly = upper + list(reversed(lower))
    d.polygon(body_poly, fill=pal["dragon_l"])
    for i in range(6, n - 5, 2):
        d.line([upper[i], lower[i]], fill=pal["ink_f"], width=lw_t)
    for i in range(8, n - 6, 3):
        ux, uy = upper[i]
        d.line([(ux, uy), (ux - W * 0.006, uy - H * 0.026)], fill=pal["ink"], width=lw_t)
    d.line(upper, fill=pal["ink"], width=lw, joint="curve")
    d.line(lower, fill=pal["ink"], width=lw, joint="curve")

    # Zierliche Pfeilspitze am eingerollten Schwanzende
    t0 = full_s[0]
    t_tip = [(t0[0], t0[1]), (t0[0] + W * 0.028, t0[1] + H * 0.022),
             (t0[0] + W * 0.008, t0[1] + H * 0.052), (t0[0] - W * 0.014, t0[1] + H * 0.028)]
    d.polygon(t_tip, fill=pal["dragon_d"], outline=pal["ink"])

    # 4. Großer vorderer Schwingen-Flügel mit gebogener Vorderkante & Fächerrippen
    root = (W * 0.57, H * 0.52)
    elbow = (W * 0.42, H * 0.16)
    tips = [(W * 0.24, H * 0.22), (W * 0.29, H * 0.36), (W * 0.38, H * 0.46), (W * 0.48, H * 0.52)]
    d.polygon([root, elbow] + tips, fill=pal["dragon_w"])
    for tp in tips:
        d.line([elbow, tp], fill=pal["ink_s"], width=lw_t)
    d.line([root, elbow, tips[0]], fill=pal["ink"], width=lw)
    for i in range(len(tips) - 1):
        arc = _qbez(tips[i], ((tips[i][0] + tips[i + 1][0]) * 0.5 + W * 0.018,
                              (tips[i][1] + tips[i + 1][1]) * 0.5 - H * 0.030), tips[i + 1], 8)
        d.line(arc, fill=pal["ink"], width=lw_t, joint="curve")

    # 5. Gehörnter Drachenkopf rechts mit winziger geschwungener Flammenzunge (keine Strichbeine!)
    head = [
        (W * 0.80, H * 0.29), (W * 0.87, H * 0.28), (W * 0.93, H * 0.33),
        (W * 0.86, H * 0.36), (W * 0.80, H * 0.35),
    ]
    jaw = [(W * 0.82, H * 0.36), (W * 0.90, H * 0.40), (W * 0.83, H * 0.41)]
    d.polygon(head, fill=pal["dragon_d"], outline=pal["ink"])
    d.polygon(jaw, fill=pal["dragon_d"], outline=pal["ink"])
    d.line([(W * 0.81, H * 0.29), (W * 0.74, H * 0.20)], fill=pal["ink"], width=lw)
    d.line([(W * 0.83, H * 0.29), (W * 0.77, H * 0.23)], fill=pal["ink"], width=lw_t)
    flame = _qbez((W * 0.92, H * 0.35), (W * 0.96, H * 0.32), (W * 0.99, H * 0.35), 6)
    d.line(flame, fill=pal["crimson"], width=lw_t)
    d.ellipse([W * 0.84, H * 0.305, W * 0.858, H * 0.323], fill=pal["gold"])

    # Zarte Schatten-Schraffur unter dem ruhenden Drachen
    for gx, gw in ((0.22, 0.24), (0.48, 0.26)):
        d.line([(W * gx, H * 0.76), (W * (gx + gw), H * 0.76)], fill=pal["ink_f"], width=lw_t)

    return _down(img, w, h)


def make_rohan_horses(size_2x=210, mode="papier"):
    """Antike Federzeichnung einer kleinen galoppierenden Pferdeherde für die Ebenen Rohans."""
    ss = 3
    w = int(round(size_2x))
    h = int(round(size_2x * 0.52))
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _vignette_palette(mode)
    lw = max(1, int(round(0.85 * ss)))

    def _horse(cx, cy, sc, col):
        # Anmutige laufende Pferde-Silhouette (nach links galoppierend)
        u = sc * W * 0.14
        body = [
            (cx - 1.1 * u, cy - 0.1 * u), (cx - 0.5 * u, cy - 0.42 * u), (cx + 0.8 * u, cy - 0.38 * u),
            (cx + 1.2 * u, cy - 0.05 * u), (cx + 0.85 * u, cy + 0.26 * u), (cx - 0.75 * u, cy + 0.24 * u),
        ]
        neck = [
            (cx - 0.75 * u, cy - 0.25 * u), (cx - 1.35 * u, cy - 0.95 * u),
            (cx - 1.72 * u, cy - 0.82 * u), (cx - 1.62 * u, cy - 0.62 * u),
            (cx - 1.20 * u, cy - 0.52 * u), (cx - 0.95 * u, cy + 0.12 * u),
        ]
        d.polygon(body, fill=col, outline=pal["ink"])
        d.polygon(neck, fill=col, outline=pal["ink"])
        # Flatternde Mähne & Schweif
        d.line([(cx - 1.30 * u, cy - 0.92 * u), (cx - 0.65 * u, cy - 0.45 * u)], fill=pal["ink"], width=lw)
        tail = _qbez((cx + 1.15 * u, cy - 0.15 * u), (cx + 1.70 * u, cy - 0.28 * u), (cx + 1.85 * u, cy + 0.18 * u), 8)
        d.line(tail, fill=pal["ink"], width=lw, joint="curve")
        # 4 dynamische Galopp-Beine
        legs = [
            [(cx - 0.75 * u, cy + 0.18 * u), (cx - 1.32 * u, cy + 0.58 * u), (cx - 1.55 * u, cy + 0.82 * u)],
            [(cx - 0.52 * u, cy + 0.22 * u), (cx - 0.82 * u, cy + 0.68 * u), (cx - 0.68 * u, cy + 0.92 * u)],
            [(cx + 0.72 * u, cy + 0.18 * u), (cx + 1.15 * u, cy + 0.64 * u), (cx + 1.48 * u, cy + 0.85 * u)],
            [(cx + 0.52 * u, cy + 0.22 * u), (cx + 0.72 * u, cy + 0.70 * u), (cx + 0.92 * u, cy + 0.94 * u)],
        ]
        for lg in legs:
            d.line(lg, fill=pal["ink"], width=lw)

    # 3 gestaffelte Pferde (weißer Mearas vorn, 2 braune Pferde leicht dahinter) + feine Grasstriche
    _horse(W * 0.66, H * 0.46, 0.86, pal["horse_b"])
    _horse(W * 0.34, H * 0.54, 1.00, pal["horse_l"])
    _horse(W * 0.54, H * 0.68, 0.88, pal["horse_b"])
    for gx in (0.20, 0.44, 0.72):
        d.line([(W * gx, H * 0.86), (W * (gx + 0.14), H * 0.86)], fill=pal["ink_f"], width=max(1, int(0.6 * ss)))

    return _down(img, w, h)


def make_harad_caravan(size_2x=240, mode="papier"):
    """Wüsten-Kamelkarawane im Dünenmeer (direkt inspiriert von der CK3 flatmap.dds)."""
    ss = 3
    w = int(round(size_2x))
    h = int(round(size_2x * 0.46))
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _vignette_palette(mode)
    lw = max(1, int(round(0.85 * ss)))

    def _camel(cx, by, sc):
        u = sc * W * 0.10
        # Beine
        for ox in (-0.7, -0.35, 0.45, 0.80):
            d.line([(cx + ox * u, by - 0.9 * u), (cx + ox * u, by)], fill=pal["ink"], width=lw)
        # Körper + Höcker
        body = [
            (cx - 0.95 * u, by - 1.05 * u), (cx - 0.45 * u, by - 1.65 * u),
            (cx + 0.15 * u, by - 1.75 * u), (cx + 0.75 * u, by - 1.45 * u),
            (cx + 0.98 * u, by - 0.95 * u), (cx - 0.85 * u, by - 0.85 * u),
        ]
        d.polygon(body, fill=pal["hide_l"], outline=pal["ink"])
        # Geschwungener Kamelhals & Kopf links
        neck = _qbez((cx - 0.85 * u, by - 1.05 * u), (cx - 1.35 * u, by - 0.75 * u), (cx - 1.55 * u, by - 1.55 * u), 10)
        d.line(neck, fill=pal["hide_l"], width=max(3, int(0.34 * u)))
        d.line(neck, fill=pal["ink"], width=lw)
        d.ellipse([cx - 1.85 * u, by - 1.70 * u, cx - 1.38 * u, by - 1.42 * u], fill=pal["hide_l"], outline=pal["ink"])
        # Rote Satteltasche / Handelsgut auf dem Höcker
        d.polygon([(cx - 0.45 * u, by - 1.65 * u), (cx + 0.45 * u, by - 1.65 * u),
                   (cx + 0.55 * u, by - 1.10 * u), (cx - 0.55 * u, by - 1.10 * u)], fill=pal["crimson"], outline=pal["ink"])

    # Wüstenführer vorn (links) mit Turban & Wanderstab + 2 beladene Kamele am Zügel
    fx, fy = W * 0.22, H * 0.82
    d.polygon([(fx - 3.5 * ss, fy), (fx - 2.0 * ss, fy - 12 * ss), (fx + 2.5 * ss, fy - 12 * ss), (fx + 4.5 * ss, fy)],
              fill=pal["cloth"], outline=pal["ink"])
    d.ellipse([fx - 2.4 * ss, fy - 16.5 * ss, fx + 2.4 * ss, fy - 11.8 * ss], fill=pal["cloth"], outline=pal["ink"])
    d.line([(fx - 5.5 * ss, fy), (fx - 3.0 * ss, fy - 15 * ss)], fill=pal["ink"], width=lw)

    _camel(W * 0.46, H * 0.82, 0.96)
    _camel(W * 0.74, H * 0.84, 0.88)
    # Zügel zwischen Führer und Kamelen
    d.line([(fx + 2 * ss, fy - 8 * ss), (W * 0.30, H * 0.62)], fill=pal["ink_s"], width=max(1, int(0.55 * ss)))
    d.line([(W * 0.54, H * 0.72), (W * 0.60, H * 0.64)], fill=pal["ink_s"], width=max(1, int(0.55 * ss)))
    # Sand-Schattenlinie
    d.line([(W * 0.14, H * 0.86), (W * 0.86, H * 0.86)], fill=pal["ink_f"], width=max(1, int(0.65 * ss)))

    return _down(img, w, h)


def make_soaring_dragon(size_2x=228, mode="papier", cold=False, flip_x=False):
    """Gleitender / kreisender Tolkien-Kaltdrache bzw. Nordwyrm für die Grauen Berge
    und die Weiten nordöstlich des Erebor – fließender Kupferstich ohne Strichbeine.
    """
    ss = 3
    w = int(round(size_2x))
    h = int(round(size_2x * 0.56))
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _vignette_palette(mode)
    lw = max(2, int(round(0.82 * ss)))
    lw_t = max(1, int(round(0.45 * ss)))

    if cold:
        col_l = (118, 134, 146, 186) if mode == "farbe" else (136, 134, 128, 174)
        col_d = (72, 86, 102, 202) if mode == "farbe" else (92, 88, 84, 190)
        col_w = (146, 164, 178, 154) if mode == "farbe" else (162, 160, 152, 144)
    else:
        col_l = pal["dragon_l"]
        col_d = pal["dragon_d"]
        col_w = pal["dragon_w"]

    # Eleganter bogenförmiger Flugleib (langer gewundener Schwanz links -> geschwungener Hals rechts unten)
    spine = _bez((W * 0.06, H * 0.72), (W * 0.24, H * 0.42), (W * 0.48, H * 0.74), (W * 0.72, H * 0.46), 24)
    neck = _bez((W * 0.72, H * 0.46), (W * 0.80, H * 0.36), (W * 0.82, H * 0.52), (W * 0.88, H * 0.46), 12)
    full_s = spine + neck[1:]

    upper, lower = [], []
    n = len(full_s)
    for i, (px, py) in enumerate(full_s):
        u = i / float(n - 1)
        rad = H * (0.010 + 0.064 * math.sin(math.pi * min(1.0, u * 1.03)) ** 1.1)
        if u > 0.75:
            rad *= 0.62
        p0 = full_s[max(0, i - 1)]
        p1 = full_s[min(n - 1, i + 1)]
        tx, ty = p1[0] - p0[0], p1[1] - p0[1]
        tl = math.hypot(tx, ty) or 1.0
        nx, ny = ty / tl, -tx / tl
        upper.append((px + nx * rad, py + ny * rad))
        lower.append((px - nx * rad, py - ny * rad))

    # Großer oberer ausgebreiteter Schwingenflügel
    w1_root = (W * 0.58, H * 0.56)
    w1_elb = (W * 0.46, H * 0.14)
    w1_tips = [(W * 0.22, H * 0.12), (W * 0.28, H * 0.30), (W * 0.38, H * 0.44), (W * 0.49, H * 0.54)]
    d.polygon([w1_root, w1_elb] + w1_tips, fill=col_w)
    for tp in w1_tips:
        d.line([w1_elb, tp], fill=pal["ink_s"], width=lw_t)
    d.line([w1_root, w1_elb, w1_tips[0]], fill=pal["ink"], width=lw)
    for i in range(len(w1_tips) - 1):
        arc = _qbez(w1_tips[i], ((w1_tips[i][0] + w1_tips[i + 1][0]) * 0.5 + W * 0.02,
                                 (w1_tips[i][1] + w1_tips[i + 1][1]) * 0.5 - H * 0.03), w1_tips[i + 1], 7)
        d.line(arc, fill=pal["ink"], width=lw_t, joint="curve")

    # Hinterer Flügel rechts oben
    w2_root = (W * 0.64, H * 0.50)
    w2_elb = (W * 0.62, H * 0.16)
    w2_tips = [(W * 0.80, H * 0.14), (W * 0.78, H * 0.28), (W * 0.72, H * 0.40), (W * 0.67, H * 0.48)]
    d.polygon([w2_root, w2_elb] + w2_tips, fill=col_d)
    for tp in w2_tips:
        d.line([w2_elb, tp], fill=pal["ink_s"], width=lw_t)
    d.line([w2_root, w2_elb, w2_tips[0]], fill=pal["ink"], width=lw)

    # Körper + Bauchrillen + Rückenkamm
    d.polygon(upper + list(reversed(lower)), fill=col_l)
    for i in range(5, n - 4, 2):
        d.line([upper[i], lower[i]], fill=pal["ink_f"], width=lw_t)
    for i in range(6, n - 5, 3):
        ux, uy = upper[i]
        d.line([(ux, uy), (ux - W * 0.005, uy - H * 0.022)], fill=pal["ink"], width=lw_t)
    d.line(upper, fill=pal["ink"], width=lw, joint="curve")
    d.line(lower, fill=pal["ink"], width=lw, joint="curve")

    # Pfeilspitzen-Schwanz
    t0 = full_s[0]
    d.polygon([(t0[0], t0[1]), (t0[0] - W * 0.03, t0[1] - H * 0.02),
               (t0[0] - W * 0.04, t0[1] + H * 0.04), (t0[0] + W * 0.01, t0[1] + H * 0.03)],
              fill=col_d, outline=pal["ink"])

    # Gehörnter Kopf rechts
    hx, hy = full_s[-1]
    head = [(hx - W * 0.02, hy - H * 0.03), (hx + W * 0.06, hy - H * 0.04),
            (hx + W * 0.10, hy + H * 0.01), (hx + W * 0.04, hy + H * 0.04), (hx - W * 0.02, hy + H * 0.03)]
    d.polygon(head, fill=col_d, outline=pal["ink"])
    d.line([(hx - W * 0.01, hy - H * 0.03), (hx - W * 0.07, hy - H * 0.12)], fill=pal["ink"], width=lw)
    d.ellipse([hx + W * 0.02, hy - H * 0.02, hx + W * 0.036, hy - H * 0.004], fill=pal["gold"])

    res = _down(img, w, h)
    if flip_x:
        res = res.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return res


def make_mumakil_train(size_2x=260, mode="papier"):
    """Zwei edel gravierte Kriegs-Olifanten (Mûmakil) mit geschwungenen organischen Silhouetten,
    doppelten Stoßzahnpaaren, kunstvollen Kriegstürmen & karmesinroten Bannern für Harad & Mûmakan.
    """
    ss = 4
    w = int(round(size_2x))
    h = int(round(size_2x * 0.62))
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _vignette_palette(mode)
    lw = max(2, int(round(0.78 * ss)))
    lw_t = max(1, int(round(0.46 * ss)))
    hide_mid = (112, 98, 84, 212) if mode == "farbe" else (126, 110, 92, 198)
    wood_c = (124, 78, 44, 224) if mode == "farbe" else (136, 94, 58, 212)
    ivory = (246, 240, 220, 238)

    def _mumak(cx, by, sc):
        u = sc * W * 0.135
        # Weicher Bodenschatten unter dem Olifanten
        d.ellipse([cx - 1.35 * u, by - 0.14 * u, cx + 1.25 * u, by + 0.14 * u], fill=(56, 42, 28, 48))

        # 1. Hintere (schattierte) Beine – organisch verjüngt mit runden Elefantenfüßen
        for bx_o in (-0.52, 0.56):
            lx = cx + bx_o * u
            leg = [
                (lx - 0.21 * u, by - 0.96 * u), (lx + 0.18 * u, by - 0.96 * u),
                (lx + 0.15 * u, by - 0.12 * u), (lx + 0.20 * u, by - 0.02 * u),
                (lx - 0.22 * u, by - 0.02 * u), (lx - 0.18 * u, by - 0.15 * u),
            ]
            d.polygon(leg, fill=pal["hide_d"], outline=pal["ink"])

        # 2. Geschwungener Schwanz rechts
        tail = _qbez((cx + 1.04 * u, by - 1.22 * u), (cx + 1.24 * u, by - 0.98 * u), (cx + 1.20 * u, by - 0.62 * u), 8)
        d.line(tail, fill=pal["ink"], width=lw)

        # 3. Organischer Elefanten-Körper (gewölbter Rücken, abfallende Kruppe, hoher Schädeldom links)
        back = _bez((cx - 0.96 * u, by - 1.48 * u), (cx - 0.55 * u, by - 1.98 * u),
                    (cx + 0.42 * u, by - 1.92 * u), (cx + 1.06 * u, by - 1.38 * u), 18)
        rump = _qbez((cx + 1.06 * u, by - 1.38 * u), (cx + 1.14 * u, by - 1.02 * u), (cx + 0.88 * u, by - 0.78 * u), 10)
        belly = _qbez((cx + 0.88 * u, by - 0.78 * u), (cx + 0.05 * u, by - 0.66 * u), (cx - 0.82 * u, by - 0.80 * u), 12)
        head_dome = _bez((cx - 0.82 * u, by - 0.80 * u), (cx - 1.24 * u, by - 0.96 * u),
                         (cx - 1.34 * u, by - 1.56 * u), (cx - 0.96 * u, by - 1.48 * u), 14)
        body_pts = back + rump[1:] + belly[1:] + head_dome[1:]
        d.polygon(body_pts, fill=pal["hide_l"])
        # Bauch-Schattierung
        d.polygon([
            (cx - 0.84 * u, by - 0.82 * u), (cx + 0.86 * u, by - 0.80 * u),
            (cx + 0.98 * u, by - 1.06 * u), (cx - 0.94 * u, by - 1.08 * u),
        ], fill=hide_mid)
        d.line(body_pts, fill=pal["ink"], width=lw, joint="curve")

        # 4. Vordere kräftige Säulenbeine (über den Körperansatz gelegt für Tiefe)
        for bx_o in (-0.78, 0.34):
            lx = cx + bx_o * u
            leg = [
                (lx - 0.22 * u, by - 1.02 * u), (lx + 0.20 * u, by - 1.02 * u),
                (lx + 0.17 * u, by - 0.10 * u), (lx + 0.22 * u, by + 0.02 * u),
                (lx - 0.23 * u, by + 0.02 * u), (lx - 0.19 * u, by - 0.14 * u),
            ]
            d.polygon(leg, fill=pal["hide_l"])
            # Feine Kniefalten & Zehen
            d.line(leg[1:5], fill=pal["ink"], width=lw)
            d.line([leg[5], leg[0]], fill=pal["ink"], width=lw)
            d.line([(lx - 0.14 * u, by - 0.48 * u), (lx + 0.12 * u, by - 0.45 * u)], fill=pal["ink_s"], width=lw_t)

        # 5. Kräftiger, organisch geschwungener Rüssel (nach vorn und unten eingerollt)
        tr_out = _bez((cx - 1.24 * u, by - 1.36 * u), (cx - 1.66 * u, by - 1.12 * u),
                      (cx - 1.62 * u, by - 0.44 * u), (cx - 1.92 * u, by - 0.32 * u), 14)
        tr_in = _bez((cx - 1.84 * u, by - 0.22 * u), (cx - 1.44 * u, by - 0.36 * u),
                     (cx - 1.42 * u, by - 0.88 * u), (cx - 1.04 * u, by - 0.94 * u), 14)
        d.polygon(tr_out + tr_in, fill=pal["hide_l"])
        d.line(tr_out, fill=pal["ink"], width=lw, joint="curve")
        d.line(tr_in, fill=pal["ink"], width=lw, joint="curve")

        # 6. Großes geschwungenes Elefantenohr mit Faltenschatten
        ear = _bez((cx - 0.92 * u, by - 1.56 * u), (cx - 0.46 * u, by - 1.66 * u),
                   (cx - 0.44 * u, by - 1.02 * u), (cx - 0.86 * u, by - 1.04 * u), 14)
        d.polygon(ear, fill=hide_mid)
        d.line(ear, fill=pal["ink"], width=lw, joint="curve")
        # Kleines Auge & Stirnpanzer-Platte
        d.ellipse([cx - 1.14 * u, by - 1.36 * u, cx - 1.05 * u, by - 1.27 * u], fill=pal["ink"])

        # 7. Zwei Paare langer, mächtig nach vorn geschwungener Stoßzähne (typisch Mûmakil!)
        for dy_t, len_k in ((0.00, 1.08), (0.14, 0.88)):
            t_up = _qbez((cx - 1.16 * u, by - (1.06 - dy_t) * u),
                         (cx - (1.62 * len_k) * u, by - (0.86 - dy_t) * u),
                         (cx - (2.10 * len_k) * u, by - (1.36 - dy_t * 0.7) * u), 12)
            t_lo = _qbez((cx - (2.10 * len_k) * u, by - (1.36 - dy_t * 0.7) * u),
                         (cx - (1.58 * len_k) * u, by - (0.72 - dy_t) * u),
                         (cx - 1.10 * u, by - (0.94 - dy_t) * u), 12)
            d.polygon(t_up + t_lo, fill=ivory)
            d.line(t_up, fill=pal["ink"], width=lw_t, joint="curve")
            d.line(t_lo, fill=pal["ink"], width=lw_t, joint="curve")

        # 8. Kunstvolle karmesinrote Prunkdecke mit Goldsaum über den Flanken
        drape = [
            (cx - 0.66 * u, by - 1.82 * u), (cx + 0.58 * u, by - 1.80 * u),
            (cx + 0.72 * u, by - 1.14 * u), (cx + 0.32 * u, by - 1.02 * u),
            (cx - 0.34 * u, by - 1.02 * u), (cx - 0.72 * u, by - 1.16 * u),
        ]
        d.polygon(drape, fill=pal["crimson"], outline=pal["ink"])
        d.line([(cx - 0.68 * u, by - 1.16 * u), (cx - 0.34 * u, by - 1.05 * u),
                (cx + 0.32 * u, by - 1.05 * u), (cx + 0.68 * u, by - 1.14 * u)], fill=pal["gold"], width=lw)

        # 9. Holzkriegsturm (Howdah) mit Balustrade, Bogen-Baldachin, Speeren & wehendem Banner
        d.polygon([
            (cx - 0.50 * u, by - 1.80 * u), (cx - 0.56 * u, by - 2.38 * u),
            (cx + 0.52 * u, by - 2.38 * u), (cx + 0.46 * u, by - 1.80 * u),
        ], fill=wood_c, outline=pal["ink"])
        # Schattierte Holzstreben & goldene Zierleiste
        for sx in (-0.30, 0.00, 0.28):
            d.line([(cx + sx * u, by - 2.38 * u), (cx + sx * u, by - 1.80 * u)], fill=pal["ink_s"], width=lw_t)
        d.line([(cx - 0.56 * u, by - 2.38 * u), (cx + 0.52 * u, by - 2.38 * u)], fill=pal["gold"], width=lw)
        # Gewölbtes karmesinrotes Sonnendach (Baldachin)
        d.pieslice([cx - 0.56 * u, by - 2.78 * u, cx + 0.52 * u, by - 2.16 * u], 180, 360, fill=pal["crimson"], outline=pal["ink"], width=lw)
        # Schräg abstehende Haradrim-Speere + wehendes Schwalbenschwanz-Banner
        for sp_x, sp_dx in ((-0.46, -0.32), (-0.18, -0.14), (0.26, 0.22)):
            d.line([(cx + sp_x * u, by - 2.32 * u), (cx + (sp_x + sp_dx) * u, by - 2.86 * u)], fill=pal["ink"], width=lw_t)
        d.line([(cx + 0.44 * u, by - 2.38 * u), (cx + 0.44 * u, by - 3.16 * u)], fill=pal["ink"], width=lw)
        d.polygon([
            (cx + 0.44 * u, by - 3.16 * u), (cx + 1.12 * u, by - 3.04 * u),
            (cx + 0.92 * u, by - 2.94 * u), (cx + 1.12 * u, by - 2.84 * u),
            (cx + 0.44 * u, by - 2.84 * u),
        ], fill=pal["crimson"], outline=pal["ink"])

    # Gestaffeltes Paar: kleinerer Olifant leicht hinten rechts, mächtiger Leit-Olifant vorn links
    _mumak(W * 0.68, H * 0.80, 0.78)
    _mumak(W * 0.38, H * 0.88, 1.00)

    return _down(img, w, h)


def make_rhun_nomads(size_2x=230, mode="papier"):
    """Ostling-Wagenlager & verzierte Jurten mit geschwungenen Bannern für die Steppen von Rhûn."""
    ss = 3
    w = int(round(size_2x))
    h = int(round(size_2x * 0.50))
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    pal = _vignette_palette(mode)
    lw = max(1, int(round(0.88 * ss)))

    wx, wy = W * 0.30, H * 0.78
    d.pieslice([wx - W * 0.14, wy - H * 0.42, wx + W * 0.14, wy - H * 0.04], 180, 360, fill=pal["cloth"], outline=pal["ink"], width=lw)
    d.rectangle([wx - W * 0.15, wy - H * 0.22, wx + W * 0.15, wy - H * 0.08], fill=pal["hide_d"], outline=pal["ink"], width=lw)
    for rx in (wx - W * 0.09, wx + W * 0.09):
        r = H * 0.09
        d.ellipse([rx - r, wy - r * 1.4, rx + r, wy + r * 0.6], fill=pal["hide_l"], outline=pal["ink"], width=lw)
    for jx, jy, jw, jh in ((W * 0.62, H * 0.78, W * 0.16, H * 0.36), (W * 0.80, H * 0.82, W * 0.13, H * 0.30)):
        d.rectangle([jx - jw * 0.5, jy - jh * 0.5, jx + jw * 0.5, jy], fill=pal["cloth"], outline=pal["ink"], width=lw)
        d.polygon([(jx - jw * 0.56, jy - jh * 0.48), (jx, jy - jh), (jx + jw * 0.56, jy - jh * 0.48)],
                  fill=pal["cloth"], outline=pal["ink"])
        d.line([(jx - jw * 0.50, jy - jh * 0.48), (jx + jw * 0.50, jy - jh * 0.48)], fill=pal["crimson"], width=max(2, int(1.3 * ss)))
        d.line([(jx, jy - jh), (jx, jy - jh - H * 0.14)], fill=pal["ink"], width=lw)
        d.polygon([(jx, jy - jh - H * 0.14), (jx + W * 0.07, jy - jh - H * 0.10), (jx, jy - jh - H * 0.06)],
                  fill=pal["crimson"], outline=pal["ink"])
    d.line([(W * 0.10, H * 0.86), (W * 0.92, H * 0.86)], fill=pal["ink_f"], width=max(1, int(0.65 * ss)))

    return _down(img, w, h)


def make_weathertop_landmark(size=(72, 56), mode="papier"):
    """Wetterspitze (Amon Sûl): organischer, zerklüfteter Höhenrücken der Wetterberge mit
    asymmetrischen Felshängen, Federschraffur, moosbewachsenen Grasflanken und der alten
    geborstenen Rundturm-Krone & Ringmauer von Arnor.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    if mode == "nacht":
        ink = (224, 214, 188, 245)
        ink_s = (176, 166, 144, 200)
        rock_l = (158, 148, 132, 248)
        rock_d = (56, 52, 50, 250)
        turf = (66, 82, 58, 236)
        stone_l = (196, 188, 166, 246)
        stone_d = (98, 92, 82, 248)
    elif mode == "farbe":
        ink = (28, 30, 34, 248)
        ink_s = (50, 54, 60, 205)
        rock_l = (152, 154, 146, 250)
        rock_d = (86, 90, 88, 252)
        turf = (112, 134, 82, 235)
        stone_l = (224, 216, 198, 248)
        stone_d = (146, 140, 126, 248)
    else:
        ink = (42, 34, 28, 244)
        ink_s = (72, 60, 48, 200)
        rock_l = (182, 166, 144, 248)
        rock_d = (118, 104, 88, 248)
        turf = (144, 150, 108, 232)
        stone_l = (222, 214, 194, 248)
        stone_d = (148, 138, 124, 248)
    lw = max(2, int(1.05 * ss))
    lw_t = max(1, int(0.70 * ss))
    by = H * 0.90

    # Vorgelagerte zerklüftete Schulter rechts/links (betten den Berg natürlich ins Gelände ein)
    spur_l = [(W * 0.02, by), (W * 0.11, H * 0.72), (W * 0.21, H * 0.60), (W * 0.29, H * 0.70), (W * 0.34, by)]
    spur_r = [(W * 0.66, by), (W * 0.72, H * 0.66), (W * 0.82, H * 0.62), (W * 0.91, H * 0.76), (W * 0.97, by)]
    d.polygon(spur_l, fill=turf)
    d.polygon(spur_r, fill=rock_d)
    d.line(spur_l[:-1], fill=ink_s, width=lw_t)
    d.line(spur_r[:-1], fill=ink_s, width=lw_t)

    # Zerklüfteter asymmetrischer Felshang von Amon Sûl
    hill_pts = [
        (W * 0.10, by), (W * 0.16, H * 0.74), (W * 0.22, H * 0.58),
        (W * 0.28, H * 0.45), (W * 0.34, H * 0.37), (W * 0.49, H * 0.36),
        (W * 0.65, H * 0.37), (W * 0.72, H * 0.48), (W * 0.80, H * 0.63),
        (W * 0.86, H * 0.78), (W * 0.91, by),
    ]
    d.polygon(hill_pts, fill=rock_l)
    # Schattenflanke mit schräger Gratlinie
    d.polygon([
        (W * 0.48, H * 0.36), (W * 0.65, H * 0.37), (W * 0.72, H * 0.48),
        (W * 0.80, H * 0.63), (W * 0.86, H * 0.78), (W * 0.91, by),
        (W * 0.56, by), (W * 0.53, H * 0.68), (W * 0.51, H * 0.48),
    ], fill=rock_d)
    # Grasbewachsene Fußböschungen
    d.polygon([(W * 0.10, by), (W * 0.17, H * 0.72), (W * 0.29, H * 0.79), (W * 0.36, by)], fill=turf)
    d.polygon([(W * 0.73, H * 0.74), (W * 0.84, H * 0.73), (W * 0.91, by), (W * 0.67, by)], fill=turf)
    # Gebogene Felsschraffuren im Federzeichnungs-Stil
    for fx0, fx1, y0f, y1f in (
        (0.24, 0.20, 0.52, 0.77), (0.31, 0.27, 0.43, 0.74), (0.38, 0.36, 0.43, 0.66),
        (0.55, 0.61, 0.42, 0.78), (0.63, 0.71, 0.42, 0.76), (0.70, 0.79, 0.50, 0.74),
    ):
        xm = (fx0 + fx1) * 0.5 + (0.015 if fx1 > fx0 else -0.015)
        ym = (y0f + y1f) * 0.5
        d.line([(W * fx0, H * y0f), (W * xm, H * ym), (W * fx1, H * y1f)], fill=ink_s, width=lw_t, joint="curve")
    d.line(hill_pts, fill=ink, width=lw, joint="curve")

    # Äußere zerbrochene Ringmauer am Gipfelplateau
    d.polygon([
        (W * 0.32, H * 0.41), (W * 0.34, H * 0.32), (W * 0.38, H * 0.35), (W * 0.41, H * 0.31),
        (W * 0.43, H * 0.40),
    ], fill=stone_l, outline=ink)
    d.polygon([
        (W * 0.57, H * 0.40), (W * 0.60, H * 0.31), (W * 0.64, H * 0.35), (W * 0.68, H * 0.33),
        (W * 0.69, H * 0.41),
    ], fill=stone_d, outline=ink)

    # Markante geborstene Rundturm-Krone des alten Wachturms Amon Sûl
    tower = [
        (W * 0.40, H * 0.39), (W * 0.41, H * 0.16), (W * 0.45, H * 0.22),
        (W * 0.49, H * 0.13), (W * 0.53, H * 0.20), (W * 0.57, H * 0.16),
        (W * 0.60, H * 0.26), (W * 0.60, H * 0.39),
    ]
    d.polygon(tower, fill=stone_l)
    d.polygon([
        (W * 0.51, H * 0.17), (W * 0.53, H * 0.20), (W * 0.57, H * 0.16),
        (W * 0.60, H * 0.26), (W * 0.60, H * 0.39), (W * 0.51, H * 0.39),
    ], fill=stone_d)
    d.polygon(tower, outline=ink, width=lw)
    d.pieslice([W * 0.46, H * 0.29, W * 0.54, H * 0.42], 180, 360, fill=(26, 22, 20, 240), outline=ink, width=lw_t)
    d.rectangle([W * 0.485, H * 0.20, W * 0.515, H * 0.25], fill=(26, 22, 20, 230))
    for rx, ry in ((0.35, 0.43), (0.64, 0.44), (0.44, 0.42)):
        d.ellipse([W * rx - 2.0 * ss, H * ry - 1.2 * ss, W * rx + 2.0 * ss, H * ry + 1.2 * ss], fill=stone_d, outline=ink, width=max(1, lw_t))

    return _down(img, w, h)


def make_ancient_landmark(kind="annuminas", size=(68, 54), mode="papier"):
    """Feine, direkt in die Karte eingebettete Vorzeit-Wahrzeichen im Federzeichnungs-Stil:
    - elostirion:   Drei schlanke Elben-/Númenor-Türme auf den Turmbergen (Emyn Beraid)
    - annuminas:    Verwitterte Königsstadt-Ruinen Elendils am Evendim-See
    - fornost:      Verwitterte Hügelfeste & Totenmannsdeich von Arthedain
    - ost_in_edhil: Zerbrochene silbrige Elbensäulen & Bogen (Eregion)
    - tharbad:      Gebrochene Königsbrücke & Festungsruine über die Grauflut
    - carn_dum:     Zackige schwarze Eisenkrone der alten Hexenfestung Angmars
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    is_color = (mode == "farbe")
    ink = (48, 36, 26, 232) if not is_color else (34, 32, 34, 238)
    ink_s = (78, 62, 46, 175) if not is_color else (58, 54, 48, 185)
    stone_l = (214, 202, 178, 240) if not is_color else (202, 196, 178, 242)
    stone_d = (164, 150, 128, 242) if not is_color else (148, 142, 128, 244)
    marble = (224, 214, 192, 242) if not is_color else (210, 204, 188, 242)
    marble_sh = (176, 166, 146, 242) if not is_color else (158, 154, 140, 242)
    roof_b = (106, 134, 162, 236) if is_color else (138, 144, 146, 232)
    iron_l = (96, 98, 108, 248)
    iron_d = (44, 46, 54, 252)
    hill_l = (158, 162, 118, 175) if is_color else (178, 172, 144, 165)
    hill_d = (122, 130, 88, 185) if is_color else (148, 140, 114, 175)
    moss = (124, 144, 92, 185) if is_color else (146, 150, 114, 175)
    lw = max(2, int(0.95 * ss))
    lw_t = max(1, int(0.72 * ss))
    by = H * 0.86

    def _ground_mound(rx_f=0.40, ry_f=0.11):
        cx, cy = W * 0.50, by + H * 0.02
        rx, ry = W * rx_f, H * ry_f
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=hill_l)
        d.chord([cx - rx, cy - ry, cx + rx, cy + ry], 280, 80, fill=hill_d)
        # Zarte Schrägschraffur statt schwerer schwarzer Umrisslinie
        for k in (-3, -1, 1, 3):
            sx = cx + k * rx * 0.22
            d.line([(sx, cy - ry * 0.45), (sx + rx * 0.10, cy + ry * 0.35)], fill=ink_s, width=lw_t)

    if kind == "elostirion":
        # Sanft getönte Turmberge + 3 schlanke verwitterte Türme
        _ground_mound(0.41, 0.13)
        for tx, ty, tw_t in ((0.29, 0.36, 0.105), (0.50, 0.12, 0.135), (0.71, 0.32, 0.105)):
            cx = W * tx
            d.rectangle([cx - W * tw_t * 0.5, H * ty + H * 0.11, cx + W * tw_t * 0.5, by - H * 0.04], fill=marble, outline=ink, width=lw)
            d.rectangle([cx, H * ty + H * 0.11, cx + W * tw_t * 0.5, by - H * 0.04], fill=marble_sh)
            d.polygon([(cx - W * tw_t * 0.64, H * ty + H * 0.11), (cx, H * ty), (cx + W * tw_t * 0.64, H * ty + H * 0.11)], fill=roof_b, outline=ink, width=lw_t)
        d.ellipse([W * 0.486, H * 0.095, W * 0.514, H * 0.13], fill=(244, 228, 168, 220))

    elif kind == "annuminas":
        # Verwitterte Königsstadt-Ruine am Evendim-See: Kai-Mauer, gebrochene Kuppel & schmale Ruinentürme
        _ground_mound(0.40, 0.09)
        # Gestufte alte Ufer-/Terrassenmauer mit Schatten rechts
        d.rectangle([W * 0.18, by - H * 0.15, W * 0.82, by], fill=stone_l)
        d.rectangle([W * 0.60, by - H * 0.15, W * 0.82, by], fill=stone_d)
        d.rectangle([W * 0.18, by - H * 0.15, W * 0.82, by], outline=ink, width=lw)
        # Feine Quader-Fugen
        d.line([(W * 0.24, by - H * 0.075), (W * 0.76, by - H * 0.075)], fill=ink_s, width=lw_t)
        # Geborstene Kuppelhalle (gedämpfter Kalkstein)
        d.pieslice([W * 0.35, H * 0.30, W * 0.65, H * 0.72], 200, 336, fill=marble)
        d.pieslice([W * 0.35, H * 0.30, W * 0.65, H * 0.72], 270, 336, fill=marble_sh)
        d.arc([W * 0.35, H * 0.30, W * 0.65, H * 0.72], 200, 336, fill=ink, width=lw)
        # Zwei schmale verwitterte Wachtürme
        for tx, th_t in ((0.25, 0.34), (0.74, 0.39)):
            pts = [(W * (tx - 0.055), by - H * 0.14), (W * (tx - 0.045), H * th_t),
                   (W * (tx + 0.005), H * (th_t + 0.055)), (W * (tx + 0.055), H * (th_t - 0.025)),
                   (W * (tx + 0.06), by - H * 0.14)]
            d.polygon(pts, fill=stone_l)
            d.polygon([(W * tx, H * (th_t + 0.03)), (W * (tx + 0.055), H * (th_t - 0.025)),
                       (W * (tx + 0.06), by - H * 0.14), (W * tx, by - H * 0.14)], fill=stone_d)
            d.polygon(pts, outline=ink, width=lw_t)
        d.pieslice([W * 0.45, by - H * 0.13, W * 0.55, by + H * 0.04], 180, 360, fill=(44, 38, 32, 220))

    elif kind == "fornost":
        # Fornost Erain (Totenmannsdeich): verwitterte Hügelfeste auf weichem Graswall
        _ground_mound(0.42, 0.12)
        wall = [
            (W * 0.18, by - H * 0.03), (W * 0.21, H * 0.54), (W * 0.31, H * 0.57),
            (W * 0.37, H * 0.46), (W * 0.63, H * 0.46), (W * 0.69, H * 0.58),
            (W * 0.79, H * 0.52), (W * 0.82, by - H * 0.03),
        ]
        d.polygon(wall, fill=stone_l)
        d.polygon([(W * 0.56, H * 0.46), (W * 0.63, H * 0.46), (W * 0.69, H * 0.58),
                   (W * 0.79, H * 0.52), (W * 0.82, by - H * 0.03), (W * 0.56, by - H * 0.03)], fill=stone_d)
        d.polygon(wall, outline=ink, width=lw)
        keep = [
            (W * 0.41, H * 0.54), (W * 0.42, H * 0.22), (W * 0.47, H * 0.29),
            (W * 0.53, H * 0.19), (W * 0.58, H * 0.31), (W * 0.59, H * 0.54),
        ]
        d.polygon(keep, fill=marble)
        d.polygon([(W * 0.51, H * 0.23), (W * 0.53, H * 0.19), (W * 0.58, H * 0.31), (W * 0.59, H * 0.54), (W * 0.51, H * 0.54)], fill=stone_d)
        d.polygon(keep, outline=ink, width=lw)
        d.pieslice([W * 0.46, by - H * 0.20, W * 0.54, by - H * 0.02], 180, 360, fill=(44, 36, 28, 225))

    elif kind == "ost_in_edhil":
        # Eregion / Ost-in-Edhil: verwitterte helle Elbensäulen & gebrochener Bogen
        _ground_mound(0.38, 0.09)
        for sx, sy in ((0.24, 0.36), (0.37, 0.23), (0.63, 0.26), (0.76, 0.43)):
            d.rectangle([W * sx - W * 0.030, H * sy, W * sx + W * 0.030, by], fill=marble, outline=ink, width=lw_t)
            d.rectangle([W * sx, H * sy, W * sx + W * 0.030, by], fill=marble_sh)
        d.arc([W * 0.35, H * 0.17, W * 0.65, H * 0.54], 185, 322, fill=ink, width=max(2, int(1.4 * ss)))
        d.arc([W * 0.36, H * 0.18, W * 0.64, H * 0.53], 185, 318, fill=marble, width=max(1, int(0.75 * ss)))
        d.ellipse([W * 0.44, by - H * 0.14, W * 0.57, by], fill=(82, 114, 72, 220), outline=ink_s, width=lw_t)

    elif kind == "tharbad":
        # Tharbad: monumentale eingestürzte Königsbrücke & zwei verwitterte Brückentürme über die Grauflut
        # Zwei kräftige Brückenköpfe links & rechts mit gebrochenen Bögen zur Mitte
        for side in (-1, 1):
            bx0 = W * (0.14 if side < 0 else 0.58)
            bx1 = W * (0.42 if side < 0 else 0.86)
            d.rectangle([bx0, by - H * 0.20, bx1, by - H * 0.02], fill=stone_l, outline=ink, width=lw)
            # Brückenbogen-Aussparung
            ax = (bx0 + bx1) * 0.5
            d.pieslice([ax - W * 0.08, by - H * 0.14, ax + W * 0.08, by + H * 0.06], 180, 360, fill=(84, 128, 152, 220), outline=ink, width=max(1, lw - 1))
            # Zerbrochener Brücken-Wachturm am jeweiligen Ufer
            tx = W * (0.22 if side < 0 else 0.78)
            th_t = H * (0.28 if side < 0 else 0.34)
            d.polygon([
                (tx - W * 0.06, by - H * 0.18), (tx - W * 0.05, th_t),
                (tx + W * 0.02, th_t + H * 0.08), (tx + W * 0.06, th_t + H * 0.02),
                (tx + W * 0.06, by - H * 0.18),
            ], fill=stone_l, outline=ink)
        # Eingestürzter Mittelpfeiler im Fluss
        d.polygon([(W * 0.46, by), (W * 0.47, by - H * 0.14), (W * 0.54, by - H * 0.10), (W * 0.55, by)], fill=stone_d, outline=ink)

    elif kind == "carn_dum":
        # Cárn Dûm ("Roter Fels/Tal"): schroffe Basalt-/Schiefer-Felsgruppe mit dezentem
        # Eisenoxid-/Rostschimmer, frostigen Gratkanten und organisch darauf sitzender,
        # schlanker, halb verfallener Festung der Eisenkrone.
        lw_rock = max(1, int(1.05 * ss))
        lw_fort = max(1, int(0.90 * ss))
        lw_fine = max(1, int(0.80 * ss))

        if mode == "farbe":
            rock_l = (104, 80, 76, 248)
            rock_d = (74, 58, 56, 252)
            slate_l = (92, 92, 98, 246)
            slate_d = (54, 56, 62, 252)
            frost = (206, 214, 224, 195)
            cd_iron_l = (98, 100, 108, 246)
            cd_iron_d = (48, 50, 56, 250)
            ink_c = (28, 26, 30, 246)
            ink_s = (52, 46, 48, 205)
        else:
            rock_l = (146, 128, 112, 246)
            rock_d = (94, 80, 70, 250)
            slate_l = (128, 120, 112, 244)
            slate_d = (78, 70, 64, 248)
            frost = (224, 218, 206, 185)
            cd_iron_l = (114, 104, 96, 244)
            cd_iron_d = (62, 54, 50, 248)
            ink_c = (42, 34, 28, 242)
            ink_s = (68, 56, 48, 198)

        # 1. Breite, schroffe Basalt-/Schiefer-Felsgruppe mit zerlaufenden Ausläufern
        def _rock_spur(pts_l, pts_r, ridge, col_l, col_d, frost_poly=None):
            # pts_l: unten-links -> oben; ridge: oben -> unten-mitte; pts_r: oben -> unten-rechts
            d.polygon(pts_l + ridge[1:], fill=col_l)
            d.polygon(ridge + list(reversed(pts_r[1:])), fill=col_d)
            if frost_poly:
                d.polygon(frost_poly, fill=frost)
            # Feine Hang-Schraffur auf der Schattenseite
            for k in range(3):
                u = (k + 1) / 4.2
                idx = min(len(ridge) - 2, int(u * (len(ridge) - 1)))
                rx, ry = ridge[idx]
                fx, fy = pts_r[min(len(pts_r) - 1, idx + 1)]
                d.line(
                    [(rx, ry), (rx + (fx - rx) * 0.65, ry + (fy - ry) * 0.65)],
                    fill=ink_s, width=lw_fine,
                )
            d.line(pts_l, fill=ink_c, width=lw_rock, joint="curve")
            d.line(pts_r, fill=ink_c, width=lw_rock, joint="curve")
            d.line(ridge, fill=ink_c, width=lw_fort, joint="curve")

        # Linker & rechter Fels-Ausläufer (weicher, unregelmäßiger Fuß)
        _rock_spur(
            [(W * 0.06, H * 0.85), (W * 0.14, H * 0.72), (W * 0.22, H * 0.56)],
            [(W * 0.22, H * 0.56), (W * 0.30, H * 0.68), (W * 0.36, H * 0.86)],
            [(W * 0.22, H * 0.56), (W * 0.21, H * 0.71), (W * 0.23, H * 0.88)],
            slate_l, slate_d,
            frost_poly=[(W * 0.18, H * 0.63), (W * 0.22, H * 0.56), (W * 0.24, H * 0.62), (W * 0.21, H * 0.65)],
        )
        _rock_spur(
            [(W * 0.64, H * 0.86), (W * 0.70, H * 0.67), (W * 0.77, H * 0.54)],
            [(W * 0.77, H * 0.54), (W * 0.86, H * 0.70), (W * 0.94, H * 0.84)],
            [(W * 0.77, H * 0.54), (W * 0.78, H * 0.70), (W * 0.76, H * 0.87)],
            rock_l, rock_d,
            frost_poly=[(W * 0.74, H * 0.61), (W * 0.77, H * 0.54), (W * 0.79, H * 0.60), (W * 0.76, H * 0.63)],
        )
        # Zentraler Carn-Felsrücken ("Roter Fels" + Schiefergrat)
        _rock_spur(
            [(W * 0.19, H * 0.88), (W * 0.28, H * 0.69), (W * 0.38, H * 0.53), (W * 0.49, H * 0.45)],
            [(W * 0.49, H * 0.45), (W * 0.61, H * 0.54), (W * 0.72, H * 0.70), (W * 0.81, H * 0.87)],
            [(W * 0.49, H * 0.45), (W * 0.51, H * 0.62), (W * 0.48, H * 0.78), (W * 0.51, H * 0.90)],
            rock_l, rock_d,
            frost_poly=[(W * 0.43, H * 0.50), (W * 0.49, H * 0.45), (W * 0.54, H * 0.50), (W * 0.49, H * 0.53)],
        )
        # Kleine zerlaufende Schiefer-Vorhügel am Fuß gegen harte Bodenkanten
        for sx, sy, sw, sh, col_s in (
            (0.15, 0.87, 0.14, 0.07, slate_l),
            (0.36, 0.89, 0.18, 0.06, rock_l),
            (0.64, 0.89, 0.18, 0.06, rock_d),
            (0.85, 0.86, 0.14, 0.07, slate_d),
        ):
            pts_f = [(W * (sx - sw * 0.5), H * sy), (W * sx, H * (sy - sh)), (W * (sx + sw * 0.5), H * sy)]
            d.polygon(pts_f, fill=col_s)
            d.line(pts_f, fill=ink_s, width=lw_fine, joint="curve")
        # Lockere Fuß-Schraffur & Geröllstriche (keine gerade Bodenkante!)
        for gx0, gy0, gx1, gy1 in (
            (0.08, 0.86, 0.17, 0.89), (0.28, 0.89, 0.40, 0.91),
            (0.58, 0.90, 0.70, 0.88), (0.81, 0.87, 0.91, 0.85),
        ):
            d.line([(W * gx0, H * gy0), (W * gx1, H * gy1)], fill=ink_s, width=lw_fine, joint="curve")

        # 2. Zwei verwitterte Seitenbastionen am Hang
        for bx_f, top_f, bot_f, bw_f, brk_f in (
            (0.275, 0.41, 0.65, 0.085, 0.45),
            (0.725, 0.43, 0.66, 0.080, 0.48),
        ):
            bx, bw_h = W * bx_f, W * bw_f * 0.5
            pts_b = [
                (bx - bw_h, H * bot_f), (bx - bw_h * 0.88, H * top_f),
                (bx - bw_h * 0.25, H * (top_f + 0.03)), (bx + bw_h * 0.30, H * brk_f),
                (bx + bw_h * 0.90, H * (top_f + 0.02)), (bx + bw_h, H * bot_f),
            ]
            d.polygon(pts_b, fill=cd_iron_l)
            d.polygon([
                (bx, H * (top_f + 0.03)), (bx + bw_h * 0.30, H * brk_f),
                (bx + bw_h * 0.90, H * (top_f + 0.02)), (bx + bw_h, H * bot_f), (bx, H * bot_f),
            ], fill=cd_iron_d)
            d.line(pts_b, fill=ink_c, width=lw_fort)

        # 3. Abgestufte zerstörte Wehrmauern mit Zinnen zwischen Bastionen & Hauptturm
        for wall_pts in (
            [(0.315, 0.63), (0.315, 0.54), (0.345, 0.54), (0.345, 0.57), (0.375, 0.57),
             (0.375, 0.51), (0.405, 0.51), (0.405, 0.55), (0.435, 0.55), (0.435, 0.63)],
            [(0.565, 0.63), (0.565, 0.53), (0.595, 0.53), (0.595, 0.56), (0.625, 0.56),
             (0.625, 0.52), (0.655, 0.52), (0.655, 0.57), (0.685, 0.57), (0.685, 0.63)],
        ):
            w_px = [(W * x, H * y) for x, y in wall_pts]
            d.polygon(w_px, fill=cd_iron_l if wall_pts[0][0] < 0.5 else cd_iron_d)
            d.line(w_px[:-1], fill=ink_c, width=lw_fort)

        # 4. Gestufter schlanker Hauptturm mit feiner gebrochener Eisenkronen-Silhouette
        # Unteres Turmgeschoss
        lower_keep = [
            (W * 0.425, H * 0.59), (W * 0.432, H * 0.38),
            (W * 0.568, H * 0.38), (W * 0.575, H * 0.59),
        ]
        d.polygon(lower_keep, fill=cd_iron_l)
        d.polygon([(W * 0.500, H * 0.38), (W * 0.568, H * 0.38), (W * 0.575, H * 0.59), (W * 0.500, H * 0.59)], fill=cd_iron_d)
        d.line(lower_keep, fill=ink_c, width=lw_fort)
        # Oberes schlankes Turmgeschoss
        upper_keep = [
            (W * 0.448, H * 0.38), (W * 0.455, H * 0.22),
            (W * 0.545, H * 0.22), (W * 0.552, H * 0.38),
        ]
        d.polygon(upper_keep, fill=cd_iron_l)
        d.polygon([(W * 0.500, H * 0.22), (W * 0.545, H * 0.22), (W * 0.552, H * 0.38), (W * 0.500, H * 0.38)], fill=cd_iron_d)
        d.line(upper_keep, fill=ink_c, width=lw_fort)
        # Gebrochene Eisenkrone (schlanke ungleiche Zinnen-Spitzen)
        crown_pts = [
            (W * 0.448, H * 0.22), (W * 0.452, H * 0.145), (W * 0.470, H * 0.205),
            (W * 0.486, H * 0.115), (W * 0.502, H * 0.195), (W * 0.518, H * 0.105),
            (W * 0.533, H * 0.190), (W * 0.547, H * 0.155), (W * 0.550, H * 0.22),
        ]
        d.polygon(crown_pts, fill=cd_iron_d)
        d.line(crown_pts, fill=ink_c, width=lw_fine)
        # Feine Schartenfenster im Hauptturm
        for wx, wy0, wy1 in ((0.482, 0.27, 0.33), (0.516, 0.28, 0.34), (0.498, 0.43, 0.50)):
            d.line([(W * wx, H * wy0), (W * wx, H * wy1)], fill=ink_c, width=lw_fine)

        # 5. Kleiner dunkler Torbogen am Fuß der Ringmauer
        gx, gy = W * 0.500, H * 0.695
        gw, gh = W * 0.054, H * 0.095
        gate_pts = [
            (gx - gw * 0.5, gy), (gx - gw * 0.46, gy - gh * 0.62),
            (gx, gy - gh), (gx + gw * 0.46, gy - gh * 0.62), (gx + gw * 0.5, gy),
        ]
        d.polygon(gate_pts, fill=(20, 18, 22, 245))
        d.line(gate_pts, fill=ink_c, width=lw_fine, joint="curve")

    return _down(img, w, h)


def make_city_landmark(kind, size=(76, 60), mode="papier"):
    """Handgezeichnete Tolkien-Städte-, Festungs- & Pass-Wahrzeichen im Federzeichnungs-/Kupferstich-Stil
    direkt für die Kartenkacheln (4x Supersampling, weiche Ränder ohne aufgeklebten Sticker-Effekt).
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    is_color = (mode == "farbe")
    ink = (42, 32, 24, 240) if not is_color else (30, 26, 26, 244)
    ink_s = (74, 58, 44, 195) if not is_color else (56, 48, 46, 205)
    stone_l = (232, 224, 204, 246)
    stone_m = (204, 194, 174, 244)
    stone_d = (146, 136, 120, 246)
    parch_w = (246, 241, 226, 248)
    parch_s = (196, 188, 168, 246)
    rock_l = (162, 148, 130, 245) if not is_color else (126, 118, 114, 246)
    rock_d = (108, 96, 84, 248) if not is_color else (82, 76, 76, 248)
    iron_l = (92, 86, 90, 246)
    iron_d = (46, 42, 46, 250)
    gold_l = (212, 174, 88, 244)
    gold_d = (164, 128, 58, 246)
    hill_l = (144, 156, 108, 226) if not is_color else (104, 138, 82, 232)
    hill_d = (106, 118, 78, 232) if not is_color else (74, 104, 58, 236)
    rohan_g = (84, 118, 72, 240)
    gondor_b = (68, 100, 138, 242)
    water_c = (106, 144, 166, 228) if not is_color else (74, 126, 162, 236)
    morgul_l = (166, 188, 156, 238)
    morgul_d = (116, 140, 108, 242)
    ochre_l = (204, 174, 126, 245)
    ochre_d = (156, 128, 86, 246)
    dark_open = (22, 18, 18, 242)

    lw = max(1, int(round(0.95 * ss)))
    lw_t = max(1, int(round(0.75 * ss)))
    by = H * 0.86

    def _soft_hill(cy_frac=0.88, rx_frac=0.40, ry_frac=0.14, col=hill_l, shade=hill_d):
        cx = W * 0.50
        cy = H * cy_frac
        rx, ry = W * rx_frac, H * ry_frac
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=col)
        d.chord([cx - rx, cy - ry, cx + rx, cy + ry], 270, 90, fill=shade)
        d.arc([cx - rx, cy - ry, cx + rx, cy + ry], 190, 350, fill=ink_s, width=lw_t)

    def _rect_facade(x0, y0, x1, y1, cl=stone_l, cd=stone_d, shade_frac=0.36):
        xm = x1 - (x1 - x0) * shade_frac
        d.rectangle([x0, y0, x1, y1], fill=cl)
        d.rectangle([xm, y0, x1, y1], fill=cd)
        d.rectangle([x0, y0, x1, y1], outline=ink, width=lw)

    def _spire(cx, base_y, hw, sh, cl=gold_l, cd=gold_d):
        d.polygon([(cx - hw, base_y), (cx, base_y - sh), (cx, base_y)], fill=cl)
        d.polygon([(cx, base_y), (cx, base_y - sh), (cx + hw, base_y)], fill=cd)
        d.polygon([(cx - hw, base_y), (cx, base_y - sh), (cx + hw, base_y)], outline=ink, width=lw_t)

    def _arch(cx, bot_y, aw, ah, fill=dark_open, outline=ink):
        hw = aw * 0.5
        pts = [
            (cx - hw, bot_y),
            (cx - hw, bot_y - ah * 0.55),
            (cx - hw * 0.55, bot_y - ah * 0.84),
            (cx, bot_y - ah),
            (cx + hw * 0.55, bot_y - ah * 0.84),
            (cx + hw, bot_y - ah * 0.55),
            (cx + hw, bot_y),
        ]
        d.polygon(pts, fill=fill, outline=outline, width=lw_t)

    def _crenels(x0, x1, top_y, cnt, th):
        step = (x1 - x0) / float(max(1, cnt * 2 - 1))
        for i in range(cnt):
            cx0 = x0 + i * 2.0 * step
            _rect_facade(cx0, top_y - th, cx0 + step * 1.05, top_y, stone_l, stone_d, 0.4)

    def _banner(x, base_y, ph, fw, fh, col):
        d.line([(x, base_y), (x, base_y - ph)], fill=ink, width=lw_t)
        d.polygon([(x, base_y - ph), (x + fw, base_y - ph + fh * 0.5), (x, base_y - ph + fh)], fill=col, outline=ink, width=lw_t)

    if kind == "helms_deep":
        # Helms Klamm: steile Weißgebirgs-Flanken links & rechts, Klamm-Mauer, Hornburg-Turm & Klamm-Bach
        _soft_hill(0.89, 0.42, 0.08, (158, 152, 134, 150), (126, 120, 106, 155))
        cliff_l = [(W * 0.06, by), (W * 0.14, H * 0.44), (W * 0.24, H * 0.28), (W * 0.36, H * 0.46), (W * 0.41, by)]
        cliff_r = [(W * 0.62, by), (W * 0.68, H * 0.48), (W * 0.80, H * 0.32), (W * 0.92, H * 0.56), (W * 0.94, by)]
        d.polygon(cliff_l, fill=rock_l)
        d.polygon([(W * 0.24, H * 0.28), (W * 0.36, H * 0.46), (W * 0.41, by), (W * 0.25, by)], fill=rock_d)
        d.polygon(cliff_l, outline=ink, width=lw)
        d.polygon(cliff_r, fill=rock_d)
        d.polygon([(W * 0.68, H * 0.48), (W * 0.80, H * 0.32), (W * 0.78, by), (W * 0.62, by)], fill=rock_l)
        d.polygon(cliff_r, outline=ink, width=lw)
        # Klamm-Schraffur auf der Schattenseite
        for k in range(4):
            y_h = H * (0.44 + k * 0.09)
            d.line([(W * 0.26, y_h), (W * 0.34, y_h + H * 0.05)], fill=ink_s, width=lw_t)
            d.line([(W * 0.80, y_h), (W * 0.88, y_h + H * 0.06)], fill=ink_s, width=lw_t)
        # Klamm-Mauer zwischen Felsflanken (mit Abfluss-Durchlass)
        _rect_facade(W * 0.34, H * 0.64, W * 0.72, by, stone_l, stone_d, 0.34)
        _crenels(W * 0.46, W * 0.71, H * 0.64, 4, H * 0.045)
        _arch(W * 0.58, by, W * 0.07, H * 0.11, fill=dark_open)
        # Hornburg auf linkem Felsvorsprung
        _rect_facade(W * 0.32, H * 0.34, W * 0.47, by, stone_m, stone_d, 0.38)
        _crenels(W * 0.32, W * 0.47, H * 0.34, 3, H * 0.055)
        _arch(W * 0.395, H * 0.56, W * 0.045, H * 0.09)
        _banner(W * 0.395, H * 0.29, H * 0.12, W * 0.10, H * 0.065, rohan_g)

    elif kind == "minas_tirith":
        # Minas Tirith: graue Mindolluin-Ostflanke, schwarzer Außenwall, 5 gestufte Kalkstein-Ringe,
        # schlanker Felsbug (Kiel) & Turm Ecthelions (gedämpfte Kalkstein-Töne statt grellem Reinweiß)
        d.ellipse([W * 0.08, H * 0.77, W * 0.92, H * 0.94],
                  fill=(146, 140, 118, 130) if not is_color else (108, 120, 86, 145))
        lim_l = (235, 227, 206, 246)
        lim_m = (208, 198, 178, 244)
        lim_d = (158, 148, 132, 246)
        # Zerklüfteter Felsrücken des Mindolluin unmittelbar an der Westseite
        rock_bg = [
            (W * 0.05, by),
            (W * 0.12, H * 0.56),
            (W * 0.21, H * 0.34),
            (W * 0.32, H * 0.16),
            (W * 0.45, H * 0.40),
            (W * 0.52, by),
        ]
        d.polygon(rock_bg, fill=rock_l)
        d.polygon([(W * 0.32, H * 0.16), (W * 0.45, H * 0.40), (W * 0.52, by), (W * 0.31, by)], fill=rock_d)
        d.line([(W * 0.32, H * 0.16), (W * 0.30, H * 0.44), (W * 0.31, by)], fill=ink_s, width=lw_t)
        for k in range(4):
            fy = H * (0.28 + k * 0.12)
            d.line([(W * 0.31, fy), (W * 0.39, fy + H * 0.08)], fill=ink_s, width=lw_t)
        d.polygon(rock_bg, outline=ink, width=lw)

        # 6 gestufte Ringe: unterster dunkler Ring aus Orthanc-Stein (Schwarzer Wall), darüber 5 Kalkstein-Ringe
        _rect_facade(W * 0.18, H * 0.79, W * 0.87, by, (86, 80, 82, 246), (52, 48, 50, 248), 0.32)
        for idx_t, (x0_t, y0_t, x1_t, y1_t) in enumerate((
            (0.22, 0.70, 0.83, 0.79),
            (0.26, 0.62, 0.78, 0.70),
            (0.30, 0.55, 0.73, 0.62),
            (0.35, 0.48, 0.68, 0.55),
            (0.40, 0.41, 0.62, 0.48),
        )):
            cl_t = lim_l if idx_t % 2 == 0 else lim_m
            _rect_facade(W * x0_t, H * y0_t, W * x1_t, H * y1_t, cl_t, lim_d, 0.34)
        # Feine Zinnen am obersten Ring
        _crenels(W * 0.40, W * 0.62, H * 0.41, 4, H * 0.025)

        # Schlanker Felsbug (Kiel), der aus dem Massiv nach Osten vorspringt
        prow_top = [(W * 0.49, H * 0.42), (W * 0.73, H * 0.55), (W * 0.50, H * 0.58)]
        prow_bot = [(W * 0.50, H * 0.58), (W * 0.73, H * 0.55), (W * 0.50, H * 0.78)]
        d.polygon(prow_top, fill=lim_l)
        d.polygon(prow_bot, fill=lim_d)
        d.line([(W * 0.50, H * 0.58), (W * 0.73, H * 0.55)], fill=ink_s, width=lw_t)
        d.polygon([(W * 0.49, H * 0.42), (W * 0.73, H * 0.55), (W * 0.50, H * 0.78)], outline=ink, width=lw)

        # Schlanker Weißer Turm Ecthelions + feine Spitze & Gondor-Wimpel
        _rect_facade(W * 0.465, H * 0.19, W * 0.545, H * 0.41, lim_l, lim_d, 0.36)
        _spire(W * 0.505, H * 0.19, W * 0.048, H * 0.10, (226, 222, 210, 248), lim_d)
        _banner(W * 0.505, H * 0.09, H * 0.055, W * 0.065, H * 0.04, gondor_b)
        _arch(W * 0.54, by, W * 0.065, H * 0.085)

    elif kind == "isengard":
        # Isengart: sauber modellierter Ringwall von Nan Curunír + steiler Obsidian-Turm Orthanc
        # Weiche Boden-Einbettung unter dem Wall (ohne harte Außenlinie)
        d.ellipse([W * 0.10, H * 0.74, W * 0.90, H * 0.96], fill=(138, 128, 108, 145) if not is_color else (98, 104, 82, 155))
        # Hinterer Teil des kreisrunden Steinwalls
        d.arc([W * 0.16, H * 0.66, W * 0.84, H * 0.88], 180, 360, fill=rock_d, width=max(3, int(3.0 * ss)))
        d.arc([W * 0.16, H * 0.66, W * 0.84, H * 0.88], 180, 360, fill=ink, width=lw_t)
        # Dunkler Innenhof (Orthanc-Ring)
        d.ellipse([W * 0.20, H * 0.69, W * 0.80, H * 0.88], fill=(92, 86, 78, 195) if not is_color else (74, 72, 68, 205))
        # Orthanc-Turmschaft (scharfe Obsidian-Facetten)
        shaft = [(W * 0.42, H * 0.80), (W * 0.45, H * 0.24), (W * 0.55, H * 0.24), (W * 0.58, H * 0.80)]
        d.polygon(shaft, fill=iron_l)
        d.polygon([(W * 0.50, H * 0.24), (W * 0.55, H * 0.24), (W * 0.58, H * 0.80), (W * 0.50, H * 0.80)], fill=iron_d)
        d.polygon(shaft, outline=ink, width=lw)
        d.line([(W * 0.47, H * 0.26), (W * 0.455, H * 0.78)], fill=(134, 128, 132, 175), width=lw_t)
        # Vierzackige Obsidian-Spitze
        for dx, tip_y in ((-0.048, 0.10), (-0.017, 0.13), (0.017, 0.13), (0.048, 0.10)):
            d.line([(W * (0.50 + dx), H * 0.25), (W * (0.50 + dx * 1.24), H * tip_y)], fill=iron_d, width=max(2, int(2.1 * ss)))
        # Vorderer Ringwall + Südtor
        d.arc([W * 0.16, H * 0.67, W * 0.84, H * 0.90], 10, 170, fill=rock_l, width=max(3, int(3.0 * ss)))
        d.arc([W * 0.16, H * 0.67, W * 0.84, H * 0.90], 10, 170, fill=ink, width=lw_t)
        _arch(W * 0.50, H * 0.90, W * 0.08, H * 0.09)

    elif kind == "edoras":
        # Edoras (Meduseld): grüner gestufter Hügel mit Wall & Golddach-Halle
        _soft_hill(0.84, 0.42, 0.14, hill_l, hill_d)
        d.line([(W * 0.18, H * 0.80), (W * 0.82, H * 0.80)], fill=ink_s, width=lw)
        _rect_facade(W * 0.30, H * 0.56, W * 0.70, H * 0.76, stone_l, stone_d, 0.35)
        _arch(W * 0.50, H * 0.76, W * 0.075, H * 0.115)
        _spire(W * 0.50, H * 0.57, W * 0.25, H * 0.22, gold_l, gold_d)
        # Gekreuzte Firsthörner + Rohan-Banner
        d.line([(W * 0.45, H * 0.31), (W * 0.55, H * 0.39)], fill=gold_l, width=lw)
        d.line([(W * 0.55, H * 0.31), (W * 0.45, H * 0.39)], fill=gold_d, width=lw)
        _banner(W * 0.50, H * 0.35, H * 0.15, W * 0.11, H * 0.07, rohan_g)

    elif kind == "minas_morgul":
        # Minas Morgul: bleich-fahle Mondstein-/Knochengrau-Feste mit zartem geistergrünem Schimmer
        # auf dunkler Ephel-Dúath-Talsohle mit nadelförmigem Hexenturm & kalten jadegrünen Schlitzen
        d.ellipse([W * 0.08, H * 0.72, W * 0.92, H * 0.96], fill=(50, 62, 52, 172))
        d.ellipse([W * 0.14, H * 0.10, W * 0.86, H * 0.78], fill=(138, 206, 144, 24))
        d.ellipse([W * 0.24, H * 0.14, W * 0.76, H * 0.64], fill=(154, 222, 160, 34))
        d.ellipse([W * 0.34, H * 0.16, W * 0.66, H * 0.50], fill=(172, 236, 176, 46))
        morg_l = (180, 198, 174, 246)
        morg_m = (118, 136, 118, 246)
        morg_d = (66, 80, 68, 248)
        jade_slit = (168, 242, 172, 236)
        # Äußerer finsterer Vorwall mit spitzen Zinnen & Morgul-Tor
        _rect_facade(W * 0.18, H * 0.68, W * 0.82, by, morg_m, morg_d, 0.36)
        for sx_c in (0.20, 0.32, 0.42, 0.58, 0.68, 0.80):
            _spire(W * sx_c, H * 0.68, W * 0.025, H * 0.065, morg_m, morg_d)
        # Zwei schlanke spitze Flankentürmchen
        for sx in (0.25, 0.75):
            _rect_facade(W * (sx - 0.045), H * 0.48, W * (sx + 0.045), H * 0.68, morg_l, morg_d, 0.40)
            _spire(W * sx, H * 0.48, W * 0.055, H * 0.16, morg_m, morg_d)
            d.rectangle([W * (sx - 0.008), H * 0.54, W * (sx + 0.008), H * 0.60], fill=jade_slit)
        # Hoher, schlanker gerippter Hexenturm in der Mitte
        _rect_facade(W * 0.425, H * 0.31, W * 0.575, H * 0.68, morg_l, morg_d, 0.38)
        d.line([(W * 0.465, H * 0.33), (W * 0.465, H * 0.66)], fill=ink_s, width=lw_t)
        # Strebeflügel & nadelscharfe Turmkrone
        for s_f in (-1.0, 1.0):
            rib = [(W * (0.50 + s_f * 0.075), H * 0.68), (W * (0.50 + s_f * 0.115), H * 0.68), (W * (0.50 + s_f * 0.075), H * 0.52)]
            d.polygon(rib, fill=morg_m if s_f < 0 else morg_d, outline=ink, width=lw_t)
        _spire(W * 0.50, H * 0.31, W * 0.088, H * 0.21, morg_l, morg_d)
        d.rectangle([W * 0.49, H * 0.38, W * 0.51, H * 0.47], fill=jade_slit)
        _arch(W * 0.50, by, W * 0.085, H * 0.14, fill=(18, 22, 18, 246))

    elif kind == "rivendell":
        # Bruchtal (Imladris): Felsenschlucht mit weißen Elbenbögen, Türmchen & Wasserfall
        _soft_hill(0.89, 0.42, 0.08, hill_l, hill_d)
        # Kleiner schäumender Wasserfall rechts
        d.rectangle([W * 0.64, H * 0.38, W * 0.72, by], fill=water_c)
        d.line([(W * 0.68, H * 0.40), (W * 0.68, by - H * 0.03)], fill=parch_w, width=lw_t)
        for cx_f, ht_f, c_lt, c_sh in ((0.30, 0.45, gold_l, gold_d), (0.47, 0.26, gold_l, gold_d), (0.61, 0.44, hill_l, hill_d)):
            _rect_facade(W * (cx_f - 0.055), H * ht_f, W * (cx_f + 0.055), H * 0.74, parch_w, parch_s, 0.38)
            _spire(W * cx_f, H * ht_f, W * 0.075, H * 0.15, c_lt, c_sh)
        _rect_facade(W * 0.21, H * 0.70, W * 0.74, by, parch_w, parch_s, 0.32)
        for ax in (0.32, 0.47, 0.62):
            _arch(W * ax, by, W * 0.09, H * 0.11, fill=water_c)

    elif kind == "lothlorien":
        # Caras Galadhon (Lothlórien): sanft eingebetteter Hügel mit Gruppe aus silberrindigen Mallorn-Bäumen
        # und zarten gold-grünen Kronen im Stil der Waldbäume (kein greller Lollipop-Kreis)
        d.ellipse([W * 0.10, H * 0.72, W * 0.90, H * 0.95],
                  fill=(172, 160, 108, 160) if not is_color else (144, 152, 74, 175))
        d.ellipse([W * 0.18, H * 0.70, W * 0.82, H * 0.90],
                  fill=(190, 176, 118, 175) if not is_color else (168, 168, 82, 185))
        # Zarte niedrige weiße Stadtmauer am Fuß von Caras Galadhon
        d.arc([W * 0.22, H * 0.73, W * 0.78, H * 0.90], 10, 170, fill=stone_l, width=max(2, int(2.2 * ss)))
        d.arc([W * 0.22, H * 0.73, W * 0.78, H * 0.90], 10, 170, fill=ink_s, width=lw_t)
        _arch(W * 0.50, H * 0.90, W * 0.065, H * 0.075, fill=(64, 54, 42, 220), outline=ink_s)

        # Mallorn-Goldtöne passend zu `tree_mallorn`
        can_lt = (212, 180, 96, 232) if is_color else (196, 174, 116, 228)
        can_md = (182, 148, 66, 234) if is_color else (164, 142, 86, 230)
        can_dk = (146, 114, 48, 236) if is_color else (132, 112, 66, 232)
        bark = (222, 216, 200, 238) if is_color else (228, 222, 206, 238)
        bark_sh = (168, 162, 148, 238)

        # Drei schlanke silberne Mallorn-Stämme (Flanken zuerst, hoher Königsbaum in der Mitte)
        for tx_f, top_f, base_f, tw_f in ((0.33, 0.48, 0.80, 0.032), (0.67, 0.50, 0.80, 0.032), (0.50, 0.34, 0.82, 0.044)):
            cx_t = W * tx_f
            d.polygon([
                (cx_t - W * tw_f * 0.7, H * base_f),
                (cx_t - W * tw_f * 0.35, H * top_f),
                (cx_t + W * tw_f * 0.35, H * top_f),
                (cx_t + W * tw_f * 0.7, H * base_f),
            ], fill=bark, outline=ink_s, width=lw_t)
            d.polygon([
                (cx_t, H * top_f),
                (cx_t + W * tw_f * 0.35, H * top_f),
                (cx_t + W * tw_f * 0.7, H * base_f),
                (cx_t, H * base_f),
            ], fill=bark_sh)

        # Weich gestaffelte, gefiederte Laubwolken ohne harte schwarze Außenringe
        puffs = [
            (0.32, 0.49, 0.11, can_dk), (0.68, 0.51, 0.11, can_dk),
            (0.28, 0.44, 0.09, can_md), (0.72, 0.46, 0.09, can_md),
            (0.35, 0.41, 0.10, can_lt), (0.65, 0.43, 0.10, can_md),
            (0.50, 0.37, 0.15, can_dk), (0.43, 0.32, 0.13, can_md),
            (0.57, 0.33, 0.13, can_dk), (0.49, 0.25, 0.13, can_lt),
            (0.41, 0.27, 0.10, can_lt), (0.58, 0.28, 0.09, can_md),
        ]
        for bx_p, by_p, rad_p, col_p in puffs:
            rx_p, ry_p = W * rad_p, H * rad_p * 0.74
            d.ellipse([W * bx_p - rx_p, H * by_p - ry_p, W * bx_p + rx_p, H * by_p + ry_p], fill=col_p)
        # Feine gekrümmte Feder-Linien für die Kronenkontur (zart, nicht comic-dick)
        for ax, ay, rx_p, ry_p, a0, a1 in (
            (0.49, 0.25, 0.13, 0.095, 195, 345),
            (0.35, 0.41, 0.10, 0.075, 175, 295),
            (0.66, 0.45, 0.11, 0.08, 250, 365),
        ):
            d.arc([W * (ax - rx_p), H * (ay - ry_p), W * (ax + rx_p), H * (ay + ry_p)], a0, a1, fill=ink_s, width=lw_t)
        # Winziger silberner Elben-Talan + zwei zarte warme Lichtpunkte im Geäst
        d.rectangle([W * 0.42, H * 0.38, W * 0.58, H * 0.41], fill=bark, outline=ink_s, width=max(1, lw_t // 2))
        for lx_g, ly_g in ((0.44, 0.36), (0.55, 0.36)):
            d.ellipse([W * lx_g - lw_t, H * ly_g - lw_t, W * lx_g + lw_t, H * ly_g + lw_t], fill=(252, 236, 168, 225))

    elif kind == "elvenking_halls":
        # Thranduils Hallen ("The Elvenking's Gate" nach Tolkiens Aquarell):
        # Dicht bewaldeter Norddüsterwald-Hang (Eichen & Buchen), in die Kalksteinklippe gearbeitetes
        # kunstvolles Elben-Steinportal mit Doppel-Spitzbogen & warmem Laternenlicht (KEIN schwarzes Höhlenloch!)
        # sowie geschwungene helle Steinbogenbrücke über den Waldfluss davor.
        leaf_dk = (44, 62, 46, 240) if is_color else (96, 108, 72, 232)
        leaf_md = (68, 92, 56, 238) if is_color else (126, 138, 96, 230)
        leaf_lt = (96, 118, 72, 236) if is_color else (154, 162, 114, 228)
        beech_w = (148, 126, 72, 224) if is_color else (168, 148, 102, 220)

        # Waldfluss am Fuß (vor der Brücke)
        d.ellipse([W * 0.08, H * 0.78, W * 0.92, H * 0.96], fill=(56, 98, 130, 175) if is_color else (106, 140, 158, 160))
        d.ellipse([W * 0.14, H * 0.62, W * 0.86, H * 0.86], fill=(82, 100, 64, 160) if is_color else (138, 142, 106, 155))

        # Bewaldete Felsböschung links & rechts der Elben-Torfassade
        cliff = [(W * 0.12, H * 0.80), (W * 0.22, H * 0.44), (W * 0.50, H * 0.30), (W * 0.78, H * 0.44), (W * 0.88, H * 0.80)]
        d.polygon(cliff, fill=stone_m)
        d.polygon([(W * 0.50, H * 0.30), (W * 0.78, H * 0.44), (W * 0.88, H * 0.80), (W * 0.50, H * 0.80)], fill=stone_d)
        d.polygon(cliff, outline=ink_s, width=lw_t)

        # Dichte, weich gestaffelte Düsterwald-Laubkronen auf Hügel & Flanken
        canopy = [
            (0.16, 0.64, 0.11, leaf_dk), (0.84, 0.64, 0.11, leaf_dk),
            (0.22, 0.49, 0.12, leaf_md), (0.78, 0.49, 0.12, leaf_dk),
            (0.32, 0.34, 0.13, leaf_lt), (0.68, 0.34, 0.13, leaf_md),
            (0.45, 0.23, 0.14, leaf_lt), (0.57, 0.24, 0.13, leaf_md),
            (0.51, 0.18, 0.12, beech_w), (0.27, 0.41, 0.09, beech_w), (0.73, 0.42, 0.09, leaf_lt),
        ]
        for bx_c, by_c, rad_c, col_c in canopy:
            rx_c, ry_c = W * rad_c, H * rad_c * 0.78
            d.ellipse([W * bx_c - rx_c, H * by_c - ry_c, W * bx_c + rx_c, H * by_c + ry_c], fill=col_c)
        # Feine gekrümmte Laubkonturen oben
        for ax, ay, rx_c, ry_c, a0, a1 in (
            (0.51, 0.18, 0.12, 0.095, 195, 345),
            (0.32, 0.34, 0.13, 0.100, 180, 300),
            (0.68, 0.34, 0.13, 0.100, 240, 360),
        ):
            d.arc([W * (ax - rx_c), H * (ay - ry_c), W * (ax + rx_c), H * (ay + ry_c)], a0, a1, fill=ink_s, width=lw_t)

        # Kunstvolle Elben-Steinfassade & Zinnenbalustrade über dem Portal
        _rect_facade(W * 0.32, H * 0.45, W * 0.68, H * 0.79, parch_w, parch_s, 0.34)
        _crenels(W * 0.32, W * 0.68, H * 0.45, 5, H * 0.032)
        # Zierliche Seitenpfeiler links & rechts des Portals
        _rect_facade(W * 0.35, H * 0.47, W * 0.41, H * 0.79, stone_l, stone_d, 0.38)
        _rect_facade(W * 0.59, H * 0.47, W * 0.65, H * 0.79, stone_l, stone_d, 0.38)
        # Geschlossenes / halboffenes Elben-Eichentor mit warmem goldenem Hallen-Schimmer
        _arch(W * 0.50, H * 0.79, W * 0.14, H * 0.24, fill=(78, 56, 38, 244), outline=ink)
        d.line([(W * 0.50, H * 0.56), (W * 0.50, H * 0.79)], fill=ink, width=lw_t)
        d.ellipse([W * 0.465, H * 0.64, W * 0.535, H * 0.74], fill=(242, 206, 118, 215))

        # Geschwungene helle Steinbogenbrücke davor über den Waldfluss
        d.rectangle([W * 0.22, H * 0.78, W * 0.78, H * 0.88], fill=stone_l, outline=ink, width=lw_t)
        for bx_a in (0.35, 0.50, 0.65):
            d.pieslice([W * (bx_a - 0.065), H * 0.81, W * (bx_a + 0.065), H * 0.94], 180, 360, fill=water_c, outline=ink_s, width=lw_t)
        d.line([(W * 0.22, H * 0.78), (W * 0.78, H * 0.78)], fill=parch_w, width=max(1, lw_t))

    elif kind == "grey_havens":
        # Graue Anfurten (Mithlond): schlanker weißer Hafen-Leuchtturm, Mole & Elbenschiff
        _soft_hill(0.89, 0.38, 0.06, stone_m, stone_d)
        d.rectangle([W * 0.16, H * 0.72, W * 0.64, by], fill=parch_w, outline=ink, width=lw)
        _rect_facade(W * 0.26, H * 0.26, W * 0.41, H * 0.72, parch_w, parch_s, 0.36)
        _spire(W * 0.335, H * 0.26, W * 0.095, H * 0.14, gondor_b, (48, 72, 102, 244))
        # Elbenschiff mit geschwungenem Segel vor der Mole
        hull = [(W * 0.58, H * 0.80), (W * 0.86, H * 0.80), (W * 0.80, H * 0.86), (W * 0.63, H * 0.86)]
        d.polygon(hull, fill=parch_w, outline=ink, width=lw_t)
        d.line([(W * 0.72, H * 0.80), (W * 0.72, H * 0.48)], fill=ink, width=lw_t)
        d.polygon([(W * 0.72, H * 0.50), (W * 0.86, H * 0.68), (W * 0.72, H * 0.76)], fill=parch_w, outline=ink, width=lw_t)

    elif kind == "dol_amroth":
        # Dol Amroth: weiße Schwanenburg auf begrünter Kalkstein-Landzunge mit Meer-Türmen,
        # gestufter Zitadelle, schlankem Seeturm (Tirith Aear) & silber-blauem Schwanenbanner
        lim_l = (238, 232, 214, 248)
        lim_m = (212, 204, 184, 246)
        lim_d = (162, 152, 136, 248)
        blue_l = (88, 124, 166, 244) if is_color else (96, 126, 158, 242)
        blue_d = (48, 74, 108, 248) if is_color else (56, 80, 110, 246)

        # Weicher begrünter Küstenhügel + unregelmäßiger weißlich-grauer Kalkfels-Vorsprung
        _soft_hill(0.87, 0.42, 0.13, hill_l, hill_d)
        bluff = [
            (W * 0.15, H * 0.84), (W * 0.19, H * 0.72), (W * 0.30, H * 0.67),
            (W * 0.70, H * 0.68), (W * 0.81, H * 0.73), (W * 0.85, H * 0.84),
        ]
        d.polygon(bluff, fill=rock_l)
        d.polygon([(W * 0.54, H * 0.68), (W * 0.70, H * 0.68), (W * 0.81, H * 0.73), (W * 0.85, H * 0.84), (W * 0.56, H * 0.84)], fill=rock_d)
        d.line(bluff, fill=ink_s, width=lw, joint="curve")
        for hx_f in (0.28, 0.40, 0.62, 0.73):
            d.line([(W * hx_f, H * 0.71), (W * (hx_f + 0.03), H * 0.82)], fill=ink_s, width=lw_t)

        # Erhöhte weiße Zitadellen-Halle dahinter
        _rect_facade(W * 0.30, H * 0.45, W * 0.70, H * 0.63, lim_m, lim_d, 0.36)
        _crenels(W * 0.31, W * 0.69, H * 0.45, 4, H * 0.028)
        for wx in (0.37, 0.63):
            _arch(W * wx, H * 0.57, W * 0.036, H * 0.075, fill=(64, 62, 66, 220))

        # Äußere Seemauer mit Zinnen & rundbogigem Seetor
        _rect_facade(W * 0.23, H * 0.58, W * 0.77, H * 0.73, lim_l, lim_d, 0.34)
        _crenels(W * 0.27, W * 0.73, H * 0.58, 5, H * 0.030)
        _arch(W * 0.50, H * 0.73, W * 0.070, H * 0.095, fill=dark_open)

        # Zwei schlanke Flankentürme mit blauen Spitzdächern
        for tx_f, ty0 in ((0.245, 0.43), (0.755, 0.45)):
            _rect_facade(W * (tx_f - 0.048), H * ty0, W * (tx_f + 0.048), H * 0.73, lim_l, lim_d, 0.38)
            _spire(W * tx_f, H * ty0, W * 0.060, H * 0.115, blue_l, blue_d)

        # Hoher weißer Seeturm (Tirith Aear) mit Spitzdach & Schwanenbanner
        _rect_facade(W * 0.438, H * 0.22, W * 0.562, H * 0.50, lim_l, lim_d, 0.36)
        _arch(W * 0.488, H * 0.36, W * 0.034, H * 0.075, fill=(64, 62, 66, 225))
        _spire(W * 0.50, H * 0.22, W * 0.076, H * 0.125, blue_l, blue_d)
        _banner(W * 0.50, H * 0.095, H * 0.070, W * 0.095, H * 0.050, blue_l)

    elif kind == "dol_guldur":
        # Dol Guldur: dunkle Zauberer-Ruinenfeste auf bewachsenem Amon-Lanc-Hügel
        _soft_hill(0.86, 0.42, 0.13, (88, 96, 68, 224), (58, 66, 46, 232))
        _rect_facade(W * 0.28, H * 0.55, W * 0.72, H * 0.78, iron_l, iron_d, 0.38)
        _rect_facade(W * 0.36, H * 0.36, W * 0.54, H * 0.62, iron_l, iron_d, 0.40)
        _rect_facade(W * 0.58, H * 0.42, W * 0.70, H * 0.64, iron_l, iron_d, 0.42)
        # Zerbrochene zackige Turmkronen
        d.polygon([(W * 0.36, H * 0.36), (W * 0.39, H * 0.24), (W * 0.45, H * 0.32), (W * 0.50, H * 0.22), (W * 0.54, H * 0.36)], fill=iron_d, outline=ink, width=lw_t)
        _arch(W * 0.48, H * 0.78, W * 0.08, H * 0.12)

    elif kind == "osgiliath":
        # Osgiliath: zwei getrennte Uferruinen beiderseits des Anduin (Mitte für den Fluss frei!)
        # Westufer: zerbrochene Sternenkuppel & Arkaden; Ostufer: verfallener Wachturm; Mitte: geborstene Steinbrücke
        bank_sh = (128, 122, 102, 130) if not is_color else (98, 114, 78, 145)
        d.ellipse([W * 0.04, H * 0.74, W * 0.41, H * 0.93], fill=bank_sh)
        d.ellipse([W * 0.59, H * 0.74, W * 0.96, H * 0.93], fill=bank_sh)
        ruin_l = (222, 212, 192, 244)
        ruin_m = (188, 176, 156, 244)
        ruin_d = (138, 128, 112, 246)

        # Westufer-Ruine & zerbrochene Sternenkuppel (links vom Fluss)
        _rect_facade(W * 0.10, H * 0.60, W * 0.38, by, ruin_l, ruin_d, 0.34)
        _arch(W * 0.19, by, W * 0.07, H * 0.12, fill=(58, 50, 42, 225))
        _arch(W * 0.30, by, W * 0.06, H * 0.10, fill=(58, 50, 42, 225))
        # Geborstener Kuppelbogen
        d.chord([W * 0.13, H * 0.33, W * 0.36, H * 0.65], 175, 315, fill=ruin_m, outline=ink, width=lw)
        d.line([(W * 0.28, H * 0.35), (W * 0.32, H * 0.49), (W * 0.29, H * 0.60)], fill=ink, width=lw_t)

        # Geborstene große Steinbrücke mit Fluss-Pfeilern & sauberer Bruch-Lücke über dem Wasser
        _rect_facade(W * 0.37, H * 0.68, W * 0.43, by + H * 0.03, ruin_m, ruin_d, 0.4)
        _rect_facade(W * 0.57, H * 0.68, W * 0.63, by + H * 0.03, ruin_m, ruin_d, 0.4)
        d.polygon([(W * 0.38, H * 0.70), (W * 0.47, H * 0.68), (W * 0.45, H * 0.75), (W * 0.38, H * 0.76)], fill=ruin_l, outline=ink, width=lw_t)
        d.polygon([(W * 0.53, H * 0.68), (W * 0.62, H * 0.70), (W * 0.62, H * 0.76), (W * 0.55, H * 0.75)], fill=ruin_m, outline=ink, width=lw_t)

        # Ostufer-Ruine & bröckelnder Wachturm (rechts vom Fluss)
        _rect_facade(W * 0.62, H * 0.62, W * 0.90, by, ruin_l, ruin_d, 0.36)
        _arch(W * 0.72, by, W * 0.065, H * 0.11, fill=(58, 50, 42, 225))
        _rect_facade(W * 0.72, H * 0.36, W * 0.84, H * 0.62, ruin_l, ruin_d, 0.38)
        # Ausgebrochene Zinnen oben am Ostturm
        d.polygon([(W * 0.72, H * 0.36), (W * 0.75, H * 0.31), (W * 0.79, H * 0.36), (W * 0.84, H * 0.32), (W * 0.84, H * 0.36)],
                  fill=ruin_m, outline=ink, width=lw_t)

    elif kind == "black_gate":
        # Morannon (Schwarzes Tor): organisch gezackte Mordor-Felsflanken in exakter Bergpalette,
        # wuchtiger geböschter Eisenwall, gezackte Zinnen & Türme der Zähne (Carchost/Narchost)
        d.ellipse([W * 0.08, H * 0.76, W * 0.92, H * 0.94], fill=(54, 46, 44, 155))
        m_rock_l = (86, 76, 76, 248) if is_color else (142, 128, 118, 248)
        m_rock_d = (40, 34, 36, 250) if is_color else (80, 68, 60, 250)
        # Schroffe Mordor-Bergflanken links & rechts des Cirith Gorgor
        cliff_l = [(W * 0.03, by), (W * 0.09, H * 0.58), (W * 0.17, H * 0.30), (W * 0.25, H * 0.48), (W * 0.33, by)]
        cliff_r = [(W * 0.67, by), (W * 0.75, H * 0.48), (W * 0.83, H * 0.31), (W * 0.91, H * 0.56), (W * 0.97, by)]
        d.polygon(cliff_l, fill=m_rock_l)
        d.polygon([(W * 0.17, H * 0.30), (W * 0.25, H * 0.48), (W * 0.33, by), (W * 0.18, by)], fill=m_rock_d)
        d.line([(W * 0.17, H * 0.30), (W * 0.18, by)], fill=ink_s, width=lw_t)
        d.polygon(cliff_l, outline=ink, width=lw)
        d.polygon(cliff_r, fill=m_rock_l)
        d.polygon([(W * 0.83, H * 0.31), (W * 0.91, H * 0.56), (W * 0.97, by), (W * 0.82, by)], fill=m_rock_d)
        d.line([(W * 0.83, H * 0.31), (W * 0.82, by)], fill=ink_s, width=lw_t)
        d.polygon(cliff_r, outline=ink, width=lw)

        # Wuchtiger, leicht geböschter Schwarzer Wall dazwischen
        wall_poly = [(W * 0.26, by), (W * 0.29, H * 0.50), (W * 0.71, H * 0.50), (W * 0.74, by)]
        d.polygon(wall_poly, fill=iron_l)
        d.polygon([(W * 0.56, H * 0.50), (W * 0.71, H * 0.50), (W * 0.74, by), (W * 0.58, by)], fill=iron_d)
        d.polygon(wall_poly, outline=ink, width=lw)
        # Scharfe Eisenzinnen auf dem Morannon-Wall
        for zx in (0.37, 0.435, 0.50, 0.565, 0.63):
            _spire(W * zx, H * 0.50, W * 0.022, H * 0.065, iron_l, iron_d)

        # Türme der Zähne (Carchost & Narchost) mit Strebepfeilern & Glut-Schlitzen
        for tx in (0.285, 0.715):
            shaft_t = [(W * (tx - 0.055), by), (W * (tx - 0.040), H * 0.27), (W * (tx + 0.040), H * 0.27), (W * (tx + 0.055), by)]
            d.polygon(shaft_t, fill=iron_l)
            d.polygon([(W * tx, H * 0.27), (W * (tx + 0.040), H * 0.27), (W * (tx + 0.055), by), (W * tx, by)], fill=iron_d)
            d.polygon(shaft_t, outline=ink, width=lw)
            _spire(W * tx, H * 0.27, W * 0.048, H * 0.14, iron_l, iron_d)
            d.rectangle([W * (tx - 0.008), H * 0.34, W * (tx + 0.008), H * 0.39], fill=(212, 74, 32, 220))

        # Schweres Eisernes Doppeltor mit Beschlägen
        _arch(W * 0.50, by, W * 0.15, H * 0.25, fill=(18, 14, 16, 248))
        d.line([(W * 0.50, by - H * 0.24), (W * 0.50, by)], fill=(78, 68, 70, 220), width=lw_t)
        d.line([(W * 0.44, by - H * 0.12), (W * 0.56, by - H * 0.12)], fill=(78, 68, 70, 210), width=lw_t)

    elif kind == "umbar":
        # Umbar: Korsaren-Hafenfestung in Ocker mit geschwungener Mole & Kuppel
        _soft_hill(0.89, 0.40, 0.07, ochre_l, ochre_d)
        _rect_facade(W * 0.24, H * 0.56, W * 0.76, by, ochre_l, ochre_d, 0.38)
        _crenels(W * 0.24, W * 0.76, H * 0.56, 5, H * 0.045)
        _rect_facade(W * 0.40, H * 0.32, W * 0.60, H * 0.56, ochre_l, ochre_d, 0.38)
        d.chord([W * 0.38, H * 0.16, W * 0.62, H * 0.42], 180, 360, fill=gold_l, outline=ink, width=lw)
        _arch(W * 0.50, by, W * 0.09, H * 0.13)

    elif kind == "hobbiton":
        # Hobbingen (Beutelsend): sanfter grüner Hügel mit runder Eichentür & Kamin
        _soft_hill(0.83, 0.40, 0.16, hill_l, hill_d)
        # Schornstein auf dem Bühl
        _rect_facade(W * 0.57, H * 0.52, W * 0.63, H * 0.68, stone_m, stone_d, 0.35)
        # Runde grüne Hobbittür + zwei kleine runde Fenster
        d.ellipse([W * 0.42, H * 0.67, W * 0.58, H * 0.87], fill=rohan_g, outline=ink, width=lw)
        d.ellipse([W * 0.49, H * 0.76, W * 0.515, H * 0.79], fill=gold_l)
        d.ellipse([W * 0.29, H * 0.72, W * 0.36, H * 0.80], fill=parch_w, outline=ink, width=lw_t)
        d.ellipse([W * 0.64, H * 0.72, W * 0.71, H * 0.80], fill=parch_w, outline=ink, width=lw_t)

    elif kind == "bree":
        # Bree: drei kleine Giebelhäuser & Tor-Palisade am Fuß des Bree-Hügels
        _soft_hill(0.84, 0.42, 0.12, hill_l, hill_d)
        for bx, bw, bh in ((0.27, 0.16, 0.24), (0.48, 0.20, 0.30), (0.71, 0.15, 0.22)):
            _rect_facade(W * (bx - bw * 0.5), H * (0.82 - bh * 0.55), W * (bx + bw * 0.5), H * 0.82, stone_l, stone_d, 0.35)
            _spire(W * bx, H * (0.82 - bh * 0.55), W * (bw * 0.62), H * (bh * 0.55), (154, 108, 76, 242), (112, 76, 52, 244))
        _arch(W * 0.48, H * 0.82, W * 0.06, H * 0.10)

    elif kind == "pelargir":
        # Pelargir: Gondor-Flusshafen mit Steinkai, Turm & weißer Mole
        _soft_hill(0.89, 0.40, 0.06, stone_m, stone_d)
        _rect_facade(W * 0.20, H * 0.62, W * 0.78, by, stone_l, stone_d, 0.34)
        _rect_facade(W * 0.30, H * 0.36, W * 0.46, H * 0.62, parch_w, parch_s, 0.36)
        _spire(W * 0.38, H * 0.36, W * 0.10, H * 0.14, gondor_b, (48, 72, 102, 244))
        _rect_facade(W * 0.54, H * 0.48, W * 0.72, H * 0.62, stone_l, stone_d, 0.34)
        _spire(W * 0.63, H * 0.48, W * 0.105, H * 0.10, (152, 108, 76, 242), (114, 78, 54, 244))
        _arch(W * 0.38, by, W * 0.07, H * 0.11)

    elif kind == "ghost_pass":
        # Pfade der Toten (Dwimorberg / Dimholt): nativ in die Weißen Berge eingebetteter
        # Felshang mit kompakter dunkler Tür im Tal, zwei Monolithen & zartem Nebelschleier
        mtn_lit = (182, 176, 162, 255) if is_color else (214, 200, 173, 255)
        mtn_shd = (114, 112, 108, 248) if is_color else (108, 86, 64, 240)
        mtn_drk = (72, 70, 72, 250) if is_color else (76, 58, 42, 246)
        mtn_ink = (42, 38, 36, 252) if is_color else (50, 36, 25, 252)
        mtn_inks = (58, 54, 50, 210) if is_color else (72, 54, 38, 205)
        pine_l = (74, 114, 72, 244) if is_color else (126, 116, 88, 242)
        pine_d = (36, 66, 42, 248) if is_color else (70, 58, 42, 246)

        # Hauptgipfel des Dwimorbergs (Dwimorberg-Spitze + Grat im Stil von mtn_sharp/crag)
        ridge = [(W * 0.52, H * 0.14), (W * 0.49, H * 0.34), (W * 0.46, H * 0.56), (W * 0.44, by)]
        west_slope = [(W * 0.08, H * 0.84), (W * 0.22, H * 0.58), (W * 0.37, H * 0.36), ridge[0]]
        east_slope = [ridge[0], (W * 0.65, H * 0.34), (W * 0.79, H * 0.56), (W * 0.92, H * 0.84)]
        d.polygon(west_slope + ridge[1:] + [(W * 0.24, H * 0.86)], fill=mtn_lit)
        d.polygon(east_slope + [(W * 0.74, H * 0.86), ridge[3], ridge[2], ridge[1]], fill=mtn_shd)
        # Sekundärer östlicher Felsabsatz über dem Hohlweg (Dimholt-Schlucht)
        d.polygon([(W * 0.56, H * 0.45), (W * 0.70, H * 0.40), (W * 0.88, H * 0.84), (W * 0.58, H * 0.86)], fill=mtn_drk)
        # Feine Feder-Schraffur auf der Schattenseite (ohne harte Bodenlinie)
        for k in range(5):
            fy = H * (0.28 + k * 0.10)
            d.line([(W * 0.51, fy), (W * (0.60 + k * 0.03), fy + H * 0.07)], fill=mtn_inks, width=lw_t)
        d.line(west_slope, fill=mtn_ink, width=lw, joint="curve")
        d.line(east_slope, fill=mtn_ink, width=lw, joint="curve")
        d.line(ridge[:3], fill=mtn_inks, width=lw_t, joint="curve")

        # Winzige Dimholt-Bergtannen links und rechts der Schlucht
        for tx, ty, ts in ((0.27, 0.83, 0.95), (0.35, 0.85, 0.85), (0.71, 0.84, 0.90)):
            tw, th = W * 0.042 * ts, H * 0.13 * ts
            d.polygon([(W * tx, H * ty - th), (W * tx - tw, H * ty), (W * tx + tw * 0.2, H * ty)], fill=pine_l)
            d.polygon([(W * tx, H * ty - th), (W * tx + tw * 0.2, H * ty), (W * tx + tw, H * ty)], fill=pine_d, outline=mtn_ink, width=max(1, lw_t // 2))

        # Kompakte, tief in die Felswand eingelassene Dunkle Tür + Steinportal
        ghost_open = (56, 54, 58, 240) if is_color else (74, 66, 58, 238)
        _arch(W * 0.52, H * 0.85, W * 0.115, H * 0.185, fill=ghost_open, outline=mtn_ink)
        d.arc([W * 0.455, H * 0.65, W * 0.585, H * 0.84], 185, 355, fill=mtn_shd, width=lw_t)

        # Zwei kleine verwitterte Monolithen am Ausgang des Dimholt
        for mx, mw_f, mh_f, lean_f in ((0.41, 0.022, 0.095, -0.012), (0.63, 0.022, 0.088, 0.014)):
            stone_p = [
                (W * (mx - mw_f * 0.5), H * 0.86),
                (W * (mx + lean_f - mw_f * 0.35), H * (0.86 - mh_f)),
                (W * (mx + lean_f + mw_f * 0.35), H * (0.86 - mh_f * 0.92)),
                (W * (mx + mw_f * 0.5), H * 0.86),
            ]
            d.polygon(stone_p, fill=mtn_lit if lean_f < 0 else mtn_shd, outline=mtn_ink, width=max(1, lw_t // 2))

        # Hauchzarter kühler Nebelschleier (gedämpft, kein grelles Mintgrün)
        mist_col = (196, 208, 210, 68)
        d.ellipse([W * 0.43, H * 0.77, W * 0.61, H * 0.89], fill=mist_col)
        d.line([(W * 0.49, H * 0.82), (W * 0.45, H * 0.75)], fill=(212, 222, 222, 74), width=lw_t, joint="curve")

    elif kind == "argonath":
        # Die Säulen der Könige: zwei hoch aufragende Königsstatuen beiderseits des Anduin
        for sx in (0.31, 0.69):
            _rect_facade(W * (sx - 0.10), H * 0.48, W * (sx + 0.10), by, stone_m, stone_d, 0.38)
            _rect_facade(W * (sx - 0.08), H * 0.22, W * (sx + 0.08), H * 0.48, stone_l, stone_d, 0.36)
            _spire(W * sx, H * 0.22, W * 0.08, H * 0.11, gold_l, gold_d)
        d.line([(W * 0.40, H * 0.78), (W * 0.60, H * 0.78)], fill=water_c, width=lw)

    elif kind == "cirith_ungol":
        # Cirith Ungol: düstere Pass-Zitadelle mit spitzem dreieckigem Turm auf Felssattel
        d.polygon([(W * 0.12, by), (W * 0.30, H * 0.48), (W * 0.72, H * 0.50), (W * 0.88, by)], fill=rock_d, outline=ink, width=lw)
        _rect_facade(W * 0.34, H * 0.42, W * 0.66, H * 0.66, iron_l, iron_d, 0.38)
        _rect_facade(W * 0.42, H * 0.18, W * 0.58, H * 0.44, iron_l, iron_d, 0.40)
        _spire(W * 0.50, H * 0.18, W * 0.09, H * 0.12, iron_d, iron_d)
        _arch(W * 0.50, H * 0.66, W * 0.08, H * 0.11)

    elif kind == "dwarven_gate":
        # Moria-Westtor / -Osttor: natürlich geschichteter Felsrücken mit tief-dunkelgrauem
        # Torbogen (kein grelles Pechschwarz), abgesetzt mit feiner Zwergen-Steinrahmung
        if mode == "nacht":
            g_lit = (164, 156, 138, 246)
            g_shd = (58, 54, 52, 250)
            g_drk = (34, 32, 34, 252)
            g_ink = (214, 204, 182, 238)
            g_inks = (168, 158, 140, 205)
            cave_c = (38, 38, 42, 246)
            cave_in = (30, 30, 34, 248)
            trim_c = (154, 146, 128, 230)
        elif is_color:
            g_lit = (160, 154, 144, 248)
            g_shd = (104, 100, 98, 248)
            g_drk = (74, 72, 74, 250)
            g_ink = (42, 38, 36, 244)
            g_inks = (64, 60, 58, 205)
            cave_c = (58, 56, 60, 242)
            cave_in = (48, 46, 50, 244)
            trim_c = (138, 134, 128, 235)
        else:
            g_lit = (186, 172, 150, 248)
            g_shd = (122, 108, 92, 248)
            g_drk = (86, 74, 62, 250)
            g_ink = (50, 38, 28, 242)
            g_inks = (76, 60, 46, 200)
            cave_c = (76, 68, 60, 240)
            cave_in = (64, 56, 48, 244)
            trim_c = (160, 148, 130, 235)

        outer_cliff = [
            (W * 0.12, by),
            (W * 0.22, H * 0.48),
            (W * 0.35, H * 0.31),
            (W * 0.51, H * 0.19),
            (W * 0.67, H * 0.33),
            (W * 0.80, H * 0.50),
            (W * 0.88, by),
        ]
        d.polygon(outer_cliff, fill=g_lit)
        d.polygon(
            [(W * 0.51, H * 0.19), (W * 0.67, H * 0.33), (W * 0.80, H * 0.50), (W * 0.88, by), (W * 0.51, by)],
            fill=g_shd,
        )
        d.polygon(
            [(W * 0.58, H * 0.42), (W * 0.80, H * 0.50), (W * 0.88, by), (W * 0.61, by)],
            fill=g_drk,
        )
        # Stepped ridge + Flanken-Schraffur für Fels-Textur
        d.line([(W * 0.51, H * 0.19), (W * 0.49, H * 0.36), (W * 0.52, H * 0.52)], fill=g_inks, width=lw_t, joint="curve")
        for k in range(3):
            fy = H * (0.36 + k * 0.12)
            d.line([(W * 0.56, fy), (W * (0.68 + k * 0.04), fy + H * 0.06)], fill=g_inks, width=lw_t)
        d.line(outer_cliff, fill=g_ink, width=lw, joint="curve")

        # Schlankerer Torbogen in tiefem Dunkelgrau mit dezenter Steinrahmung
        _arch(W * 0.50, by, W * 0.20, H * 0.30, fill=cave_c, outline=g_ink)
        _arch(W * 0.50, by, W * 0.125, H * 0.21, fill=cave_in, outline=cave_c)
        d.arc([W * 0.38, H * 0.54, W * 0.62, H * 0.84], 185, 355, fill=trim_c, width=lw_t)

    elif kind == "dale":
        # Thal: nördliche Menschenstadt am Erebor-Fuß mit Giebeldächern & Glockenturm
        _soft_hill(0.89, 0.40, 0.07, stone_m, stone_d)
        _rect_facade(W * 0.20, H * 0.60, W * 0.80, by, stone_l, stone_d, 0.34)
        _rect_facade(W * 0.42, H * 0.32, W * 0.58, H * 0.60, stone_l, stone_d, 0.38)
        _spire(W * 0.50, H * 0.32, W * 0.10, H * 0.14, gondor_b, (48, 72, 102, 244))
        _spire(W * 0.30, H * 0.60, W * 0.12, H * 0.13, gold_l, gold_d)
        _spire(W * 0.70, H * 0.60, W * 0.12, H * 0.13, gold_l, gold_d)

    elif kind == "laketown":
        # Seestadt (Esgaroth): hölzerne Pfahlbau-Stadt im Langen See
        d.ellipse([W * 0.14, H * 0.74, W * 0.86, H * 0.93], fill=water_c)
        for px in (0.28, 0.42, 0.56, 0.70):
            d.line([(W * px, H * 0.70), (W * px, H * 0.82)], fill=ink, width=lw_t)
        d.rectangle([W * 0.22, H * 0.64, W * 0.78, H * 0.73], fill=ochre_l, outline=ink, width=lw)
        _rect_facade(W * 0.36, H * 0.44, W * 0.64, H * 0.64, ochre_l, ochre_d, 0.35)
        _spire(W * 0.50, H * 0.44, W * 0.16, H * 0.16, (152, 108, 76, 242), (114, 78, 54, 244))

    elif kind == "atlas_town":
        # Kompakte Kleinstadt (Aldburg, Calembel, Linhir, Ethring, Tarnost)
        _soft_hill(0.88, 0.38, 0.08, hill_l, hill_d)
        _rect_facade(W * 0.24, H * 0.58, W * 0.76, by, stone_l, stone_d, 0.34)
        _rect_facade(W * 0.42, H * 0.38, W * 0.58, H * 0.58, stone_l, stone_d, 0.38)
        _spire(W * 0.50, H * 0.38, W * 0.10, H * 0.12, (154, 108, 76, 242), (112, 76, 52, 244))
        _arch(W * 0.50, by, W * 0.08, H * 0.12)

    elif kind == "atlas_fort":
        # Kompakte Festung (Cair Andros, Durthang, Carach Angren)
        _soft_hill(0.89, 0.38, 0.07, rock_l, rock_d)
        _rect_facade(W * 0.26, H * 0.54, W * 0.74, by, stone_m, stone_d, 0.38)
        _crenels(W * 0.26, W * 0.74, H * 0.54, 4, H * 0.05)
        _rect_facade(W * 0.39, H * 0.30, W * 0.61, H * 0.54, stone_m, stone_d, 0.38)
        _crenels(W * 0.39, W * 0.61, H * 0.30, 3, H * 0.05)
        _arch(W * 0.50, by, W * 0.08, H * 0.12)

    elif kind == "atlas_ruin":
        # Alte Steinruine / Wachturm (Dunharg, Erech, Amon Hen, Framsburg, Carrock)
        _soft_hill(0.88, 0.38, 0.08, hill_l, hill_d)
        _rect_facade(W * 0.26, H * 0.56, W * 0.46, by, stone_l, stone_d, 0.38)
        _rect_facade(W * 0.54, H * 0.40, W * 0.74, by, stone_l, stone_d, 0.38)
        d.polygon([(W * 0.54, H * 0.40), (W * 0.60, H * 0.28), (W * 0.68, H * 0.35), (W * 0.74, H * 0.40)], fill=stone_d, outline=ink, width=lw_t)

    else:
        # atlas_harbor (Forlond, Harlond Lindon)
        _soft_hill(0.89, 0.38, 0.06, stone_m, stone_d)
        d.rectangle([W * 0.22, H * 0.70, W * 0.78, by], fill=parch_w, outline=ink, width=lw)
        _rect_facade(W * 0.36, H * 0.34, W * 0.54, H * 0.70, parch_w, parch_s, 0.36)
        _spire(W * 0.45, H * 0.34, W * 0.10, H * 0.14, gondor_b, (48, 72, 102, 244))

    return _down(img, w, h)


def make_relic_ancient(variant=0, size=(38, 34), mode="papier"):
    """Kleine, atmosphärische Überbleibsel aus Vorzeiten (Erstes & Zweites Zeitalter):
    Steinkreise, zerbrochene Königsstatuen, alte Viadukt-Bögen, Dúnedain-Meilensteine & Obelisken.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (54, 46, 36, 226) if mode == "papier" else (38, 36, 32, 234)
    stone_l = (212, 206, 190, 234)
    stone_d = (146, 140, 128, 236)
    moss = (114, 138, 86, 185) if mode == "farbe" else (136, 144, 106, 175)
    lw = max(1, int(0.9 * ss))
    by = H * 0.84

    v = variant % 6
    if v in (0, 3):
        # Uralter Steinkreis (Megalith-Ring aus verwitterten stehenden Steinen)
        d.ellipse([W * 0.14, H * 0.66, W * 0.86, H * 0.90], fill=moss)
        for sx, sy, sh in ((0.22, 0.74, 0.28), (0.38, 0.66, 0.30), (0.56, 0.65, 0.26), (0.74, 0.73, 0.28), (0.48, 0.82, 0.22)):
            pts = [(W * (sx - 0.045), H * sy), (W * (sx - 0.03), H * (sy - sh)),
                   (W * (sx + 0.03), H * (sy - sh * 0.92)), (W * (sx + 0.045), H * sy)]
            d.polygon(pts, fill=stone_l if sx < 0.55 else stone_d, outline=ink)
    elif v in (1, 4):
        # Zerbrochener alter Viadukt / Königsstraßen-Steinbogen
        for sx in (0.18, 0.44, 0.70):
            d.rectangle([W * sx, H * 0.44, W * (sx + 0.12), by], fill=stone_l, outline=ink, width=lw)
        d.arc([W * 0.22, H * 0.34, W * 0.52, H * 0.68], 180, 360, fill=ink, width=max(2, int(1.4 * ss)))
        d.arc([W * 0.48, H * 0.36, W * 0.78, H * 0.70], 190, 315, fill=ink, width=max(2, int(1.3 * ss)))
        d.line([(W * 0.12, by), (W * 0.88, by)], fill=ink, width=lw)
    else:
        # Verwitterter Dúnedain-Obelisk / gestürzte Königsstatue mit Sockel
        d.rectangle([W * 0.28, by - H * 0.14, W * 0.72, by], fill=stone_d, outline=ink, width=lw)
        ob = [(W * 0.42, by - H * 0.14), (W * 0.45, H * 0.18), (W * 0.50, H * 0.12),
              (W * 0.55, H * 0.18), (W * 0.58, by - H * 0.14)]
        d.polygon(ob, fill=stone_l)
        d.polygon([(W * 0.50, H * 0.12), (W * 0.55, H * 0.18), (W * 0.58, by - H * 0.14), (W * 0.50, by - H * 0.14)], fill=stone_d)
        d.polygon(ob, outline=ink, width=lw)
        d.ellipse([W * 0.18, by - H * 0.06, W * 0.82, by + H * 0.04], fill=moss)

    return _down(img, w, h)


def _recolor_for_nacht(img):
    """Wandelt regionale Sprites/Vignetten in warmen Kupferstich für dunklen Nachtgrund um."""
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
        out[dark_ink, 0] = 154.0 + 66.0 * t
        out[dark_ink, 1] = 146.0 + 62.0 * t
        out[dark_ink, 2] = 128.0 + 54.0 * t

    bright_paper = vis & (lum > 0.62) & (sat < 0.24)
    if np.any(bright_paper):
        out[bright_paper, 0] = 98.0 + (rgb[bright_paper, 0] - 160.0) * 0.28
        out[bright_paper, 1] = 92.0 + (rgb[bright_paper, 1] - 160.0) * 0.28
        out[bright_paper, 2] = 80.0 + (rgb[bright_paper, 2] - 160.0) * 0.26

    mid = vis & (~dark_ink) & (~bright_paper)
    if np.any(mid):
        scale_c = np.where(sat[mid] >= 0.24, 0.68, 0.58)[:, None]
        out[mid] = rgb[mid] * scale_c + 16.0

    arr[:, :, :3] = np.clip(out, 0.0, 255.0)
    return Image.fromarray(arr.astype(np.uint8))


def make_barad_dur_landmark(size=(108, 132), mode="papier"):
    """Weltkoordinaten-Wahrzeichen Barad-dûr (Dunkler Turm) im exakten Kupferstich-/Atlas-Stil
    und derselben Mordor-Farbpalette wie die Aschengebirgs-Felsen:
      - Standlinie bei 0.84*H, Krone zwischen den Doppelhörnern exakt bei (0.50*W, 0.14*H).
      - Organische Mordor-Basalt-Felsausläufer am Fuß (kein aufgesetztes Oval).
    """
    if mode == "nacht":
        return _recolor_for_nacht(make_barad_dur_landmark(size=size, mode="papier"))

    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    is_color = (mode == "farbe")
    rock_l = (86, 76, 76, 252) if is_color else (142, 128, 118, 250)
    rock_s = (50, 42, 44, 252) if is_color else (82, 68, 60, 250)
    rock_d = (28, 22, 24, 254) if is_color else (52, 42, 38, 252)
    iron_l = (78, 70, 72, 252) if is_color else (106, 94, 88, 250)
    iron_m = (52, 46, 48, 252) if is_color else (74, 64, 60, 250)
    iron_d = (28, 22, 26, 254) if is_color else (44, 36, 34, 252)
    ink = (20, 16, 18, 248) if is_color else (34, 26, 20, 244)
    ink_s = (46, 36, 36, 205) if is_color else (64, 52, 44, 195)
    ember = (210, 68, 26, 220)
    lw = max(2, int(round(1.05 * ss)))
    lw_t = max(1, int(round(0.72 * ss)))
    by = H * 0.84

    # 1. Organische Basalt-Felsausläufer links & rechts, die weich ins Gorgoroth-Gelände auslaufen
    for side in (-1.0, 1.0):
        pts_sp = [
            (W * (0.50 + side * 0.14), H * 0.62),
            (W * (0.50 + side * 0.30), H * 0.72),
            (W * (0.50 + side * 0.46), H * 0.83),
            (W * (0.50 + side * 0.18), H * 0.87),
        ]
        d.polygon(pts_sp, fill=rock_l if side < 0 else rock_s, outline=ink_s, width=lw_t)
        d.line([(W * (0.50 + side * 0.18), H * 0.66), (W * (0.50 + side * 0.38), H * 0.81)], fill=ink, width=lw_t)
    # Vorderer zerklüfteter Felsrücken am Fuß
    base_rock = [
        (W * 0.10, H * 0.85), (W * 0.24, H * 0.68), (W * 0.50, H * 0.60),
        (W * 0.76, H * 0.69), (W * 0.90, H * 0.84), (W * 0.70, H * 0.89),
        (W * 0.30, H * 0.89),
    ]
    d.polygon(base_rock, fill=rock_l)
    d.polygon([(W * 0.50, H * 0.60), (W * 0.76, H * 0.69), (W * 0.90, H * 0.84), (W * 0.70, H * 0.89), (W * 0.50, H * 0.89)], fill=rock_d)
    # Feine Felsschraffur auf dem Sockel
    for k in range(5):
        fy = H * (0.66 + k * 0.04)
        d.line([(W * 0.54, fy), (W * (0.64 + k * 0.04), fy + H * 0.04)], fill=ink, width=lw_t)
    d.polygon(base_rock[:5], outline=ink, width=lw)

    # 2. Breite untere Eisenbastion mit schrägen gotischen Strebepfeilern & Flankentürmchen
    bastion = [(W * 0.25, by), (W * 0.30, H * 0.52), (W * 0.70, H * 0.52), (W * 0.75, by)]
    d.polygon(bastion, fill=iron_l)
    d.polygon([(W * 0.50, H * 0.52), (W * 0.70, H * 0.52), (W * 0.75, by), (W * 0.50, by)], fill=iron_d)
    d.polygon(bastion, outline=ink, width=lw)

    for s_dir in (-1.0, 1.0):
        bx = 0.50 + s_dir * 0.22
        butt = [(W * (0.50 + s_dir * 0.27), by), (W * (0.50 + s_dir * 0.21), H * 0.43), (W * (0.50 + s_dir * 0.14), H * 0.54)]
        d.polygon(butt, fill=iron_m if s_dir < 0 else iron_d, outline=ink, width=lw_t)
        tur = [(W * (bx - 0.032), H * 0.52), (W * bx, H * 0.39), (W * (bx + 0.032), H * 0.52)]
        d.polygon(tur, fill=iron_m if s_dir < 0 else iron_d, outline=ink, width=lw_t)
        d.rectangle([W * (0.50 + s_dir * 0.145 - 0.009), H * 0.62, W * (0.50 + s_dir * 0.145 + 0.009), H * 0.67], fill=ember)

    # Scharfe Eisenzinnen auf der Hauptbastion
    for zx in (0.37, 0.435, 0.50, 0.565, 0.63):
        d.polygon([(W * (zx - 0.018), H * 0.52), (W * zx, H * 0.475), (W * (zx + 0.018), H * 0.52)],
                  fill=iron_m if zx <= 0.50 else iron_d, outline=ink, width=lw_t)

    # 3. Mittelgeschoss & schlanker, hoch aufragender gerippter Hauptturm
    mid_b = [(W * 0.38, H * 0.52), (W * 0.41, H * 0.38), (W * 0.59, H * 0.38), (W * 0.62, H * 0.52)]
    d.polygon(mid_b, fill=iron_l)
    d.polygon([(W * 0.50, H * 0.38), (W * 0.59, H * 0.38), (W * 0.62, H * 0.52), (W * 0.50, H * 0.52)], fill=iron_d)
    d.polygon(mid_b, outline=ink, width=lw)

    spire = [(W * 0.415, H * 0.39), (W * 0.445, H * 0.20), (W * 0.555, H * 0.20), (W * 0.585, H * 0.39)]
    d.polygon(spire, fill=iron_l)
    d.polygon([(W * 0.50, H * 0.20), (W * 0.555, H * 0.20), (W * 0.585, H * 0.39), (W * 0.50, H * 0.39)], fill=iron_d)
    d.polygon(spire, outline=ink, width=lw)
    # Vertikale Eisenrippen & Glut-Schlitzfenster
    d.line([(W * 0.465, H * 0.21), (W * 0.450, H * 0.50)], fill=(116, 106, 108, 195), width=lw_t)
    d.rectangle([W * 0.491, H * 0.28, W * 0.509, H * 0.33], fill=ember)
    # Tiefes Eisentor am Fuß
    d.polygon([(W * 0.455, by), (W * 0.460, H * 0.74), (W * 0.50, H * 0.70), (W * 0.540, H * 0.74), (W * 0.545, by)],
              fill=(14, 10, 12, 248), outline=ink_s, width=lw_t)

    # 4. Geschwungene Doppelhörner an der Krone (Zentrum exakt bei (W * 0.50, H * 0.14))
    for s_dir in (-1.0, 1.0):
        horn = [
            (W * (0.50 + s_dir * 0.052), H * 0.21),
            (W * (0.50 + s_dir * 0.105), H * 0.145),
            (W * (0.50 + s_dir * 0.082), H * 0.075),
            (W * (0.50 + s_dir * 0.062), H * 0.145),
            (W * (0.50 + s_dir * 0.022), H * 0.195),
        ]
        d.polygon(horn, fill=iron_m if s_dir < 0 else iron_d, outline=ink, width=lw)
    # Zarter Glutkern zwischen den Hörnern
    d.ellipse([W * 0.445, H * 0.105, W * 0.555, H * 0.175], fill=(196, 56, 22, 105))
    d.ellipse([W * 0.475, H * 0.122, W * 0.525, H * 0.158], fill=(244, 128, 36, 165))

    return _down(img, w, h)


def build_regional_symbol_bank(mode="papier"):
    """Liefert alle regionalen Kleinsymbole, Vorzeit-Wahrzeichen & kulturspezifischen Dorfstile für sym_bank."""
    src_mode = "papier" if mode == "nacht" else mode
    bank = {
        "village_shire":       [make_village_shire(i, mode=src_mode) for i in range(6)],
        "village_rohan":       [make_village_rohan(i, mode=src_mode) for i in range(6)],
        "village_gondor":      [make_village_gondor(i, mode=src_mode) for i in range(6)],
        "village_harad":       [make_village_harad(i, mode=src_mode) for i in range(6)],
        "village_rhun":        [make_village_rhun(i, mode=src_mode) for i in range(6)],
        "ruin_arnor":          [make_ruin_arnor(i, mode=src_mode) for i in range(6)],
        "ruin_elven":          [make_ruin_elven(i, mode=src_mode) for i in range(6)],
        "relic_ancient":       [make_relic_ancient(i, mode=src_mode) for i in range(6)],
        "elven_spire":         [make_elven_spire(i, mode=src_mode) for i in range(6)],
        "barrow_eriador":      [make_barrow_eriador(i, mode=src_mode) for i in range(6)],
        "angmar_spire":        [make_angmar_spire(i, mode=src_mode) for i in range(6)],
        "barrow_rohan":        [make_barrow_rohan(i, mode=src_mode) for i in range(6)],
        "vineyard":            [make_vineyard(i, mode=src_mode) for i in range(6)],
        "oasis":               [make_oasis(i, mode=src_mode) for i in range(6)],
        "desert_mesa":         [make_desert_mesa(i, mode=src_mode) for i in range(6)],
        "ice_floe":            [make_ice_floe(i, mode=src_mode) for i in range(6)],
        "landmark_weathertop": [make_weathertop_landmark(size=(72, 56), mode=mode)],
        "landmark_elostirion": [make_ancient_landmark("elostirion", size=(68, 54), mode=src_mode)],
        "landmark_annuminas":  [make_ancient_landmark("annuminas", size=(68, 54), mode=src_mode)],
        "landmark_fornost":    [make_ancient_landmark("fornost", size=(68, 54), mode=src_mode)],
        "landmark_ost_edhil":  [make_ancient_landmark("ost_in_edhil", size=(68, 54), mode=src_mode)],
        "landmark_tharbad":    [make_ancient_landmark("tharbad", size=(72, 56), mode=src_mode)],
        "landmark_carn_dum":   [make_ancient_landmark("carn_dum", size=(72, 58), mode=src_mode)],
        "landmark_helms_deep":      [make_city_landmark("helms_deep", size=(76, 60), mode=src_mode)],
        "landmark_minas_tirith":    [make_city_landmark("minas_tirith", size=(66, 56), mode=src_mode)],
        "landmark_isengard":        [make_city_landmark("isengard", size=(74, 62), mode=src_mode)],
        "landmark_edoras":          [make_city_landmark("edoras", size=(74, 58), mode=src_mode)],
        "landmark_minas_morgul":    [make_city_landmark("minas_morgul", size=(68, 56), mode=src_mode)],
        "landmark_rivendell":       [make_city_landmark("rivendell", size=(74, 58), mode=src_mode)],
        "landmark_lothlorien":      [make_city_landmark("lothlorien", size=(74, 58), mode=src_mode)],
        "landmark_elvenking_halls": [make_city_landmark("elvenking_halls", size=(78, 58), mode=src_mode)],
        "landmark_grey_havens":     [make_city_landmark("grey_havens", size=(76, 58), mode=src_mode)],
        "landmark_dol_amroth":      [make_city_landmark("dol_amroth", size=(76, 62), mode=src_mode)],
        "landmark_dol_guldur":      [make_city_landmark("dol_guldur", size=(72, 56), mode=src_mode)],
        "landmark_osgiliath":       [make_city_landmark("osgiliath", size=(64, 48), mode=src_mode)],
        "landmark_black_gate":      [make_city_landmark("black_gate", size=(78, 56), mode=src_mode)],
        "landmark_umbar":           [make_city_landmark("umbar", size=(72, 56), mode=src_mode)],
        "landmark_hobbiton":        [make_city_landmark("hobbiton", size=(68, 54), mode=src_mode)],
        "landmark_bree":            [make_city_landmark("bree", size=(68, 54), mode=src_mode)],
        "landmark_pelargir":        [make_city_landmark("pelargir", size=(68, 54), mode=src_mode)],
        "landmark_ghost_pass":      [make_city_landmark("ghost_pass", size=(54, 44), mode=src_mode)],
        "landmark_argonath":        [make_city_landmark("argonath", size=(62, 52), mode=src_mode)],
        "landmark_cirith_ungol":    [make_city_landmark("cirith_ungol", size=(60, 50), mode=src_mode)],
        "landmark_dwarven_gate":    [make_city_landmark("dwarven_gate", size=(64, 50), mode=mode)],
        "landmark_dale":            [make_city_landmark("dale", size=(60, 48), mode=src_mode)],
        "landmark_laketown":        [make_city_landmark("laketown", size=(60, 48), mode=src_mode)],
        "landmark_atlas_town":      [make_city_landmark("atlas_town", size=(52, 42), mode=src_mode)],
        "landmark_atlas_fort":      [make_city_landmark("atlas_fort", size=(52, 42), mode=src_mode)],
        "landmark_atlas_ruin":      [make_city_landmark("atlas_ruin", size=(52, 42), mode=src_mode)],
        "landmark_atlas_harbor":    [make_city_landmark("atlas_harbor", size=(52, 42), mode=src_mode)],
    }
    if mode == "nacht":
        for k, lst in bank.items():
            if k in ("landmark_weathertop", "landmark_dwarven_gate"):
                continue
            bank[k] = [_recolor_for_nacht(im) for im in lst]
    return bank


def build_regional_vignettes(mode="papier", scale=2):
    """Große, direkt in die Karte eingebettete Tolkien-Folio-Vignetten (nur auf Land).
    Liefert Liste von `(x_2x, y_2x, pil_rgba, name)` — frei von Symbol-/Fluss-Überlagerung!
    """
    src_mode = "papier" if mode == "nacht" else mode
    items = [
        # 3 Drachen im Drachengebiet nordöstlich des Erebor & um die Grauen Berge
        (4590.0 * scale, 650.0 * scale,  make_withered_dragon(142 * scale, mode=src_mode),                   "withered_dragon"),
        (4190.0 * scale, 610.0 * scale,  make_soaring_dragon(118 * scale, mode=src_mode, cold=True),         "grey_mtns_cold_drake"),
        (4815.0 * scale, 695.0 * scale,  make_soaring_dragon(112 * scale, mode=src_mode, cold=False, flip_x=True), "east_wyrm"),
        # 2 Mûmakil-Herden in offenen Ebenen von Nah-Harad & Mûmakan
        (4460.0 * scale, 2760.0 * scale, make_mumakil_train(134 * scale, mode=src_mode),                     "harad_mumakil"),
        (5280.0 * scale, 4180.0 * scale, make_mumakil_train(138 * scale, mode=src_mode),                     "mumakan_mumakil"),
    ]
    if mode == "nacht":
        return [(x, y, _recolor_for_nacht(im), nm) for x, y, im, nm in items]
    return items
