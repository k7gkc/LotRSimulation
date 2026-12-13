#!/usr/bin/env python3
"""
Paket A.4: Automatisierte Regressionsprüfungen zu den Review-Befunden F1, F3, F4 und F8.

Jeder Test stellt das Fehlerbild aus A-261128-Review Neon CK3-Karte.md exakt nach
und schlägt fehl, falls einer der Befunde zurückkehrt.
"""

import collections
import json
import math
import os
import sys
import threading
import time

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
if TESTS_DIR not in sys.path:
    sys.path.insert(0, TESTS_DIR)

from _harness import REPO_DIR, load_hud  # noqa: E402


def test_f1_tile_starvation(pygame, hud, tiles_dir):
    """F1: Schnelles Schieben bei Höchstzoom darf verdrängte Kacheln nicht in _pending blockieren."""
    scr = pygame.display.set_mode((1440, 860))
    tm = hud.TileMap.load(tiles_dir)
    assert tm is not None, "TileMap konnte nicht geladen werden"
    hud.MAP_MODE = "eigene"
    hud.MAP_SRC_W, hud.MAP_SRC_H = tm.full_w, tm.full_h
    hud.BASE_H = hud.BASE_W * tm.full_h / tm.full_w
    hud.update_layout(1440, 860)
    hud.reset_view()

    # Loader kurz anhalten, damit viele entfernte Kacheln gleichzeitig die 16er-Queue überlaufen
    tm._stop = True
    time.sleep(0.15)
    hud.set_zoom(hud.ZOOM_MAX)
    views = []
    for i in range(14):
        hud.CAM_X = 280.0 + i * 28.0
        hud.CAM_Y = 260.0 + (i % 3) * 18.0
        hud.clamp_camera()
        v = hud.current_view()
        views.append(v)
        tm.draw(scr, v)

    # Loader neu starten und zur allerersten Ansicht zurückkehren
    tm._stop = False
    t = threading.Thread(target=tm._loader_loop, daemon=True)
    t.start()

    vx, vy, vw, vh = views[0]
    lvl = tm._choose_level(vw)
    info = tm.levels[lvl]
    kx = info["width"] / hud.BASE_W
    ky = info["height"] / hud.BASE_H
    ts = tm.tile_size
    tx0 = max(0, int(math.floor(vx * kx / ts)))
    ty0 = max(0, int(math.floor(vy * ky / ts)))
    tx1 = min(info["cols"] - 1, int(math.floor(((vx + vw) * kx - 1e-4) / ts)))
    ty1 = min(info["rows"] - 1, int(math.floor(((vy + vh) * ky - 1e-4) / ts)))
    vis = [(lvl, tx, ty) for ty in range(ty0, ty1 + 1) for tx in range(tx0, tx1 + 1)]

    t0 = time.perf_counter()
    stuck = vis
    while time.perf_counter() - t0 < 4.0:
        tm.draw(scr, views[0])
        stuck = [k for k in vis if k not in tm.raw_cache]
        if not stuck:
            break
        time.sleep(0.02)

    tm._stop = True
    tm._wake.set()
    dt_ms = (time.perf_counter() - t0) * 1000.0
    assert len(stuck) == 0, (
        f"F1 FEHLER: {len(stuck)}/{len(vis)} sichtbare Stufe-{lvl}-Kacheln blieben stecken: {stuck}"
    )
    print(f"  [F1 OK] {len(vis)}/{len(vis)} sichtbare Stufe-{lvl}-Kacheln nach Queue-Überlauf in {dt_ms:.0f} ms geladen.")


def test_f3_overlay_caches(pygame, import_dir):
    """F3: Leere Overlay-Caches (Auswahl & Moria-Hallen) müssen nach Zurückschieben neu zeichnen."""
    from region_overlay import RegionOverlay

    pygame.display.set_mode((1080, 760))
    bw, bh = 1000.0, 1000.0 * 5632.0 / 8192.0
    mw, mh = 1080, 760

    def view_at(cx, cy, vw=120.0):
        vh = vw * mh / mw
        return (cx - vw * 0.5, cy - vh * 0.5, vw, vh)

    moria = (3690.0 / 8192.0 * bw, 1290.0 / 5632.0 * bh)
    far = (2600.0 / 8192.0 * bw, 900.0 / 5632.0 * bh)
    sea = (1500.0 / 8192.0 * bw, 2500.0 / 5632.0 * bh)

    ro = RegionOverlay.load(import_dir)
    assert ro is not None

    # 1. Moria-Hallen nach Blick aufs offene Meer (gleicher Tiefenzoom 4.2x)
    s = pygame.Surface((mw, mh), pygame.SRCALPHA)
    ro.draw_subterranean_halls(s, 4.2, view_at(*sea), bw, bh, mw, mh)
    px_sea = pygame.mask.from_surface(s).count()
    assert px_sea == 0 and ro._sub_cache.get("surf") is None

    s.fill((0, 0, 0, 0))
    ro.draw_subterranean_halls(s, 4.2, view_at(*moria), bw, bh, mw, mh)
    px_moria = pygame.mask.from_surface(s).count()
    assert px_moria > 5000, f"F3 FEHLER: Moria-Hallen blieben nach Meer-Blick unsichtbar ({px_moria} px)"

    # 2. Ausgewählte Region nach Weg- und Zurückschieben (gleicher Zoom 3.0x)
    info = ro.region_at_norm((moria[0] / bw, moria[1] / bh), 3.0)
    assert info is not None
    reg = (info[0], info[1])

    s.fill((0, 0, 0, 0))
    ro.draw_region_highlight(s, reg, view_at(*moria), bw, bh, mw, mh, selected=True)
    px_before = pygame.mask.from_surface(s).count()
    assert px_before > 100

    s.fill((0, 0, 0, 0))
    ro.draw_region_highlight(s, reg, view_at(*far), bw, bh, mw, mh, selected=True)
    assert pygame.mask.from_surface(s).count() == 0 and ro._hl_cache["sel"]["surf"] is None

    s.fill((0, 0, 0, 0))
    ro.draw_region_highlight(s, reg, view_at(*moria), bw, bh, mw, mh, selected=True)
    px_after = pygame.mask.from_surface(s).count()
    assert px_after > 100, f"F3 FEHLER: Auswahl-Umriss kam nach Zurückschieben nicht wieder ({px_after} px)"
    print(f"  [F3 OK] Hallen nach Meer={px_moria} px | Auswahl vorher/nachher={px_before}/{px_after} px.")


def test_f4_historical_borders(import_dir):
    """F4: Helms Klamm & Minas Tirith fallen nicht; Núrn wird an Tag 185 frei und bleibt frei."""
    from war_borders import WarBorders

    wb = WarBorders.load(import_dir)
    assert wb is not None

    # Helms Klamm (b_helmsdeep = 46) hält an allen Tagen; Furten des Isen (26) & Klamm-Tal (45) besetzt
    for d in (155, 162, 163, 164):
        fac = wb.faction_at_pid(46, d)[0]
        assert fac == "rohan", f"F4 FEHLER: Helms Klamm (46) an Tag {d} = {fac}, erwartet rohan"
    assert wb.faction_at_pid(26, 155)[0] == "isengard", "F4 FEHLER: Furten des Isen an Tag 155 nicht isengard"
    assert wb.faction_at_pid(45, 162)[0] == "isengard", "F4 FEHLER: Klamm-Tal an Tag 162 nicht isengard"
    assert wb.faction_at_pid(45, 164)[0] == "rohan", "F4 FEHLER: Klamm-Tal an Tag 164 nicht zurück bei rohan"

    # Minas Tirith (b_minas_tirith = 199) hält an Tag 173/174; Pelennor (201) besetzt an Tag 173, frei an Tag 175
    for d in (172, 173, 174, 175):
        fac = wb.faction_at_pid(199, d)[0]
        assert fac == "gondor", f"F4 FEHLER: Minas Tirith (199) an Tag {d} = {fac}, erwartet gondor"
    p_173 = wb.faction_at_pid(201, 173)
    assert p_173[0] == "mordor" and p_173[4] is True, f"F4 FEHLER: Pelennor an Tag 173 = {p_173}"
    assert wb.faction_at_pid(201, 175)[0] == "gondor", "F4 FEHLER: Pelennor an Tag 175 nicht befreit"

    # Núrn: alle 121 Land-Provinzen ab Tag 185 (und 222) frei; Gorgoroth (731) gefallen
    nurn_pids = [int(k) for k, p in wb.provs.items() if p.get("k") == "k_nurn" and p.get("kind") == "land"]
    assert len(nurn_pids) >= 100
    c184 = collections.Counter(wb.faction_at_pid(p, 184)[0] for p in nurn_pids)
    c185 = collections.Counter(wb.faction_at_pid(p, 185)[0] for p in nurn_pids)
    c222 = collections.Counter(wb.faction_at_pid(p, 222)[0] for p in nurn_pids)
    assert c184["mordor"] == len(nurn_pids), f"F4 FEHLER: Núrn Tag 184 = {c184}"
    assert c185["free"] == len(nurn_pids), f"F4 FEHLER: Núrn Tag 185 = {c185}"
    assert c222["free"] == len(nurn_pids), f"F4 FEHLER: Núrn Tag 222 = {c222}"
    assert wb.faction_at_pid(731, 185)[0] == "fallen", "F4 FEHLER: Gorgoroth (731) Tag 185 nicht fallen"
    print(
        f"  [F4 OK] Helms Klamm=rohan, Minas Tirith=gondor (Pelennor besetzt Tag 173), "
        f"Núrn {c185['free']}/{len(nurn_pids)} frei ab Tag 185 & 222."
    )


def test_f8_tile_seams(pygame, hud, tiles_dir):
    """F8: Keine 1-px-Lücken zwischen benachbarten Kacheln über das Zoom-/Pan-Raster."""
    import numpy as np

    scr = pygame.display.set_mode((1440, 860))
    tm = hud.TileMap.load(tiles_dir)
    assert tm is not None
    tm._stop = True
    hud.MAP_MODE = "eigene"
    hud.MAP_SRC_W, hud.MAP_SRC_H = tm.full_w, tm.full_h
    hud.BASE_H = hud.BASE_W * tm.full_h / tm.full_w
    hud.update_layout(1440, 860)
    hud.reset_view()

    # 1. Exakter Geometrie-Check über 1.280 Zoom-/Kamerapositionen (alle Stufen ZOOM_MIN..ZOOM_MAX)
    geom_gaps = 0
    geom_frames = 0
    z = hud.ZOOM_MIN
    while z <= hud.ZOOM_MAX + 1e-6:
        hud.set_zoom(z)
        for _ in range(40):
            hud.CAM_X += 0.37
            hud.clamp_camera()
            vx, vy, vw, vh = hud.current_view()
            lvl = tm._choose_level(vw)
            info = tm.levels[lvl]
            ts = tm.tile_size
            kx = info["width"] / hud.BASE_W
            ky = info["height"] / hud.BASE_H
            px0, py0 = vx * kx, vy * ky
            spt_x = (hud.MAP_W / vw) / kx
            spt_y = (hud.MAP_H / vh) / ky
            tile_dst_w = max(1, int(math.ceil(ts * spt_x)))
            tile_dst_h = max(1, int(math.ceil(ts * spt_y)))
            geom_frames += 1
            for tx in range(max(0, int(px0 // ts)), min(info["cols"], int((vx + vw) * kx // ts) + 1)):
                dx = int(round((tx * ts - px0) * spt_x))
                nx = int(round(((tx + 1) * ts - px0) * spt_x))
                tw = max(tile_dst_w, max(1, nx - dx))
                if dx + tw < nx and 0 < nx < hud.MAP_W and tx + 1 < info["cols"]:
                    geom_gaps += 1
            for ty in range(max(0, int(py0 // ts)), min(info["rows"], int((vy + vh) * ky // ts) + 1)):
                dy = int(round((ty * ts - py0) * spt_y))
                ny = int(round(((ty + 1) * ts - py0) * spt_y))
                th = max(tile_dst_h, max(1, ny - dy))
                if dy + th < ny and 0 < ny < hud.MAP_H and ty + 1 < info["rows"]:
                    geom_gaps += 1
        z *= 1.09

    # 2. Echter Pixel-Check mit Magenta-Sentinel-Hintergrund über 64 Stichproben-Frames
    orig_bg = tm.BG_COLOR
    tm.BG_COLOR = (255, 0, 255)
    pixel_seams = 0
    pixel_frames = 0
    for z_val in (0.5, 1.0, 1.43, 1.87, 2.31, 3.17, 4.29, 5.11):
        hud.set_zoom(z_val)
        for pi in range(8):
            hud.CAM_X = (0.20 + pi * 0.085) * hud.BASE_W
            hud.CAM_Y = (0.20 + (pi % 4) * 0.16) * hud.BASE_H
            hud.clamp_camera()
            v = hud.current_view()
            vx, vy, vw, vh = v
            lvl = tm._choose_level(vw)
            li = tm.levels[lvl]
            kx, ky = li["width"] / hud.BASE_W, li["height"] / hud.BASE_H
            tx0 = max(0, int(math.floor(vx * kx / tm.tile_size)))
            ty0 = max(0, int(math.floor(vy * ky / tm.tile_size)))
            tx1 = min(li["cols"] - 1, int(math.floor(((vx + vw) * kx - 1e-4) / tm.tile_size)))
            ty1 = min(li["rows"] - 1, int(math.floor(((vy + vh) * ky - 1e-4) / tm.tile_size)))
            for ty in range(ty0, ty1 + 1):
                for tx in range(tx0, tx1 + 1):
                    key = (lvl, tx, ty)
                    if key not in tm.raw_cache:
                        p = tm._tile_path(lvl, tx, ty)
                        if os.path.exists(p):
                            tm.raw_cache[key] = pygame.image.load(p).convert()
            tm.draw(scr, v)
            arr = pygame.surfarray.array3d(scr)
            sx0 = max(0, int(math.ceil((0.0 - vx) / vw * hud.MAP_W)))
            sy0 = max(0, int(math.ceil((0.0 - vy) / vh * hud.MAP_H)))
            sx1 = min(hud.MAP_W, int(math.floor((hud.BASE_W - vx) / vw * hud.MAP_W)))
            sy1 = min(hud.MAP_H, int(math.floor((hud.BASE_H - vy) / vh * hud.MAP_H)))
            sub = arr[sx0:sx1, sy0:sy1]
            if np.any((sub[:, :, 0] == 255) & (sub[:, :, 1] == 0) & (sub[:, :, 2] == 255)):
                pixel_seams += 1
            pixel_frames += 1
    tm.BG_COLOR = orig_bg

    assert geom_gaps == 0, f"F8 FEHLER: {geom_gaps} Geometrie-Lücken in {geom_frames} Frames"
    assert pixel_seams == 0, f"F8 FEHLER: {pixel_seams} Pixel-Nähte in {pixel_frames} Frames"
    print(f"  [F8 OK] 0 Geometrie-Lücken ({geom_frames} Frames) und 0 Pixel-Nähte ({pixel_frames} Frames).")


def _preload_view_tiles(pygame, hud, tm, view):
    vx, vy, vw, vh = view
    lvl = tm._choose_level(vw)
    li = tm.levels[lvl]
    kx, ky = li["width"] / hud.BASE_W, li["height"] / hud.BASE_H
    tx0 = max(0, int(math.floor(vx * kx / tm.tile_size)))
    ty0 = max(0, int(math.floor(vy * ky / tm.tile_size)))
    tx1 = min(li["cols"] - 1, int(math.floor(((vx + vw) * kx - 1e-4) / tm.tile_size)))
    ty1 = min(li["rows"] - 1, int(math.floor(((vy + vh) * ky - 1e-4) / tm.tile_size)))
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            key = (lvl, tx, ty)
            if key not in tm.raw_cache:
                p = tm._tile_path(lvl, tx, ty)
                if os.path.exists(p):
                    tm.raw_cache[key] = pygame.image.load(p).convert()


def _rel_luminance(rgb):
    vals = []
    for c in rgb[:3]:
        s = float(c) / 255.0
        vals.append(s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4)
    return 0.2126 * vals[0] + 0.7152 * vals[1] + 0.0722 * vals[2]


def _contrast_ratio(c1, c2):
    l1 = _rel_luminance(c1)
    l2 = _rel_luminance(c2)
    hi, lo = (l1, l2) if l1 >= l2 else (l2, l1)
    return (hi + 0.05) / (lo + 0.05)


def test_f0_label_collisions(pygame, hud, cfg, strict=False):
    """F.0: Misst Schrift-Kollisionen (Label-Label, Label-Siegel/Schlacht, Rand-Beschnitt)."""
    from map_labels import MapLabels
    from city_icons import CityIcons
    from war_borders import WarBorders
    from region_overlay import RegionOverlay
    from weitere_wege import OtherPathsLayer
    from schlachten import BattlesLayer

    scr = pygame.display.set_mode((1440, 860))
    tm = hud.TileMap.load(cfg["tiles_dir"])
    assert tm is not None
    tm._stop = True
    hud.MAP_MODE = "eigene"
    hud.load_eigene_coordinates()
    hud.MAP_SRC_W, hud.MAP_SRC_H = tm.full_w, tm.full_h
    hud.BASE_H = hud.BASE_W * tm.full_h / tm.full_w
    hud.update_layout(1440, 860)

    ro = RegionOverlay.load(cfg["import_dir"])
    wb = WarBorders.load(cfg["import_dir"], region_ov=ro)
    ml = MapLabels.load()
    ci = CityIcons.load()
    op = OtherPathsLayer.load()
    bt = BattlesLayer.load()

    probes = [
        ("1x_papier", None, None, 1.0, 0.0),
        ("Minas_Tirith_2.2x_Tag173", 4106.0, 1882.0, 2.2, 173.0),
        ("Hobbingen_4x", 2995.0, 1048.0, 4.0, 0.0),
        ("Bree_4x", 3205.0, 1068.0, 4.0, 0.0),
        ("Edoras_4x", 3660.0, 1685.0, 4.0, 0.0),
        ("Pelennor_4x", 4106.0, 1882.0, 4.0, 0.0),
    ]
    total_overlaps = 0
    total_clips = 0
    summary = {}
    for name, cx, cy, z, day in probes:
        hud.reset_view()
        if cx is not None:
            hud.CAM_X = (cx / 8192.0) * hud.BASE_W
            hud.CAM_Y = (cy / 5632.0) * hud.BASE_H
            hud.set_zoom(z)
        v = hud.current_view()
        _preload_view_tiles(pygame, hud, tm, v)
        scr.fill((0, 0, 0))
        tm.draw(scr, v)
        if wb is not None:
            wb.draw(scr, day, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H)
        other_seals = []
        if op is not None:
            other_seals = op.draw(scr, day, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H, hud.ZOOM,
                                  draw_seals=False, map_style="papier")
        hud.draw_tracks(scr, day)
        if ci is not None:
            ci.draw(scr, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H, hud.ZOOM, "de",
                    day=day, draw_labels=False, map_style="papier")
        seal_rects = hud.draw_united_seals(scr, day, other_seals=other_seals, show_fellowship=True)
        seal_avoid = [r.inflate(6, 6) for r in seal_rects]
        battle_rects = []
        battle_avoid = []
        if bt is not None:
            battle_avoid = bt.marker_rects(day, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H, hud.ZOOM, pad=4)
            bt.draw_markers(scr, day, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H, hud.ZOOM, suppress_hover=True)
            battle_rects = [
                pygame.Rect(int(ix - rad), int(iy - rad), max(2, int(rad * 2)), max(2, int(rad * 2)))
                for ix, iy, rad, _ in getattr(bt, "_screen_hits", [])
            ]
        ci_icons = getattr(ci, "last_icon_rects", []) if ci is not None else []
        if ml is not None:
            ml.draw(scr, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H, hud.ZOOM, "de",
                    map_style="papier", layer="macro", avoid_rects=seal_avoid + battle_avoid + ci_icons)
        if ci is not None:
            macro_avoid = ml.last_macro_rects if ml is not None else []
            ci.draw_labels(scr, hud.MAP_W, hud.MAP_H, map_style="papier",
                           avoid_rects=seal_avoid + battle_avoid + macro_avoid)
        if ml is not None:
            city_avoid = ci.last_placed_rects if ci is not None else []
            ml.draw(scr, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H, hud.ZOOM, "de",
                    map_style="papier", layer="detail", avoid_rects=seal_avoid + battle_avoid + city_avoid)

        labels = []
        if ml is not None:
            labels.extend(ml.last_drawn_labels)
        if ci is not None:
            labels.extend(ci.last_drawn_labels)

        overlaps = []
        icon_rects = getattr(ci, "last_icon_rects", []) if ci is not None else []
        for i in range(len(labels)):
            ra = labels[i]["rect"].inflate(-2, -2)
            for j in range(i + 1, len(labels)):
                rb = labels[j]["rect"].inflate(-2, -2)
                if ra.colliderect(rb):
                    overlaps.append(f"{labels[i]['text']}<->{labels[j]['text']}")
            for sr in seal_rects:
                if ra.colliderect(sr.inflate(6, 6)):
                    overlaps.append(f"{labels[i]['text']}<->Siegel")
            for br in battle_rects:
                if ra.colliderect(br):
                    overlaps.append(f"{labels[i]['text']}<->Schlacht")
            for ir in icon_rects:
                if ra.colliderect(ir.inflate(-2, -2)):
                    overlaps.append(f"{labels[i]['text']}<->Icon")

        clips = [
            lb["text"] for lb in labels
            if lb["rect"].left < 0 or lb["rect"].right > hud.MAP_W or lb["rect"].top < 0 or lb["rect"].bottom > hud.MAP_H
        ]
        total_overlaps += len(overlaps)
        total_clips += len(clips)
        summary[name] = {"labels": len(labels), "overlaps": len(overlaps), "clips": len(clips), "sample": overlaps[:6], "clipped": clips[:6]}

    tm._stop = True
    tm._wake.set()
    print(f"  [F0 Kollisionen] Gesamt: {total_overlaps} Überlappungen, {total_clips} Rand-Beschnitte")
    for name, info in summary.items():
        if info["overlaps"] or info["clips"]:
            print(f"    - {name}: {info['overlaps']} Überlappungen {info['sample']} | {info['clips']} Rand {info['clipped']}")
    if strict:
        assert total_overlaps == 0, f"F4 FEHLER: {total_overlaps} Schrift-Überlappungen: {summary}"
        assert total_clips == 0, f"F4 FEHLER: {total_clips} Rand-Beschnitte: {summary}"
    return summary


def test_f0_label_contrast(pygame, hud, cfg, strict=False):
    """F.0: Misst Kontrastverhältnis der 1x-Hauptnamen (Düsterwald, Rhovanion, Mordor) über realem Karten-Untergrund."""
    from map_labels import MapLabels

    scr = pygame.display.set_mode((1440, 860))
    tm_base_dir = os.path.dirname(cfg["tiles_dir"])
    ml = MapLabels.load()
    styles = [
        ("papier", cfg["tiles_dir"], (214, 199, 170)),
        ("farbe", os.path.join(tm_base_dir, "tiles_farbe"), (74, 118, 148)),
        ("nacht", os.path.join(tm_base_dir, "tiles_nacht"), (18, 25, 32)),
    ]
    focus_names = ("Düsterwald", "Rhovanion", "Mordor")
    out = {}
    for st_name, tdir, bg_col in styles:
        tm = hud.TileMap.load(tdir)
        if tm is None:
            continue
        tm._stop = True
        tm.BG_COLOR = bg_col
        hud.MAP_MODE = "eigene"
        hud.MAP_SRC_W, hud.MAP_SRC_H = tm.full_w, tm.full_h
        hud.BASE_H = hud.BASE_W * tm.full_h / tm.full_w
        hud.update_layout(1440, 860)
        hud.reset_view()
        v = hud.current_view()
        _preload_view_tiles(pygame, hud, tm, v)
        scr.fill((0, 0, 0))
        tm.draw(scr, v)
        bg_snap = scr.copy()
        if ml is not None:
            ml.draw(scr, v, hud.BASE_W, hud.BASE_H, hud.MAP_W, hud.MAP_H, hud.ZOOM, "de",
                    map_style=st_name, layer="macro")
        map_rect = pygame.Rect(0, 0, hud.MAP_W, hud.MAP_H)
        ratios = {}
        min_r = 99.0
        min_name = ""
        for lb in (ml.last_drawn_labels if ml is not None else []):
            clip_r = lb["rect"].clip(map_rect)
            if clip_r.w <= 0 or clip_r.h <= 0:
                continue
            avg_bg = pygame.transform.average_color(bg_snap, clip_r)
            cr = _contrast_ratio(lb["color"], avg_bg)
            if cr < min_r:
                min_r = cr
                min_name = lb["text"]
            for fn in focus_names:
                if fn.lower() == lb["text"].lower():
                    ratios[fn] = round(cr, 2)
        out[st_name] = {"focus": ratios, "min": round(min_r, 2), "min_label": min_name}
        tm._stop = True
        tm._wake.set()
        print(f"  [F0 Kontrast {st_name:6s}] Fokus={ratios} | Min={min_r:.2f} ({min_name})")
        if strict:
            for fn in focus_names:
                if fn in ratios:
                    assert ratios[fn] >= 3.0, f"F4 Kontrast FEHLER ({st_name} {fn}): {ratios[fn]} < 3.0"
    return out


def test_f0_symbol_density(pygame, hud, tiles_dir):
    """F.0: Misst Symboldichte je 100x100 Bildschirm-Pixel aus .mapcache/symbol_points.npz."""
    import numpy as np

    stats_path = os.path.join(os.path.dirname(tiles_dir), "symbol_points.npz")
    assert os.path.isfile(stats_path), f"F0 FEHLER: {stats_path} fehlt (--export-stats-only ausführen)"
    data = np.load(stats_path)
    xy = data["xy"]
    tier = data["tier"]
    cat = data["cat"]

    pygame.display.set_mode((1440, 860))
    tm = hud.TileMap.load(tiles_dir)
    if tm is not None:
        tm._stop = True
        hud.MAP_MODE = "eigene"
        hud.MAP_SRC_W, hud.MAP_SRC_H = tm.full_w, tm.full_h
        hud.BASE_H = hud.BASE_W * tm.full_h / tm.full_w
    hud.update_layout(1440, 860)
    area_100 = (hud.MAP_W * hud.MAP_H) / 10000.0

    zones = [
        ("Minhiriath 4x", 3165.0, 1265.0, 4.0),
        ("Eriador (Bree-Bruchtal) 4x", 3360.0, 1055.0, 4.0),
        ("Eregion 3x", 3485.0, 1265.0, 3.0),
        ("Auenland (Hobbingen) 4x", 2995.0, 1048.0, 4.0),
        ("Edoras / Westfold 4x", 3660.0, 1685.0, 4.0),
        ("Pelennor 4x", 4106.0, 1882.0, 4.0),
    ]
    results = {}
    for zname, cx, cy, z in zones:
        hud.reset_view()
        hud.CAM_X = (cx / 8192.0) * hud.BASE_W
        hud.CAM_Y = (cy / 5632.0) * hud.BASE_H
        hud.set_zoom(z)
        vx, vy, vw, vh = hud.current_view()
        x0 = vx / hud.BASE_W * 8192.0
        x1 = (vx + vw) / hud.BASE_W * 8192.0
        y0 = vy / hud.BASE_H * 5632.0
        y1 = (vy + vh) / hud.BASE_H * 5632.0
        max_tier = 2 if z >= 3.5 else (1 if z >= 2.2 else 0)
        in_box = (
            (xy[:, 0] >= x0) & (xy[:, 0] <= x1)
            & (xy[:, 1] >= y0) & (xy[:, 1] <= y1)
            & (tier <= max_tier)
        )
        t_sel = tier[in_box]
        c_sel = cat[in_box]
        # cat: 0=tree, 1=mtn/hill, 2=village, 3=ruin/relic, 4=field, 5=bush_grass, 6=landmark
        total_cnt = int(t_sel.size)
        core_cnt = int(np.sum(c_sel != 5))
        results[zname] = {
            "per_100_all": round(total_cnt / area_100, 2),
            "per_100_core": round(core_cnt / area_100, 2),
            "trees": int(np.sum(c_sel == 0)),
            "villages": int(np.sum(c_sel == 2)),
            "ruins": int(np.sum(c_sel == 3)),
            "fields": int(np.sum(c_sel == 4)),
            "bush_grass": int(np.sum(c_sel == 5)),
        }
        r = results[zname]
        print(
            f"  [F0 Dichte {zname:28s}] alle={r['per_100_all']:5.2f}/100px | ohne Busch/Gras={r['per_100_core']:5.2f}/100px "
            f"(Bäume={r['trees']}, Dörfer={r['villages']}, Ruinen={r['ruins']}, Felder={r['fields']}, Busch/Gras={r['bush_grass']})"
        )
    if tm is not None:
        tm._stop = True
        tm._wake.set()
    return results


def main():
    t0 = time.perf_counter()
    pygame, hud = load_hud(["--map", "eigene"])
    pygame.init()
    cfg = hud.resolve_map_selection("eigene", None)
    tiles_dir = cfg["tiles_dir"]
    import_dir = cfg["import_dir"]

    test_f1_tile_starvation(pygame, hud, tiles_dir)
    test_f3_overlay_caches(pygame, import_dir)
    test_f4_historical_borders(import_dir)
    test_f8_tile_seams(pygame, hud, tiles_dir)
    coll = test_f0_label_collisions(pygame, hud, cfg, strict=True)
    contr = test_f0_label_contrast(pygame, hud, cfg, strict=True)
    dens = test_f0_symbol_density(pygame, hud, tiles_dir)

    metrics_path = os.path.join(os.path.dirname(tiles_dir), "f0_metrics_latest.json")
    try:
        with open(metrics_path, "w", encoding="utf-8") as f:
            json.dump({"collisions": coll, "contrast": contr, "density": dens}, f, ensure_ascii=False, indent=2)
    except OSError:
        pass
    print(f"[A.4 Befunde] Alle 4 Review-Regressionstests + F.0-Messungen bestanden in {time.perf_counter() - t0:.1f} s.")


if __name__ == "__main__":
    main()
