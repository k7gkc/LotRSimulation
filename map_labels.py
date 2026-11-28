"""
Dynamische zweisprachige Kartenbeschriftungen (DE / EN) in Uncial Antiqua.

Rendert alle geografischen Namen aus assets/karte_stil/labels.json (z. B.
Düsterwald <-> Mirkwood, Auenland <-> The Shire, Nebelgebirge <-> Misty Mountains)
sowie bei Moria-Auswahl / hohem Zoom die Innenberg-Kammern von Khazad-dûm
gestochen scharf zur Laufzeit – Umschalten per DE/EN-Knopf wirkt sofort ohne
Kachel-Neuladen. Läuft rein mit pygame (kein Pillow/numpy nötig).
"""

import json
import math
import os
from collections import OrderedDict
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
LABELS_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "labels.json")
STIL_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "stil.json")
FONT_PATH = os.path.join(REPO_DIR, "assets", "karte_stil", "fonts", "UncialAntiqua-Regular.ttf")

DATA_W = 8192.0
DATA_H = 5632.0

# Beschriftungen für die Innenberg-Ansicht von Moria / Khazad-dûm (1x-Datenkoordinaten)
MORIA_CHAMBER_LABELS = [
    {"de": "Westtor", "en": "West Gate", "x": 3628, "y": 1310, "prio": 1},
    {"de": "Zentrale Hallen", "en": "Central Halls", "x": 3648, "y": 1312, "prio": 2},
    {"de": "Endlose Treppe", "en": "Endless Stair", "x": 3660, "y": 1307, "prio": 2},
    {"de": "Kammer von Mazarbul", "en": "Chamber of Mazarbul", "x": 3668, "y": 1287, "prio": 1},
    {"de": "Halle der Tausend Säulen", "en": "Hall of a Thousand Pillars", "x": 3675, "y": 1301, "prio": 2},
    {"de": "Durins Halle", "en": "Durin's Hall", "x": 3675, "y": 1326, "prio": 1},
    {"de": "Osttor & Brücke", "en": "East Gate & Bridge", "x": 3697, "y": 1301, "prio": 1},
    {"de": "Große Minen", "en": "Great Mines", "x": 3642, "y": 1276, "prio": 2},
    {"de": "Caradhras-Pass", "en": "Redhorn Pass", "x": 3655, "y": 1255, "prio": 1},
    {"de": "Minen des Caradhras", "en": "Mines of Caradhras", "x": 3678, "y": 1234, "prio": 2},
    {"de": "Durins Weg", "en": "Durin's Way", "x": 3746, "y": 1256, "prio": 2},
    {"de": "Schattenbachtal", "en": "Dimrill Dale", "x": 3726, "y": 1304, "prio": 1},
]


def _norm_label_key(s):
    return (s or "").strip().lower().replace("ó", "o").replace("û", "u").replace("ú", "u").replace("á", "a").replace("é", "e").replace("í", "i")


class MapLabels:
    """Dynamischer, gecachter Renderer für zweisprachige Kartenbeschriftungen."""

    CACHE_MAX = 320

    def __init__(self, labels, farben, font_path):
        self.labels = labels
        self.farben = farben
        self.font_path = font_path if os.path.isfile(font_path) else None
        self._fonts = {}
        self._chamber_font_cache = {}
        self._sprite_cache = OrderedDict()
        self._last_label_sprite = {}   # (text, angle, typ, map_style, on_dark) -> (size_px, surf)

    @classmethod
    def load(cls):
        if not os.path.isfile(LABELS_JSON):
            return None
        try:
            with open(LABELS_JSON, encoding="utf-8") as f:
                labels = json.load(f).get("labels", [])
            farben = {
                "tinte": [48, 34, 24],
                "tinte_wasser": [42, 58, 70],
                "pergament_hell": [238, 229, 208],
                "meer_tief": [140, 166, 174],
            }
            if os.path.isfile(STIL_JSON):
                with open(STIL_JSON, encoding="utf-8") as f:
                    farben.update(json.load(f).get("farben", {}))
            return cls(labels, farben, FONT_PATH)
        except (OSError, ValueError) as exc:
            print("[MapLabels] Konnte Beschriftungen nicht laden:", exc)
            return None

    def _get_font(self, size_px):
        size_px = max(10, min(144, int(size_px)))
        f = self._fonts.get(size_px)
        if f is None:
            if self.font_path:
                try:
                    f = pygame.font.Font(self.font_path, size_px)
                except pygame.error:
                    f = pygame.font.SysFont("Palatino,Georgia,serif", size_px, bold=True)
            else:
                f = pygame.font.SysFont("Palatino,Georgia,serif", size_px, bold=True)
            self._fonts[size_px] = f
        return f

    def _get_chamber_font(self, size_px):
        f = self._chamber_font_cache.get(size_px)
        if f is None:
            f = pygame.font.SysFont("Arial", size_px, bold=True)
            self._chamber_font_cache[size_px] = f
        return f

    def _render_sprite(self, text, size_px, tracking_px, angle, typ, map_style="papier", on_dark=False):
        key = (text, size_px, tracking_px, round(angle, 1), typ, map_style, on_dark)
        hit = self._sprite_cache.get(key)
        if hit is not None:
            self._sprite_cache.move_to_end(key)
            return hit

        # 2x-Übersampling + smoothscale -> gestochen scharfe, seidenweiche Schrift auch bei 1.0x Zoom!
        ss = 2
        font = self._get_font(size_px * ss)
        tr_ss = tracking_px * ss

        if map_style == "farbe":
            if typ == "meer":
                fg = (224, 238, 248)
                halo = (30, 56, 76)
            elif typ == "fluss":
                fg = (232, 246, 255)
                halo = (24, 52, 74)
            elif on_dark:
                fg = (238, 224, 192)
                halo = (22, 16, 16)
            else:
                fg = (32, 22, 16)
                halo = (236, 232, 206)
        else:
            if typ == "meer":
                fg = tuple(self.farben.get("tinte_wasser", [42, 58, 70]))
                halo = tuple(self.farben.get("meer_tief", [140, 166, 174]))
            elif typ == "fluss":
                fg = (38, 66, 84)
                halo = tuple(self.farben.get("pergament_hell", [238, 229, 208]))
            else:
                fg = tuple(self.farben.get("tinte", [48, 34, 24]))
                halo = tuple(self.farben.get("pergament_hell", [238, 229, 208]))

        # Einzelzeichen mit Tracking (Buchstabenabstand) zusammensetzen
        if tr_ss > 0 and len(text) > 1:
            glyphs_fg = [font.render(ch, True, fg) for ch in text]
            glyphs_hl = [font.render(ch, True, halo) for ch in text]
            tw = sum(g.get_width() for g in glyphs_fg) + tr_ss * (len(text) - 1)
            th = max(g.get_height() for g in glyphs_fg)
        else:
            glyphs_fg = [font.render(text, True, fg)]
            glyphs_hl = [font.render(text, True, halo)]
            tw = glyphs_fg[0].get_width()
            th = glyphs_fg[0].get_height()

        r_halo = max(3, int(round(size_px * ss * (0.11 if typ in ("gebirge", "wald") else 0.09))))
        pad = r_halo + 4
        big = pygame.Surface((tw + pad * 2, th + pad * 2), pygame.SRCALPHA)

        def blit_row(glyphs, ox, oy, alpha_val=255):
            cx = pad + ox
            for g in glyphs:
                if alpha_val < 255:
                    g2 = g.copy()
                    g2.set_alpha(alpha_val)
                    big.blit(g2, (cx, pad + oy))
                else:
                    big.blit(g, (cx, pad + oy))
                cx += g.get_width() + tr_ss

        # Weicher zweistufiger Halo bei 2x Auflösung
        for ang_deg in range(0, 360, 45):
            rad = math.radians(ang_deg)
            blit_row(glyphs_hl, int(round(math.cos(rad) * r_halo)), int(round(math.sin(rad) * r_halo)), 145)
        r2 = max(2, r_halo // 2)
        for ang_deg in range(0, 360, 60):
            rad = math.radians(ang_deg)
            blit_row(glyphs_hl, int(round(math.cos(rad) * r2)), int(round(math.sin(rad) * r2)), 205)
        blit_row(glyphs_fg, 0, 0, 242)

        if abs(angle) > 0.3:
            big = pygame.transform.rotozoom(big, -angle, 1.0)

        # Glattes Herunterskalieren 2x -> 1x für perfekte Anti-Aliasing-Kanten bei jedem Zoom!
        tw1 = max(2, int(round(big.get_width() / ss)))
        th1 = max(2, int(round(big.get_height() / ss)))
        surf = pygame.transform.smoothscale(big, (tw1, th1))

        self._sprite_cache[key] = surf
        self._last_label_sprite[(text, round(angle, 1), typ, map_style, on_dark)] = (size_px, surf)
        while len(self._sprite_cache) > self.CACHE_MAX:
            self._sprite_cache.popitem(last=False)
        return surf

    def draw(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", map_style="papier", fast_zoom=False, skip_names=None):
        """Zeichnet alle sichtbaren geografischen Beschriftungen in der aktuellen Sprache."""
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        skip_norm = {_norm_label_key(n) for n in skip_names} if skip_names else None
        # Bildschirm-Pixel pro 1x-Datenpixel (8192 x 5632)
        px_per_1x = (map_w / vw) * (base_w / DATA_W)
        dark_names = {
            "MORDOR", "Gorgoroth", "Núrn", "Düsterwald", "Mirkwood",
            "Fangorn", "Schattengebirge", "Ephel Dúath", "Aschengebirge", "Ered Lithui",
        }

        for lb in self.labels:
            min_z = float(lb.get("min_zoom", 0.0))
            max_z = float(lb.get("max_zoom", 99.0))
            if zoom < min_z or zoom > max_z + 0.5:
                continue
            lx_data = float(lb["x"])
            ly_data = float(lb["y"])
            # Position in Base-Koordinaten -> Bildschirm-Pixel
            bx = lx_data / DATA_W * base_w
            by = ly_data / DATA_H * base_h
            sx = (bx - vx) / vw * map_w
            sy = (by - vy) / vh * map_h
            if sx < -260 or sx > map_w + 260 or sy < -160 or sy > map_h + 160:
                continue

            typ = lb.get("typ", "region")
            scale_k = 1.05 if typ == "fluss" else 1.12
            raw_sz = float(lb["size"]) * px_per_1x * scale_k
            # Zu winzige Beschriftungen überspringen
            if raw_sz < 8.5:
                continue
            # Auf 2-px-Schritte quantisieren -> 100% Cache-Treffer beim Schieben!
            max_px = 24 if typ == "fluss" else 54
            size_px = max(10, min(max_px, int(round(raw_sz / 2.0) * 2)))
            tracking_px = max(0, int(round(float(lb.get("tracking", 0)) * px_per_1x * 0.90)))
            angle = float(lb.get("angle", 0.0))
            text = lb.get("en") if lang == "en" else lb.get("text")
            if not text:
                text = lb.get("text", "")
            if skip_norm and _norm_label_key(text) in skip_norm:
                continue
            on_dark = (map_style == "farbe") and (lb.get("text", "") in dark_names or text in dark_names)

            if fast_zoom:
                # Während laufenden Zooms: bereits gecachtes Sprite dieses Labels blitzschnell skalieren!
                prev = self._last_label_sprite.get((text, round(angle, 1), typ, map_style, on_dark))
                if prev is not None:
                    prev_sz, prev_sp = prev
                    if abs(prev_sz - size_px) <= 2:
                        sp = prev_sp
                    else:
                        sc = size_px / max(1.0, float(prev_sz))
                        nw = max(2, int(round(prev_sp.get_width() * sc)))
                        nh = max(2, int(round(prev_sp.get_height() * sc)))
                        sp = pygame.transform.scale(prev_sp, (nw, nh))
                else:
                    sp = self._render_sprite(text, size_px, tracking_px, angle, typ, map_style=map_style, on_dark=on_dark)
            else:
                sp = self._render_sprite(text, size_px, tracking_px, angle, typ, map_style=map_style, on_dark=on_dark)
            # Sanftes Ausblenden beim Überschreiten von max_zoom (z. B. riesige Reichsnamen im Detail-Zoom)
            if zoom > max_z:
                fade = max(0.0, 1.0 - (zoom - max_z) / 0.5)
                sp2 = sp.copy()
                sp2.set_alpha(int(255 * fade))
                surf.blit(sp2, (int(round(sx - sp.get_width() * 0.5)), int(round(sy - sp.get_height() * 0.5))))
            else:
                surf.blit(sp, (int(round(sx - sp.get_width() * 0.5)), int(round(sy - sp.get_height() * 0.5))))

    def draw_moria_chambers(self, surf, view, base_w, base_h, map_w, map_h, zoom, moria_selected, lang="de"):
        """Zeichnet die Namen der Innenberg-Hallen von Moria in der Detail-Stufe (>= 2.5x) oder bei Auswahl."""
        if not moria_selected and zoom < 2.5:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        # Schnell-Prüfung ob Moria (3600..3790, 1210..1350) überhaupt im Sichtfeld liegt
        mx0 = 3590.0 / DATA_W * base_w
        mx1 = 3800.0 / DATA_W * base_w
        my0 = 1200.0 / DATA_H * base_h
        my1 = 1360.0 / DATA_H * base_h
        if mx1 < vx or mx0 > vx + vw or my1 < vy or my0 > vy + vh:
            return

        font_sz = 11
        font = self._get_chamber_font(font_sz)
        placed = []
        show_prio2 = zoom >= 3.2 or (moria_selected and zoom >= 2.2)

        for ch in MORIA_CHAMBER_LABELS:
            if ch["prio"] > 1 and not show_prio2:
                continue
            bx = ch["x"] / DATA_W * base_w
            by = ch["y"] / DATA_H * base_h
            sx = int(round((bx - vx) / vw * map_w))
            sy = int(round((by - vy) / vh * map_h))
            if sx < -80 or sx > map_w + 80 or sy < -30 or sy > map_h + 30:
                continue

            txt = ch["en"] if lang == "en" else ch["de"]
            lbl = font.render(txt, True, (34, 24, 16))
            box = lbl.get_rect(center=(sx, sy)).inflate(8, 3)
            # Nicht unter dem Ringkrieg-Banner oben links zeichnen
            if box.left < 275 and box.top < 72:
                continue
            # Bei Überlappung leicht nach oben/unten ausweichen, sonst weglassen
            ok = True
            if box.collidelist(placed) >= 0:
                ok = False
                for dy in (-17, 17, -30, 30):
                    cand = box.move(0, dy)
                    if cand.collidelist(placed) < 0 and not (cand.left < 275 and cand.top < 72):
                        box = cand
                        ok = True
                        break
            if not ok:
                continue
            placed.append(box)
            pill = pygame.Surface(box.size, pygame.SRCALPHA)
            pygame.draw.rect(pill, (250, 242, 218, 206), pill.get_rect(), border_radius=4)
            pygame.draw.rect(pill, (124, 88, 42, 210), pill.get_rect(), 1, border_radius=4)
            pill.blit(lbl, lbl.get_rect(center=pill.get_rect().center))
            surf.blit(pill, box.topleft)
