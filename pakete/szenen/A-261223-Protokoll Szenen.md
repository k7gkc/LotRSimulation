# Protokoll Paket Szenen

Während der Arbeit führen.  Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Claude Sonnet 5.6 (`claude-sonnet-5-6`), Claude Code in der Desktop-App | 23.12.2026, 14:45 | 23.12.2026, 15:05 | Plan und Probe |

## Plan

- Leitidee für das Paket: Jede Szene hält den Augenblick davor oder danach fest. Höchstens drei Hauptfiguren, jede mit einer Haltung, die man ohne Text liest (heben, spannen, kauern). Alles andere ist Bühne.
- Eigene Handschrift: dunkle Silhouetten mit Tuschekontur und einer hellen Lichtkante links. Die Kante trägt die Figur nachts, die Dunkelheit trägt sie auf Papier. Eigene Figuren in `web/js/pakete/szenen/figures.js`.
- Leitmotiv: eine Spur, die in die Szene führt (Tritte, Schleifspur, Kielwasser).
- Vorgehen in Schritten: Probe mit drei Motiven, dann nach Freigabe Schritte zu etwa 8 Motiven (Eriador, dann Nebelgebirge und Rhovanion), zuletzt die restlichen `REDRAW` in Anfalas.

| Geplantes Motiv | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `szenen-gandalf-wetterspitze`: Gandalf auf der Klippe unter der Wetterspitze, drei Reiter dringen ein, Blitz. Tage 10 bis 11 | 3 | Der Herr der Ringe, Buch II, Kapitel 2 | ja (Probe) |
| `szenen-schuss-sarn-gebir`: Schuss aus dem Boot auf das Flugtier. Tage 153 bis 154 | 3 | Der Herr der Ringe, Buch II, Kapitel 9 | ja (Probe) |
| `gondor-druedain-wache` neu (`REDRAW`) | 4 | wie bisher | ja (Probe) |

## Verlauf

Je Schritt ein Absatz: was gebaut, was angesehen, was verbessert, Commit.

### Probe

Gebaut: eigene Figuren (`figures.js`: Gelenkfigur `man`, `blackRider`, Trittspur), drei Zeichnungen (`scenes.js`) und die Einträge (`index.js`). Angesehen: Schaukasten und Karte bei 10× in Papier, Farbe und Nacht, jede Szene einmal angeklickt. Nachgebessert: Reiter und Flugtier waren nachts fast unsichtbar (breitere Lichtkante, heller Wolkenfetzen), Blitze im Papierstil zu blass (dunkler Saum), Drúedain verschmolzen mit den Tannen (Tannenwand schmaler, Männer nach außen), Boot lag neben dem Fluss (versetzt), Bootsszene beim Einblenden zu groß (Maßstab 0,85).

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Gandalfs Kampf auf einer eigenen Klippe westlich der Wetterspitze | Der benannte Ort wird immer über Entdeckungen gezeichnet, auf dem Gipfel wäre die Szene verdeckt | Gandalf in `places.js` in den Ort zeichnen: der Ort gehört nicht zum Paket und wäre dann an allen Tagen verändert |
| Wenige große Figuren mit klarer Haltung | Auftrag und Umrissprobe | Ganze Gefährtenschar in drei Booten: auf Kartengröße unlesbar |
| Flugtier vor hellem Wolkenfetzen | Nachts sonst schwarz auf schwarz | Flugtier in hellerem Ton: nimmt ihm die Bedrohung |
| Drúedain-Wachstein hell, dahinter dunkle Tannen | Hell, dunkel, hell trennt den Umriss in allen Stilen | Nur größer zeichnen: braun auf braun bliebe |

## Fehlschläge und Korrekturen

- Erste Lage der Bootsszene: Boot neben dem Anduin. Der Schaukasten meldete das nicht, erst die Karte zeigte es.
- Nach dem Neuladen blieb der Kartengrund bei 10× teils viele Sekunden dunkelbraun, mit sichtbaren Zeichnungen darüber. Nach Warten und erneutem Anfahren war er da. Vermutlich Ladezeit der Grundkacheln, ohne das Paket nicht gegengeprüft.

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 0 |
| `tools/pruefen.py` (Pygame) | A.1, A.2, A.4, A.5 bestanden; A.3 Leistung fehlgeschlagen (Schieben im Mittel 9,93 ms statt unter 9,0). Das Paket ändert nur die Web-Karte |
| `tools/pakete.py pruefen szenen` | ohne Probleme (vor dem Commit) |
| Auf der Karte angesehen: wie viele, welche Stile | 3 von 3 bei 10×, Papier, Farbe, Nacht; jede angeklickt. Nach den letzten kleinen Änderungen (Blitzsaum, Maßstab Boot) nur noch in Papier |
| Nicht geprüft | Zoomstufen unter 10× auf der Karte (Einblenden bei 6,5× und 8,5×); englische Info-Karte; ob die `AbortError`-Meldungen der Konsole auch ohne das Paket auftreten; andere Fenstergrößen |

## Selbstbewertung

Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../../bereiche/A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | 3 | Haltungen lesbar, die Figuren wirken aus der Nähe noch kantig und einfach, Gesichter kaum geformt |
| Einbindung in die Karte | 3 | Die Reiter stehen auf der Oststraße, das Boot ist breiter als der Fluss, die Zeichen der Karte liegen nahe an den Szenen |
| Tolkien-Treue | 4 | Zeitpunkte und Kapitel passen; Lichtwirkung und Gestalt des Flugtiers sind eigene Deutung |
| Entdeckerfreude | 4 | Die beiden neuen Szenen erzählen einen Augenblick, erscheinen aber nur an je zwei Tagen |
| Sauberkeit im Code | 4 | Nur eigene Dateien, Töne aus `TONE`, Zufall über `p.rng`; die Zeichnungen arbeiten mit vielen Zahlen von Hand |

- Beste drei Entdeckungen: Stand Probe: Schuss vor Sarn Gebir, Wetterspitze, Drúedain-Wache (in dieser Reihenfolge)
- Schwächste drei und warum: Bei drei Motiven: am schwächsten die Drúedain (auf der Karte klein, die zwei Männer dunkle Flecken) und die Blitze der Wetterspitze (im Papierstil blass)

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt:

- Szenen mit `days` sieht man nur, wenn man den Tag trifft. Ein Hinweis in der Zeitleiste oder ein Sprung dorthin würde helfen.
- Der Schaukasten prüft bei `on: "water"` nur den Fußpunkt, nicht ob die Zeichnung wirklich über dem Wasser liegt.
