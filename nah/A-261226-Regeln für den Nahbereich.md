# Regeln für den Nahbereich

Die High-Res-Karte lässt sich seit v3.7.0 bis 24× heranzoomen, ab 16× erscheint die neue Stufe 6. Vier Sitzungen füllen diesen Blick aus der Nähe, jede in einer Gegend. Es gelten `AGENTS.md`, der Stilleitfaden und die Abschnitte 3, 4, 7 und 8 der Gemeinsamen Regeln in `bereiche/`. Bei Widerspruch gilt dieses Dokument.

## 1. Ziel

Wer ganz nah herangeht, soll das Gefühl haben, dort wirklich zu stehen: Man findet den Alltag der Völker, Spuren der Geschichte und stille Kleinigkeiten. Alles gehört sichtbar in die Landschaft und bleibt Tolkien treu. Wie tief das geht, entscheidet jede Sitzung selbst. Eigene Ideen sind ausdrücklich erwünscht.

## 2. Aufgabe, für alle gleich

| Schritt | Was | Menge |
|---|---|---|
| A | **Fehler suchen und beheben.** Den Bereich lückenlos abfahren: einmal bei etwa 8×, die bewohnten und bekannten Gegenden zusätzlich bei 20× | alles, was auffällt |
| B | **Vorhandenes einbinden und verfeinern:** benannte Orte und wichtige Szenen bekommen Einzelheiten, die man erst nah sieht (Türbeschläge, Mauerfugen, Wäscheleine, Werkzeug, Fenster, Inschriften als Strichwerk) | 8 bis 12 |
| C | **Neue Entdeckungen** mit Info-Karte, vor allem Stufe 5 und 6, einige in Stufe 3 und 4 für leere Gegenden | 25 bis 35 |
| D | **Neue Streu-Elemente** der Stufe 5 und 6, die Gegenden unterscheidbar machen | 8 bis 12 |

Höchstens ein Drittel der neuen Entdeckungen ist `frei`. Mindestens vier hängen über `days` an der Handlung. Lieber weniger und gut: Eine Menge, die nicht erreicht wird, im Protokoll begründen.

## 3. Worauf bei der Fehlersuche achten

- schwebt, steht auf Wasser, Straße oder Bach, ragt aus einem Berg, wird verdeckt
- passt im Maßstab nicht zu dem, was daneben steht (Mensch 1,8 bis 3 Daten-Pixel, Haus 3 bis 5)
- wirkt aufgeklebt: harter Rand, Sockel, fehlender Schatten, falsches Licht, Farbe fremd in der Gegend
- grob, plump oder niedlich, sobald man es bei 20× sieht. Bisher endete der Zoom bei 16×, viele Zeichnungen hat noch niemand so nah gesehen
- gleiche Bilder dicht nebeneinander, Raster, Dopplungen
- sachlich falsch: Ort, Zeit, Volk, Bauweise, Text der Info-Karte, Name auf Deutsch oder Englisch
- zu bunt oder unruhig, in Papier oder Nacht nicht lesbar

## 4. Was sich gut einfügt

- Kleines gehört zu etwas: Werkzeug an die Werkstatt, Spuren an den Weg, Vögel an den Waldrand. Einzelne Dinge mitten auf leerer Fläche sind die Ausnahme.
- Der Fuß löst sich im Gelände auf (Gras, Erde, Schutt). Schatten fallen nach rechts unten, das Licht kommt von links oben.
- Farben der Umgebung aufnehmen. Kräftige Töne nur für das, was man finden soll.
- Kontur wird mit der Größe dünner. In Stufe 6 etwa 0,06 bis 0,12 Einheiten bei `scale` 0,4.
- Leere ist erlaubt, wo Tolkien Leere beschreibt. Düster darf es sein, wo es hingehört.
- Kein Filmbild, kein Zitat, auch kein kurzes, nichts aus dem CK3-Mod. Inschriften nur als Strichwerk, nicht lesbar.

## 5. Dateien

| Erlaubt | Regel |
|---|---|
| `web/js/areas/<bereich>/nah.js` und neue `nah_*.js` daneben | Hier kommt alles Neue hin. `nah.js` führt nur zusammen |
| übrige Dateien in `web/js/areas/<bereich>/` | nur, um einen Fehler genau dort zu beheben |
| Motive aus Paketen (`szenen-…`, `bauwerke-…`, `landschaft-…`, `feinschliff-…`, `stimmung-…`) und ihre Orte | nicht in `web/js/pakete/` ändern, sondern über `REDRAW`, `PLACES` oder `SMALL` in `nah.js` |
| `nah/<bereich>/` | Protokoll. Der Auftrag bleibt, wie er ist |

Alles andere ist gemeinsam und tabu. Was dort nicht stimmt, kommt mit Ort (x, y), Zoom und Vorschlag unter „Wünsche an das Gemeinsame“ ins Protokoll, auch Streu-Elemente, die in mehreren Bereichen liegen.

Ebenfalls tabu:

- **Lage benannter Orte, Zeiten und Szenen des Films** (`film_*.js`, `armies.js`, `routes_follow.js`, `places`-Daten, Zeitleiste). Daran arbeitet gerade eine andere Sitzung.
- Exporte (`tools/web_export/`) und alles unter `.mapcache`: Alle Ordner teilen sich denselben Cache. Er darf nie ins Repo.
- Der Ordner `LotRSimulation-film` und die Ordner der anderen Sitzungen.
- `CHANGELOG.md`: Den Eintrag schreibt der Zusammenführer aus den Protokollen.

## 6. Technik

- Felder, Stufen und Bauteile: `web/js/areas/README.md`. Der Boden, die Halme und das Wasser werden nah dran von selbst feiner.
- Sichtbare Breite in Daten-Pixeln ist etwa 2200 geteilt durch den Zoom, bei 20× also 110.
- Benannte Orte zeichnet die Karte 8 Daten-Pixel unter ihrem Punkt. Häfen verschiebt zusätzlich `web/js/shore.js`.
- `TONE` und `fx(...)` nur innerhalb von Funktionen verwenden, wenn eine Datei von `hires_art.js` oder `hires_fine.js` geladen wird. In den Bereichsdateien ist beides frei.
- Zufall nur über `p.rng()`, Farben nur aus `TONE`.
- **Aufwand:** Der Bereich darf zusammen höchstens 6000 Streu-Elemente mehr auf die Karte bringen. Zahl und Startzeit stehen in `appState.hiresStats` (`objects`, `readyMs`), Ausgang ist etwa 92 850 Objekte. Der Start darf höchstens 0,15 s länger dauern.

Zu einer Stelle springen, in der Browser-Konsole:

```js
window.zeig = async (x, y, k) => { const B = await import("/js/bus.js"), P = await import("/js/proj.js"), m = B.appState.map; m.jumpTo({ center: P.dataToLngLat(x, y), zoom: P.karteZoomToMapZoom(k, m.getContainer().clientWidth) }); await new Promise((r) => setTimeout(r, 1500)); return JSON.stringify(B.appState.hiresStats.error); };
```

## 7. Ablauf

Die Sitzung arbeitet **selbstständig bis zum Ende**, ohne auf Freigaben zu warten. Rückfragen nur, wenn es ohne Antwort nicht weitergeht.

1. Unterlagen lesen. Eigene ältere Motive des Bereichs ansehen, damit nichts doppelt entsteht.
2. Schritt A: Befundliste ins Protokoll (Ort, Zoom, was, Lösung), dann beheben. Commit.
3. Plan für B, C und D ins Protokoll, mit Quelle je Motiv. Quellen, die unsicher sind, im Netz nachprüfen.
4. Probe: vier Motive der Stufe 5 oder 6. Bei 12×, 16× und 24× in Papier, Farbe und Nacht ansehen, eigene Schwächen notieren, verbessern. Erst dann den Rest.
5. In Schritten von etwa acht Motiven weiter. Jedes Motiv **auf der Karte** ansehen, nicht nur im Schaukasten. Nach jedem Schritt prüfen, Protokoll ergänzen, Commit.
6. Zum Schluss den ganzen Bereich noch einmal bei 8× und die Schwerpunkte bei 20× abfahren.
7. Bericht an den Nutzer auf Deutsch: Was wurde behoben, was ist neu, die fünf besten Stellen mit Koordinaten, was ist offen oder nicht geprüft.

Commit-Nachricht: `Nah <Bereich>: <was>`, letzte Zeile `Modell: <Modell> (<Werkzeug>)`. **Nicht pushen, nicht mergen, keine PRs.** Dateien namens `.DS_Store` nicht committen.

## 8. Prüfen

- `../.venv/bin/python tools/pakete.py pruefen nah-<bereich>`: keine Probleme.
- Schaukasten `/bereich.html?area=<bereich>`: „Fehler: 0“, nachdem dort „Sichtbarkeit auf der Karte: geprüft“ steht. Mit `&neu` zeigt er nur das Neue. Neue Hinweise beheben oder begründen.
- `../.venv/bin/python tools/pruefen.py` am Ende einmal.
- Browser-Konsole ohne neue Fehler. `AbortError` von abgebrochenen Kacheln ist harmlos.
- Rücksicht auf den Rechner: Vier Sitzungen laufen gleichzeitig. Kein `tests/leistung.py`, immer nur ein Browser-Tab, keine Dauerschleifen. Den eigenen Kartenserver am Ende beenden, fremde Server laufen lassen.
