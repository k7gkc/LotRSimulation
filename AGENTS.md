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

## Arbeit an einem Paket der Web-Karte

An der Web-Karte arbeiten mehrere Modelle gleichzeitig, jedes in einem Paket mit eigener Aufgabe: Szenen, Bauwerke, Landschaft, Feinschliff. Wer einen Auftrag aus `pakete/` hat, hält sich an `pakete/A-261223-Regeln für Pakete.md`: nur eigene Ordner ändern, Protokoll statt Changelog-Eintrag führen, auf dem Branch `paket/<name>` committen. Den Changelog schreibt der Zusammenführer. Die Aufteilung nach vier Gegenden in `bereiche/` ist abgeschlossen, ihre Unterlagen bleiben als Nachweis.

Seit v3.7.0 läuft zusätzlich der **Nahbereich**: vier Sitzungen, je Gegend eine, für Zoom 11× bis 24×. Wer einen Auftrag aus `nah/` hat, hält sich an `nah/A-261226-Regeln für den Nahbereich.md` und committet auf `nah/<bereich>`.

Seit v3.8.0 haben die **Gebirge** ein echtes Gelände. Sieben Sitzungen gestalten je ein Gebirge. Wer einen Auftrag aus `gebirge/` hat, hält sich an `gebirge/A-261227-Regeln für die Gebirge.md` und committet auf `gebirge/<ordner>`.

Seit v3.9.0 arbeiten alle elf Sitzungen in **Runde 2** auf `runde2/<name>` nach, nach `gebirge/A-261227-Regeln Runde 2 Berge, Täler, Flüsse.md`.

Wer was gebaut hat, zeigt `/modelle.html` auf dem Kartenserver des Hauptordners. Die Seite liest die Tabelle „Wer“ im Protokoll, die Commits und „Gebaut von“ im Changelog. Im Feld „Gebaut von“ stehen im ersten Satz nur die Modelle, die gebaut haben. Plan, Review und Analyse kommen in eigene Sätze dahinter.

## Stil

Für alles, was gezeichnet wird, gilt `bereiche/A-261222-Stilleitfaden Mittelerde.md`: Tolkiens Welt, erwachsen und realistisch, keine niedlichen Figuren.

## Grenzen

- `.mapcache/`, die Daten des CK3-Mods und Zitate aus Büchern oder Filmen kommen nie ins Repo. Das Repo ist öffentlich.
- Die Pygame-Version (`middle_earth_hud.py`) muss lauffähig bleiben, `tools/pruefen.py` muss bestehen.
- Nicht pushen, keine PRs, nicht mergen. Das macht der Nutzer.
- Berichte nüchtern halten: was besser ist und was noch nicht gut ist.
