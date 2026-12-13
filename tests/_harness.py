"""
Gemeinsamer Headless-Treiber für Tests gegen das echte middle_earth_hud.main().

Steuert das Spiel mit SDL_VIDEODRIVER=dummy, geskripteten Ereignissen,
deterministischer FakeClock und optionaler Bildspeicherung / Frame-Zeitmessung.
Keine festen absoluten Pfade – alle Pfade werden relativ zum Repo aufgelöst.
"""

import os
import sys
import time
import warnings

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(TESTS_DIR)
PROJECT_DIR = os.path.dirname(REPO_DIR)
PRUEFBILDER_DIR = os.path.join(PROJECT_DIR, "pruefbilder")
VERGLEICH_DIR = os.path.join(PROJECT_DIR, "vergleich-neon")


def setup_headless_env(block_optional=False):
    """Konfiguriert SDL-Dummy-Treiber, sys.path und optionales Sperren von PIL/numpy."""
    os.environ["SDL_VIDEODRIVER"] = "dummy"
    os.environ.setdefault("SDL_AUDIODRIVER", "dummy")
    os.environ.setdefault("PYGAME_HIDE_SUPPORT_PROMPT", "1")
    if block_optional:
        for mod in ("PIL", "PIL.Image", "PIL.ImageDraw", "PIL.ImageFilter", "PIL.ImageFont", "numpy"):
            sys.modules[mod] = None
    if REPO_DIR not in sys.path:
        sys.path.insert(0, REPO_DIR)
    os.chdir(REPO_DIR)


def load_hud(argv=None, block_optional=False, strict_warnings=False):
    """Importiert pygame und middle_earth_hud für einen Headless-Testlauf."""
    setup_headless_env(block_optional=block_optional)
    if strict_warnings:
        warnings.simplefilter("error")
        # Bekannte pygame-pkg_resources-Deprecation unter älteren setuptools ignorieren,
        # alle anderen Warnungen im eigenen Code schlagen hart fehl:
        warnings.filterwarnings("ignore", message="pkg_resources is deprecated")
    sys.argv = ["middle_earth_hud.py"] + list(argv or [])
    import pygame
    import middle_earth_hud as hud
    return pygame, hud


def ev(pygame, etype, **kw):
    return pygame.event.Event(etype, **kw)


def key_tap(pygame, key):
    return [
        ev(pygame, pygame.KEYDOWN, key=key, mod=0, unicode="", scancode=0),
        ev(pygame, pygame.KEYUP, key=key, mod=0, unicode="", scancode=0),
    ]


def mouse_click(pygame, pos, button=1):
    return [
        ev(pygame, pygame.MOUSEBUTTONDOWN, button=button, pos=pos),
        ev(pygame, pygame.MOUSEBUTTONUP, button=button, pos=pos),
    ]


def minute_for_day(hud, day):
    lo, hi = 0.0, float(hud.TOTAL_RUNTIME)
    for _ in range(60):
        mid = (lo + hi) * 0.5
        if hud.minute_to_day(mid) < day:
            lo = mid
        else:
            hi = mid
    return hi


def x_for_minute(hud, minute):
    r = hud.timeline_hit_rect()
    lo, hi = float(r.left), float(r.right)
    for _ in range(40):
        mid = (lo + hi) * 0.5
        if hud.time_from_x(mid) < minute:
            lo = mid
        else:
            hi = mid
    return int(round(hi)), r.centery


def loc_screen(hud, name):
    return hud.world(hud.kf_xy(name))


def run_scripted_main(
    scenario_gen_fn,
    argv=None,
    block_optional=False,
    strict_warnings=False,
    desktop_size=(1600, 1000),
    shot_dir=None,
):
    """
    Führt middle_earth_hud.main() mit einem Generator aus, der je Frame eine Liste
    von pygame-Events (oder None/[] für Leer-Frames) liefert.

    Der Generator erhält ein Kontext-Dict `ctx` mit:
      - pygame, hud, mouse (mutable [x, y]), frame (mutable [int]),
        shot_name (mutable [str|None]), timings (list of (frame_idx, ms))
    """
    pygame, hud = load_hud(argv=argv, block_optional=block_optional, strict_warnings=strict_warnings)

    class _FakeClock:
        def tick(self, *a):
            return 16

        def get_fps(self):
            return 60.0

    pygame.time.Clock = _FakeClock
    pygame.display.get_desktop_sizes = lambda: [desktop_size]

    mouse = [600, 400]
    pygame.mouse.get_pos = lambda: tuple(mouse)
    pygame.mouse.get_focused = lambda: True

    frame = [0]
    shot_name = [None]
    timings = []
    saved_shots = []
    last_ts = [None]

    ctx = {
        "pygame": pygame,
        "hud": hud,
        "mouse": mouse,
        "frame": frame,
        "shot_name": shot_name,
        "timings": timings,
        "saved_shots": saved_shots,
    }
    gen = scenario_gen_fn(ctx)

    real_get = pygame.event.get

    def _fake_get(*a, **k):
        real_get()
        try:
            evs = next(gen)
        except StopIteration:
            return [ev(pygame, pygame.QUIT)]
        return evs if evs is not None else []

    pygame.event.get = _fake_get

    real_flip = pygame.display.flip

    def _fake_flip(*a):
        res = real_flip(*a)
        now = time.perf_counter()
        if last_ts[0] is not None:
            timings.append((frame[0], (now - last_ts[0]) * 1000.0))
        last_ts[0] = now
        if shot_name[0] and shot_dir:
            os.makedirs(shot_dir, exist_ok=True)
            out_path = os.path.join(shot_dir, shot_name[0] + ".png")
            surf = pygame.display.get_surface()
            pygame.image.save(surf, out_path)
            saved_shots.append((shot_name[0], out_path, round(hud.ZOOM, 2)))
            shot_name[0] = None
        frame[0] += 1
        return res

    pygame.display.flip = _fake_flip

    try:
        hud.main()
    except SystemExit as exc:
        if exc.code not in (None, 0):
            raise RuntimeError(f"main() endete mit Exit-Code {exc.code}") from exc

    return ctx
