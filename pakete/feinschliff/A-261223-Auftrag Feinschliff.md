# Auftrag Paket Feinschliff

Schwache Motive werden so gut wie die besten der Karte. Es kommt nichts Neues dazu.

## Startprompt

Den Ordner `LotRSimulation-feinschliff` im Werkzeug öffnen und diesen Text einfügen:

```text
Du übernimmst das Paket „Feinschliff“ einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Schwache Motive werden so gut wie die besten der Karte. Es kommt nichts Neues dazu.

Lies zuerst vollständig:
1. AGENTS.md
2. pakete/A-261223-Regeln für Pakete.md
3. pakete/feinschliff/A-261223-Auftrag Feinschliff.md
4. bereiche/A-261222-Stilleitfaden Mittelerde.md
5. bereiche/A-261222-Gemeinsame Regeln.md, Abschnitte 1, 3, 4 und 8
6. web/js/pakete/README.md und web/js/areas/README.md

Du änderst nur web/js/pakete/feinschliff/ und dein Protokoll in pakete/feinschliff/. Vorhandene Motive änderst du nur, wenn sie im Auftrag stehen.
Schreib erst den Plan ins Protokoll, dann die Probe mit drei Motiven. Zeig mir danach drei Bilder von der Karte und warte auf meine Antwort.
Trag dich im Protokoll mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Dateien | `web/js/pakete/feinschliff/index.js`, eigene Dateien daneben erlaubt |
| Branch | `paket/feinschliff` |
| Karte starten | `../.venv/bin/python web/server.py --port 8784 --no-open` |
| Karte | `http://127.0.0.1:8784/` |
| Schaukasten | `http://127.0.0.1:8784/bereich.html?area=feinschliff` |
| Prüfen | `../.venv/bin/python tools/pakete.py pruefen feinschliff` |
| Probe | Schritt 1 der Tabelle |

## Aufgabe

Nur `REDRAW`, `PLACES` und `SMALL`. `DETAILS` und `SCATTER` bleiben leer.

**Je Schritt drei Motive, dann drei Bilder zeigen und auf Antwort warten.** Lieber drei gute als zehn halbe. Die Reihenfolge der Schritte einhalten.

| Schritt | Motiv | Was fehlt |
|---|---|---|
| 1, Probe | `rhovanion-grauer-stollen` | grauer Kasten. Stolleneingang im Fels, Stützbalken, Abraum, Karrenspur |
| 1 | `rhovanion-erzkarren` | Spielzeugkarren. Schwerer Zwergenkarren mit Erz, Speichenräder, Zugtier oder Schienenspur |
| 1 | `rhovanion-furtwache` | einfaches Haus von vorn. Wachhütte mit Ausguck an der Furt, Alter und Wetter sichtbar |
| 2 | `rhovanion-rhosgobel` | fast dasselbe Haus. Radagasts Heim, mit Wald und Tieren verwachsen |
| 2 | `rhovanion-passhoehle` | halbrunder Kasten. Dunkler Spalt im Fels, Geröll, Spuren davor |
| 2 | `rhovanion-geheimtuer` | Dreieck mit Klappe. Kaum sichtbare Tür in glatter Felswand, schmaler Sims |
| 3 | `rhovanion-elbenfeuer` | auf der Karte ein Punkt. Größer, Lichtschein auf Stämmen und Gestalten |
| 3 | `rhovanion-elbenboote` | auf der Karte Striche. Größer, Bug und Heck erkennbar |
| 3 | `rhovanion-celebrant-seil` | Bäume wie Lutscher. Mallornstämme mit echter Krone |
| 4 | `rhovanion-spielzeug` | leere Bude. Auslage mit Zwergenarbeit, Käufer |
| 4 | `rhovanion-schildpfahl` | Scheiben am Stab. Trophäen einer alten Schlacht, verwittert |
| 4 | `rhovanion-dol-ausfall` | Strichfiguren. Trupp mit Haltung und Gewicht |
| 5 | `rhovanion-netzbuendel` | Ei am Ast. Eingesponnene Gestalt zwischen Fäden |
| 5 | `rhovanion-gartenwall` | flaches Brett. Überwucherte Mauerreste der Entfrauen |
| 5 | `rhovanion-weisse-steine` | vier Ovale, halb von einem Mallorn verdeckt. Lage darf geändert werden |
| 6 | `rhovanion-gundabad-spur` | Kleckse und Stab. Fährten im Schnee, zerbrochener Speer |
| 6 | `Old Ford` (`PLACES`) | Kette aus Steinen. Alte Furt mit Resten der Brücke |
| 6 | `village_dwarf` in `rhovanion` (`SMALL`) | graue Kästen. Zwergensiedlung am Berg, mindestens vier Grundrisse |

Bezeichnungen, Texte und Lage bleiben, wenn nichts anderes dasteht. Lage nur ändern, wenn die Zeichnung sonst verdeckt ist.

## Woran du misst

Stell jede neue Fassung im Schaukasten neben zwei starke Motive: `mordor-schmieden` und `eriador-schwarzer-reiter-hochweg`. Hat sie weniger Masse, Alter oder Haltung, ist sie noch nicht fertig.

- Gegenstände stehen nie allein, sie gehören zu einer Stelle.
- Kein Grundriss aus Rechteck und Dreieck ohne Bruch, Neigung oder Anbau.
- Licht von links, Schatten rechts, Fuß löst sich ins Gelände auf.
