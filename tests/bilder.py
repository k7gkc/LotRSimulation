#!/usr/bin/env python3
"""
Paket A.2: Erzeugt Prüfbilder in festen Zuständen inkl. einfacher HTML-Übersicht.

Standard-Ausgabe: /Users/max/LOTR GIT/pruefbilder/<Datum>-<Commit>/ (außerhalb des Repos).
Mit --out <Ordner> kann ein alternativer Ausgabeordner gewählt werden.
"""

import argparse
import datetime
import html
import json
import os
import subprocess
import sys
import time

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
if TESTS_DIR not in sys.path:
    sys.path.insert(0, TESTS_DIR)

from _harness import (  # noqa: E402
    PRUEFBILDER_DIR,
    REPO_DIR,
    ev,
    key_tap,
    loc_screen,
    minute_for_day,
    mouse_click,
    run_scripted_main,
    x_for_minute,
)


def _git_short_rev():
    try:
        out = subprocess.check_output(
            ["git", "-C", REPO_DIR, "rev-parse", "--short", "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        return out or "unknown"
    except Exception:
        return "unknown"


def default_out_dir():
    today = datetime.date.today().isoformat()
    return os.path.join(PRUEFBILDER_DIR, f"{today}-{_git_short_rev()}")


def _settle(n_frames=6, sleep_s=0.05):
    """Lässt Kachel-Loader & Nachschärf-Fenster (>160 ms) vollständig abschließen."""
    for _ in range(n_frames):
        time.sleep(sleep_s)
        yield []


def _jump_day(pygame, hud, day):
    m = hud.TOTAL_RUNTIME - 0.1 if day >= hud.MAX_DAY else minute_for_day(hud, day)
    pos = x_for_minute(hud, m)
    return mouse_click(pygame, pos)


# Beschreibungstexte für die HTML-Übersicht (erweiterbar für Pakete B–D)
SHOT_META = {
    "01_start_1x_de":            ("Start 1× (Papier, DE)", "Ausgangslage Tag 0, Grenzen an"),
    "02_start_ohne_grenzen":     ("Start 1× ohne Grenzen", "Reine Grundkarte ohne politische Überlagerung"),
    "03_farbe_1x":               ("Farbstil 1× (DE)", "Tolkien-Farb-Atlas, Übersicht"),
    "04_tag162_rohan_19x":       ("Tag 162 · Rohan 1,9×", "Westfold besetzt, Hornburg hält (F4)"),
    "05_tag173_minas_tirith_22x": ("Tag 173 · Minas Tirith 2,2×", "Pelennor belagert, Minas Tirith hält (F4)"),
    "06_moria_32x":              ("Moria 3,2× (Tag 113)", "Innenberg-Hallen & Kammerbeschriftungen"),
    "07_maxzoom_auenland":       ("Höchstzoom · Auenland", "Detailansicht Hobbingen bei ZOOM_MAX"),
    "08_minzoom_welt":           ("Kleinster Zoom · Welt", "Ganz Mittelerde bei ZOOM_MIN"),
    "09_detail_de":              ("Detailkarte DE", "Angeklickte Region Minas Tirith auf Deutsch"),
    "10_detail_en":              ("Detailkarte EN", "Angeklickte Region Minas Tirith auf Englisch"),
    "11_farbe_mordor_22x":       ("Farbstil · Mordor 2,2×", "Dunkles Gorgoroth, Schicksalsberg & Barad-dûr"),
    "12_ohne_seitenleiste_ende": ("Seitenleiste aus · Tag 222", "Vollbreite, Wiedervereinigtes Königreich"),
    "13_wikimedia_start":        ("Wikimedia · Start 1× (DE)", "Rückfall-Modus ohne CK3-Kacheln"),
    "14_wikimedia_3x_en":        ("Wikimedia · 3,0× (EN)", "Englische Oberfläche im Wikimedia-Modus"),
    "15_mondschrift_vorher":     ("Mondschrift · Vorher (Tag 110)", "Westtor von Moria am 11. Jan. – noch kein Mondlicht-Zeichen"),
    "16_mondschrift_moria_aktiv": ("Mondschrift · Aktiv (Tag 112)", "Westtor von Moria am 13. Jan. ab 2× Zoom inkl. HUD-Hinweis & Hover-Karte"),
    "17_mondschrift_nachher":    ("Mondschrift · Nachher (Tag 115)", "Westtor von Moria am 16. Jan. – Zeichen wieder erloschen"),
    "18_mondschrift_lorien_aktiv": ("Mondschrift · Lórien (Tag 145)", "Zweite Stelle: Silberschimmer im Garten von Lórien am 15. Feb."),
    "19_ebenen_und_hilfe":       ("Ebenen-Menü & Tasten-Hilfe (H)", "Aufgeklapptes Ebenen-Menü und Tasten-Hilfe (Regel 6)"),
}


def _eigene_shots(ctx):
    pygame = ctx["pygame"]
    hud = ctx["hud"]
    mouse = ctx["mouse"]

    # Feste Referenzgröße 1440x860 + Pause für reproduzierbare Bilder
    pygame.display.set_mode((1440, 860), pygame.RESIZABLE)
    yield [ev(pygame, pygame.VIDEORESIZE, w=1440, h=860, size=(1440, 860))]
    yield key_tap(pygame, pygame.K_SPACE)
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]

    # 01 Start 1x DE (Papier)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "01_start_1x_de"
    yield []

    # 02 Start ohne Grenzen
    yield key_tap(pygame, pygame.K_b)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "02_start_ohne_grenzen"
    yield []
    yield key_tap(pygame, pygame.K_b)

    # 03 Farbstil 1x
    yield key_tap(pygame, pygame.K_c)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "03_farbe_1x"
    yield []
    yield key_tap(pygame, pygame.K_c)

    # 04 Tag 162 Rohan 1.9x
    yield _jump_day(pygame, hud, 162)
    hud.reset_view()
    hud.set_zoom(1.9, focus=loc_screen(hud, "Helm's Deep"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "04_tag162_rohan_19x"
    yield []

    # 05 Tag 173 Minas Tirith 2.2x
    yield _jump_day(pygame, hud, 173)
    hud.reset_view()
    hud.set_zoom(2.2, focus=loc_screen(hud, "Minas Tirith"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "05_tag173_minas_tirith_22x"
    yield []

    # 09 Detailkarte DE (Minas Tirith angeklickt)
    mt = loc_screen(hud, "Minas Tirith")
    p = (int(mt[0]) + 18, int(mt[1]) + 8)
    mouse[:] = [p[0], p[1]]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=p, rel=(0, 0), buttons=(0, 0, 0))]
    yield mouse_click(pygame, p)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "09_detail_de"
    yield []

    # 10 Detailkarte EN
    yield key_tap(pygame, pygame.K_l)
    yield from _settle(5, 0.02)
    ctx["shot_name"][0] = "10_detail_en"
    yield []
    yield key_tap(pygame, pygame.K_l)
    yield key_tap(pygame, pygame.K_ESCAPE)
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]

    # 11 Farbstil Mordor 2.2x
    yield key_tap(pygame, pygame.K_c)
    hud.reset_view()
    hud.set_zoom(2.2, focus=loc_screen(hud, "Mount Doom"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "11_farbe_mordor_22x"
    yield []
    yield key_tap(pygame, pygame.K_c)

    # 06 Moria 3.2x (Tag 113)
    yield _jump_day(pygame, hud, 113)
    hud.reset_view()
    hud.set_zoom(3.2, focus=loc_screen(hud, "Moria"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "06_moria_32x"
    yield []

    # 07 Höchstzoom Auenland
    yield _jump_day(pygame, hud, 0)
    hud.reset_view()
    hud.set_zoom(hud.ZOOM_MAX, focus=loc_screen(hud, "Hobbiton"))
    yield from _settle(12, 0.04)
    ctx["shot_name"][0] = "07_maxzoom_auenland"
    yield []

    # 08 Kleinster Zoom (Welt)
    hud.reset_view()
    hud.set_zoom(hud.ZOOM_MIN)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "08_minzoom_welt"
    yield []

    # 12 Seitenleiste aus, Ende Tag 222
    hud.reset_view()
    yield key_tap(pygame, pygame.K_TAB)
    yield _jump_day(pygame, hud, 222)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "12_ohne_seitenleiste_ende"
    yield []
    yield key_tap(pygame, pygame.K_TAB)

    # 15–17 Mondschrift Moria-Westtor: vorher (Tag 110), aktiv (Tag 112), nachher (Tag 115)
    yield _jump_day(pygame, hud, 110)
    hud.reset_view()
    hud.set_zoom(2.8, focus=loc_screen(hud, "Moria"))
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "15_mondschrift_vorher"
    yield []

    yield _jump_day(pygame, hud, 112)
    yield from _settle(6, 0.03)
    mp = loc_screen(hud, "Moria")
    mouse[:] = [int(mp[0]), int(mp[1])]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(mouse), rel=(0, 0), buttons=(0, 0, 0))]
    yield []
    ctx["shot_name"][0] = "16_mondschrift_moria_aktiv"
    yield []

    yield _jump_day(pygame, hud, 115)
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "17_mondschrift_nachher"
    yield []

    # 18 Zweite Mondschrift-Stelle: Lórien am 15. Feb. 3019 (Tag 145)
    yield _jump_day(pygame, hud, 145)
    hud.reset_view()
    hud.set_zoom(2.8, focus=loc_screen(hud, "Lothlorien"))
    yield from _settle(10, 0.04)
    lp = loc_screen(hud, "Lothlorien")
    mouse[:] = [int(lp[0]), int(lp[1])]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(mouse), rel=(0, 0), buttons=(0, 0, 0))]
    yield []
    ctx["shot_name"][0] = "18_mondschrift_lorien_aktiv"
    yield []

    # 19 Ebenen-Menü & Tasten-Hilfe (H)
    yield _jump_day(pygame, hud, 0)
    hud.reset_view()
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]
    yield mouse_click(pygame, hud.layers_btn_rect().center)
    yield key_tap(pygame, pygame.K_h)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "19_ebenen_und_hilfe"
    yield []
    yield key_tap(pygame, pygame.K_h)

    yield [ev(pygame, pygame.QUIT)]


def _wiki_shots(ctx):
    pygame = ctx["pygame"]
    hud = ctx["hud"]
    mouse = ctx["mouse"]

    pygame.display.set_mode((1440, 860), pygame.RESIZABLE)
    yield [ev(pygame, pygame.VIDEORESIZE, w=1440, h=860, size=(1440, 860))]
    yield key_tap(pygame, pygame.K_SPACE)
    mouse[:] = [8, 8]

    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "13_wikimedia_start"
    yield []

    yield _jump_day(pygame, hud, 173)
    hud.reset_view()
    hud.set_zoom(3.0, focus=loc_screen(hud, "Minas Tirith"))
    yield key_tap(pygame, pygame.K_l)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "14_wikimedia_3x_en"
    yield []

    yield [ev(pygame, pygame.QUIT)]


def _write_gallery_html(out_dir, entries):
    entries = sorted(entries, key=lambda e: e["name"])
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    rev = _git_short_rev()
    cards = []
    for e in entries:
        title, desc = SHOT_META.get(e["name"], (e["name"], ""))
        fname = os.path.basename(e["path"])
        cards.append(
            f'<figure class="card">'
            f'<a href="{html.escape(fname)}" target="_blank">'
            f'<img src="{html.escape(fname)}" alt="{html.escape(title)}" loading="lazy">'
            f'</a>'
            f'<figcaption><strong>{html.escape(title)}</strong> '
            f'<span class="meta">Zoom {e["zoom"]}× · {html.escape(fname)}</span><br>'
            f'<span class="desc">{html.escape(desc)}</span></figcaption>'
            f'</figure>'
        )
    doc = f"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Prüfbilder – {html.escape(rev)} ({html.escape(now_str)})</title>
<style>
  body {{ font-family: system-ui, -apple-system, sans-serif; margin: 20px; background: #1c1917; color: #ece5d8; }}
  h1 {{ font-size: 20px; margin: 0 0 6px; color: #e2be70; }}
  p.sub {{ margin: 0 0 18px; color: #b5ab98; font-size: 13px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 16px; }}
  .card {{ margin: 0; background: #262220; border: 1px solid #3c3530; border-radius: 8px; overflow: hidden; }}
  .card img {{ width: 100%; display: block; background: #111; }}
  figcaption {{ padding: 10px 12px; font-size: 13px; line-height: 1.4; }}
  .meta {{ color: #a89f8c; font-size: 12px; margin-left: 6px; }}
  .desc {{ color: #cbc2b0; font-size: 12px; }}
</style>
</head>
<body>
  <h1>Prüfbilder · Mittelerde-Simulation ({html.escape(rev)})</h1>
  <p class="sub">Erzeugt am {html.escape(now_str)} · {len(entries)} Ansichten · Klick auf ein Bild öffnet die volle Größe.</p>
  <div class="grid">
    {"".join(cards)}
  </div>
</body>
</html>
"""
    index_path = os.path.join(out_dir, "index.html")
    with open(index_path, "w", encoding="utf-8") as f:
        f.write(doc)
    return index_path


def _run_mode(mode, out_dir):
    if mode == "eigene":
        ctx = run_scripted_main(_eigene_shots, argv=["--map", "eigene"], shot_dir=out_dir)
    else:
        ctx = run_scripted_main(_wiki_shots, argv=["--map", "wikimedia"], shot_dir=out_dir)
    out = [{"name": n, "path": p, "zoom": z} for n, p, z in ctx["saved_shots"]]
    print("SHOTS_JSON:" + json.dumps(out))


def run_all(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    t0 = time.perf_counter()
    all_entries = []
    for mode in ("eigene", "wikimedia"):
        cmd = [sys.executable, os.path.abspath(__file__), "--mode", mode, "--out", out_dir]
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            print(f"[A.2 Bilder FEHLER] Modus {mode} exit={proc.returncode}")
            print(proc.stdout)
            print(proc.stderr)
            return 1
        for line in (proc.stdout or "").splitlines():
            if line.startswith("SHOTS_JSON:"):
                all_entries.extend(json.loads(line[len("SHOTS_JSON:"):]))
    if len(all_entries) < 12:
        print(f"[A.2 Bilder FEHLER] Zu wenige Bilder erzeugt: {len(all_entries)}")
        return 1
    for e in all_entries:
        if not os.path.isfile(e["path"]) or os.path.getsize(e["path"]) < 5000:
            print(f"[A.2 Bilder FEHLER] Bild ungültig oder leer: {e['path']}")
            return 1
    index_path = _write_gallery_html(out_dir, all_entries)
    print(f"[A.2 Bilder] {len(all_entries)} Prüfbilder + Galerie in {time.perf_counter() - t0:.1f} s -> {index_path}")
    return 0


def main():
    parser = argparse.ArgumentParser(description="Paket A.2: Prüfbilder in festen Zuständen.")
    parser.add_argument("--out", default=None, help="Zielordner (Standard: pruefbilder/<Datum>-<Commit>/).")
    parser.add_argument("--mode", choices=("eigene", "wikimedia"), default=None)
    args = parser.parse_args()
    out_dir = os.path.abspath(args.out) if args.out else default_out_dir()
    if args.mode:
        _run_mode(args.mode, out_dir)
    else:
        sys.exit(run_all(out_dir))


if __name__ == "__main__":
    main()
