"""
Handgezeichnete Tolkien-Städte-, Festungs- und Wahrzeichen-Icons für die eigene Karte.

Erscheinen stufenweise je nach Zoomstufe (Regionen-Stufe >= 1.55x für große Städte
und Festungen, Detail-Stufe >= 2.25x für kleinere Orte & Wahrzeichen).
Alle Icons werden einmalig bei 3x-Übersampling weich anti-aliased in Sepia-Tinte
und Pergament-Akzenten gerendert (rein pygame, kein Pillow/numpy nötig).
"""

import math
import pygame

DATA_W = 8192.0
DATA_H = 5632.0

INK = (44, 30, 20)
INK_DARK = (28, 20, 16)
PARCH_HI = (248, 240, 218)
STONE = (224, 214, 192)
STONE_SH = (168, 154, 132)
GOLD_ACC = (196, 150, 62)
DARK_IRON = (62, 54, 58)
EMBER = (206, 78, 38)
LEAF_GRN = (98, 128, 76)
MORGUL_GLOW = (158, 188, 146)

# Kuratierte Städte, Festungen & Wahrzeichen (x, y in 1x-Datenkoordinaten 8192 x 5632)
# tier=1 -> sichtbar ab Regionen-Zoom (1.55x), tier=2 -> sichtbar ab Detail-Zoom (2.25x)
CITIES = [
    # --- Große Hauptstädte & Festungen (tier 1: ab ~1.55x) ---
    {"de": "Minas Tirith",   "en": "Minas Tirith",   "x": 4106.1, "y": 1882.9, "kind": "white_city",   "tier": 1, "size": 1.15},
    {"de": "Barad-dûr",      "en": "Barad-dûr",      "x": 4342.2, "y": 1801.4, "kind": "dark_tower",   "tier": 1, "size": 1.15},
    {"de": "Isengart",       "en": "Isengard",       "x": 3528.9, "y": 1534.3, "kind": "orthanc",      "tier": 1, "size": 1.10},
    {"de": "Edoras",         "en": "Edoras",         "x": 3680.8, "y": 1703.2, "kind": "golden_hall",  "tier": 1, "size": 1.05},
    {"de": "Helms Klamm",    "en": "Helm's Deep",    "x": 3569.0, "y": 1650.7, "kind": "fortress",     "tier": 1, "size": 1.00},
    {"de": "Bruchtal",       "en": "Rivendell",      "x": 3648.7, "y": 1063.7, "kind": "elven_haven",  "tier": 1, "size": 1.05},
    {"de": "Caras Galadhon", "en": "Caras Galadhon", "x": 3822.0, "y": 1340.6, "kind": "elven_haven",  "tier": 1, "size": 1.00},
    {"de": "Hobbingen",      "en": "Hobbiton",       "x": 2986.1, "y": 1030.8, "kind": "hobbit_hole",  "tier": 1, "size": 1.00},
    {"de": "Bree",           "en": "Bree",           "x": 3205.2, "y": 1052.8, "kind": "town",         "tier": 1, "size": 0.96},
    {"de": "Graue Anfurten", "en": "Grey Havens",    "x": 2726.0, "y": 1025.0, "kind": "elven_haven",  "tier": 1, "size": 1.02},
    {"de": "Schwarzes Tor",  "en": "Black Gate",     "x": 4215.6, "y": 1710.1, "kind": "black_gate",   "tier": 1, "size": 1.05},
    {"de": "Pelargir",       "en": "Pelargir",       "x": 4027.0, "y": 2057.0, "kind": "town",         "tier": 1, "size": 1.00},
    {"de": "Erebor",         "en": "Erebor",         "x": 4334.9, "y": 880.7,  "kind": "dwarven_gate", "tier": 1, "size": 1.08},
    {"de": "Dol Guldur",     "en": "Dol Guldur",     "x": 4031.6, "y": 1328.7, "kind": "fortress",     "tier": 1, "size": 1.02},
    {"de": "Dol Amroth",     "en": "Dol Amroth",     "x": 3626.1, "y": 2045.3, "kind": "white_city",   "tier": 1, "size": 0.96},
    {"de": "Umbar",          "en": "Umbar",          "x": 3792.6, "y": 2655.7, "kind": "fortress",     "tier": 1, "size": 1.00},

    # --- Kleinere Orte, Pässe & Wahrzeichen (tier 2: ab Detail-Zoom ~2.25x) ---
    {"de": "Wetterspitze",   "en": "Weathertop",     "x": 3330.0, "y": 1050.0, "kind": "ruin",         "tier": 2, "size": 0.92},
    {"de": "Osgiliath",      "en": "Osgiliath",      "x": 4131.0, "y": 1877.0, "kind": "ruin",         "tier": 2, "size": 0.94},
    {"de": "Minas Morgul",   "en": "Minas Morgul",   "x": 4205.0, "y": 1854.0, "kind": "morgul",       "tier": 2, "size": 0.98},
    {"de": "Cirith Ungol",   "en": "Cirith Ungol",   "x": 4234.0, "y": 1849.0, "kind": "fortress",     "tier": 2, "size": 0.86},
    {"de": "Dunharg",        "en": "Dunharrow",      "x": 3677.0, "y": 1734.0, "kind": "ruin",         "tier": 2, "size": 0.88},
    {"de": "Erech",          "en": "Erech",          "x": 3664.3, "y": 1794.1, "kind": "ruin",         "tier": 2, "size": 0.88},
    {"de": "Argonath",       "en": "Argonath",       "x": 4046.0, "y": 1609.2, "kind": "pillars",      "tier": 2, "size": 0.92},
    {"de": "Amon Hen",       "en": "Amon Hen",       "x": 4018.0, "y": 1649.0, "kind": "ruin",         "tier": 2, "size": 0.88},
    {"de": "Cair Andros",    "en": "Cair Andros",    "x": 4130.0, "y": 1810.6, "kind": "fortress",     "tier": 2, "size": 0.86},
    {"de": "Thal",           "en": "Dale",           "x": 4339.7, "y": 894.0,  "kind": "town",         "tier": 2, "size": 0.92},
    {"de": "Seestadt",       "en": "Lake-town",      "x": 4348.8, "y": 965.9,  "kind": "town",         "tier": 2, "size": 0.90},
    {"de": "Tharbad",        "en": "Tharbad",        "x": 3293.1, "y": 1310.9, "kind": "ruin",         "tier": 2, "size": 0.88},
    {"de": "Moria-Westtor",  "en": "West Gate",      "x": 3626.0, "y": 1309.5, "kind": "dwarven_gate", "tier": 2, "size": 0.90},
    {"de": "Moria-Osttor",   "en": "East Gate",      "x": 3697.5, "y": 1301.5, "kind": "dwarven_gate", "tier": 2, "size": 0.90},
]


def _render_icon_sprite(kind, target_px=26):
    """Zeichnet ein feines handgezeichnetes Stadt-/Festungs-Miniaturicon (3x Supersampling)."""
    ss = 3
    w = target_px * ss
    h = target_px * ss
    s = pygame.Surface((w, h), pygame.SRCALPHA)
    cx, by = w // 2, int(h * 0.84)
    u = target_px * ss / 26.0  # Einheitsmaß (1u = 1 Zielpixel)
    lw = max(2, int(round(1.35 * u)))

    # Zarter Pergament-Schatten / Sockel für klare Lesbarkeit über jedem Gelände
    pygame.draw.ellipse(s, (242, 232, 206, 175), pygame.Rect(cx - 10 * u, by - 4 * u, 20 * u, 7.5 * u))

    if kind == "white_city":
        # Gestufte Weiße Stadt mit Zitadellenturm (Minas Tirith / Dol Amroth)
        # Unterste Mauerstufe
        r1 = pygame.Rect(cx - 8.5 * u, by - 5 * u, 17 * u, 5 * u)
        r2 = pygame.Rect(cx - 6.0 * u, by - 9.5 * u, 12 * u, 5 * u)
        r3 = pygame.Rect(cx - 3.6 * u, by - 13.5 * u, 7.2 * u, 4.5 * u)
        for rect in (r1, r2, r3):
            pygame.draw.rect(s, PARCH_HI, rect, border_radius=int(u))
            pygame.draw.rect(s, INK, rect, lw, border_radius=int(u))
        # Turm Ecthelions in der Mitte
        tw = pygame.Rect(cx - 1.6 * u, by - 20.5 * u, 3.2 * u, 7.5 * u)
        pygame.draw.rect(s, PARCH_HI, tw)
        pygame.draw.rect(s, INK, tw, lw)
        spire = [(cx - 2.1 * u, by - 20.5 * u), (cx, by - 24.5 * u), (cx + 2.1 * u, by - 20.5 * u)]
        pygame.draw.polygon(s, GOLD_ACC, spire)
        pygame.draw.polygon(s, INK, spire, lw)
        # Kleines Tor
        pygame.draw.rect(s, INK, pygame.Rect(cx - 1.1 * u, by - 3.2 * u, 2.2 * u, 3.2 * u))

    elif kind == "dark_tower":
        # Barad-dûr: gezackter schwarzer Turm mit Hörnern und glühendem Auge
        base = [(cx - 7 * u, by), (cx - 4.5 * u, by - 11 * u), (cx + 4.5 * u, by - 11 * u), (cx + 7 * u, by)]
        pygame.draw.polygon(s, DARK_IRON, base)
        pygame.draw.polygon(s, INK_DARK, base, lw)
        shaft = [(cx - 3.2 * u, by - 10 * u), (cx - 2.2 * u, by - 19 * u),
                 (cx + 2.2 * u, by - 19 * u), (cx + 3.2 * u, by - 10 * u)]
        pygame.draw.polygon(s, DARK_IRON, shaft)
        pygame.draw.polygon(s, INK_DARK, shaft, lw)
        # Zwei Hörner oben
        lh = [(cx - 2.4 * u, by - 18.5 * u), (cx - 3.6 * u, by - 24 * u), (cx - 0.9 * u, by - 20 * u)]
        rh = [(cx + 2.4 * u, by - 18.5 * u), (cx + 3.6 * u, by - 24 * u), (cx + 0.9 * u, by - 20 * u)]
        for horn in (lh, rh):
            pygame.draw.polygon(s, INK_DARK, horn)
        # Dezentes glühendes Auge
        pygame.draw.circle(s, EMBER, (int(cx), int(by - 21.4 * u)), max(2, int(1.6 * u)))
        pygame.draw.circle(s, (248, 210, 110), (int(cx), int(by - 21.4 * u)), max(1, int(0.8 * u)))

    elif kind == "orthanc":
        # Isengart: Ringmauer + schwarzer Turm Orthanc in der Mitte
        pygame.draw.ellipse(s, STONE_SH, pygame.Rect(cx - 9.5 * u, by - 6.5 * u, 19 * u, 7.5 * u), lw + 1)
        pygame.draw.ellipse(s, INK, pygame.Rect(cx - 9.5 * u, by - 6.5 * u, 19 * u, 7.5 * u), lw)
        tower = [(cx - 2.8 * u, by - 2 * u), (cx - 1.8 * u, by - 19.5 * u),
                 (cx + 1.8 * u, by - 19.5 * u), (cx + 2.8 * u, by - 2 * u)]
        pygame.draw.polygon(s, DARK_IRON, tower)
        pygame.draw.polygon(s, INK_DARK, tower, lw)
        # Zackenkrone von Orthanc
        for dx in (-1.6, -0.5, 0.5, 1.6):
            p0 = (cx + dx * u, by - 19.5 * u)
            p1 = (cx + dx * 1.25 * u, by - 23.2 * u)
            pygame.draw.line(s, INK_DARK, p0, p1, max(2, int(1.4 * u)))

    elif kind == "black_gate":
        # Morannon: Zwei schwarze Wachtürme + Eisentor dazwischen
        wall = pygame.Rect(cx - 6 * u, by - 8 * u, 12 * u, 8 * u)
        pygame.draw.rect(s, DARK_IRON, wall)
        pygame.draw.rect(s, INK_DARK, wall, lw)
        for sx in (-6.5, 6.5):
            tw = pygame.Rect(cx + (sx - 2.2) * u, by - 16.5 * u, 4.4 * u, 16.5 * u)
            pygame.draw.rect(s, DARK_IRON, tw)
            pygame.draw.rect(s, INK_DARK, tw, lw)
            # Zinnen
            pygame.draw.polygon(s, INK_DARK, [
                (cx + (sx - 2.5) * u, by - 16.5 * u),
                (cx + sx * u, by - 20.5 * u),
                (cx + (sx + 2.5) * u, by - 16.5 * u),
            ])
        # Torbogen
        pygame.draw.rect(s, INK_DARK, pygame.Rect(cx - 2.4 * u, by - 6.2 * u, 4.8 * u, 6.2 * u))

    elif kind == "golden_hall":
        # Edoras / Meduseld: Grabhügel + goldene Holzhalle mit steilem Giebeldach
        hill = [(cx - 10 * u, by), (cx - 5 * u, by - 6 * u), (cx + 5 * u, by - 6 * u), (cx + 10 * u, by)]
        pygame.draw.polygon(s, (158, 168, 114), hill)
        pygame.draw.polygon(s, INK, hill, lw)
        body = pygame.Rect(cx - 5.5 * u, by - 11.5 * u, 11 * u, 5.8 * u)
        pygame.draw.rect(s, STONE, body)
        pygame.draw.rect(s, INK, body, lw)
        roof = [(cx - 7.2 * u, by - 11.2 * u), (cx, by - 18.8 * u), (cx + 7.2 * u, by - 11.2 * u)]
        pygame.draw.polygon(s, GOLD_ACC, roof)
        pygame.draw.polygon(s, INK, roof, lw)
        # Kleines Banner auf dem First
        pygame.draw.line(s, INK, (cx, by - 18.8 * u), (cx, by - 23 * u), lw)
        pygame.draw.polygon(s, (74, 122, 62), [(cx, by - 23 * u), (cx + 4 * u, by - 21.5 * u), (cx, by - 20 * u)])

    elif kind == "hobbit_hole":
        # Hobbingen: Sanfter grüner Hügel mit runder Hobbittür und Schornstein
        mound = pygame.Rect(cx - 9.5 * u, by - 11.5 * u, 19 * u, 16 * u)
        pygame.draw.ellipse(s, LEAF_GRN, mound)
        # Unten gerade abschneiden
        pygame.draw.rect(s, (0, 0, 0, 0), pygame.Rect(0, by, w, h - by))
        pygame.draw.arc(s, INK, mound, 0.0, math.pi, lw)
        pygame.draw.line(s, INK, (cx - 9.5 * u, by - 0.5 * u), (cx + 9.5 * u, by - 0.5 * u), lw)
        # Schornstein
        ch = pygame.Rect(cx + 2.5 * u, by - 15.5 * u, 2.5 * u, 5 * u)
        pygame.draw.rect(s, STONE_SH, ch)
        pygame.draw.rect(s, INK, ch, lw)
        # Runde gelb-goldene Hobbittür
        pygame.draw.circle(s, GOLD_ACC, (int(cx), int(by - 4.2 * u)), max(2, int(3.4 * u)))
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.2 * u)), max(2, int(3.4 * u)), lw)
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.2 * u)), max(1, int(0.9 * u)))

    elif kind == "elven_haven":
        # Bruchtal / Lothlórien / Graue Anfurten: Schlanke geschwungene Elbentürmchen
        for dx, ht in ((-4.8, 12.5), (0.0, 19.0), (4.8, 13.5)):
            x0 = cx + dx * u
            tw = pygame.Rect(x0 - 1.5 * u, by - ht * u, 3.0 * u, ht * u)
            pygame.draw.rect(s, PARCH_HI, tw)
            pygame.draw.rect(s, INK, tw, lw)
            roof = [(x0 - 2.1 * u, by - ht * u), (x0, by - (ht + 5.2) * u), (x0 + 2.1 * u, by - ht * u)]
            pygame.draw.polygon(s, (124, 152, 138), roof)
            pygame.draw.polygon(s, INK, roof, lw)
        # Verbindungsbogen
        pygame.draw.rect(s, STONE, pygame.Rect(cx - 5.5 * u, by - 5.5 * u, 11 * u, 5.5 * u))
        pygame.draw.rect(s, INK, pygame.Rect(cx - 5.5 * u, by - 5.5 * u, 11 * u, 5.5 * u), lw)

    elif kind == "dwarven_gate":
        # Erebor / Moria-Tor: Gehauenes Steintor im Felsbogen mit Runensturz
        arch = [(cx - 8.5 * u, by), (cx - 6.5 * u, by - 12 * u), (cx, by - 17 * u),
                (cx + 6.5 * u, by - 12 * u), (cx + 8.5 * u, by)]
        pygame.draw.polygon(s, STONE_SH, arch)
        pygame.draw.polygon(s, INK, arch, lw)
        # Pfeiler + dunkles Portal
        door = pygame.Rect(cx - 3.6 * u, by - 9.2 * u, 7.2 * u, 9.2 * u)
        pygame.draw.rect(s, DARK_IRON, door, border_top_left_radius=int(3.2 * u), border_top_right_radius=int(3.2 * u))
        pygame.draw.rect(s, GOLD_ACC, door, lw, border_top_left_radius=int(3.2 * u), border_top_right_radius=int(3.2 * u))

    elif kind == "morgul":
        # Minas Morgul: Bleicher unheimlicher Turm mit grünlichem Schimmer
        base = pygame.Rect(cx - 6 * u, by - 7 * u, 12 * u, 7 * u)
        pygame.draw.rect(s, MORGUL_GLOW, base)
        pygame.draw.rect(s, INK, base, lw)
        tw = pygame.Rect(cx - 2.4 * u, by - 19 * u, 4.8 * u, 12.5 * u)
        pygame.draw.rect(s, MORGUL_GLOW, tw)
        pygame.draw.rect(s, INK, tw, lw)
        crown = [(cx - 3.0 * u, by - 19 * u), (cx, by - 23.5 * u), (cx + 3.0 * u, by - 19 * u)]
        pygame.draw.polygon(s, (196, 224, 184), crown)
        pygame.draw.polygon(s, INK, crown, lw)

    elif kind == "fortress":
        # Helms Klamm / Dol Guldur / Umbar: Steinburg mit Zinnen & Bergfried
        wall = pygame.Rect(cx - 7.5 * u, by - 8 * u, 15 * u, 8 * u)
        pygame.draw.rect(s, STONE, wall)
        pygame.draw.rect(s, INK, wall, lw)
        keep = pygame.Rect(cx - 3.6 * u, by - 16.5 * u, 7.2 * u, 16.5 * u)
        pygame.draw.rect(s, STONE_SH, keep)
        pygame.draw.rect(s, INK, keep, lw)
        # Zinnen oben
        for zx in (-3.6, -1.0, 1.6):
            pygame.draw.rect(s, STONE_SH, pygame.Rect(cx + zx * u, by - 19 * u, 2.0 * u, 2.8 * u))
            pygame.draw.rect(s, INK, pygame.Rect(cx + zx * u, by - 19 * u, 2.0 * u, 2.8 * u), max(1, lw - 1))
        pygame.draw.rect(s, INK, pygame.Rect(cx - 1.4 * u, by - 4.4 * u, 2.8 * u, 4.4 * u))

    elif kind == "pillars":
        # Argonath: Zwei hohe Königsstatuen/Säulen beiderseits des Anduin
        for sx in (-4.4, 4.4):
            p = pygame.Rect(cx + (sx - 1.8) * u, by - 17 * u, 3.6 * u, 17 * u)
            pygame.draw.rect(s, STONE, p)
            pygame.draw.rect(s, INK, p, lw)
            pygame.draw.circle(s, STONE, (int(cx + sx * u), int(by - 18.8 * u)), max(2, int(2.0 * u)))
            pygame.draw.circle(s, INK, (int(cx + sx * u), int(by - 18.8 * u)), max(2, int(2.0 * u)), lw)

    elif kind == "ruin":
        # Wetterspitze / Osgiliath / Amon Hen / Erech: Zerfallener Wachturm / Steinsäule
        body = [(cx - 4.8 * u, by), (cx - 3.8 * u, by - 13 * u), (cx - 1.0 * u, by - 11 * u),
                (cx + 1.2 * u, by - 15 * u), (cx + 4.2 * u, by - 12 * u), (cx + 4.8 * u, by)]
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
    """Zeichnet handgezeichnete Städte- & Festungs-Icons ab Regionen-/Detail-Zoom."""

    TIER1_ZOOM = 1.50
    TIER2_ZOOM = 2.25

    def __init__(self):
        self._sprites = {}
        self._font = None
        self._caption_cache = {}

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

    def draw(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", skip_names=None):
        """Zeichnet alle sichtbaren Stadt-/Festungs-Icons inkl. sauberer DE/EN-Beschriftung.
        Namen in `skip_names` (z. B. aktiv gezeigte Routen-Stationen beim Hover) blenden nur
        die eigene Textbeschriftung aus, damit kein Ortsname doppelt erscheint (Review F9).
        """
        if zoom < self.TIER1_ZOOM:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        skip_norm = {_norm_label_key(n) for n in skip_names} if skip_names else None

        placed_caps = []
        for city in CITIES:
            t_min = self.TIER1_ZOOM if city["tier"] == 1 else self.TIER2_ZOOM
            if zoom < t_min:
                continue
            bx = city["x"] / DATA_W * base_w
            by = city["y"] / DATA_H * base_h
            sx = int(round((bx - vx) / vw * map_w))
            sy = int(round((by - vy) / vh * map_h))
            if sx < -40 or sx > map_w + 40 or sy < -40 or sy > map_h + 40:
                continue

            # Sanftes Einblenden beim Überschreiten der Zoomschwelle
            fade = min(1.0, (zoom - t_min) / 0.35)
            base_px = 24 if zoom < 2.6 else 28
            px = max(18, min(34, int(round(base_px * city["size"] / 2.0) * 2)))
            sp = self._get_sprite(city["kind"], px)

            # Icon sitzt mit dem Sockel direkt am Ortspunkt
            ix = sx - px // 2
            iy = sy - int(px * 0.80)
            if fade < 0.99:
                sp2 = sp.copy()
                sp2.set_alpha(int(240 * fade))
                surf.blit(sp2, (ix, iy))
            else:
                surf.blit(sp, (ix, iy))

            # Feiner Stadtname direkt unter dem Icon (kollisionsfrei, nicht doppelt zu Routen-Hover!)
            name = city["en"] if lang == "en" else city["de"]
            if skip_norm and _norm_label_key(name) in skip_norm:
                continue
            cap = self._get_caption(name)
            crect = cap.get_rect(midtop=(sx, sy + 5))
            if crect.collidelist(placed_caps) < 0 and not (crect.left < 275 and crect.top < 72):
                placed_caps.append(crect)
                if fade < 0.99:
                    cap2 = cap.copy()
                    cap2.set_alpha(int(235 * fade))
                    surf.blit(cap2, crect.topleft)
                else:
                    surf.blit(cap, crect.topleft)
