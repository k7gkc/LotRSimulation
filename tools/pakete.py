#!/usr/bin/env python3
"""Arbeit an den Paketen der Web-Karte (siehe pakete/).

  pakete.py start <paket|alle>   eigener Ordner und Branch je Paket, neben diesem Repo
  pakete.py pruefen <paket>      nur eigene Dateien geändert? Protokoll ausgefüllt?
"""

import argparse
import os
import re
import subprocess
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "high-res-karte"
PACKS = {"szenen": 1, "bauwerke": 2, "landschaft": 3, "feinschliff": 4}
PORT = 8780
FORBIDDEN = re.compile(r"#[0-9a-fA-F]{6}\b|rgba?\(|Math\.random")


def git(*args, cwd=REPO, check=True):
    r = subprocess.run(["git", "-c", "core.quotepath=off", *args], cwd=cwd, capture_output=True, text=True)
    if check and r.returncode:
        sys.exit(f"git {' '.join(args)}\n{r.stderr.strip()}")
    return r.stdout.strip()


def start(pack):
    main_repo = os.path.dirname(os.path.realpath(os.path.join(REPO, git("rev-parse", "--git-common-dir"))))
    target = os.path.join(os.path.dirname(main_repo), f"LotRSimulation-{pack}")
    branch = f"paket/{pack}"
    if os.path.exists(target):
        print(f"{pack}: Ordner gibt es schon, nichts geändert: {target}")
        return
    exists = git("branch", "--list", branch)
    git("worktree", "add", *([target, branch] if exists else ["-b", branch, target, BASE]))
    os.symlink(os.path.realpath(os.path.join(main_repo, ".mapcache")), os.path.join(target, ".mapcache"))
    print(f"{pack}: {target}\n  Branch {branch}, Karte: ../.venv/bin/python web/server.py --port {PORT + PACKS[pack]} --no-open")


def check(pack):
    code, docs = f"web/js/pakete/{pack}/", f"pakete/{pack}/"
    base = git("merge-base", BASE, "HEAD")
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
    print(f"Dazu im Browser prüfen: http://127.0.0.1:{PORT + PACKS[pack]}/bereich.html?area={pack}")
    return 1 if problems else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("befehl", choices=["start", "pruefen"])
    ap.add_argument("paket", choices=[*PACKS, "alle"])
    a = ap.parse_args()
    todo = list(PACKS) if a.paket == "alle" else [a.paket]
    if a.befehl == "start":
        for pack in todo:
            start(pack)
        return 0
    return max(check(pack) for pack in todo)


if __name__ == "__main__":
    sys.exit(main())
