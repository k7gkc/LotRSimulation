# Regeln für KI-Modelle in diesem Repo

Gilt für jedes Modell und Werkzeug, etwa Claude Code, Antigravity (Gemini, Sonnet) oder Grok Build.

## Changelog führen

Jede Änderung, die im Repo landet, bekommt einen Eintrag in [CHANGELOG.md](CHANGELOG.md). Der neueste Eintrag steht oben, das Format ist dort beschrieben.

1. **Vor der Arbeit** den Changelog lesen, besonders die Felder „Offen“ der letzten Einträge.
2. **Nach der Arbeit** und vor dem Commit einen Eintrag schreiben oder ergänzen. Pflicht sind:
   - **Gebaut von:** das eigene Modell und das Werkzeug, ehrlich angegeben. Wer bei einem Limit übernimmt, wird mit genannt, zum Beispiel „Gemini Neon, ab G.3 Claude Sonnet (Antigravity)“.
   - **Wunsch des Nutzers:** was der Nutzer wollte, kurz in eigenen Worten. Keine langen wörtlichen Zitate.
   - **Warum** und **Änderung:** Problem oder Anlass, Dateien.
   - **Geprüft:** auch was **nicht** geprüft wurde oder fehlschlug.
   - **Offen:** bekannte Schwächen.
3. **Version** nach der Regel im Changelog erhöhen: FIX für Korrekturen, NEBEN für Funktionen, HAUPT für ein neues Fundament.
4. **Commit-Nachricht** mit einer Zeile am Ende: `Modell: <Modell> (<Werkzeug>)`.
5. **Unfertiges** wird nicht committet. Wird die Arbeit unterbrochen, etwa durch ein Limit, kommt ein Eintrag „in Arbeit“ mit dem Zwischenstand in den Changelog, und die Karte muss lauffähig bleiben.

## Grenzen

- `.mapcache/`, die Daten des CK3-Mods und Zitate aus Büchern oder Filmen kommen nie ins Repo. Das Repo ist öffentlich.
- Die Pygame-Version (`middle_earth_hud.py`) muss lauffähig bleiben, `tools/pruefen.py` muss bestehen.
- Nicht pushen, keine PRs, nicht mergen. Das macht der Nutzer.
- Berichte nüchtern halten: was besser ist und was noch nicht gut ist.
