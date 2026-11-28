"""
Paket C: Atmosphärische Zeitleisten-Effekte auf der eigenen Mittelerde-Karte.

Rein auf pygame aufgebaut (ohne Pillow/numpy), komplett datengetrieben aus
`atmosphaere.json`:
  - C.1 Leuchtfeuer von Gondor (7 Gipfel Ost -> West, Filmminuten-Zündung)
  - (C.2–C.4 werden schrittweise in eigenen Commits ergänzt)

Alle großen Sprites/Glüh-Flächen werden einmalig beim Laden vorgebacken, damit
der Bildaufbau beim Schieben und Zoomen deutlich unter den Leistungszielen bleibt.
"""

import json
import math
import os
import time
import pygame

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_JSON = os.path.join(_BASE_DIR, "atmosphaere.json")


def _make_radial_glow(size, rgb, power=2.0, peak_alpha=210):
    """Erzeugt einmalig eine weiche radiale Licht-Surface (ohne numpy/PIL)."""
    surf = pygame.Surface((size, size), pygame.SRCALPHA)
    half = size / 2.0
    r0, g0, b0 = int(rgb[0]), int(rgb[1]), int(rgb[2])
    steps = max(12, size // 2)
    for i in range(steps, 0, -1):
        frac = i / steps
        rad = max(1, int(round(frac * half)))
        # Weicher Abfall von innen nach außen (additive Ringe durch direkte Deckung vermeiden)
        alpha = int(round(peak_alpha * ((1.0 - frac) ** power) * 0.24))
        if alpha > 0:
            pygame.draw.circle(surf, (r0, g0, b0, min(255, alpha)), (int(half), int(half)), rad)
    return surf


class AtmosphereLayer:
    """Laufzeit-Ebene „Atmosphäre“ (ein-/ausblendbar über Taste A / Ebenen-Menü)."""

    def __init__(self, cfg):
        self.cfg = cfg
        mw, mh = cfg.get("map_size", [8192, 5632])
        self.map_w = float(mw)
        self.map_h = float(mh)

        # Zeitleisten-Tracking für Sprung-Erkennung
        self._last_minute = None
        self._last_day = None
        self._last_wall = None

        # C.1 Leuchtfeuer
        self._beacons_cfg = cfg.get("beacons") or {}
        self._beacon_peaks = []
        for idx, pk in enumerate(self._beacons_cfg.get("peaks", [])):
            px, py = pk["pos_1x"]
            self._beacon_peaks.append({
                "idx": idx,
                "id": pk.get("id", f"beacon_{idx}"),
                "name": pk.get("name", {"de": "", "en": ""}),
                "nx": float(px) / self.map_w,
                "ny": float(py) / self.map_h,
            })
        self._beacon_chain_start = None
        self._beacon_states = [0.0] * len(self._beacon_peaks)  # 0.0=aus, 1.0=brennt, >1.0=Zündblitz
        self._beacon_screen_hits = []  # [(sx, sy, peak_dict)] für Hover-Tooltip

        # Vorgebackene Licht-Sprites für C.1 (einmalig, 0 Neuaufbau je Frame)
        bcols = self._beacons_cfg.get("colors", {})
        c_outer = tuple(bcols.get("glow_outer", (232, 118, 28)))
        c_inner = tuple(bcols.get("glow_inner", (255, 198, 72)))
        self._glow_outer = _make_radial_glow(64, c_outer, power=1.8, peak_alpha=220)
        self._glow_inner = _make_radial_glow(32, c_inner, power=1.6, peak_alpha=240)
        self._glow_scaled_cache = {}

    @classmethod
    def load(cls, json_path=None):
        path = json_path or DEFAULT_JSON
        if not os.path.isfile(path):
            return None
        try:
            with open(path, encoding="utf-8") as f:
                cfg = json.load(f)
        except (OSError, ValueError):
            return None
        return cls(cfg)

    def _scaled_sprite(self, key, base_surf, target_size):
        sz = max(6, min(140, int(round(target_size / 2.0)) * 2))
        ck = (key, sz)
        cached = self._glow_scaled_cache.get(ck)
        if cached is None:
            if len(self._glow_scaled_cache) > 96:
                self._glow_scaled_cache.clear()
            cached = pygame.transform.smoothscale(base_surf, (sz, sz))
            self._glow_scaled_cache[ck] = cached
        return cached

    def update(self, minute, day, playing, jumped=False, now=None):
        """Aktualisiert alle zustandsabhängigen Effekte (Sprung-sicher)."""
        t_now = time.perf_counter() if now is None else float(now)

        if self._last_minute is None:
            is_jump = True
        else:
            dmin = minute - self._last_minute
            dt_wall = max(0.0, t_now - (self._last_wall or t_now))
            # Sprung: explizit gemeldet, rückwärts, pausiertes Verschieben oder großer Zeitsprung
            is_jump = bool(
                jumped
                or dmin < -0.02
                or (not playing and abs(dmin) > 1e-4)
                or dmin > max(4.0, dt_wall * 35.0 + 1.5)
            )

        self._update_beacons(minute, day, is_jump, t_now)

        self._last_minute = float(minute)
        self._last_day = float(day)
        self._last_wall = t_now

    def _update_beacons(self, minute, day, is_jump, now):
        bcfg = self._beacons_cfg
        n = len(self._beacon_peaks)
        if not bcfg or n == 0:
            return
        ignite_min = float(bcfg.get("film_minute", 515.0))
        end_day = float(bcfg.get("end_day", 175.0))
        chain_dur = max(0.5, float(bcfg.get("chain_duration_s", 5.0)))
        flare_dur = max(0.15, float(bcfg.get("flare_duration_s", 0.8)))

        if minute < ignite_min or day >= end_day:
            self._beacon_chain_start = None
            for i in range(n):
                self._beacon_states[i] = 0.0
            return

        # Aktiv-Bereich (minute >= ignite_min und day < end_day)
        if is_jump:
            # Beim Springen sofort vollständig gezündet, ohne Zündkette nachzuholen
            self._beacon_chain_start = None
            for i in range(n):
                self._beacon_states[i] = 1.0
            return

        # Kontinuierliches Abspielen: Zündung auslösen, wenn ignite_min eben überschritten wurde
        if self._last_minute is not None and self._last_minute < ignite_min <= minute:
            self._beacon_chain_start = now

        if self._beacon_chain_start is None:
            for i in range(n):
                self._beacon_states[i] = 1.0
            return

        elapsed = max(0.0, now - self._beacon_chain_start)
        step = chain_dur / max(1, n - 1)
        all_settled = True
        for i in range(n):
            t_i = i * step
            if elapsed < t_i:
                self._beacon_states[i] = 0.0
                all_settled = False
            else:
                age = elapsed - t_i
                if age < flare_dur:
                    # Kurzes helles Aufflammen beim Zünden (1.0 .. 1.85 -> 1.0)
                    u = age / flare_dur
                    flare = math.sin(u * math.pi) * 0.85
                    self._beacon_states[i] = 1.0 + flare
                    all_settled = False
                else:
                    self._beacon_states[i] = 1.0
        if all_settled and elapsed > chain_dur + flare_dur + 0.25:
            self._beacon_chain_start = None

    def beacon_lit_count(self):
        """Anzahl aktuell brennender Leuchtfeuer (für Tests und Inspektion)."""
        return sum(1 for v in self._beacon_states if v > 0.05)

    def draw_under_routes(
        self, surf, view, base_w, base_h, map_w, map_h, zoom, day, minute,
        map_style="papier", fast_zoom=False,
    ):
        """Ebene über Karte/Grenzen, aber UNTER Routen, Siegeln und Namen (reserviert für C.2)."""
        return

    def draw_over_routes(
        self, surf, view, base_w, base_h, map_w, map_h, zoom, day, minute,
        mouse=None, lang="de", fonts=None, map_style="papier", fast_zoom=False,
    ):
        """Zeichnet Leuchtfeuer (C.1) und weitere überlagernde Effekte über der Karte."""
        now = time.perf_counter()
        self._draw_beacons(surf, view, base_w, base_h, map_w, map_h, zoom, now, map_style=map_style)
        if mouse is not None and fonts is not None and not fast_zoom:
            self._draw_beacon_tooltip(surf, mouse, map_w, map_h, lang, fonts)

    def _draw_beacons(self, surf, view, base_w, base_h, map_w, map_h, zoom, now, map_style="papier"):
        self._beacon_screen_hits.clear()
        if not self._beacon_peaks:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        sx_scale = map_w / vw
        sy_scale = map_h / vh

        bcols = self._beacons_cfg.get("colors", {})
        c_mid = tuple(bcols.get("flame_mid", (248, 138, 36)))
        c_core = tuple(bcols.get("flame_core", (255, 244, 188)))
        c_cairn = tuple(bcols.get("cairn", (74, 58, 44)))
        dark_boost = 1.12 if map_style == "farbe" else 1.0

        for i, pk in enumerate(self._beacon_peaks):
            st = self._beacon_states[i]
            bx = pk["nx"] * base_w
            by = pk["ny"] * base_h
            sx = (bx - vx) * sx_scale
            sy = (by - vy) * sy_scale
            if sx < -40 or sx > map_w + 40 or sy < -40 or sy > map_h + 40:
                continue

            ix, iy = int(round(sx)), int(round(sy))
            if st <= 0.01:
                # Ungzündeter Feuerplatz nur bei hohem Zoom als dezenter Steinpunkt
                if zoom >= 2.2:
                    pygame.draw.circle(surf, c_cairn, (ix, iy), 2)
                continue

            self._beacon_screen_hits.append((ix, iy, pk))
            flare = max(0.0, st - 1.0)
            # Organisches, unabhängiges Flackern je Gipfel
            phase = i * 1.93
            flick = (
                0.88
                + 0.08 * math.sin(now * 6.8 + phase)
                + 0.05 * math.sin(now * 11.7 + phase * 1.7)
            )
            scale_z = max(0.75, min(1.85, 0.72 + zoom * 0.34))
            intensity = min(1.9, (flick + flare * 0.95) * dark_boost)

            # 1. Weicher äußerer Feuerschein (vorgebacken)
            outer_sz = int(round((26.0 + flare * 18.0) * scale_z))
            spr_o = self._scaled_sprite("b_outer", self._glow_outer, outer_sz)
            spr_o.set_alpha(min(255, int(round(195 * min(1.3, intensity)))))
            surf.blit(spr_o, (ix - spr_o.get_width() // 2, iy - spr_o.get_height() // 2))

            # 2. Heller innerer Goldschein (vorgebacken)
            inner_sz = int(round((14.0 + flare * 10.0) * scale_z))
            spr_i = self._scaled_sprite("b_inner", self._glow_inner, inner_sz)
            spr_i.set_alpha(min(255, int(round(225 * min(1.25, intensity)))))
            surf.blit(spr_i, (ix - spr_i.get_width() // 2, iy - spr_i.get_height() // 2 - int(1 * scale_z)))

            # 3. Gezeichnete Flammengestalt (dunkler Sockel + orange-goldene Zunge + heißer Kern)
            r_base = max(2.2, 2.5 * scale_z * (1.0 + flare * 0.35))
            h_flame = max(5.0, (6.2 + 1.1 * math.sin(now * 9.3 + phase)) * scale_z * (1.0 + flare * 0.45))
            sway = math.sin(now * 7.4 + phase * 1.3) * (1.1 * scale_z)
            pygame.draw.circle(surf, c_cairn, (ix, iy + max(1, int(round(r_base * 0.45)))), max(2, int(round(r_base * 0.85))))

            flame_pts = [
                (ix - r_base, iy + r_base * 0.25),
                (ix - r_base * 0.65, iy - h_flame * 0.38),
                (ix + sway, iy - h_flame),
                (ix + r_base * 0.65, iy - h_flame * 0.38),
                (ix + r_base, iy + r_base * 0.25),
                (ix, iy + r_base * 0.65),
            ]
            pygame.draw.polygon(surf, c_mid, flame_pts)

            core_pts = [
                (ix - r_base * 0.52, iy + r_base * 0.1),
                (ix + sway * 0.6, iy - h_flame * 0.62),
                (ix + r_base * 0.52, iy + r_base * 0.1),
                (ix, iy + r_base * 0.35),
            ]
            pygame.draw.polygon(surf, c_core, core_pts)

    def _draw_beacon_tooltip(self, surf, mouse, map_w, map_h, lang, fonts):
        if not self._beacon_screen_hits:
            return
        mx, my = mouse
        if mx >= map_w or my >= map_h:
            return
        best = None
        best_d = 15.0
        for ix, iy, pk in self._beacon_screen_hits:
            d = math.hypot(mx - ix, my - iy)
            if d < best_d:
                best_d = d
                best = (ix, iy, pk)
        if best is None:
            return

        ix, iy, pk = best
        title = pk["name"].get(lang) or pk["name"].get("de", "")
        sub = (self._beacons_cfg.get("subtitle") or {}).get(lang, "")
        body = (self._beacons_cfg.get("tooltip_lit") or {}).get(lang, "")

        f_title = fonts.get("panel_med") or fonts.get("small")
        f_sub = fonts.get("panel_lbl") or fonts.get("small")
        f_body = fonts.get("panel_sm") or fonts.get("small")

        s_title = f_title.render(title, True, (252, 232, 184))
        s_sub = f_sub.render(sub.upper(), True, (226, 166, 86))
        max_w = max(210, s_title.get_width() + 24, s_sub.get_width() + 24)
        # Wortumbruch für Beschreibung
        words = body.split()
        lines, cur = [], ""
        for w in words:
            cand = f"{cur} {w}".strip()
            if f_body.size(cand)[0] <= max_w - 22 or not cur:
                cur = cand
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
        line_surfs = [f_body.render(ln, True, (224, 214, 194)) for ln in lines]

        pad = 11
        box_w = max(max_w, max((ls.get_width() for ls in line_surfs), default=0) + 2 * pad)
        box_h = pad * 2 + s_sub.get_height() + 2 + s_title.get_height() + 6 + len(line_surfs) * 18

        bx = min(max(10, ix + 16), map_w - box_w - 10)
        by = iy - box_h - 12
        if by < 10:
            by = min(map_h - box_h - 10, iy + 18)

        card = pygame.Surface((box_w, box_h), pygame.SRCALPHA)
        pygame.draw.rect(card, (28, 22, 18, 236), (0, 0, box_w, box_h), border_radius=6)
        pygame.draw.rect(card, (214, 148, 64, 220), (0, 0, box_w, box_h), 1, border_radius=6)
        y = pad
        card.blit(s_sub, (pad, y))
        y += s_sub.get_height() + 2
        card.blit(s_title, (pad, y))
        y += s_title.get_height() + 6
        for ls in line_surfs:
            card.blit(ls, (pad, y))
            y += 18
        surf.blit(card, (bx, by))
