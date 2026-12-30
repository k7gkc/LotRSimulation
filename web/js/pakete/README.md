# Dateien der Pakete

Ein Paket ist eine Aufgabe quer über alle vier Bereiche. Regeln und Aufträge: `pakete/` im Repo. Alle Felder und Bauteile erklärt `web/js/areas/README.md`.

`<paket>/index.js` führt alles zusammen, was das Paket beiträgt. Eigene Dateien daneben sind erwünscht, sobald es viel wird.

| Export | Inhalt |
|---|---|
| `DETAILS`, `SCATTER` | Neues. `id` beginnt mit dem Namen des Pakets, etwa `szenen-krickloch`. Den Bereich findet die Karte über die Lage |
| `REDRAW` | Neue Fassung eines vorhandenen Motivs: `{ "rhovanion-erzkarren": { draw, up, half, scale } }`. Nur die genannten Felder ändern sich, Lage und Texte bleiben sonst. Geht auch für Streu-Elemente |
| `PLACES` | Benannte Orte nach englischem Namen oder Bild. Hat der Ort schon einen Eintrag in `areas/<bereich>/places.js`, dessen `scale`, `up` und `down` übernehmen |
| `SMALL` | Namenlose Dörfer je Bereich: `{ rhovanion: { village_dwarf: (p, v) => {} } }` |

Licht und Luft einer Gegend (Nebel, Asche, Schnee, Wolkenschatten, Lichtpunkte) stehen in `web/js/moods.js`, gezeichnet von `web/js/mood_layer.js`.

Die Dateien in `web/js/areas/` bleiben unverändert. Ändern zwei Pakete dasselbe Motiv, meldet der Schaukasten einen Fehler.
`list.js` hier und `index.js` in `areas/` ändert nur der Zusammenführer.
