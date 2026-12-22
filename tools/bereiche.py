#!/usr/bin/env python3
"""Arbeit an den vier Bereichen der Web-Karte (siehe bereiche/).

  bereiche.py start <bereich|alle>   eigener Ordner und Branch je Bereich, neben diesem Repo
  bereiche.py pruefen <bereich>      nur eigene Dateien geändert? Protokoll ausgefüllt?
"""

import argparse
import os
import re
import subprocess
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "ck3-karte"
AREAS = {"eriador": 1, "rhovanion": 2, "gondor": 3, "mordor": 4}
FORBIDDEN = re.compile(r"#[0-9a-fA-F]{6}\b|rgba?\(|Math\.random")


def git(*args, cwd=REPO, check=True):
    r = subprocess.run(["git", "-c", "core.quotepath=off", *args], cwd=cwd, capture_output=True, text=True)
    if check and r.returncode:
        sys.exit(f"git {' '.join(args)}\n{r.stderr.strip()}")
    return r.stdout.strip()


def start(area):
    main_repo = os.path.dirname(os.path.realpath(os.path.join(REPO, git("rev-parse", "--git-common-dir"))))
    target = os.path.join(os.path.dirname(main_repo), f"LotRSimulation-{area}")
    branch = f"bereich/{area}"
    if os.path.exists(target):
        print(f"{area}: Ordner gibt es schon, nichts geändert: {target}")
        return
    exists = git("branch", "--list", branch)
    git("worktree", "add", *([target, branch] if exists else ["-b", branch, target, BASE]))
    os.symlink(os.path.realpath(os.path.join(main_repo, ".mapcache")), os.path.join(target, ".mapcache"))
    port = 8770 + AREAS[area]
    print(f"{area}: {target}\n  Branch {branch}, Karte: ../.venv/bin/python web/server.py --port {port} --no-open")


def check(area):
    nr = AREAS[area]
    docs = f"bereiche/{nr}-{area}/"
    allowed = (f"web/js/areas/{area}/", docs)
    base = git("merge-base", BASE, "HEAD")
    changed = set(git("diff", "--name-only", base).splitlines()) | set(git("ls-files", "--others", "--exclude-standard").splitlines())
    changed = {c for c in changed if c and not c.endswith(".DS_Store")}
    problems = [f"fremde Datei geändert: {c}" for c in sorted(changed) if not c.startswith(allowed)]
    if git("diff", "--name-only", base, "--", docs + "A-261222-Auftrag*"):
        problems.append("der Auftrag selbst wurde geändert")
    for name in ("details.js", "places.js"):
        with open(os.path.join(REPO, "web", "js", "areas", area, name), encoding="utf-8") as f:
            for n, text in enumerate(f, 1):
                if FORBIDDEN.search(text):
                    problems.append(f"{name}:{n}: feste Farbe oder Math.random, bitte TONE und p.rng")
    folder = os.path.join(REPO, docs)
    for name in os.listdir(folder):
        if "Protokoll" in name:
            with open(os.path.join(folder, name), encoding="utf-8") as f:
                empty = f.read().count("(ausfüllen)")
            if empty:
                problems.append(f"Protokoll: {empty} Stellen noch offen")
    for line in git("log", "--format=%h%x09%(trailers:key=Modell,valueonly,separator=%x2C)", f"{base}..HEAD").splitlines():
        commit, _, model = line.partition("\t")
        if not model.strip():
            problems.append(f"Commit {commit}: Zeile „Modell: …“ fehlt am Ende der Nachricht")
    print(f"Bereich {nr} {area}: {len(changed)} geänderte Dateien, {len(problems)} Probleme")
    for p in problems:
        print(f"  {p}")
    print(f"Dazu im Browser prüfen: http://127.0.0.1:{8770 + nr}/bereich.html?area={area}")
    return 1 if problems else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("befehl", choices=["start", "pruefen"])
    ap.add_argument("bereich", choices=[*AREAS, "alle"])
    a = ap.parse_args()
    todo = list(AREAS) if a.bereich == "alle" else [a.bereich]
    if a.befehl == "start":
        for area in todo:
            start(area)
        return 0
    return max(check(area) for area in todo)


if __name__ == "__main__":
    sys.exit(main())
