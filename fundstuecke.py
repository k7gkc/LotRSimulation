"""
Kuratierte Fundstücke auf der Mittelerde-Karte (Paket F.3).

Zeichnet ab dem jeweiligen Detail-Zoom dezente, 4x-übersampelte Markierungen entlang der
11 Hauptregionen (rein auf pygame aufgebaut, kein PIL/numpy), mit Kollisionsvermeidung
gegen Siegel, Schlachtzeichen und Stadt-Icons sowie thematisch passender Hover-Karte.
"""

import json
import math
import os
import pygame

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_JSON = os.path.join(_BASE_DIR, "fundstuecke.json")
DATA_W = 8192.0
DATA_H = 5632.0


def _icon_palette(map_style):
    if map_style == "nacht":
        return {
            "ring": (212, 186, 122),
            "fill": (44, 42, 52),
            "ink": (232, 222, 194),
            "accent": (216, 176, 98),
            "water": (118, 168, 198),
            "leaf": (132, 166, 110),
        }
    if map_style == "farbe":
        return {
            "ring": (162, 124, 58),
            "fill": (244, 235, 208),
            "ink": (44, 30, 18),
            "accent": (182, 92, 42),
            "water": (64, 122, 158),
            "leaf": (58, 110, 48),
        }
    return {
        "ring": (138, 108, 64),
        "fill": (242, 232, 208),
        "ink": (56, 40, 26),
        "accent": (168, 92, 44),
        "water": (76, 118, 142),
        "leaf": (76, 98, 56),
    }


def _tooltip_theme(map_style):
    if map_style == "nacht":
        return {
            "bg": (28, 27, 36, 240),
            "border": (178, 150, 88, 225),
            "inner": (122, 104, 64, 155),
            "title": (232, 204, 134),
            "tag": (168, 162, 144),
            "text": (222, 214, 194),
        }
    if map_style == "farbe":
        return {
            "bg": (236, 227, 202, 242),
            "border": (78, 60, 38, 232),
            "inner": (152, 122, 68, 165),
            "title": (92, 54, 22),
            "tag": (96, 80, 56),
            "text": (38, 28, 20),
        }
    return {
        "bg": (240, 231, 208, 242),
        "border": (86, 66, 44, 230),
        "inner": (154, 126, 78, 160),
        "title": (78, 46, 22),
        "tag": (104, 86, 62),
        "text": (46, 34, 24),
    }


def _render_fund_icon(kind, map_style="papier", hovered=False):
    """Zeichnet ein kleines, klares 16x16-Kartensymbol mit 4x Übersampling."""
    ss = 4
    px = 16
    S = px * ss
    c = S // 2
    big = pygame.Surface((S, S), pygame.SRCALPHA)
    pal = _icon_palette(map_style)
    ink = pal["ink"]
    fill = pal["fill"]
    ring = pal["accent"] if hovered else pal["ring"]

    # Dezentes Medaillon-Plättchen für klare Abgrenzung auf jedem Terrain
    rad = S // 2 - 4
    pygame.draw.circle(big, (*fill, 232), (c, c), rad)
    pygame.draw.circle(big, (*ring, 245 if hovered else 210), (c, c), rad, 5 if hovered else 3)

    if kind == "stone":
        pts = [(c - 9, c + 12), (c - 7, c - 8), (c, c - 14), (c + 7, c - 8), (c + 9, c + 12)]
        pygame.draw.polygon(big, ink, pts, 3)
        pygame.draw.line(big, ring, (c, c - 8), (c, c + 8), 3)
    elif kind == "inn":
        pygame.draw.rect(big, ink, pygame.Rect(c - 10, c - 2, 20, 14), 3)
        pygame.draw.polygon(big, ink, [(c - 13, c - 2), (c, c - 14), (c + 13, c - 2)], 3)
        pygame.draw.circle(big, pal["accent"], (c + 9, c - 10), 4)
    elif kind in ("ferry", "bridge"):
        pygame.draw.line(big, pal["water"], (c - 14, c + 8), (c + 14, c + 8), 4)
        pygame.draw.arc(big, ink, pygame.Rect(c - 12, c - 6, 24, 18), 0.0, math.pi, 3)
        pygame.draw.line(big, ink, (c - 14, c - 1), (c + 14, c - 1), 3)
    elif kind == "ford":
        pygame.draw.line(big, pal["water"], (c - 14, c - 4), (c + 14, c + 4), 4)
        for ox in (-7, 0, 7):
            pygame.draw.circle(big, ink, (c + ox, c + 2), 3)
    elif kind == "tree":
        pygame.draw.line(big, ink, (c, c + 2), (c, c + 13), 4)
        pygame.draw.circle(big, pal["leaf"], (c, c - 4), 10)
        pygame.draw.circle(big, ink, (c, c - 4), 10, 2)
    elif kind == "ruin":
        for ox in (-8, 0, 8):
            h = 16 if ox <= 0 else 10
            pygame.draw.line(big, ink, (c + ox, c + 11), (c + ox, c + 11 - h), 3)
        pygame.draw.line(big, ink, (c - 11, c - 5), (c + 4, c - 5), 3)
    elif kind in ("tower", "gate"):
        pygame.draw.rect(big, ink, pygame.Rect(c - 8, c - 6, 16, 18), 3)
        pygame.draw.polygon(big, ink, [(c - 10, c - 6), (c, c - 15), (c + 10, c - 6)], 3)
        pygame.draw.line(big, ink, (c, c + 2), (c, c + 11), 3)
    elif kind in ("pass", "cave"):
        pygame.draw.polygon(big, ink, [(c - 12, c + 11), (c, c - 12), (c + 12, c + 11)], 3)
        pygame.draw.arc(big, ink, pygame.Rect(c - 6, c + 1, 12, 16), 0.0, math.pi, 3)
    elif kind == "pool":
        pygame.draw.ellipse(big, pal["water"], pygame.Rect(c - 12, c - 6, 24, 14))
        pygame.draw.ellipse(big, ink, pygame.Rect(c - 12, c - 6, 24, 14), 2)
        pygame.draw.circle(big, ring, (c - 3, c - 1), 2)
    elif kind == "statue":
        pygame.draw.circle(big, ink, (c, c - 9), 5, 2)
        pygame.draw.polygon(big, ink, [(c - 7, c + 12), (c - 5, c - 3), (c + 5, c - 3), (c + 7, c + 12)], 3)
    elif kind == "beacon":
        pygame.draw.polygon(big, pal["accent"], [(c - 6, c + 4), (c, c - 13), (c + 6, c + 4)])
        pygame.draw.polygon(big, ink, [(c - 11, c + 12), (c - 5, c + 2), (c + 5, c + 2), (c + 11, c + 12)], 3)
    else:
        pygame.draw.circle(big, ink, (c, c), 6, 3)

    surf = pygame.transform.smoothscale(big, (px, px))
    if pygame.display.get_surface() is not None:
        surf = surf.convert_alpha()
    return surf


def _wrap_text(text, font, max_w):
    words = (text or "").split()
    lines = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        if font.size(cand)[0] <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


class Fundstuecke:
    """Renderer & Hover-Karte für kuratierte Fundstücke (rein auf pygame)."""

    def __init__(self, cfg):
        self.regions = cfg.get("regions", {})
        self.items = cfg.get("items", [])
        self.min_active_zoom = min((float(it.get("min_zoom", 2.7)) for it in self.items), default=2.65)
        self._icon_cache = {}
        self.hovered_item = None
        self.last_icon_rects = []

    @classmethod
    def load(cls, json_path=None):
        path = json_path or DEFAULT_JSON
        if not os.path.isfile(path):
            return None
        try:
            with open(path, encoding="utf-8") as f:
                cfg = json.load(f)
            return cls(cfg)
        except (OSError, ValueError) as exc:
            print("[Fundstuecke] Konnte JSON nicht laden:", exc)
            return None

    def _get_icon(self, kind, map_style="papier", hovered=False):
        key = (kind, map_style, bool(hovered))
        sp = self._icon_cache.get(key)
        if sp is None:
            sp = _render_fund_icon(kind, map_style=map_style, hovered=hovered)
            self._icon_cache[key] = sp
        return sp

    def draw(
        self, surf, view, base_w, base_h, map_w, map_h, zoom,
        lang="de", mouse=(0, 0), map_style="papier",
        suppress_hover=False, avoid_rects=None, fast_zoom=False,
    ):
        self.hovered_item = None
        self.last_icon_rects = []
        if zoom < self.min_active_zoom or not self.items:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return

        avoid = list(avoid_rects) if avoid_rects else []
        mx, my = mouse
        best_hov = None
        best_d2 = 15.0 * 15.0

        for it in self.items:
            min_z = float(it.get("min_zoom", 2.7))
            if zoom < min_z:
                continue
            bx = float(it["x"]) / DATA_W * base_w
            by = float(it["y"]) / DATA_H * base_h
            sx = int(round((bx - vx) / vw * map_w))
            sy = int(round((by - vy) / vh * map_h))
            if sx < 10 or sx > map_w - 10 or sy < 10 or sy > map_h - 10:
                continue
            if sx < 275 and sy < 72:
                continue
            if sy < 56 and sx > map_w - 390:
                continue

            rect = pygame.Rect(sx - 8, sy - 8, 16, 16)
            if avoid and rect.collidelist(avoid) >= 0:
                continue

            if not suppress_hover:
                d2 = (mx - sx) ** 2 + (my - sy) ** 2
                if d2 <= best_d2:
                    best_d2 = d2
                    best_hov = (it, sx, sy, min_z)

            fade = min(1.0, (zoom - min_z) / 0.25)
            sp = self._get_icon(it.get("icon", "stone"), map_style=map_style, hovered=False)
            if fade < 0.99:
                sp2 = sp.copy()
                sp2.set_alpha(int(238 * fade))
                surf.blit(sp2, rect.topleft)
            else:
                surf.blit(sp, rect.topleft)
            self.last_icon_rects.append(rect)
            avoid.append(rect.inflate(4, 4))

        if best_hov is not None:
            it, sx, sy, _ = best_hov
            sp_h = self._get_icon(it.get("icon", "stone"), map_style=map_style, hovered=True)
            surf.blit(sp_h, (sx - 8, sy - 8))
            self.hovered_item = (it, sx, sy)

    def draw_tooltip(self, surf, fonts, map_w, map_h, lang="de", map_style="papier"):
        if self.hovered_item is None or map_w < 260 or map_h < 180:
            return
        it, sx, sy = self.hovered_item
        th = _tooltip_theme(map_style)
        title = it["name"].get(lang) or it["name"].get("de", "")
        body = it["text"].get(lang) or it["text"].get("de", "")
        reg_key = it.get("region", "")
        reg_lbl = self.regions.get(reg_key, {}).get(lang, reg_key).upper()

        max_w = min(296, max(190, map_w - 32))
        inner_w = max_w - 24
        f_title = fonts["panel_sm"]
        f_tag = fonts["tiny"]
        f_body = fonts["tiny"]
        lines = _wrap_text(body, f_body, inner_w)
        line_h = f_body.get_linesize()
        box_h = 14 + f_tag.get_linesize() + f_title.get_linesize() + 8 + len(lines) * line_h + 12

        side = it.get("tooltip_side", "right")
        if side == "left":
            tx = sx - max_w - 14
            if tx < 12:
                tx = min(max(12, sx + 14), max(12, map_w - max_w - 12))
        else:
            tx = min(max(12, sx + 14), max(12, map_w - max_w - 12))
        ty = sy - box_h - 12
        if ty < 60:
            ty = min(map_h - box_h - 12, sy + 16)

        card = pygame.Surface((max_w, box_h), pygame.SRCALPHA)
        pygame.draw.rect(card, th["bg"], card.get_rect(), border_radius=7)
        pygame.draw.rect(card, th["border"], card.get_rect(), 1, border_radius=7)
        pygame.draw.rect(card, th["inner"], card.get_rect().inflate(-6, -6), 1, border_radius=5)

        y_off = 10
        tag_s = f_tag.render(reg_lbl, True, th["tag"])
        card.blit(tag_s, (12, y_off))
        y_off += f_tag.get_linesize() + 1

        title_s = f_title.render(title, True, th["title"])
        card.blit(title_s, (12, y_off))
        y_off += f_title.get_linesize() + 3
        pygame.draw.line(card, th["inner"], (12, y_off), (max_w - 12, y_off), 1)
        y_off += 6

        for ln in lines:
            card.blit(f_body.render(ln, True, th["text"]), (12, y_off))
            y_off += line_h

        surf.blit(card, (tx, ty))
