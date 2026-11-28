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


def _render_compass(px, cardinals, map_style):
    """Handgezeichnete 16-strahlige Kompassrose (2x Supersampling)."""
    ss = 2
    W = max(48, int(px)) * ss
    s = pygame.Surface((W, W), pygame.SRCALPHA)
    cx = cy = W * 0.5
    R = W * 0.38
    pal = _palette(map_style)
    ink = pal["ink_dark"] if map_style == "papier" else (228, 220, 198)
    outline = pal["ink_dark"]
    light = pal["fill_light"]
    dark = pal["fill_dark"]
    gold = pal["accent"]
    lw = max(1, int(round(W / 180.0)))

    # Zarter heller Schein im Farb-Stil / Sepia-Ring im Papier-Stil
    ring_col = (*ink[:3], 165)
    ring_faint = (*ink[:3], 95)
    pygame.draw.circle(s, ring_col, (int(cx), int(cy)), int(R * 0.90), lw)
    pygame.draw.circle(s, ring_faint, (int(cx), int(cy)), int(R * 0.84), lw)
    pygame.draw.circle(s, ring_faint, (int(cx), int(cy)), int(R * 0.34), lw)

    # Feine Grad-Striche am Außenring
    for deg in range(0, 360, 15):
        a = math.radians(deg)
        r0 = R * (0.84 if deg % 45 == 0 else 0.86)
        r1 = R * 0.90
        pygame.draw.line(
            s, ring_col,
            (cx + math.cos(a) * r0, cy + math.sin(a) * r0),
            (cx + math.cos(a) * r1, cy + math.sin(a) * r1),
            lw,
        )

    # 8 Nebenstrahlen (22.5°-Versatz)
    for k in range(8):
        a = math.radians(k * 45.0 + 22.5)
        al = a - 0.14
        ar = a + 0.14
        tip = (cx + math.cos(a) * R * 0.62, cy + math.sin(a) * R * 0.62)
        pl = (cx + math.cos(al) * R * 0.18, cy + math.sin(al) * R * 0.18)
        pr = (cx + math.cos(ar) * R * 0.18, cy + math.sin(ar) * R * 0.18)
        pygame.draw.polygon(s, (*light[:3], 185), [(cx, cy), pl, tip])
        pygame.draw.polygon(s, (*dark[:3], 185), [(cx, cy), pr, tip])
        pygame.draw.polygon(s, (*outline[:3], 190), [pl, tip, pr], lw)

    # 4 Zwischenhimmelsrichtungen (NO, SO, SW, NW)
    for k in range(4):
        a = math.radians(k * 90.0 + 45.0)
        al = a - 0.22
        ar = a + 0.22
        tip = (cx + math.cos(a) * R * 0.82, cy + math.sin(a) * R * 0.82)
        pl = (cx + math.cos(al) * R * 0.22, cy + math.sin(al) * R * 0.22)
        pr = (cx + math.cos(ar) * R * 0.22, cy + math.sin(ar) * R * 0.22)
        pygame.draw.polygon(s, (*light[:3], 225), [(cx, cy), pl, tip])
        pygame.draw.polygon(s, (*dark[:3], 225), [(cx, cy), pr, tip])
        pygame.draw.polygon(s, (*outline[:3], 220), [pl, tip, pr], lw)

    # 4 Haupthimmelsrichtungen (N, O/E, S, W) – Nordspitze mit Goldakzent
    for k in range(4):
        a = math.radians(k * 90.0 - 90.0)
        al = a - 0.25
        ar = a + 0.25
        r_tip = R * (1.06 if k == 0 else 0.98)
        tip = (cx + math.cos(a) * r_tip, cy + math.sin(a) * r_tip)
        pl = (cx + math.cos(al) * R * 0.22, cy + math.sin(al) * R * 0.22)
        pr = (cx + math.cos(ar) * R * 0.22, cy + math.sin(ar) * R * 0.22)
        c_l = gold if k == 0 else light
        c_r = dark
        pygame.draw.polygon(s, (*c_l[:3], 245), [(cx, cy), pl, tip])
        pygame.draw.polygon(s, (*c_r[:3], 245), [(cx, cy), pr, tip])
        pygame.draw.polygon(s, (*outline[:3], 240), [pl, tip, pr], lw)

    # Zentrum
    pygame.draw.circle(s, (*gold[:3], 250), (int(cx), int(cy)), max(3, int(R * 0.11)))
    pygame.draw.circle(s, (*outline[:3], 240), (int(cx), int(cy)), max(3, int(R * 0.11)), lw)

    # Buchstaben N / O(E) / S / W in Uncial Antiqua
    f_sz = max(12, int(round(R * 0.28)))
    font = _load_uncial(f_sz)
    halo_c = (232, 224, 204) if map_style == "papier" else (32, 54, 74)
    fg_c = (44, 30, 20) if map_style == "papier" else (240, 232, 206)
    dirs = [(0, -1.21), (1.16, 0), (0, 1.18), (-1.16, 0)]
    for txt, (dx, dy) in zip(cardinals, dirs):
        tx = int(round(cx + dx * R))
        ty = int(round(cy + dy * R))
        hl = font.render(txt, True, halo_c)
        fg = font.render(txt, True, fg_c)
        for ox, oy in ((-2, 0), (2, 0), (0, -2), (0, 2)):
            s.blit(hl, hl.get_rect(center=(tx + ox, ty + oy)))
        s.blit(fg, fg.get_rect(center=(tx, ty)))

    return pygame.transform.smoothscale(s, (max(24, int(px)), max(24, int(px))))


def _render_cartouche(pw, ph, title, subtitle, map_style):
    """Zweisprachige Pergament-Titelkartusche in Uncial Antiqua (2x Supersampling)."""
    ss = 2
    pw, ph = max(80, int(pw)), max(34, int(ph))
    W, H = pw * ss, ph * ss
    s = pygame.Surface((W, H), pygame.SRCALPHA)

    parch = (238, 229, 204, 228) if map_style == "papier" else (234, 224, 196, 222)
    border = (78, 56, 36, 235)
    gold = (164, 124, 52, 220)
    ink = (42, 28, 18)
    ink_sub = (86, 62, 40)

    pad = max(8, int(H * 0.12))
    outer = pygame.Rect(pad, pad, W - 2 * pad, H - 2 * pad)
    inner = outer.inflate(-max(8, int(H * 0.08)), -max(8, int(H * 0.08)))
    lw = max(2, int(round(H / 90.0)))

    # Pergamenttafel mit sanftem Schatten
    pygame.draw.rect(s, (30, 22, 16, 55), outer.move(lw * 2, lw * 2), border_radius=pad)
    pygame.draw.rect(s, parch, outer, border_radius=pad)
    pygame.draw.rect(s, border, outer, lw * 2, border_radius=pad)
    pygame.draw.rect(s, gold, inner, lw, border_radius=max(4, pad // 2))

    # Kleine ornamentale Eckrauten
    r_d = max(4, int(H * 0.045))
    for ex, ey in (inner.topleft, inner.topright, inner.bottomleft, inner.bottomright):
        pts = [(ex, ey - r_d), (ex + r_d, ey), (ex, ey + r_d), (ex - r_d, ey)]
        pygame.draw.polygon(s, gold, pts)
        pygame.draw.polygon(s, border, pts, max(1, lw // 2))

    # Titel & Untertitel in Uncial Antiqua
    f_title = _load_uncial(max(14, int(H * 0.28)))
    f_sub = _load_uncial(max(10, int(H * 0.125)))
    t_img = f_title.render(title, True, ink)
    if t_img.get_width() > inner.w - 16:
        sc = (inner.w - 16) / max(1, t_img.get_width())
        t_img = pygame.transform.smoothscale(t_img, (max(8, int(t_img.get_width() * sc)), max(8, int(t_img.get_height() * sc))))
    s_img = f_sub.render(subtitle, True, ink_sub)
    if s_img.get_width() > inner.w - 16:
        sc = (inner.w - 16) / max(1, s_img.get_width())
        s_img = pygame.transform.smoothscale(s_img, (max(8, int(s_img.get_width() * sc)), max(8, int(s_img.get_height() * sc))))

    s.blit(t_img, t_img.get_rect(center=(W // 2, int(H * 0.42))))
    # Feine Zierlinie zwischen Titel und Untertitel
    ly = int(H * 0.62)
    pygame.draw.line(s, gold, (W * 0.24, ly), (W * 0.76, ly), lw)
    pygame.draw.circle(s, border, (W // 2, ly), max(2, lw + 1))
    s.blit(s_img, s_img.get_rect(center=(W // 2, int(H * 0.75))))

    return pygame.transform.smoothscale(s, (pw, ph))


def _render_sea_art(kind, px, flip_x, map_style):
    """Eigene Federzeichnungen für Schiffe & Seeungeheuer im offenen Meer (2x Supersampling)."""
    ss = 2
    px = max(22, int(px))
    W = px * ss
    H = int(px * 0.72) * ss
    s = pygame.Surface((W, H), pygame.SRCALPHA)
    pal = _palette(map_style)
    ink = (*pal["sea_ink"][:3], 225) if map_style == "papier" else (24, 38, 52, 235)
    sail = (*pal["sail"][:3], 230)
    hull = (*pal["hull"][:3], 235)
    foam = (*pal["foam"][:3], 170)
    lw = max(2, int(round(W / 95.0)))

    # Feine Wasserwellen unter jedem Motiv
    wy = H * 0.78
    for row, (x0f, x1f, amp) in enumerate(((0.12, 0.88, 0.025), (0.22, 0.78, 0.018))):
        pts = []
        for i in range(17):
            t = i / 16.0
            x = W * (x0f + (x1f - x0f) * t)
            y = wy + row * lw * 3.2 + math.sin(t * math.pi * 4.0) * H * amp
            pts.append((x, y))
        pygame.draw.lines(s, foam, False, pts, max(1, lw))

    if kind == "elven_ship":
        # Schwanenschiff der Elben mit gebogenem Schwanenhals & geschwungenem weiß-goldenem Segel
        hull_pts = [
            (W * 0.22, H * 0.68), (W * 0.36, H * 0.76), (W * 0.68, H * 0.76),
            (W * 0.80, H * 0.62), (W * 0.74, H * 0.68), (W * 0.34, H * 0.68),
        ]
        pygame.draw.polygon(s, sail, hull_pts)
        pygame.draw.polygon(s, ink, hull_pts, lw)
        # Schwanenhals am Bug (links)
        neck = [(W * 0.24, H * 0.68), (W * 0.16, H * 0.50), (W * 0.20, H * 0.36), (W * 0.14, H * 0.38)]
        pygame.draw.lines(s, ink, False, neck, lw + 1)
        # Mast & geblähtes Segel
        pygame.draw.line(s, ink, (W * 0.50, H * 0.68), (W * 0.50, H * 0.16), lw + 1)
        sail_pts = [
            (W * 0.50, H * 0.22), (W * 0.30, H * 0.36), (W * 0.28, H * 0.60),
            (W * 0.52, H * 0.58), (W * 0.64, H * 0.44),
        ]
        pygame.draw.polygon(s, sail, sail_pts)
        pygame.draw.polygon(s, ink, sail_pts, lw)
        pygame.draw.circle(s, (*pal["accent"][:3], 220), (int(W * 0.45), int(H * 0.43)), max(2, int(W * 0.04)))

    elif kind == "gondor_ship":
        # Weißes Segelschiff Gondors mit 2 Masten & weißem Baum-Akzent
        hull_pts = [
            (W * 0.18, H * 0.64), (W * 0.30, H * 0.76), (W * 0.72, H * 0.76),
            (W * 0.84, H * 0.58), (W * 0.74, H * 0.64), (W * 0.26, H * 0.64),
        ]
        pygame.draw.polygon(s, hull, hull_pts)
        pygame.draw.polygon(s, ink, hull_pts, lw)
        for mx, mh, sw in ((0.46, 0.16, 0.20), (0.64, 0.26, 0.14)):
            pygame.draw.line(s, ink, (W * mx, H * 0.64), (W * mx, H * mh), lw + 1)
            sp = [
                (W * (mx - sw * 0.55), H * (mh + 0.08)),
                (W * (mx + sw * 0.55), H * (mh + 0.08)),
                (W * (mx + sw * 0.72), H * 0.56),
                (W * (mx - sw * 0.45), H * 0.56),
            ]
            pygame.draw.polygon(s, sail, sp)
            pygame.draw.polygon(s, ink, sp, lw)
        # Kleiner Wimpel
        pygame.draw.polygon(s, (62, 100, 152, 230), [(W * 0.46, H * 0.16), (W * 0.34, H * 0.20), (W * 0.46, H * 0.23)])

    elif kind == "corsair_ship":
        # Schwarzes Korsarenschiff aus Umbar mit tiefdunklem Lateinsegel & Ruderreihen
        hull_pts = [
            (W * 0.14, H * 0.66), (W * 0.28, H * 0.77), (W * 0.74, H * 0.77),
            (W * 0.86, H * 0.60), (W * 0.76, H * 0.66), (W * 0.22, H * 0.66),
        ]
        pygame.draw.polygon(s, (46, 36, 36, 240), hull_pts)
        pygame.draw.polygon(s, ink, hull_pts, lw)
        # Ruder
        for i in range(5):
            rx = W * (0.32 + i * 0.09)
            pygame.draw.line(s, ink, (rx, H * 0.73), (rx - W * 0.05, H * 0.83), max(1, lw))
        # Schwarzes Dreiecks-Lateinsegel mit rotem Streifen
        pygame.draw.line(s, ink, (W * 0.52, H * 0.66), (W * 0.52, H * 0.18), lw + 1)
        sp = [(W * 0.52, H * 0.18), (W * 0.22, H * 0.58), (W * 0.68, H * 0.56)]
        pygame.draw.polygon(s, (54, 40, 42, 235), sp)
        pygame.draw.line(s, (158, 46, 38, 220), (W * 0.34, H * 0.44), (W * 0.61, H * 0.43), lw + 1)
        pygame.draw.polygon(s, ink, sp, lw)

    elif kind == "sea_serpent":
        # Klassische kartografische Seeschlange mit 3 aus dem Wasser ragenden Bögen & Drachenkopf
        body_col = (108, 124, 114, 215) if map_style == "papier" else (58, 92, 102, 225)
        for bx, by, bw, bh in ((0.44, 0.76, 0.16, 0.28), (0.64, 0.76, 0.14, 0.22)):
            r = pygame.Rect(W * (bx - bw * 0.5), H * (by - bh), W * bw, H * bh * 1.35)
            pygame.draw.arc(s, body_col, r, 0.1, math.pi - 0.1, max(4, int(W * 0.055)))
            pygame.draw.arc(s, ink, r, 0.1, math.pi - 0.1, lw)
        # Hals & Kopf links
        neck = [(W * 0.28, H * 0.76), (W * 0.24, H * 0.50), (W * 0.28, H * 0.32), (W * 0.16, H * 0.36)]
        pygame.draw.lines(s, body_col, False, neck, max(4, int(W * 0.055)))
        pygame.draw.lines(s, ink, False, neck, lw)
        # Schwanzflosse rechts
        tail = [(W * 0.76, H * 0.74), (W * 0.86, H * 0.56), (W * 0.92, H * 0.64), (W * 0.82, H * 0.76)]
        pygame.draw.polygon(s, body_col, tail)
        pygame.draw.polygon(s, ink, tail, lw)

    else:
        # Leviathan / Großer Wal mit Wasserfontäne (südliche See)
        whale_col = (98, 114, 116, 215) if map_style == "papier" else (52, 82, 98, 225)
        body = [
            (W * 0.18, H * 0.72), (W * 0.26, H * 0.48), (W * 0.50, H * 0.44),
            (W * 0.72, H * 0.58), (W * 0.84, H * 0.46), (W * 0.88, H * 0.58),
            (W * 0.76, H * 0.74), (W * 0.22, H * 0.76),
        ]
        pygame.draw.polygon(s, whale_col, body)
        pygame.draw.polygon(s, ink, body, lw)
        # Auge & kleine Wasserfontäne
        pygame.draw.circle(s, sail, (int(W * 0.30), int(H * 0.60)), max(2, lw))
        pygame.draw.lines(s, foam, False, [(W * 0.34, H * 0.45), (W * 0.30, H * 0.26), (W * 0.22, H * 0.22)], lw)
        pygame.draw.lines(s, foam, False, [(W * 0.35, H * 0.45), (W * 0.38, H * 0.26), (W * 0.45, H * 0.22)], lw)

    if flip_x:
        s = pygame.transform.flip(s, True, False)
    return pygame.transform.smoothscale(s, (px, max(16, int(px * 0.72))))


class MapArt:
    """Kartenschmuck-Ebene (Paket B.2) – komplett über Ebenen-Menü / Taste K umschaltbar."""

    CACHE_MAX = 96

    def __init__(self, cfg):
        self.cfg = cfg
        self._cache = OrderedDict()
        self._vignette_cache = {}
        self._stain_cache = {}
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
        col = (44, 30, 18) if map_style == "papier" else (18, 22, 28)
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

        # 2. 5 Schiffe & Seeungeheuer im offenen Meer
        for item in self.cfg.get("sea_art", []):
            if not (item.get("min_zoom", 0.0) <= zoom <= item.get("max_zoom", 10.0)):
                continue
            sx, sy = to_screen(item["x"], item["y"])
            raw_px = item["size_1x"] * px_per_1x
            if raw_px < 18 or sx < -raw_px or sx > map_w + raw_px or sy < -raw_px or sy > map_h + raw_px:
                continue
            px_q = max(24, min(220, int(round(raw_px / 8.0) * 8)))
            key = ("sea", item["kind"], px_q, bool(item.get("flip_x")), map_style)
            sp = self._get_cached(
                key,
                lambda k=item["kind"], p=px_q, fl=bool(item.get("flip_x")): _render_sea_art(k, p, fl, map_style),
            )
            surf.blit(sp, (int(round(sx - sp.get_width() * 0.5)), int(round(sy - sp.get_height() * 0.5))))

        # 3. Kompassrose im Belegaer
        comp = self.cfg.get("compass")
        if comp and comp.get("min_zoom", 0.0) <= zoom <= comp.get("max_zoom", 10.0):
            sx, sy = to_screen(comp["x"], comp["y"])
            raw_d = comp["radius_1x"] * 2.0 * px_per_1x
            if raw_d >= 36 and -raw_d <= sx <= map_w + raw_d and -raw_d <= sy <= map_h + raw_d:
                d_q = max(48, min(280, int(round(raw_d / 10.0) * 10)))
                cards = tuple(comp["cardinals_en"] if lang == "en" else comp["cardinals_de"])
                key = ("compass", d_q, cards, map_style)
                sp = self._get_cached(key, lambda: _render_compass(d_q, cards, map_style))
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

        # Pergament-Plakette für 100% Lesbarkeit in Papier- und Farbstil
        plate = pygame.Surface((box_w, box_h), pygame.SRCALPHA)
        pygame.draw.rect(plate, (244, 236, 214, 222), plate.get_rect(), border_radius=5)
        pygame.draw.rect(plate, (92, 70, 48, 210), plate.get_rect(), 1, border_radius=5)
        surf.blit(plate, (bx, by))

        x0 = bx + (box_w - bar_px) // 2
        y_bar = by + 20
        h_bar = 6
        ink = (44, 30, 20)
        cream = (248, 242, 224)

        # 4 abwechselnde Maßstabs-Segmente
        n_seg = 4
        for i in range(n_seg):
            sx0 = x0 + int(round(bar_px * i / n_seg))
            sx1 = x0 + int(round(bar_px * (i + 1) / n_seg))
            col = ink if i % 2 == 0 else cream
            pygame.draw.rect(surf, col, pygame.Rect(sx0, y_bar, max(1, sx1 - sx0), h_bar))
        pygame.draw.rect(surf, ink, pygame.Rect(x0, y_bar, bar_px, h_bar), 1)
        for sx in (x0, x0 + bar_px // 2, x0 + bar_px):
            pygame.draw.line(surf, ink, (sx, y_bar - 3), (sx, y_bar + h_bar + 2), 1)

        # Beschriftung: oben Wegstunden / leagues, unten Meilen / miles
        lbl_top = self._scale_font.render(f"0          {leagues} {u_lg}", True, ink)
        if lbl_top.get_width() > box_w - 10:
            lbl_top = self._scale_font.render(f"{leagues} {u_lg}", True, ink)
        surf.blit(lbl_top, lbl_top.get_rect(midbottom=(bx + box_w // 2, y_bar - 3)))

        lbl_bot = self._scale_font_sm.render(f"{miles} {u_mi}", True, (92, 68, 46))
        surf.blit(lbl_bot, lbl_bot.get_rect(midtop=(bx + box_w // 2, y_bar + h_bar + 2)))
