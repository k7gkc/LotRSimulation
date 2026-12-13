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

Alle Icons werden einmalig bei 4x-Übersampling weich anti-aliased in feiner Sepia-Tinte
und gedämpften heraldischen Atlas-Farben gerendert (rein pygame, kein Pillow/numpy nötig).
"""

import math
import os
import pygame
from label_render import render_label

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BARAD_DUR_POS_1X = (4342.2, 1801.4)
BARAD_DUR_SIZE_1X = (36.0, 44.0)
BARAD_DUR_ANCHOR_Y = 0.84
BARAD_DUR_CROWN_Y_FRAC = 0.14

DATA_W = 8192.0
DATA_H = 5632.0

INK = (42, 28, 18)
INK_DARK = (24, 18, 16)
PARCH_HI = (248, 241, 222)
STONE_LT = (236, 227, 206)
STONE = (220, 210, 188)
STONE_SH = (168, 154, 132)
STONE_DARK = (106, 96, 88)
SNOW_HI = (245, 248, 253)
SNOW_SH = (194, 206, 220)
GOLD_ACC = (214, 178, 92)
GOLD_SH = (172, 138, 66)
GOLD_HI = (228, 194, 108)
DARK_IRON_LT = (74, 64, 68)
DARK_IRON = (54, 46, 50)
DARK_IRON_SH = (34, 28, 32)
EMBER = (214, 82, 36)
LAVA_HI = (244, 188, 76)
LEAF_GRN = (128, 150, 102)
LEAF_GRN_SH = (96, 116, 74)
ROHAN_GRN = (78, 114, 68)
GONDOR_BLU = (62, 96, 134)
GONDOR_BLU_SH = (46, 72, 104)
WATER_BLU = (94, 134, 158)
MORGUL_GLOW = (172, 198, 162)
MORGUL_SH = (130, 158, 122)
GHOST_MIST = (142, 194, 174)
CORSAIR_OCHRE = (200, 170, 122)
CORSAIR_OCHRE_SH = (160, 132, 88)
CORSAIR_SAIL = (44, 38, 40)

_HALO_DIRS = tuple((math.cos(i * math.pi / 4.0), math.sin(i * math.pi / 4.0)) for i in range(8))

RING_FALL_DAY = 185.85

MAJOR_JOURNEY_CITIES = {
    "Hobbingen", "Hobbiton", "Bree", "Bruchtal", "Rivendell",
    "Moria-Westtor", "West Gate", "Moria-Osttor", "East Gate",
    "Caras Galadhon", "Edoras", "Helms Klamm", "Helm's Deep",
    "Isengart", "Isengard", "Minas Tirith", "Osgiliath",
    "Minas Morgul", "Barad-dûr", "Schicksalsberg", "Mount Doom",
}

def _load_stil_city_cfg():
    cfg = {
        "major_cities": set(MAJOR_JOURNEY_CITIES),
        "major_px": 13,
        "minor_px": 12,
        "village_px": 11,
        "styles": {},
    }
    p = os.path.join(_BASE_DIR, "assets", "karte_stil", "stil.json")
    if not os.path.isfile(p):
        return cfg
    try:
        import json
        with open(p, encoding="utf-8") as f:
            st = json.load(f).get("schrift_stufen", {})
        if st.get("major_journey_cities"):
            cfg["major_cities"] = set(st["major_journey_cities"])
        t3 = (st.get("tiers") or {}).get("stufe_3_stadt") or {}
        cfg["major_px"] = int(t3.get("major_px", 13))
        cfg["minor_px"] = int(t3.get("minor_px", 12))
        cfg["village_px"] = int(t3.get("village_px", 11))
        cfg["styles"] = st.get("styles", {})
    except (OSError, ValueError):
        pass
    return cfg

# Kuratierte Städte, Festungen & Wahrzeichen (x, y in 1x-Datenkoordinaten 8192 x 5632)
# Hinweis: Erebor, Caradhras und Schicksalsberg sind direkt in die Kartenkacheln gezeichnet
# (kein aufgeklebtes Berg-Overlay) und erhalten hier nur eine saubere DE/EN-Beschriftung ab 1,55x.
CITIES = [
    # --- Direkt in die Karte gezeichnete Berg- & Vorzeit-Wahrzeichen (nur Beschriftung, kein Overlay-Icon) ---
    {"de": "Erebor",         "en": "Lonely Mountain", "x": 4334.9, "y": 890.0,  "kind": "label_only", "tier": 1, "size": 1.0, "label_pos": "top"},
    {"de": "Caradhras",      "en": "Caradhras",       "x": 3659.0, "y": 1266.0, "kind": "label_only", "tier": 1, "size": 1.0, "label_pos": "top"},
    {"de": "Berg Gundabad",  "en": "Mount Gundabad",  "x": 3722.0, "y": 782.0,  "kind": "label_only", "tier": 1, "size": 1.0, "label_pos": "top"},
    {"de": "Schicksalsberg", "en": "Mount Doom",      "x": 4309.0, "y": 1830.0, "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Wetterspitze",   "en": "Weathertop",      "x": 3329.5, "y": 1061.0, "kind": "label_only", "tier": 1, "size": 1.0},

    # --- Große Hauptstädte & Festungen (direkt in Kacheln eingezeichnet; Barad-dûr bleibt dynamisch wegen Tag 185) ---
    {"de": "Minas Tirith",   "en": "Minas Tirith",   "x": 4098.5, "y": 1882.5, "kind": "label_only",   "tier": 1, "size": 1.24, "label_pos": "left"},
    {"de": "Barad-dûr",      "en": "Barad-dûr",      "x": 4342.2, "y": 1801.4, "kind": "label_only",   "tier": 1, "size": 1.24, "label_pos": "right", "vanish_after_fall": True},
    {"de": "Isengart",       "en": "Isengard",       "x": 3528.9, "y": 1534.3, "kind": "label_only",   "tier": 1, "size": 1.20},
    {"de": "Minas Morgul",   "en": "Minas Morgul",   "x": 4205.0, "y": 1854.0, "kind": "label_only",   "tier": 1, "size": 1.12, "label_pos": "top"},
    {"de": "Edoras",         "en": "Edoras",         "x": 3680.8, "y": 1703.2, "kind": "label_only",   "tier": 1, "size": 1.16, "label_pos": "top"},
    {"de": "Helms Klamm",    "en": "Helm's Deep",    "x": 3569.0, "y": 1650.7, "kind": "label_only",   "tier": 1, "size": 1.14, "label_pos": "left"},
    {"de": "Bruchtal",       "en": "Rivendell",      "x": 3648.7, "y": 1063.7, "kind": "label_only",   "tier": 1, "size": 1.16},
    {"de": "Caras Galadhon", "en": "Caras Galadhon", "x": 3822.0, "y": 1340.6, "kind": "label_only",   "tier": 1, "size": 1.16},
    {"de": "Thranduils Hallen", "en": "Elvenking's Halls", "x": 4249.0, "y": 918.5, "kind": "label_only", "tier": 1, "size": 1.14},
    {"de": "Graue Anfurten", "en": "Grey Havens",    "x": 2726.0, "y": 1025.0, "kind": "label_only",   "tier": 1, "size": 1.22},
    {"de": "Dol Amroth",     "en": "Dol Amroth",     "x": 3631.0, "y": 2058.0, "kind": "label_only",   "tier": 1, "size": 1.12},
    {"de": "Dol Guldur",     "en": "Dol Guldur",     "x": 4031.6, "y": 1328.7, "kind": "label_only",   "tier": 1, "size": 1.14},
    {"de": "Osgiliath",      "en": "Osgiliath",      "x": 4135.5, "y": 1877.0, "kind": "label_only",   "tier": 1, "size": 1.06, "label_pos": "right"},
    {"de": "Umbar",          "en": "Umbar",          "x": 3792.6, "y": 2655.7, "kind": "label_only",   "tier": 1, "size": 1.14},
    {"de": "Schwarzes Tor",  "en": "Black Gate",     "x": 4215.6, "y": 1710.1, "kind": "label_only",   "tier": 1, "size": 1.12, "label_pos": "top"},
    {"de": "Hobbingen",      "en": "Hobbiton",       "x": 2986.1, "y": 1030.8, "kind": "label_only",   "tier": 1, "size": 1.04},
    {"de": "Bree",           "en": "Bree",           "x": 3205.2, "y": 1052.8, "kind": "label_only",   "tier": 1, "size": 1.00},
    {"de": "Pelargir",       "en": "Pelargir",       "x": 4027.0, "y": 2057.0, "kind": "label_only",   "tier": 1, "size": 1.02},

    # --- Kleinere Orte, Pässe & Vorzeit-Wahrzeichen (tier 2: ab Kachelstufe 3 direkt in Karte, Label ab ~2.05x) ---
    {"de": "Pfade der Toten", "en": "Paths of the Dead", "x": 3671.0, "y": 1764.0, "kind": "label_only", "tier": 2, "size": 1.14, "label_pos": "left"},
    {"de": "Cirith Ungol",   "en": "Cirith Ungol",   "x": 4234.0, "y": 1849.0, "kind": "label_only",   "tier": 2, "size": 0.90, "label_pos": "right"},
    {"de": "Dunharg",        "en": "Dunharrow",      "x": 3677.0, "y": 1734.0, "kind": "label_only",   "tier": 2, "size": 0.90, "label_pos": "right"},
    {"de": "Erech",          "en": "Erech",          "x": 3664.3, "y": 1794.1, "kind": "label_only",   "tier": 2, "size": 0.90},
    {"de": "Argonath",       "en": "Argonath",       "x": 4046.0, "y": 1609.2, "kind": "label_only",   "tier": 2, "size": 0.98, "label_pos": "top"},
    {"de": "Amon Hen",       "en": "Amon Hen",       "x": 4018.0, "y": 1649.0, "kind": "label_only",   "tier": 2, "size": 0.90, "label_pos": "left"},
    {"de": "Cair Andros",    "en": "Cair Andros",    "x": 4130.0, "y": 1810.6, "kind": "label_only",   "tier": 2, "size": 0.90},
    {"de": "Thal",           "en": "Dale",           "x": 4356.0, "y": 916.0,  "kind": "label_only",   "tier": 2, "size": 0.94, "label_pos": "right"},
    {"de": "Seestadt",       "en": "Lake-town",      "x": 4348.8, "y": 965.9,  "kind": "label_only",   "tier": 2, "size": 0.94, "label_pos": "right"},
    {"de": "Tharbad",        "en": "Tharbad",        "x": 3293.1, "y": 1320.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Elostirion",     "en": "Elostirion",     "x": 2794.0, "y": 1080.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Annúminas",      "en": "Annúminas",      "x": 3009.2, "y": 930.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Fornost Erain",  "en": "Fornost Erain",  "x": 3153.3, "y": 933.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Ost-in-Edhil",   "en": "Ost-in-Edhil",   "x": 3470.1, "y": 1338.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Carn Dûm",       "en": "Carn Dûm",       "x": 3426.0, "y": 664.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Moria-Westtor",  "en": "West Gate",      "x": 3626.0, "y": 1309.5, "kind": "label_only",   "tier": 1, "size": 0.98, "label_pos": "left"},
    {"de": "Moria-Osttor",   "en": "East Gate",      "x": 3697.5, "y": 1301.5, "kind": "label_only",   "tier": 1, "size": 0.98, "label_pos": "right"},
    {"de": "Aldburg",        "en": "Aldburg",        "x": 3735.0, "y": 1712.5, "kind": "label_only",   "tier": 2, "size": 0.88, "label_pos": "right"},
    {"de": "Calembel",       "en": "Calembel",       "x": 3757.9, "y": 1843.2, "kind": "label_only",   "tier": 2, "size": 0.86},
    {"de": "Linhir",         "en": "Linhir",         "x": 3850.0, "y": 2039.2, "kind": "label_only",   "tier": 2, "size": 0.86},
    {"de": "Ethring",        "en": "Ethring",        "x": 3815.1, "y": 1876.9, "kind": "label_only",   "tier": 2, "size": 0.84},
    {"de": "Tarnost",        "en": "Tarnost",        "x": 3841.6, "y": 1957.6, "kind": "label_only",   "tier": 2, "size": 0.84},
    {"de": "Forlond",        "en": "Forlond",        "x": 2455.4, "y": 1025.4, "kind": "label_only",   "tier": 2, "size": 0.90},
    {"de": "Harlond (Lindon)", "en": "Harlond (Lindon)", "x": 2588.2, "y": 1162.1, "kind": "label_only", "tier": 2, "size": 0.88},
    {"de": "Framsburg",      "en": "Framsburg",      "x": 3916.3, "y": 837.8,  "kind": "label_only",   "tier": 2, "size": 0.86},
    {"de": "Carrock",        "en": "The Carrock",    "x": 3970.4, "y": 997.8,  "kind": "label_only",   "tier": 3, "size": 0.92, "label_pos": "left"},
    {"de": "Durthang",       "en": "Durthang",       "x": 4194.3, "y": 1752.2, "kind": "label_only",   "tier": 2, "size": 0.86, "label_pos": "left"},
    {"de": "Carach Angren",  "en": "Carach Angren",  "x": 4236.8, "y": 1750.7, "kind": "label_only",   "tier": 2, "size": 0.86, "label_pos": "right"},

    # --- Mikro-Orte, Dörfer, Furten, Häfen & Leuchtfeuer-Gipfel (tier 3: ab Tiefenzoom ~2.70x) ---
    {"de": "Wasserau",       "en": "Bywater",        "x": 3005.0, "y": 1050.6, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Michelbinge",    "en": "Michel Delving", "x": 2913.3, "y": 1077.8, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Tuckbühl",       "en": "Tuckborough",    "x": 2990.3, "y": 1071.1, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Wegscheid",      "en": "Waymeet",        "x": 2953.4, "y": 1049.3, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Bockenburg",     "en": "Bucklebury",     "x": 3073.7, "y": 1067.3, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Budgefurt",      "en": "Budgeford",      "x": 3044.6, "y": 1045.5, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Dachsbauten",    "en": "Brockenborings", "x": 3041.4, "y": 1021.2, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Langgrund",      "en": "Longbottom",     "x": 3036.3, "y": 1108.7, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Grünfeld",       "en": "Greenfields",    "x": 3030.2, "y": 985.4,  "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Haferbarton",    "en": "Oatbarton",      "x": 3001.2, "y": 1010.6, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Nadelhohl",      "en": "Needlehole",     "x": 2948.2, "y": 1025.1, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Niemandsflasche","en": "Nobottle",       "x": 2918.3, "y": 1108.0, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Schlucht",       "en": "Pincup",         "x": 2980.0, "y": 1086.4, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Stadel",         "en": "Staddle",        "x": 3224.6, "y": 1053.4, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Brandyweinbrücke","en": "Brandywine Bridge","x": 3069.1, "y": 1039.2, "kind": "ford_mark", "tier": 3, "size": 1.0},
    {"de": "Letzte Brücke",  "en": "Last Bridge",    "x": 3494.2, "y": 1059.9, "kind": "ford_mark",    "tier": 3, "size": 1.0},
    {"de": "Bruinen-Furt",   "en": "Ford of Bruinen","x": 3602.1, "y": 1071.1, "kind": "ford_mark",    "tier": 3, "size": 1.0},
    {"de": "Sarn-Furt",      "en": "Sarn Ford",      "x": 3018.8, "y": 1187.8, "kind": "ford_mark",    "tier": 3, "size": 1.0},
    {"de": "Furten des Isen","en": "Fords of Isen",  "x": 3538.2, "y": 1595.9, "kind": "ford_mark",    "tier": 3, "size": 1.0},
    {"de": "Grimslade",      "en": "Grimslade",      "x": 3519.6, "y": 1618.8, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Eorls Hügel",    "en": "Eorl's Hallow",  "x": 3943.6, "y": 1491.7, "kind": "ruin",         "tier": 3, "size": 1.0},
    {"de": "Harlond",        "en": "Harlond",        "x": 4098.1, "y": 1894.6, "kind": "harbor_ship",  "tier": 3, "size": 1.0},
    {"de": "Henneth Annûn",  "en": "Henneth Annûn",  "x": 4148.2, "y": 1772.7, "kind": "cave_arch",    "tier": 3, "size": 1.0},
    {"de": "Cormallen",      "en": "Field of Cormallen", "x": 4130.6, "y": 1780.4, "kind": "village_dot", "tier": 3, "size": 1.0},
    {"de": "Tumladen",       "en": "Tumladen",       "x": 4009.3, "y": 1941.0, "kind": "village_dot",  "tier": 3, "size": 1.0},
    {"de": "Poros-Furten",   "en": "Crossings of Poros", "x": 4120.0, "y": 2151.8, "kind": "ford_mark", "tier": 3, "size": 1.0},
    {"de": "Amon Dîn",       "en": "Amon Dîn",       "x": 4087.0, "y": 1859.0, "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Eilenach",       "en": "Eilenach",       "x": 4046.0, "y": 1837.0, "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Nardol",         "en": "Nardol",         "x": 4012.0, "y": 1824.0, "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Erelas",         "en": "Erelas",         "x": 3968.0, "y": 1815.0, "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Min-Rimmon",     "en": "Min-Rimmon",     "x": 3905.0, "y": 1824.0, "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Calenhad",       "en": "Calenhad",       "x": 3873.0, "y": 1794.0, "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Halifirien",     "en": "Halifirien",     "x": 3823.0, "y": 1797.0, "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Alte Furt",      "en": "Old Ford",       "x": 3964.5, "y": 1106.6, "kind": "ford_mark",    "tier": 3, "size": 1.0},
    {"de": "Beorns Haus",    "en": "Beorn's Hall",   "x": 3985.1, "y": 1024.0, "kind": "label_only",   "tier": 3, "size": 1.0, "label_pos": "right"},
    {"de": "Die drei Steintrolle", "en": "Three Stone Trolls", "x": 3542.0, "y": 1036.0, "kind": "label_only", "tier": 3, "size": 1.0, "label_pos": "top"},
    {"de": "Höhlen des Goblinkönigs", "en": "Goblin-town", "x": 3804.0, "y": 1016.0, "kind": "label_only", "tier": 3, "size": 1.0, "label_pos": "right"},
    {"de": "Rabenberg",      "en": "Ravenhill",      "x": 4326.2, "y": 886.1,  "kind": "beacon_peak",  "tier": 3, "size": 1.0},
    {"de": "Sarn Gebir",     "en": "Sarn Gebir",     "x": 4056.9, "y": 1559.5, "kind": "label_only",   "tier": 3, "size": 1.0},
]


def _draw_base_shadow(s, cx, by, u):
    """Sanfte ovale Sepia-Grundschattierung mit zartem Pergament-Schimmer."""
    pygame.draw.ellipse(s, (244, 236, 216, 86), pygame.Rect(cx - 11.2 * u, by - 3.5 * u, 22.4 * u, 6.4 * u))
    pygame.draw.ellipse(s, (54, 42, 30, 58), pygame.Rect(cx - 9.4 * u, by - 2.3 * u, 18.8 * u, 4.2 * u))


def _draw_wave_lines(s, cx, by, u, lw, span=9.6, y_offsets=(0.3, 1.8)):
    """Zeichnet 1-2 geschwungene feine Wellen-/Bogenlinien in gedämpftem Schieferblau."""
    wave_col = (94, 134, 158, 170)
    wave_w = max(1, lw)
    for idx, yo in enumerate(y_offsets):
        w_span = span * (1.0 - 0.16 * idx)
        pts = []
        steps = 12
        for i in range(steps + 1):
            t = i / float(steps)
            px = cx + (-w_span + 2.0 * w_span * t) * u
            phase = t * math.pi * 2.5 + idx * 0.9
            py = by + (yo + 0.42 * math.sin(phase)) * u
            pts.append((px, py))
        pygame.draw.lines(s, wave_col, False, pts, wave_w)


def _draw_faceted_rect(s, x, y, w, h, col_lt, col_sh, outline, lw, shade_frac=0.38, border_radius=0):
    """Rechteck mit hell beleuchteter Westseite, abgedunkelter Ostseite und feiner Sepia-Kontur."""
    rect = pygame.Rect(x, y, w, h)
    pygame.draw.rect(s, col_lt, rect, border_radius=border_radius)
    sw = max(1.0, w * shade_frac)
    if border_radius <= 0:
        pygame.draw.rect(s, col_sh, pygame.Rect(x + w - sw, y, sw, h))
    else:
        pygame.draw.rect(s, col_sh, pygame.Rect(x + w - sw, y, sw, h), border_radius=border_radius)
        pygame.draw.rect(s, col_lt, pygame.Rect(x, y, w - sw * 0.65, h), border_radius=border_radius)
    pygame.draw.rect(s, outline, rect, lw, border_radius=border_radius)


def _draw_crenellations(s, x, y, w, count, tooth_h, col_lt, col_sh, outline, lw):
    """Feine Zinnenkrone entlang einer Mauer- oder Turmoberkante."""
    if count <= 0:
        return
    step = w / float(max(1, count * 2 - 1))
    tw = max(1.2, step * 1.05)
    for i in range(count):
        tx = x + i * 2.0 * step
        col = col_sh if i >= count - 1 and count > 1 else col_lt
        tr = pygame.Rect(tx, y - tooth_h, tw, tooth_h)
        pygame.draw.rect(s, col, tr)
        pygame.draw.rect(s, outline, tr, max(1, lw - 1))


def _draw_pointed_arch(s, cx, bottom_y, aw, ah, fill, outline, lw):
    """Gotischer/Elbischer Spitzbogen als Tor oder Fensteröffnung."""
    hw = aw * 0.5
    pts = [
        (cx - hw, bottom_y),
        (cx - hw, bottom_y - ah * 0.56),
        (cx - hw * 0.58, bottom_y - ah * 0.84),
        (cx, bottom_y - ah),
        (cx + hw * 0.58, bottom_y - ah * 0.84),
        (cx + hw, bottom_y - ah * 0.56),
        (cx + hw, bottom_y),
    ]
    pygame.draw.polygon(s, fill, pts)
    pygame.draw.polygon(s, outline, pts, max(1, lw))


def _draw_spire_roof(s, cx, base_y, half_w, h, col_lt, col_sh, outline, lw):
    """Spitzdach oder Turmhelm mit Lichtseite links und Schattenseite rechts."""
    left = [(cx - half_w, base_y), (cx, base_y - h), (cx, base_y)]
    right = [(cx, base_y), (cx, base_y - h), (cx + half_w, base_y)]
    pygame.draw.polygon(s, col_lt, left)
    pygame.draw.polygon(s, col_sh, right)
    pygame.draw.polygon(s, outline, [(cx - half_w, base_y), (cx, base_y - h), (cx + half_w, base_y)], lw)


def _draw_banner(s, x, base_y, pole_h, flag_w, flag_h, col, outline, lw):
    """Schlanker Flaggenmast mit heraldischem Wimpel."""
    top_y = base_y - pole_h
    pygame.draw.line(s, outline, (x, base_y), (x, top_y), max(1, lw))
    flag = [(x, top_y), (x + flag_w, top_y + flag_h * 0.48), (x, top_y + flag_h)]
    pygame.draw.polygon(s, col, flag)
    pygame.draw.polygon(s, outline, flag, max(1, lw - 1))


def _render_icon_sprite(kind, target_px=34):
    """Zeichnet ein filigranes handgezeichnetes Stadt-/Festungs-Miniaturicon (4x Supersampling, feine Kupferstich-Tinte)."""
    ss = 4
    w = target_px * ss
    h = target_px * ss
    s = pygame.Surface((w, h), pygame.SRCALPHA)
    cx, by = w // 2, int(h * 0.85)
    u = target_px * ss / 28.0
    lw = max(1, int(round(0.62 * u)))
    thin_lw = max(1, lw - 1)

    if kind not in (
        "lonely_mountain", "caradhras_peak", "mount_doom_active", "mount_doom_dormant",
        "ghost_pass", "village_dot", "ford_mark", "beacon_peak", "cave_arch", "dark_tower",
    ):
        _draw_base_shadow(s, cx, by, u)

    if kind == "lonely_mountain":
        # Erebor / Einsamer Berg: mächtiger, alleinstehender Zwillings-/Dreikamm-Gipfel mit Schneehaube & Zwergentor
        shadow = [(cx - 12.6 * u, by + 0.8 * u), (cx - 7.4 * u, by - 11.8 * u), (cx, by - 22.8 * u),
                  (cx + 7.8 * u, by - 11.2 * u), (cx + 12.6 * u, by + 0.8 * u)]
        pygame.draw.polygon(s, (132, 122, 108), shadow)
        left_face = [(cx - 12.2 * u, by + 0.5 * u), (cx - 7.1 * u, by - 11.3 * u),
                     (cx, by - 22.8 * u), (cx - 0.4 * u, by + 0.5 * u)]
        right_face = [(cx - 0.4 * u, by + 0.5 * u), (cx, by - 22.8 * u),
                      (cx + 7.6 * u, by - 10.8 * u), (cx + 12.2 * u, by + 0.5 * u)]
        pygame.draw.polygon(s, (188, 178, 160), left_face)
        pygame.draw.polygon(s, (112, 102, 92), right_face)
        snow_main = [(cx - 4.1 * u, by - 14.8 * u), (cx, by - 22.8 * u), (cx + 4.3 * u, by - 14.4 * u),
                     (cx + 1.8 * u, by - 16.0 * u), (cx - 0.5 * u, by - 13.5 * u), (cx - 2.3 * u, by - 15.6 * u)]
        pygame.draw.polygon(s, SNOW_HI, snow_main)
        pygame.draw.polygon(s, SNOW_SH, [(cx, by - 22.8 * u), (cx + 4.3 * u, by - 14.4 * u), (cx + 0.6 * u, by - 15.0 * u)])
        pygame.draw.polygon(s, SNOW_HI, [(cx - 8.4 * u, by - 8.4 * u), (cx - 7.1 * u, by - 11.5 * u), (cx - 5.1 * u, by - 9.0 * u)])
        pygame.draw.polygon(s, SNOW_SH, [(cx + 5.4 * u, by - 9.0 * u), (cx + 7.6 * u, by - 11.1 * u), (cx + 9.0 * u, by - 8.2 * u)])
        pygame.draw.polygon(s, INK, shadow, lw)
        pygame.draw.line(s, INK, (cx, by - 22.8 * u), (cx - 0.8 * u, by - 7.8 * u), thin_lw)
        _draw_pointed_arch(s, cx, by + 0.3 * u, 4.6 * u, 6.2 * u, INK_DARK, GOLD_ACC, lw)

    elif kind == "caradhras_peak":
        # Caradhras (Rothorn): gewaltiger, schroffer Schneeberg mit steilem Horn-Gipfel und Eisgraten
        body = [(cx - 12.4 * u, by + 0.6 * u), (cx - 8.0 * u, by - 11.2 * u), (cx - 3.9 * u, by - 15.5 * u),
                (cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u), (cx + 8.4 * u, by - 10.8 * u),
                (cx + 12.2 * u, by + 0.6 * u)]
        pygame.draw.polygon(s, (152, 132, 126), body)
        r_flank = [(cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u), (cx + 8.4 * u, by - 10.8 * u),
                   (cx + 12.2 * u, by + 0.6 * u), (cx + 0.4 * u, by + 0.6 * u)]
        pygame.draw.polygon(s, (108, 96, 102), r_flank)
        snow = [(cx - 8.2 * u, by - 8.8 * u), (cx - 8.0 * u, by - 11.2 * u), (cx - 3.9 * u, by - 15.5 * u),
                (cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u), (cx + 8.4 * u, by - 10.8 * u),
                (cx + 9.2 * u, by - 7.6 * u), (cx + 5.0 * u, by - 9.9 * u), (cx + 1.8 * u, by - 7.8 * u),
                (cx - 1.2 * u, by - 11.1 * u), (cx - 4.7 * u, by - 8.0 * u)]
        pygame.draw.polygon(s, SNOW_HI, snow)
        pygame.draw.polygon(s, SNOW_SH, [
            (cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u),
            (cx + 1.8 * u, by - 7.8 * u), (cx - 0.4 * u, by - 12.2 * u),
        ])
        pygame.draw.polygon(s, INK, body, lw)
        pygame.draw.lines(s, SNOW_HI, False, [
            (cx - 0.5 * u, by - 22.6 * u), (cx + 3.0 * u, by - 23.1 * u), (cx + 6.4 * u, by - 21.8 * u)
        ], max(1, int(1.2 * u)))

    elif kind in ("mount_doom_active", "mount_doom_dormant"):
        active = (kind == "mount_doom_active")
        if active:
            for dx, dy, rad, al in ((-1.0, -20.0, 3.6, 80), (2.2, -21.6, 4.4, 64), (5.5, -22.2, 3.8, 46)):
                pygame.draw.circle(s, (66, 54, 52, al), (int(cx + dx * u), int(by + dy * u)), max(2, int(rad * u)))
        cone = [(cx - 12.2 * u, by + 0.6 * u), (cx - 3.5 * u, by - 18.2 * u),
                (cx + 3.5 * u, by - 18.2 * u), (cx + 12.2 * u, by + 0.6 * u)]
        c_left = (84, 72, 70) if active else (158, 150, 138)
        c_right = (52, 44, 44) if active else (112, 104, 94)
        pygame.draw.polygon(s, c_left, cone)
        pygame.draw.polygon(s, c_right, [(cx + 0.4 * u, by - 18.2 * u), (cx + 3.5 * u, by - 18.2 * u),
                                         (cx + 12.2 * u, by + 0.6 * u), (cx + 1.0 * u, by + 0.6 * u)])
        if active:
            pygame.draw.ellipse(s, EMBER, pygame.Rect(cx - 3.7 * u, by - 19.4 * u, 7.4 * u, 2.7 * u))
            pygame.draw.ellipse(s, LAVA_HI, pygame.Rect(cx - 2.2 * u, by - 19.0 * u, 4.4 * u, 1.6 * u))
            pygame.draw.lines(s, EMBER, False, [
                (cx - 1.0 * u, by - 17.6 * u), (cx - 2.3 * u, by - 11.6 * u), (cx - 1.2 * u, by - 6.2 * u)
            ], max(1, int(1.1 * u)))
            pygame.draw.lines(s, LAVA_HI, False, [
                (cx + 0.8 * u, by - 17.6 * u), (cx + 2.0 * u, by - 13.0 * u)
            ], max(1, int(0.85 * u)))
        else:
            cap = [(cx - 3.5 * u, by - 18.2 * u), (cx, by - 20.8 * u), (cx + 3.5 * u, by - 18.2 * u)]
            pygame.draw.polygon(s, (138, 130, 120), cap)
            pygame.draw.polygon(s, INK, cap, lw)
        pygame.draw.polygon(s, INK_DARK if active else INK, cone, lw)

    elif kind == "ghost_pass":
        # Pfade der Toten (Dwimorberg-Geisterpass): Felskluft mit Licht-/Schatten-Facetten & geisterhaftem Nebel
        pygame.draw.circle(s, (124, 180, 160, 68), (int(cx), int(by - 9.0 * u)), max(4, int(11.0 * u)))
        rock = [(cx - 10.4 * u, by + 0.5 * u), (cx - 8.4 * u, by - 12.4 * u), (cx - 2.8 * u, by - 18.4 * u),
                (cx + 3.2 * u, by - 19.2 * u), (cx + 8.6 * u, by - 11.4 * u), (cx + 10.4 * u, by + 0.5 * u)]
        pygame.draw.polygon(s, (108, 104, 98), rock)
        pygame.draw.polygon(s, (72, 70, 68), [
            (cx, by - 18.8 * u), (cx + 3.2 * u, by - 19.2 * u), (cx + 8.6 * u, by - 11.4 * u),
            (cx + 10.4 * u, by + 0.5 * u), (cx, by + 0.5 * u),
        ])
        pygame.draw.polygon(s, INK_DARK, rock, lw)
        # Spitzes Felsportal
        _draw_pointed_arch(s, cx, by + 0.2 * u, 7.2 * u, 11.6 * u, (18, 22, 22), GHOST_MIST, lw)
        pygame.draw.lines(s, GHOST_MIST, False, [
            (cx - 1.1 * u, by - 1.8 * u), (cx - 3.6 * u, by - 5.0 * u), (cx - 1.3 * u, by - 8.0 * u)
        ], max(1, int(1.0 * u)))
        pygame.draw.lines(s, (192, 230, 214), False, [
            (cx + 1.1 * u, by - 1.4 * u), (cx + 3.5 * u, by - 4.2 * u), (cx + 0.9 * u, by - 7.2 * u)
        ], max(1, int(1.0 * u)))

    elif kind == "white_city":
        # Minas Tirith: 7-stufige Weiße Stadt mit Felsbug, Turm Ecthelions, Spitzbögen & Gondor-Banner
        bg_rock = [(cx - 10.8 * u, by), (cx - 9.2 * u, by - 14.0 * u), (cx - 3.8 * u, by - 17.8 * u), (cx + 1.2 * u, by)]
        pygame.draw.polygon(s, STONE_SH, bg_rock)
        pygame.draw.polygon(s, (138, 126, 108), [(cx - 3.8 * u, by - 17.8 * u), (cx + 1.2 * u, by), (cx - 3.6 * u, by)])
        pygame.draw.polygon(s, INK, bg_rock, thin_lw)
        # Gestufte weiße Mauerringe mit Westlicht/Ostschatten
        tiers = [
            (cx - 9.4 * u, by - 4.0 * u, 18.8 * u, 4.0 * u),
            (cx - 7.3 * u, by - 7.6 * u, 14.6 * u, 3.8 * u),
            (cx - 5.3 * u, by - 11.0 * u, 10.6 * u, 3.6 * u),
            (cx - 3.5 * u, by - 14.2 * u, 7.0 * u, 3.4 * u),
        ]
        for rx, ry, rw, rh in tiers:
            _draw_faceted_rect(s, rx, ry, rw, rh, PARCH_HI, STONE, INK, lw, shade_frac=0.35, border_radius=max(1, int(0.6 * u)))
        # Vorspringender Felsbug mit Licht-/Schatten-Kante
        prow_l = [(cx + 0.2 * u, by - 14.0 * u), (cx + 6.8 * u, by - 10.2 * u), (cx + 0.5 * u, by - 8.2 * u)]
        prow_r = [(cx + 0.5 * u, by - 8.2 * u), (cx + 6.8 * u, by - 10.2 * u), (cx + 0.6 * u, by - 4.0 * u)]
        pygame.draw.polygon(s, STONE_LT, prow_l)
        pygame.draw.polygon(s, STONE_SH, prow_r)
        pygame.draw.polygon(s, INK, [(cx + 0.2 * u, by - 14.0 * u), (cx + 6.8 * u, by - 10.2 * u), (cx + 0.6 * u, by - 4.0 * u)], lw)
        # Weißer Turm Ecthelions + Spitzhelm + Gondor-Banner
        _draw_faceted_rect(s, cx - 1.5 * u, by - 19.8 * u, 3.0 * u, 5.8 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.36)
        _draw_spire_roof(s, cx, by - 19.8 * u, 2.0 * u, 3.6 * u, GOLD_ACC, GOLD_SH, INK, lw)
        _draw_banner(s, cx + 0.1 * u, by - 22.8 * u, 1.4 * u, 4.0 * u, 2.1 * u, GONDOR_BLU, INK, thin_lw)
        _draw_pointed_arch(s, cx, by, 2.6 * u, 3.2 * u, INK_DARK, INK, thin_lw)

    elif kind == "dark_tower":
        # Barad-dûr: monumentale schwarze Eisen- und Obsidian-Zitadelle auf gezacktem Basaltfels,
        # mit schrägen Strebepfeilern, Seitentürmchen, Eisenzinnen, geripptem Hauptturm & geschwungenen Hörnern
        pygame.draw.ellipse(s, (22, 16, 18, 118), pygame.Rect(cx - 10.6 * u, by - 2.6 * u, 21.2 * u, 5.2 * u))
        # Basalt-Felssockel links & rechts in Mordor-Palette
        rock_base = [
            (cx - 10.4 * u, by + 0.5 * u), (cx - 8.6 * u, by - 4.2 * u),
            (cx - 5.2 * u, by - 6.0 * u), (cx + 5.2 * u, by - 6.0 * u),
            (cx + 8.8 * u, by - 4.0 * u), (cx + 10.4 * u, by + 0.5 * u),
        ]
        pygame.draw.polygon(s, (72, 62, 62), rock_base)
        pygame.draw.polygon(s, (36, 28, 30), [
            (cx, by - 6.0 * u), (cx + 5.2 * u, by - 6.0 * u),
            (cx + 8.8 * u, by - 4.0 * u), (cx + 10.4 * u, by + 0.5 * u), (cx, by + 0.5 * u),
        ])
        pygame.draw.polygon(s, INK_DARK, rock_base, thin_lw)

        # Wuchtige mehrstufige Eisenfestung (Unterbau)
        base = [(cx - 7.8 * u, by), (cx - 5.6 * u, by - 9.4 * u), (cx + 5.6 * u, by - 9.4 * u), (cx + 7.8 * u, by)]
        pygame.draw.polygon(s, DARK_IRON_LT, base)
        pygame.draw.polygon(s, DARK_IRON_SH, [(cx, by - 9.4 * u), (cx + 5.6 * u, by - 9.4 * u), (cx + 7.8 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK_DARK, base, lw)
        # Schräge gotische Strebepfeiler & spitze Eisentürmchen an den Flanken
        for sx in (-6.0, 6.0):
            s_dir = -1.0 if sx < 0 else 1.0
            pcol = DARK_IRON if sx < 0 else DARK_IRON_SH
            buttress = [(cx + sx * 1.15 * u, by), (cx + sx * 0.85 * u, by - 13.8 * u), (cx + sx * 0.45 * u, by - 9.2 * u)]
            pygame.draw.polygon(s, pcol, buttress)
            pygame.draw.polygon(s, INK_DARK, buttress, thin_lw)
            tur = [
                (cx + sx * 0.78 * u - 1.1 * u, by - 9.2 * u),
                (cx + sx * 0.78 * u, by - 14.6 * u),
                (cx + sx * 0.78 * u + 1.1 * u, by - 9.2 * u),
            ]
            pygame.draw.polygon(s, pcol, tur)
            pygame.draw.polygon(s, INK_DARK, tur, thin_lw)
            pygame.draw.rect(s, (196, 62, 24, 210), pygame.Rect(cx + (sx * 0.65 - 0.35) * u, by - 6.8 * u, 0.7 * u, 1.5 * u))

        _draw_crenellations(s, cx - 4.4 * u, by - 9.4 * u, 8.8 * u, 4, 1.4 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw)

        # Mittelbau-Terrasse & schlanker, hoch aufragender gerippter Hauptturm
        mid_t = [(cx - 3.6 * u, by - 9.2 * u), (cx - 2.6 * u, by - 14.2 * u),
                 (cx + 2.6 * u, by - 14.2 * u), (cx + 3.6 * u, by - 9.2 * u)]
        pygame.draw.polygon(s, DARK_IRON_LT, mid_t)
        pygame.draw.polygon(s, DARK_IRON_SH, [(cx, by - 14.2 * u), (cx + 2.6 * u, by - 14.2 * u), (cx + 3.6 * u, by - 9.2 * u), (cx, by - 9.2 * u)])
        pygame.draw.polygon(s, INK_DARK, mid_t, lw)

        shaft = [(cx - 2.4 * u, by - 13.8 * u), (cx - 1.55 * u, by - 20.4 * u),
                 (cx + 1.55 * u, by - 20.4 * u), (cx + 2.4 * u, by - 13.8 * u)]
        pygame.draw.polygon(s, (88, 78, 82), shaft)
        pygame.draw.polygon(s, (28, 22, 26), [(cx, by - 20.4 * u), (cx + 1.55 * u, by - 20.4 * u), (cx + 2.4 * u, by - 13.8 * u), (cx, by - 13.8 * u)])
        pygame.draw.polygon(s, INK_DARK, shaft, lw)
        # Feine vertikale Eisenrippen & gedämpfte Glut-Fensterschlitze
        pygame.draw.line(s, (108, 96, 100), (cx - 0.8 * u, by - 19.6 * u), (cx - 1.15 * u, by - 10.0 * u), thin_lw)
        pygame.draw.rect(s, (214, 72, 26, 200), pygame.Rect(cx - 0.35 * u, by - 16.8 * u, 0.7 * u, 1.8 * u))
        _draw_pointed_arch(s, cx, by, 2.6 * u, 4.4 * u, (16, 10, 12), (96, 72, 68), thin_lw)

        # Markante, hoch geschwungene Doppelhörner an der Krone (Krone dazwischen exakt bei by - 22.0*u)
        for sx, hcol in ((-1.0, DARK_IRON_LT), (1.0, DARK_IRON_SH)):
            horn = [
                (cx + sx * 1.45 * u, by - 19.6 * u),
                (cx + sx * 3.15 * u, by - 21.8 * u),
                (cx + sx * 2.55 * u, by - 24.6 * u),
                (cx + sx * 1.95 * u, by - 22.0 * u),
                (cx + sx * 0.65 * u, by - 20.4 * u),
            ]
            pygame.draw.polygon(s, hcol, horn)
            pygame.draw.polygon(s, INK_DARK, horn, lw)
        # Dezenter Glutkern zwischen den Hörnern
        pygame.draw.circle(s, (194, 54, 20, 95), (int(cx), int(by - 22.0 * u)), max(2, int(2.2 * u)))
        pygame.draw.circle(s, (242, 124, 34, 155), (int(cx), int(by - 22.0 * u)), max(1, int(1.05 * u)))

    elif kind == "orthanc":
        # Isengart: schwarzer Ringwall mit Lichtrim + vierzackiger Obsidian-Turm Orthanc
        pygame.draw.ellipse(s, STONE_DARK, pygame.Rect(cx - 10.6 * u, by - 6.8 * u, 21.2 * u, 7.2 * u), max(2, lw + 1))
        pygame.draw.ellipse(s, INK_DARK, pygame.Rect(cx - 10.6 * u, by - 6.8 * u, 21.2 * u, 7.2 * u), lw)
        _draw_pointed_arch(s, cx, by + 0.3 * u, 2.8 * u, 3.0 * u, INK_DARK, STONE_SH, thin_lw)
        tower = [(cx - 3.1 * u, by - 2.0 * u), (cx - 1.9 * u, by - 19.0 * u),
                 (cx + 1.9 * u, by - 19.0 * u), (cx + 3.1 * u, by - 2.0 * u)]
        pygame.draw.polygon(s, DARK_IRON_LT, tower)
        pygame.draw.polygon(s, DARK_IRON_SH, [(cx, by - 19.0 * u), (cx + 1.9 * u, by - 19.0 * u),
                                              (cx + 3.1 * u, by - 2.0 * u), (cx, by - 2.0 * u)])
        pygame.draw.polygon(s, INK_DARK, tower, lw)
        pygame.draw.line(s, (92, 82, 86), (cx - 1.0 * u, by - 18.6 * u), (cx - 1.4 * u, by - 3.0 * u), thin_lw)
        for dx, tip_h in ((-1.7, 23.2), (-0.6, 22.4), (0.6, 22.4), (1.7, 23.2)):
            p0 = (cx + dx * u, by - 18.8 * u)
            p1 = (cx + dx * 1.28 * u, by - tip_h * u)
            pygame.draw.line(s, INK_DARK, p0, p1, max(2, int(1.35 * u)))

    elif kind == "morgul":
        # Minas Morgul: gedämpft geistergrüne Stufenfestung mit Licht-/Schatten-Facetten, Spitzbögen & Zacken
        pygame.draw.circle(s, (136, 178, 134, 48), (int(cx), int(by - 11.4 * u)), max(4, int(10.5 * u)))
        _draw_faceted_rect(s, cx - 8.2 * u, by - 6.6 * u, 16.4 * u, 6.6 * u, MORGUL_GLOW, MORGUL_SH, INK, lw, shade_frac=0.36)
        _draw_crenellations(s, cx - 8.2 * u, by - 6.6 * u, 16.4 * u, 5, 1.4 * u, MORGUL_GLOW, MORGUL_SH, INK, lw)
        for sx in (-6.4, 6.4):
            _draw_faceted_rect(s, cx + (sx - 1.3) * u, by - 10.6 * u, 2.6 * u, 4.0 * u, MORGUL_GLOW, MORGUL_SH, INK, lw, shade_frac=0.4)
            _draw_spire_roof(s, cx + sx * u, by - 10.6 * u, 1.6 * u, 4.2 * u, (196, 218, 186), MORGUL_SH, INK, lw)
        _draw_faceted_rect(s, cx - 2.6 * u, by - 18.6 * u, 5.2 * u, 12.2 * u, MORGUL_GLOW, MORGUL_SH, INK, lw, shade_frac=0.38)
        _draw_spire_roof(s, cx, by - 18.6 * u, 3.1 * u, 4.8 * u, (206, 226, 196), MORGUL_SH, INK, lw)
        _draw_pointed_arch(s, cx, by - 10.4 * u, 1.8 * u, 3.4 * u, (38, 48, 36), INK, thin_lw)
        _draw_pointed_arch(s, cx, by, 3.0 * u, 4.6 * u, INK_DARK, INK, thin_lw)

    elif kind == "golden_hall":
        # Edoras / Meduseld: gedämpfter Salbei-Hügel + Halle mit warmem Antik-Gold-Dach & Rohan-Banner
        hill = [(cx - 11.2 * u, by), (cx - 5.8 * u, by - 6.8 * u), (cx + 5.8 * u, by - 6.8 * u), (cx + 11.2 * u, by)]
        pygame.draw.polygon(s, LEAF_GRN, hill)
        pygame.draw.polygon(s, LEAF_GRN_SH, [(cx, by - 6.8 * u), (cx + 5.8 * u, by - 6.8 * u), (cx + 11.2 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, hill, lw)
        pygame.draw.line(s, INK, (cx - 8.2 * u, by - 3.4 * u), (cx + 8.2 * u, by - 3.4 * u), lw)
        _draw_faceted_rect(s, cx - 6.0 * u, by - 12.2 * u, 12.0 * u, 5.6 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.36)
        _draw_pointed_arch(s, cx, by - 6.6 * u, 2.2 * u, 3.4 * u, INK_DARK, INK, thin_lw)
        _draw_spire_roof(s, cx, by - 11.8 * u, 7.8 * u, 7.2 * u, GOLD_ACC, GOLD_SH, INK, lw)
        # Gekreuzte Firsthörner + gedämpftes grünes Banner Rohans
        pygame.draw.line(s, GOLD_ACC, (cx - 1.6 * u, by - 20.6 * u), (cx + 1.6 * u, by - 18.0 * u), max(1, lw))
        pygame.draw.line(s, GOLD_SH, (cx + 1.6 * u, by - 20.6 * u), (cx - 1.6 * u, by - 18.0 * u), max(1, lw))
        _draw_banner(s, cx, by - 19.0 * u, 4.2 * u, 4.5 * u, 2.5 * u, ROHAN_GRN, INK, lw)

    elif kind == "helms_deep":
        # Helms Klamm: Flankenklippen mit Licht-/Schatten-Facetten, Klamm-Mauer & Hornburg
        cliff_l = [(cx - 11.8 * u, by), (cx - 10.0 * u, by - 15.8 * u), (cx - 5.0 * u, by - 11.6 * u), (cx - 4.0 * u, by)]
        cliff_r = [(cx + 4.4 * u, by), (cx + 6.4 * u, by - 11.0 * u), (cx + 10.4 * u, by - 15.2 * u), (cx + 11.8 * u, by)]
        pygame.draw.polygon(s, (124, 114, 104), cliff_l)
        pygame.draw.polygon(s, STONE_DARK, cliff_r)
        pygame.draw.polygon(s, INK, cliff_l, lw)
        pygame.draw.polygon(s, INK, cliff_r, lw)
        _draw_faceted_rect(s, cx - 7.4 * u, by - 7.8 * u, 14.8 * u, 7.8 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.35)
        _draw_crenellations(s, cx - 0.2 * u, by - 7.8 * u, 7.4 * u, 3, 1.3 * u, STONE_LT, STONE_SH, INK, lw)
        _draw_faceted_rect(s, cx - 5.4 * u, by - 19.2 * u, 5.2 * u, 19.2 * u, STONE, STONE_SH, INK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 5.4 * u, by - 19.2 * u, 5.2 * u, 3, 2.0 * u, STONE, STONE_SH, INK, lw)
        _draw_banner(s, cx - 2.8 * u, by - 21.0 * u, 2.4 * u, 4.0 * u, 2.1 * u, ROHAN_GRN, INK, thin_lw)
        _draw_pointed_arch(s, cx + 2.2 * u, by, 2.8 * u, 4.6 * u, INK_DARK, INK, thin_lw)

    elif kind == "rivendell":
        # Bruchtal: zarte weiße Elbenbögen, antikes Gold/Salbei-Türmchen & Wasserfall
        pygame.draw.rect(s, (144, 180, 196, 185), pygame.Rect(cx + 4.8 * u, by - 15.8 * u, 3.0 * u, 15.8 * u))
        pygame.draw.line(s, SNOW_HI, (cx + 6.2 * u, by - 15.2 * u), (cx + 6.2 * u, by - 1.2 * u), max(1, int(0.85 * u)))
        for dx, ht, r_lt, r_sh in (
            (-5.2, 12.6, GOLD_ACC, GOLD_SH),
            (-0.8, 18.2, GOLD_HI, GOLD_ACC),
            (3.4, 13.0, LEAF_GRN, LEAF_GRN_SH),
        ):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - 1.6 * u, by - ht * u, 3.2 * u, ht * u, PARCH_HI, STONE, INK, lw, shade_frac=0.38)
            _draw_spire_roof(s, x0, by - ht * u, 2.2 * u, 4.8 * u, r_lt, r_sh, INK, lw)
        _draw_faceted_rect(s, cx - 8.2 * u, by - 5.0 * u, 16.4 * u, 5.0 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.30)
        for ax in (-4.4, 0.0, 4.4):
            _draw_pointed_arch(s, cx + ax * u, by, 3.2 * u, 3.4 * u, (94, 134, 158, 185), INK, thin_lw)

    elif kind == "lothlorien":
        # Lothlórien (Caras Galadhon): silberweißer Mallorn, gedämpft salbeigrüner Hügel, warmes Antikes Gold
        mound = [(cx - 10.0 * u, by), (cx - 6.6 * u, by - 3.5 * u), (cx, by - 4.6 * u),
                 (cx + 6.6 * u, by - 3.5 * u), (cx + 10.0 * u, by)]
        pygame.draw.polygon(s, LEAF_GRN, mound)
        pygame.draw.polygon(s, LEAF_GRN_SH, [(cx, by - 4.6 * u), (cx + 6.6 * u, by - 3.5 * u), (cx + 10.0 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, mound, lw)
        _draw_pointed_arch(s, cx, by, 2.8 * u, 3.2 * u, PARCH_HI, INK, thin_lw)

        silver_bark = (222, 218, 208)
        silver_sh = (172, 168, 158)
        trunk = [
            (cx - 2.5 * u, by - 3.3 * u), (cx - 1.5 * u, by - 9.8 * u),
            (cx - 5.2 * u, by - 14.4 * u), (cx - 4.2 * u, by - 15.2 * u),
            (cx - 0.8 * u, by - 11.8 * u), (cx - 0.7 * u, by - 15.8 * u),
            (cx + 0.7 * u, by - 15.8 * u), (cx + 0.8 * u, by - 11.8 * u),
            (cx + 4.2 * u, by - 15.2 * u), (cx + 5.2 * u, by - 14.4 * u),
            (cx + 1.5 * u, by - 9.8 * u), (cx + 2.5 * u, by - 3.3 * u),
        ]
        pygame.draw.polygon(s, silver_bark, trunk)
        pygame.draw.polygon(s, silver_sh, [
            (cx, by - 3.4 * u), (cx + 2.4 * u, by - 3.3 * u),
            (cx + 1.4 * u, by - 9.8 * u), (cx + 0.6 * u, by - 14.5 * u), (cx, by - 14.5 * u),
        ])
        pygame.draw.polygon(s, INK, trunk, lw)

        for side in (-1, 1):
            st_pts = [
                (cx + side * 6.6 * u, by - 2.5 * u),
                (cx + side * 5.8 * u, by - 11.0 * u),
                (cx + side * 5.0 * u, by - 11.0 * u),
                (cx + side * 5.4 * u, by - 2.5 * u),
            ]
            pygame.draw.polygon(s, silver_bark if side < 0 else silver_sh, st_pts)
            pygame.draw.polygon(s, INK, st_pts, thin_lw)

        canopy_puffs = (
            (-6.4, 13.4, 3.8, 2.8, (192, 158, 82)),
            (6.4,  13.4, 3.8, 2.8, GOLD_SH),
            (-4.0, 17.0, 4.4, 3.2, GOLD_ACC),
            (4.0,  17.0, 4.4, 3.2, (186, 152, 76)),
            (-1.7, 20.2, 4.2, 3.0, GOLD_HI),
            (1.7,  20.0, 4.2, 3.0, GOLD_ACC),
            (0.0,  21.4, 4.0, 2.6, (232, 202, 122)),
        )
        for dx_p, cy_p, rx_p, ry_p, col_p in canopy_puffs:
            r_p = pygame.Rect(cx + (dx_p - rx_p) * u, by - (cy_p + ry_p) * u, rx_p * 2 * u, ry_p * 2 * u)
            pygame.draw.ellipse(s, col_p, r_p)
            pygame.draw.ellipse(s, (*INK[:3], 180), r_p, thin_lw)

        talan_base = [(cx - 3.8 * u, by - 12.2 * u), (cx + 3.8 * u, by - 12.2 * u),
                      (cx + 2.6 * u, by - 10.8 * u), (cx - 2.6 * u, by - 10.8 * u)]
        pygame.draw.polygon(s, PARCH_HI, talan_base)
        pygame.draw.polygon(s, INK, talan_base, thin_lw)
        _draw_faceted_rect(s, cx - 1.9 * u, by - 15.4 * u, 3.8 * u, 3.2 * u, PARCH_HI, STONE, INK, thin_lw, shade_frac=0.38)
        _draw_spire_roof(s, cx, by - 15.4 * u, 2.8 * u, 3.6 * u, (236, 230, 214), STONE, INK, thin_lw)
        pygame.draw.arc(s, PARCH_HI, pygame.Rect(cx + 2.5 * u, by - 13.6 * u, 4.0 * u, 3.0 * u), math.pi, 2 * math.pi, max(1, lw))
        pygame.draw.arc(s, PARCH_HI, pygame.Rect(cx - 6.5 * u, by - 13.6 * u, 4.0 * u, 3.0 * u), math.pi, 2 * math.pi, max(1, lw))
        for lx, ly in ((0.0, 14.0), (-5.2, 13.2), (5.2, 13.2)):
            pygame.draw.circle(s, (252, 240, 192), (int(cx + lx * u), int(by - ly * u)), max(1, int(0.85 * u)))

    elif kind == "elvenking_halls":
        # Thranduils Hallen: Waldhügel, Laub-/Nadelkronen, Elben-Höhlentor, Bogenbrücke & feine Flusswellen
        hill = [(cx - 11.2 * u, by - 1.0 * u), (cx - 8.0 * u, by - 9.4 * u), (cx, by - 13.4 * u),
                (cx + 8.0 * u, by - 9.4 * u), (cx + 11.2 * u, by - 1.0 * u)]
        pygame.draw.polygon(s, (102, 120, 86), hill)
        pygame.draw.polygon(s, (74, 90, 64), [(cx, by - 13.4 * u), (cx + 8.0 * u, by - 9.4 * u), (cx + 11.2 * u, by - 1.0 * u), (cx, by - 1.0 * u)])
        pygame.draw.polygon(s, INK, hill, lw)
        for tx, ty, tr, col in (
            (-6.0, 11.2, 3.8, (64, 94, 58)), (6.0, 11.2, 3.8, (54, 80, 50)),
            (-2.7, 14.8, 4.2, (186, 148, 72)), (2.9, 14.6, 4.0, (164, 126, 58)),
            (0.0, 17.0, 4.4, (74, 108, 66)),
        ):
            pygame.draw.circle(s, col, (int(cx + tx * u), int(by - ty * u)), max(2, int(tr * u)))
            pygame.draw.circle(s, INK, (int(cx + tx * u), int(by - ty * u)), max(2, int(tr * u)), thin_lw)
        gate_frame = [(cx - 4.3 * u, by - 2.4 * u), (cx - 3.7 * u, by - 9.0 * u), (cx, by - 11.4 * u),
                      (cx + 3.7 * u, by - 9.0 * u), (cx + 4.3 * u, by - 2.4 * u)]
        pygame.draw.polygon(s, PARCH_HI, gate_frame)
        pygame.draw.polygon(s, STONE, [(cx, by - 11.4 * u), (cx + 3.7 * u, by - 9.0 * u), (cx + 4.3 * u, by - 2.4 * u), (cx, by - 2.4 * u)])
        pygame.draw.polygon(s, INK, gate_frame, lw)
        _draw_pointed_arch(s, cx, by - 2.4 * u, 4.6 * u, 6.8 * u, (54, 40, 30), INK, thin_lw)
        pygame.draw.circle(s, (244, 214, 142), (int(cx), int(by - 5.4 * u)), max(1, int(1.25 * u)))
        _draw_wave_lines(s, cx, by, u, lw, span=9.4, y_offsets=(-0.1, 1.3))
        bridge = [(cx - 6.8 * u, by - 1.2 * u), (cx - 3.0 * u, by - 3.6 * u), (cx + 3.0 * u, by - 3.6 * u),
                  (cx + 6.8 * u, by - 1.2 * u), (cx + 6.8 * u, by - 0.3 * u), (cx - 6.8 * u, by - 0.3 * u)]
        pygame.draw.polygon(s, PARCH_HI, bridge)
        pygame.draw.polygon(s, STONE, [(cx, by - 3.6 * u), (cx + 3.0 * u, by - 3.6 * u), (cx + 6.8 * u, by - 1.2 * u),
                                       (cx + 6.8 * u, by - 0.3 * u), (cx, by - 0.3 * u)])
        pygame.draw.polygon(s, INK, bridge, thin_lw)

    elif kind == "grey_havens":
        # Graue Anfurten (Mithlond): weiße Elben-Hafenstadt mit schlanken Türmen, Kaimauern, Wellen & Schwanenschiff
        for sx0, sx1 in ((-11.4, -3.2), (3.2, 11.4)):
            _draw_faceted_rect(s, cx + sx0 * u, by - 5.6 * u, (sx1 - sx0) * u, 3.0 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.34)
        for dx, ht, bw, is_main in (
            (-9.0, 13.4, 2.8, False), (-6.0, 18.8, 3.4, True), (-3.7, 11.8, 2.3, False),
            (3.9, 12.2, 2.3, False),  (6.6, 17.0, 3.2, True),  (9.4, 12.6, 2.5, False),
        ):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - bw * 0.5 * u, by - ht * u, bw * u, (ht - 5.0) * u, PARCH_HI, STONE, INK, lw, shade_frac=0.38)
            sh = 4.6 if is_main else 3.4
            _draw_spire_roof(s, x0, by - ht * u, bw * 0.66 * u, sh * u, GONDOR_BLU, GONDOR_BLU_SH, INK, lw)
            if is_main:
                _draw_pointed_arch(s, x0, by - (ht - 5.2) * u, bw * 0.45 * u, 2.6 * u, GONDOR_BLU_SH, INK, thin_lw)
                pygame.draw.circle(s, (248, 228, 166), (int(x0), int(by - (ht + sh + 0.5) * u)), max(1, int(0.95 * u)))
        _draw_wave_lines(s, cx, by, u, lw, span=10.6, y_offsets=(-0.6, 1.0))
        hull = [(cx - 3.6 * u, by - 2.3 * u), (cx + 3.6 * u, by - 2.3 * u), (cx + 2.3 * u, by - 0.7 * u), (cx - 2.3 * u, by - 0.7 * u)]
        pygame.draw.polygon(s, PARCH_HI, hull)
        pygame.draw.polygon(s, STONE, [(cx, by - 2.3 * u), (cx + 3.6 * u, by - 2.3 * u), (cx + 2.3 * u, by - 0.7 * u), (cx, by - 0.7 * u)])
        pygame.draw.polygon(s, INK, hull, thin_lw)
        sail = [(cx - 0.3 * u, by - 12.2 * u), (cx + 3.0 * u, by - 6.4 * u), (cx - 0.3 * u, by - 2.6 * u)]
        pygame.draw.polygon(s, SNOW_HI, sail)
        pygame.draw.polygon(s, INK, sail, thin_lw)

    elif kind == "dol_amroth":
        # Dol Amroth: weiße Küsten-Schwanenburg mit Licht-/Schatten-Facetten, blauen Spitzdächern & Seemauer
        _draw_faceted_rect(s, cx - 8.2 * u, by - 6.8 * u, 16.4 * u, 6.8 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.34)
        _draw_crenellations(s, cx - 8.2 * u, by - 6.8 * u, 16.4 * u, 5, 1.3 * u, PARCH_HI, STONE, INK, lw)
        for dx, ht, bw in ((-5.8, 13.4, 2.9), (0.0, 18.6, 4.0), (5.8, 13.4, 2.9)):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - bw * 0.5 * u, by - ht * u, bw * u, (ht - 0.6) * u, PARCH_HI, STONE, INK, lw, shade_frac=0.38)
            _draw_spire_roof(s, x0, by - ht * u, bw * 0.68 * u, 4.2 * u, GONDOR_BLU, GONDOR_BLU_SH, INK, lw)
        _draw_pointed_arch(s, cx, by, 2.6 * u, 4.0 * u, GONDOR_BLU_SH, INK, thin_lw)
        _draw_banner(s, cx, by - 22.8 * u, 0.8 * u, 4.2 * u, 2.2 * u, GONDOR_BLU, INK, thin_lw)

    elif kind == "dol_guldur":
        # Dol Guldur: dunkler Felsberg mit schattierter Ruinenfestung & Spitzbogen
        pygame.draw.circle(s, (46, 36, 44, 64), (int(cx), int(by - 10.6 * u)), max(4, int(10.8 * u)))
        hill = [(cx - 11.0 * u, by), (cx - 6.6 * u, by - 8.0 * u), (cx + 6.6 * u, by - 8.0 * u), (cx + 11.0 * u, by)]
        pygame.draw.polygon(s, (94, 84, 80), hill)
        pygame.draw.polygon(s, (64, 56, 54), [(cx, by - 8.0 * u), (cx + 6.6 * u, by - 8.0 * u), (cx + 11.0 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK_DARK, hill, lw)
        ruin = [
            (cx - 6.6 * u, by - 7.6 * u), (cx - 6.0 * u, by - 16.8 * u), (cx - 3.5 * u, by - 13.4 * u),
            (cx - 1.7 * u, by - 21.8 * u), (cx + 1.3 * u, by - 20.2 * u), (cx + 2.5 * u, by - 14.6 * u),
            (cx + 5.6 * u, by - 17.6 * u), (cx + 6.6 * u, by - 7.6 * u),
        ]
        pygame.draw.polygon(s, DARK_IRON_LT, ruin)
        pygame.draw.polygon(s, DARK_IRON_SH, [
            (cx, by - 20.8 * u), (cx + 1.3 * u, by - 20.2 * u), (cx + 2.5 * u, by - 14.6 * u),
            (cx + 5.6 * u, by - 17.6 * u), (cx + 6.6 * u, by - 7.6 * u), (cx, by - 7.6 * u),
        ])
        pygame.draw.polygon(s, INK_DARK, ruin, lw)
        _draw_pointed_arch(s, cx, by - 7.6 * u, 3.0 * u, 4.8 * u, INK_DARK, (96, 86, 84), thin_lw)

    elif kind == "osgiliath":
        # Osgiliath: geborstene Kuppel, Ruinentürme, zerbrochene Anduin-Brücke & sanfte Flusswellen
        dome = pygame.Rect(cx - 4.6 * u, by - 16.6 * u, 9.2 * u, 9.2 * u)
        pygame.draw.arc(s, STONE_LT, dome, 0.35, math.pi - 0.15, max(2, int(2.6 * u)))
        pygame.draw.arc(s, STONE_SH, dome, 0.25, math.pi * 0.48, max(2, int(2.6 * u)))
        pygame.draw.arc(s, INK, dome, 0.25, math.pi - 0.15, lw)
        for sx, ht in ((-7.0, 13.0), (7.0, 12.0)):
            t = [(cx + (sx - 2.1) * u, by - 2.4 * u), (cx + (sx - 1.7) * u, by - ht * u),
                 (cx + (sx + 1.3) * u, by - (ht - 1.8) * u), (cx + (sx + 2.1) * u, by - 2.4 * u)]
            pygame.draw.polygon(s, STONE_LT, t)
            pygame.draw.polygon(s, STONE_SH, [(cx + sx * u, by - (ht - 0.9) * u), (cx + (sx + 1.3) * u, by - (ht - 1.8) * u),
                                              (cx + (sx + 2.1) * u, by - 2.4 * u), (cx + sx * u, by - 2.4 * u)])
            pygame.draw.polygon(s, INK, t, lw)
        _draw_wave_lines(s, cx, by, u, lw, span=10.0, y_offsets=(-0.2, 1.3))
        _draw_faceted_rect(s, cx - 9.0 * u, by - 6.4 * u, 7.2 * u, 4.0 * u, STONE, STONE_SH, INK, lw, shade_frac=0.35)
        _draw_faceted_rect(s, cx + 1.8 * u, by - 6.4 * u, 7.2 * u, 4.0 * u, STONE, STONE_SH, INK, lw, shade_frac=0.40)
        _draw_pointed_arch(s, cx - 5.4 * u, by - 2.4 * u, 2.8 * u, 2.6 * u, (94, 134, 158, 165), INK, thin_lw)
        _draw_pointed_arch(s, cx + 5.4 * u, by - 2.4 * u, 2.8 * u, 2.6 * u, (94, 134, 158, 165), INK, thin_lw)

    elif kind == "umbar":
        # Umbar: südliche Korsaren-Festung mit Ocker-Mauern, Zinnen, Kuppel & schwarzem Korsarensegel
        _draw_faceted_rect(s, cx - 8.4 * u, by - 7.8 * u, 13.4 * u, 7.8 * u, CORSAIR_OCHRE, CORSAIR_OCHRE_SH, INK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 8.4 * u, by - 7.8 * u, 13.4 * u, 4, 1.3 * u, CORSAIR_OCHRE, CORSAIR_OCHRE_SH, INK, lw)
        _draw_faceted_rect(s, cx - 6.0 * u, by - 14.8 * u, 7.4 * u, 7.2 * u, CORSAIR_OCHRE, CORSAIR_OCHRE_SH, INK, lw, shade_frac=0.38)
        dome = pygame.Rect(cx - 5.2 * u, by - 20.0 * u, 5.8 * u, 6.2 * u)
        pygame.draw.ellipse(s, (164, 82, 62), dome)
        pygame.draw.ellipse(s, (126, 60, 46), pygame.Rect(cx - 2.2 * u, by - 19.8 * u, 2.8 * u, 5.8 * u))
        pygame.draw.ellipse(s, INK, dome, lw)
        _draw_pointed_arch(s, cx - 2.3 * u, by, 2.6 * u, 4.0 * u, INK_DARK, INK, thin_lw)
        sail = [(cx + 5.8 * u, by - 12.6 * u), (cx + 9.6 * u, by - 2.8 * u), (cx + 4.4 * u, by - 2.8 * u)]
        pygame.draw.polygon(s, CORSAIR_SAIL, sail)
        pygame.draw.polygon(s, (64, 56, 58), [(cx + 5.8 * u, by - 12.6 * u), (cx + 6.8 * u, by - 2.8 * u), (cx + 4.4 * u, by - 2.8 * u)])
        pygame.draw.polygon(s, INK_DARK, sail, thin_lw)

    elif kind == "black_gate":
        # Morannon: Zwei schwarze Wachtürme + Eisentor dazwischen mit West-/Ost-Facetten & Zinnen
        _draw_faceted_rect(s, cx - 6.4 * u, by - 8.2 * u, 12.8 * u, 8.2 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 4.4 * u, by - 8.2 * u, 8.8 * u, 3, 1.3 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw)
        for sx in (-6.6, 6.6):
            _draw_faceted_rect(s, cx + (sx - 2.2) * u, by - 16.8 * u, 4.4 * u, 16.8 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw, shade_frac=0.40)
            _draw_spire_roof(s, cx + sx * u, by - 16.8 * u, 2.5 * u, 4.6 * u, DARK_IRON, INK_DARK, INK_DARK, lw)
        _draw_pointed_arch(s, cx, by, 5.0 * u, 6.4 * u, INK_DARK, (84, 74, 78), thin_lw)

    elif kind == "hobbit_hole":
        # Hobbingen: Sanfter salbeigrüner Hügel mit runder antikgoldener Hobbittür & Schornstein
        mound = pygame.Rect(cx - 9.6 * u, by - 11.6 * u, 19.2 * u, 15.8 * u)
        pygame.draw.ellipse(s, LEAF_GRN, mound)
        pygame.draw.ellipse(s, LEAF_GRN_SH, pygame.Rect(cx + 0.5 * u, by - 11.0 * u, 9.0 * u, 14.6 * u))
        pygame.draw.rect(s, (0, 0, 0, 0), pygame.Rect(0, by, w, h - by))
        _draw_base_shadow(s, cx, by, u)
        pygame.draw.arc(s, INK, mound, 0.0, math.pi, lw)
        pygame.draw.line(s, INK, (cx - 9.6 * u, by - 0.3 * u), (cx + 9.6 * u, by - 0.3 * u), lw)
        _draw_faceted_rect(s, cx + 2.5 * u, by - 15.2 * u, 2.6 * u, 5.0 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.4)
        pygame.draw.circle(s, GOLD_ACC, (int(cx), int(by - 4.3 * u)), max(2, int(3.4 * u)))
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.3 * u)), max(2, int(3.4 * u)), lw)
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.3 * u)), max(1, int(0.85 * u)))

    elif kind == "dwarven_gate":
        # Moria-Tore: Gehauenes Steintor im Felsbogen mit West-/Ost-Facetten & Antikgold-Spitzbogen
        arch = [(cx - 8.6 * u, by), (cx - 6.6 * u, by - 12.0 * u), (cx, by - 17.0 * u),
                (cx + 6.6 * u, by - 12.0 * u), (cx + 8.6 * u, by)]
        pygame.draw.polygon(s, STONE, arch)
        pygame.draw.polygon(s, STONE_SH, [(cx, by - 17.0 * u), (cx + 6.6 * u, by - 12.0 * u), (cx + 8.6 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, arch, lw)
        _draw_pointed_arch(s, cx, by, 7.0 * u, 9.6 * u, DARK_IRON, GOLD_ACC, lw)
        pygame.draw.line(s, GOLD_ACC, (cx, by - 9.6 * u), (cx, by - 1.5 * u), thin_lw)

    elif kind == "fortress":
        # Kleinere Festungen (Cirith Ungol, Cair Andros): Steinburg mit Zinnen, Bergfried & Spitzbogen
        _draw_faceted_rect(s, cx - 7.4 * u, by - 7.8 * u, 14.8 * u, 7.8 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.36)
        _draw_faceted_rect(s, cx - 3.5 * u, by - 16.4 * u, 7.0 * u, 16.4 * u, STONE, STONE_SH, INK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 3.5 * u, by - 16.4 * u, 7.0 * u, 3, 2.2 * u, STONE, STONE_SH, INK, lw)
        _draw_pointed_arch(s, cx, by, 2.6 * u, 4.4 * u, INK_DARK, INK, thin_lw)

    elif kind == "pillars":
        # Argonath: Zwei hohe Königsstatuen/Säulen mit West-/Ost-Facetten
        for sx in (-4.4, 4.4):
            _draw_faceted_rect(s, cx + (sx - 1.8) * u, by - 16.8 * u, 3.6 * u, 16.8 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.40)
            pygame.draw.circle(s, STONE_LT, (int(cx + sx * u), int(by - 18.6 * u)), max(2, int(2.0 * u)))
            pygame.draw.circle(s, INK, (int(cx + sx * u), int(by - 18.6 * u)), max(2, int(2.0 * u)), lw)

    elif kind == "ruin":
        # Dunharg / Erech / Amon Hen: Zerfallener Wachturm mit Licht-/Schatten-Facetten & Spitzbogen
        body = [(cx - 4.8 * u, by), (cx - 3.8 * u, by - 12.8 * u), (cx - 1.0 * u, by - 10.6 * u),
                (cx + 1.2 * u, by - 14.8 * u), (cx + 4.1 * u, by - 11.6 * u), (cx + 4.8 * u, by)]
        pygame.draw.polygon(s, STONE, body)
        pygame.draw.polygon(s, STONE_SH, [(cx, by - 12.8 * u), (cx + 1.2 * u, by - 14.8 * u),
                                          (cx + 4.1 * u, by - 11.6 * u), (cx + 4.8 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, body, lw)
        _draw_pointed_arch(s, cx, by, 2.4 * u, 4.4 * u, INK_DARK, INK, thin_lw)

    elif kind == "village_dot":
        # Kompaktes kartografisches Dorf-Quadrat / Giebelpunkt für Tier-3-Orte (Vorbild Puckett/Fonstad)
        sz = 8.4 * u
        rx = cx - sz * 0.5
        ry = by - sz * 0.85
        _draw_faceted_rect(s, rx, ry, sz, sz, PARCH_HI, STONE_SH, INK, max(2, lw + 1), shade_frac=0.35, border_radius=max(1, int(0.8 * u)))

    elif kind == "ford_mark":
        # Furt-/Brückenzeichen: zwei geschwungene parallele Stege quer über die Flussachse
        bar_w = max(2, lw + 1)
        for dy in (-2.2 * u, 1.4 * u):
            pts = [(cx - 6.8 * u, by - 4.0 * u + dy), (cx, by - 5.2 * u + dy), (cx + 6.8 * u, by - 4.0 * u + dy)]
            pygame.draw.lines(s, PARCH_HI, False, pts, bar_w + 2)
            pygame.draw.lines(s, INK, False, pts, bar_w)

    elif kind == "cave_arch":
        # Kleiner Felsbogen mit zartem Wasserfall-Strich (Henneth Annûn)
        arch = [(cx - 7.5 * u, by), (cx - 5.2 * u, by - 9.6 * u), (cx, by - 12.6 * u),
                (cx + 5.2 * u, by - 9.6 * u), (cx + 7.5 * u, by)]
        pygame.draw.polygon(s, STONE, arch)
        pygame.draw.polygon(s, STONE_SH, [(cx, by - 12.6 * u), (cx + 5.2 * u, by - 9.6 * u), (cx + 7.5 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, arch, max(1, lw))
        _draw_pointed_arch(s, cx, by, 5.2 * u, 7.2 * u, (24, 28, 30), INK, lw)
        pygame.draw.line(s, (186, 214, 228, 195), (cx, by - 11.4 * u), (cx, by + 0.5 * u), max(2, lw + 1))

    elif kind == "beacon_peak":
        # Scharfes Leuchtfeuer-Gipfeldreieck mit kleinem Glutpunkt
        tri = [(cx - 7.2 * u, by), (cx, by - 12.4 * u), (cx + 7.2 * u, by)]
        pygame.draw.polygon(s, STONE_LT, tri)
        pygame.draw.polygon(s, STONE_SH, [(cx, by - 12.4 * u), (cx + 7.2 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, tri, max(1, lw))
        pygame.draw.circle(s, EMBER, (int(cx), int(by - 13.0 * u)), max(2, int(1.6 * u)))
        pygame.draw.circle(s, LAVA_HI, (int(cx), int(by - 13.0 * u)), max(1, int(0.8 * u)))

    elif kind == "harbor_ship":
        # Kleines Gondor-/Elben-Segelschiff mit zarten Wasserlinien (Harlond, Forlond)
        _draw_wave_lines(s, cx, by, u, lw, span=8.0, y_offsets=(0.6,))
        hull = [(cx - 7.2 * u, by - 2.0 * u), (cx + 7.4 * u, by - 2.0 * u),
                (cx + 4.4 * u, by + 0.8 * u), (cx - 4.4 * u, by + 0.8 * u)]
        pygame.draw.polygon(s, CORSAIR_OCHRE, hull)
        pygame.draw.polygon(s, INK, hull, lw)
        pygame.draw.line(s, INK, (cx, by - 2.0 * u), (cx, by - 13.4 * u), lw)
        sail = [(cx, by - 12.4 * u), (cx + 5.8 * u, by - 5.2 * u), (cx - 0.6 * u, by - 3.6 * u)]
        pygame.draw.polygon(s, PARCH_HI, sail)
        pygame.draw.polygon(s, INK, sail, lw)

    else:
        # "town": Bree / Pelargir / Thal / Seestadt – gemütliche Giebelhäuser mit West-/Ost-Facetten
        for dx, hw, hh, r_lt, r_sh in (
            (-4.0, 5.6, 6.8, (164, 114, 78), (132, 88, 60)),
            (2.6, 6.2, 8.2, (150, 98, 70), (118, 74, 52)),
        ):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - hw * 0.5 * u, by - hh * u, hw * u, hh * u, PARCH_HI, STONE_SH, INK, lw, shade_frac=0.38)
            _draw_spire_roof(s, x0, by - hh * u, hw * 0.62 * u, 4.6 * u, r_lt, r_sh, INK, lw)
        _draw_pointed_arch(s, cx + 2.6 * u, by, 1.8 * u, 3.0 * u, INK_DARK, INK, thin_lw)

    return pygame.transform.smoothscale(s, (target_px, target_px))


def _render_lod_marker(kind, px=10):
    """Schlichter kartografischer Marker für mittleren Zoom (1.18x .. 1.55x) bevor volle Icons einblenden."""
    ss = 4
    w = px * ss
    s = pygame.Surface((w, w), pygame.SRCALPHA)
    cx = cy = w // 2
    u = w / 10.0
    lw = max(1, int(round(0.9 * u)))
    if kind in ("dark_tower", "black_gate", "morgul", "dol_guldur", "orthanc"):
        r = 3.2 * u
        pts = [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
        fill = DARK_IRON if kind != "morgul" else MORGUL_SH
        pygame.draw.polygon(s, fill, pts)
        pygame.draw.polygon(s, INK_DARK, pts, lw)
    elif kind in ("white_city", "helms_deep", "golden_hall", "dol_amroth", "rivendell", "lothlorien", "elvenking_halls", "grey_havens", "osgiliath", "umbar"):
        r = 2.9 * u
        rect = pygame.Rect(cx - r, cy - r, 2 * r, 2 * r)
        fill = PARCH_HI if kind in ("white_city", "rivendell", "grey_havens") else STONE
        pygame.draw.rect(s, fill, rect, border_radius=max(1, int(0.6 * u)))
        pygame.draw.rect(s, INK, rect, lw, border_radius=max(1, int(0.6 * u)))
    else:
        r = 2.4 * u
        pygame.draw.rect(s, STONE_LT, pygame.Rect(cx - r, cy - r, 2 * r, 2 * r))
        pygame.draw.rect(s, INK, pygame.Rect(cx - r, cy - r, 2 * r, 2 * r), lw)
    return pygame.transform.smoothscale(s, (px, px))


def _norm_label_key(s):
    return (s or "").strip().lower().replace("ó", "o").replace("û", "u").replace("ú", "u").replace("á", "a").replace("é", "e").replace("í", "i")


def dark_tower_crown_world_1x():
    """Weltkoordinaten (x_1x, y_1x) genau zwischen den Doppelhörnern Barad-dûrs."""
    return (
        BARAD_DUR_POS_1X[0],
        BARAD_DUR_POS_1X[1] - BARAD_DUR_SIZE_1X[1] * (BARAD_DUR_ANCHOR_Y - BARAD_DUR_CROWN_Y_FRAC),
    )


class CityIcons:
    """Zeichnet handgezeichnete Städte-, Festungs- & Berg-Wahrzeichen-Icons je nach Zoomstufe & Tag."""

    TIER0_ZOOM = 0.85
    TIER1_MARKER_ZOOM = 1.18
    TIER1_ZOOM = 1.55
    TIER2_ZOOM = 2.05
    TIER3_ZOOM = 2.70

    def __init__(self):
        self._sprites = {}
        self._lod_markers = {}
        self._barad_dur_base = {}
        self._barad_dur_scaled = {}
        self._stil_cfg = _load_stil_city_cfg()
        self._font = None
        self._font_minor = None
        self._font_small = None
        self._caption_cache = {}
        self._pending_labels = []
        self._icon_rects = []
        self.last_icon_rects = []
        self.last_placed_rects = []
        self.last_drawn_labels = []
        self.last_zoom = 1.0
        # Alle Stadt-/Festungs-Sprites einmalig vorwärmen -> kein Einzelbild-Spike beim Zoomen
        seen = set()
        for city in CITIES:
            kind = city["kind"]
            if kind == "label_only":
                continue
            tier = city["tier"]
            if tier == 1 and kind not in self._lod_markers:
                self._lod_markers[kind] = _render_lod_marker(kind, 10)
            if tier == 3:
                for px in (10, 12, 14):
                    if (kind, px) not in seen:
                        seen.add((kind, px))
                        self._sprites[(kind, px)] = _render_icon_sprite(kind, px)
            else:
                min_px = self._icon_px(0.85, city["size"], tier=tier, kind=kind)
                max_px = self._icon_px(5.0, city["size"], tier=tier, kind=kind)
                for px in range(min_px, max_px + 1, 2):
                    if (kind, px) not in seen:
                        seen.add((kind, px))
                        self._sprites[(kind, px)] = _render_icon_sprite(kind, px)

    def _get_barad_dur_base(self, map_style="papier"):
        st = map_style if map_style in ("papier", "farbe", "nacht") else "papier"
        if st in self._barad_dur_base:
            return self._barad_dur_base[st]
        path = os.path.join(_BASE_DIR, "assets", "karte_stil", f"barad_dur_{st}.png")
        if not os.path.isfile(path):
            self._barad_dur_base[st] = None
            return None
        sp = pygame.image.load(path)
        if pygame.display.get_surface() is not None:
            sp = sp.convert_alpha()
        self._barad_dur_base[st] = sp
        return sp

    def draw_barad_dur_world(self, surf, view, base_w, base_h, map_w, map_h, day, map_style="papier", fast_zoom=False):
        """Zeichnet Barad-dûr weltkoordinatentreu direkt im Kartenstil (unter Routen & Siegeln;
        verschwindet ab Tag 185,85 beim Fall Saurons vollständig)."""
        if float(day) > RING_FALL_DAY:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        base = self._get_barad_dur_base(map_style)
        if base is None:
            return
        sx = (BARAD_DUR_POS_1X[0] / DATA_W * base_w - vx) / vw * map_w
        sy = (BARAD_DUR_POS_1X[1] / DATA_H * base_h - vy) / vh * map_h
        tw_f = (BARAD_DUR_SIZE_1X[0] / DATA_W * base_w) / vw * map_w
        th_f = (BARAD_DUR_SIZE_1X[1] / DATA_H * base_h) / vh * map_h
        tw = max(4, int(round(tw_f / 2.0)) * 2)
        th = max(4, int(round(th_f / 2.0)) * 2)
        ix = int(round(sx - tw * 0.5))
        iy = int(round(sy - th * BARAD_DUR_ANCHOR_Y))
        if ix + tw < -8 or ix > map_w + 8 or iy + th < -8 or iy > map_h + 8:
            return

        ck = (map_style, tw, th)
        sp = self._barad_dur_scaled.get(ck)
        if sp is None:
            if fast_zoom:
                sp = pygame.transform.scale(base, (tw, th))
            else:
                if len(self._barad_dur_scaled) > 32:
                    self._barad_dur_scaled.clear()
                sp = pygame.transform.smoothscale(base, (tw, th))
                if pygame.display.get_surface() is not None:
                    sp = sp.convert_alpha()
                self._barad_dur_scaled[ck] = sp
        surf.blit(sp, (ix, iy))

    def _icon_px(self, zoom, city_size, tier=1, kind=None):
        if tier == 3:
            base_px = max(10.0, min(14.0, 9.5 + max(0.0, float(zoom) - 2.65) * 2.5))
            return max(10, min(14, int(round(base_px * float(city_size) / 2.0)) * 2))
        # Kontinuierliche Zoom-Skalierung: bei 1.55x kompakt (~14-18 px), erst im Detail-Zoom groß
        base_px = max(14.0, min(36.0, 13.5 + max(0.0, float(zoom) - 1.35) * 6.5))
        return max(14, min(42, int(round(base_px * float(city_size) / 2.0)) * 2))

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

    def _get_caption(self, text, map_style="papier", small=False, is_major=True, on_dark=False):
        is_night = (map_style == "nacht")
        tier_mode = "village" if small else ("major" if is_major else "minor")
        on_dark_eff = bool(on_dark and map_style in ("farbe", "papier"))
        key = (text, map_style, tier_mode, on_dark_eff)
        sp = self._caption_cache.get(key)
        if sp is not None:
            return sp
        scfg = self._stil_cfg
        st_pal = (scfg.get("styles") or {}).get(map_style, {})
        if tier_mode == "village":
            size_px = scfg["village_px"]
            face = "regular"
            fg_col = tuple(st_pal.get("on_dark_fg" if on_dark_eff else "stadt_fg", [244, 234, 206] if on_dark_eff else ([218, 208, 186] if is_night else [46, 32, 20])))
            hl_col = tuple(st_pal.get("on_dark_halo" if on_dark_eff else "stadt_halo", [36, 28, 22] if on_dark_eff else ([18, 16, 14] if is_night else [220, 206, 178])))
            halo_a = 180 if (is_night or on_dark_eff) else 145
        elif tier_mode == "minor":
            size_px = scfg["minor_px"]
            face = "regular"
            fg_col = tuple(st_pal.get("on_dark_fg" if on_dark_eff else "stadt_fg", [244, 234, 206] if on_dark_eff else ([228, 218, 194] if is_night else [42, 28, 18])))
            hl_col = tuple(st_pal.get("on_dark_halo" if on_dark_eff else "stadt_halo", [36, 28, 22] if on_dark_eff else ([18, 16, 14] if is_night else [220, 206, 178])))
            halo_a = 185 if (is_night or on_dark_eff) else 155
        else:
            size_px = scfg["major_px"]
            face = "bold"
            fg_col = tuple(st_pal.get("on_dark_fg" if on_dark_eff else "stadt_fg", [244, 234, 206] if on_dark_eff else ([236, 226, 202] if is_night else [36, 24, 14])))
            hl_col = tuple(st_pal.get("on_dark_halo" if on_dark_eff else "stadt_halo", [36, 28, 22] if on_dark_eff else ([18, 16, 14] if is_night else [220, 206, 178])))
            halo_a = 195 if (is_night or on_dark_eff) else 165

        surf = render_label(
            text,
            size_px,
            face=face,
            fg=fg_col[:3],
            halo=hl_col[:3],
            halo_r=2,
            halo_a=halo_a,
            fg_a=252,
        )
        if surf is None:
            if self._font is None:
                self._font = pygame.font.SysFont("Palatino,Georgia,serif", scfg["major_px"], bold=True)
            surf = self._font.render(text, True, fg_col)
        if pygame.display.get_surface() is not None:
            surf = surf.convert_alpha()
        self._caption_cache[key] = surf
        return surf

    def draw(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", skip_names=None, day=0.0, draw_labels=True, map_style="papier", fast_zoom=False):
        """Zeichnet alle sichtbaren Stadt-, Festungs- & Wahrzeichen-Icons inkl. sauberer DE/EN-Beschriftung.
        Vierstufiges LOD:
          - 1.18x .. 1.55x: schlichte kartografische Klein-Marker für Hauptstädte (Label ab 1.45x)
          - ab 1.55x: volle 4x-Architektur-Icons für Hauptstädte (tier 1)
          - ab 2.05x: sekundäre Städte & Festungen (tier 2)
          - ab 2.70x: Dörfer, Furten, Häfen & Leuchtfeuer-Gipfel (tier 3)
        """
        self._pending_labels.clear()
        self._icon_rects.clear()
        self.last_placed_rects = []
        self.last_zoom = float(zoom)
        if zoom < self.TIER0_ZOOM:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        skip_norm = {_norm_label_key(n) for n in skip_names} if skip_names else None
        post_fall = float(day) > RING_FALL_DAY

        mordor_shadow_papier = (map_style == "papier" and 170.0 <= float(day) <= 185.0)
        overview_1x_cities = {
            "Hobbingen", "Bree", "Bruchtal", "Caras Galadhon",
            "Isengart", "Edoras", "Helms Klamm", "Minas Tirith",
            "Minas Morgul", "Barad-dûr", "Schicksalsberg", "Moria-Westtor",
        }
        for city in CITIES:
            if post_fall and city.get("vanish_after_fall"):
                continue
            tier = city["tier"]
            if fast_zoom and tier >= 3:
                continue
            kind = city["kind"]
            lpos = city.get("label_pos")
            c_de = city.get("de", "")
            is_1x_station = (c_de in overview_1x_cities)
            on_dark_city = (
                (map_style == "farbe" and c_de in ("Barad-dûr", "Schicksalsberg", "Minas Morgul", "Cirith Ungol", "Durthang", "Dol Guldur"))
                or (mordor_shadow_papier and c_de in ("Barad-dûr", "Schicksalsberg", "Minas Morgul", "Cirith Ungol", "Durthang", "Cair Andros", "Osgiliath"))
            )

            if tier == 1 and kind != "label_only" and zoom < self.TIER1_ZOOM:
                if zoom < self.TIER1_MARKER_ZOOM:
                    continue
                bx = city["x"] / DATA_W * base_w
                by = city["y"] / DATA_H * base_h
                sx = int(round((bx - vx) / vw * map_w))
                sy = int(round((by - vy) / vh * map_h))
                if sx < -24 or sx > map_w + 24 or sy < -24 or sy > map_h + 24:
                    continue
                m_fade = min(1.0, (zoom - self.TIER1_MARKER_ZOOM) / 0.18)
                sp_m = self._lod_markers.get(kind)
                if sp_m is None:
                    sp_m = self._lod_markers[kind] = _render_lod_marker(kind, 10)
                ix = sx - sp_m.get_width() // 2
                iy = sy - sp_m.get_height() // 2
                self._icon_rects.append(pygame.Rect(ix, iy, sp_m.get_width(), sp_m.get_height()))
                if m_fade < 0.99:
                    sp2 = sp_m.copy()
                    sp2.set_alpha(int(232 * m_fade))
                    surf.blit(sp2, (ix, iy))
                else:
                    surf.blit(sp_m, (ix, iy))
                if zoom >= 1.45:
                    name = city["en"] if lang == "en" else c_de
                    if not (skip_norm and _norm_label_key(name) in skip_norm):
                        lbl_fade = min(1.0, (zoom - 1.45) / 0.25)
                        maj = (c_de in self._stil_cfg["major_cities"]) or (city.get("en") in self._stil_cfg["major_cities"])
                        self._pending_labels.append((tier, sx, sy, name, kind, lbl_fade, 10, lpos, maj, on_dark_city))
                continue

            if tier == 0:
                t_min = self.TIER0_ZOOM
            elif tier == 1:
                if kind == "label_only":
                    t_min = 0.92 if is_1x_station else 1.45
                else:
                    t_min = self.TIER1_ZOOM
            elif tier == 2:
                t_min = 0.92 if (kind == "label_only" and is_1x_station) else self.TIER2_ZOOM
            else:
                t_min = self.TIER3_ZOOM
            if zoom < t_min:
                continue

            bx = city["x"] / DATA_W * base_w
            by = city["y"] / DATA_H * base_h
            sx = int(round((bx - vx) / vw * map_w))
            sy = int(round((by - vy) / vh * map_h))
            if sx < -76 or sx > map_w + 76 or sy < -76 or sy > map_h + 76:
                continue

            fade = 1.0 if (is_1x_station and zoom >= 0.98) else min(1.0, (zoom - t_min) / 0.25)
            px = 0
            if kind != "label_only":
                px = self._icon_px(zoom, city["size"], tier=tier, kind=kind)
                sp = self._get_sprite(kind, px)
                ix = sx - px // 2
                iy = sy - int(px * 0.80)
                self._icon_rects.append(pygame.Rect(ix, iy, px, px))
                if fade < 0.99:
                    sp2 = sp.copy()
                    sp2.set_alpha(int(242 * fade))
                    surf.blit(sp2, (ix, iy))
                else:
                    surf.blit(sp, (ix, iy))
            else:
                if zoom < 1.35:
                    anchor_r = 6
                    # Dezenter kartografischer Stationspunkt bei 1.0x Übersicht
                    dot_col = (224, 210, 178) if map_style == "nacht" else (64, 46, 30)
                    rim_col = (24, 20, 16) if map_style == "nacht" else (238, 228, 204)
                    pygame.draw.circle(surf, rim_col, (sx, sy), 4)
                    pygame.draw.circle(surf, dot_col, (sx, sy), 2)
                    self._icon_rects.append(pygame.Rect(sx - 5, sy - 5, 10, 10))
                else:
                    anchor_r = max(12, int(round(zoom * 8.0))) if tier == 1 else max(9, int(round(zoom * 5.2)))
                    self._icon_rects.append(pygame.Rect(sx - anchor_r, sy - int(anchor_r * 1.3), anchor_r * 2, int(anchor_r * 1.5)))
                px = anchor_r

            name = city["en"] if lang == "en" else c_de
            if skip_norm and _norm_label_key(name) in skip_norm:
                continue
            maj = (c_de in self._stil_cfg["major_cities"]) or (city.get("en") in self._stil_cfg["major_cities"])
            is_small_eff = (tier == 3) or (zoom < 1.35)
            self._pending_labels.append((3 if is_small_eff else tier, sx, sy, name, kind, fade, px, lpos, maj and zoom >= 1.35, on_dark_city))

        self.last_icon_rects = list(self._icon_rects)
        if draw_labels:
            self.draw_labels(surf, map_w, map_h, map_style=map_style, fast_zoom=fast_zoom)

    def draw_labels(self, surf, map_w, map_h, map_style="papier", avoid_rects=None, fast_zoom=False):
        """Zeichnet die zuvor in draw() gesammelten Ortsnamen mit 8-fach-Kollisionsvermeidung über Routen."""
        self.last_icon_rects = list(self._icon_rects)
        self.last_placed_rects = list(self._icon_rects)
        self.last_drawn_labels = []
        if not self._pending_labels:
            return
        placed = list(avoid_rects) if avoid_rects else []
        placed.extend(self._icon_rects)
        city_placed = []
        bounds = pygame.Rect(6, 6, max(0, map_w - 12), max(0, map_h - 12))
        ordered = sorted(self._pending_labels, key=lambda item: (item[0], 0 if item[8] else 1))
        zoom_cap_builds = 0
        max_zoom_cap_builds = 4

        def _fit_city_box(r, max_shift=22):
            dx = 0
            dy = 0
            if r.left < bounds.left:
                dx = bounds.left - r.left
            elif r.right > bounds.right:
                dx = bounds.right - r.right
            if r.top < bounds.top:
                dy = bounds.top - r.top
            elif r.bottom > bounds.bottom:
                dy = bounds.bottom - r.bottom
            if abs(dx) > max_shift or abs(dy) > max_shift:
                return None
            r2 = r.move(dx, dy)
            if (
                bounds.contains(r2)
                and not (r2.left < 275 and r2.top < 72)
                and not (r2.top < 56 and r2.right > map_w - 390)
            ):
                return r2
            return None

        for tier, sx, sy, name, kind, fade, px, lpos, is_major, on_dark in ordered:
            is_small = (tier == 3)
            tier_mode = "village" if is_small else ("major" if is_major else "minor")
            on_dark_eff = bool(on_dark and map_style in ("farbe", "papier"))
            was_cached = (name, map_style, tier_mode, on_dark_eff) in self._caption_cache
            if fast_zoom and not was_cached:
                if zoom_cap_builds >= max_zoom_cap_builds:
                    continue
                zoom_cap_builds += 1
            cap = self._get_caption(name, map_style=map_style, small=is_small, is_major=is_major, on_dark=on_dark)
            if kind == "label_only":
                hw = max(8, px)
                top_y = sy - int(hw * 1.45)
                bot_y = sy + max(4, hw // 3)
                mid_y = sy - max(4, hw // 2)
                named_cands = {
                    "bottom":       cap.get_rect(midtop=(sx, bot_y)),
                    "top":          cap.get_rect(midbottom=(sx, top_y)),
                    "right":        cap.get_rect(midleft=(sx + hw + 3, mid_y)),
                    "left":         cap.get_rect(midright=(sx - hw - 3, mid_y)),
                    "bottom-right": cap.get_rect(topleft=(sx + max(4, hw // 2), bot_y - 1)),
                    "bottom-left":  cap.get_rect(topright=(sx - max(4, hw // 2), bot_y - 1)),
                    "top-right":    cap.get_rect(bottomleft=(sx + max(4, hw // 2), top_y + 1)),
                    "top-left":     cap.get_rect(bottomright=(sx - max(4, hw // 2), top_y + 1)),
                }
            elif px <= 14:
                off_x = max(7, px // 2 + 2)
                top_y = sy - max(9, int(px * 0.80) + 1)
                bot_y = sy + 3
                named_cands = {
                    "bottom":       cap.get_rect(midtop=(sx, bot_y)),
                    "top":          cap.get_rect(midbottom=(sx, top_y)),
                    "right":        cap.get_rect(midleft=(sx + off_x, sy - 4)),
                    "left":         cap.get_rect(midright=(sx - off_x, sy - 4)),
                    "bottom-right": cap.get_rect(topleft=(sx + max(4, px // 3), bot_y)),
                    "bottom-left":  cap.get_rect(topright=(sx - max(4, px // 3), bot_y)),
                    "top-right":    cap.get_rect(bottomleft=(sx + max(4, px // 3), top_y)),
                    "top-left":     cap.get_rect(bottomright=(sx - max(4, px // 3), top_y)),
                }
            else:
                off_x = max(10, px // 2 + 3)
                top_y = sy - max(12, int(px * 0.80) + 2)
                bot_y = sy + 5
                named_cands = {
                    "bottom":       cap.get_rect(midtop=(sx, bot_y)),
                    "top":          cap.get_rect(midbottom=(sx, top_y)),
                    "right":        cap.get_rect(midleft=(sx + off_x, sy - 5)),
                    "left":         cap.get_rect(midright=(sx - off_x, sy - 5)),
                    "bottom-right": cap.get_rect(topleft=(sx + max(6, px // 3), bot_y)),
                    "bottom-left":  cap.get_rect(topright=(sx - max(6, px // 3), bot_y)),
                    "top-right":    cap.get_rect(bottomleft=(sx + max(6, px // 3), top_y)),
                    "top-left":     cap.get_rect(bottomright=(sx - max(6, px // 3), top_y)),
                }

            order_keys = ["bottom", "top", "right", "left", "bottom-right", "bottom-left", "top-right", "top-left"]
            if lpos in named_cands:
                order_keys.remove(lpos)
                order_keys.insert(0, lpos)
            candidates = [named_cands[k] for k in order_keys]
            # Zweiter äußerer Ausweich-Ring rund um Siegel, Schlachtmarker & andere Städte
            ring2_deltas = {
                "bottom": (0, 14), "top": (0, -14), "right": (16, 0), "left": (-16, 0),
                "bottom-right": (12, 12), "bottom-left": (-12, 12), "top-right": (12, -12), "top-left": (-12, -12),
            }
            for k in order_keys:
                dx2, dy2 = ring2_deltas[k]
                candidates.append(named_cands[k].move(dx2, dy2))
            for k in ("bottom", "top", "right", "left"):
                dx2, dy2 = ring2_deltas[k]
                candidates.append(named_cands[k].move(dx2 * 2, dy2 * 2))

            chosen = None
            for crect in candidates:
                fit = _fit_city_box(crect)
                if fit is not None and fit.collidelist(placed) < 0:
                    chosen = fit
                    break
            if chosen is None:
                continue

            placed.append(chosen)
            city_placed.append(chosen)
            self.last_placed_rects.append(chosen.inflate(4, 2))
            is_night = (map_style == "nacht")
            if is_small:
                fg_col = (218, 208, 186) if is_night else (46, 32, 20)
            else:
                fg_col = (236, 226, 202) if is_night else (36, 24, 14)
            self.last_drawn_labels.append({
                "text": name,
                "rect": pygame.Rect(chosen),
                "typ": "city",
                "tier": tier,
                "color": fg_col,
                "fade": fade,
            })
            alpha_max = 224 if tier == 3 else 235
            if fade < 0.99 or tier == 3:
                cap2 = cap.copy()
                cap2.set_alpha(int(alpha_max * fade))
                surf.blit(cap2, chosen.topleft)
            else:
                surf.blit(cap, chosen.topleft)
