"""
Handgezeichnete Tolkien-Städte-, Festungs- und Wahrzeichen-Icons für die eigene Karte.

Dreistufige Zoom-Staffelung:
  - tier=0 (ab 0.85x): Herausragende Berg-Wahrzeichen im eigenen Stil (Erebor / Einsamer Berg,
    Caradhras Schneeberg, Schicksalsberg – aktiv bis Tag 185, danach erloschener normaler Berg)
  - tier=1 (ab 1.45x): Große Hauptstädte & Festungen mit jeweils eigenem ikonischem Motiv
    (Minas Tirith, Isengart, Barad-dûr [verschwindet nach Tag 185], Edoras, Helms Klamm,
     Bruchtal, Graue Anfurten / Lindon, Caras Galadhon / Lothlórien, Dol Amroth, Dol Guldur,
     Umbar, Schwarzes Tor, Pelargir, Hobbingen, Bree)
  - tier=2 (ab 2.05x): Kleinere Wahrzeichen & Pässe inkl. Geisterpass / Pfade der Toten,
    Minas Morgul, Osgiliath, Wetterspitze, Argonath, Amon Hen, Thal, Seestadt, Moria-Tore u. a.

Alle Icons werden einmalig bei 3x-Übersampling weich anti-aliased in Sepia-Tinte
und Pergament-/Farb-Akzenten gerendert (rein pygame, kein Pillow/numpy nötig).
"""

import math
import pygame

DATA_W = 8192.0
DATA_H = 5632.0

INK = (42, 28, 18)
INK_DARK = (24, 18, 16)
PARCH_HI = (249, 242, 222)
STONE = (226, 216, 194)
STONE_SH = (164, 150, 128)
STONE_DARK = (108, 98, 90)
SNOW_HI = (246, 249, 255)
SNOW_SH = (196, 208, 222)
GOLD_ACC = (206, 160, 66)
GOLD_HI = (242, 206, 108)
DARK_IRON = (56, 48, 52)
EMBER = (224, 78, 30)
LAVA_HI = (255, 196, 72)
LEAF_GRN = (94, 128, 72)
ROHAN_GRN = (72, 122, 62)
GONDOR_BLU = (56, 98, 148)
WATER_BLU = (118, 156, 178)
MORGUL_GLOW = (156, 194, 144)
GHOST_MIST = (146, 208, 184)
CORSAIR_OCHRE = (198, 164, 114)
CORSAIR_SAIL = (42, 36, 38)

RING_FALL_DAY = 185.85

# Kuratierte Städte, Festungen & Wahrzeichen (x, y in 1x-Datenkoordinaten 8192 x 5632)
# Hinweis: Erebor, Caradhras und Schicksalsberg sind direkt in die Kartenkacheln gezeichnet
# (kein aufgeklebtes Berg-Overlay) und erhalten hier nur eine saubere DE/EN-Beschriftung ab 1,55x.
CITIES = [
    # --- Direkt in die Karte gezeichnete Berg- & Vorzeit-Wahrzeichen (nur Beschriftung, kein Overlay-Icon) ---
    {"de": "Erebor",         "en": "Lonely Mountain", "x": 4334.9, "y": 890.0,  "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Caradhras",      "en": "Caradhras",       "x": 3659.0, "y": 1266.0, "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Berg Gundabad",  "en": "Mount Gundabad",  "x": 3722.0, "y": 782.0,  "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Schicksalsberg", "en": "Mount Doom",      "x": 4309.0, "y": 1830.0, "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Wetterspitze",   "en": "Weathertop",      "x": 3329.5, "y": 1061.0, "kind": "label_only", "tier": 1, "size": 1.0},

    # --- Große Hauptstädte & Festungen (tier 1: ab ~1.45x) ---
    {"de": "Minas Tirith",   "en": "Minas Tirith",   "x": 4106.1, "y": 1882.9, "kind": "white_city",   "tier": 1, "size": 1.24},
    {"de": "Barad-dûr",      "en": "Barad-dûr",      "x": 4342.2, "y": 1801.4, "kind": "dark_tower",   "tier": 1, "size": 1.24, "vanish_after_fall": True},
    {"de": "Isengart",       "en": "Isengard",       "x": 3528.9, "y": 1534.3, "kind": "orthanc",      "tier": 1, "size": 1.20},
    {"de": "Minas Morgul",   "en": "Minas Morgul",   "x": 4205.0, "y": 1854.0, "kind": "morgul",       "tier": 1, "size": 1.12},
    {"de": "Edoras",         "en": "Edoras",         "x": 3680.8, "y": 1703.2, "kind": "golden_hall",  "tier": 1, "size": 1.16},
    {"de": "Helms Klamm",    "en": "Helm's Deep",    "x": 3569.0, "y": 1650.7, "kind": "helms_deep",   "tier": 1, "size": 1.14},
    {"de": "Bruchtal",       "en": "Rivendell",      "x": 3648.7, "y": 1063.7, "kind": "rivendell",    "tier": 1, "size": 1.16},
    {"de": "Caras Galadhon", "en": "Caras Galadhon", "x": 3822.0, "y": 1340.6, "kind": "lothlorien",   "tier": 1, "size": 1.16},
    {"de": "Thranduils Hallen", "en": "Elvenking's Halls", "x": 4249.0, "y": 918.5, "kind": "elvenking_halls", "tier": 1, "size": 1.14},
    {"de": "Graue Anfurten", "en": "Grey Havens",    "x": 2726.0, "y": 1025.0, "kind": "grey_havens",  "tier": 1, "size": 1.22},
    {"de": "Dol Amroth",     "en": "Dol Amroth",     "x": 3626.1, "y": 2045.3, "kind": "dol_amroth",   "tier": 1, "size": 1.12},
    {"de": "Dol Guldur",     "en": "Dol Guldur",     "x": 4031.6, "y": 1328.7, "kind": "dol_guldur",   "tier": 1, "size": 1.14},
    {"de": "Osgiliath",      "en": "Osgiliath",      "x": 4131.0, "y": 1877.0, "kind": "osgiliath",    "tier": 1, "size": 1.06},
    {"de": "Umbar",          "en": "Umbar",          "x": 3792.6, "y": 2655.7, "kind": "umbar",        "tier": 1, "size": 1.14},
    {"de": "Schwarzes Tor",  "en": "Black Gate",     "x": 4215.6, "y": 1710.1, "kind": "black_gate",   "tier": 1, "size": 1.12},
    {"de": "Hobbingen",      "en": "Hobbiton",       "x": 2986.1, "y": 1030.8, "kind": "hobbit_hole",  "tier": 1, "size": 1.04},
    {"de": "Bree",           "en": "Bree",           "x": 3205.2, "y": 1052.8, "kind": "town",         "tier": 1, "size": 1.00},
    {"de": "Pelargir",       "en": "Pelargir",       "x": 4027.0, "y": 2057.0, "kind": "town",         "tier": 1, "size": 1.02},

    # --- Kleinere Orte, Pässe & Vorzeit-Wahrzeichen (tier 2: ab Detail-Zoom ~2.05x) ---
    {"de": "Pfade der Toten", "en": "Paths of the Dead", "x": 3671.0, "y": 1764.0, "kind": "ghost_pass", "tier": 2, "size": 1.14},
    {"de": "Cirith Ungol",   "en": "Cirith Ungol",   "x": 4234.0, "y": 1849.0, "kind": "fortress",     "tier": 2, "size": 0.90},
    {"de": "Dunharg",        "en": "Dunharrow",      "x": 3677.0, "y": 1734.0, "kind": "ruin",         "tier": 2, "size": 0.90},
    {"de": "Erech",          "en": "Erech",          "x": 3664.3, "y": 1794.1, "kind": "ruin",         "tier": 2, "size": 0.90},
    {"de": "Argonath",       "en": "Argonath",       "x": 4046.0, "y": 1609.2, "kind": "pillars",      "tier": 2, "size": 0.98},
    {"de": "Amon Hen",       "en": "Amon Hen",       "x": 4018.0, "y": 1649.0, "kind": "ruin",         "tier": 2, "size": 0.90},
    {"de": "Cair Andros",    "en": "Cair Andros",    "x": 4130.0, "y": 1810.6, "kind": "fortress",     "tier": 2, "size": 0.90},
    {"de": "Thal",           "en": "Dale",           "x": 4339.7, "y": 894.0,  "kind": "town",         "tier": 2, "size": 0.94},
    {"de": "Seestadt",       "en": "Lake-town",      "x": 4348.8, "y": 965.9,  "kind": "town",         "tier": 2, "size": 0.94},
    {"de": "Tharbad",        "en": "Tharbad",        "x": 3293.1, "y": 1320.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Elostirion",     "en": "Elostirion",     "x": 2794.0, "y": 1080.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Annúminas",      "en": "Annúminas",      "x": 3009.2, "y": 930.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Fornost Erain",  "en": "Fornost Erain",  "x": 3153.3, "y": 933.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Ost-in-Edhil",   "en": "Ost-in-Edhil",   "x": 3470.1, "y": 1338.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Carn Dûm",       "en": "Carn Dûm",       "x": 3413.6, "y": 678.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Moria-Westtor",  "en": "West Gate",      "x": 3626.0, "y": 1309.5, "kind": "dwarven_gate", "tier": 2, "size": 0.96},
    {"de": "Moria-Osttor",   "en": "East Gate",      "x": 3697.5, "y": 1301.5, "kind": "dwarven_gate", "tier": 2, "size": 0.96},
]


def _render_icon_sprite(kind, target_px=30):
    """Zeichnet ein filigranes handgezeichnetes Stadt-/Festungs-Miniaturicon (4x Supersampling, feine Sepia-Feder)."""
    ss = 4
    w = target_px * ss
    h = target_px * ss
    s = pygame.Surface((w, h), pygame.SRCALPHA)
    cx, by = w // 2, int(h * 0.85)
    u = target_px * ss / 28.0
    lw = max(1, int(round(0.82 * u)))

    # Sehr zarter, luftiger Grundschatten statt schwerer Scheibe
    if kind not in ("lonely_mountain", "caradhras_peak", "mount_doom_active", "mount_doom_dormant", "ghost_pass"):
        pygame.draw.ellipse(s, (240, 230, 206, 118), pygame.Rect(cx - 10.2 * u, by - 3.2 * u, 20.4 * u, 5.8 * u))

    if kind == "lonely_mountain":
        # Erebor / Einsamer Berg: mächtiger, alleinstehender Zwillings-/Dreikamm-Gipfel mit Schneehaube & Zwergentor
        shadow = [(cx - 13 * u, by + 1 * u), (cx - 7.5 * u, by - 12 * u), (cx, by - 23.5 * u),
                  (cx + 8.0 * u, by - 11.5 * u), (cx + 13 * u, by + 1 * u)]
        pygame.draw.polygon(s, (132, 122, 108), shadow)
        # Lichtseite links, Schattenseite rechts
        left_face = [(cx - 12.5 * u, by + 0.5 * u), (cx - 7.2 * u, by - 11.5 * u),
                     (cx, by - 23.5 * u), (cx - 0.5 * u, by + 0.5 * u)]
        right_face = [(cx - 0.5 * u, by + 0.5 * u), (cx, by - 23.5 * u),
                      (cx + 7.8 * u, by - 11.0 * u), (cx + 12.5 * u, by + 0.5 * u)]
        pygame.draw.polygon(s, (186, 176, 158), left_face)
        pygame.draw.polygon(s, (112, 102, 92), right_face)
        # Leuchtende Schneekrone am Hauptgipfel + Nebenschultern
        snow_main = [(cx - 4.2 * u, by - 15.2 * u), (cx, by - 23.5 * u), (cx + 4.4 * u, by - 14.8 * u),
                     (cx + 1.8 * u, by - 16.4 * u), (cx - 0.5 * u, by - 13.8 * u), (cx - 2.3 * u, by - 16.0 * u)]
        pygame.draw.polygon(s, SNOW_HI, snow_main)
        pygame.draw.polygon(s, SNOW_SH, [(cx, by - 23.5 * u), (cx + 4.4 * u, by - 14.8 * u), (cx + 0.6 * u, by - 15.4 * u)])
        # Seitengrate
        pygame.draw.polygon(s, SNOW_HI, [(cx - 8.6 * u, by - 8.6 * u), (cx - 7.2 * u, by - 11.8 * u), (cx - 5.2 * u, by - 9.2 * u)])
        pygame.draw.polygon(s, SNOW_SH, [(cx + 5.6 * u, by - 9.2 * u), (cx + 7.8 * u, by - 11.4 * u), (cx + 9.2 * u, by - 8.4 * u)])
        pygame.draw.polygon(s, INK, shadow, lw)
        pygame.draw.line(s, INK, (cx, by - 23.5 * u), (cx - 0.8 * u, by - 8 * u), max(1, lw - 1))
        # Gehauenes Haupttor von Erebor am Fuß mit goldenem Bogen
        gate = pygame.Rect(cx - 2.4 * u, by - 5.8 * u, 4.8 * u, 6.2 * u)
        pygame.draw.rect(s, INK_DARK, gate, border_top_left_radius=int(2.2 * u), border_top_right_radius=int(2.2 * u))
        pygame.draw.rect(s, GOLD_ACC, gate, lw, border_top_left_radius=int(2.2 * u), border_top_right_radius=int(2.2 * u))

    elif kind == "caradhras_peak":
        # Caradhras (Rothorn): gewaltiger, schroffer Schneeberg mit steilem Horn-Gipfel und Eisgraten
        body = [(cx - 12.8 * u, by + 0.8 * u), (cx - 8.2 * u, by - 11.5 * u), (cx - 4.0 * u, by - 16.0 * u),
                (cx - 0.6 * u, by - 24.5 * u), (cx + 3.8 * u, by - 15.0 * u), (cx + 8.6 * u, by - 11.0 * u),
                (cx + 12.6 * u, by + 0.8 * u)]
        pygame.draw.polygon(s, (148, 128, 122), body)
        # Schattierte Ostflanke mit kühlem Rothorn-Eiston
        r_flank = [(cx - 0.6 * u, by - 24.5 * u), (cx + 3.8 * u, by - 15.0 * u), (cx + 8.6 * u, by - 11.0 * u),
                   (cx + 12.6 * u, by + 0.8 * u), (cx + 0.4 * u, by + 0.8 * u)]
        pygame.draw.polygon(s, (108, 96, 102), r_flank)
        # Mächtiger Schneemantel über alle drei Zacken
        snow = [(cx - 8.4 * u, by - 9.0 * u), (cx - 8.2 * u, by - 11.5 * u), (cx - 4.0 * u, by - 16.0 * u),
                (cx - 0.6 * u, by - 24.5 * u), (cx + 3.8 * u, by - 15.0 * u), (cx + 8.6 * u, by - 11.0 * u),
                (cx + 9.4 * u, by - 7.8 * u), (cx + 5.2 * u, by - 10.2 * u), (cx + 1.8 * u, by - 8.0 * u),
                (cx - 1.2 * u, by - 11.4 * u), (cx - 4.8 * u, by - 8.2 * u)]
        pygame.draw.polygon(s, SNOW_HI, snow)
        # Eisige Ostschatten im Schnee
        pygame.draw.polygon(s, SNOW_SH, [
            (cx - 0.6 * u, by - 24.5 * u), (cx + 3.8 * u, by - 15.0 * u),
            (cx + 1.8 * u, by - 8.0 * u), (cx - 0.4 * u, by - 12.5 * u),
        ])
        pygame.draw.polygon(s, INK, body, lw)
        # Schneefahne am Gipfelhorn
        pygame.draw.lines(s, SNOW_HI, False, [
            (cx - 0.6 * u, by - 24.0 * u), (cx + 3.2 * u, by - 24.6 * u), (cx + 6.8 * u, by - 23.2 * u)
        ], max(2, int(1.4 * u)))

    elif kind in ("mount_doom_active", "mount_doom_dormant"):
        active = (kind == "mount_doom_active")
        # Schicksalsberg (Orodruin): steiler Vulkankegel (vor Tag 185 glühend/rauchend, danach stiller grauer Berg)
        if active:
            # Zarte Rauchfahne über dem Krater
            for dx, dy, rad, al in ((-1.0, -21.5, 4.2, 85), (2.4, -24.0, 5.2, 70), (6.0, -25.2, 4.5, 50)):
                pygame.draw.circle(s, (66, 54, 52, al), (int(cx + dx * u), int(by + dy * u)), max(2, int(rad * u)))
        cone = [(cx - 12.5 * u, by + 0.6 * u), (cx - 3.6 * u, by - 18.8 * u),
                (cx + 3.6 * u, by - 18.8 * u), (cx + 12.5 * u, by + 0.6 * u)]
        c_left = (78, 66, 64) if active else (154, 146, 134)
        c_right = (50, 42, 42) if active else (112, 104, 94)
        pygame.draw.polygon(s, c_left, cone)
        pygame.draw.polygon(s, c_right, [(cx + 0.4 * u, by - 18.8 * u), (cx + 3.6 * u, by - 18.8 * u),
                                         (cx + 12.5 * u, by + 0.6 * u), (cx + 1.0 * u, by + 0.6 * u)])
        if active:
            # Glühender Kraterrand & Magmarinne
            pygame.draw.ellipse(s, EMBER, pygame.Rect(cx - 3.8 * u, by - 20.0 * u, 7.6 * u, 2.8 * u))
            pygame.draw.ellipse(s, LAVA_HI, pygame.Rect(cx - 2.3 * u, by - 19.6 * u, 4.6 * u, 1.7 * u))
            pygame.draw.lines(s, EMBER, False, [
                (cx - 1.0 * u, by - 18.2 * u), (cx - 2.4 * u, by - 12.0 * u), (cx - 1.2 * u, by - 6.5 * u)
            ], max(2, int(1.3 * u)))
            pygame.draw.lines(s, LAVA_HI, False, [
                (cx + 0.8 * u, by - 18.2 * u), (cx + 2.0 * u, by - 13.5 * u)
            ], max(1, int(1.0 * u)))
        else:
            # Erloschener, ruhiger Berggipfel (geschlossene Kappe ohne Glut)
            cap = [(cx - 3.6 * u, by - 18.8 * u), (cx, by - 21.4 * u), (cx + 3.6 * u, by - 18.8 * u)]
            pygame.draw.polygon(s, (134, 126, 116), cap)
            pygame.draw.polygon(s, INK, cap, lw)
        pygame.draw.polygon(s, INK_DARK if active else INK, cone, lw)

    elif kind == "ghost_pass":
        # Pfade der Toten (Dwimorberg-Geisterpass): dunkler Felsschlund + geisterhaft grünlicher Nebelschimmer
        pygame.draw.circle(s, (124, 188, 166, 78), (int(cx), int(by - 9.0 * u)), max(4, int(11.5 * u)))
        rock = [(cx - 10.5 * u, by + 0.5 * u), (cx - 8.5 * u, by - 12.5 * u), (cx - 3.0 * u, by - 18.5 * u),
                (cx + 3.2 * u, by - 19.5 * u), (cx + 8.8 * u, by - 11.5 * u), (cx + 10.5 * u, by + 0.5 * u)]
        pygame.draw.polygon(s, (86, 84, 82), rock)
        pygame.draw.polygon(s, INK_DARK, rock, lw)
        # Tiefes dunkles Felsportal
        portal = pygame.Rect(cx - 3.6 * u, by - 11.2 * u, 7.2 * u, 11.6 * u)
        pygame.draw.rect(s, (18, 22, 22), portal, border_top_left_radius=int(3.6 * u), border_top_right_radius=int(3.6 * u))
        pygame.draw.rect(s, GHOST_MIST, portal, lw, border_top_left_radius=int(3.6 * u), border_top_right_radius=int(3.6 * u))
        # Zwei feine Geisternebelschwaden aus dem Tor heraus
        pygame.draw.lines(s, GHOST_MIST, False, [
            (cx - 1.2 * u, by - 2.0 * u), (cx - 4.0 * u, by - 5.2 * u), (cx - 1.5 * u, by - 8.2 * u)
        ], max(1, int(1.2 * u)))
        pygame.draw.lines(s, (192, 236, 218), False, [
            (cx + 1.2 * u, by - 1.5 * u), (cx + 3.8 * u, by - 4.4 * u), (cx + 1.0 * u, by - 7.4 * u)
        ], max(1, int(1.2 * u)))

    elif kind == "white_city":
        # Minas Tirith: 7-stufige Weiße Stadt mit Felsbug (Prow), Turm Ecthelions & Gondor-Banner
        # Mindolluin-Schulter dahinter
        bg_rock = [(cx - 11 * u, by), (cx - 9.5 * u, by - 14.5 * u), (cx - 4.0 * u, by - 18.5 * u), (cx + 1.0 * u, by)]
        pygame.draw.polygon(s, STONE_SH, bg_rock)
        pygame.draw.polygon(s, INK, bg_rock, max(1, lw - 1))
        # Gestufte weiße Mauerringe
        tiers = [
            (cx - 9.5 * u, by - 4.2 * u, 19.0 * u, 4.2 * u),
            (cx - 7.4 * u, by - 8.0 * u, 14.8 * u, 4.0 * u),
            (cx - 5.4 * u, by - 11.6 * u, 10.8 * u, 3.8 * u),
            (cx - 3.6 * u, by - 14.8 * u, 7.2 * u, 3.4 * u),
        ]
        for rx, ry, rw, rh in tiers:
            rect = pygame.Rect(rx, ry, rw, rh)
            pygame.draw.rect(s, PARCH_HI, rect, border_radius=max(1, int(0.8 * u)))
            pygame.draw.rect(s, INK, rect, lw, border_radius=max(1, int(0.8 * u)))
        # Charakteristischer vorspringender Felsbug der Zitadelle
        prow = [(cx + 0.2 * u, by - 14.5 * u), (cx + 7.2 * u, by - 10.5 * u), (cx + 0.6 * u, by - 4.2 * u)]
        pygame.draw.polygon(s, STONE, prow)
        pygame.draw.polygon(s, INK, prow, lw)
        # Weißer Turm Ecthelions + königsblaues Banner
        tw = pygame.Rect(cx - 1.5 * u, by - 22.0 * u, 3.0 * u, 7.5 * u)
        pygame.draw.rect(s, PARCH_HI, tw)
        pygame.draw.rect(s, INK, tw, lw)
        spire = [(cx - 2.1 * u, by - 22.0 * u), (cx, by - 26.2 * u), (cx + 2.1 * u, by - 22.0 * u)]
        pygame.draw.polygon(s, GOLD_ACC, spire)
        pygame.draw.polygon(s, INK, spire, lw)
        pygame.draw.polygon(s, GONDOR_BLU, [(cx + 0.2 * u, by - 25.5 * u), (cx + 4.4 * u, by - 24.4 * u), (cx + 0.2 * u, by - 23.2 * u)])
        # Großes Stadttor
        pygame.draw.rect(s, INK, pygame.Rect(cx - 1.3 * u, by - 3.2 * u, 2.6 * u, 3.2 * u))

    elif kind == "dark_tower":
        # Barad-dûr: schlanke, filigrane schwarze Eisenfestung mit feinen Strebepfeilern & Zacken-Hörnern
        base = [(cx - 7.8 * u, by), (cx - 4.8 * u, by - 11.2 * u), (cx + 4.8 * u, by - 11.2 * u), (cx + 7.8 * u, by)]
        pygame.draw.polygon(s, DARK_IRON, base)
        pygame.draw.polygon(s, (38, 32, 36), [(cx, by - 11.2 * u), (cx + 4.8 * u, by - 11.2 * u), (cx + 7.8 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK_DARK, base, lw)
        # Feine gotische Strebepfeiler & Turm-Nadeln
        for sx in (-5.8, 5.8):
            pygame.draw.polygon(s, INK_DARK, [
                (cx + sx * u, by), (cx + sx * 0.84 * u, by - 14.5 * u), (cx + sx * 0.44 * u, by - 9.2 * u),
            ])
        shaft = [(cx - 3.0 * u, by - 10.5 * u), (cx - 1.9 * u, by - 20.8 * u),
                 (cx + 1.9 * u, by - 20.8 * u), (cx + 3.0 * u, by - 10.5 * u)]
        pygame.draw.polygon(s, DARK_IRON, shaft)
        pygame.draw.polygon(s, (38, 32, 36), [(cx, by - 20.8 * u), (cx + 1.9 * u, by - 20.8 * u), (cx + 3.0 * u, by - 10.5 * u), (cx, by - 10.5 * u)])
        pygame.draw.polygon(s, INK_DARK, shaft, lw)
        # Schlanke, spitz zulaufende Doppelhörner oben
        lh = [(cx - 2.1 * u, by - 20.0 * u), (cx - 3.8 * u, by - 26.8 * u), (cx - 0.9 * u, by - 21.2 * u)]
        rh = [(cx + 2.1 * u, by - 20.0 * u), (cx + 3.8 * u, by - 26.8 * u), (cx + 0.9 * u, by - 21.2 * u)]
        for horn in (lh, rh):
            pygame.draw.polygon(s, INK_DARK, horn)
        # Nur ein winziger subtiler Glutpunkt im Ruhezustand (beim Ring-Moment leuchtet das filigrane Auge darüber)
        pygame.draw.circle(s, (186, 56, 22, 165), (int(cx), int(by - 23.2 * u)), max(1, int(0.9 * u)))

    elif kind == "orthanc":
        # Isengart: weiter schwarzer Ringwall + vierzackiger Obsidian-Turm Orthanc
        pygame.draw.ellipse(s, STONE_DARK, pygame.Rect(cx - 10.8 * u, by - 7.0 * u, 21.6 * u, 7.6 * u), max(2, lw + 1))
        pygame.draw.ellipse(s, INK_DARK, pygame.Rect(cx - 10.8 * u, by - 7.0 * u, 21.6 * u, 7.6 * u), lw)
        # Torbogen vorn im Ringwall
        pygame.draw.rect(s, INK_DARK, pygame.Rect(cx - 1.5 * u, by - 2.0 * u, 3.0 * u, 2.5 * u))
        tower = [(cx - 3.2 * u, by - 2.2 * u), (cx - 2.0 * u, by - 20.5 * u),
                 (cx + 2.0 * u, by - 20.5 * u), (cx + 3.2 * u, by - 2.2 * u)]
        pygame.draw.polygon(s, (38, 34, 38), tower)
        pygame.draw.polygon(s, INK_DARK, tower, lw)
        # Vier spitze Zacken der Krone von Orthanc
        for dx, tip_h in ((-1.8, 25.4), (-0.6, 24.4), (0.6, 24.4), (1.8, 25.4)):
            p0 = (cx + dx * u, by - 20.2 * u)
            p1 = (cx + dx * 1.3 * u, by - tip_h * u)
            pygame.draw.line(s, INK_DARK, p0, p1, max(2, int(1.5 * u)))

    elif kind == "morgul":
        # Minas Morgul: bleiche geistergrüne Stufenfestung mit spitzen Zacken & Brücke über den Morgulbach
        pygame.draw.circle(s, (148, 206, 138, 64), (int(cx), int(by - 12.0 * u)), max(4, int(11.0 * u)))
        wall = pygame.Rect(cx - 8.2 * u, by - 6.8 * u, 16.4 * u, 6.8 * u)
        pygame.draw.rect(s, MORGUL_GLOW, wall)
        pygame.draw.rect(s, INK, wall, lw)
        # Seitliche Zacken-Türmchen
        for sx in (-6.5, 6.5):
            st = [(cx + (sx - 1.6) * u, by - 6.8 * u), (cx + sx * u, by - 15.0 * u), (cx + (sx + 1.6) * u, by - 6.8 * u)]
            pygame.draw.polygon(s, (172, 212, 160), st)
            pygame.draw.polygon(s, INK, st, lw)
        # Hoher Hauptturm mit gezackter Krone
        tw = pygame.Rect(cx - 2.6 * u, by - 20.0 * u, 5.2 * u, 13.5 * u)
        pygame.draw.rect(s, MORGUL_GLOW, tw)
        pygame.draw.rect(s, INK, tw, lw)
        crown = [(cx - 3.2 * u, by - 20.0 * u), (cx, by - 25.4 * u), (cx + 3.2 * u, by - 20.0 * u)]
        pygame.draw.polygon(s, (206, 236, 194), crown)
        pygame.draw.polygon(s, INK, crown, lw)
        pygame.draw.rect(s, INK_DARK, pygame.Rect(cx - 1.5 * u, by - 4.4 * u, 3.0 * u, 4.4 * u))

    elif kind == "golden_hall":
        # Edoras / Meduseld: steiler grüner Hügel + goldgedeckte Holzhalle mit Pferdekopf-Giebeln & Banner
        hill = [(cx - 11.5 * u, by), (cx - 6.0 * u, by - 7.0 * u), (cx + 6.0 * u, by - 7.0 * u), (cx + 11.5 * u, by)]
        pygame.draw.polygon(s, (148, 166, 108), hill)
        pygame.draw.polygon(s, INK, hill, lw)
        # Palisadenmauer am Hügelhang
        pygame.draw.line(s, INK, (cx - 8.2 * u, by - 3.6 * u), (cx + 8.2 * u, by - 3.6 * u), lw)
        body = pygame.Rect(cx - 6.2 * u, by - 12.6 * u, 12.4 * u, 5.8 * u)
        pygame.draw.rect(s, STONE, body)
        pygame.draw.rect(s, INK, body, lw)
        roof = [(cx - 8.0 * u, by - 12.2 * u), (cx, by - 20.2 * u), (cx + 8.0 * u, by - 12.2 * u)]
        pygame.draw.polygon(s, GOLD_HI, roof)
        pygame.draw.polygon(s, INK, roof, lw)
        # Gekreuzte Firsthörner + grünes Banner Rohans
        pygame.draw.line(s, GOLD_ACC, (cx - 1.8 * u, by - 22.0 * u), (cx + 1.8 * u, by - 19.0 * u), max(2, lw))
        pygame.draw.line(s, GOLD_ACC, (cx + 1.8 * u, by - 22.0 * u), (cx - 1.8 * u, by - 19.0 * u), max(2, lw))
        pygame.draw.line(s, INK, (cx, by - 20.2 * u), (cx, by - 25.0 * u), lw)
        pygame.draw.polygon(s, ROHAN_GRN, [(cx, by - 25.0 * u), (cx + 4.8 * u, by - 23.4 * u), (cx, by - 21.8 * u)])

    elif kind == "helms_deep":
        # Helms Klamm: gebogene Klamm-Mauer zwischen dunklen Felswänden + hoher Turm der Hornburg
        cliff_l = [(cx - 12.0 * u, by), (cx - 10.2 * u, by - 16.5 * u), (cx - 5.2 * u, by - 12.0 * u), (cx - 4.2 * u, by)]
        cliff_r = [(cx + 4.5 * u, by), (cx + 6.5 * u, by - 11.5 * u), (cx + 10.6 * u, by - 15.8 * u), (cx + 12.0 * u, by)]
        pygame.draw.polygon(s, STONE_DARK, cliff_l)
        pygame.draw.polygon(s, STONE_DARK, cliff_r)
        pygame.draw.polygon(s, INK, cliff_l, lw)
        pygame.draw.polygon(s, INK, cliff_r, lw)
        # Klamm-Mauer dazwischen
        wall = pygame.Rect(cx - 7.6 * u, by - 8.2 * u, 15.2 * u, 8.2 * u)
        pygame.draw.rect(s, STONE, wall)
        pygame.draw.rect(s, INK, wall, lw)
        # Hoher Turm der Hornburg links an der Klippe
        horn_keep = pygame.Rect(cx - 5.6 * u, by - 20.5 * u, 5.4 * u, 20.5 * u)
        pygame.draw.rect(s, STONE_SH, horn_keep)
        pygame.draw.rect(s, INK, horn_keep, lw)
        # Zinnen + goldenes Horn-Banner
        for zx in (-5.6, -3.4, -1.4):
            pygame.draw.rect(s, STONE_SH, pygame.Rect(cx + zx * u, by - 22.8 * u, 1.8 * u, 2.5 * u))
            pygame.draw.rect(s, INK, pygame.Rect(cx + zx * u, by - 22.8 * u, 1.8 * u, 2.5 * u), max(1, lw - 1))
        pygame.draw.polygon(s, ROHAN_GRN, [(cx - 2.8 * u, by - 25.0 * u), (cx + 1.6 * u, by - 23.8 * u), (cx - 2.8 * u, by - 22.6 * u)])
        pygame.draw.rect(s, INK, pygame.Rect(cx + 0.8 * u, by - 4.8 * u, 3.0 * u, 4.8 * u))

    elif kind == "rivendell":
        # Bruchtal: zarte weiße Elbenbögen, goldgedeckte Türmchen, Wasserfall & herbstgrüne Bäume
        # Wasserfallband im Hintergrund
        pygame.draw.rect(s, (166, 204, 218), pygame.Rect(cx + 4.8 * u, by - 16.5 * u, 3.2 * u, 16.5 * u))
        pygame.draw.line(s, SNOW_HI, (cx + 6.4 * u, by - 16.0 * u), (cx + 6.4 * u, by - 1.0 * u), max(1, int(1.0 * u)))
        # Drei anmutige Elbentürmchen
        for dx, ht, rcol in ((-5.4, 13.0, GOLD_ACC), (-0.8, 19.5, GOLD_HI), (3.4, 13.5, (124, 158, 136))):
            x0 = cx + dx * u
            tw = pygame.Rect(x0 - 1.6 * u, by - ht * u, 3.2 * u, ht * u)
            pygame.draw.rect(s, PARCH_HI, tw)
            pygame.draw.rect(s, INK, tw, lw)
            roof = [(x0 - 2.3 * u, by - ht * u), (x0, by - (ht + 5.6) * u), (x0 + 2.3 * u, by - ht * u)]
            pygame.draw.polygon(s, rcol, roof)
            pygame.draw.polygon(s, INK, roof, lw)
        # Bogenbrücke vorn
        bridge = pygame.Rect(cx - 8.2 * u, by - 5.2 * u, 16.4 * u, 5.2 * u)
        pygame.draw.rect(s, PARCH_HI, bridge)
        pygame.draw.rect(s, INK, bridge, lw)
        for ax in (-4.4, 0.0, 4.4):
            pygame.draw.circle(s, WATER_BLU, (int(cx + ax * u), int(by)), max(2, int(2.2 * u)))
            pygame.draw.circle(s, INK, (int(cx + ax * u), int(by)), max(2, int(2.2 * u)), max(1, lw - 1))

    elif kind == "lothlorien":
        # Lothlórien (Caras Galadhon): silberweißer Großer Mallorn mit geschwungenen Ästen,
        # luftiger goldener Laubkrone und filigranem Elben-Talan (Baum-Pavillon) + Lichtbogen
        # Sanfter silbergrüner Hügel des Caras Galadhon mit kleinem Bogen-Tor
        mound = [
            (cx - 10.2 * u, by), (cx - 6.8 * u, by - 3.6 * u), (cx, by - 4.8 * u),
            (cx + 6.8 * u, by - 3.6 * u), (cx + 10.2 * u, by),
        ]
        pygame.draw.polygon(s, (158, 176, 134), mound)
        pygame.draw.polygon(s, INK, mound, lw)
        # Feines silbernes Tor im Hügel
        pygame.draw.ellipse(s, PARCH_HI, pygame.Rect(cx - 1.5 * u, by - 3.2 * u, 3.0 * u, 3.6 * u))
        pygame.draw.ellipse(s, INK, pygame.Rect(cx - 1.5 * u, by - 3.2 * u, 3.0 * u, 3.6 * u), max(1, lw - 1))

        # Organisch geschwungener, nach oben verjüngter silberweißer Mallorn-Hauptstamm + Äste
        silver_bark = (218, 214, 204)
        silver_sh = (176, 172, 162)
        trunk = [
            (cx - 2.6 * u, by - 3.4 * u), (cx - 1.6 * u, by - 10.2 * u),
            (cx - 5.4 * u, by - 15.0 * u), (cx - 4.4 * u, by - 15.8 * u),
            (cx - 0.8 * u, by - 12.2 * u), (cx - 0.7 * u, by - 16.5 * u),
            (cx + 0.7 * u, by - 16.5 * u), (cx + 0.8 * u, by - 12.2 * u),
            (cx + 4.4 * u, by - 15.8 * u), (cx + 5.4 * u, by - 15.0 * u),
            (cx + 1.6 * u, by - 10.2 * u), (cx + 2.6 * u, by - 3.4 * u),
        ]
        pygame.draw.polygon(s, silver_bark, trunk)
        # Zarte Schattenseite rechts am Stamm
        pygame.draw.polygon(s, silver_sh, [
            (cx, by - 3.6 * u), (cx + 2.5 * u, by - 3.4 * u),
            (cx + 1.5 * u, by - 10.2 * u), (cx + 0.6 * u, by - 15.0 * u), (cx, by - 15.0 * u),
        ])
        pygame.draw.polygon(s, INK, trunk, lw)

        # Zwei schlanke geschwungene Neben-Mallorns links und rechts
        for side in (-1, 1):
            st_pts = [
                (cx + side * 6.8 * u, by - 2.6 * u),
                (cx + side * 6.0 * u, by - 11.4 * u),
                (cx + side * 5.2 * u, by - 11.4 * u),
                (cx + side * 5.6 * u, by - 2.6 * u),
            ]
            pygame.draw.polygon(s, silver_bark, st_pts)
            pygame.draw.polygon(s, INK, st_pts, max(1, lw - 1))

        # Mehrstufige, organisch gelockte goldene Mallorn-Laubkrone (kein steifes Oval!)
        canopy_puffs = (
            (-6.6, 13.8, 4.0, 3.0, (192, 148, 54)),
            (6.6,  13.8, 4.0, 3.0, (186, 142, 48)),
            (-4.2, 17.6, 4.6, 3.4, GOLD_ACC),
            (4.2,  17.6, 4.6, 3.4, (196, 152, 54)),
            (-1.8, 21.0, 4.4, 3.2, GOLD_HI),
            (1.8,  20.8, 4.4, 3.2, GOLD_ACC),
            (0.0,  22.6, 4.2, 2.8, (244, 212, 114)),
        )
        for dx_p, cy_p, rx_p, ry_p, col_p in canopy_puffs:
            r_p = pygame.Rect(cx + (dx_p - rx_p) * u, by - (cy_p + ry_p) * u, rx_p * 2 * u, ry_p * 2 * u)
            pygame.draw.ellipse(s, col_p, r_p)
            pygame.draw.ellipse(s, (*INK[:3], 185), r_p, max(1, lw - 1))

        # Zarter Elben-Talan (Baum-Pavillon) gebettet in die Hauptäste + feine Lichtbrücke
        talan_base = [
            (cx - 4.0 * u, by - 12.6 * u), (cx + 4.0 * u, by - 12.6 * u),
            (cx + 2.8 * u, by - 11.2 * u), (cx - 2.8 * u, by - 11.2 * u),
        ]
        pygame.draw.polygon(s, PARCH_HI, talan_base)
        pygame.draw.polygon(s, INK, talan_base, max(1, lw - 1))
        # Schlanker geschwungener Elben-Pavillon über dem Talan
        pav = pygame.Rect(cx - 2.0 * u, by - 16.0 * u, 4.0 * u, 3.5 * u)
        pygame.draw.rect(s, (248, 244, 232), pav)
        pygame.draw.rect(s, INK, pav, max(1, lw - 1))
        pav_roof = [
            (cx - 3.2 * u, by - 15.8 * u), (cx - 1.0 * u, by - 17.8 * u),
            (cx, by - 20.0 * u), (cx + 1.0 * u, by - 17.8 * u), (cx + 3.2 * u, by - 15.8 * u),
        ]
        pygame.draw.polygon(s, (238, 234, 220), pav_roof)
        pygame.draw.polygon(s, INK, pav_roof, max(1, lw - 1))
        # Zarte geschwungene Hängebrücke / Treppe zu den Seitenzweigen
        pygame.draw.arc(s, PARCH_HI, pygame.Rect(cx + 2.6 * u, by - 14.0 * u, 4.2 * u, 3.2 * u), math.pi, 2 * math.pi, max(1, lw))
        pygame.draw.arc(s, PARCH_HI, pygame.Rect(cx - 6.8 * u, by - 14.0 * u, 4.2 * u, 3.2 * u), math.pi, 2 * math.pi, max(1, lw))
        # Drei winzige warme Elben-Laternen / Sternenlichter
        for lx, ly in ((0.0, 14.4), (-5.4, 13.6), (5.4, 13.6)):
            pygame.draw.circle(s, (255, 248, 206), (int(cx + lx * u), int(by - ly * u)), max(1, int(0.95 * u)))

    elif kind == "elvenking_halls":
        # Thranduils Hallen im nördlichen Düsterwald: steinerne Wald-Elbenhalle im Hügel unter Buchen & Kiefern + Bogenbrücke
        # Bewaldeter Hügel + dunkle Düsterwald-Bäume & goldene Herbstkronen im Hintergrund
        hill = [(cx - 11.4 * u, by), (cx - 8.2 * u, by - 9.6 * u), (cx, by - 13.8 * u),
                (cx + 8.2 * u, by - 9.6 * u), (cx + 11.4 * u, by)]
        pygame.draw.polygon(s, (86, 102, 74), hill)
        pygame.draw.polygon(s, INK, hill, lw)
        # Bäume oben auf dem Hügel (dunkles Düsterwaldgrün & herbstliches Gold)
        for tx, ty, tr, col in (
            (-6.2, 11.5, 4.0, (54, 88, 52)), (6.2, 11.5, 4.0, (54, 88, 52)),
            (-2.8, 15.2, 4.4, (176, 134, 58)), (3.0, 15.0, 4.2, (164, 118, 50)),
            (0.0, 17.5, 4.6, (66, 108, 58)),
        ):
            pygame.draw.circle(s, col, (int(cx + tx * u), int(by - ty * u)), max(2, int(tr * u)))
            pygame.draw.circle(s, INK, (int(cx + tx * u), int(by - ty * u)), max(2, int(tr * u)), max(1, lw - 1))
        # Kunstvoll gemeißeltes Elben-Höhlentor in den Fels
        gate_frame = [(cx - 4.4 * u, by - 2.6 * u), (cx - 3.8 * u, by - 9.2 * u), (cx, by - 11.6 * u),
                      (cx + 3.8 * u, by - 9.2 * u), (cx + 4.4 * u, by - 2.6 * u)]
        pygame.draw.polygon(s, PARCH_HI, gate_frame)
        pygame.draw.polygon(s, INK, gate_frame, lw)
        # Spitzbogen-Eingang mit warmem Fackelschein
        arch = [(cx - 2.4 * u, by - 2.6 * u), (cx - 2.2 * u, by - 7.4 * u), (cx, by - 9.6 * u),
                (cx + 2.2 * u, by - 7.4 * u), (cx + 2.4 * u, by - 2.6 * u)]
        pygame.draw.polygon(s, (56, 42, 32), arch)
        pygame.draw.circle(s, (248, 224, 152), (int(cx), int(by - 5.6 * u)), max(1, int(1.4 * u)))
        # Zierliche Bogenbrücke über den Waldfluss im Vordergrund
        pygame.draw.rect(s, WATER_BLU, pygame.Rect(cx - 10.6 * u, by - 2.6 * u, 21.2 * u, 2.8 * u))
        bridge = [(cx - 6.8 * u, by - 1.2 * u), (cx - 3.0 * u, by - 3.6 * u), (cx + 3.0 * u, by - 3.6 * u),
                  (cx + 6.8 * u, by - 1.2 * u), (cx + 6.8 * u, by - 0.2 * u), (cx - 6.8 * u, by - 0.2 * u)]
        pygame.draw.polygon(s, PARCH_HI, bridge)
        pygame.draw.polygon(s, INK, bridge, max(1, lw - 1))

    elif kind == "grey_havens":
        # Lindon / Graue Anfurten (Mithlond): prachtvolle weiße Elben-Hafenstadt mit schlanken Türmen,
        # Kuppeln, geschwungener Marmor-Kaimauer, Leuchtfeuer & Schwanenschiff am Golf von Lhûn
        pygame.draw.rect(s, WATER_BLU, pygame.Rect(cx - 12.2 * u, by - 3.8 * u, 24.4 * u, 4.0 * u))
        # Geschwungene weiße Hafenmolen links & rechts
        for sx0, sx1 in ((-11.8, -3.2), (3.2, 11.8)):
            quay = pygame.Rect(cx + sx0 * u, by - 6.2 * u, (sx1 - sx0) * u, 3.0 * u)
            pygame.draw.rect(s, PARCH_HI, quay)
            pygame.draw.rect(s, INK, quay, lw)
        # Gestaffelte weiße Elbentürme & Kuppeln beiderseits der Hafenbucht
        for dx, ht, bw, is_main in (
            (-9.2, 13.8, 2.8, False), (-6.2, 20.2, 3.6, True), (-3.8, 12.2, 2.4, False),
            (4.0, 12.8, 2.4, False),  (6.8, 18.0, 3.4, True),  (9.6, 13.0, 2.6, False),
        ):
            x0 = cx + dx * u
            tw = pygame.Rect(x0 - bw * 0.5 * u, by - ht * u, bw * u, (ht - 5.4) * u)
            pygame.draw.rect(s, PARCH_HI, tw)
            pygame.draw.rect(s, INK, tw, lw)
            sh = 5.4 if is_main else 3.8
            spire = [(x0 - bw * 0.68 * u, by - ht * u), (x0, by - (ht + sh) * u), (x0 + bw * 0.68 * u, by - ht * u)]
            pygame.draw.polygon(s, GONDOR_BLU, spire)
            pygame.draw.polygon(s, INK, spire, lw)
            if is_main:
                # Warmes goldenes Leuchtfeuer-Spitzlicht
                pygame.draw.circle(s, (255, 242, 184), (int(x0), int(by - (ht + sh + 0.6) * u)), max(1, int(1.1 * u)))
        # Weißes Elben-Schwanenschiff im Hafenbecken
        hull = [(cx - 3.8 * u, by - 2.4 * u), (cx + 3.8 * u, by - 2.4 * u), (cx + 2.4 * u, by - 0.7 * u), (cx - 2.4 * u, by - 0.7 * u)]
        pygame.draw.polygon(s, PARCH_HI, hull)
        pygame.draw.polygon(s, INK, hull, max(1, lw - 1))
        sail = [(cx - 0.3 * u, by - 12.8 * u), (cx + 3.2 * u, by - 6.6 * u), (cx - 0.3 * u, by - 2.8 * u)]
        pygame.draw.polygon(s, SNOW_HI, sail)
        pygame.draw.polygon(s, INK, sail, max(1, lw - 1))

    elif kind == "dol_amroth":
        # Dol Amroth: weiße Küsten-Schwanenburg mit blauen Spitzdächern & Seemauer
        pygame.draw.rect(s, WATER_BLU, pygame.Rect(cx - 10.0 * u, by - 2.6 * u, 20.0 * u, 2.8 * u))
        wall = pygame.Rect(cx - 8.2 * u, by - 8.5 * u, 16.4 * u, 6.2 * u)
        pygame.draw.rect(s, PARCH_HI, wall)
        pygame.draw.rect(s, INK, wall, lw)
        # Mittlerer Schwanenturm + zwei Seitentürmchen
        for dx, ht, bw in ((-6.0, 14.0, 3.0), (0.0, 20.0, 4.2), (6.0, 14.0, 3.0)):
            x0 = cx + dx * u
            tw = pygame.Rect(x0 - bw * 0.5 * u, by - ht * u, bw * u, (ht - 2.2) * u)
            pygame.draw.rect(s, PARCH_HI, tw)
            pygame.draw.rect(s, INK, tw, lw)
            roof = [(x0 - bw * 0.68 * u, by - ht * u), (x0, by - (ht + 4.6) * u), (x0 + bw * 0.68 * u, by - ht * u)]
            pygame.draw.polygon(s, GONDOR_BLU, roof)
            pygame.draw.polygon(s, INK, roof, lw)
        # Blau-silbernes Schwanenbanner
        pygame.draw.polygon(s, GONDOR_BLU, [(cx, by - 24.5 * u), (cx + 4.5 * u, by - 23.2 * u), (cx, by - 21.8 * u)])

    elif kind == "dol_guldur":
        # Dol Guldur: dunkler Felsberg im Düsterwald mit gezackter schwarzer Ruinenfestung & Schattenkranz
        pygame.draw.circle(s, (46, 36, 44, 72), (int(cx), int(by - 11.0 * u)), max(4, int(11.5 * u)))
        hill = [(cx - 11.2 * u, by), (cx - 6.8 * u, by - 8.2 * u), (cx + 6.8 * u, by - 8.2 * u), (cx + 11.2 * u, by)]
        pygame.draw.polygon(s, (78, 70, 68), hill)
        pygame.draw.polygon(s, INK_DARK, hill, lw)
        # Gezackte dunkle Festungsruine
        ruin = [
            (cx - 6.8 * u, by - 7.8 * u), (cx - 6.2 * u, by - 17.5 * u), (cx - 3.6 * u, by - 14.0 * u),
            (cx - 1.8 * u, by - 22.8 * u), (cx + 1.4 * u, by - 21.2 * u), (cx + 2.6 * u, by - 15.2 * u),
            (cx + 5.8 * u, by - 18.4 * u), (cx + 6.8 * u, by - 7.8 * u),
        ]
        pygame.draw.polygon(s, DARK_IRON, ruin)
        pygame.draw.polygon(s, INK_DARK, ruin, lw)
        pygame.draw.rect(s, INK_DARK, pygame.Rect(cx - 1.5 * u, by - 12.2 * u, 3.0 * u, 4.4 * u))

    elif kind == "osgiliath":
        # Osgiliath: zerbrochene große Flussbrücke & geborstene Kuppel über dem Anduin
        pygame.draw.rect(s, WATER_BLU, pygame.Rect(cx - 10.6 * u, by - 3.2 * u, 21.2 * u, 3.4 * u))
        # Geborstene Kuppel-Ruine auf dem Ufer
        dome = pygame.Rect(cx - 4.8 * u, by - 17.2 * u, 9.6 * u, 9.6 * u)
        pygame.draw.arc(s, STONE, dome, 0.25, math.pi - 0.15, max(3, int(3.0 * u)))
        pygame.draw.arc(s, INK, dome, 0.25, math.pi - 0.15, lw)
        # Zwei Ruinentürme & gebrochene Brückenbögen
        for sx, ht in ((-7.2, 13.5), (7.2, 12.5)):
            t = [(cx + (sx - 2.2) * u, by - 2.8 * u), (cx + (sx - 1.8) * u, by - ht * u),
                 (cx + (sx + 1.4) * u, by - (ht - 2.0) * u), (cx + (sx + 2.2) * u, by - 2.8 * u)]
            pygame.draw.polygon(s, STONE, t)
            pygame.draw.polygon(s, INK, t, lw)
        # Brückenbögen über dem Wasser (in der Mitte eingestürzt)
        pygame.draw.rect(s, STONE_SH, pygame.Rect(cx - 9.2 * u, by - 6.8 * u, 7.6 * u, 4.0 * u))
        pygame.draw.rect(s, INK, pygame.Rect(cx - 9.2 * u, by - 6.8 * u, 7.6 * u, 4.0 * u), lw)
        pygame.draw.rect(s, STONE_SH, pygame.Rect(cx + 1.8 * u, by - 6.8 * u, 7.4 * u, 4.0 * u))
        pygame.draw.rect(s, INK, pygame.Rect(cx + 1.8 * u, by - 6.8 * u, 7.4 * u, 4.0 * u), lw)

    elif kind == "umbar":
        # Umbar: südliche Korsaren-Festung mit Ocker-Mauern, Kuppel & schwarzem Korsarensegel
        pygame.draw.rect(s, WATER_BLU, pygame.Rect(cx - 10.2 * u, by - 2.8 * u, 20.4 * u, 3.0 * u))
        wall = pygame.Rect(cx - 8.6 * u, by - 9.2 * u, 13.6 * u, 6.8 * u)
        pygame.draw.rect(s, CORSAIR_OCHRE, wall)
        pygame.draw.rect(s, INK, wall, lw)
        # Zitadelle + südliche Kuppel
        cit = pygame.Rect(cx - 6.2 * u, by - 16.0 * u, 7.6 * u, 7.0 * u)
        pygame.draw.rect(s, CORSAIR_OCHRE, cit)
        pygame.draw.rect(s, INK, cit, lw)
        dome = pygame.Rect(cx - 5.4 * u, by - 21.4 * u, 6.0 * u, 6.6 * u)
        pygame.draw.ellipse(s, (164, 72, 54), dome)
        pygame.draw.ellipse(s, INK, dome, lw)
        # Schwarzes Korsaren-Segel rechts im Hafen
        sail = [(cx + 5.8 * u, by - 13.0 * u), (cx + 9.8 * u, by - 4.2 * u), (cx + 4.4 * u, by - 4.2 * u)]
        pygame.draw.polygon(s, CORSAIR_SAIL, sail)
        pygame.draw.polygon(s, INK_DARK, sail, max(1, lw - 1))

    elif kind == "black_gate":
        # Morannon: Zwei schwarze Wachtürme + Eisentor dazwischen
        wall = pygame.Rect(cx - 6.5 * u, by - 8.5 * u, 13 * u, 8.5 * u)
        pygame.draw.rect(s, DARK_IRON, wall)
        pygame.draw.rect(s, INK_DARK, wall, lw)
        for sx in (-6.8, 6.8):
            tw = pygame.Rect(cx + (sx - 2.3) * u, by - 17.5 * u, 4.6 * u, 17.5 * u)
            pygame.draw.rect(s, DARK_IRON, tw)
            pygame.draw.rect(s, INK_DARK, tw, lw)
            pygame.draw.polygon(s, INK_DARK, [
                (cx + (sx - 2.6) * u, by - 17.5 * u),
                (cx + sx * u, by - 22.0 * u),
                (cx + (sx + 2.6) * u, by - 17.5 * u),
            ])
        pygame.draw.rect(s, INK_DARK, pygame.Rect(cx - 2.6 * u, by - 6.6 * u, 5.2 * u, 6.6 * u))

    elif kind == "hobbit_hole":
        # Hobbingen: Sanfter grüner Hügel mit runder Hobbittür und Schornstein
        mound = pygame.Rect(cx - 9.8 * u, by - 12.0 * u, 19.6 * u, 16.4 * u)
        pygame.draw.ellipse(s, LEAF_GRN, mound)
        pygame.draw.rect(s, (0, 0, 0, 0), pygame.Rect(0, by, w, h - by))
        pygame.draw.arc(s, INK, mound, 0.0, math.pi, lw)
        pygame.draw.line(s, INK, (cx - 9.8 * u, by - 0.5 * u), (cx + 9.8 * u, by - 0.5 * u), lw)
        ch = pygame.Rect(cx + 2.6 * u, by - 16.0 * u, 2.6 * u, 5.2 * u)
        pygame.draw.rect(s, STONE_SH, ch)
        pygame.draw.rect(s, INK, ch, lw)
        pygame.draw.circle(s, GOLD_ACC, (int(cx), int(by - 4.4 * u)), max(2, int(3.5 * u)))
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.4 * u)), max(2, int(3.5 * u)), lw)
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.4 * u)), max(1, int(0.9 * u)))

    elif kind == "dwarven_gate":
        # Moria-Tore: Gehauenes Steintor im Felsbogen mit Runensturz
        arch = [(cx - 8.8 * u, by), (cx - 6.8 * u, by - 12.5 * u), (cx, by - 17.5 * u),
                (cx + 6.8 * u, by - 12.5 * u), (cx + 8.8 * u, by)]
        pygame.draw.polygon(s, STONE_SH, arch)
        pygame.draw.polygon(s, INK, arch, lw)
        door = pygame.Rect(cx - 3.6 * u, by - 9.5 * u, 7.2 * u, 9.5 * u)
        pygame.draw.rect(s, DARK_IRON, door, border_top_left_radius=int(3.2 * u), border_top_right_radius=int(3.2 * u))
        pygame.draw.rect(s, GOLD_ACC, door, lw, border_top_left_radius=int(3.2 * u), border_top_right_radius=int(3.2 * u))

    elif kind == "fortress":
        # Kleinere Festungen (Cirith Ungol, Cair Andros): Steinburg mit Zinnen & Bergfried
        wall = pygame.Rect(cx - 7.5 * u, by - 8.0 * u, 15.0 * u, 8.0 * u)
        pygame.draw.rect(s, STONE, wall)
        pygame.draw.rect(s, INK, wall, lw)
        keep = pygame.Rect(cx - 3.6 * u, by - 16.8 * u, 7.2 * u, 16.8 * u)
        pygame.draw.rect(s, STONE_SH, keep)
        pygame.draw.rect(s, INK, keep, lw)
        for zx in (-3.6, -1.0, 1.6):
            pygame.draw.rect(s, STONE_SH, pygame.Rect(cx + zx * u, by - 19.2 * u, 2.0 * u, 2.8 * u))
            pygame.draw.rect(s, INK, pygame.Rect(cx + zx * u, by - 19.2 * u, 2.0 * u, 2.8 * u), max(1, lw - 1))
        pygame.draw.rect(s, INK, pygame.Rect(cx - 1.4 * u, by - 4.4 * u, 2.8 * u, 4.4 * u))

    elif kind == "pillars":
        # Argonath: Zwei hohe Königsstatuen/Säulen beiderseits des Anduin
        for sx in (-4.6, 4.6):
            p = pygame.Rect(cx + (sx - 1.9) * u, by - 17.5 * u, 3.8 * u, 17.5 * u)
            pygame.draw.rect(s, STONE, p)
            pygame.draw.rect(s, INK, p, lw)
            pygame.draw.circle(s, STONE, (int(cx + sx * u), int(by - 19.4 * u)), max(2, int(2.1 * u)))
            pygame.draw.circle(s, INK, (int(cx + sx * u), int(by - 19.4 * u)), max(2, int(2.1 * u)), lw)

    elif kind == "ruin":
        # Wetterspitze / Amon Hen / Dunharg / Erech / Tharbad: Zerfallener Wachturm / Steinsäule
        body = [(cx - 4.8 * u, by), (cx - 3.8 * u, by - 13.2 * u), (cx - 1.0 * u, by - 11.0 * u),
                (cx + 1.2 * u, by - 15.2 * u), (cx + 4.2 * u, by - 12.0 * u), (cx + 4.8 * u, by)]
        pygame.draw.polygon(s, STONE_SH, body)
        pygame.draw.polygon(s, INK, body, lw)
        pygame.draw.rect(s, INK, pygame.Rect(cx - 1.2 * u, by - 4.5 * u, 2.4 * u, 4.5 * u))

    else:
        # "town": Bree / Pelargir / Thal / Seestadt – gemütliche Giebelhäuser
        for dx, hw, hh, rcol in ((-4.2, 5.8, 7.0, (162, 110, 74)), (2.6, 6.4, 8.5, (148, 92, 66))):
            x0 = cx + dx * u
            b = pygame.Rect(x0 - hw * 0.5 * u, by - hh * u, hw * u, hh * u)
            pygame.draw.rect(s, STONE, b)
            pygame.draw.rect(s, INK, b, lw)
            roof = [(x0 - (hw * 0.62) * u, by - hh * u),
                    (x0, by - (hh + 4.8) * u),
                    (x0 + (hw * 0.62) * u, by - hh * u)]
            pygame.draw.polygon(s, rcol, roof)
            pygame.draw.polygon(s, INK, roof, lw)

    return pygame.transform.smoothscale(s, (target_px, target_px))


def _norm_label_key(s):
    return (s or "").strip().lower().replace("ó", "o").replace("û", "u").replace("ú", "u").replace("á", "a").replace("é", "e").replace("í", "i")


class CityIcons:
    """Zeichnet handgezeichnete Städte-, Festungs- & Berg-Wahrzeichen-Icons je nach Zoomstufe & Tag."""

    TIER0_ZOOM = 0.85
    TIER1_ZOOM = 1.45
    TIER2_ZOOM = 2.05

    def __init__(self):
        self._sprites = {}
        self._font = None
        self._caption_cache = {}
        # Alle Stadt-/Festungs-Sprites einmalig vorwärmen -> kein Einzelbild-Spike beim Überqueren von Zoom 1,45x/2,5x
        seen = set()
        for city in CITIES:
            kind = city["kind"]
            if kind == "label_only":
                continue
            for base_px in (24, 30):
                px = max(18, min(42, int(round(base_px * city["size"] / 2.0) * 2)))
                if (kind, px) not in seen:
                    seen.add((kind, px))
                    self._sprites[(kind, px)] = _render_icon_sprite(kind, px)

    @classmethod
    def load(cls):
        return cls()

    def _get_sprite(self, kind, px):
        key = (kind, px)
        sp = self._sprites.get(key)
        if sp is None:
            sp = _render_icon_sprite(kind, px)
            self._sprites[key] = sp
        return sp

    def _get_caption(self, text):
        sp = self._caption_cache.get(text)
        if sp is not None:
            return sp
        if self._font is None:
            self._font = pygame.font.SysFont("Palatino,Georgia,serif", 12, bold=True)
        fg = self._font.render(text, True, (42, 28, 18))
        hl = self._font.render(text, True, (244, 235, 212))
        w, h = fg.get_width() + 6, fg.get_height() + 4
        surf = pygame.Surface((w, h), pygame.SRCALPHA)
        for ox, oy in ((-1, -1), (0, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (0, 1), (1, 1)):
            surf.blit(hl, (3 + ox, 2 + oy))
        surf.blit(fg, (3, 2))
        self._caption_cache[text] = surf
        return surf

    def draw(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", skip_names=None, day=0.0):
        """Zeichnet alle sichtbaren Stadt-, Festungs- & Wahrzeichen-Icons inkl. sauberer DE/EN-Beschriftung.
        Nach der Ringvernichtung (`day > RING_FALL_DAY`):
          - Barad-dûr verschwindet vollständig.
          - Der Schicksalsberg wird als stiller, erloschener normaler Berg gezeichnet.
        """
        if zoom < self.TIER0_ZOOM:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        skip_norm = {_norm_label_key(n) for n in skip_names} if skip_names else None
        post_fall = float(day) > RING_FALL_DAY

        placed_caps = []
        for city in CITIES:
            if post_fall and city.get("vanish_after_fall"):
                continue
            tier = city["tier"]
            t_min = self.TIER0_ZOOM if tier == 0 else (self.TIER1_ZOOM if tier == 1 else self.TIER2_ZOOM)
            if zoom < t_min:
                continue
            bx = city["x"] / DATA_W * base_w
            by = city["y"] / DATA_H * base_h
            sx = int(round((bx - vx) / vw * map_w))
            sy = int(round((by - vy) / vh * map_h))
            if sx < -56 or sx > map_w + 56 or sy < -56 or sy > map_h + 56:
                continue

            fade = min(1.0, (zoom - t_min) / 0.30)
            kind = city["kind"]
            if kind != "label_only":
                base_px = 24 if zoom < 2.5 else 30
                px = max(18, min(42, int(round(base_px * city["size"] / 2.0) * 2)))
                sp = self._get_sprite(kind, px)
                ix = sx - px // 2
                iy = sy - int(px * 0.80)
                if fade < 0.99:
                    sp2 = sp.copy()
                    sp2.set_alpha(int(242 * fade))
                    surf.blit(sp2, (ix, iy))
                else:
                    surf.blit(sp, (ix, iy))

            name = city["en"] if lang == "en" else city["de"]
            if skip_norm and _norm_label_key(name) in skip_norm:
                continue
            cap = self._get_caption(name)
            crect = cap.get_rect(midtop=(sx, sy + (2 if kind == "label_only" else 5)))
            if crect.collidelist(placed_caps) < 0 and not (crect.left < 275 and crect.top < 72):
                placed_caps.append(crect)
                if fade < 0.99:
                    cap2 = cap.copy()
                    cap2.set_alpha(int(235 * fade))
                    surf.blit(cap2, crect.topleft)
                else:
                    surf.blit(cap, crect.topleft)
