#!/usr/bin/env python3
"""
Gesamt-Export-Pipeline für die High-Res Vektor-Mittelerde-Karte (MapLibre GL JS).

Führt nacheinander aus:
  1. tools/web_export/export_vectors.py            -> .mapcache/web_vectors/*.geojson
  2. tools/web_export/export_relief_and_sprites.py -> .mapcache/web_base/{papier,farbe,nacht}/ + sprites + symbols.geojson
  3. tools/web_export/export_world_data.py         -> .mapcache/web_vectors/world_data.json

Alle Ausgaben landen ausschließlich in .mapcache/ (durch .gitignore ausgeschlossen).
"""

import argparse
import os
import subprocess
import sys
import time

EXPORT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(os.path.dirname(EXPORT_DIR))


def run_step(label, script_name, extra_args=None):
    script = os.path.join(EXPORT_DIR, script_name)
    if not os.path.isfile(script):
        raise FileNotFoundError(f"Export-Skript fehlt: {script}")
    cmd = [sys.executable, script] + list(extra_args or [])
    print(f"\n=== [{label}] {script_name} ===", flush=True)
    t0 = time.perf_counter()
    proc = subprocess.run(cmd, cwd=REPO_DIR)
    dt = time.perf_counter() - t0
    if proc.returncode != 0:
        raise RuntimeError(f"{script_name} fehlgeschlagen (Exit-Code {proc.returncode})")
    print(f"=== [{label}] fertig in {dt:.1f} s ===", flush=True)
    return dt


def main():
    parser = argparse.ArgumentParser(description="Baut alle Web-Vektor-, Relief-, Sprite- und Weltdaten.")
    parser.add_argument("--skip-vectors", action="store_true", help="Vektor-Export überspringen.")
    parser.add_argument("--skip-relief", action="store_true", help="Relief- & Sprite-Export überspringen.")
    parser.add_argument("--skip-world", action="store_true", help="World-Data-Export überspringen.")
    parser.add_argument("--styles", default="papier,farbe,nacht", help="Kommagetrennte Stile für Relief & Sprites.")
    args = parser.parse_args()

    t_all = time.perf_counter()
    if not args.skip_vectors:
        run_step("1/3 Vektoren", "export_vectors.py")
        run_step("Bodenkarte", "export_ground.py")
        run_step("Wasser", "wasser.py")
    if not args.skip_relief:
        run_step("2/3 Relief & Sprites", "export_relief_and_sprites.py", ["--styles", args.styles])
    run_step("Brücken", "wege.py")
    run_step("Eigenes Gelände", "gelaende.py")
    if not args.skip_world:
        run_step("3/3 World-Data", "export_world_data.py")
    run_step("Gebirge", "export_gebirge.py")  # nach den Weltdaten: Die Leuchtfeuer bekommen dort ihren Berg

    print(f"\n[build_all] Gesamter Export abgeschlossen in {time.perf_counter() - t_all:.1f} s.", flush=True)


if __name__ == "__main__":
    main()
