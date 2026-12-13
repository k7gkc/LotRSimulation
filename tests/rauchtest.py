#!/usr/bin/env python3
"""
Paket A.1: Rauchtest für middle_earth_hud.main() ohne Bildschirm.

Steuert das Spiel über geskriptete Ereignisse (Start, Abspielen, Zeitleisten-Sprünge,
Zoom bis an beide Grenzen, Schieben, alle Tasten & Knöpfe, DE/EN, Papier/Farbe,
Seitenleiste, Vollbild, Region anklicken, Fenstergröße ändern) in drei Varianten:
  1. eigene Karte
  2. --map wikimedia
  3. --map wikimedia mit gesperrtem Pillow und numpy

Schlägt bei jeder Ausnahme, Warnung oder Lade-Fehlermeldung fehl.
"""

import argparse
import os
import subprocess
import sys
import time

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
if TESTS_DIR not in sys.path:
    sys.path.insert(0, TESTS_DIR)

from _harness import (  # noqa: E402
    ev,
    key_tap,
    loc_screen,
    minute_for_day,
    mouse_click,
    run_scripted_main,
    x_for_minute,
)


def _smoke_scenario(ctx):
    pygame = ctx["pygame"]
    hud = ctx["hud"]
    mouse = ctx["mouse"]

    # 1. Start (einige Frames abspielen lassen)
    for _ in range(6):
        yield []

    # 2. Pause & Abspielen per Taste + Play-Button prüfen
    yield key_tap(pygame, pygame.K_SPACE)
    yield []
    yield key_tap(pygame, pygame.K_SPACE)
    for _ in range(4):
        yield []
    yield key_tap(pygame, pygame.K_SPACE)  # pausiert für deterministische Klicks

    # 3. Zeitleisten-Sprünge: Tag 0, Mitte, Tag 173, Ende, zurück zu Tag 173
    for m in (
        0.0,
        hud.TOTAL_RUNTIME * 0.5,
        minute_for_day(hud, 173),
        hud.TOTAL_RUNTIME - 0.1,
        minute_for_day(hud, 173),
    ):
        pos = x_for_minute(hud, m)
        mouse[:] = [pos[0], pos[1]]
        yield mouse_click(pygame, pos)
        yield []

    # 4. Zoom bis an beide Grenzen (ZOOM_MAX und ZOOM_MIN) + Reset per Taste 0
    mouse[:] = [hud.MAP_W // 2, hud.MAP_H // 2]
    for _ in range(38):
        yield [ev(pygame, pygame.MOUSEWHEEL, x=0, y=3, flipped=False, precise_x=0.0, precise_y=3.0)]
    assert hud.ZOOM >= hud.ZOOM_MAX - 0.05, f"ZOOM_MAX nicht erreicht: {hud.ZOOM} < {hud.ZOOM_MAX}"

    for _ in range(75):
        yield [ev(pygame, pygame.MOUSEWHEEL, x=0, y=-3, flipped=False, precise_x=0.0, precise_y=-3.0)]
    assert hud.ZOOM <= hud.ZOOM_MIN + 0.05, f"ZOOM_MIN nicht erreicht: {hud.ZOOM} > {hud.ZOOM_MIN}"

    yield key_tap(pygame, pygame.K_0)
    yield []

    # 5. Schieben (Links-Drag auf der Karte)
    p = [hud.MAP_W // 2, hud.MAP_H // 2]
    mouse[:] = p[:]
    yield [ev(pygame, pygame.MOUSEBUTTONDOWN, button=1, pos=tuple(p))]
    for _ in range(12):
        p[0] -= 10
        p[1] -= 4
        mouse[:] = p[:]
        yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(p), rel=(-10, -4), buttons=(1, 0, 0))]
    yield [ev(pygame, pygame.MOUSEBUTTONUP, button=1, pos=tuple(p))]
    yield []

    # 6. Alle Tasten: Sprache (L), Grenzen (B), Stil (C), Seitenleiste (Tab), Vollbild (F)
    lang0 = hud.LANG
    yield key_tap(pygame, pygame.K_l)
    yield []
    assert hud.LANG != lang0, "Taste L hat Sprache nicht umgeschaltet"
    yield key_tap(pygame, pygame.K_l)
    yield []

    yield key_tap(pygame, pygame.K_b)
    yield []
    yield key_tap(pygame, pygame.K_b)
    yield []

    for lk in (pygame.K_k, pygame.K_a, pygame.K_w, pygame.K_s, pygame.K_h):
        yield key_tap(pygame, lk)
        yield []
        yield key_tap(pygame, lk)
        yield []

    yield key_tap(pygame, pygame.K_c)
    yield []
    yield key_tap(pygame, pygame.K_c)
    yield []

    sb0 = hud.SIDEBAR_OPEN
    yield key_tap(pygame, pygame.K_TAB)
    yield []
    assert hud.SIDEBAR_OPEN != sb0, "Taste Tab hat Seitenleiste nicht umgeschaltet"
    yield key_tap(pygame, pygame.K_TAB)
    yield []

    fs0 = hud.FULLSCREEN
    yield key_tap(pygame, pygame.K_f)
    yield []
    assert hud.FULLSCREEN != fs0, "Taste F hat Vollbild nicht umgeschaltet"
    yield key_tap(pygame, pygame.K_f)
    yield []

    # 7. Alle Knöpfe oben rechts per echtem Mausklick testen
    btn_fns = [hud.lang_btn_rect, hud.help_btn_rect, hud.fullscreen_btn_rect, hud.sidebar_btn_rect]
    if hud.WAR_BORDERS is not None:
        btn_fns.append(hud.borders_btn_rect)
    if len(hud._TILE_MAPS) > 1:
        btn_fns.append(hud.style_btn_rect)
    for rect_fn in btn_fns:
        pos = rect_fn().center
        mouse[:] = [pos[0], pos[1]]
        yield mouse_click(pygame, pos)
        yield []
        if rect_fn is hud.style_btn_rect:
            while hud.MAP_STYLE != "papier":
                pos2 = rect_fn().center
                mouse[:] = [pos2[0], pos2[1]]
                yield mouse_click(pygame, pos2)
                yield []
        else:
            # Zweiter Klick stellt Ausgangszustand wieder her
            pos2 = rect_fn().center
            mouse[:] = [pos2[0], pos2[1]]
            yield mouse_click(pygame, pos2)
            yield []

    # 8. Region anklicken (Detailkarte öffnen und wieder schließen)
    mt = loc_screen(hud, "Minas Tirith")
    click_pos = (max(20, min(hud.MAP_W - 20, int(mt[0]) + 15)), max(80, min(hud.MAP_H - 20, int(mt[1]) + 10)))
    mouse[:] = [click_pos[0], click_pos[1]]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=click_pos, rel=(0, 0), buttons=(0, 0, 0))]
    yield mouse_click(pygame, click_pos)
    yield []
    yield []
    yield key_tap(pygame, pygame.K_ESCAPE)
    yield []

    # 9. Fenster verkleinern (normal + sehr klein + zurück)
    for w, h in ((900, 600), (320, 280), (1440, 860)):
        pygame.display.set_mode((w, h), pygame.RESIZABLE)
        yield [ev(pygame, pygame.VIDEORESIZE, w=w, h=h, size=(w, h))]
        yield []

    # 10. Sauber beenden
    yield [ev(pygame, pygame.QUIT)]


def _run_single_variant(mode, block_optional):
    argv = ["--map", mode] if mode else []
    ctx = run_scripted_main(
        _smoke_scenario,
        argv=argv,
        block_optional=block_optional,
        strict_warnings=True,
    )
    hud = ctx["hud"]
    expected = mode or "eigene"
    assert hud.MAP_MODE == expected, f"Erwarteter MAP_MODE={expected}, erhalten={hud.MAP_MODE}"
    print(
        f"[Rauchtest OK] variante={expected}{' (ohne PIL/numpy)' if block_optional else ''} "
        f"frames={len(ctx['timings'])} win={hud.WIN_W}x{hud.WIN_H}"
    )


def run_all():
    variants = [
        ("eigene", False),
        ("wikimedia", False),
        ("wikimedia", True),
    ]
    bad_markers = (
        "Traceback",
        "Konnte ",
        "Rückfall auf Wikimedia",
        "Warnung",
        "Warning:",
        "Fehler:",
    )
    t0 = time.perf_counter()
    for mode, block in variants:
        cmd = [sys.executable, os.path.abspath(__file__), "--single", mode]
        if block:
            cmd.append("--block")
        proc = subprocess.run(cmd, capture_output=True, text=True)
        out = (proc.stdout or "") + "\n" + (proc.stderr or "")
        if proc.returncode != 0:
            print(f"[Rauchtest FEHLER] {mode} (block={block}) exit={proc.returncode}")
            print(out)
            return 1
        for line in out.splitlines():
            for marker in bad_markers:
                if marker in line:
                    print(f"[Rauchtest FEHLER] Unerwartete Meldung in {mode} (block={block}): {line}")
                    return 1
        for line in (proc.stdout or "").splitlines():
            if line.startswith("[Rauchtest OK]"):
                print(" ", line)
    print(f"[A.1 Rauchtest] Alle 3 Varianten bestanden in {time.perf_counter() - t0:.1f} s.")
    return 0


def main():
    parser = argparse.ArgumentParser(description="Paket A.1: Rauchtest (3 Varianten).")
    parser.add_argument("--single", choices=("eigene", "wikimedia"), default=None)
    parser.add_argument("--block", action="store_true", help="PIL und numpy sperren.")
    args = parser.parse_args()
    if args.single:
        _run_single_variant(args.single, args.block)
    else:
        sys.exit(run_all())


if __name__ == "__main__":
    main()
