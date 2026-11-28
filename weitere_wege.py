"""
Paket D.1: Weitere Wege neben den Gefährten (Schwarze Reiter, Gollum, Uruk-hai,
Flotte der Korsaren, Heer aus Minas Morgul).

Datengetrieben aus `weitere_wege.json`, rein auf pygame aufgebaut (ohne PIL/numpy),
im Wikimedia-Modus sauber ausgeblendet. Deutlich dünner und blasser als die
Gefährten-Routen, ohne Hover-Vorrang, einzeln in der Legende oder komplett per
Taste W / Ebenen-Menü ein- und ausblendbar.
"""

import json
import math
import os
import pygame

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_JSON = os.path.join(_BASE_DIR, "weitere_wege.json")

_INK_SOFT = (64, 52, 42)


def _draw_mini_emblem(surf, cx, cy, r, icon, fg):
    """Feines, eigenes Siegel-Emblem für die 5 weiteren Wege."""
    s = r * 0.72
    if icon == "crown":
        pts = [
            (cx - s * 0.72, cy + s * 0.48),
            (cx - s * 0.78, cy - s * 0.32),
            (cx - s * 0.30, cy + s * 0.05),
            (cx, cy - s * 0.65),
            (cx + s * 0.30, cy + s * 0.05),
            (cx + s * 0.78, cy - s * 0.32),
            (cx + s * 0.72, cy + s * 0.48),
        ]
        pygame.draw.polygon(surf, fg, pts)
    elif icon == "eye_small":
        pygame.draw.ellipse(surf, fg, pygame.Rect(cx - s * 0.78, cy - s * 0.42, s * 1.56, s * 0.84), max(1, int(round(s * 0.24))))
        pygame.draw.circle(surf, fg, (int(round(cx)), int(round(cy))), max(1, int(round(s * 0.26))))
    elif icon == "hand":
        # Weiße Hand Isengarts (stilisiert)
        pygame.draw.circle(surf, fg, (int(round(cx)), int(round(cy + s * 0.25))), max(2, int(round(s * 0.38))))
        for ang_deg in (-52, -24, 0, 24, 52):
            a = math.radians(ang_deg - 90)
            pygame.draw.line(
                surf, fg,
                (cx + math.cos(a) * s * 0.22, cy + s * 0.15 + math.sin(a) * s * 0.22),
                (cx + math.cos(a) * s * 0.82, cy + s * 0.10 + math.sin(a) * s * 0.82),
                max(1, int(round(s * 0.22))),
            )
    elif icon == "ship":
        hull = [
            (cx - s * 0.72, cy + s * 0.22),
            (cx + s * 0.72, cy + s * 0.22),
            (cx + s * 0.46, cy + s * 0.56),
            (cx - s * 0.46, cy + s * 0.56),
        ]
        sail = [
            (cx - s * 0.08, cy - s * 0.72),
            (cx + s * 0.58, cy + s * 0.12),
            (cx - s * 0.38, cy + s * 0.12),
        ]
        pygame.draw.polygon(surf, fg, hull)
        pygame.draw.polygon(surf, fg, sail)
    elif icon == "iron_crown":
        # Zackenkrone des Hexenkönigs (spitze hohe Zinken)
        pts = [
            (cx - s * 0.72, cy + s * 0.56),
            (cx - s * 0.68, cy - s * 0.42),
            (cx - s * 0.34, cy + s * 0.08),
            (cx, cy - s * 0.86),
            (cx + s * 0.34, cy + s * 0.08),
            (cx + s * 0.68, cy - s * 0.42),
            (cx + s * 0.72, cy + s * 0.56),
        ]
        pygame.draw.polygon(surf, fg, pts)
    elif icon == "bow":
        # Waldläufer-Bogen & Pfeil für Faramir
        rect = pygame.Rect(cx - s * 0.62, cy - s * 0.72, s * 1.10, s * 1.44)
        pygame.draw.arc(surf, fg, rect, -math.pi * 0.45, math.pi * 0.45, max(2, int(round(s * 0.22))))
        pygame.draw.line(surf, fg, (cx - s * 0.56, cy), (cx + s * 0.72, cy), max(1, int(round(s * 0.18))))
        pygame.draw.polygon(surf, fg, [
            (cx + s * 0.82, cy),
            (cx + s * 0.46, cy - s * 0.24),
            (cx + s * 0.46, cy + s * 0.24),
        ])
    elif icon == "horse_helm":
        # Königlicher Reiterhelm / weißes Pferde-Wappen Rohans für Théoden & Éowyn
        pts = [
            (cx - s * 0.54, cy + s * 0.64),
            (cx - s * 0.46, cy - s * 0.14),
            (cx - s * 0.18, cy - s * 0.62),
            (cx + s * 0.18, cy - s * 0.76),
            (cx + s * 0.68, cy - s * 0.24),
            (cx + s * 0.48, cy + s * 0.04),
            (cx + s * 0.16, cy - s * 0.06),
            (cx + s * 0.34, cy + s * 0.64),
        ]
        pygame.draw.polygon(surf, fg, pts)
        # Feine Mähne/Helmbusch
        mane = [
            (cx - s * 0.58, cy + s * 0.18),
            (cx - s * 0.74, cy - s * 0.34),
            (cx - s * 0.36, cy - s * 0.72),
            (cx - s * 0.26, cy - s * 0.36),
        ]
        pygame.draw.polygon(surf, fg, mane)
    elif icon == "spear":
        # Rohirrim-Lanze mit Wimpel für Éomer
        pygame.draw.line(
            surf, fg,
            (cx - s * 0.62, cy + s * 0.66),
            (cx + s * 0.56, cy - s * 0.58),
            max(1, int(round(s * 0.22))),
        )
        pygame.draw.polygon(surf, fg, [
            (cx + s * 0.72, cy - s * 0.74),
            (cx + s * 0.28, cy - s * 0.54),
            (cx + s * 0.50, cy - s * 0.30),
        ])
        pygame.draw.polygon(surf, fg, [
            (cx + s * 0.28, cy - s * 0.28),
            (cx - s * 0.36, cy - s * 0.42),
            (cx + s * 0.02, cy - s * 0.02),
        ])
    else:  # "mace" / Morgul-Stern
        for k in range(4):
            a = math.radians(k * 45)
            dx, dy = math.cos(a) * s * 0.72, math.sin(a) * s * 0.72
            pygame.draw.line(surf, fg, (cx - dx, cy - dy), (cx + dx, cy + dy), max(1, int(round(s * 0.22))))
        pygame.draw.circle(surf, fg, (int(round(cx)), int(round(cy))), max(2, int(round(s * 0.30))))


class OtherPathsLayer:
    """Verwaltet und zeichnet die 5 weiteren Wege (Paket D.1)."""

    def __init__(self, cfg):
        mw, mh = cfg.get("map_size", [8192, 5632])
        self.map_w = float(mw)
        self.map_h = float(mh)
        self.paths = []
        self.enabled = {}
        self._seal_cache = {}
        self._dense = {}

        for p in cfg.get("paths", []):
            pid = p["id"]
            kfs = []
            pre_min_anchors = []
            for kf in p.get("keyframes", []):
                px, py = kf["pos_1x"]
                d_val = float(kf["day"])
                kfs.append((d_val, float(px) / self.map_w, float(py) / self.map_h))
                if "film_minute" in kf and kf["film_minute"] is not None:
                    pre_min_anchors.append((float(kf["film_minute"]), d_val))
            kfs.sort(key=lambda t: t[0])
            pre_min_anchors.sort(key=lambda t: t[0])
            entry = {
                "id": pid,
                "name": p.get("name", {"de": pid, "en": pid}),
                "name_after_switch": p.get("name_after_switch"),
                "icon": p.get("icon", "crown"),
                "color": tuple(p.get("color", (110, 96, 86))),
                "color_after_switch": tuple(p["color_after_switch"]) if p.get("color_after_switch") else None,
                "switch_day": float(p["switch_day"]) if p.get("switch_day") is not None else None,
                "note": p.get("note", {"de": "", "en": ""}),
                "keyframes": kfs,
                "pre_min_anchors": pre_min_anchors,
            }
            self.paths.append(entry)
            self.enabled[pid] = True
            self._dense[pid] = self._sample_polyline(kfs)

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

    def _sample_polyline(self, kfs, steps_per_seg=8):
        """Sanfte Catmull-Rom-Zwischenpunkte mit Tageswerten für weiche Kurven."""
        if len(kfs) < 2:
            return list(kfs)
        out = []
        n = len(kfs)
        for i in range(n - 1):
            p0 = kfs[max(0, i - 1)]
            p1 = kfs[i]
            p2 = kfs[i + 1]
            p3 = kfs[min(n - 1, i + 2)]
            for s in range(steps_per_seg):
                t = s / float(steps_per_seg)
                t2 = t * t
                t3 = t2 * t
                d = p1[0] + (p2[0] - p1[0]) * t
                x = 0.5 * (
                    (2.0 * p1[1])
                    + (-p0[1] + p2[1]) * t
                    + (2.0 * p0[1] - 5.0 * p1[1] + 4.0 * p2[1] - p3[1]) * t2
                    + (-p0[1] + 3.0 * p1[1] - 3.0 * p2[1] + p3[1]) * t3
                )
                y = 0.5 * (
                    (2.0 * p1[2])
                    + (-p0[2] + p2[2]) * t
                    + (2.0 * p0[2] - 5.0 * p1[2] + 4.0 * p2[2] - p3[2]) * t2
                    + (-p0[2] + 3.0 * p1[2] - 3.0 * p2[2] + p3[2]) * t3
                )
                out.append((d, x, y))
        out.append(kfs[-1])
        return out

    def toggle_path(self, pid):
        if pid in self.enabled:
            self.enabled[pid] = not self.enabled[pid]

    def is_enabled(self, pid):
        return bool(self.enabled.get(pid, True))

    def effective_day(self, entry, day, minute=None):
        """Rechnet während des Film-Vorlaufs (z. B. Min 18..40: Ritt der Schwarzen Reiter
        aus Minas Morgul bis ins Auenland) die Filmminute sauber auf den Vorlauf-Tag um.
        """
        anchors = entry.get("pre_min_anchors")
        if anchors and minute is not None and day <= 0.0:
            m0, d0 = anchors[0]
            m_end, d_end = anchors[-1]
            if minute < m0:
                return d0 - 1.0  # noch nicht aufgebrochen
            if minute <= m_end:
                for i in range(len(anchors) - 1):
                    ma, da = anchors[i]
                    mb, db = anchors[i + 1]
                    if ma <= minute <= mb:
                        u = (minute - ma) / max(1e-6, mb - ma)
                        return da + (db - da) * u
                return d_end
        return float(day)

    def path_active(self, entry, day, minute=None):
        kfs = entry["keyframes"]
        if not kfs:
            return False
        ed = self.effective_day(entry, day, minute=minute)
        return kfs[0][0] <= ed <= kfs[-1][0]

    def path_color(self, entry, day):
        sw = entry["switch_day"]
        if sw is not None and day >= sw and entry["color_after_switch"] is not None:
            return entry["color_after_switch"]
        return entry["color"]

    def path_label(self, entry, day, lang="de"):
        sw = entry["switch_day"]
        if sw is not None and day >= sw and entry["name_after_switch"]:
            return entry["name_after_switch"].get(lang) or entry["name_after_switch"].get("de", "")
        return entry["name"].get(lang) or entry["name"].get("de", "")

    def get_seal_surface(self, color, icon, radius=6, faded=False):
        """Filigranes 4x-supersampeltes Siegel mit hauchfeinem Sepia-Rand (keine Pixelkanten)."""
        r_key = round(float(radius), 1)
        key = (color, icon, r_key, faded)
        sp = self._seal_cache.get(key)
        if sp is not None:
            return sp
        ss = 4
        dim = int(math.ceil((r_key + 3.0) * 2))
        big = pygame.Surface((dim * ss, dim * ss), pygame.SRCALPHA)
        c = dim * ss * 0.5
        r = r_key * ss
        alpha = 148 if faded else 232
        halo_col = (248, 242, 226, 52 if faded else 88)
        ring_col = (58, 44, 32, int(alpha * 0.88))
        fill_col = (*color[:3], alpha)
        inner_hi = (252, 246, 232, 65 if faded else 108)
        fg_col = (248, 242, 228, alpha)
        pygame.draw.circle(big, halo_col, (c, c), r + 1.45 * ss)
        pygame.draw.circle(big, ring_col, (c, c), r + 0.78 * ss)
        pygame.draw.circle(big, fill_col, (c, c), r)
        pygame.draw.circle(big, inner_hi, (c, c), max(1.0, r - 0.52 * ss), max(1, int(round(0.55 * ss))))
        _draw_mini_emblem(big, c, c, r * 0.96, icon, fg_col)
        sp = pygame.transform.smoothscale(big, (dim, dim))
        self._seal_cache[key] = sp
        return sp

    def draw(self, surf, day, view, base_w, base_h, map_w, map_h, zoom, fade_all=False, fast_zoom=False, minute=None, draw_seals=True):
        """Zeichnet alle eingeschalteten weiteren Wege dünner & blasser als die Gefährten.
        Liefert eine Liste sichtbarer Siegel `[(pos, surf, pid, ended)]`, damit der HUD-Pass
        zusammengeschlossene Gruppen & Heere gemeinsam umschließen kann.
        """
        seals_out = []
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return seals_out
        sx_scale = map_w / vw
        sy_scale = map_h / vh

        for entry in self.paths:
            pid = entry["id"]
            if not self.enabled.get(pid, True):
                continue
            pts_d = self._dense[pid]
            if len(pts_d) < 2:
                continue
            eff_d = self.effective_day(entry, day, minute=minute)
            d_start = pts_d[0][0]
            if eff_d < d_start:
                continue

            # Zurückgelegte Strecke bis `eff_d` (nach Wegende blasser liegen lassen)
            ended = eff_d > pts_d[-1][0]
            sw = entry["switch_day"]
            base_col = entry["color"]
            sw_col = entry["color_after_switch"] or base_col

            # Mit Pergamentton entsättigen -> zurückhaltend, blasser als Gefährten
            mix_p = 0.55 if (fade_all or ended) else 0.34
            parch = (224, 214, 192)
            col1 = tuple(int(base_col[i] * (1.0 - mix_p) + parch[i] * mix_p) for i in range(3))
            col2 = tuple(int(sw_col[i] * (1.0 - mix_p) + parch[i] * mix_p) for i in range(3))
            case_col = tuple(int(_INK_SOFT[i] * (1.0 - mix_p * 0.7) + parch[i] * (mix_p * 0.7)) for i in range(3))

            seg_a = []
            seg_b = []
            cur_pos = None
            for i in range(len(pts_d) - 1):
                d0, x0, y0 = pts_d[i]
                d1, x1, y1 = pts_d[i + 1]
                if d0 > eff_d:
                    break
                p0_sc = ((x0 * base_w - vx) * sx_scale, (y0 * base_h - vy) * sy_scale)
                if d1 <= eff_d:
                    p1_sc = ((x1 * base_w - vx) * sx_scale, (y1 * base_h - vy) * sy_scale)
                    cur_pos = p1_sc
                else:
                    t = (eff_d - d0) / max(1e-6, d1 - d0)
                    xm = x0 + (x1 - x0) * t
                    ym = y0 + (y1 - y0) * t
                    p1_sc = ((xm * base_w - vx) * sx_scale, (ym * base_h - vy) * sy_scale)
                    cur_pos = p1_sc

                target = seg_b if (sw is not None and d0 >= sw) else seg_a
                if not target:
                    target.append(p0_sc)
                target.append(p1_sc)
                if d1 > eff_d:
                    break

            w_line = 2 if zoom >= 1.8 else 1
            for pts_sc, col in ((seg_a, col1), (seg_b, col2)):
                if len(pts_sc) < 2:
                    continue
                # Gestrichelte, dünne Spur (deutlich zurückhaltender als volle Gefährten-Linien)
                for idx in range(0, len(pts_sc) - 1):
                    a, b = pts_sc[idx], pts_sc[idx + 1]
                    if (max(a[0], b[0]) < -20 or min(a[0], b[0]) > map_w + 20 or
                            max(a[1], b[1]) < -20 or min(a[1], b[1]) > map_h + 20):
                        continue
                    if (idx % 2) == 0 or fast_zoom:
                        pygame.draw.line(surf, case_col, a, b, w_line + 2)
                        pygame.draw.line(surf, col, a, b, w_line)

            # Kleines filigranes Siegel an der aktuellen Position (oder gesammelt zurückgeben für Gruppen-Umschließung)
            if cur_pos is not None:
                px, py = cur_pos[0], cur_pos[1]
                if -24 <= px <= map_w + 24 and -24 <= py <= map_h + 24:
                    seal_col = self.path_color(entry, day)
                    r = 4.9 if ended else 5.8
                    sp = self.get_seal_surface(seal_col, entry["icon"], radius=r, faded=(ended or fade_all))
                    if draw_seals:
                        surf.blit(sp, (int(round(px)) - sp.get_width() // 2, int(round(py)) - sp.get_height() // 2))
                    else:
                        is_hostile = (
                            pid in ("black_riders", "morgul_host", "witch_king")
                            or (pid == "corsair_fleet" and (sw is None or eff_d < sw))
                            or (pid == "uruk_hai" and eff_d >= 158.25)
                        )
                        seals_out.append({
                            "pos": (px, py),
                            "surf": sp,
                            "r": r,
                            "id": pid,
                            "ended": ended,
                            "secondary": True,
                            "highlight": False,
                            "hostile": is_hostile,
                        })
        return seals_out
