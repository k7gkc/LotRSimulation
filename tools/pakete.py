#!/usr/bin/env python3
"""Arbeit an den Paketen (siehe pakete/) und am Nahbereich (siehe nah/) der Web-Karte.

  pakete.py start <name>     eigener Ordner und Branch, neben diesem Repo
  pakete.py pruefen <name>   nur eigene Dateien geändert? Protokoll ausgefüllt?

Namen: szenen, bauwerke, landschaft, feinschliff, nah-eriador, nah-rhovanion, nah-gondor, nah-mordor,
gebirge-blaue_berge, gebirge-weisse_berge, gebirge-nebelgebirge, gebirge-norden, gebirge-mordor, gebirge-eisenberge, gebirge-rand.
"alle" steht für die vier Pakete, "nah" für die vier Nahbereiche, "gebirge" für die sieben Gebirge.
"""

import argparse
import os
import re
import subprocess
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "high-res-karte"
ROUND2 = "vorschau-berge"  # gemeinsamer Stand für runde2/<name> und runde3/<name>, siehe gebirge/A-261227-Regeln Runde 2 …
PACKS = {"szenen": 1, "bauwerke": 2, "landschaft": 3, "feinschliff": 4}
# Name: Branch, Ordner im Code, Unterlagen, Port, Schaukasten
UNITS = {n: (f"paket/{n}", f"web/js/pakete/{n}/", f"pakete/{n}/", 8780 + nr, n) for n, nr in PACKS.items()}
NEAR = {"eriador": 1, "rhovanion": 2, "gondor": 3, "mordor": 4}
UNITS |= {f"nah-{n}": (f"nah/{n}", f"web/js/areas/{n}/", f"nah/{n}/", 8790 + nr, n) for n, nr in NEAR.items()}
RANGES = ["blaue_berge", "weisse_berge", "nebelgebirge", "norden", "mordor", "eisenberge", "rand"]
UNITS |= {f"gebirge-{n}": (f"gebirge/{n}", f"web/js/gebirge/{n}/", f"gebirge/{n}/", 8811 + i, f"gebirge-{n}") for i, n in enumerate(RANGES)}
FORBIDDEN = re.compile(r"#[0-9a-fA-F]{6}\b|rgba?\(|Math\.random")


def git(*args, cwd=REPO, check=True):
    r = subprocess.run(["git", "-c", "core.quotepath=off", *args], cwd=cwd, capture_output=True, text=True)
    if check and r.returncode:
        sys.exit(f"git {' '.join(args)}\n{r.stderr.strip()}")
    return r.stdout.strip()


def start(pack):
    main_repo = os.path.dirname(os.path.realpath(os.path.join(REPO, git("rev-parse", "--git-common-dir"))))
    target = os.path.join(os.path.dirname(main_repo), f"LotRSimulation-{pack}")
    branch, _, _, port, _ = UNITS[pack]
    if os.path.exists(target):
        print(f"{pack}: Ordner gibt es schon, nichts geändert: {target}")
        return
    exists = git("branch", "--list", branch)
    git("worktree", "add", *([target, branch] if exists else ["-b", branch, target, BASE]))
    os.symlink(os.path.realpath(os.path.join(main_repo, ".mapcache")), os.path.join(target, ".mapcache"))
    print(f"{pack}: {target}\n  Branch {branch}, Karte: ../.venv/bin/python web/server.py --port {port} --no-open")


def check(pack):
    _, code, docs, port, area = UNITS[pack]
    second = git("rev-parse", "--abbrev-ref", "HEAD").startswith(("runde2/", "runde3/"))
    base = git("merge-base", f"refs/heads/{ROUND2 if second else BASE}", "HEAD")
    changed = set(git("diff", "--name-only", base).splitlines()) | set(git("ls-files", "--others", "--exclude-standard").splitlines())
    changed = {c for c in changed if c and not c.endswith(".DS_Store")}
    problems = [f"fremde Datei geändert: {c}" for c in sorted(changed) if not c.startswith((code, docs))]
    problems += [f"der Auftrag selbst wurde geändert: {c}" for c in sorted(changed) if c.startswith(docs) and "Auftrag" in c]
    for folder, _, names in os.walk(os.path.join(REPO, code)):
        for name in sorted(n for n in names if n.endswith(".js")):
            with open(os.path.join(folder, name), encoding="utf-8") as f:
                for n, text in enumerate(f, 1):
                    if FORBIDDEN.search(text):
                        problems.append(f"{name}:{n}: feste Farbe oder Math.random, bitte TONE und p.rng")
    for name in os.listdir(os.path.join(REPO, docs)):
        if "Protokoll" in name:
            with open(os.path.join(REPO, docs, name), encoding="utf-8") as f:
                empty = f.read().count("(ausfüllen)")
            if empty:
                problems.append(f"Protokoll: {empty} Stellen noch offen")
    for line in git("log", "--format=%h%x09%(trailers:key=Modell,valueonly,separator=%x2C)", f"{base}..HEAD").splitlines():
        commit, _, model = line.partition("\t")
        if not model.strip():
            problems.append(f"Commit {commit}: Zeile „Modell: …“ fehlt am Ende der Nachricht")
    print(f"Paket {pack}: {len(changed)} geänderte Dateien, {len(problems)} Probleme")
    for p in problems:
        print(f"  {p}")
    print(f"Dazu im Browser prüfen: http://127.0.0.1:{port}/bereich.html?area={area}")
    return 1 if problems else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("befehl", choices=["start", "pruefen"])
    ap.add_argument("paket", choices=[*UNITS, "alle", "nah", "gebirge"])
    a = ap.parse_args()
    todo = list(PACKS) if a.paket == "alle" else [f"nah-{n}" for n in NEAR] if a.paket == "nah" else [f"gebirge-{n}" for n in RANGES] if a.paket == "gebirge" else [a.paket]
    if a.befehl == "start":
        for pack in todo:
            start(pack)
        return 0
    return max(check(pack) for pack in todo)


if __name__ == "__main__":
    sys.exit(main())
