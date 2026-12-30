#!/usr/bin/env python3
"""
Paket A.7: Filmuhr und Filmszenen der Web-Karte.

Die Uhr läuft vorwärts, keine Szene liegt hinter dem Filmende, und jede Gruppe ist während ihrer Szene am Schauplatz.
Die Prüfung selbst steht in tests/film_szenen.mjs und läuft mit Node oder mit der JavaScript-Engine von macOS.

  python tests/film_szenen.py            prüfen
  python tests/film_szenen.py --zeiten   dazu alle Szenen mit ihrer Filmzeit auflisten
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLD = os.path.join(REPO_DIR, ".mapcache", "web_vectors", "world_data.json")
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"


def main():
    engine = shutil.which("node") or (JSC if os.path.exists(JSC) else None)
    if not engine or not os.path.exists(WORLD):
        print("[A.7 Film] übersprungen: " + ("Kartendaten fehlen" if engine else "weder Node noch JavaScriptCore gefunden"))
        return 0
    with open(WORLD, encoding="utf-8") as f:
        world = json.load(f)
    with tempfile.TemporaryDirectory() as tmp:
        # Module brauchen im Browser window und in Node die Kennung "module"
        for ordner in ("web/js", "tests"):
            os.makedirs(os.path.join(tmp, ordner))
        for name in ("bus", "film_clock", "film_scenes", "film_times"):
            shutil.copy(os.path.join(REPO_DIR, "web", "js", name + ".js"), os.path.join(tmp, "web", "js"))
        shutil.copy(os.path.join(REPO_DIR, "tests", "film_szenen.mjs"), os.path.join(tmp, "tests"))
        with open(os.path.join(tmp, "package.json"), "w", encoding="utf-8") as f:
            f.write('{"type": "module"}')
        start = os.path.join(tmp, "tests", "start.mjs")
        with open(start, "w", encoding="utf-8") as f:
            f.write("globalThis.window = globalThis; globalThis.performance ??= { now: () => 0 };\n"
                    "const say = typeof print === 'function' ? print : console.log;\n"
                    "try { const { pruefe } = await import('./film_szenen.mjs');\n"
                    f"say('ERGEBNIS' + JSON.stringify(pruefe({json.dumps(world)}))); }} catch (e) {{ say('FEHLER ' + e + ' ' + (e.stack || '')); }}\n")
        cmd = [engine, start] if os.path.basename(engine) == "node" else [engine, "-m", start]
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    line = next((z for z in out.stdout.splitlines() if z.startswith("ERGEBNIS")), None)
    if not line:
        print("[A.7 Film] FEHLER: Prüfung brach ab\n" + out.stdout[-1500:] + out.stderr[-1500:])
        return 1
    res = json.loads(line[len("ERGEBNIS"):])
    if "--zeiten" in sys.argv:
        print("\n".join(res["times"]))
    for e in res["errors"]:
        print("  FEHLER:", e)
    print("  Zeitraffer im Film-Modus: " + ", ".join(res["pace"]))
    print(f"[A.7 Film] {res['scenes']} Szenen geprüft, {len(res['errors'])} Fehler")
    return 1 if res["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
