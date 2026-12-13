"""
Paket B.2: Kartenschmuck zur Laufzeit (rein pygame, kein Pillow/numpy nötig):
  - Kompassrose im Belegaer (16-strahlig, zweisprachig N/O/S/W <-> N/E/S/W)
  - Dynamische Maßstabsleiste in Wegstunden & Meilen (1 Wegstunde = 3 Meilen,
    geeicht am Auenland: 40 Wegstunden West–Ost)
  - Schlichter doppelter Weltkarten-Rahmen mit Eckornamenten
  - Zweisprachige Titel-Kartusche in Uncial Antiqua
  - 5 handgezeichnete Schiffe & Seeungeheuer an festen Stellen im Meer
  - Dezente Papier-Alterung (zwei Faltkanten, wenige Flecken, leicht dunklere Ränder)

Alle Daten (Positionen, Texte, Eichung) liegen in kartenschmuck.json.
Sämtliche Sprites werden gecacht (< 0,4 ms pro Frame beim Schieben & Zoomen).
"""

import json
import math
import os
from collections import OrderedDict
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
SCHMUCK_JSON = os.path.join(REPO_DIR, "kartenschmuck.json")
FONT_PATH = os.path.join(REPO_DIR, "assets", "karte_stil", "fonts", "UncialAntiqua-Regular.ttf")

DATA_W = 8192.0
DATA_H = 5632.0


def _load_uncial(size_px):
    size_px = max(10, min(96, int(size_px)))
    if os.path.isfile(FONT_PATH):
        try:
            return pygame.font.Font(FONT_PATH, size_px)
        except pygame.error:
            pass
    return pygame.font.SysFont("Palatino,Georgia,serif", size_px, bold=True)


def _palette(map_style):
    if map_style == "nacht":
        return {
            "ink": (224, 214, 190),
            "ink_dark": (20, 24, 30),
            "accent": (222, 184, 96),
            "fill_light": (232, 224, 202),
            "fill_dark": (38, 48, 60),
            "sail": (236, 228, 206),
            "hull": (88, 70, 52),
            "sea_ink": (176, 202, 218),
            "foam": (222, 220, 204),
        }
    if map_style == "farbe":
        return {
            "ink": (230, 224, 204),
            "ink_dark": (28, 42, 56),
            "accent": (214, 174, 86),
            "fill_light": (228, 220, 196),
            "fill_dark": (54, 78, 98),
            "sail": (244, 238, 222),
            "hull": (76, 52, 36),
            "sea_ink": (26, 48, 66),
            "foam": (208, 228, 240),
        }
    return {
        "ink": (56, 40, 28),
        "ink_dark": (42, 30, 20),
        "accent": (152, 112, 46),
        "fill_light": (242, 234, 212),
        "fill_dark": (92, 74, 54),
        "sail": (244, 236, 214),
        "hull": (86, 60, 40),
        "sea_ink": (54, 68, 72),
        "foam": (224, 228, 218),
    }


def _render_compass_labels(px, cardinals, map_style):
    """Zweisprachige Himmelsrichtungen (N/O/S/W <-> N/E/S/W) passgenau um die direkt
    in die Kartenkacheln gravierte Tolkien-Windrose (2x Supersampling).
    """
    ss = 2
    W = max(48, int(px)) * ss
    s = pygame.Surface((W, W), pygame.SRCALPHA)
    cx = cy = W * 0.5
    R = W * 0.44
    f_sz = max(12, int(round(R * 0.25)))
    font = _load_uncial(f_sz)
    halo_c = (232, 224, 204, 195) if map_style == "papier" else ((18, 25, 32, 210) if map_style == "nacht" else (26, 46, 66, 205))
    fg_c = (48, 34, 22) if map_style == "papier" else (238, 230, 204)
    dirs = [(0, -1.04), (1.01, 0), (0, 1.02), (-1.01, 0)]
    for txt, (dx, dy) in zip(cardinals, dirs):
        tx = int(round(cx + dx * R))
        ty = int(round(cy + dy * R))
        hl = font.render(txt, True, halo_c[:3])
        hl.set_alpha(halo_c[3])
        fg = font.render(txt, True, fg_c)
        for ox, oy in ((-2, 0), (2, 0), (0, -2), (0, 2)):
            s.blit(hl, hl.get_rect(center=(tx + ox, ty + oy)))
        s.blit(fg, fg.get_rect(center=(tx, ty)))
    return pygame.transform.smoothscale(s, (max(24, int(px)), max(24, int(px))))


def _render_cartouche(pw, ph, title, subtitle, map_style):
    """Antike Tolkien-Pergament-Titelkartusche im Folio-Stil mit abgesetzten Ecken & Goldfiligran (2x Supersampling)."""
    ss = 2
    pw, ph = max(80, int(pw)), max(34, int(ph))
    W, H = pw * ss, ph * ss
    s = pygame.Surface((W, H), pygame.SRCALPHA)

    parch = (236, 226, 200, 212) if map_style == "papier" else (230, 220, 192, 210)
    parch_sh = (212, 198, 168, 195)
    border = (62, 44, 28, 228)
    gold = (162, 122, 50, 215)
    ink = (42, 28, 18)
    ink_sub = (84, 60, 38)

    pad = max(10, int(H * 0.13))
    notch = max(8, int(H * 0.10))
    lw = max(2, int(round(H / 96.0)))

    def _notched_poly(rect, n):
        x0, y0, x1, y1 = rect.left, rect.top, rect.right, rect.bottom
        return [
            (x0 + n, y0), (x1 - n, y0), (x1 - n, y0 + n), (x1, y0 + n),
            (x1, y1 - n), (x1 - n, y1 - n), (x1 - n, y1), (x0 + n, y1),
            (x0 + n, y1 - n), (x0, y1 - n), (x0, y0 + n), (x0 + n, y0 + n),
        ]

    outer = pygame.Rect(pad, pad, W - 2 * pad, H - 2 * pad)
    inner = outer.inflate(-max(10, int(H * 0.085)), -max(10, int(H * 0.085)))
    poly_out = _notched_poly(outer, notch)
    poly_sh = [(x + lw * 2, y + lw * 2) for x, y in poly_out]
    poly_in = _notched_poly(inner, max(4, int(notch * 0.72)))

    # Sanfter Schatten & getönte Pergament-Tafel
    pygame.draw.polygon(s, (30, 22, 16, 46), poly_sh)
    pygame.draw.polygon(s, parch, poly_out)
    # Zarte Scroll-Falten links & rechts als antiker Band-Akzent
    for side in (-1, 1):
        rx = outer.left - int(pad * 0.35) if side < 0 else outer.right - int(pad * 0.15)
        rw_r = int(pad * 0.50)
        rib = pygame.Rect(rx, outer.top + notch + 4, rw_r, outer.h - 2 * notch - 8)
        pygame.draw.rect(s, parch_sh, rib, border_radius=max(2, lw))
        pygame.draw.rect(s, border, rib, lw, border_radius=max(2, lw))
    pygame.draw.polygon(s, border, poly_out, max(2, int(lw * 1.4)))
    pygame.draw.polygon(s, gold, poly_in, lw)

    # Zarte Eck-Rosetten an den 4 inneren Einschnitten
    r_d = max(3, int(H * 0.036))
    for ex, ey in (
        (outer.left + notch, outer.top + notch),
        (outer.right - notch, outer.top + notch),
        (outer.left + notch, outer.bottom - notch),
        (outer.right - notch, outer.bottom - notch),
    ):
        pts = [(ex, ey - r_d), (ex + r_d, ey), (ex, ey + r_d), (ex - r_d, ey)]
        pygame.draw.polygon(s, gold, pts)
        pygame.draw.polygon(s, border, pts, max(1, lw // 2))

    # Titel & Untertitel in Uncial Antiqua
    f_title = _load_uncial(max(14, int(H * 0.28)))
    f_sub = _load_uncial(max(10, int(H * 0.125)))
    t_img = f_title.render(title, True, ink)
    if t_img.get_width() > inner.w - 22:
        sc = (inner.w - 22) / max(1, t_img.get_width())
        t_img = pygame.transform.smoothscale(t_img, (max(8, int(t_img.get_width() * sc)), max(8, int(t_img.get_height() * sc))))
    s_img = f_sub.render(subtitle, True, ink_sub)
    if s_img.get_width() > inner.w - 22:
        sc = (inner.w - 22) / max(1, s_img.get_width())
        s_img = pygame.transform.smoothscale(s_img, (max(8, int(s_img.get_width() * sc)), max(8, int(s_img.get_height() * sc))))

    s.blit(t_img, t_img.get_rect(center=(W // 2, int(H * 0.41))))
    # Filigrane Zierlinie mit Elben-Raute zwischen Titel und Untertitel
    ly = int(H * 0.61)
    pygame.draw.line(s, gold, (W * 0.24, ly), (W * 0.76, ly), lw)
    dr = max(3, int(lw * 2.2))
    d_pts = [(W // 2, ly - dr), (W // 2 + dr, ly), (W // 2, ly + dr), (W // 2 - dr, ly)]
    pygame.draw.polygon(s, gold, d_pts)
    pygame.draw.polygon(s, border, d_pts, max(1, lw // 2))
    s.blit(s_img, s_img.get_rect(center=(W // 2, int(H * 0.75))))

    return pygame.transform.smoothscale(s, (pw, ph))


class MapArt:
    """Kartenschmuck-Ebene (Paket B.2) – komplett über Ebenen-Menü / Taste K umschaltbar."""

    CACHE_MAX = 96

    def __init__(self, cfg):
        self.cfg = cfg
        self._cache = OrderedDict()
        self._vignette_cache = {}
        self._stain_cache = {}
        self._scale_bar_cache = {}
        self._scale_font = None
        self._scale_font_sm = None

    @classmethod
    def load(cls):
        if not os.path.isfile(SCHMUCK_JSON):
            return None
        try:
            with open(SCHMUCK_JSON, encoding="utf-8") as f:
                cfg = json.load(f)
            return cls(cfg)
        except (OSError, ValueError) as exc:
            print("[Kartenschmuck] Konnte kartenschmuck.json nicht laden:", exc)
            return None

    def _get_cached(self, key, factory):
        hit = self._cache.get(key)
        if hit is not None:
            self._cache.move_to_end(key)
            return hit
        sp = factory()
        self._cache[key] = sp
        while len(self._cache) > self.CACHE_MAX:
            self._cache.popitem(last=False)
        return sp

    def _get_vignette(self, map_w, map_h, map_style):
        key = (map_w, map_h, map_style)
        hit = self._vignette_cache.get(key)
        if hit is not None:
            return hit
        # Niedrigauflösende Vignette weich hochskaliert -> < 0,2 ms pro Frame!
        sw, sh = 96, 64
        small = pygame.Surface((sw, sh), pygame.SRCALPHA)
        max_a = int(self.cfg.get("aging", {}).get("vignette_alpha", 42))
        if map_style == "farbe":
            max_a = int(max_a * 0.72)
        elif map_style == "nacht":
            max_a = int(max_a * 0.68)
        col = (44, 30, 18) if map_style == "papier" else ((10, 12, 16) if map_style == "nacht" else (18, 22, 28))
        for y in range(sh):
            dy = (y / (sh - 1) - 0.5) * 2.0
            for x in range(sw):
                dx = (x / (sw - 1) - 0.5) * 2.0
                r = math.hypot(dx, dy)
                if r > 0.78:
                    t = min(1.0, (r - 0.78) / 0.62)
                    a = int(max_a * (t * t))
                    if a > 0:
                        small.set_at((x, y), (*col, a))
        vig = pygame.transform.smoothscale(small, (map_w, map_h))
        self._vignette_cache.clear()
        self._vignette_cache[key] = vig
        return vig

    def _get_stain(self, r_px, alpha):
        r_q = max(12, int(round(r_px / 8.0) * 8))
        key = (r_q, alpha)
        hit = self._stain_cache.get(key)
        if hit is not None:
            return hit
        s = pygame.Surface((r_q * 2, r_q * 2), pygame.SRCALPHA)
        for k in range(5):
            f = 1.0 - k * 0.18
            a = max(1, int(alpha * (0.28 + 0.16 * k)))
            pygame.draw.circle(s, (124, 92, 54, a), (r_q, r_q), max(2, int(r_q * f)))
        self._stain_cache[key] = s
        return s

    def draw_under_routes(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", map_style="papier", fast_zoom=False):
        """Zeichnet Papier-Alterung, Schiffe/Seeungeheuer, Kompassrose, Kartusche und Weltkarten-Rahmen."""
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        px_per_1x = (map_w / vw) * (base_w / DATA_W)

        def to_screen(x1, y1):
            bx = x1 / DATA_W * base_w
            by = y1 / DATA_H * base_h
            return (bx - vx) / vw * map_w, (by - vy) / vh * map_h

        # 1. Dezente Papier-Alterung (Flecken im Papier-Look; weiche Faltkanten nur ganz schwach in der Übersicht,
        #    damit im Detailzoom keine störende vertikale Linie durch Ortsnamen wie ROHAN läuft)
        aging = self.cfg.get("aging", {})
        if map_style == "papier" and aging.get("draw_folds", False) and zoom < 1.15:
            fade_f = max(0.0, min(1.0, (1.15 - zoom) / 0.45))
            fx_s, fy_s = to_screen(aging.get("fold_x_norm", 0.50) * DATA_W, aging.get("fold_y_norm", 0.42) * DATA_H)
            a_sh = int(round(10 * fade_f))
            if a_sh >= 2 and 0 <= fx_s <= map_w:
                fx_i = int(round(fx_s))
                crease = pygame.Surface((7, map_h), pygame.SRCALPHA)
                for dx_c, fac in ((-3, 0.25), (-2, 0.55), (-1, 0.90), (0, 1.0), (1, 0.55), (2, 0.25)):
                    pygame.draw.line(crease, (62, 46, 28, max(1, int(a_sh * fac))), (3 + dx_c, 0), (3 + dx_c, map_h), 1)
                surf.blit(crease, (fx_i - 3, 0))
            if a_sh >= 2 and 0 <= fy_s <= map_h:
                fy_i = int(round(fy_s))
                crease = pygame.Surface((map_w, 7), pygame.SRCALPHA)
                for dy_c, fac in ((-3, 0.25), (-2, 0.55), (-1, 0.90), (0, 1.0), (1, 0.55), (2, 0.25)):
                    pygame.draw.line(crease, (62, 46, 28, max(1, int(a_sh * fac))), (0, 3 + dy_c), (map_w, 3 + dy_c), 1)
                surf.blit(crease, (0, fy_i - 3))

        if map_style == "papier" and not fast_zoom:
            for st in aging.get("stains", []):
                sx, sy = to_screen(st["x_norm"] * DATA_W, st["y_norm"] * DATA_H)
                r_px = st["r_1x"] * px_per_1x
                if sx + r_px < 0 or sx - r_px > map_w or sy + r_px < 0 or sy - r_px > map_h:
                    continue
                sp = self._get_stain(r_px, int(st.get("alpha", 14)))
                surf.blit(sp, (int(sx - sp.get_width() // 2), int(sy - sp.get_height() // 2)))

        # 2. Hinweis: Die 5 Tolkien-Meeresmotive (Schiffe & Seeungeheuer) sowie die
        #    gravierte 16-strahlige Windrose selbst sind direkt in die Kartenkacheln
        #    eingebettet (tools/meer_kunst.py) – kein aufgelegtes Overlay mehr!

        # 3. Zweisprachige Himmelsrichtungen (N/O/S/W <-> N/E/S/W) passgenau um die gebackene Windrose
        comp = self.cfg.get("compass")
        if comp and comp.get("min_zoom", 0.0) <= zoom <= comp.get("max_zoom", 10.0):
            sx, sy = to_screen(comp["x"], comp["y"])
            raw_d = comp["radius_1x"] * 2.25 * px_per_1x
            if raw_d >= 40 and -raw_d <= sx <= map_w + raw_d and -raw_d <= sy <= map_h + raw_d:
                d_q = max(48, min(320, int(round(raw_d / 10.0) * 10)))
                cards = tuple(comp["cardinals_en"] if lang == "en" else comp["cardinals_de"])
                key = ("compass_lbl", d_q, cards, map_style)
                sp = self._get_cached(key, lambda: _render_compass_labels(d_q, cards, map_style))
                surf.blit(sp, (int(round(sx - sp.get_width() * 0.5)), int(round(sy - sp.get_height() * 0.5))))

        # 4. Zweisprachige Titel-Kartusche im westlichen Belegaer
        cart = self.cfg.get("cartouche")
        if cart and cart.get("min_zoom", 0.0) <= zoom <= cart.get("max_zoom", 10.0):
            sx, sy = to_screen(cart["x"], cart["y"])
            rw = cart["width_1x"] * px_per_1x
            rh = cart["height_1x"] * px_per_1x
            if rw >= 60 and -rw <= sx <= map_w + rw and -rh <= sy <= map_h + rh:
                wq = max(96, min(460, int(round(rw / 16.0) * 16)))
                hq = max(44, int(round(wq * (cart["height_1x"] / cart["width_1x"]))))
                title = cart["title_en"] if lang == "en" else cart["title_de"]
                sub = cart["subtitle_en"] if lang == "en" else cart["subtitle_de"]
                key = ("cartouche", wq, hq, title, sub, map_style)
                sp = self._get_cached(key, lambda: _render_cartouche(wq, hq, title, sub, map_style))
                surf.blit(sp, (int(round(sx - sp.get_width() * 0.5)), int(round(sy - sp.get_height() * 0.5))))

        # 5. Schlichter doppelter Weltkarten-Rahmen mit Eckornamenten (sichtbar beim Herauszoomen)
        bd = self.cfg.get("border", {})
        m1 = float(bd.get("margin_1x", 24.0))
        in1 = float(bd.get("inner_offset_1x", 14.0))
        x0, y0 = to_screen(m1, m1)
        x1, y1 = to_screen(DATA_W - m1, DATA_H - m1)
        if x0 > -20 or y0 > -20 or x1 < map_w + 20 or y1 < map_h + 20:
            r_out = pygame.Rect(int(round(x0)), int(round(y0)), max(2, int(round(x1 - x0))), max(2, int(round(y1 - y0))))
            ix0, iy0 = to_screen(m1 + in1, m1 + in1)
            ix1, iy1 = to_screen(DATA_W - m1 - in1, DATA_H - m1 - in1)
            r_in = pygame.Rect(int(round(ix0)), int(round(iy0)), max(2, int(round(ix1 - ix0))), max(2, int(round(iy1 - iy0))))
            c_out = (58, 42, 28) if map_style == "papier" else (210, 186, 134)
            c_in = (138, 102, 48) if map_style == "papier" else (154, 128, 76)
            pygame.draw.rect(surf, c_out, r_out, 3)
            pygame.draw.rect(surf, c_in, r_in, 1)
            # Eckornamente
            cr = max(5, min(14, int(round(in1 * px_per_1x * 1.1))))
            for cx, cy in (r_out.topleft, r_out.topright, r_out.bottomleft, r_out.bottomright):
                if -20 <= cx <= map_w + 20 and -20 <= cy <= map_h + 20:
                    pts = [(cx, cy - cr), (cx + cr, cy), (cx, cy + cr), (cx - cr, cy)]
                    pygame.draw.polygon(surf, c_in, pts)
                    pygame.draw.polygon(surf, c_out, pts, 2)

    def scale_bar_metrics(self, view, base_w, map_w):
        """Berechnet (bar_px, leagues, miles) für die dynamische Maßstabsleiste."""
        _, _, vw, _ = view
        sb = self.cfg["scale_bar"]
        px_per_1x = (map_w / max(1e-6, vw)) * (base_w / DATA_W)
        px_per_league = float(sb["px_per_league_1x"]) * px_per_1x
        miles_per_league = int(sb.get("miles_per_league", 3))
        nice_leagues = (2, 5, 10, 20, 25, 40, 50, 100, 150, 200, 300, 400, 500)
        best = nice_leagues[0]
        target_px = 148.0
        for cand in nice_leagues:
            if cand * px_per_league >= 96.0:
                best = cand
                if cand * px_per_league <= 195.0 or abs(cand * px_per_league - target_px) < 40:
                    break
        bar_px = max(44, int(round(best * px_per_league)))
        return bar_px, best, best * miles_per_league

    def draw_hud_overlay(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", map_style="papier"):
        """Zeichnet dezente Rand-Vignette und die zoom-adaptive Maßstabsleiste (unten rechts auf der Karte)."""
        # 1. Dezente dunklere Kartenränder (Vignette, gecacht -> < 0,2 ms)
        vig = self._get_vignette(map_w, map_h, map_style)
        surf.blit(vig, (0, 0))

        # 2. Maßstabsleiste in Wegstunden & Meilen (unten rechts, frei von Detailkarte links & Seitenleiste rechts)
        if map_w < 360 or map_h < 180:
            return
        bar_px, leagues, miles = self.scale_bar_metrics(view, base_w, map_w)
        if bar_px > map_w - 80:
            return
        if self._scale_font is None:
            self._scale_font = pygame.font.SysFont("Palatino,Georgia,serif", 11, bold=True)
            self._scale_font_sm = pygame.font.SysFont("Palatino,Georgia,serif", 10)

        sb = self.cfg["scale_bar"]
        u_lg = sb["unit_leagues_en"] if lang == "en" else sb["unit_leagues_de"]
        u_mi = sb["unit_miles_en"] if lang == "en" else sb["unit_miles_de"]

        pad_x = 12
        box_w = max(bar_px + pad_x * 2, 136)
        box_h = 46
        bx = map_w - box_w - 14
        by = map_h - box_h - 12

        sb_key = (bar_px, leagues, miles, lang, map_style)
        plate = self._scale_bar_cache.get(sb_key)
        if plate is None:
            if map_style == "nacht":
                bg_c = (24, 23, 30, 232)
                bd_c = (168, 142, 86, 215)
                in_c = (96, 80, 52, 145)
                seg_dark = (42, 40, 50)
                seg_light = (196, 170, 112)
                tick_c = (176, 152, 98)
                top_txt_c = (230, 222, 202)
                bot_txt_c = (166, 156, 136)
            elif map_style == "farbe":
                bg_c = (230, 221, 196, 226)
                bd_c = (72, 58, 40, 215)
                in_c = (146, 118, 66, 135)
                seg_dark = (38, 28, 20)
                seg_light = (240, 232, 210)
                tick_c = (38, 28, 20)
                top_txt_c = (36, 28, 20)
                bot_txt_c = (78, 62, 44)
            else:
                bg_c = (244, 236, 214, 224)
                bd_c = (92, 70, 48, 215)
                in_c = (176, 134, 62, 130)
                seg_dark = (44, 30, 20)
                seg_light = (248, 242, 224)
                tick_c = (44, 30, 20)
                top_txt_c = (44, 30, 20)
                bot_txt_c = (92, 68, 46)

            plate = pygame.Surface((box_w, box_h), pygame.SRCALPHA)
            pr = plate.get_rect()
            pygame.draw.rect(plate, bg_c, pr, border_radius=5)
            pygame.draw.rect(plate, bd_c, pr, 1, border_radius=5)
            pygame.draw.rect(plate, in_c, pr.inflate(-4, -4), 1, border_radius=3)

            x0 = (box_w - bar_px) // 2
            y_bar = 20
            h_bar = 6
            n_seg = 4
            for i in range(n_seg):
                sx0 = x0 + int(round(bar_px * i / n_seg))
                sx1 = x0 + int(round(bar_px * (i + 1) / n_seg))
                col = seg_dark if i % 2 == 0 else seg_light
                pygame.draw.rect(plate, col, pygame.Rect(sx0, y_bar, max(1, sx1 - sx0), h_bar))
            pygame.draw.rect(plate, tick_c, pygame.Rect(x0, y_bar, bar_px, h_bar), 1)
            for sx in (x0, x0 + bar_px // 2, x0 + bar_px):
                pygame.draw.line(plate, tick_c, (sx, y_bar - 3), (sx, y_bar + h_bar + 2), 1)

            lbl_top = self._scale_font.render(f"0          {leagues} {u_lg}", True, top_txt_c)
            if lbl_top.get_width() > box_w - 10:
                lbl_top = self._scale_font.render(f"{leagues} {u_lg}", True, top_txt_c)
            plate.blit(lbl_top, lbl_top.get_rect(midbottom=(box_w // 2, y_bar - 3)))

            lbl_bot = self._scale_font_sm.render(f"{miles} {u_mi}", True, bot_txt_c)
            plate.blit(lbl_bot, lbl_bot.get_rect(midtop=(box_w // 2, y_bar + h_bar + 2)))
            if pygame.display.get_surface() is not None:
                plate = plate.convert_alpha()
            if len(self._scale_bar_cache) >= 24:
                self._scale_bar_cache.clear()
            self._scale_bar_cache[sb_key] = plate
        surf.blit(plate, (bx, by))
