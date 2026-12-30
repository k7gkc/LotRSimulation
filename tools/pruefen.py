#!/usr/bin/env python3
"""
Gesamter Prüfstand für die Mittelerde-Simulation (A.1 bis A.7).

Startet nacheinander:
  - A.1 Rauchtest (eigene, wikimedia, wikimedia ohne PIL/numpy)
  - A.2 Prüfbilder in festen Zuständen + HTML-Galerie
  - A.3 Leistungsmessung (1440x860, Tag 173, alle Ebenen AN)
  - A.4 Review-Regressionstests (F1, F3, F4, F8)
  - A.5 Datenprüfung (Orte, Wegpunkte, DE/EN, Kalender, Zeitfenster)
  - A.6 Web-Karte: Orte, Wege, Furten und Routen stehen fest
  - A.7 Web-Karte: Filmuhr läuft richtig, Gruppen sind während ihrer Szene am Schauplatz

Aufruf:
  python tools/pruefen.py
  python tools/pruefen.py --bilder-out "../pruefbilder/vergleich"
"""

import argparse
import os
import subprocess
import sys
import time

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(TOOLS_DIR)
TESTS_DIR = os.path.join(REPO_DIR, "tests")


def _run_step(label, script_name, extra_args=None):
    script = os.path.join(TESTS_DIR, script_name)
    cmd = [sys.executable, script] + list(extra_args or [])
    t0 = time.perf_counter()
    proc = subprocess.run(cmd, capture_output=True, text=True)
    dt = time.perf_counter() - t0
    ok = proc.returncode == 0
    return {
        "label": label,
        "script": script_name,
        "ok": ok,
        "rc": proc.returncode,
        "dt": dt,
        "stdout": proc.stdout or "",
        "stderr": proc.stderr or "",
    }


def main():
    parser = argparse.ArgumentParser(description="Startet den gesamten Prüfstand (A.1 bis A.7).")
    parser.add_argument("--bilder-out", default=None, help="Ausgabeordner für A.2 Prüfbilder.")
    parser.add_argument("--skip-bilder", action="store_true", help="A.2 Bilder überspringen.")
    parser.add_argument("--no-record", action="store_true", help="A.3 nicht in Verlaufsdatei schreiben.")
    args = parser.parse_args()

    steps = [
        ("A.1 Rauchtest", "rauchtest.py", []),
    ]
    if not args.skip_bilder:
        b_args = ["--out", args.bilder_out] if args.bilder_out else []
        steps.append(("A.2 Prüfbilder", "bilder.py", b_args))
    l_args = ["--no-record"] if args.no_record else []
    steps.extend([
        ("A.3 Leistung", "leistung.py", l_args),
        ("A.4 Befunde", "befunde.py", []),
        ("A.5 Datenprüfung", "daten.py", []),
        ("A.6 Karte", "karte_fest.py", []),
        ("A.7 Film", "film_szenen.py", []),
    ])

    t_all = time.perf_counter()
    results = []
    perf_lines = []
    gallery_line = None

    print("=== Prüfstand Mittelerde-Simulation ===", flush=True)
    for label, script_name, extra in steps:
        print(f"\n--- {label} ({script_name}) ---", flush=True)
        res = _run_step(label, script_name, extra)
        results.append(res)
        for line in res["stdout"].splitlines():
            if "pygame " in line or "Hello from the pygame" in line:
                continue
            print(line, flush=True)
            if "Schieben (n=" in line or "Zoomen   (n=" in line:
                perf_lines.append(line.strip())
            if "[A.2 Bilder]" in line:
                gallery_line = line.strip()
        if not res["ok"] and res["stderr"].strip():
            print(res["stderr"].strip(), file=sys.stderr, flush=True)

    total_s = time.perf_counter() - t_all
    n_ok = sum(1 for r in results if r["ok"])
    n_fail = len(results) - n_ok

    print("\n================ ZUSAMMENFASSUNG ================")
    for r in results:
        status = "BESTANDEN" if r["ok"] else f"FEHLGESCHLAGEN (rc={r['rc']})"
        print(f"  {r['label']:18s}: {status:24s} ({r['dt']:5.1f} s)")
    if perf_lines:
        print("-------------------------------------------------")
        for pl in perf_lines:
            print(" ", pl)
    if gallery_line:
        print(" ", gallery_line)
    print("-------------------------------------------------")
    print(f"  Ergebnis: {n_ok}/{len(results)} bestanden, {n_fail} fehlgeschlagen | Gesamtdauer: {total_s:.1f} s")
    print("=================================================")

    sys.exit(0 if n_fail == 0 else 1)


if __name__ == "__main__":
    main()
