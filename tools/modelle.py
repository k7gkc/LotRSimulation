#!/usr/bin/env python3
"""Wer hat was gebaut? Sammelt die Angaben aus CHANGELOG.md, den Protokollen und den Commits der Bereiche und Pakete.

Die Seite /modelle.html der Web-Karte zeigt das Ergebnis. Ohne Browser: python tools/modelle.py
"""

import os
import re
import subprocess
import sys
from datetime import datetime

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Kennung, Name, Branch, Ordner der Unterlagen, Ordner im Code, Anfang der Commit-Nachricht
UNITS = [(i, n, f"bereich/{i}", f"bereiche/{nr}-{i}", f"web/js/areas/{i}", f"Bereich {nr}") for nr, (i, n) in enumerate(
    [("eriador", "Eriador"), ("rhovanion", "Nebelgebirge und Rhovanion"), ("gondor", "Rohan und Gondor"), ("mordor", "Mordor, Rhûn und Harad")], 1)]
UNITS += [(i, n, f"paket/{i}", f"pakete/{i}", f"web/js/pakete/{i}", f"Paket {n}") for i, n in
          [("szenen", "Szenen"), ("bauwerke", "Bauwerke"), ("landschaft", "Landschaft"), ("feinschliff", "Feinschliff")]]
UNITS += [(f"nah-{i}", f"{n} aus der Nähe", f"nah/{i}", f"nah/{i}", f"web/js/areas/{i}/nah", f"Nah {n}") for i, n in
          [("eriador", "Eriador"), ("rhovanion", "Nebelgebirge und Rhovanion"), ("gondor", "Rohan und Gondor"), ("mordor", "Mordor, Rhûn und Harad")]]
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


def protocol_path(folder, docs):
    docs = os.path.join(folder, docs)
    names = sorted(n for n in (os.listdir(docs) if os.path.isdir(docs) else []) if "Protokoll" in n)
    return os.path.join(docs, names[0]) if names else None


def workers(text):
    """Zeilen der Tabelle „Wer“ im Protokoll."""
    part = re.search(r"^## Wer\n(.*?)(?=^## |\Z)", text, re.S | re.M)
    rows = [[c.strip() for c in line.strip().strip("|").split("|")] for line in (part.group(1) if part else "").splitlines() if line.startswith("|")]
    keys = ("model", "from", "to", "part")
    return [dict(zip(keys, r + [""] * 4), models=models_in(r[0])) for r in rows[2:] if "(ausfüllen)" not in r[0]]


def unit_info(unit, folders):
    ident, name, branch, docs, code, label = unit
    folder = folders.get(branch, REPO)
    path = protocol_path(folder, docs)
    log = git("log", "--no-merges", f"--grep=^{label}:", "--date=format:%d.%m.%Y %H:%M",
              "--format=%h%x09%ad%x09%s%x09%(trailers:key=Modell,valueonly,separator=%x2C)", "HEAD", cwd=folder)
    commits = []
    for line in log.splitlines():
        h, date, subject, model = (line.split("\t") + [""] * 4)[:4]
        commits.append({"hash": h, "date": date, "what": subject.split(":", 1)[1].strip(), "model": model.strip(), "models": models_in(model)})
    changed = [line[3:].strip('"') for line in git("status", "--porcelain", "--untracked-files=all", "--", code, docs, cwd=folder).splitlines() if not line.endswith(".DS_Store")]
    times = [os.path.getmtime(p) for c in changed if os.path.exists(p := os.path.join(folder, c))]
    files = os.listdir(os.path.join(folder, code)) if os.path.isdir(os.path.join(folder, code)) else []
    return {
        "id": ident, "name": name, "label": label, "pack": branch.startswith("paket/"),
        "workers": workers(read(path)) if path else [], "commits": commits,
        "details": sum(len(re.findall(r"\btext_de:", read(os.path.join(folder, code, f)))) for f in files if f.endswith(".js")),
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
    return {"areas": [unit_info(u, folders) for u in UNITS], "versions": versions(), "models": [n for n, _ in MODELS]}


def protocol(ident):
    unit = next((u for u in UNITS if u[0] == ident), None)
    path = protocol_path(worktrees().get(unit[2], REPO), unit[3]) if unit else None
    return read(path) if path else None


def main():
    data = overview()
    for a in data["areas"]:
        print(f"\n{a['label']}{'' if a['pack'] else ' ' + a['name']}, Entdeckungen: {a['details']}" + (f", {a['open']} Dateien nicht committet" if a["open"] else ""))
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
