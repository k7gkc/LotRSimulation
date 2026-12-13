#!/usr/bin/env python3
"""
Paket A.3: Leistungsmessung für den gesamten Bildaufbau in middle_earth_hud.main().

Misst bei 1440 x 860, alle Ebenen AN, an Tag 173:
  - Schieben (100 Frames)
  - Zoomen   (100 Frames)

Prüft gegen Regel 7:
  - Schieben Mittel < 9,0 ms, Max <= 50,0 ms
  - Zoomen   Mittel < 16,0 ms, Max <= 50,0 ms

Schreibt jeden Lauf zusätzlich in eine Verlaufsdatei außerhalb des Repos:
  /Users/max/LOTR GIT/pruefbilder/leistung_verlauf.jsonl
"""

import argparse
import datetime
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

LIMIT_PAN_MEAN_MS = 9.0
LIMIT_ZOOM_MEAN_MS = 16.0
LIMIT_MAX_FRAME_MS = 50.0

HISTORY_PATH = os.path.join(PRUEFBILDER_DIR, "leistung_verlauf.jsonl")


def _git_short_rev():
    try:
        return subprocess.check_output(
            ["git", "-C", REPO_DIR, "rev-parse", "--short", "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip() or "unknown"
    except Exception:
        return "unknown"


def _stats(xs):
    s = sorted(xs)
    n = len(s)
    if n == 0:
        return {"n": 0, "mean": 0.0, "median": 0.0, "p95": 0.0, "max": 0.0}
    return {
        "n": n,
        "mean": round(sum(s) / n, 2),
        "median": round(s[n // 2], 2),
        "p95": round(s[max(0, int(n * 0.95) - 1)], 2),
        "max": round(s[-1], 2),
    }


def _bench_scenario_factory(phases):
    def _scenario(ctx):
        pygame = ctx["pygame"]
        hud = ctx["hud"]
        mouse = ctx["mouse"]

        # Feste Fenstergröße 1440 x 860, Tag 173 (Pelennor, alle 6 Routen aktiv), alle Ebenen AN
        pygame.display.set_mode((1440, 860), pygame.RESIZABLE)
        yield [ev(pygame, pygame.VIDEORESIZE, w=1440, h=860, size=(1440, 860))]
        yield key_tap(pygame, pygame.K_SPACE)  # pausiert für reproduzierbaren Tag 173

        pos_tl = x_for_minute(hud, minute_for_day(hud, 173))
        yield mouse_click(pygame, pos_tl)

        # Ausgangs-Zoom ~1.8x über Gondor/Rohan; Kachel-Loader & Caches vollständig aufwärmen
        hud.set_zoom(1.85, focus=loc_screen(hud, "Minas Tirith"))
        for _ in range(18):
            time.sleep(0.025)
            yield []

        # --- Phase 1: Schieben (100 Frames, kontinuierliches Hin- und Her-Ziehen) ---
        pos = [540, 380]
        mouse[:] = pos[:]
        yield [ev(pygame, pygame.MOUSEBUTTONDOWN, button=1, pos=tuple(pos))]
        pan_start = ctx["frame"][0]
        for i in range(100):
            dx, dy = (-9, -3) if (i // 25) % 2 == 0 else (9, 3)
            pos[0] += dx
            pos[1] += dy
            mouse[:] = pos[:]
            yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(pos), rel=(dx, dy), buttons=(1, 0, 0))]
        pan_end = ctx["frame"][0]
        phases["pan"] = (pan_start, pan_end)
        yield [ev(pygame, pygame.MOUSEBUTTONUP, button=1, pos=tuple(pos))]

        # Kurzes Ausschwingen + Kachel-Aufwärmen vor der Zoom-Phase
        mouse[:] = [540, 380]
        for _ in range(12):
            time.sleep(0.025)
            yield []

        # --- Phase 2: Zoomen (100 kontinuierliche Zoom-Schritte rein & raus) ---
        # Erster Schritt triggert is_zooming(); danach 100 laufende Zoom-Frames messen
        yield [ev(pygame, pygame.MOUSEWHEEL, x=0, y=1, flipped=False, precise_x=0.0, precise_y=1.0)]
        zoom_start = ctx["frame"][0]
        for i in range(100):
            y = 1 if (i // 20) % 2 == 0 else -1
            yield [ev(pygame, pygame.MOUSEWHEEL, x=0, y=y, flipped=False, precise_x=0.0, precise_y=float(y))]
        zoom_end = ctx["frame"][0]
        phases["zoom"] = (zoom_start, zoom_end)

        yield [ev(pygame, pygame.QUIT)]

    return _scenario


def run_benchmark(mode="eigene", record=True):
    phases = {}
    ctx = run_scripted_main(
        _bench_scenario_factory(phases),
        argv=["--map", mode],
        desktop_size=(1600, 1000),
    )
    hud = ctx["hud"]
    tmap = dict(ctx["timings"])
    pan_xs = [tmap[f] for f in range(*phases["pan"]) if f in tmap]
    zoom_xs = [tmap[f] for f in range(*phases["zoom"]) if f in tmap]

    pan = _stats(pan_xs)
    zoom = _stats(zoom_xs)

    errors = []
    if pan["mean"] >= LIMIT_PAN_MEAN_MS:
        errors.append(f"Schieben Mittel {pan['mean']:.2f} ms >= {LIMIT_PAN_MEAN_MS} ms")
    if pan["max"] > LIMIT_MAX_FRAME_MS:
        errors.append(f"Schieben Max {pan['max']:.2f} ms > {LIMIT_MAX_FRAME_MS} ms")
    if zoom["mean"] >= LIMIT_ZOOM_MEAN_MS:
        errors.append(f"Zoomen Mittel {zoom['mean']:.2f} ms >= {LIMIT_ZOOM_MEAN_MS} ms")
    if zoom["max"] > LIMIT_MAX_FRAME_MS:
        errors.append(f"Zoomen Max {zoom['max']:.2f} ms > {LIMIT_MAX_FRAME_MS} ms")

    ok = len(errors) == 0
    rec = {
        "timestamp": datetime.datetime.now().isoformat(timespec="seconds"),
        "commit": _git_short_rev(),
        "mode": mode,
        "window": f"{hud.WIN_W}x{hud.WIN_H}",
        "day": 173,
        "pan_ms": pan,
        "zoom_ms": zoom,
        "ok": ok,
    }
    if record:
        os.makedirs(os.path.dirname(HISTORY_PATH), exist_ok=True)
        with open(HISTORY_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    print(
        f"[A.3 Leistung] {mode} ({hud.WIN_W}x{hud.WIN_H}, Tag 173, alle Ebenen AN):\n"
        f"  Schieben (n={pan['n']}): Mittel={pan['mean']:.2f} ms | Median={pan['median']:.2f} ms | "
        f"p95={pan['p95']:.2f} ms | Max={pan['max']:.2f} ms  (Ziel: Mittel < {LIMIT_PAN_MEAN_MS}, Max <= {LIMIT_MAX_FRAME_MS})\n"
        f"  Zoomen   (n={zoom['n']}): Mittel={zoom['mean']:.2f} ms | Median={zoom['median']:.2f} ms | "
        f"p95={zoom['p95']:.2f} ms | Max={zoom['max']:.2f} ms  (Ziel: Mittel < {LIMIT_ZOOM_MEAN_MS}, Max <= {LIMIT_MAX_FRAME_MS})"
    )
    if record:
        print(f"  Verlauf geschrieben: {HISTORY_PATH}")
    if not ok:
        for e in errors:
            print(f"  [FEHLER] {e}")
        return 1
    return 0


def main():
    parser = argparse.ArgumentParser(description="Paket A.3: Leistungsmessung (1440x860, Tag 173).")
    parser.add_argument("--map", dest="mode", choices=("eigene", "wikimedia"), default="eigene")
    parser.add_argument("--no-record", action="store_true", help="Nicht in Verlaufsdatei schreiben.")
    args = parser.parse_args()
    sys.exit(run_benchmark(mode=args.mode, record=not args.no_record))


if __name__ == "__main__":
    main()
