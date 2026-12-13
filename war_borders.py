"""
Schritt 6b (Nachtrag E2): Dynamische Gebietsgrenzen im Lauf des Dritten Zeitalters.

Rendert direkt in exakter Bildschirm-Auflösung aus dem vollen 8192x5632-Provinzraster
(via memory-mapped provinces.npy), sodass Grenzen und besetzte Regionen bei JEDER
Zoomstufe (auch bei Maximalzoom) gestochen scharf bleiben – null Unschärfe!
"""

import json
import os
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
GRENZEN_JSON = os.path.join(REPO_DIR, "grenzen_ringkrieg.json")


def _blur_smooth(mask_f, passes=2):
    """2-Pass separabler [0.25, 0.5, 0.25]-Glättungskernel in Y und X (rein NumPy)."""
    out = mask_f
    for _ in range(passes):
        tmp = out.copy()
        tmp[1:-1, :] = 0.25 * out[:-2, :] + 0.5 * out[1:-1, :] + 0.25 * out[2:, :]
        out2 = tmp.copy()
        out2[:, 1:-1] = 0.25 * tmp[:, :-2] + 0.5 * tmp[:, 1:-1] + 0.25 * tmp[:, 2:]
        out = out2
    return out


def _match_mod_rule(rule, ev):
    """Prüft deklarative Regel aus grenzen_ringkrieg.json['mod_history_rules'] gegen ein Mod-Ereignis (Review F5)."""
    tid = ev["title"]
    day = ev["day"]
    holder = ev.get("holder", "")
    liege = ev.get("liege", "")
    src = ev.get("source", "")
    if "titles" in rule and tid not in rule["titles"]:
        return False
    if "source_suffix" in rule and not src.endswith(rule["source_suffix"]):
        return False
    if "holders" in rule and holder not in rule["holders"]:
        return False
    if "lieges" in rule and liege not in rule["lieges"]:
        return False
    if "day" in rule and day != rule["day"]:
        return False
    if "days" in rule and day not in rule["days"]:
        return False
    if "min_day" in rule and day < rule["min_day"]:
        return False
    return True


_SUBTERRANEAN_DUCHIES = {
    "d_zirakzigil", "d_barazinbar", "d_bundushathur",
    "d_fuhmdusha", "d_barazmekhem",
    "d_erebor", "d_gundabad", "d_goblin_town",
    "d_belegost", "d_nogrod", "d_thakalgund",
    "d_gabilgir", "d_zandith_dum",
}


class WarBorders:
    """Zeitabhängige politische Grenzen & Gebietskontrollen (Ringkrieg T.A. 3018–3019)."""

    PAD_PX = 225   # Gestaffelter Puffer-Rand (entkoppelt von Routen/Regionen -> nie > 50 ms beim Schieben)

    def __init__(self, np_mod, prov_full, region_tree, title_history, cfg):
        self.np = np_mod
        self.prov_full = prov_full             # memory-mapped (5632, 8192) uint16
        self.fh, self.fw = prov_full.shape
        self.provs = region_tree["provinces"]
        self.title_history = title_history
        self.cfg = cfg

        self.factions = cfg["factions"]
        self.faction_names = [None] + list(self.factions.keys())
        self.faction_to_id = {name: i for i, name in enumerate(self.faction_names) if name}

        # Farb-LUTs für gestochen scharfes Screen-Space-Rendering
        n_f = len(self.faction_names)
        self.fill_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        self.hatch_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        self.border_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        for fname, fmeta in self.factions.items():
            fid = self.faction_to_id[fname]
            self.fill_lut[fid] = fmeta["fill"]
            self.border_lut[fid] = fmeta["border"]
            # Feine Schraffurfarbe für Kriegsbesetzungen (etwas kräftiger als Füllung)
            r, g, b, a = fmeta["fill"]
            self.hatch_lut[fid] = [r, g, b, min(145, int(a * 2.1))]
        self._fill_u32 = np_mod.ascontiguousarray(self.fill_lut).view(np_mod.uint32).ravel()

        # Phasen speichern nur kompakte LUTs (uint8[max_pid] ~ 8 KB/Phase statt 2,8 MB!)
        self.phases = []
        self._cache = {"zkey": None, "surf": None}
        self._build_phases()

    @classmethod
    def load(cls, import_dir, region_ov=None):
        hist_path = os.path.join(import_dir, "title_history.json")
        tree_path = os.path.join(import_dir, "region_tree.json")
        prov_path = os.path.join(import_dir, "provinces.npy")
        if not (os.path.isfile(GRENZEN_JSON) and os.path.isfile(tree_path) and os.path.isfile(prov_path)):
            return None
        try:
            import numpy as np
        except ImportError:
            return None
        try:
            with open(GRENZEN_JSON, encoding="utf-8") as f:
                cfg = json.load(f)
            prov_full = region_ov.prov_full if (region_ov is not None and hasattr(region_ov, "prov_full")) else np.load(prov_path, mmap_mode="r")
            if region_ov is not None:
                tree = {"provinces": region_ov.provs, "titles": region_ov.titles}
            else:
                with open(tree_path, encoding="utf-8") as f:
                    tree = json.load(f)
            th = {"baseline": {}, "events": []}
            if os.path.isfile(hist_path):
                with open(hist_path, encoding="utf-8") as f:
                    th = json.load(f)
            return cls(np, prov_full, tree, th, cfg)
        except Exception as exc:
            print("[Grenzen] Konnte dynamische Grenzen nicht laden:", exc)
            return None

    def _build_phases(self):
        np = self.np
        max_pid = max(int(k) for k in self.provs.keys()) + 2

        title_to_pids = {}
        base_pid_faction = {}
        base_realm_map = self.cfg.get("base_realm_factions", {})
        mordor_inner_impass = set(self.cfg.get("mordor_inner_impass_pids", ()))
        rohan_inner_impass = set(self.cfg.get("rohan_inner_impass_pids", ()))
        gondor_inner_impass = set(self.cfg.get("gondor_inner_impass_pids", ()))
        for pid_str, p in self.provs.items():
            pid = int(pid_str)
            if pid >= max_pid or p.get("kind") in ("sea", "lake", "river"):
                continue
            if p.get("k") == "k_khazad_dum" or p.get("d") in _SUBTERRANEAN_DUCHIES:
                continue
            # Innere unpassierbare Steilhänge/Ödland-Inseln (Mordor, Rohan-Wold, Belfalas) ihrem Reich
            # zuordnen, damit keine störenden „Amöben-Löcher“ mitten in den Reichen ausgespart werden
            if p.get("kind") == "impassable":
                if pid in mordor_inner_impass:
                    title_to_pids.setdefault("e_mordor", []).append(pid)
                    title_to_pids.setdefault("k_gorgoroth", []).append(pid)
                    base_pid_faction[pid] = "mordor"
                elif pid in rohan_inner_impass:
                    title_to_pids.setdefault("k_rohan", []).append(pid)
                    title_to_pids.setdefault("e_calenardhon", []).append(pid)
                    base_pid_faction[pid] = "rohan"
                elif pid in gondor_inner_impass:
                    title_to_pids.setdefault("e_gondor", []).append(pid)
                    base_pid_faction[pid] = "gondor"
                continue
            for tier in ("b", "c", "d", "k", "e"):
                tid = p.get(tier)
                if tid:
                    title_to_pids.setdefault(tid, []).append(pid)
            fac = None
            for tier in ("d", "k", "e"):
                tid = p.get(tier)
                if tid in base_realm_map:
                    fac = base_realm_map[tid]
                    break
            if fac:
                base_pid_faction[pid] = fac

        for ov in self.cfg.get("baseline_overrides", []):
            for pid in title_to_pids.get(ov["title"], ()):
                base_pid_faction[pid] = ov["faction"]

        # Alle Mod-Historien-Regeln kommen deklarativ aus grenzen_ringkrieg.json (Review F5)
        mod_rules = self.cfg.get("mod_history_rules", [])
        combined = []
        for ev in self.title_history.get("events", []):
            tid = ev["title"]
            if tid not in title_to_pids:
                continue
            fac = None
            for rule in mod_rules:
                if _match_mod_rule(rule, ev):
                    fac = rule["faction"]
                    break
            if fac:
                combined.append((ev["day"], 0, [tid], fac, None, None))

        for ev in self.cfg.get("events", []):
            combined.append((
                ev["day"], 1, ev["titles"], ev["faction"],
                ev.get("phase_de"), ev.get("phase_en"),
            ))

        days_sorted = sorted({item[0] for item in combined})

        def make_luts(pid_fac_map, occupied_pids):
            lut = np.zeros(max_pid, dtype=np.uint8)
            occ = np.zeros(max_pid, dtype=bool)
            for pid, fname in pid_fac_map.items():
                fid = self.faction_to_id.get(fname, 0)
                lut[pid] = fid
                if pid in occupied_pids and fid > 0:
                    occ[pid] = True
            return lut, occ

        cur_map = dict(base_pid_faction)
        lut0, occ0 = make_luts(cur_map, set())
        self.phases.append({
            "day": 0,
            "phase_de": "Ausgangslage · Herbst 3018",
            "phase_en": "Opening lines · Autumn 3018",
            "lut": lut0,
            "occ": occ0,
            "has_occ": bool(np.any(occ0)),
        })

        for d in days_sorted:
            p_de, p_en = None, None
            day_items = [it for it in combined if it[0] == d]
            day_items.sort(key=lambda it: it[1])
            for _, _, tids, fac, lde, len_ in day_items:
                for tid in tids:
                    for pid in title_to_pids.get(tid, ()):
                        cur_map[pid] = fac
                if lde:
                    p_de = lde
                if len_:
                    p_en = len_
            # Markiere Provinzen, die aktuell von einer anderen Macht als an Tag 0 besetzt sind
            occ_set = {
                pid for pid, fac in cur_map.items()
                if fac in ("mordor", "isengard") and base_pid_faction.get(pid) != fac
            }
            lut_d, occ_d = make_luts(cur_map, occ_set)
            self.phases.append({
                "day": d,
                "phase_de": p_de or self.phases[-1]["phase_de"],
                "phase_en": p_en or self.phases[-1]["phase_en"],
                "lut": lut_d,
                "occ": occ_d,
                "has_occ": bool(np.any(occ_d)),
            })

    def phase_for_day(self, day):
        idx = 0
        for i, ph in enumerate(self.phases):
            if ph["day"] <= day:
                idx = i
            else:
                break
        return idx, self.phases[idx]

    def current_phase_label(self, day, lang="de"):
        _, ph = self.phase_for_day(day)
        return ph["phase_de"] if lang == "de" else ph["phase_en"]

    def faction_at_pid(self, pid, day):
        """Gibt (faction_key, de_name, en_name, border_rgb, is_occupied) für eine Provinz zurück."""
        _, ph = self.phase_for_day(day)
        if pid <= 0 or pid >= len(ph["lut"]):
            return None
        fid = int(ph["lut"][pid])
        if fid == 0:
            return None
        fname = self.faction_names[fid]
        meta = self.factions[fname]
        return (fname, meta["de"], meta["en"], tuple(meta["border"][:3]), bool(ph["occ"][pid]))

    def _blit_scaled_cache(self, surf, c, view, map_w, map_h):
        """Skaliert die vorhandene Border-Cache-Fläche während laufenden Zooms blitzschnell (< 0,5 ms)."""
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
        pw, ph = c_surf.get_size()
        sx0 = max(0, min(pw, int(round((ix0 - vx0) / vw_cov * pw))))
        sy0 = max(0, min(ph, int(round((iy0 - vy0) / vh_cov * ph))))
        sx1 = max(0, min(pw, int(round((ix1 - vx0) / vw_cov * pw))))
        sy1 = max(0, min(ph, int(round((iy1 - vy0) / vh_cov * ph))))
        sw, sh = sx1 - sx0, sy1 - sy0
        dx0 = int(round((ix0 - vx) / vw * map_w))
        dy0 = int(round((iy0 - vy) / vh * map_h))
        dx1 = int(round((ix1 - vx) / vw * map_w))
        dy1 = int(round((iy1 - vy) / vh * map_h))
        dw, dh = dx1 - dx0, dy1 - dy0
        if sw <= 0 or sh <= 0 or dw <= 0 or dh <= 0:
            return False
        sub = c_surf.subsurface(pygame.Rect(sx0, sy0, sw, sh))
        if sw == dw and sh == dh:
            surf.blit(sub, (dx0, dy0))
        else:
            surf.blit(pygame.transform.scale(sub, (dw, dh)), (dx0, dy0))
        return True

    def draw(self, surf, day, view, base_w, base_h, map_w, map_h, fast_zoom=False):
        """Rendert Fraktionsgrenzen & besetzte Gebiete in 1:1-Bildschirmauflösung.
        Während laufenden Zooms (fast_zoom=True) wird der vorhandene Cache skaliert (< 0,5 ms)
        und erst nach dem Zoomen wieder gestochen scharf neu berechnet (Review F2)."""
        idx, ph = self.phase_for_day(day)
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        zkey = (idx, round(vw, 3), round(vh, 3), map_w, map_h)

        c = self._cache
        if c.get("zkey") == zkey and c.get("surf") is not None:
            ox = int(round((c["vx0"] - vx) * dx))
            oy = int(round((c["vy0"] - vy) * dy))
            if ox <= 0 and oy <= 0 and ox + c["surf"].get_width() >= map_w and oy + c["surf"].get_height() >= map_h:
                surf.blit(c["surf"], (ox, oy))
                return

        # Während aktivem Zoomen: vorhandenen Cache dieser Phase skalieren statt 2 Mio. Pixel neu zu samplen
        if fast_zoom and c.get("phase_idx") == idx and c.get("surf") is not None:
            if self._blit_scaled_cache(surf, c, view, map_w, map_h):
                return

        np = self.np
        pad = self.PAD_PX
        pw = map_w + 2 * pad
        ph_px = map_h + 2 * pad
        vx0 = vx - pad / dx
        vy0 = vy - pad / dy
        vw_cov = pw / dx
        vh_cov = ph_px / dy

        # Exakte 1:1 Bildschirm-Pixel-Koordinaten direkt aus dem vollen 8192x5632-Provinzraster samplen!
        xs = np.round((vx0 + np.arange(pw, dtype=np.float64) / dx) * (self.fw / base_w)).astype(np.int32)
        ys = np.round((vy0 + np.arange(ph_px, dtype=np.float64) / dy) * (self.fh / base_h)).astype(np.int32)
        valid_x = (xs >= 0) & (xs < self.fw)
        valid_y = (ys >= 0) & (ys < self.fh)
        xs_c = np.clip(xs, 0, self.fw - 1)
        ys_c = np.clip(ys, 0, self.fh - 1)

        # Memory-mapped Direktzugriff auf exakt die sichtbaren Pixel (blitzschnell per Zeilen-/Spaltenslice)
        x_lo = int(xs_c[0])
        x_hi = int(xs_c[-1]) + 1
        pids = self.prov_full[ys_c, x_lo:x_hi][:, xs_c - x_lo]
        lut = ph["lut"]
        if pids.max() >= len(lut):
            pids[pids >= len(lut)] = 0
        sub = lut[pids]
        if not np.all(valid_x):
            sub[:, ~valid_x] = 0
        if not np.all(valid_y):
            sub[~valid_y, :] = 0

        # Schritt 1: Basis-Füllung direkt via 32-Bit-LUT (~2,5 ms für volle Fläche)
        rgba = self._fill_u32[np.ascontiguousarray(sub)].view(np.uint8).reshape(ph_px, pw, 4)

        # Schritt 2: Feine, geglättete Diagonal-Schraffur nur auf occ_mask-BBox direkt in rgba einmischen
        occ_mask = None
        stripe_box_info = None
        if ph.get("has_occ", True):
            occ_mask = ph["occ"][pids] & (sub > 0)
            occ_rows = np.flatnonzero(np.any(occ_mask, axis=1))
            if len(occ_rows) > 0:
                occ_cols = np.flatnonzero(np.any(occ_mask, axis=0))
                oy0 = max(0, int(occ_rows[0]) - 3)
                oy1 = min(ph_px, int(occ_rows[-1]) + 4)
                ox0 = max(0, int(occ_cols[0]) - 3)
                ox1 = min(pw, int(occ_cols[-1]) + 4)
                occ_s = _blur_smooth(occ_mask[oy0:oy1, ox0:ox1].astype(np.float32), passes=1)
                phase = (
                    np.arange(oy0, oy1, dtype=np.float32)[:, None]
                    + np.arange(ox0, ox1, dtype=np.float32)[None, :]
                ) % 9.0
                sw_box = np.clip(1.30 - np.abs(phase - 1.5), 0.0, 1.0) * occ_s
                stripe_box_info = (oy0, oy1, ox0, ox1, sw_box)
                sub_box = sub[oy0:oy1, ox0:ox1]
                hm = (sw_box > 0.02) & (sub_box > 0)
                if np.any(hm):
                    sw_m = sw_box[hm]
                    s_m = sub_box[hm]
                    fill_m = self.fill_lut[s_m].astype(np.float32)
                    hatch_m = self.hatch_lut[s_m].astype(np.float32)
                    fa_base = (fill_m[:, 3] / 255.0) * (1.0 - sw_m)
                    ha = sw_m * (hatch_m[:, 3] / 255.0)
                    a_new = fa_base + ha
                    rgb_new = (
                        fill_m[:, :3] * fa_base[:, None]
                        + hatch_m[:, :3] * ha[:, None]
                    ) / np.maximum(a_new[:, None], 1e-6)
                    rgba_box = rgba[oy0:oy1, ox0:ox1]
                    rgba_box[hm, :3] = np.clip(rgb_new, 0.0, 255.0).astype(np.uint8)
                    rgba_box[hm, 3] = np.clip(a_new * 255.0, 0.0, 255.0).astype(np.uint8)

        # Schritt 3: Anti-Aliased Grenzen ausschließlich entlang der 2-px-Grenzpixel (1-Pass [1, 2, 1] x [1, 2, 1])
        hard_e = np.zeros((ph_px, pw), dtype=bool)
        dy_m = sub[1:, :] != sub[:-1, :]
        dx_m = sub[:, 1:] != sub[:, :-1]
        hard_e[1:, :] |= dy_m
        hard_e[:-1, :] |= dy_m
        hard_e[:, 1:] |= dx_m
        hard_e[:, :-1] |= dx_m

        band_ys, band_xs = np.nonzero(hard_e)
        n_band = len(band_ys)
        if n_band > 0:
            y0 = np.clip(band_ys - 1, 0, ph_px - 1)
            y2 = np.clip(band_ys + 1, 0, ph_px - 1)
            x0 = np.clip(band_xs - 1, 0, pw - 1)
            x2 = np.clip(band_xs + 1, 0, pw - 1)
            c_nbrs = (sub[y0, x0], sub[y0, x2], sub[y2, x0], sub[y2, x2])
            e_nbrs = (sub[y0, band_xs], sub[y2, band_xs], sub[band_ys, x0], sub[band_ys, x2])
            sub_band = sub[band_ys, band_xs]
            fids = np.flatnonzero(np.bincount(sub_band)[1:]) + 1
            acc_rgb = np.zeros((n_band, 3), dtype=np.float32)
            acc_a = np.zeros(n_band, dtype=np.float32)

            sw_band = None
            occ_band = None
            if stripe_box_info is not None:
                oy0, oy1, ox0, ox1, sw_box = stripe_box_info
                in_occ = (band_ys >= oy0) & (band_ys < oy1) & (band_xs >= ox0) & (band_xs < ox1)
                if np.any(in_occ):
                    sw_band = np.zeros(n_band, dtype=np.float32)
                    sw_band[in_occ] = sw_box[band_ys[in_occ] - oy0, band_xs[in_occ] - ox0]
                    occ_band = occ_mask[band_ys, band_xs]

            for fid in fids:
                acc_w = (sub_band == fid).astype(np.int16)
                acc_w <<= 2
                e_w = (e_nbrs[0] == fid).astype(np.int16)
                for arr_n in e_nbrs[1:]:
                    e_w += (arr_n == fid)
                e_w <<= 1
                acc_w += e_w
                for arr_n in c_nbrs:
                    acc_w += (arr_n == fid)
                s = acc_w.astype(np.float32) * (1.0 / 16.0)
                bm = (s > 0.06) & (s < 0.96)
                if not np.any(bm):
                    continue
                sb = s[bm]
                fill_w = np.clip((sb - 0.34) / 0.36, 0.0, 1.0)
                edge_w = np.clip(1.0 - np.abs(sb - 0.50) * 3.0, 0.0, 1.0)
                outer_w = np.clip(1.0 - np.abs(sb - 0.30) * 4.8, 0.0, 1.0) * (1.0 - edge_w * 0.72)

                fr, fg, fb, fa_u8 = self.fill_lut[fid]
                br, bg, bb, ba_u8 = self.border_lut[fid]
                fa = fill_w * (float(fa_u8) / 255.0)
                f_r = float(fr) * fa
                f_g = float(fg) * fa
                f_b = float(fb) * fa

                if sw_band is not None:
                    sw_f = sw_band[bm]
                    hm_f = (sw_f > 0.02) & occ_band[bm] & (sub_band[bm] == fid)
                    if np.any(hm_f):
                        hr, hg, hb, ha_u8 = self.hatch_lut[fid]
                        sw_h = sw_f[hm_f] * fill_w[hm_f]
                        ha = sw_h * (float(ha_u8) / 255.0)
                        fa_base = fa[hm_f] * (1.0 - sw_h)
                        fa[hm_f] = fa_base + ha
                        f_r[hm_f] = float(fr) * fa_base + float(hr) * ha
                        f_g[hm_f] = float(fg) * fa_base + float(hg) * ha
                        f_b[hm_f] = float(fb) * fa_base + float(hb) * ha

                # Zarte Sepia-Außenkante (42, 30, 22, 142) -> Füllung/Schraffur -> Fraktionsgrenze
                oa = outer_w * (142.0 / 255.0)
                inv_fa = 1.0 - fa
                a1 = fa + oa * inv_fa
                r1 = f_r + 42.0 * oa * inv_fa
                g1 = f_g + 30.0 * oa * inv_fa
                b1 = f_b + 22.0 * oa * inv_fa

                ea = edge_w * (float(ba_u8) / 255.0)
                inv_ea = 1.0 - ea
                acc_rgb[bm, 0] += float(br) * ea + r1 * inv_ea
                acc_rgb[bm, 1] += float(bg) * ea + g1 * inv_ea
                acc_rgb[bm, 2] += float(bb) * ea + b1 * inv_ea
                acc_a[bm] += ea + a1 * inv_ea

            nz = acc_a > 0.002
            if np.any(nz):
                a_nz = acc_a[nz]
                y_nz = band_ys[nz]
                x_nz = band_xs[nz]
                rgba[y_nz, x_nz, :3] = np.clip(acc_rgb[nz] / a_nz[:, None], 0.0, 255.0).astype(np.uint8)
                rgba[y_nz, x_nz, 3] = np.clip(a_nz * 255.0, 0.0, 255.0).astype(np.uint8)

        layer = pygame.image.frombuffer(rgba.data, (pw, ph_px), "RGBA").convert_alpha()
        self._cache = {
            "zkey": zkey, "phase_idx": idx, "surf": layer,
            "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov,
        }
        surf.blit(layer, (-pad, -pad))
