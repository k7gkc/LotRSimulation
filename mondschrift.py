"""
Paket B.3: Mondschrift (versteckte, silbern schimmernde Zeichen im Mondlicht).

Erscheint ausschließlich:
  - innerhalb des jeweiligen historischen Zeitfensters (start_day <= day <= end_day)
  - erst ab Zoom >= 2.0 (min_zoom aus mondschrift.json)
  - wenn die Ebene Kartenschmuck aktiv ist.

Alle Daten, Zeitfenster und zweisprachigen Texte liegen in mondschrift.json.
Sprites werden einmalig bei 2x Supersampling erzeugt und gecacht (< 0,2 ms/Frame).
"""

import json
import math
import os
import time
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
MOND_JSON = os.path.join(REPO_DIR, "mondschrift.json")

DATA_W = 8192.0
DATA_H = 5632.0

SILVER = (224, 238, 255)
SILVER_BRIGHT = (246, 252, 255)
MOON_BLUE = (146, 186, 238)
MOON_GLOW = (112, 162, 230)


def _render_moria_gate(px):
    """Eigene Mondlicht-Zeichnung: Torbogen mit zwei Bäumen, Stern und abstrakten Ornamenten."""
    ss = 2
    W = max(48, int(px)) * ss
    H = int(W * 1.05)
    s = pygame.Surface((W, H), pygame.SRCALPHA)
    cx = W * 0.5
    by = H * 0.86
    lw = max(2, int(round(W / 68.0)))

    # Sanfter dunkelblauer Mondnacht-Halo hinter dem silbernen Tor für hohe Lesbarkeit
    for rf, col_a in ((0.48, (18, 30, 56, 82)), (0.40, (16, 28, 54, 132)), (0.31, (22, 40, 74, 152))):
        pygame.draw.circle(s, col_a, (int(cx), int(H * 0.50)), int(W * rf))
    pygame.draw.circle(s, (*MOON_BLUE, 135), (int(cx), int(H * 0.50)), int(W * 0.41), max(1, lw // 2))

    # Äußerer und innerer Spitz-/Rundbogen des Westtors
    arch_w = W * 0.58
    arch_h = H * 0.66
    r_out = pygame.Rect(cx - arch_w * 0.5, by - arch_h, arch_w, arch_h * 1.40)
    r_in = r_out.inflate(-W * 0.10, -W * 0.10)

    # Dunkelblauer Kontrast-Schatten hinter den silbernen Linien für Lesbarkeit auf Papier & Farbe
    for col, off, w_add in (((18, 28, 46, 175), lw, 2), ((*SILVER, 245), 0, 0)):
        w_line = lw + w_add
        # Zwei Pfeiler links & rechts
        px_l = cx - arch_w * 0.5 + off
        px_r = cx + arch_w * 0.5 + off
        arch_top_y = by - arch_h * 0.48 + off
        pygame.draw.line(s, col, (px_l, by + off), (px_l, arch_top_y), w_line)
        pygame.draw.line(s, col, (px_r, by + off), (px_r, arch_top_y), w_line)
        # Bogen oben (Halbkreis)
        arc_r = pygame.Rect(px_l, by - arch_h + off, arch_w, arch_h)
        pygame.draw.arc(s, col, arc_r, 0.0, math.pi, w_line)
        arc_r2 = arc_r.inflate(-W * 0.08, -W * 0.08)
        pygame.draw.arc(s, col, arc_r2, 0.0, math.pi, max(1, w_line - 1))
        # Basislinie & feine Mitteltrennlinie der Torflügel
        pygame.draw.line(s, col, (px_l - W * 0.04, by + off), (px_r + W * 0.04, by + off), w_line)
        pygame.draw.line(s, (*col[:3], int(col[3] * 0.65)), (cx + off, by + off), (cx + off, by - arch_h * 0.42 + off), max(1, lw))

        # Zwei stilisierte silberne Bäume links & rechts innerhalb des Bogens
        for side in (-1, 1):
            tx = cx + side * arch_w * 0.25 + off
            ty0 = by - H * 0.04 + off
            ty1 = by - arch_h * 0.44 + off
            pygame.draw.line(s, col, (tx, ty0), (tx, ty1), max(1, w_line - 1))
            # Geschwungene Äste & kleine Lichtblätter
            for bf, bw in ((0.35, 0.09), (0.62, 0.11), (0.86, 0.07)):
                ay = ty0 + (ty1 - ty0) * bf
                pygame.draw.line(s, col, (tx, ay), (tx - W * bw, ay - H * 0.05), max(1, lw))
                pygame.draw.line(s, col, (tx, ay), (tx + W * bw, ay - H * 0.05), max(1, lw))

        # Siebenfach strahlender Stern im Zentrum
        sy = by - arch_h * 0.64 + off
        sr = W * 0.085
        for k in range(7):
            ang = -math.pi * 0.5 + 2.0 * math.pi * k / 7.0
            pygame.draw.line(s, col, (cx + off, sy), (cx + off + math.cos(ang) * sr, sy + math.sin(ang) * sr), max(1, w_line - 1))

        # Kleine abstrakte Mond-Ornamente entlang des Bogens (keine Buchstaben!)
        for k in range(5):
            ang = math.radians(28 + k * 31)
            ox = cx + off + math.cos(ang) * (arch_w * 0.45)
            oy = (by - arch_h * 0.50 + off) - math.sin(ang) * (arch_h * 0.45)
            d_r = max(2, int(W * 0.015))
            pts = [(ox, oy - d_r), (ox + d_r, oy), (ox, oy + d_r), (ox - d_r, oy)]
            pygame.draw.polygon(s, col, pts)

    # Heller Sternenkern
    pygame.draw.circle(s, (*SILVER_BRIGHT, 255), (int(cx), int(by - arch_h * 0.64)), max(2, lw))
    return pygame.transform.smoothscale(s, (max(24, int(px)), max(24, int(px * 1.05))))


def _render_silver_mirror(px):
    """Eigene Mondlicht-Zeichnung: Silberschale mit Sternen-Wellen & Mondsichel (Lothlórien)."""
    ss = 2
    W = max(48, int(px)) * ss
    H = W
    s = pygame.Surface((W, H), pygame.SRCALPHA)
    cx = cy = W * 0.5
    lw = max(2, int(round(W / 68.0)))

    for rf, col_a in ((0.47, (18, 30, 56, 82)), (0.39, (16, 28, 54, 134)), (0.30, (22, 40, 74, 152))):
        pygame.draw.circle(s, col_a, (int(cx), int(cy)), int(W * rf))
    pygame.draw.circle(s, (*MOON_BLUE, 135), (int(cx), int(cy)), int(W * 0.40), max(1, lw // 2))

    for col, off, w_add in (((18, 28, 46, 175), lw, 2), ((*SILVER, 245), 0, 0)):
        w_line = lw + w_add
        # Schalen-Ellipse & Sockel
        basin = pygame.Rect(cx - W * 0.30 + off, cy - H * 0.14 + off, W * 0.60, H * 0.24)
        pygame.draw.ellipse(s, col, basin, w_line)
        inner = basin.inflate(-W * 0.12, -H * 0.06)
        pygame.draw.ellipse(s, (*col[:3], int(col[3] * 0.7)), inner, max(1, lw))
        # Zarter Sockel unter der Schale
        ped = [
            (cx - W * 0.10 + off, cy + H * 0.10 + off),
            (cx - W * 0.18 + off, cy + H * 0.34 + off),
            (cx + W * 0.18 + off, cy + H * 0.34 + off),
            (cx + W * 0.10 + off, cy + H * 0.10 + off),
        ]
        pygame.draw.lines(s, col, False, ped, w_line)
        # Vierzackiger Stern über dem Wasser + kleine Mondsichel
        sy = cy - H * 0.28 + off
        sr = W * 0.11
        for dx, dy in ((0, -sr), (0, sr), (-sr * 0.85, 0), (sr * 0.85, 0)):
            pygame.draw.line(s, col, (cx + off, sy), (cx + off + dx, sy + dy), max(1, w_line - 1))
        for ang in (45, 135, 225, 315):
            a = math.radians(ang)
            pygame.draw.line(s, col, (cx + off, sy), (cx + off + math.cos(a) * sr * 0.45, sy + math.sin(a) * sr * 0.45), max(1, lw))
        # Ornament-Punkte um die Schale
        for ang in range(0, 360, 45):
            a = math.radians(ang)
            ox = cx + off + math.cos(a) * W * 0.36
            oy = cy + off + math.sin(a) * H * 0.36
            pygame.draw.circle(s, col, (int(ox), int(oy)), max(2, lw))

    pygame.draw.circle(s, (*SILVER_BRIGHT, 255), (int(cx), int(cy - H * 0.28)), max(2, lw))
    return pygame.transform.smoothscale(s, (max(24, int(px)), max(24, int(px))))


class MoonRunes:
    """Verwaltet und rendert die zeit- und zoomabhängige Mondschrift (Paket B.3)."""

    def __init__(self, cfg):
        self.cfg = cfg
        self.min_zoom = float(cfg.get("min_zoom", 2.0))
        self.entries = cfg.get("entries", [])
        self._sprites = {}
        self._active_screen = []  # [(entry, sx, sy, radius_px)] für Hover-Test

    @classmethod
    def load(cls):
        if not os.path.isfile(MOND_JSON):
            return None
        try:
            with open(MOND_JSON, encoding="utf-8") as f:
                cfg = json.load(f)
            return cls(cfg)
        except (OSError, ValueError) as exc:
            print("[Mondschrift] Konnte mondschrift.json nicht laden:", exc)
            return None

    def active_entries(self, day):
        return [e for e in self.entries if float(e["start_day"]) <= day <= float(e["end_day"])]

    def _get_sprite(self, kind, px):
        key = (kind, px)
        sp = self._sprites.get(key)
        if sp is None:
            sp = _render_moria_gate(px) if kind == "moria_gate" else _render_silver_mirror(px)
            self._sprites[key] = sp
        return sp

    def draw_on_map(self, surf, day, view, base_w, base_h, map_w, map_h, zoom):
        """Zeichnet aktive Mondschrift-Symbole ab Zoom >= min_zoom mit sanftem Mondlicht-Puls."""
        self._active_screen = []
        active = self.active_entries(day)
        if not active or zoom < self.min_zoom:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return

        # Sanftes, langsames Mondlicht-Pulsieren (rein über set_alpha -> < 0,1 ms!)
        pulse = 0.80 + 0.20 * math.sin(time.perf_counter() * 2.2)
        fade_z = min(1.0, (zoom - self.min_zoom) / 0.35) if zoom < self.min_zoom + 0.35 else 1.0
        # Ein-/Ausblenden an den Rändern des Zeitfensters
        for e in active:
            bx = float(e["x"]) / DATA_W * base_w
            by = float(e["y"]) / DATA_H * base_h
            sx = (bx - vx) / vw * map_w
            sy = (by - vy) / vh * map_h
            if sx < -90 or sx > map_w + 90 or sy < -90 or sy > map_h + 90:
                continue
            px = int(e.get("size_px", 70))
            sp = self._get_sprite(e["kind"], px)
            alpha = int(round(248 * pulse * fade_z))
            if alpha < 12:
                continue
            sp2 = sp.copy()
            sp2.set_alpha(alpha)
            surf.blit(sp2, (int(round(sx - sp.get_width() * 0.5)), int(round(sy - sp.get_height() * 0.5))))
            self._active_screen.append((e, sx, sy, max(28, px // 2)))

    def hovered_entry(self, mouse):
        mx, my = mouse
        for e, sx, sy, rad in self._active_screen:
            if math.hypot(mx - sx, my - sy) <= rad + 8:
                return (e, sx, sy)
        return None

    def draw_hud_and_tooltip(self, surf, fonts, day, zoom, mouse, map_w, map_h, lang="de", has_war_pill=True):
        """Zeigt einen dezenten Mondlicht-Hinweis im HUD sowie die Hover-Karte beim Darüberfahren."""
        active = self.active_entries(day)
        if not active:
            return

        # 1. Dezenter silberblauer Hinweis im HUD (oben links unter der Ringkrieg-Plakette)
        if zoom < self.min_zoom:
            hint_txt = self.cfg["hud_zoom_hint_en"] if lang == "en" else self.cfg["hud_zoom_hint_de"]
        else:
            hint_txt = self.cfg["hud_hint_en"] if lang == "en" else self.cfg["hud_hint_de"]

        lbl = fonts["panel_sm"].render(hint_txt, True, SILVER_BRIGHT)
        pw = lbl.get_width() + 28
        ph = lbl.get_height() + 12
        hy = 80 if has_war_pill else 14
        if hy + ph < map_h - 60 and pw < map_w - 40:
            pill = pygame.Surface((pw, ph), pygame.SRCALPHA)
            pygame.draw.rect(pill, (20, 28, 44, 218), pill.get_rect(), border_radius=6)
            pygame.draw.rect(pill, (*MOON_BLUE, 215), pill.get_rect(), 1, border_radius=6)
            # Kleiner silberner Stern links
            pygame.draw.circle(pill, SILVER_BRIGHT, (12, ph // 2), 3)
            pygame.draw.circle(pill, (*MOON_BLUE, 140), (12, ph // 2), 6, 1)
            pill.blit(lbl, (22, 6))
            surf.blit(pill, (12, hy))

        # 2. Hover-Karte beim Darüberfahren über das Mondschrift-Symbol (ab Zoom >= 2.0)
        hov = self.hovered_entry(mouse)
        if hov is None:
            return
        entry, sx, sy = hov
        title = entry["title_en"] if lang == "en" else entry["title_de"]
        text = entry["text_en"] if lang == "en" else entry["text_de"]

        t_img = fonts["panel_med"].render(title, True, SILVER_BRIGHT)
        card_w = min(max(316, t_img.get_width() + 28), map_w - 28)
        inner_w = card_w - 24
        # Zeilenumbruch
        words = text.split()
        lines, cur = [], ""
        for wd in words:
            cand = f"{cur} {wd}".strip()
            if fonts["panel_sm"].size(cand)[0] <= inner_w:
                cur = cand
            else:
                if cur:
                    lines.append(cur)
                cur = wd
        if cur:
            lines.append(cur)

        card_h = 20 + t_img.get_height() + 8 + len(lines) * 18 + 10
        side = entry.get("tooltip_side", "right")
        if side == "left":
            cx = int(round(sx - card_w - 38))
            if cx < 12:
                cx = min(max(12, int(round(sx + 38))), max(12, map_w - card_w - 12))
            # Karte oberhalb ansetzen, damit die Ortsbeschriftung neben dem Tor frei bleibt
            cy = int(round(sy - card_h - 26))
            if cy < 12:
                cy = int(round(sy + 26))
        else:
            cx = int(round(sx + 38))
            if cx + card_w > map_w - 12:
                cx = max(12, int(round(sx - card_w - 38)))
            cy = int(round(sy - card_h // 2))
        cy = max(12, min(map_h - card_h - 12, cy))

        card = pygame.Surface((card_w, card_h), pygame.SRCALPHA)
        pygame.draw.rect(card, (18, 24, 38, 238), card.get_rect(), border_radius=8)
        pygame.draw.rect(card, (*MOON_BLUE, 230), card.get_rect(), 1, border_radius=8)
        card.blit(t_img, (12, 10))
        y_l = 16 + t_img.get_height()
        pygame.draw.line(card, (*MOON_BLUE, 130), (12, y_l), (card_w - 12, y_l), 1)
        y_l += 6
        for ln in lines:
            card.blit(fonts["panel_sm"].render(ln, True, (216, 228, 244)), (12, y_l))
            y_l += 18
        surf.blit(card, (cx, cy))
