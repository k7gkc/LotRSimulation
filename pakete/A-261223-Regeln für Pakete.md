# Regeln für die Pakete

Seit v2.28.0 wird nach Aufgaben gearbeitet, nicht mehr nach Gegenden. Jedes Paket läuft über die ganze Karte. Ein Paket gehört keinem Modell: Fällt eines aus, übernimmt ein anderes und trägt sich im Protokoll ein.

| Paket | Aufgabe | Startet mit | Port |
|---|---|---|---|
| `szenen` | Geschichten, Figuren, Momente der Handlung | Claude Sonnet 5.6 | 8781 |
| `bauwerke` | Orte, große und schwierige Motive | Claude Opus 5.6 | 8782 |
| `landschaft` | Natur, Streu-Elemente, leere Gegenden | Gemini Helium | 8783 |
| `feinschliff` | schwache Motive neu zeichnen, in kleinen Schritten | Grok 4.7 | 8784 |

## Was weiter gilt

- `AGENTS.md` und der ganze Stilleitfaden `bereiche/A-261222-Stilleitfaden Mittelerde.md`.
- Aus `bereiche/A-261222-Gemeinsame Regeln.md` die Abschnitte 1 (Ziel), 3 (Inhalt), 4 (Zeichenstil) und 8 (Nachvollziehbar arbeiten). Die Abschnitte 2, 5, 6 und 7 ersetzt dieses Dokument.

## 1. Was geändert werden darf

Nur `web/js/pakete/<paket>/` und `pakete/<paket>/`. Der Auftrag selbst ist tabu.

- **Neues** steht in `DETAILS` und `SCATTER` des Pakets, egal in welcher Gegend es liegt.
- **Vorhandenes** wird über `REDRAW`, `PLACES` oder `SMALL` ersetzt, und nur, wenn es namentlich im eigenen Auftrag steht. Die Dateien in `web/js/areas/` bleiben unverändert. Aufbau: `web/js/pakete/README.md`.
- Fällt dir etwas Schwaches auf, das nicht in deinem Auftrag steht: ins Protokoll unter „Wünsche an das Gemeinsame“.
- Berge, Wälder, Wasser, Wege, Schiffe und die Lage der Häfen gehören zur gemeinsamen Grundlage. Wünsche ins Protokoll.
- Keine Exporte starten (`tools/web_export/`), alle Ordner teilen sich den Karten-Cache.
- Kein Eintrag im `CHANGELOG.md`, den schreibt der Zusammenführer.
- Auf dem eigenen Branch committen. Nicht pushen, nicht mergen, keine PRs.

## 2. Lage

- Vor dem Eintragen die Stelle auf der Karte bei 5× und 10× ansehen: Passt der Untergrund, und was steht schon da?
- Höhlen, Pässe und Stollen ins Gebirge, Waldszenen in den Wald, Boote ins Wasser.
- Mindestens 12 Daten-Pixel Abstand zu vorhandenen Entdeckungen, außer die Szene gehört dazu.
- Die anderen Pakete siehst du in deinem Ordner nicht. Deshalb nur in den Gegenden arbeiten, die dein Auftrag nennt.

## 3. Ablauf

1. Lesen: `AGENTS.md`, dieses Dokument, den Stilleitfaden, die genannten Abschnitte der Gemeinsamen Regeln, den Auftrag, `web/js/pakete/README.md` und `web/js/areas/README.md`.
2. Karte starten und die Stellen des Auftrags ansehen.
3. Plan ins Protokoll schreiben, bevor gezeichnet wird.
4. **Probe:** drei Motive fertig zeichnen. Im Schaukasten und auf der Karte ansehen, Schwächen selbst beheben, committen. Dem Nutzer drei Bilder von der Karte zeigen und **auf die Antwort warten**.
5. Nach der Freigabe in Schritten weiterbauen, die Größe steht im Auftrag. Nach jedem Schritt prüfen, Protokoll ergänzen, committen.
6. Abschluss: Prüfung, Selbstbewertung, kurzer Bericht mit den offenen Schwächen.

## 4. Prüfen

- Schaukasten: `/bereich.html?area=<paket>`. Warten, bis „Sichtbarkeit auf der Karte: geprüft“ dasteht. „Fehler“ muss 0 sein, jeder Hinweis behoben oder im Protokoll begründet.
- `../.venv/bin/python tools/pakete.py pruefen <paket>` ohne Probleme.
- Jedes Motiv auf der Karte bei 10× in Papier, Farbe und Nacht ansehen und einmal anklicken.
- **Umrissprobe:** Erkennt man das Motiv in Kartengröße ohne Namen? Wenn nicht: größer, einfacher oder kontrastreicher zeichnen.
- Browser-Konsole ohne neue Fehler.
- Was nicht angesehen wurde, steht im Protokoll unter „Nicht geprüft“.

Selbstbewertung ehrlich: 5 Punkte nur, wenn nichts mehr zu verbessern ist. Commit-Nachricht: `Paket <Name>: <was>`, zum Beispiel `Paket Szenen: Probe`, letzte Zeile `Modell: <Modell> (<Werkzeug>)`.
