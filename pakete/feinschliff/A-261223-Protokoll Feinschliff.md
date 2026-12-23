# Protokoll Paket Feinschliff

Während der Arbeit führen. Jedes leere Feld ersetzen, sonst schlägt die Prüfung an. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Grok 4.7 (Grok Build) | 23.12.2026, 14:51 | 23.12.2026, 15:20 | Plan und Probe |

## Plan

- Leitidee für das Paket: Jedes schwache Motiv wird eine kleine Szene an ihrem Ort, mit Masse, Alter und Haltung wie bei den Schmieden von Gorgoroth und dem Schwarzen Reiter auf dem Hochweg. Es kommt nichts Neues dazu. Gegenstände stehen nie allein. Licht von links, Schatten rechts, der Fuß löst sich ins Gelände. Zwergenarbeit bleibt kantig und schwer, die Wachhütte an der Furt bleibt Holzbau der Nordmenschen, verwittert und bewohnt.
- Vorgehen in Schritten: Zuerst die drei Stellen auf der Karte bei 5× und 10× ansehen. Dann Schritt 1 als Probe zeichnen, im Schaukasten neben die beiden Maßstäbe stellen, auf der Karte in Papier, Farbe und Nacht prüfen, drei Bilder zeigen und auf Antwort warten. Danach die Schritte 2 bis 6 in der Reihenfolge des Auftrags, je drei Motive.

| Geplantes Motiv | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `rhovanion-grauer-stollen`: Stollenmund im Fels, Stützbalken, Abraum, Karrenspur | 2 | frei, Graue Berge Anhang A | ja, Probe |
| `rhovanion-erzkarren`: schwerer Zwergenkarren mit Erz, Speichenräder, Zugpony | 4 | frei, Eisenberge Anhang A | ja, Probe |
| `rhovanion-furtwache`: Wachhütte mit Ausguck an der Furt, Alter und Wetter | 2 | frei, Alte Furt am Waldweg | ja, Probe |
| `rhovanion-rhosgobel`: Radagasts Heim, mit Wald und Tieren verwachsen | 2 | Rhosgobel, HdR II,2; Haus frei | nein |
| `rhovanion-passhoehle`: dunkler Spalt im Fels, Geröll, Spuren | 2 | laut bestehendem Eintrag | nein |
| `rhovanion-geheimtuer`: kaum sichtbare Tür in glatter Felswand, schmaler Sims | 3 | Der Hobbit, Kapitel 11 | nein |
| `rhovanion-elbenfeuer`: größer, Lichtschein auf Stämmen und Gestalten | 4 | Der Hobbit, Kapitel 8 | nein |
| `rhovanion-elbenboote`: größer, Bug und Heck erkennbar | 3 | Der Herr der Ringe, Buch II, Kapitel 8 | nein |
| `rhovanion-celebrant-seil`: Mallornstämme mit echter Krone | 4 | Der Herr der Ringe, Buch II, Kapitel 6 | nein |
| `rhovanion-spielzeug`: Auslage mit Zwergenarbeit, Käufer | 4 | laut bestehendem Eintrag | nein |
| `rhovanion-schildpfahl`: Trophäen einer alten Schlacht, verwittert | 2 | frei, Schlacht der Fünf Heere | nein |
| `rhovanion-dol-ausfall`: Trupp mit Haltung und Gewicht | 1 | Der Herr der Ringe, Anhang B | nein |
| `rhovanion-netzbuendel`: eingesponnene Gestalt zwischen Fäden | 3 | Der Hobbit, Kapitel 8 | nein |
| `rhovanion-gartenwall`: überwucherte Mauerreste der Entfrauen | 3 | frei, Braune Lande | nein |
| `rhovanion-weisse-steine`: Lage darf geändert werden, sonst vom Mallorn verdeckt | 4 | Der Herr der Ringe, Buch II, Kapitel 8 | nein |
| `rhovanion-gundabad-spur`: Fährten im Schnee, zerbrochener Speer | 4 | frei, Gundabad Der Hobbit 17 | nein |
| `Old Ford` (`PLACES`): alte Furt mit Resten der Brücke | Ort | Alte Furt, Waldweg | nein |
| `village_dwarf` in `rhovanion` (`SMALL`): Zwergensiedlung am Berg, mindestens vier Grundrisse | Dorf | Zwerge in Rhovanion | nein |

### Probe, Schritt 1

Stellen auf der Karte, 23.12.2026:

- **Verlassener Stollen** (4190, 758): Lücke am Südfuß der Grauen Berge, Wald südlich, `clear: true`. Die alte Fassung war ein grauer Kasten. Neu: gebrochene Felswand mit dunklem Stollenmund, schwere Stempel und Sturz, Abraumhalde, zwei Karrenspuren. Lage bleibt.
- **Karren der Eisenberge** (4696, 804): offenes Land nördlich der Eisenhügel, Weg westlich, Bäume ringsum. Die alte Fassung war ein Spielzeugkarren. Neu: eisenbeschlagener Kasten, Speichenräder, Erzladung, Zugpony im Geschirr, Zwerg mit Hacke. Lage bleibt.
- **Hütte an der Alten Furt** (3978, 1102): östlich der Furt am Waldweg, Fluss westlich. Die alte Fassung war dasselbe Holzhaus von vorn wie Rhosgobel. Neu: Bohlenhütte mit Ausguck zur Furt, Anbau, verwittertes Dach, Leiter, Pfahl und Horn, Wache mit Speer. Lage bleibt.

Maßstab, up, half und down sind gewachsen, damit der Umriss auf Kartengröße trägt. Namen, Texte und Lage bleiben.

Eigene Handschrift: schwere, gebrauchte Dinge mit klarer Silhouette. Leitmotiv der Probe ist die Spur der Arbeit: Karrenspur, Abraum, ausgetretener Weg. Verworfen wurde eine saubere, neue Zwergenarchitektur ohne Bruch. Andere Modelle hätten vielleicht mehr Schmuck oder eine geschlossenere Fassade gezeichnet.

## Verlauf

Plan geschrieben, bevor gezeichnet wurde. Danach die drei Probenmotive in `web/js/pakete/feinschliff/motive.js` und `index.js`. Erste Fassungen im Schaukasten: Stollen zu rund, Karren zu klein, Hütte zu kastig. Nachgezogen: kantigere Felswand, größeres Gespann, Anbau an der Hütte. Schaukasten danach 0 Fehler, 0 Hinweise, Sichtbarkeit geprüft. Auf der Karte alle drei bei 10× in Papier, Farbe und Nacht angesehen und angeklickt. Commit: Probe.

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Plan vor der Zeichnung | Auftrag und Paketregeln verlangen das | Sofort zeichnen und den Plan nachtragen |
| Karren mit Zugpony, ohne Schiene | Die Stelle liegt am Weg nördlich der Eisenhügel, nicht in einem Stollen | Schienenspur, die dort wie ein Bergwerk ohne Berg wirkte |
| Eigene Figuren für Pony, Zwerg und Wache | Stilleitfaden: Figuren selbst zeichnen, nicht aus `hires_figures.js` | Die gemeinsame Rückfallfassung übernehmen |
| Größere `up`/`half`/`scale` | Die alten Kästen trugen den Umriss auf Kartengröße nicht | Lage und Texte ändern |
| `cliff()` für den Stollen verworfen | Die Hilfsform rundete die Wand zum Hügel | Die erste runde Fassung stehen lassen |

## Fehlschläge und Korrekturen

- Erste Felswand mit `cliff()` wurde ein runder Hügel mit Tür. Neu als kantige Wand mit Grat gezeichnet.
- Karren ragte über `half` hinaus. `half` auf 14 gesetzt.
- Erster Klick auf der Karte traf die Gegend, weil die Bildschirmkoordinaten nicht zur Kartenfläche passten. Danach die drei Motive getroffen.
- Hütte blieb trotz Anbau nah am Haus von vorn. Ausguck und Wache tragen den Unterschied, die Wand ist noch zu ruhig.

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 Fehler, 0 Hinweise, Sichtbarkeit auf der Karte: geprüft |
| `tools/pakete.py pruefen feinschliff` | nach dem Protokoll ohne Probleme erwartet; der erste Lauf scheiterte nur an der alten Platzhalterzeile im Protokollkopf |
| Auf der Karte angesehen: wie viele, welche Stile | 3 Motive bei 10× in Papier, Farbe und Nacht, jedes einmal angeklickt |
| Nicht geprüft | 5× der neuen Fassungen nur beiläufig; Safari nicht; Schritte 2 bis 6 noch nicht gezeichnet |

## Selbstbewertung

Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../../bereiche/A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | 3 | Die drei Motive sind erkennbar und schwerer als zuvor, bleiben aber hinter Schmieden und Schwarzem Reiter zurück |
| Einbindung in die Karte | 3 | Lage und Fuß stimmen, der Stollen wirkt neben den Grauen Bergen noch etwas aufgesetzt |
| Tolkien-Treue | 3 | Orte und Quellen der alten Einträge bleiben, die Szenen sind frei ergänzt wie zuvor |
| Entdeckerfreude | 3 | Beim Hineinzoomen ist mehr zu sehen als der graue Kasten, die Texte sind unverändert |
| Sauberkeit im Code | 4 | Nur eigene Dateien, Töne aus `TONE`, Zufall über `p.rng()`, Prüfung ohne Farbwerte |

- Beste drei Entdeckungen: erst drei Probenmotive; davon trägt der Karren mit Pony den Umriss am klarsten
- Schwächste drei und warum: Stollen, weil die Wand noch zu kompakt neben den Bergen steht; Hütte, weil sie noch nah am einfachen Haus bleibt; Karren, weil Pony und Zwerg auf der Karte klein bleiben

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt: nichts, das die Probe blockiert. `cliff()` eignet sich schlecht für kleine, freistehende Stollenwände, weil der Umriss zu stark verrundet.
