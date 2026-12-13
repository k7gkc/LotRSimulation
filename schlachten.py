"""
Paket D.2 & D.3: Schlachten des Ringkriegs (gekreuzte Schwerter + Detailkarte)
und große Heereszüge (breite, halbtransparente Fraktionspfeile).

Vollständig datengetrieben aus `schlachten.json` (plus Fraktionsfarben aus
`grenzen_ringkrieg.json`), rein auf pygame aufgebaut (ohne PIL/numpy),
umschaltbar über das Ebenen-Menü (`Schlachten` / `Battles`) und Taste `S`.
"""

import json
import math
import os
import time
import pygame

from i18n import tr, tr_track_name

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_JSON = os.path.join(_BASE_DIR, "schlachten.json")
GRENZEN_JSON = os.path.join(_BASE_DIR, "grenzen_ringkrieg.json")


def _render_swords_sprite(size_px, ring_rgb, bg_rgb, blade_rgb, hilt_rgb, alpha=245, active=False):
    """Rendert einmalig ein 3x-übersampeltes gekreuztes-Schwerter-Medaillon."""
    ss = 3
    dim = size_px * ss
    s = pygame.Surface((dim, dim), pygame.SRCALPHA)
    c = dim * 0.5
    r = size_px * ss * 0.43
    lw = max(2, int(round(1.4 * ss)))

    # Dunkler/Pergament-Schildhintergrund
    pygame.draw.circle(s, (*bg_rgb, alpha), (c, c), r)
    pygame.draw.circle(s, (*ring_rgb, alpha), (c, c), r, max(2, int(round((2.0 if active else 1.4) * ss))))

    # Zwei gekreuzte Schwerter (±42°)
    arm = r * 0.68
    for sign in (-1.0, 1.0):
        ang = math.radians(42.0 * sign - 90.0)
        dx, dy = math.cos(ang), math.sin(ang)
        px, py = -dy, dx
        tip = (c + dx * arm, c + dy * arm)
        guard_c = (c - dx * arm * 0.42, c - dy * arm * 0.42)
        pommel = (c - dx * arm * 0.78, c - dy * arm * 0.78)
        # Klinge
        blade = [
            (guard_c[0] - px * 1.4 * ss, guard_c[1] - py * 1.4 * ss),
            (tip[0] - dx * 2.0 * ss - px * 1.1 * ss, tip[1] - dy * 2.0 * ss - py * 1.1 * ss),
            tip,
            (tip[0] - dx * 2.0 * ss + px * 1.1 * ss, tip[1] - dy * 2.0 * ss + py * 1.1 * ss),
            (guard_c[0] + px * 1.4 * ss, guard_c[1] + py * 1.4 * ss),
        ]
        pygame.draw.polygon(s, (*blade_rgb, alpha), blade)
        pygame.draw.polygon(s, (38, 28, 22, alpha), blade, max(1, lw // 2))
        # Parierstange & Griff
        g0 = (guard_c[0] - px * 3.4 * ss, guard_c[1] - py * 3.4 * ss)
        g1 = (guard_c[0] + px * 3.4 * ss, guard_c[1] + py * 3.4 * ss)
        pygame.draw.line(s, (*hilt_rgb, alpha), g0, g1, max(2, int(round(1.6 * ss))))
        pygame.draw.line(s, (*hilt_rgb, alpha), guard_c, pommel, max(2, int(round(1.5 * ss))))
        pygame.draw.circle(s, (*hilt_rgb, alpha), (int(round(pommel[0])), int(round(pommel[1]))), max(2, int(round(1.5 * ss))))

    return pygame.transform.smoothscale(s, (size_px, size_px))


def _wrap_lines(text, font, max_w):
    words = (text or "").split()
    lines, cur = [], ""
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


class BattlesLayer:
    """Verwaltet Schlachten (D.2) und Heereszüge (D.3) auf der eigenen Karte."""

    def __init__(self, cfg, faction_colors=None):
        mw, mh = cfg.get("map_size", [8192, 5632])
        self.map_w = float(mw)
        self.map_h = float(mh)
        self.outcome_styles = cfg.get("outcome_styles", {})
        self.faction_colors = faction_colors or {}
        self.battles = []
        for b in cfg.get("battles", []):
            px, py = b["pos_1x"]
            self.battles.append({
                "id": b["id"],
                "name": b.get("name", {"de": b["id"], "en": b["id"]}),
                "date_display": b.get("date_display", {"de": "", "en": ""}),
                "start_day": float(b["start_day"]),
                "end_day": float(b["end_day"]),
                "nx": float(px) / self.map_w,
                "ny": float(py) / self.map_h,
                "side_theater": bool(b.get("side_theater", False)),
                "outcome_side": b.get("outcome_side", "free"),
                "opponents": b.get("opponents", {"de": "", "en": ""}),
                "outcome": b.get("outcome", {"de": "", "en": ""}),
                "summary": b.get("summary", {"de": "", "en": ""}),
                "groups": list(b.get("groups", [])),
            })

        self.marches = []
        for m in cfg.get("marches", []):
            pts_n = [(float(pt[0]) / self.map_w, float(pt[1]) / self.map_h) for pt in m.get("points_1x", [])]
            self.marches.append({
                "id": m["id"],
                "name": m.get("name", {"de": m["id"], "en": m["id"]}),
                "faction": m.get("faction", "gondor"),
                "start_day": float(m["start_day"]),
                "end_day": float(m["end_day"]),
                "width_px": float(m.get("width_px", 14.0)),
                "points_norm": pts_n,
            })

        self.selected_id = None
        self.hover_id = None
        self._screen_hits = []  # [(sx, sy, r, battle_dict)]
        self._sprite_cache = {}
        self._card_rect = None
        self._close_rect = None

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
        fcols = {}
        if os.path.isfile(GRENZEN_JSON):
            try:
                with open(GRENZEN_JSON, encoding="utf-8") as f:
                    gr = json.load(f)
                for fk, fv in gr.get("factions", {}).items():
                    c = fv.get("border") or fv.get("fill")
                    if c and len(c) >= 3:
                        fcols[fk] = (int(c[0]), int(c[1]), int(c[2]))
            except (OSError, ValueError):
                pass
        return cls(cfg, faction_colors=fcols)

    def _get_sprite(self, kind_key, size_px, ring_rgb, bg_rgb, blade_rgb, hilt_rgb, alpha, active):
        ck = (kind_key, size_px, alpha)
        sp = self._sprite_cache.get(ck)
        if sp is None:
            if len(self._sprite_cache) > 96:
                self._sprite_cache.clear()
            sp = _render_swords_sprite(size_px, ring_rgb, bg_rgb, blade_rgb, hilt_rgb, alpha=alpha, active=active)
            self._sprite_cache[ck] = sp
        return sp

    def clear_selection(self):
        self.selected_id = None
        self.hover_id = None
        self._card_rect = None
        self._close_rect = None

    def battle_at_pos(self, pos):
        mx, my = pos
        best, best_d = None, 18.0
        for sx, sy, rad, b in self._screen_hits:
            d = math.hypot(mx - sx, my - sy)
            if d <= max(13.0, rad + 4.0) and d < best_d:
                best_d = d
                best = b
        return best

    def handle_click(self, pos):
        """Verarbeitet Klicks auf Schlacht-Marker oder das Schließen-Symbol der Karte.
        Liefert True, wenn der Klick konsumiert wurde.
        """
        if self._close_rect is not None and self._close_rect.collidepoint(pos):
            self.selected_id = None
            return True
        if self._card_rect is not None and self._card_rect.collidepoint(pos):
            return True
        hit = self.battle_at_pos(pos)
        if hit is not None:
            self.selected_id = None if self.selected_id == hit["id"] else hit["id"]
            return True
        if self.selected_id is not None:
            self.selected_id = None
        return False

    def draw_marches(self, surf, day, view, base_w, base_h, map_w, map_h, zoom, fast_zoom=False):
        """Zeichnet große Heereszüge als breite, halbtransparente Fraktionspfeile (D.3)."""
        if not self.marches:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        sx_scale = map_w / vw
        sy_scale = map_h / vh

        for m in self.marches:
            d0, d1 = m["start_day"], m["end_day"]
            if day < d0 or day > d1 + 0.35:
                continue
            pts_n = m["points_norm"]
            if len(pts_n) < 2:
                continue
            prog = max(0.02, min(1.0, (day - d0) / max(0.2, d1 - d0)))
            fade_out = 1.0 if day <= d1 else max(0.0, 1.0 - (day - d1) / 0.35)
            if fade_out <= 0.02:
                continue

            # Sichtbare Teil-Polylinie bis zum aktuellen Marschfortschritt `prog`
            pts_sc = [((x * base_w - vx) * sx_scale, (y * base_h - vy) * sy_scale) for x, y in pts_n]
            seg_lens = [math.hypot(pts_sc[i + 1][0] - pts_sc[i][0], pts_sc[i + 1][1] - pts_sc[i][1])
                        for i in range(len(pts_sc) - 1)]
            total_l = sum(seg_lens)
            if total_l < 6.0:
                continue
            target_l = total_l * prog
            cur = [pts_sc[0]]
            acc = 0.0
            for i, sl in enumerate(seg_lens):
                if acc + sl >= target_l:
                    t = (target_l - acc) / max(1e-6, sl)
                    a, b = pts_sc[i], pts_sc[i + 1]
                    cur.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
                    break
                cur.append(pts_sc[i + 1])
                acc += sl
            if len(cur) < 2:
                continue

            # Bounding-Box auf dem Bildschirm prüfen (nur kleinen lokalen Overlay-Puffer anlegen -> < 0,15 ms!)
            xs = [p[0] for p in cur]
            ys = [p[1] for p in cur]
            w_base = (
                m["width_px"] * (0.34 + zoom * 0.65)
                if zoom < 0.85
                else m["width_px"] * (0.72 + zoom * 0.22)
            )
            w_arr = max(4.5, min(20.0, w_base))
            pad = int(math.ceil(w_arr * 2.2)) + 6
            r_box = pygame.Rect(
                int(math.floor(min(xs))) - pad,
                int(math.floor(min(ys))) - pad,
                int(math.ceil(max(xs) - min(xs))) + pad * 2,
                int(math.ceil(max(ys) - min(ys))) + pad * 2,
            ).clip(pygame.Rect(0, 0, map_w, map_h))
            if r_box.w <= 2 or r_box.h <= 2:
                continue

            fcol = self.faction_colors.get(m["faction"], (92, 112, 148))
            alpha_fill = int(round(118 * fade_out))
            alpha_edge = int(round(190 * fade_out))
            local_ss = pygame.Surface((r_box.w * 2, r_box.h * 2), pygame.SRCALPHA)
            loc_pts = [((p[0] - r_box.x) * 2.0, (p[1] - r_box.y) * 2.0) for p in cur]

            # Richtungsvektor an der Spitze (2x-Koordinaten für spiegelglatte Konturen)
            dx = loc_pts[-1][0] - loc_pts[-2][0]
            dy = loc_pts[-1][1] - loc_pts[-2][1]
            dl = math.hypot(dx, dy)
            if dl < 2e-3:
                continue
            ux, uy = dx / dl, dy / dl
            px, py = -uy, ux

            w_arr_ss = w_arr * 2.0
            head_len = max(20.0, w_arr_ss * 1.45)
            head_half = w_arr_ss * 1.08
            tip = loc_pts[-1]
            base_head = (tip[0] - ux * head_len, tip[1] - uy * head_len)

            # Schaft bis kurz vor Pfeilspitze
            shaft_pts = list(loc_pts[:-1])
            if math.hypot(tip[0] - loc_pts[-2][0], tip[1] - loc_pts[-2][1]) > head_len * 0.7:
                shaft_pts.append(base_head)
            if len(shaft_pts) >= 2:
                half_w = w_arr_ss * 0.44
                left_side, right_side = [], []
                for idx, pt in enumerate(shaft_pts):
                    if idx == 0:
                        tx, ty = shaft_pts[1][0] - pt[0], shaft_pts[1][1] - pt[1]
                    elif idx == len(shaft_pts) - 1:
                        tx, ty = pt[0] - shaft_pts[idx - 1][0], pt[1] - shaft_pts[idx - 1][1]
                    else:
                        tx, ty = shaft_pts[idx + 1][0] - shaft_pts[idx - 1][0], shaft_pts[idx + 1][1] - shaft_pts[idx - 1][1]
                    tl = math.hypot(tx, ty) or 1.0
                    nx, ny = -ty / tl, tx / tl
                    taper = 0.72 + 0.28 * (idx / max(1, len(shaft_pts) - 1))
                    left_side.append((pt[0] + nx * half_w * taper, pt[1] + ny * half_w * taper))
                    right_side.append((pt[0] - nx * half_w * taper, pt[1] - ny * half_w * taper))
                poly_shaft = left_side + list(reversed(right_side))
                pygame.draw.polygon(local_ss, (*fcol, alpha_fill), poly_shaft)
                pygame.draw.polygon(local_ss, (*fcol, alpha_edge), poly_shaft, 2)

            # Pfeilspitze
            head_poly = [
                tip,
                (base_head[0] + px * head_half, base_head[1] + py * head_half),
                (base_head[0] + ux * (head_len * 0.18), base_head[1] + uy * (head_len * 0.18)),
                (base_head[0] - px * head_half, base_head[1] - py * head_half),
            ]
            pygame.draw.polygon(local_ss, (*fcol, min(230, alpha_fill + 42)), head_poly)
            pygame.draw.polygon(local_ss, (42, 30, 22, alpha_edge), head_poly, 2)
            surf.blit(pygame.transform.smoothscale(local_ss, r_box.size), r_box.topleft)

    def draw_markers(self, surf, day, view, base_w, base_h, map_w, map_h, zoom, mouse=None, suppress_hover=False):
        """Zeichnet gekreuzte Schwerter (aktiv pulsierend, danach blasses Ausgangszeichen)."""
        self._screen_hits.clear()
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        sx_scale = map_w / vw
        sy_scale = map_h / vh
        now = time.perf_counter()
        if zoom < 0.85:
            scale_z = max(0.48, 0.30 + zoom * 0.65)
            min_sz_act = 10
            min_sz_past = 10
        else:
            scale_z = max(0.85, min(1.35, 0.80 + zoom * 0.16))
            min_sz_act = 16
            min_sz_past = 14

        for b in self.battles:
            if day < b["start_day"]:
                continue
            sx = (b["nx"] * base_w - vx) * sx_scale
            sy = (b["ny"] * base_h - vy) * sy_scale
            if sx < -36 or sx > map_w + 36 or sy < -36 or sy > map_h + 36:
                continue

            is_active = b["start_day"] <= day <= b["end_day"] + 0.65
            is_side = b["side_theater"]
            st = self.outcome_styles.get(b["outcome_side"], {})
            col_strong = tuple(st.get("color", (158, 52, 46)))
            col_pale = tuple(st.get("pale", (150, 134, 118)))

            ix, iy = int(round(sx)), int(round(sy))

            if is_active:
                base_sz = 20 if is_side else 26
                pulse = 1.0 + 0.10 * math.sin(now * 5.2)
                sz = max(min_sz_act, int(round(base_sz * scale_z * pulse / 2.0)) * 2)
                # Pulsierender Gefechtsring
                ring_r = int(round(sz * 0.52 + 3.0 * (0.5 + 0.5 * math.sin(now * 5.2))))
                ring_a = int(round((115 if is_side else 175) * (0.65 + 0.35 * math.sin(now * 5.2))))
                rs = pygame.Surface((ring_r * 2 + 6, ring_r * 2 + 6), pygame.SRCALPHA)
                rc = ring_r + 3
                pygame.draw.circle(rs, (214, 72, 42, ring_a), (rc, rc), ring_r, 2)
                surf.blit(rs, (ix - rc, iy - rc))

                sp = self._get_sprite(
                    f"act_{b['outcome_side']}_{int(is_side)}", sz,
                    (224, 98, 48) if not is_side else (196, 128, 84),
                    (46, 30, 26),
                    (246, 238, 220),
                    (224, 178, 86),
                    alpha=195 if is_side else 248,
                    active=True,
                )
                surf.blit(sp, (ix - sp.get_width() // 2, iy - sp.get_height() // 2))
                self._screen_hits.append((ix, iy, sz * 0.5, b))
            else:
                # Nach der Schlacht: kleineres, blasses Zeichen mit dem Ausgang bis Ende der Zeitleiste
                base_sz = 15 if is_side else 18
                sz = max(min_sz_past, int(round(base_sz * scale_z / 2.0)) * 2)
                sp = self._get_sprite(
                    f"past_{b['outcome_side']}_{int(is_side)}", sz,
                    col_strong if not is_side else col_pale,
                    (238, 229, 208),
                    col_strong if not is_side else col_pale,
                    (96, 78, 56),
                    alpha=145 if is_side else 198,
                    active=False,
                )
                surf.blit(sp, (ix - sp.get_width() // 2, iy - sp.get_height() // 2))
                self._screen_hits.append((ix, iy, sz * 0.52, b))

        # Hover ermitteln (nur wenn keine Gefährten-Route Vorrang hat)
        if mouse is not None and not suppress_hover and mouse[0] < map_w and mouse[1] < map_h:
            hit = self.battle_at_pos(mouse)
            self.hover_id = hit["id"] if hit is not None else None
        else:
            self.hover_id = None

        # Falls ausgewählte Schlacht nach Zeitsprung vor ihrem Beginn liegt, Auswahl zurücksetzen
        if self.selected_id is not None:
            sb = next((b for b in self.battles if b["id"] == self.selected_id), None)
            if sb is None or day < sb["start_day"]:
                self.selected_id = None

    def marker_rects(self, day, view, base_w, base_h, map_w, map_h, zoom, pad=4):
        """Berechnet Bildschirmsperrzonen aller sichtbaren Schlachtzeichen für Kollisionsvermeidung."""
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return []
        sx_scale = map_w / vw
        sy_scale = map_h / vh
        scale_z = max(0.48, 0.30 + zoom * 0.65) if zoom < 0.85 else max(0.85, min(1.35, 0.80 + zoom * 0.16))
        rects = []
        for b in self.battles:
            if day < b["start_day"]:
                continue
            sx = (b["nx"] * base_w - vx) * sx_scale
            sy = (b["ny"] * base_h - vy) * sy_scale
            if sx < -36 or sx > map_w + 36 or sy < -36 or sy > map_h + 36:
                continue
            is_active = b["start_day"] <= day <= b["end_day"] + 0.65
            is_side = b["side_theater"]
            if is_active:
                base_sz = 20 if is_side else 26
                sz = max(10 if zoom < 0.85 else 16, int(round(base_sz * scale_z * 1.10 / 2.0)) * 2)
            else:
                base_sz = 15 if is_side else 18
                sz = max(10 if zoom < 0.85 else 14, int(round(base_sz * scale_z / 2.0)) * 2)
            r = sz // 2 + pad
            rects.append(pygame.Rect(int(round(sx)) - r, int(round(sy)) - r, r * 2, r * 2))
        return rects

    def draw_card(self, surf, fonts, day, map_w, map_h, lang="de",
                  has_region_card=False, has_bottom_pill=False, map_style="papier"):
        """Zeichnet die Schlacht-Detailkarte im Pergament-/Atlas-/Kupferstich-Stil (Hover oder angeklickt)."""
        self._card_rect = None
        self._close_rect = None
        bid = self.selected_id or self.hover_id
        if not bid:
            return
        b = next((x for x in self.battles if x["id"] == bid), None)
        if b is None or day < b["start_day"]:
            return

        st = self.outcome_styles.get(b["outcome_side"], {})
        accent_raw = tuple(st.get("color", (146, 84, 52)))
        is_pinned = (self.selected_id == bid)

        if map_style == "nacht":
            bg_c = (24, 23, 30, 242)
            bd_c = (168, 142, 86, 224)
            in_c = (96, 80, 52, 165)
            div_c = (74, 66, 56)
            div2_c = (66, 58, 50)
            title_c = (232, 224, 204)
            lbl_c = (168, 158, 138)
            body_c = (212, 202, 182)
            sum_c = (196, 188, 168)
            grp_hdr_c = (154, 186, 128)
            grp_c = (206, 198, 178)
            cls_bg = (42, 39, 50)
            cls_bd = (128, 108, 72)
            cls_fg = (224, 214, 194)
            accent = tuple(min(255, int(c * 0.65 + 235 * 0.35)) for c in accent_raw)
        elif map_style == "farbe":
            bg_c = (232, 223, 198, 244)
            bd_c = (64, 52, 36, 235)
            in_c = (146, 118, 66, 175)
            div_c = (156, 142, 112)
            div2_c = (164, 148, 118)
            title_c = (36, 28, 20)
            lbl_c = (84, 68, 48)
            body_c = (48, 38, 26)
            sum_c = (54, 42, 30)
            grp_hdr_c = (68, 88, 48)
            grp_c = (46, 38, 28)
            cls_bg = (210, 198, 170)
            cls_bd = (108, 88, 62)
            cls_fg = (56, 40, 26)
            accent = accent_raw
        else:
            bg_c = (245, 237, 216, 246)
            bd_c = (62, 42, 24, 238)
            in_c = (176, 134, 62, 185)
            div_c = (194, 174, 138)
            div2_c = (204, 186, 150)
            title_c = (42, 28, 18)
            lbl_c = (112, 92, 66)
            body_c = (56, 42, 30)
            sum_c = (62, 48, 36)
            grp_hdr_c = (84, 102, 60)
            grp_c = (54, 44, 34)
            cls_bg = (226, 214, 188)
            cls_bd = (124, 102, 74)
            cls_fg = (76, 54, 38)
            accent = accent_raw

        f_hdr = fonts.get("panel_lbl") or fonts["small"]
        f_title = fonts.get("panel_med") or fonts["med"]
        f_body = fonts.get("panel_sm") or fonts["small"]

        card_w = min(355, max(280, map_w - 40))
        pad = 14
        inner_w = card_w - 2 * pad

        title_lines = _wrap_lines(b["name"].get(lang) or b["name"].get("de", ""), f_title, inner_w - 22)
        date_txt = b["date_display"].get(lang) or b["date_display"].get("de", "")
        opp_lines = _wrap_lines(b["opponents"].get(lang) or b["opponents"].get("de", ""), f_body, inner_w)
        out_lines = _wrap_lines(b["outcome"].get(lang) or b["outcome"].get("de", ""), f_body, inner_w)
        sum_lines = _wrap_lines(b["summary"].get(lang) or b["summary"].get("de", ""), f_body, inner_w)

        if b["groups"]:
            grp_txt = ", ".join(tr_track_name(lang, g) for g in b["groups"])
        else:
            grp_txt = tr(lang, "battle_none_groups")
        grp_lines = _wrap_lines(grp_txt, f_body, inner_w)

        # Gesamthöhe exakt vorab berechnen
        h = pad + 18 + len(title_lines) * 22 + 8
        h += 15 + len(opp_lines) * 18 + 6
        h += 15 + len(out_lines) * 18 + 8
        h += len(sum_lines) * 18 + 10
        h += 15 + len(grp_lines) * 17 + pad

        # Position links unten (über ggf. aktiver Routen-Hover-Leiste oder neben der Regions-Detailkarte)
        bx = 16
        bottom_margin = 56 if has_bottom_pill else 16
        by = map_h - h - bottom_margin
        if has_region_card:
            bx = min(map_w - card_w - 16, 466)
        by = max(56, by)
        card_rect = pygame.Rect(bx, by, card_w, h)
        self._card_rect = card_rect

        card = pygame.Surface((card_w, h), pygame.SRCALPHA)
        cr_full = card.get_rect()
        pygame.draw.rect(card, bg_c, cr_full, border_radius=8)
        pygame.draw.rect(card, bd_c, cr_full, 2, border_radius=8)
        pygame.draw.rect(card, in_c, cr_full.inflate(-6, -6), 1, border_radius=6)

        y = pad
        # Kleine Siege-Raute + Datum als edler historischer Kartenkopf (keine breite Akzentleiste)
        dx, dy_d = pad + 4, y + 6
        pygame.draw.polygon(card, accent, [(dx, dy_d - 4), (dx + 4, dy_d), (dx, dy_d + 4), (dx - 4, dy_d)])
        hdr_txt = date_txt.upper()
        if b["side_theater"]:
            hdr_txt += "  ·  " + tr(lang, "battle_side_theater")
        card.blit(f_hdr.render(hdr_txt, True, accent), (pad + 13, y))

        if is_pinned:
            cr = pygame.Rect(card_w - 28, 10, 18, 18)
            pygame.draw.rect(card, cls_bg, cr, border_radius=4)
            pygame.draw.rect(card, cls_bd, cr, 1, border_radius=4)
            pygame.draw.line(card, cls_fg, (cr.left + 5, cr.top + 5), (cr.right - 5, cr.bottom - 5), 2)
            pygame.draw.line(card, cls_fg, (cr.right - 5, cr.top + 5), (cr.left + 5, cr.bottom - 5), 2)
            self._close_rect = cr.move(card_rect.x, card_rect.y)

        y += 18
        for ln in title_lines:
            card.blit(f_title.render(ln, True, title_c), (pad, y))
            y += 22
        y += 3
        pygame.draw.line(card, div_c, (pad, y), (card_w - pad, y), 1)
        y += 6

        card.blit(f_hdr.render(tr(lang, "battle_opponents"), True, lbl_c), (pad, y))
        y += 15
        for ln in opp_lines:
            card.blit(f_body.render(ln, True, body_c), (pad, y))
            y += 18
        y += 6

        card.blit(f_hdr.render(tr(lang, "battle_outcome"), True, lbl_c), (pad, y))
        y += 15
        for ln in out_lines:
            card.blit(f_body.render(ln, True, accent), (pad, y))
            y += 18
        y += 8

        for ln in sum_lines:
            card.blit(f_body.render(ln, True, sum_c), (pad, y))
            y += 18
        y += 6
        pygame.draw.line(card, div2_c, (pad, y), (card_w - pad, y), 1)
        y += 5

        card.blit(f_hdr.render(tr(lang, "battle_groups"), True, grp_hdr_c), (pad, y))
        y += 15
        for ln in grp_lines:
            card.blit(f_body.render(ln, True, grp_c), (pad, y))
            y += 17

        surf.blit(card, card_rect.topleft)
