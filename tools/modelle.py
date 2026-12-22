#!/usr/bin/env python3
"""Wer hat was gebaut? Sammelt die Angaben aus CHANGELOG.md, den Protokollen und den Commits der Bereiche.

Die Seite /modelle.html der Web-Karte zeigt das Ergebnis. Ohne Browser: python tools/modelle.py
"""

import os
import re
import subprocess
import sys
from datetime import datetime

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AREAS = [("eriador", "Eriador"), ("rhovanion", "Nebelgebirge und Rhovanion"), ("gondor", "Rohan und Gondor"), ("mordor", "Mordor, Rhûn und Harad")]
MODELS = [("Claude Opus", "Opus"), ("Claude Sonnet", "Sonnet"), ("Gemini Neon", "Neon"), ("Gemini Helium", "Helium"), ("Grok", r"Grok \d"), ("GPT Astra", "Astra"), ("k7gkc", "k7gkc")]


def models_in(text):
    """Modelle in der Reihenfolge, in der sie im Text stehen."""
    found = [(m.start(), name) for name, pattern in MODELS if (m := re.search(pattern, text))]
    return [name for _, name in sorted(found)]


def git(*args, cwd=REPO):
    r = subprocess.run(["git", "-c", "core.quotepath=off", *args], cwd=cwd, capture_output=True, text=True)
    return r.stdout.rstrip("\n") if r.returncode == 0 else ""


def worktrees():
    """Branch -> Ordner, für alle Arbeitsordner dieses Repos."""
    out, path = {}, None
    for line in git("worktree", "list", "--porcelain").splitlines():
        key, _, value = line.partition(" ")
        if key == "worktree":
            path = value
        elif key == "branch":
            out[value.removeprefix("refs/heads/")] = path
    return out


def read(path):
    try:
        with open(path, encoding="utf-8") as f:
            return f.read()
    except OSError:
        return ""


def protocol_path(folder, nr, area):
    docs = os.path.join(folder, "bereiche", f"{nr}-{area}")
    names = sorted(n for n in (os.listdir(docs) if os.path.isdir(docs) else []) if "Protokoll" in n)
    return os.path.join(docs, names[0]) if names else None


def workers(text):
    """Zeilen der Tabelle „Wer“ im Protokoll."""
    part = re.search(r"^## Wer\n(.*?)(?=^## |\Z)", text, re.S | re.M)
    rows = [[c.strip() for c in line.strip().strip("|").split("|")] for line in (part.group(1) if part else "").splitlines() if line.startswith("|")]
    keys = ("model", "from", "to", "part")
    return [dict(zip(keys, r + [""] * 4), models=models_in(r[0])) for r in rows[2:] if "(ausfüllen)" not in r[0]]


def area_info(nr, area, name, folders):
    branch = f"bereich/{area}"
    folder = folders.get(branch, REPO)
    path = protocol_path(folder, nr, area)
    log = git("log", "--no-merges", f"--grep=^Bereich {nr}:", "--date=format:%d.%m.%Y %H:%M",
              "--format=%h%x09%ad%x09%s%x09%(trailers:key=Modell,valueonly,separator=%x2C)", "HEAD", cwd=folder)
    commits = []
    for line in log.splitlines():
        h, date, subject, model = (line.split("\t") + [""] * 4)[:4]
        commits.append({"hash": h, "date": date, "what": subject.split(":", 1)[1].strip(), "model": model.strip(), "models": models_in(model)})
    changed = [line[3:].strip('"') for line in git("status", "--porcelain", "--untracked-files=all", "--", f"web/js/areas/{area}", f"bereiche/{nr}-{area}", cwd=folder).splitlines() if not line.endswith(".DS_Store")]
    times = [os.path.getmtime(p) for c in changed if os.path.exists(p := os.path.join(folder, c))]
    details = read(os.path.join(folder, "web", "js", "areas", area, "details.js"))
    block = details[details.find("export const DETAILS"):details.find("export const SCATTER")]
    return {
        "nr": nr, "id": area, "name": name, "folder": os.path.basename(folder), "port": 8770 + nr,
        "workers": workers(read(path)) if path else [], "commits": commits, "details": len(re.findall(r'\bid: "', block)),
        "protocol": os.path.relpath(path, os.path.dirname(folder)) if path else None,
        "open": len(changed), "changed": datetime.fromtimestamp(max(times)).strftime("%d.%m.%Y %H:%M") if times else None,
    }


def versions():
    """Einträge des Changelogs. Wer im ersten Satz steht, hat gebaut, wer später steht, hat geholfen oder geprüft."""
    out = []
    for m in re.finditer(r"^## (v\d\S*) \(([^)\n]+)\) ([^\n]+)\n(.*?)(?=^## |\Z)", read(os.path.join(REPO, "CHANGELOG.md")), re.S | re.M):
        by = re.search(r"\*\*Gebaut von:\*\* (.+)", m.group(4))
        text = by.group(1).strip() if by else ""
        built = models_in(re.split(r"\.\s", text)[0])
        out.append({"version": m.group(1), "date": m.group(2), "title": m.group(3), "by": text, "built": built, "helped": [n for n in models_in(text) if n not in built]})
    return out


def overview():
    folders = worktrees()
    return {"areas": [area_info(i, a, n, folders) for i, (a, n) in enumerate(AREAS, 1)], "versions": versions(), "models": [n for n, _ in MODELS]}


def protocol(area):
    ids = [a for a, _ in AREAS]
    if area not in ids:
        return None
    path = protocol_path(worktrees().get(f"bereich/{area}", REPO), ids.index(area) + 1, area)
    return read(path) if path else None


def main():
    data = overview()
    for a in data["areas"]:
        print(f"\nBereich {a['nr']} {a['name']}, Entdeckungen: {a['details']}" + (f", {a['open']} Dateien nicht committet" if a["open"] else ""))
        for w in a["workers"]:
            print(f"  {w['model']}: {w['part']} ({w['from']} bis {w['to']})")
        if not a["workers"]:
            print("  noch nicht begonnen")
        for c in a["commits"]:
            print(f"    {c['date']} {c['hash']} {c['model']}: {c['what']}")
    print("\nGemeinsame Grundlage")
    for v in data["versions"]:
        print(f"  {v['version']} {v['title']}: {v['by']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
