"""
Kartografische Tiefenzoom-Details (ab ~2.25x):
  - Auenland-Viertelgrenzen (vom Dreiviertelstein ausstrahlend) & Feldparzellen
  - Rammas Echor (Pelennor-Ringmauer) & Osgiliath-Dammbefestigung
  - Lokale/geheime Pfade (Steinkarren-Tal, Elbenpfad im Düsterwald, Auenlandwege)
  - Verifizierte Flussübergänge & zerstörte Brücken (Osgiliath, Tharbad u. a.)
  - Tolkien-Easter-Eggs im Düsterwald (zarte Spinnennetze ab 2.95x)

Rein auf pygame aufgebaut (kein PIL/numpy nötig), 2x-supersampelt mit gepolstertem
Pan-Cache (_PAD_PX = 170) und 0,00 ms Kosten unterhalb zoom < 2.25x.
"""

import json
import math
import os
import pygame

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_JSON = os.path.join(_BASE_DIR, "mikro_details.json")
KULTURLAND_JSON = os.path.join(_BASE_DIR, "kulturland.json")

_PAD_PX = 170
_MIN_ACTIVE_ZOOM = 2.25


def _h2(ix, iy, seed):
    """Deterministischer Hash [0..1) ohne PIL/numpy für organische Parzellen-Variation."""
    n = (int(ix) * 374761393 + int(iy) * 668265263 + int(seed) * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFF) / 16777216.0


def _point_in_poly(px, py, poly):
    inside = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / ((yj - yi) + 1e-9) + xi):
            inside = not inside
        j = i
    return inside


def _palette(map_style):
    if map_style == "nacht":
        return {
            "ink": (222, 214, 194, 175),
            "ink_soft": (212, 204, 184, 128),
            "wall": (226, 218, 198, 195),
            "parcel": (205, 196, 174, 88),
            "hedge": (132, 162, 120, 126),
            "pasture": (182, 174, 148, 86),
            "orchard": (166, 186, 128, 138),
            "furrow": (196, 188, 162, 74),
            "bridge": (232, 224, 202, 200),
            "web": (220, 216, 206, 86),
        }
    if map_style == "farbe":
        return {
            "ink": (54, 40, 28, 162),
            "ink_soft": (62, 46, 32, 122),
            "wall": (46, 34, 24, 188),
            "parcel": (76, 62, 42, 82),
            "hedge": (46, 82, 36, 138),
            "pasture": (92, 84, 54, 92),
            "orchard": (52, 92, 42, 148),
            "furrow": (92, 74, 48, 76),
            "bridge": (44, 30, 20, 192),
            "web": (228, 224, 210, 112),
        }
    return {
        "ink": (64, 48, 34, 152),
        "ink_soft": (78, 58, 42, 114),
        "wall": (52, 38, 26, 182),
        "parcel": (92, 72, 50, 74),
        "hedge": (68, 82, 46, 122),
        "pasture": (106, 88, 60, 82),
        "orchard": (70, 84, 48, 134),
        "furrow": (104, 82, 56, 68),
        "bridge": (48, 34, 22, 188),
        "web": (74, 58, 42, 84),
    }


def _blit_scaled_pad(surf, c, view, map_w, map_h):
    c_surf = c.get("surf")
    if c_surf is None:
        return False
    vx, vy, vw, vh = view
    vx0, vy0 = c["vx0"], c["vy0"]
    vw_cov, vh_cov = c["vw_cov"], c["vh_cov"]
    if vw <= 0 or vh <= 0 or vw_cov <= 0 or vh_cov <= 0:
        return False
    ix0, iy0 = max(vx, vx0), max(vy, vy0)
    ix1, iy1 = min(vx + vw, vx0 + vw_cov), min(vy + vh, vy0 + vh_cov)
    if ix1 <= ix0 or iy1 <= iy0:
        return False
    cw, ch = c_surf.get_size()
    sx0 = max(0, min(cw, int(round((ix0 - vx0) / vw_cov * cw))))
    sy0 = max(0, min(ch, int(round((iy0 - vy0) / vh_cov * ch))))
    sx1 = max(0, min(cw, int(round((ix1 - vx0) / vw_cov * cw))))
    sy1 = max(0, min(ch, int(round((iy1 - vy0) / vh_cov * ch))))
    sw_px, sh_px = sx1 - sx0, sy1 - sy0
    dx0 = int(round((ix0 - vx) / vw * map_w))
    dy0 = int(round((iy0 - vy) / vh * map_h))
    dx1 = int(round((ix1 - vx) / vw * map_w))
    dy1 = int(round((iy1 - vy) / vh * map_h))
    dw_px, dh_px = dx1 - dx0, dy1 - dy0
    if sw_px <= 0 or sh_px <= 0 or dw_px <= 0 or dh_px <= 0:
        return False
    sub = c_surf.subsurface(pygame.Rect(sx0, sy0, sw_px, sh_px))
    if sw_px == dw_px and sh_px == dh_px:
        surf.blit(sub, (dx0, dy0))
    else:
        surf.blit(pygame.transform.scale(sub, (dw_px, dh_px)), (dx0, dy0))
    return True


def _poly_bbox_1x(pts):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def _draw_dashed_polyline(surf, col, pts, dash_on, dash_off, width):
    """Zeichnet gestrichelte Polylinie in 2x-Pixelkoordinaten."""
    if len(pts) < 2:
        return
    draw_on = True
    rem = dash_on
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        dx = x1 - x0
        dy = y1 - y0
        seg_len = math.hypot(dx, dy)
        if seg_len < 0.5:
            continue
        ux, uy = dx / seg_len, dy / seg_len
        pos = 0.0
        while pos < seg_len - 1e-4:
            step = min(rem, seg_len - pos)
            if draw_on:
                ax, ay = x0 + ux * pos, y0 + uy * pos
                bx, by = x0 + ux * (pos + step), y0 + uy * (pos + step)
                pygame.draw.line(surf, col, (ax, ay), (bx, by), width)
            pos += step
            rem -= step
            if rem <= 1e-3:
                draw_on = not draw_on
                rem = dash_on if draw_on else dash_off


def _draw_dotted_polyline(surf, col, pts, step_px, r_px):
    """Zeichnet gleichmäßig punktierte Wegelinie in 2x-Pixelkoordinaten."""
    if len(pts) < 2 or step_px <= 0.5:
        return
    carry = 0.0
    r_int = max(1, int(round(r_px)))
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        dx = x1 - x0
        dy = y1 - y0
        seg_len = math.hypot(dx, dy)
        if seg_len < 0.5:
            continue
        ux, uy = dx / seg_len, dy / seg_len
        pos = carry
        while pos <= seg_len + 1e-3:
            px = int(round(x0 + ux * pos))
            py = int(round(y0 + uy * pos))
            pygame.draw.circle(surf, col, (px, py), r_int)
            pos += step_px
        carry = pos - seg_len


class MikroDetails:
    """Renderer für zoomgestaffelte Mikro-Topografie, Parzellen, Mauern, Furten & Spinnennetze."""

    def __init__(self, cfg, kult_cfg=None):
        mw, mh = cfg.get("map_size", [8192, 5632])
        self.map_w = float(mw)
        self.map_h = float(mh)
        self.dashed_lines = []
        self.fort_walls = []
        self.dotted_paths = []
        self.parcels = []
        self.bridges = []
        self.spiderwebs = []
        self.kultur_zones = []
        if kult_cfg:
            for idx, z in enumerate(kult_cfg.get("zones", [])):
                polys = z.get("polygons", [])
                all_pts = [p for poly in polys for p in poly]
                if not all_pts:
                    continue
                self.kultur_zones.append({
                    "id": z.get("id", f"kult_{idx}"),
                    "seed": 710 + idx * 131,
                    "pattern": z.get("pattern_type", "hedgerow_fields"),
                    "min_zoom": float(z.get("min_zoom", 2.7)),
                    "fine_zoom": float(z.get("fine_zoom", 3.6)),
                    "cell": float(z.get("cell_1x", 12.0)),
                    "angle": math.radians(float(z.get("orientation_deg", 0.0))),
                    "polys": [[(float(x), float(y)) for x, y in poly] for poly in polys],
                    "bbox": _poly_bbox_1x(all_pts),
                })

        for item in cfg.get("dashed_lines", []):
            pts = [(float(x) / self.map_w, float(y) / self.map_h) for x, y in item["pts"]]
            raw = item["pts"]
            self.dashed_lines.append({
                "min_zoom": float(item.get("min_zoom", 2.45)),
                "dash": item.get("dash", [6, 5]),
                "pts": pts,
                "bbox": _poly_bbox_1x(raw),
            })
        for item in cfg.get("fort_walls", []):
            pts = [(float(x) / self.map_w, float(y) / self.map_h) for x, y in item["pts"]]
            raw = item["pts"]
            self.fort_walls.append({
                "min_zoom": float(item.get("min_zoom", 2.35)),
                "pts": pts,
                "bbox": _poly_bbox_1x(raw),
            })
        for item in cfg.get("dotted_paths", []):
            pts = [(float(x) / self.map_w, float(y) / self.map_h) for x, y in item["pts"]]
            raw = item["pts"]
            self.dotted_paths.append({
                "min_zoom": float(item.get("min_zoom", 2.35)),
                "step": float(item.get("step", 4.0)),
                "pts": pts,
                "bbox": _poly_bbox_1x(raw),
            })
        for item in cfg.get("parcels", []):
            polys = []
            all_pts = []
            for poly in item.get("polys", []):
                polys.append([(float(x) / self.map_w, float(y) / self.map_h) for x, y in poly])
                all_pts.extend(poly)
            if all_pts:
                self.parcels.append({
                    "min_zoom": float(item.get("min_zoom", 2.65)),
                    "polys": polys,
                    "bbox": _poly_bbox_1x(all_pts),
                })
        for item in cfg.get("bridges", []):
            px, py = item["pos"]
            self.bridges.append({
                "min_zoom": float(item.get("min_zoom", 2.45)),
                "norm": (float(px) / self.map_w, float(py) / self.map_h),
                "pos": (float(px), float(py)),
                "angle": float(item.get("angle", 0.0)),
                "len": float(item.get("len", 10.0)),
                "broken": bool(item.get("broken", False)),
            })
        for item in cfg.get("spiderwebs", []):
            px, py = item["pos"]
            self.spiderwebs.append({
                "min_zoom": float(item.get("min_zoom", 2.95)),
                "norm": (float(px) / self.map_w, float(py) / self.map_h),
                "pos": (float(px), float(py)),
                "radius": float(item.get("radius", 13.0)),
            })

        self._cache = None
        self._big_pad = None
        self._layer_pad = None
        self._layer_dirty = None

    @classmethod
    def load(cls, json_path=None):
        path = json_path or DEFAULT_JSON
        if not os.path.isfile(path):
            return None
        try:
            with open(path, encoding="utf-8") as f:
                cfg = json.load(f)
            kult_cfg = None
            if os.path.isfile(KULTURLAND_JSON):
                with open(KULTURLAND_JSON, encoding="utf-8") as kf:
                    kult_cfg = json.load(kf)
            return cls(cfg, kult_cfg=kult_cfg)
        except (OSError, ValueError) as exc:
            print("[MikroDetails] Konnte JSON nicht laden:", exc)
            return None

    def _zoom_tier_mask(self, zoom):
        return (
            zoom >= 2.35,
            zoom >= 2.45,
            zoom >= 2.55,
            zoom >= 2.65,
            zoom >= 2.75,
            zoom >= 2.95,
            zoom >= 3.45,
            zoom >= 3.65,
        )

    def draw(self, surf, view, base_w, base_h, map_w, map_h, zoom, map_style="papier", fast_zoom=False):
        if zoom < _MIN_ACTIVE_ZOOM:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0 or map_w <= 0 or map_h <= 0:
            return
        sx_scale = map_w / vw
        sy_scale = map_h / vh
        zkey = (round(vw, 3), round(vh, 3), map_w, map_h, map_style, self._zoom_tier_mask(zoom))

        c = self._cache
        if c is not None and c["zkey"] == zkey:
            dx = int(round((c["vx"] - vx) * sx_scale))
            dy = int(round((c["vy"] - vy) * sy_scale))
            if abs(dx) <= _PAD_PX and abs(dy) <= _PAD_PX:
                ox = int(round((c["vx0"] - vx) * sx_scale))
                oy = int(round((c["vy0"] - vy) * sy_scale))
                if ox <= 0 and oy <= 0 and ox + c["surf"].get_width() >= map_w and oy + c["surf"].get_height() >= map_h:
                    surf.blit(c["surf"], (ox, oy))
                    return

        if fast_zoom:
            if c is not None and c.get("map_style") == map_style:
                _blit_scaled_pad(surf, c, view, map_w, map_h)
            return

        pad = _PAD_PX
        pw = int(map_w) + 2 * pad
        ph = int(map_h) + 2 * pad
        vx0 = vx - pad / sx_scale
        vy0 = vy - pad / sy_scale
        vw_cov = pw / sx_scale
        vh_cov = ph / sy_scale
        px_per_1x = sx_scale * (base_w / self.map_w)

        big = self._big_pad
        if big is None or big.get_size() != (pw * 2, ph * 2):
            big = self._big_pad = pygame.Surface((pw * 2, ph * 2), pygame.SRCALPHA)
        elif self._layer_dirty is not None and self._layer_dirty.w > 0 and self._layer_dirty.h > 0:
            od = self._layer_dirty
            big.fill((0, 0, 0, 0), pygame.Rect(od.x * 2, od.y * 2, od.w * 2, od.h * 2))
        else:
            big.fill((0, 0, 0, 0))

        # Sichtbare 1x-Datenkoordinaten innerhalb des gepolsterten Bereichs
        bx0_1x = vx0 / base_w * self.map_w - 40.0
        by0_1x = vy0 / base_h * self.map_h - 40.0
        bx1_1x = (vx0 + vw_cov) / base_w * self.map_w + 40.0
        by1_1x = (vy0 + vh_cov) / base_h * self.map_h + 40.0

        def _to_2x(nx, ny):
            return (
                ((nx * self.map_w / self.map_w * base_w) - vx) * sx_scale + pad,
                ((ny * self.map_h / self.map_h * base_h) - vy) * sy_scale + pad,
            )

        def _pt2x(nx, ny):
            return (
                ((nx * base_w - vx) * sx_scale + pad) * 2.0,
                ((ny * base_h - vy) * sy_scale + pad) * 2.0,
            )

        pal = _palette(map_style)
        min_x, min_y = 1e9, 1e9
        max_x, max_y = -1e9, -1e9

        def _touch(pt2):
            nonlocal min_x, min_y, max_x, max_y
            x1, y1 = pt2[0] * 0.5, pt2[1] * 0.5
            if x1 < min_x: min_x = x1
            if x1 > max_x: max_x = x1
            if y1 < min_y: min_y = y1
            if y1 > max_y: max_y = y1

        def _bbox_vis(bb):
            return not (bb[2] < bx0_1x or bb[0] > bx1_1x or bb[3] < by0_1x or bb[1] > by1_1x)

        # 1. Feldparzellen (Auenland, Lossarnach)
        p_col = pal["parcel"]
        p_w = max(2, int(round(1.6 * min(1.8, max(0.85, px_per_1x * 0.85)))))
        for par in self.parcels:
            if zoom < par["min_zoom"] or not _bbox_vis(par["bbox"]):
                continue
            for poly in par["polys"]:
                pts2 = [_pt2x(nx, ny) for nx, ny in poly]
                for p2 in pts2:
                    _touch(p2)
                pygame.draw.polygon(big, p_col, pts2, p_w)

        # 1b. Kuratierte Kulturland-Zonen (Paket F.2): nicht-wiederholende Nahzoom-Muster je Region
        for kz in self.kultur_zones:
            if zoom < kz["min_zoom"] or not _bbox_vis(kz["bbox"]):
                continue
            cell = max(6.0, kz["cell"])
            bb = kz["bbox"]
            vx0_z = max(bb[0], bx0_1x)
            vy0_z = max(bb[1], by0_1x)
            vx1_z = min(bb[2], bx1_1x)
            vy1_z = min(bb[3], by1_1x)
            if vx1_z <= vx0_z or vy1_z <= vy0_z:
                continue
            gx0 = int(math.floor(vx0_z / cell))
            gx1 = int(math.ceil(vx1_z / cell))
            gy0 = int(math.floor(vy0_z / cell))
            gy1 = int(math.ceil(vy1_z / cell))
            pat = kz["pattern"]
            seed_z = kz["seed"]
            fine = zoom >= kz["fine_zoom"]
            ang_base = kz["angle"]
            ca, sa = math.cos(ang_base), math.sin(ang_base)
            line_w = max(1, int(round(1.3 * min(1.6, max(0.8, px_per_1x * 0.75)))))
            for gy in range(gy0, gy1 + 1):
                for gx in range(gx0, gx1 + 1):
                    h0 = _h2(gx, gy, seed_z)
                    h1 = _h2(gx + 17, gy - 11, seed_z + 1)
                    h2 = _h2(gx - 23, gy + 31, seed_z + 2)
                    cx1 = (gx + 0.22 + 0.56 * h0) * cell
                    cy1 = (gy + 0.22 + 0.56 * h1) * cell
                    if not any(_point_in_poly(cx1, cy1, poly) for poly in kz["polys"]):
                        continue
                    # Lokale Drehung variiert organisch pro Parzelle, kein steifes Kachelraster
                    ang_loc = ang_base + (h2 - 0.5) * (0.28 if pat == "walled_farmland" else 0.72)
                    cl, sl = math.cos(ang_loc), math.sin(ang_loc)
                    if pat == "hedgerow_fields":
                        if h0 < 0.34:
                            continue
                        hw = cell * (0.34 + 0.20 * h1)
                        hh = cell * (0.28 + 0.18 * h2)
                        corners = [(-hw, -hh), (hw * 0.92, -hh * 1.06), (hw, hh * 0.88), (-hw * 0.94, hh)]
                        pts2 = [
                            _pt2x((cx1 + rx * cl - ry * sl) / self.map_w, (cy1 + rx * sl + ry * cl) / self.map_h)
                            for rx, ry in corners
                        ]
                        for p2 in pts2:
                            _touch(p2)
                        pygame.draw.polygon(big, pal["hedge"], pts2, line_w)
                        if fine:
                            for t_f in (-0.45, 0.0, 0.45):
                                ax, ay = cx1 - hw * 0.65 * cl - hh * t_f * sl, cy1 - hw * 0.65 * sl + hh * t_f * cl
                                bx, by = cx1 + hw * 0.65 * cl - hh * t_f * sl, cy1 + hw * 0.65 * sl + hh * t_f * cl
                                pygame.draw.line(big, pal["furrow"], _pt2x(ax / self.map_w, ay / self.map_h), _pt2x(bx / self.map_w, by / self.map_h), 1)
                    elif pat == "village_plots":
                        if h0 < 0.28:
                            continue
                        hw = cell * (0.36 + 0.16 * h1)
                        hh = cell * (0.24 + 0.16 * h2)
                        corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]
                        pts2 = [
                            _pt2x((cx1 + rx * cl - ry * sl) / self.map_w, (cy1 + rx * sl + ry * cl) / self.map_h)
                            for rx, ry in corners
                        ]
                        for p2 in pts2:
                            _touch(p2)
                        pygame.draw.polygon(big, p_col, pts2, line_w)
                        if fine:
                            p_mid0 = _pt2x((cx1 - hw * 0.7 * cl) / self.map_w, (cy1 - hw * 0.7 * sl) / self.map_h)
                            p_mid1 = _pt2x((cx1 + hw * 0.7 * cl) / self.map_w, (cy1 + hw * 0.7 * sl) / self.map_h)
                            pygame.draw.line(big, pal["furrow"], p_mid0, p_mid1, 1)
                    elif pat == "open_pastures":
                        # Rohan: sehr weite, luftige Weidezäune & Koppeln (klar offener als Auenland)
                        if h0 < 0.56:
                            continue
                        span = cell * (0.42 + 0.24 * h1)
                        bend = cell * (0.12 * (h2 - 0.5))
                        p0 = _pt2x((cx1 - span * cl) / self.map_w, (cy1 - span * sl) / self.map_h)
                        pm = _pt2x((cx1 - bend * sl) / self.map_w, (cy1 + bend * cl) / self.map_h)
                        p1 = _pt2x((cx1 + span * cl) / self.map_w, (cy1 + span * sl) / self.map_h)
                        _touch(p0)
                        _touch(p1)
                        pygame.draw.lines(big, pal["pasture"], False, (p0, pm, p1), line_w)
                        if fine and h2 > 0.52:
                            tk = max(2.2, cell * 0.08)
                            ptk = _pt2x((cx1 + span * cl - tk * sl) / self.map_w, (cy1 + span * sl + tk * cl) / self.map_h)
                            pygame.draw.line(big, pal["pasture"], p1, ptk, 1)
                    elif pat == "walled_farmland":
                        if h0 < 0.24:
                            continue
                        hw = cell * (0.42 + 0.14 * h1)
                        hh = cell * (0.20 + 0.12 * h2)
                        corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]
                        pts2 = [
                            _pt2x((cx1 + rx * ca - ry * sa) / self.map_w, (cy1 + rx * sa + ry * ca) / self.map_h)
                            for rx, ry in corners
                        ]
                        for p2 in pts2:
                            _touch(p2)
                        pygame.draw.polygon(big, p_col, pts2, line_w)
                        if fine:
                            for t_f in (-0.35, 0.35):
                                ax, ay = cx1 - hw * 0.78 * ca - hh * t_f * sa, cy1 - hw * 0.78 * sa + hh * t_f * ca
                                bx, by = cx1 + hw * 0.78 * ca - hh * t_f * sa, cy1 + hw * 0.78 * sa + hh * t_f * ca
                                pygame.draw.line(big, pal["furrow"], _pt2x(ax / self.map_w, ay / self.map_h), _pt2x(bx / self.map_w, by / self.map_h), 1)
                    elif pat == "orchards_vineyards":
                        if h0 < 0.38:
                            continue
                        span = cell * 0.36
                        r_dot = max(1, int(round(1.3 * min(1.5, max(0.8, px_per_1x * 0.7)))))
                        steps = 4 if fine else 3
                        for s_i in range(steps):
                            tf = (s_i / float(steps - 1) - 0.5) * 2.0
                            dx_1x = cx1 + tf * span * cl
                            dy_1x = cy1 + tf * span * sl
                            p_dot = _pt2x(dx_1x / self.map_w, dy_1x / self.map_h)
                            _touch(p_dot)
                            pygame.draw.circle(big, pal["orchard"], (int(round(p_dot[0])), int(round(p_dot[1]))), r_dot)

        # 2. Viertelgrenzen (gestrichelt)
        d_col = pal["ink_soft"]
        d_w = max(2, int(round(2.0 * min(1.8, max(0.9, px_per_1x)))))
        for dl in self.dashed_lines:
            if zoom < dl["min_zoom"] or not _bbox_vis(dl["bbox"]):
                continue
            pts2 = [_pt2x(nx, ny) for nx, ny in dl["pts"]]
            for p2 in pts2:
                _touch(p2)
            on_len = dl["dash"][0] * 2.0 * max(1.0, px_per_1x * 0.85)
            off_len = dl["dash"][1] * 2.0 * max(1.0, px_per_1x * 0.85)
            _draw_dashed_polyline(big, d_col, pts2, on_len, off_len, d_w)

        # 3. Punktiert lokale Pfade (Steinkarren-Tal, Elbenpfad, Dorfwege)
        pt_col = pal["ink"]
        for dp in self.dotted_paths:
            if zoom < dp["min_zoom"] or not _bbox_vis(dp["bbox"]):
                continue
            pts2 = [_pt2x(nx, ny) for nx, ny in dp["pts"]]
            for p2 in pts2:
                _touch(p2)
            step2 = dp["step"] * 2.0 * max(0.9, min(1.8, px_per_1x * 0.9))
            r_pt = max(1.5, min(2.6, 1.45 * px_per_1x * 0.85))
            _draw_dotted_polyline(big, pt_col, pts2, step2, r_pt)

        # 4. Ringmauer Rammas Echor & Damm-Forts
        w_col = pal["wall"]
        w_thick = max(2, int(round(2.4 * min(1.9, max(0.9, px_per_1x * 0.95)))))
        for fw in self.fort_walls:
            if zoom < fw["min_zoom"] or not _bbox_vis(fw["bbox"]):
                continue
            pts2 = [_pt2x(nx, ny) for nx, ny in fw["pts"]]
            for p2 in pts2:
                _touch(p2)
            _draw_dashed_polyline(big, w_col, pts2, 8.0 * max(1.0, px_per_1x * 0.7), 3.6 * max(1.0, px_per_1x * 0.7), w_thick)
            # Feine Zinnen-Ticks entlang der Mauer
            for i in range(len(pts2) - 1):
                x0, y0 = pts2[i]
                x1, y1 = pts2[i + 1]
                dx, dy = x1 - x0, y1 - y0
                ln = math.hypot(dx, dy)
                if ln < 4.0:
                    continue
                nx_perp, ny_perp = -dy / ln * 4.5, dx / ln * 4.5
                steps = max(2, int(ln / 16.0))
                for s in range(1, steps):
                    t = s / float(steps)
                    tx, ty = x0 + dx * t, y0 + dy * t
                    pygame.draw.line(big, w_col, (tx, ty), (tx + nx_perp, ty + ny_perp), max(1, w_thick - 1))

        # 5. CK3-Brücken & Furten (inkl. gebrochener Osgiliath-Brücke)
        b_col = pal["bridge"]
        b_w = max(2, int(round(2.4 * min(1.8, max(0.9, px_per_1x * 0.9)))))
        for br in self.bridges:
            if zoom < br["min_zoom"]:
                continue
            px1x, py1x = br["pos"]
            if px1x < bx0_1x or px1x > bx1_1x or py1x < by0_1x or py1x > by1_1x:
                continue
            cx2, cy2 = _pt2x(*br["norm"])
            _touch((cx2, cy2))
            half_l = br["len"] * px_per_1x * 1.1
            off_n = max(3.2, 2.4 * px_per_1x)
            rad = math.radians(br["angle"])
            ux, uy = math.cos(rad), math.sin(rad)
            nx, ny = -uy * off_n, ux * off_n
            for side in (-1.0, 1.0):
                ox, oy = nx * side, ny * side
                if br["broken"]:
                    gap = half_l * 0.34
                    p_a0 = (cx2 - ux * half_l + ox, cy2 - uy * half_l + oy)
                    p_a1 = (cx2 - ux * gap + ox, cy2 - uy * gap + oy)
                    p_b0 = (cx2 + ux * gap + ox, cy2 + uy * gap + oy)
                    p_b1 = (cx2 + ux * half_l + ox, cy2 + uy * half_l + oy)
                    pygame.draw.line(big, b_col, p_a0, p_a1, b_w)
                    pygame.draw.line(big, b_col, p_b0, p_b1, b_w)
                else:
                    p0 = (cx2 - ux * half_l + ox, cy2 - uy * half_l + oy)
                    p1 = (cx2 + ux * half_l + ox, cy2 + uy * half_l + oy)
                    pygame.draw.line(big, b_col, p0, p1, b_w)
            _touch((cx2 - half_l, cy2 - half_l))
            _touch((cx2 + half_l, cy2 + half_l))

        # 6. Düsterwald Spinnennetze (ab 2.95x)
        web_col = pal["web"]
        for wb in self.spiderwebs:
            if zoom < wb["min_zoom"]:
                continue
            px1x, py1x = wb["pos"]
            if px1x < bx0_1x or px1x > bx1_1x or py1x < by0_1x or py1x > by1_1x:
                continue
            cx2, cy2 = _pt2x(*wb["norm"])
            rad2 = wb["radius"] * px_per_1x * 1.15
            _touch((cx2 - rad2, cy2 - rad2))
            _touch((cx2 + rad2, cy2 + rad2))
            n_spokes = 7
            for si in range(n_spokes):
                ang = (si / float(n_spokes)) * math.pi * 2.0 + 0.3
                ex = cx2 + math.cos(ang) * rad2
                ey = cy2 + math.sin(ang) * rad2
                pygame.draw.line(big, web_col, (cx2, cy2), (ex, ey), 2)
            for ring_frac in (0.36, 0.65, 0.94):
                rr = rad2 * ring_frac
                pts_r = []
                for si in range(n_spokes + 1):
                    ang = ((si % n_spokes) / float(n_spokes)) * math.pi * 2.0 + 0.3
                    ang_mid = ang + math.pi / float(n_spokes)
                    pts_r.append((cx2 + math.cos(ang) * rr, cy2 + math.sin(ang) * rr))
                    if si < n_spokes:
                        pts_r.append((cx2 + math.cos(ang_mid) * rr * 0.86, cy2 + math.sin(ang_mid) * rr * 0.86))
                pygame.draw.lines(big, web_col, False, pts_r, 1)

        if max_x >= min_x:
            dirty = pygame.Rect(
                int(math.floor(min_x)) - 10,
                int(math.floor(min_y)) - 10,
                int(math.ceil(max_x - min_x)) + 20,
                int(math.ceil(max_y - min_y)) + 20,
            ).clip(pygame.Rect(0, 0, pw, ph))
        else:
            dirty = pygame.Rect(0, 0, 0, 0)

        layer = self._layer_pad
        prev_ld = self._layer_dirty
        if layer is None or layer.get_size() != (pw, ph):
            layer = self._layer_pad = pygame.Surface((pw, ph), pygame.SRCALPHA)
        elif prev_ld is not None and prev_ld.w > 0 and prev_ld.h > 0:
            layer.fill((0, 0, 0, 0), prev_ld)
        else:
            layer.fill((0, 0, 0, 0))
        self._layer_dirty = dirty

        if dirty.w > 0 and dirty.h > 0:
            src = pygame.Rect(dirty.x * 2, dirty.y * 2, dirty.w * 2, dirty.h * 2)
            layer.blit(pygame.transform.smoothscale(big.subsurface(src), dirty.size), dirty.topleft)

        self._cache = {
            "zkey": zkey,
            "map_style": map_style,
            "vx": vx,
            "vy": vy,
            "vx0": vx0,
            "vy0": vy0,
            "vw_cov": vw_cov,
            "vh_cov": vh_cov,
            "surf": layer,
        }
        surf.blit(layer, (-pad, -pad))
