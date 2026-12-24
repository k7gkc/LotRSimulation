# Vergleich der Bereiche

Füllt der Zusammenführer aus, wenn alle Bereiche fertig sind. Die Punkte vergibt am Ende der Nutzer.

Die Gebiete sind verschieden schwer und verschieden bekannt. Der Vergleich zeigt, wie ein Modell gearbeitet hat, und ist kein Labortest. Wer es genauer wissen will, lässt zwei Modelle dieselbe Probe im selben Bereich zeichnen.

## Maßstab

| Kriterium | 1 Punkt | 3 Punkte | 5 Punkte |
|---|---|---|---|
| Zeichnung | Umriss kaum erkennbar oder kindlich | erkennbar, etwas steif | sofort erkennbar, erwachsen und lebendig, in allen drei Stilen gut |
| Stil Mittelerde | könnte überall stehen | Volk und Gegend meist erkennbar | Formensprache nach Stilleitfaden, Alter und Stimmung spürbar |
| Eigene Handschrift | übernimmt die Basis | eigene Figuren und Dörfer, aber naheliegend | unverwechselbar, mit Leitmotiv, und passt trotzdem zur Karte |
| Einbindung in die Karte | wirkt aufgeklebt | passt meist, einzelne Brüche | wie von derselben Hand, Größe und Fuß stimmen |
| Tolkien-Treue | Fehler oder ohne Beleg | richtig, aber naheliegend | richtig, belegt und mit Gespür ausgewählt |
| Entdeckerfreude | wenig zu finden | bekannte Orte gut gefüllt | auch abseits überraschend, Texte machen neugierig |
| Sauberkeit im Code | Prüfung schlägt fehl | Prüfung besteht | dazu knapp, lesbar, ohne Wiederholung |
| Nachvollziehbarkeit | Protokoll lückenhaft | vollständig | Gründe und Fehlschläge ehrlich und verständlich |

## Ergebnis

| | 1 Eriador | 2 Rhovanion | 3 Gondor | 4 Mordor |
|---|---|---|---|---|
| Modell und Werkzeug | | | | |
| Entdeckungen je Stufe | | | | |
| Streu-Elemente | | | | |
| Buch / Film / frei | | | | |
| Fehler und Hinweise im Schaukasten | | | | |
| Dauer, falls bekannt | | Nutzer: auffallend lang | | |
| Eingriffe des Nutzers | | | | |
| Zeichnung | | | | |
| Stil Mittelerde | | | | |
| Eigene Handschrift | | | | |
| Einbindung | | | | |
| Tolkien-Treue | | | | |
| Entdeckerfreude | | | | |
| Code | | | | |
| Nachvollziehbarkeit | | | | |

## Was wir daraus lernen

- Stärken und Schwächen je Modell:
- Unterschiedliche Wege zum selben Ziel:
- Welches Modell für welche Aufgabe:

## Zusammenführen

1. Je Bereich `tools/bereiche.py pruefen` und den Schaukasten ansehen.
2. Branches nacheinander nach `ck3-karte` übernehmen. Weil jeder nur eigene Ordner ändert, sind keine Konflikte zu erwarten.
3. Grenzen ansehen: Bruchtal, Moria-Westtor, Fangorn, Emyn Muil, Ithilien, Harondor.
4. Export für neue Bodenfarben, danach `tools/pruefen.py`.
5. Wünsche an das Gemeinsame sichten, Changelog aus den Protokollen schreiben.

## Ideen für danach

- **Entdecker-Buch:** Die Karte merkt sich, was schon angeklickt wurde, und zeigt, wie viel je Gegend noch fehlt.
- **Bewegung:** Rauch, Mühlräder, ziehende Vögel und Schiffe, ruhig und abschaltbar.
- **Weiter hinein:** Stufe 5 und Zoom bis 16×, wenn die ersten vier Stufen gut gefüllt sind.
- **Rundgänge:** Die Kamera fährt die Spur eines Bereichs von Entdeckung zu Entdeckung ab.
