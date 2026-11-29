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
   - rhun_nomads:     Ostling-Wagenlager & Jurten in den Steppen von Rhûn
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


def make_weathertop_landmark(size=(106, 86), mode="papier"):
    """Wetterspitze (Amon Sûl): steiler, schroffer Felsberg gekrönt von der markanten
    zerbrochenen Rundturm-Ruine & alten Ringmauer des Nordkönigreichs Arnor.
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (42, 34, 28, 244) if mode == "papier" else (28, 30, 34, 248)
    ink_s = (72, 60, 48, 200) if mode == "papier" else (50, 54, 60, 205)
    rock_l = (182, 166, 144, 248) if mode == "papier" else (142, 146, 140, 250)
    rock_d = (122, 108, 92, 248) if mode == "papier" else (86, 92, 90, 252)
    turf = (146, 152, 112, 232) if mode == "papier" else (112, 134, 82, 235)
    stone_l = (224, 216, 198, 248)
    stone_d = (152, 144, 130, 248)
    lw = max(2, int(1.15 * ss))
    lw_t = max(1, int(0.75 * ss))
    by = H * 0.90

    # Steiler, charakteristisch gekappter Fels- & Grashügel von Amon Sûl
    hill_pts = [
        (W * 0.06, by), (W * 0.16, H * 0.68), (W * 0.25, H * 0.50),
        (W * 0.34, H * 0.38), (W * 0.66, H * 0.38),
        (W * 0.76, H * 0.52), (W * 0.85, H * 0.70), (W * 0.94, by),
    ]
    d.polygon(hill_pts, fill=rock_l)
    # Schattenseite rechts & steile Klippenkante
    d.polygon([
        (W * 0.52, H * 0.38), (W * 0.66, H * 0.38), (W * 0.76, H * 0.52),
        (W * 0.85, H * 0.70), (W * 0.94, by), (W * 0.54, by),
    ], fill=rock_d)
    # Grasbewachsene Fußböschung links/rechts
    d.polygon([(W * 0.06, by), (W * 0.16, H * 0.68), (W * 0.28, H * 0.76), (W * 0.34, by)], fill=turf)
    d.polygon([(W * 0.72, H * 0.74), (W * 0.85, H * 0.70), (W * 0.94, by), (W * 0.66, by)], fill=turf)
    # Steile Felsschraffur am Hang
    for k in range(5):
        fx = W * (0.26 + k * 0.11)
        d.line([(fx, H * 0.44), (fx + W * (0.04 if fx > W * 0.5 else -0.04), H * 0.78)], fill=ink_s, width=lw_t)
    d.line(hill_pts, fill=ink, width=lw)

    # Äußere zerbrochene Ringmauer am Gipfelplateau
    d.polygon([
        (W * 0.31, H * 0.42), (W * 0.33, H * 0.32), (W * 0.38, H * 0.35), (W * 0.41, H * 0.31),
        (W * 0.43, H * 0.41),
    ], fill=stone_l, outline=ink)
    d.polygon([
        (W * 0.57, H * 0.41), (W * 0.60, H * 0.31), (W * 0.65, H * 0.35), (W * 0.69, H * 0.33),
        (W * 0.70, H * 0.42),
    ], fill=stone_d, outline=ink)

    # Markante geborstene Rundturm-Krone des alten Wachturms Amon Sûl (mit Zacken & Bogenfenster)
    tower = [
        (W * 0.39, H * 0.40), (W * 0.40, H * 0.14), (W * 0.45, H * 0.21),
        (W * 0.49, H * 0.11), (W * 0.54, H * 0.18), (W * 0.58, H * 0.15),
        (W * 0.61, H * 0.25), (W * 0.61, H * 0.40),
    ]
    d.polygon(tower, fill=stone_l)
    d.polygon([
        (W * 0.51, H * 0.15), (W * 0.54, H * 0.18), (W * 0.58, H * 0.15),
        (W * 0.61, H * 0.25), (W * 0.61, H * 0.40), (W * 0.51, H * 0.40),
    ], fill=stone_d)
    d.polygon(tower, outline=ink, width=lw)
    # Dunkler gewölbter Bogeneingang + altes Turmfenster
    d.pieslice([W * 0.46, H * 0.29, W * 0.54, H * 0.44], 180, 360, fill=(32, 28, 26, 240), outline=ink, width=lw_t)
    d.rectangle([W * 0.485, H * 0.20, W * 0.515, H * 0.26], fill=(32, 28, 26, 230))
    # Kleine zerbrochene Steine am Plateau
    for rx, ry in ((0.35, 0.44), (0.64, 0.45), (0.44, 0.43)):
        d.ellipse([W * rx - 2.2 * ss, H * ry - 1.3 * ss, W * rx + 2.2 * ss, H * ry + 1.3 * ss], fill=stone_d, outline=ink, width=max(1, lw_t))

    return _down(img, w, h)


def make_ancient_landmark(kind="annuminas", size=(86, 68), mode="papier"):
    """Große, direkt in die Karte eingebettete Vorzeit-Wahrzeichen:
    - elostirion:   Drei schlanke Weiße Türme auf den Turmbergen (Emyn Beraid)
    - annuminas:    Ruinen der weißen Königsstadt Elendils am Evendim-See
    - fornost:      Zerstörte Zitadelle & Totenmannsdeich von Arthedain
    - ost_in_edhil: Zerbrochene silberweiße Elbenkuppel & Ringschmiede-Arkaden (Eregion)
    - tharbad:      Gebrochene monumentale Königsbrücke & Festungsruine über die Grauflut
    - carn_dum:     Zackige schwarze Eisenkrone der alten Hexenfestung Angmars
    """
    ss = 4
    w, h = size
    W, H = w * ss, h * ss
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")

    ink = (44, 36, 28, 238) if mode == "papier" else (30, 32, 36, 244)
    stone_l = (234, 228, 212, 245)
    stone_d = (168, 160, 146, 245)
    marble = (248, 246, 238, 248)
    marble_sh = (206, 212, 220, 245)
    roof_b = (118, 150, 182, 244) if mode == "farbe" else (148, 154, 160, 238)
    iron_l = (96, 98, 108, 248)
    iron_d = (44, 46, 54, 252)
    moss = (116, 142, 88, 210) if mode == "farbe" else (138, 148, 108, 200)
    lw = max(2, int(1.0 * ss))
    by = H * 0.86

    if kind == "elostirion":
        # Grüne Turmberge + 3 schlanke weiße Elben-/Númenor-Türme (höchster: Elostirion in der Mitte)
        d.pieslice([W * 0.08, H * 0.58, W * 0.92, H * 1.16], 180, 360, fill=moss, outline=ink, width=lw)
        for tx, ty, tw_t in ((0.28, 0.34, 0.11), (0.50, 0.10, 0.14), (0.72, 0.30, 0.11)):
            cx = W * tx
            d.rectangle([cx - W * tw_t * 0.5, H * ty + H * 0.11, cx + W * tw_t * 0.5, by - H * 0.08], fill=marble, outline=ink, width=lw)
            d.rectangle([cx, H * ty + H * 0.11, cx + W * tw_t * 0.5, by - H * 0.08], fill=marble_sh)
            d.polygon([(cx - W * tw_t * 0.66, H * ty + H * 0.11), (cx, H * ty), (cx + W * tw_t * 0.66, H * ty + H * 0.11)], fill=roof_b, outline=ink)
        # Sternenglanz auf Elostirions Spitze
        d.ellipse([W * 0.485, H * 0.075, W * 0.515, H * 0.115], fill=(255, 246, 198, 245))

    elif kind == "annuminas":
        # Weiße Königsstadt-Ruine am Evendim-See: geborstene Kuppel, Säulen & Ufermauer
        d.rectangle([W * 0.14, by - H * 0.16, W * 0.86, by], fill=stone_l, outline=ink, width=lw)
        # Geborstene Kuppelhalle
        d.pieslice([W * 0.34, H * 0.24, W * 0.68, H * 0.72], 195, 340, fill=marble, outline=ink, width=lw)
        # Zwei verwitterte weiße Wachtürme
        for tx, th_t in ((0.22, 0.30), (0.76, 0.36)):
            pts = [(W * (tx - 0.06), by - H * 0.14), (W * (tx - 0.05), H * th_t),
                   (W * (tx + 0.01), H * (th_t + 0.06)), (W * (tx + 0.06), H * (th_t - 0.03)),
                   (W * (tx + 0.07), by - H * 0.14)]
            d.polygon(pts, fill=marble, outline=ink)
        d.pieslice([W * 0.44, by - H * 0.14, W * 0.56, by + H * 0.04], 180, 360, fill=(42, 38, 36, 225))

    elif kind == "fornost":
        # Fornost Erain (Totenmannsdeich): gestufte alte Dúnedain-Ringmauer & gebrochene Zitadelle
        d.pieslice([W * 0.08, H * 0.60, W * 0.92, H * 1.14], 180, 360, fill=moss, outline=ink, width=lw)
        wall = [
            (W * 0.16, by - H * 0.04), (W * 0.18, H * 0.52), (W * 0.30, H * 0.56),
            (W * 0.36, H * 0.44), (W * 0.64, H * 0.44), (W * 0.70, H * 0.58),
            (W * 0.82, H * 0.50), (W * 0.84, by - H * 0.04),
        ]
        d.polygon(wall, fill=stone_l, outline=ink)
        keep = [
            (W * 0.40, H * 0.52), (W * 0.41, H * 0.18), (W * 0.47, H * 0.26),
            (W * 0.53, H * 0.14), (W * 0.59, H * 0.28), (W * 0.60, H * 0.52),
        ]
        d.polygon(keep, fill=stone_l)
        d.polygon([(W * 0.51, H * 0.19), (W * 0.53, H * 0.14), (W * 0.59, H * 0.28), (W * 0.60, H * 0.52), (W * 0.51, H * 0.52)], fill=stone_d)
        d.polygon(keep, outline=ink, width=lw)
        d.pieslice([W * 0.46, by - H * 0.22, W * 0.54, by - H * 0.02], 180, 360, fill=(38, 34, 30, 230))

    elif kind == "ost_in_edhil":
        # Eregion / Ost-in-Edhil: zerbrochene silberweiße Elbensäulen, spitzer Bogen & geborstene Kuppel
        d.ellipse([W * 0.14, by - H * 0.08, W * 0.86, by + H * 0.06], fill=moss)
        # Vier schlanke Elbensäulen unterschiedlicher Bruchhöhe
        for sx, sy in ((0.22, 0.34), (0.36, 0.20), (0.64, 0.24), (0.78, 0.42)):
            d.rectangle([W * sx - W * 0.032, H * sy, W * sx + W * 0.032, by], fill=marble, outline=ink, width=lw)
            d.rectangle([W * sx, H * sy, W * sx + W * 0.032, by], fill=marble_sh)
        # Gebrochener hoher Spitzbogen zwischen mittleren Säulen
        d.arc([W * 0.34, H * 0.14, W * 0.66, H * 0.54], 185, 325, fill=ink, width=max(2, int(1.6 * ss)))
        d.arc([W * 0.35, H * 0.15, W * 0.65, H * 0.53], 185, 320, fill=marble, width=max(1, int(0.8 * ss)))
        # Zierlicher Stechpalmen-Busch am Fuß
        d.ellipse([W * 0.44, by - H * 0.16, W * 0.58, by], fill=(64, 108, 66, 235), outline=ink, width=max(1, lw - 1))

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
        # Carn Dûm: düstere gezackte schwarze Eisen-Zitadelle des Hexenkönigs auf schroffem Grat
        base = [(W * 0.10, by), (W * 0.24, H * 0.56), (W * 0.76, H * 0.56), (W * 0.90, by)]
        d.polygon(base, fill=iron_d, outline=ink)
        crown = [
            (W * 0.20, H * 0.62), (W * 0.23, H * 0.26), (W * 0.31, H * 0.46),
            (W * 0.38, H * 0.18), (W * 0.45, H * 0.38), (W * 0.50, H * 0.08),
            (W * 0.56, H * 0.36), (W * 0.64, H * 0.16), (W * 0.70, H * 0.44),
            (W * 0.77, H * 0.24), (W * 0.80, H * 0.62),
        ]
        d.polygon(crown, fill=iron_l)
        d.polygon([(W * 0.50, H * 0.08), (W * 0.56, H * 0.36), (W * 0.64, H * 0.16),
                   (W * 0.70, H * 0.44), (W * 0.77, H * 0.24), (W * 0.80, H * 0.62), (W * 0.50, H * 0.62)], fill=iron_d)
        d.polygon(crown, outline=ink, width=lw)
        d.polygon([(W * 0.45, by), (W * 0.47, H * 0.64), (W * 0.53, H * 0.64), (W * 0.55, by)], fill=(18, 16, 22, 245))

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


def build_regional_symbol_bank(mode="papier"):
    """Liefert alle regionalen Kleinsymbole, Vorzeit-Wahrzeichen & kulturspezifischen Dorfstile für sym_bank."""
    return {
        "village_shire":       [make_village_shire(i, mode=mode) for i in range(6)],
        "village_rohan":       [make_village_rohan(i, mode=mode) for i in range(6)],
        "village_gondor":      [make_village_gondor(i, mode=mode) for i in range(6)],
        "village_harad":       [make_village_harad(i, mode=mode) for i in range(6)],
        "village_rhun":        [make_village_rhun(i, mode=mode) for i in range(6)],
        "ruin_arnor":          [make_ruin_arnor(i, mode=mode) for i in range(6)],
        "ruin_elven":          [make_ruin_elven(i, mode=mode) for i in range(6)],
        "relic_ancient":       [make_relic_ancient(i, mode=mode) for i in range(6)],
        "elven_spire":         [make_elven_spire(i, mode=mode) for i in range(6)],
        "barrow_eriador":      [make_barrow_eriador(i, mode=mode) for i in range(6)],
        "angmar_spire":        [make_angmar_spire(i, mode=mode) for i in range(6)],
        "barrow_rohan":        [make_barrow_rohan(i, mode=mode) for i in range(6)],
        "vineyard":            [make_vineyard(i, mode=mode) for i in range(6)],
        "oasis":               [make_oasis(i, mode=mode) for i in range(6)],
        "desert_mesa":         [make_desert_mesa(i, mode=mode) for i in range(6)],
        "ice_floe":            [make_ice_floe(i, mode=mode) for i in range(6)],
        "landmark_weathertop": [make_weathertop_landmark(mode=mode)],
        "landmark_elostirion": [make_ancient_landmark("elostirion", mode=mode)],
        "landmark_annuminas":  [make_ancient_landmark("annuminas", mode=mode)],
        "landmark_fornost":    [make_ancient_landmark("fornost", mode=mode)],
        "landmark_ost_edhil":  [make_ancient_landmark("ost_in_edhil", mode=mode)],
        "landmark_tharbad":    [make_ancient_landmark("tharbad", mode=mode)],
        "landmark_carn_dum":   [make_ancient_landmark("carn_dum", mode=mode)],
    }


def build_regional_vignettes(mode="papier", scale=2):
    """Große, direkt in die Karte eingebettete Tolkien-Folio-Vignetten (nur auf Land).
    Liefert Liste von `(x_2x, y_2x, pil_rgba, name)` — frei von Symbol-/Fluss-Überlagerung!
    """
    return [
        # 3 Drachen im Drachengebiet nordöstlich des Erebor & um die Grauen Berge
        (4590.0 * scale, 650.0 * scale,  make_withered_dragon(142 * scale, mode=mode),                   "withered_dragon"),
        (4190.0 * scale, 610.0 * scale,  make_soaring_dragon(118 * scale, mode=mode, cold=True),         "grey_mtns_cold_drake"),
        (4815.0 * scale, 695.0 * scale,  make_soaring_dragon(112 * scale, mode=mode, cold=False, flip_x=True), "east_wyrm"),
        # 2 Mûmakil-Herden in offenen Ebenen von Nah-Harad & Mûmakan
        (4460.0 * scale, 2760.0 * scale, make_mumakil_train(134 * scale, mode=mode),                     "harad_mumakil"),
        (5280.0 * scale, 4180.0 * scale, make_mumakil_train(138 * scale, mode=mode),                     "mumakan_mumakil"),
        # Ostling-Wagenlager in Rhûn
        (5135.0 * scale, 1480.0 * scale, make_rhun_nomads(118 * scale, mode=mode),                       "rhun_nomads"),
    ]
