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
from label_render import render_label

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
LABELS_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "labels.json")
STIL_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "stil.json")
FONT_PATH = os.path.join(REPO_DIR, "assets", "karte_stil", "fonts", "UncialAntiqua-Regular.ttf")

DATA_W = 8192.0
DATA_H = 5632.0

# Beschriftungen für die Innenberg-Ansicht von Moria / Khazad-dûm (1x-Datenkoordinaten)
# Hinweis: Westtor, Osttor und Caradhras stehen bereits in city_icons.py – hier nur echte
# Innenkammern ohne Doppelungen und mit sauberem Abstand gegen Text-Überlagerungen!
MORIA_CHAMBER_LABELS = [
    {"de": "Kammer von Mazarbul", "en": "Chamber of Mazarbul", "x": 3692, "y": 1284, "prio": 1},
    {"de": "Durins Halle", "en": "Durin's Hall", "x": 3675, "y": 1332, "prio": 1},
    {"de": "Schattenbachtal", "en": "Dimrill Dale", "x": 3742, "y": 1308, "prio": 1},
    {"de": "Endlose Treppe", "en": "Endless Stair", "x": 3648, "y": 1244, "prio": 2},
    {"de": "Halle der Tausend Säulen", "en": "Hall of a Thousand Pillars", "x": 3706, "y": 1258, "prio": 2},
    {"de": "Große Minen", "en": "Great Mines", "x": 3628, "y": 1274, "prio": 2},
    {"de": "Durins Weg", "en": "Durin's Way", "x": 3748, "y": 1252, "prio": 2},
]


def _norm_label_key(s):
    return (s or "").strip().lower().replace("ó", "o").replace("û", "u").replace("ú", "u").replace("á", "a").replace("é", "e").replace("í", "i")


class MapLabels:
    """Dynamischer, gecachter Renderer für zweisprachige Kartenbeschriftungen."""

    CACHE_MAX = 480

    def __init__(self, labels, farben, font_path, schrift_stufen=None):
        self.labels = labels
        self.farben = farben
        self.schrift_stufen = schrift_stufen or {}
        self.font_path = font_path if os.path.isfile(font_path) else None
        self._fonts = {}
        self._regular_fonts = {}
        self._italic_fonts = {}
        self._chamber_font_cache = {}
        self._chamber_sprite_cache = {}
        self._sprite_cache = OrderedDict()
        self._last_label_sprite = {}   # (text, angle, curve, typ, map_style, on_dark) -> (size_px, surf)
        self._sorted_labels = None
        self.last_macro_rects = []
        self.last_drawn_labels = []
        self._sprite_fg = {}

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
            schrift_stufen = {}
            if os.path.isfile(STIL_JSON):
                with open(STIL_JSON, encoding="utf-8") as f:
                    st_cfg = json.load(f)
                    farben.update(st_cfg.get("farben", {}))
                    schrift_stufen = st_cfg.get("schrift_stufen", {})
            return cls(labels, farben, FONT_PATH, schrift_stufen=schrift_stufen)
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

    def _get_regular_font(self, size_px, bold=False):
        size_px = max(10, min(144, int(size_px)))
        k = (size_px, bool(bold))
        f = self._regular_fonts.get(k)
        if f is None:
            f = pygame.font.SysFont("Palatino,Georgia,serif", size_px, bold=bool(bold), italic=False)
            self._regular_fonts[k] = f
        return f

    def _get_italic_font(self, size_px, bold=False):
        size_px = max(10, min(144, int(size_px)))
        k = (size_px, bool(bold))
        f = self._italic_fonts.get(k)
        if f is None:
            f = pygame.font.SysFont("Palatino,Georgia,serif", size_px, bold=bool(bold), italic=True)
            self._italic_fonts[k] = f
        return f

    def _get_chamber_font(self, size_px):
        size_px = max(10, min(96, int(size_px)))
        f = self._chamber_font_cache.get(size_px)
        if f is None:
            f = pygame.font.SysFont("Palatino,Georgia,serif", size_px, bold=True)
            self._chamber_font_cache[size_px] = f
        return f

    def _render_chamber_sprite(self, txt, size_px, map_style="papier"):
        is_night = (map_style == "nacht")
        key = (txt, int(size_px), is_night)
        hit = self._chamber_sprite_cache.get(key)
        if hit is not None:
            return hit
        fg_col = (232, 222, 198) if is_night else (44, 30, 18)
        hl_col = (20, 18, 16) if is_night else (218, 204, 176)
        sp = render_label(
            txt,
            int(size_px),
            face="bold",
            fg=fg_col,
            halo=hl_col,
            halo_r=2,
            halo_a=(180 if is_night else 150),
            fg_a=248,
        )
        if sp is None:
            font = self._get_chamber_font(size_px)
            sp = font.render(txt, True, fg_col)
        if pygame.display.get_surface() is not None:
            sp = sp.convert_alpha()
        self._chamber_sprite_cache[key] = sp
        return sp

    def _render_sprite(self, text, size_px, tracking_px, angle, typ, map_style="papier", on_dark=False, curve=0.0, dimmed=False):
        curve_eff = round(float(curve), 1) if size_px >= 16 else 0.0
        angle_q = round(float(angle), 1)
        dim_flag = bool(dimmed)
        key = (text, size_px, tracking_px, angle_q, curve_eff, typ, map_style, on_dark, dim_flag)
        hit = self._sprite_cache.get(key)
        if hit is not None:
            self._sprite_cache.move_to_end(key)
            return hit

        def _pick_font(px_sz):
            if typ in ("region", "subregion"):
                return self._get_regular_font(px_sz, bold=False)
            if typ in ("gebirge", "wald", "fluss", "tal", "notiz"):
                return self._get_italic_font(px_sz, bold=False)
            return self._get_font(px_sz)

        dim_k = 0.72 if dim_flag else 1.0
        halo_out_a = int(round(115 * dim_k))
        halo_in_a = int(round(185 * dim_k))
        fg_a_base = 228 if typ == "region" else (226 if typ in ("gebirge", "wald") else (220 if typ == "subregion" else 242))
        fg_a = int(round(fg_a_base * dim_k))
        r_frac = 0.085 if typ in ("gebirge", "wald") else 0.072
        st_styles = (self.schrift_stufen or {}).get("styles", {})
        st_pal = st_styles.get(map_style, {})

        if map_style == "nacht":
            halo = tuple(st_pal.get("halo", [18, 16, 14]))
            if typ == "meer":
                fg = tuple(st_pal.get("meer_fg", [186, 212, 228]))
                halo = tuple(st_pal.get("meer_halo", [14, 20, 28]))
            elif typ == "fluss":
                fg = tuple(st_pal.get("fluss_fg", [194, 218, 232]))
                halo = tuple(st_pal.get("meer_halo", [16, 22, 30]))
            elif typ == "subregion":
                fg = tuple(st_pal.get("sub_fg", [224, 214, 188]))
            elif typ == "tal":
                fg = tuple(st_pal.get("tal_fg", [212, 202, 178]))
            elif typ == "notiz":
                fg = tuple(st_pal.get("notiz_fg", [196, 186, 164]))
                fg_a = 222
            else:
                fg = tuple(st_pal.get("fg", [236, 226, 200]))
        elif map_style == "farbe":
            if typ == "meer":
                fg = tuple(st_pal.get("meer_fg", [246, 250, 255]))
                halo = tuple(st_pal.get("meer_halo", [22, 46, 68]))
            elif typ == "fluss":
                fg = tuple(st_pal.get("fluss_fg", [236, 248, 255]))
                halo = tuple(st_pal.get("meer_halo", [24, 52, 74]))
            elif on_dark:
                halo = tuple(st_pal.get("on_dark_halo", [22, 16, 16]))
                if typ == "subregion":
                    fg = tuple(st_pal.get("on_dark_sub_fg", [238, 228, 200]))
                elif typ == "tal":
                    fg = tuple(st_pal.get("on_dark_tal_fg", [230, 220, 194]))
                elif typ == "notiz":
                    fg = tuple(st_pal.get("on_dark_notiz_fg", [220, 210, 184]))
                    fg_a = 220
                else:
                    fg = tuple(st_pal.get("on_dark_fg", [244, 234, 206]))
            else:
                halo = tuple(st_pal.get("halo", [236, 232, 206]))
                if typ == "subregion":
                    fg = tuple(st_pal.get("sub_fg", [44, 32, 22]))
                elif typ == "tal":
                    fg = tuple(st_pal.get("tal_fg", [46, 36, 28]))
                elif typ == "notiz":
                    fg = tuple(st_pal.get("notiz_fg", [58, 46, 36]))
                    fg_a = 220
                else:
                    fg = tuple(st_pal.get("fg", [32, 22, 16]))
        else:
            perg_halo = tuple(st_pal.get("halo", self.farben.get("pergament_hell", [232, 222, 198])))
            if typ == "meer":
                fg = tuple(st_pal.get("meer_fg", [24, 48, 58]))
                halo = tuple(st_pal.get("meer_halo", [200, 216, 214]))
            elif typ == "fluss":
                fg = tuple(st_pal.get("fluss_fg", [34, 58, 70]))
                halo = perg_halo
            elif on_dark:
                halo = tuple(st_pal.get("on_dark_halo", [42, 34, 24]))
                if typ == "subregion":
                    fg = tuple(st_pal.get("on_dark_sub_fg", [242, 234, 210]))
                elif typ == "tal":
                    fg = tuple(st_pal.get("on_dark_tal_fg", [234, 226, 202]))
                elif typ == "notiz":
                    fg = tuple(st_pal.get("on_dark_notiz_fg", [224, 216, 194]))
                else:
                    fg = tuple(st_pal.get("on_dark_fg", [246, 238, 214]))
                fg_a = 246
            elif typ == "subregion":
                fg = tuple(st_pal.get("sub_fg", [62, 44, 30]))
                halo = perg_halo
                fg_a = 242
            elif typ == "tal":
                fg = tuple(st_pal.get("tal_fg", [68, 52, 38]))
                halo = perg_halo
                fg_a = 238
            elif typ == "notiz":
                fg = tuple(st_pal.get("notiz_fg", [78, 60, 44]))
                halo = perg_halo
                fg_a = 222
            else:
                fg = tuple(st_pal.get("fg", self.farben.get("tinte", [46, 32, 22])))
                halo = perg_halo

        if typ == "reich":
            face = "bold"
        elif typ in ("region", "subregion"):
            face = "regular"
        elif typ in ("gebirge", "wald", "fluss", "tal", "notiz", "meer"):
            face = "italic"
        else:
            face = "uncial"

        fg_a_1x_base = 224 if typ == "notiz" else (232 if typ == "subregion" else (236 if typ == "region" else (234 if typ in ("gebirge", "wald") else 248)))
        if on_dark and map_style != "nacht":
            fg_a_1x_base = max(fg_a_1x_base, 246)
        fg_a_eff = int(round(fg_a_1x_base * dim_k))
        halo_r = 3 if (size_px >= 24 or typ == "meer") else 2
        halo_a_base = 195 if (typ == "meer" and map_style == "farbe") else (175 if (on_dark or map_style == "nacht") else (130 if typ == "notiz" else 155))
        halo_a_eff = int(round(halo_a_base * dim_k))

        surf = render_label(
            text,
            size_px,
            face=face,
            fg=fg[:3],
            halo=halo[:3],
            angle=angle_q,
            curve=curve_eff,
            tracking_px=tracking_px,
            halo_r=halo_r,
            halo_a=halo_a_eff,
            fg_a=fg_a_eff,
        )
        if surf is None:
            surf = _pick_font(size_px).render(text, True, fg[:3])

        if pygame.display.get_surface() is not None:
            surf = surf.convert_alpha()
        self._sprite_cache[key] = surf
        self._sprite_fg[key] = fg[:3]
        self._last_label_sprite[(text, angle_q, typ, map_style, on_dark, dim_flag)] = (size_px, surf)
        while len(self._sprite_cache) > self.CACHE_MAX:
            old_k, _ = self._sprite_cache.popitem(last=False)
            self._sprite_fg.pop(old_k, None)
        return surf

    def draw(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", map_style="papier", fast_zoom=False, skip_names=None, layer="all", avoid_rects=None):
        """Zeichnet sichtbare geografische Beschriftungen (layer='macro', 'detail' oder 'all') mit 3-Phasen-Kollisionsvermeidung."""
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        macro_types = {"reich", "meer", "region", "gebirge", "wald"}
        detail_types = {"subregion", "fluss", "tal", "notiz"}
        if layer == "macro":
            self.last_macro_rects = []
            self.last_drawn_labels = []
        elif layer == "all":
            self.last_macro_rects = []
            self.last_drawn_labels = []

        skip_norm = {_norm_label_key(n) for n in skip_names} if skip_names else None
        # Bildschirm-Pixel pro 1x-Datenpixel (8192 x 5632)
        px_per_1x = (map_w / vw) * (base_w / DATA_W)
        dark_names_farbe = {
            "MORDOR", "Gorgoroth", "Núrn", "Düsterwald", "Mirkwood",
            "Fangorn", "Schattengebirge", "Ephel Dúath", "Aschengebirge", "Ered Lithui",
            "Ephel Dúath (Schattengebirge)", "Ephel Dúath (Mountains of Shadow)",
            "Ered Lithui (Aschengebirge)", "Ered Lithui (Ash Mountains)",
            "Udûn", "Lithlad",
            "Hier hausen Spinnen", "Here dwell the Spiders", "„Hier hausen Spinnen“", "\"Here dwell the Spiders\"",
            "Taur-nu-Fuin",
            "Düsterwaldberge", "Mountains of Mirkwood", "Waldlandreich", "Woodland Realm",
            "Alter Waldweg", "Old Forest Road", "Alter Wald", "Old Forest", "Eryn Vorn",
        }
        dark_names_papier = {
            "Düsterwald", "Mirkwood", "Fangorn",
            "Hier hausen Spinnen", "Here dwell the Spiders",
            "„Hier hausen Spinnen“", "\"Here dwell the Spiders\"",
            "Taur-nu-Fuin", "Düsterwaldberge", "Mountains of Mirkwood",
            "Waldlandreich", "Woodland Realm", "Alter Waldweg", "Old Forest Road",
        }
        prio_order = {
            "reich": 0, "meer": 1, "region": 2, "gebirge": 3, "wald": 4,
            "subregion": 5, "fluss": 6, "tal": 7, "notiz": 8,
        }
        # Paket F.4: 4 typografische Hierarchie-Stufen aus stil.json laden
        tiers_cfg = (self.schrift_stufen or {}).get("tiers", {})
        max_px_by_typ = {
            "reich": 38, "meer": 36, "region": 20, "gebirge": 20, "wald": 20,
            "subregion": 15, "fluss": 13, "tal": 12, "notiz": 11,
        }
        for tinfo in tiers_cfg.values():
            for tk, tv in (tinfo.get("max_px") or {}).items():
                max_px_by_typ[tk] = int(tv)
        if self._sorted_labels is None:
            self._sorted_labels = sorted(
                self.labels,
                key=lambda lb: (prio_order.get(lb.get("typ", "region"), 9), -float(lb.get("size", 0))),
            )

        is_world_zoom = zoom < 0.75
        labels_iter = (
            sorted(self.labels, key=lambda lb: -float(lb.get("size", 0)))
            if is_world_zoom
            else self._sorted_labels
        )
        placed_rects = []
        detail_placed = []
        blocked_ext = (list(self.last_macro_rects) if layer == "detail" else []) + (list(avoid_rects) if avoid_rects else [])
        zoom_builds = 0
        max_zoom_builds = 4

        for lb in labels_iter:
            typ = lb.get("typ", "region")
            if layer == "macro" and typ not in macro_types:
                continue
            if layer == "detail" and typ not in detail_types:
                continue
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

            base_size = float(lb["size"])
            is_macro = (
                (typ == "reich")
                or (typ == "meer" and base_size >= 40.0)
                or (typ == "gebirge" and base_size >= 28.0)
            )
            scale_k = 1.00 if typ in detail_types else (0.94 if typ in ("reich", "meer") else 0.96)
            raw_sz = base_size * px_per_1x * scale_k
            min_sz_floor = 8.4 if typ == "notiz" else 8.8
            if is_world_zoom:
                if is_macro:
                    if raw_sz < 4.0:
                        continue
                    raw_sz = max(11.0, raw_sz * 1.38)
                elif raw_sz < 8.5:
                    continue
            elif raw_sz < min_sz_floor:
                continue
            # Auf 2-px-Schritte quantisieren -> 100% Cache-Treffer beim Schieben!
            max_px = max_px_by_typ.get(typ, 44)
            min_px = 12 if typ in ("subregion", "fluss", "tal") else 11
            size_px = max(min_px, min(max_px, int(round(raw_sz / 2.0) * 2)))
            tracking_px = max(0, int(round(float(lb.get("tracking", 0)) * px_per_1x * 0.90)))
            if is_world_zoom:
                tracking_px = min(tracking_px, 4)
            angle = float(lb.get("angle", 0.0))
            curve = float(lb.get("curve", 0.0))
            text = lb.get("en") if lang == "en" else lb.get("text")
            if not text:
                text = lb.get("text", "")
            if skip_norm and _norm_label_key(text) in skip_norm:
                continue
            on_dark = (
                (map_style == "farbe" and (lb.get("text", "") in dark_names_farbe or text in dark_names_farbe))
                or (map_style == "papier" and (lb.get("text", "") in dark_names_papier or text in dark_names_papier))
            )

            # Sanftes Ein- und Ausblenden an min_zoom und max_zoom vor teurer Sprite-Erzeugung prüfen
            fade = 1.0
            if min_z > 0.0 and zoom < min_z + 0.35:
                fade *= max(0.0, (zoom - min_z) / 0.35)
            if zoom > max_z:
                fade *= max(0.0, 1.0 - (zoom - max_z) / 0.5)
            if fade <= 0.02:
                continue

            dimmed = (typ in ("reich", "meer") and zoom > 1.35)
            angle_q = round(angle, 1)
            curve_eff = round(curve, 1) if size_px >= 16 else 0.0
            if fast_zoom:
                exact_key = (text, size_px, tracking_px, angle_q, curve_eff, typ, map_style, on_dark, dimmed)
                sp = self._sprite_cache.get(exact_key)
                if sp is not None:
                    self._sprite_cache.move_to_end(exact_key)
                else:
                    prev = self._last_label_sprite.get((text, angle_q, typ, map_style, on_dark, dimmed))
                    if (prev is None or abs(prev[0] - size_px) >= 4) and zoom_builds < max_zoom_builds:
                        sp = self._render_sprite(text, size_px, tracking_px, angle, typ, map_style=map_style, on_dark=on_dark, curve=curve, dimmed=dimmed)
                        zoom_builds += 1
                    elif prev is None:
                        continue
                    else:
                        prev_sz, prev_sp = prev
                        if abs(prev_sz - size_px) <= 1:
                            sp = prev_sp
                        else:
                            sc = size_px / max(1.0, float(prev_sz))
                            nw = max(2, int(round(prev_sp.get_width() * sc)))
                            nh = max(2, int(round(prev_sp.get_height() * sc)))
                            sp = pygame.transform.smoothscale(prev_sp, (nw, nh))
            else:
                sp = self._render_sprite(text, size_px, tracking_px, angle, typ, map_style=map_style, on_dark=on_dark, curve=curve, dimmed=dimmed)

            bounds_vp = pygame.Rect(6, 6, max(0, map_w - 12), max(0, map_h - 12))

            def _fit_candidate(cand, max_shift=44):
                dx = 0
                dy = 0
                if cand.left < bounds_vp.left:
                    dx = bounds_vp.left - cand.left
                elif cand.right > bounds_vp.right:
                    dx = bounds_vp.right - cand.right
                if cand.top < bounds_vp.top:
                    dy = bounds_vp.top - cand.top
                elif cand.bottom > bounds_vp.bottom:
                    dy = bounds_vp.bottom - cand.bottom
                if abs(dx) > max_shift or abs(dy) > max_shift:
                    return None
                r = cand.move(dx, dy)
                if not bounds_vp.contains(r):
                    return None
                if r.left < 275 and r.top < 72:
                    return None
                if r.top < 56 and r.right > map_w - 390:
                    return None
                return r

            dest_x = int(round(sx - sp.get_width() * 0.5))
            dest_y = int(round(sy - sp.get_height() * 0.5))
            rect = pygame.Rect(dest_x, dest_y, sp.get_width(), sp.get_height())
            if is_world_zoom:
                fitted = _fit_candidate(rect, max_shift=36)
                if fitted is None:
                    continue
                check_rect = fitted.inflate(4, 4)
                if check_rect.collidelist(placed_rects) >= 0 or check_rect.collidelist(blocked_ext) >= 0:
                    continue
                dest_x, dest_y = fitted.x, fitted.y
                if is_macro:
                    placed_rects.append(check_rect)
                if typ in macro_types:
                    self.last_macro_rects.append(fitted.inflate(6, 4))
            elif typ in detail_types:
                offsets = (
                    ((0, 0), (0, -14), (0, 14), (-16, 0), (16, 0))
                    if (typ == "fluss" or abs(angle_q) > 0.3)
                    else ((0, 0), (0, -15), (0, 15), (-24, 0), (24, 0), (0, -28), (0, 28))
                )
                chosen_rect = None
                for ox, oy in offsets:
                    cand = _fit_candidate(pygame.Rect(dest_x + ox, dest_y + oy, sp.get_width(), sp.get_height()), max_shift=18)
                    if cand is None:
                        continue
                    chk = cand.inflate(4, 2)
                    if chk.collidelist(detail_placed) >= 0 or chk.collidelist(placed_rects) >= 0 or chk.collidelist(blocked_ext) >= 0:
                        continue
                    chosen_rect = cand
                    break
                if chosen_rect is None:
                    continue
                dest_x, dest_y = chosen_rect.x, chosen_rect.y
                detail_placed.append(chosen_rect.inflate(4, 2))
            elif typ in ("reich", "meer"):
                r_offsets = ((0, 0), (0, -22), (0, 22), (-26, 0), (26, 0), (0, -38), (0, 38))
                chosen_r = None
                for ox, oy in r_offsets:
                    cand = _fit_candidate(pygame.Rect(dest_x + ox, dest_y + oy, sp.get_width(), sp.get_height()), max_shift=52)
                    if cand is None:
                        continue
                    chk = cand.inflate(4, 2)
                    if chk.collidelist(placed_rects) >= 0 or chk.collidelist(blocked_ext) >= 0:
                        continue
                    chosen_r = cand
                    break
                if chosen_r is None:
                    continue
                dest_x, dest_y = chosen_r.x, chosen_r.y
                placed_rects.append(chosen_r.inflate(4, 2))
                self.last_macro_rects.append(chosen_r.inflate(6, 4))
            elif typ in macro_types:
                m_offsets = (
                    ((0, 0), (0, -16), (0, 16), (-20, 0), (20, 0))
                    if abs(angle_q) > 0.3
                    else ((0, 0), (0, -16), (0, 16), (-26, 0), (26, 0), (0, -30), (0, 30))
                )
                chosen_m = None
                for ox, oy in m_offsets:
                    cand = _fit_candidate(pygame.Rect(dest_x + ox, dest_y + oy, sp.get_width(), sp.get_height()), max_shift=28)
                    if cand is None:
                        continue
                    chk = cand.inflate(6, 4)
                    if chk.collidelist(placed_rects) >= 0 or chk.collidelist(blocked_ext) >= 0:
                        continue
                    chosen_m = cand
                    break
                if chosen_m is None:
                    continue
                dest_x, dest_y = chosen_m.x, chosen_m.y
                placed_rects.append(chosen_m.inflate(6, 4))
                self.last_macro_rects.append(chosen_m.inflate(4, 2))

            if fade < 0.99:
                sp2 = sp.copy()
                sp2.set_alpha(int(255 * fade))
                surf.blit(sp2, (dest_x, dest_y))
            else:
                surf.blit(sp, (dest_x, dest_y))
            fg_col = self._sprite_fg.get(
                (text, size_px, tracking_px, angle_q, curve_eff, typ, map_style, on_dark, dimmed),
                (236, 226, 200) if map_style == "nacht" else tuple(self.farben.get("tinte", [48, 34, 24])),
            )
            self.last_drawn_labels.append({
                "text": text,
                "rect": pygame.Rect(dest_x, dest_y, sp.get_width(), sp.get_height()),
                "typ": typ,
                "color": fg_col,
                "fade": fade,
            })

    def draw_moria_chambers(self, surf, view, base_w, base_h, map_w, map_h, zoom, moria_selected, lang="de", map_style="papier"):
        """Zeichnet die Namen der Innenberg-Hallen von Moria strikt erst ab Detail-Zoom (>= 3.15x)."""
        if zoom < 3.15:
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

        font_sz = 10 if zoom < 3.8 else 11
        placed = []
        # Sperrzonen rund um bestehende Stadt-/Pass-Beschriftungen (Caradhras, Moria-Westtor, Moria-Osttor)
        for rx1, ry1, pw_r, ph_r in (
            (3659.0, 1266.0, 112, 34),
            (3628.0, 1310.0, 96, 26),
            (3697.5, 1301.5, 96, 26),
        ):
            sx_r = int(round((rx1 / DATA_W * base_w - vx) / vw * map_w))
            sy_r = int(round((ry1 / DATA_H * base_h - vy) / vh * map_h))
            placed.append(pygame.Rect(sx_r - pw_r // 2, sy_r - ph_r // 2, pw_r, ph_r))

        show_prio2 = zoom >= 4.25 or (moria_selected and zoom >= 3.4)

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
            sp = self._render_chamber_sprite(txt, font_sz, map_style=map_style)
            box = sp.get_rect(center=(sx, sy)).inflate(6, 2)
            if box.left < 275 and box.top < 72:
                continue
            if box.collidelist(placed) >= 0:
                continue
            placed.append(box)
            surf.blit(sp, sp.get_rect(center=(sx, sy)))
