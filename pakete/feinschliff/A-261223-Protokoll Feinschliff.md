# Protokoll Paket Feinschliff

Während der Arbeit führen. Jedes leere Feld ersetzen, sonst schlägt die Prüfung an. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Grok 4.7 (Grok Build) | 23.12.2026, 14:51 | 23.12.2026, 15:53 | Plan, Probe, Korrektur, Schritt 2 |
| Claude Opus 5.6 (Claude Code) | 24.12.2026, 17:31 | 24.12.2026, 18:48 | Schritte 3 bis 5, verborgene Tür neu gezeichnet |

## Plan

- Leitidee für das Paket: Jedes schwache Motiv wird eine kleine Szene an ihrem Ort, mit Masse, Alter und Haltung wie bei den Schmieden von Gorgoroth und dem Schwarzen Reiter auf dem Hochweg. Es kommt nichts Neues dazu. Gegenstände stehen nie allein. Licht von links, Schatten rechts, der Fuß löst sich ins Gelände. Zwergenarbeit bleibt kantig und schwer, die Wachhütte an der Furt bleibt Holzbau der Nordmenschen, verwittert und bewohnt.
- Vorgehen in Schritten: Zuerst die drei Stellen auf der Karte bei 5× und 10× ansehen. Dann Schritt 1 als Probe zeichnen, im Schaukasten neben die beiden Maßstäbe stellen, auf der Karte in Papier, Farbe und Nacht prüfen, drei Bilder zeigen und auf Antwort warten. Danach die Schritte 2 bis 6 in der Reihenfolge des Auftrags, je drei Motive.

| Geplantes Motiv | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `rhovanion-grauer-stollen`: Stollenmund im Fels, Stützbalken, Abraum, Karrenspur | 2 | frei, Graue Berge Anhang A | ja, Probe |
| `rhovanion-erzkarren`: schwerer Zwergenkarren mit Erz, Speichenräder, Zugpony | 4 | frei, Eisenberge Anhang A | ja, Probe |
| `rhovanion-furtwache`: Wachhütte mit Ausguck an der Furt, Alter und Wetter | 2 | frei, Alte Furt am Waldweg | ja, Probe |
| `rhovanion-rhosgobel`: Radagasts Heim, mit Wald und Tieren verwachsen | 2 | Rhosgobel, HdR II,2; Haus frei | ja, Schritt 2 |
| `rhovanion-passhoehle`: dunkler Spalt im Fels, Geröll, Spuren | 2 | laut bestehendem Eintrag | ja, Schritt 2 |
| `rhovanion-geheimtuer`: kaum sichtbare Tür in glatter Felswand, schmaler Sims | 3 | Der Hobbit, Kapitel 11 | ja, Schritt 2, neu mit Schritt 5 |
| `rhovanion-elbenfeuer`: größer, Lichtschein auf Stämmen und Gestalten | 4 | Der Hobbit, Kapitel 8 | ja, Schritt 3 |
| `rhovanion-elbenboote`: größer, Bug und Heck erkennbar | 3 | Der Herr der Ringe, Buch II, Kapitel 8 | ja, Schritt 3 |
| `rhovanion-celebrant-seil`: Mallornstämme mit echter Krone | 4 | Der Herr der Ringe, Buch II, Kapitel 6 | ja, Schritt 3 |
| `rhovanion-spielzeug`: Auslage mit Zwergenarbeit, Käufer | 4 | laut bestehendem Eintrag | ja, Schritt 4 |
| `rhovanion-schildpfahl`: Trophäen einer alten Schlacht, verwittert | 2 | frei, Schlacht der Fünf Heere | ja, Schritt 4 |
| `rhovanion-dol-ausfall`: Trupp mit Haltung und Gewicht | 1 | Der Herr der Ringe, Anhang B | ja, Schritt 4 |
| `rhovanion-netzbuendel`: eingesponnene Gestalt zwischen Fäden | 3 | Der Hobbit, Kapitel 8 | ja, Schritt 5 |
| `rhovanion-gartenwall`: überwucherte Mauerreste der Entfrauen | 3 | frei, Braune Lande | ja, Schritt 5 |
| `rhovanion-weisse-steine`: Lage darf geändert werden, sonst vom Mallorn verdeckt | 4 | Der Herr der Ringe, Buch II, Kapitel 8 | ja, Schritt 5 |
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

### Schritt 2

Stellen auf der Karte, 23.12.2026:

- **Haus am Waldrand** (4078, 1148): Lichtung im westlichen Düsterwald, Spinnennetze ringsum, `clear: true`. Die alte Fassung war dasselbe Holzhaus wie die Furtwache. Neu: niedriges Haus mit Moos und Ranken, drei eigene Waldbäume mit unregelmäßiger Krone, Vögel auf dem Dach, zwei Hasen am Fuß. Lage bleibt.
- **Höhle am Pass** (3873, 1032): Osthang des Nebelgebirges, Steinriesen südlich. Die alte Fassung war ein halbrunder Kasten. Neu: gebrochene Felswand, dunkler Spalt statt Rundbogen, Geröll, Fußspuren davor. Lage bleibt.
- **Verborgene Tür** (4308, 882): Westflanke des Erebor, Drossel dicht daneben. Die alte Fassung war ein Dreieck mit Klappe. Neu: glatte Felswand, schmaler Sims, kaum sichtbare Fuge und Schlüsselloch, Trümmer nach Smaug. Lage bleibt.

### Schritt 3

Übernommen von Claude Opus 5.6 (Claude Code). Leitidee für die Schritte 3 bis 6: Jede Szene richtet sich nach dem Gelände, das schon da ist, also nach Flusslauf, Ufer und Lichtung. Erst messen, dann zeichnen. Menschen und Elben sind 2,6 bis 3 Daten-Pixel hoch, damit die Haltung auf der Karte noch zu lesen ist.

Stellen auf der Karte bei 5× und 10×, 24.12.2026. Flusslauf aus den Kartendaten gemessen:

- **Feuer der Waldelben** (4208, 948): Lichtung im Düsterwald, der Waldfluss mit dem Fass liegt östlich. Die alte Fassung war etwa 10 Pixel groß. Neu: hohes Feuer zwischen zwei alten Stämmen, die Innenseiten von Stamm und Laub im Feuerschein, Elben sitzend, stehend und als dunkler Umriss davor. Lage bleibt.
- **Graue Elbenboote** (3907, 1398): Der Anduin ist hier 3 Daten-Pixel breit und knickt nach Süden, am Südufer steht ein großer Mallorn genau vor den Booten. Neu: drei lange, niedrige Boote, zwei im Wasser entlang der Strömung, eines am Ufer, dazu ein kleiner Steg und Leute beim Beladen. Lage bleibt, `clear: true` räumt die verdeckenden Bäume weg.
- **Seil über dem Celebrant** (3794, 1358): Der Celebrant ist hier 2 Daten-Pixel breit und fließt quer durchs Bild. Das alte Seil lief am Fluss entlang statt hinüber. Neu: ein Mallorn am hinteren, einer am vorderen Ufer, die Seile laufen schräg über das Wasser. Lage bleibt, `clear: true`.

### Schritt 4

Freigabe von Schritt 3 durch den Nutzer am 24.12.2026. Stellen auf der Karte bei 5× und vergrößert angesehen:

- **Spielzeug aus Thal** (4349, 904): schmaler Platz zwischen der Stadtmauer und dem Eiligen Fluss. Die Häuser von Thal sind nur etwa 2 Daten-Pixel hoch, deshalb bleiben die Käufer bei rund 2 Daten-Pixeln. Neu: Bude mit durchhängendem Schindeldach und Laterne, zwei Segelboote in der Auslage, wie der Text sagt, dazu Pferd auf Rädern und Drache am Faden; Zwerg hinter dem Tisch, drei Käufer davor. Lage bleibt.
- **Schilde am Pfahl** (4324, 908): offenes Land unter dem Rabenberg, eine Fichte steht direkt dahinter. Neu: schiefer Pfahl auf einem überwachsenen Steinhaufen, zwei verwitterte Schilde, alter Helm, zerbrochene Speere und eine rostige Klinge. Lage bleibt, `clear: true`.
- **Ausfall aus Dol Guldur** (4062, 1286): Lichtung nördlich der Festung, nachts fast schwarz. Neu: Orktrupp auf dem Marsch nach Westen, gebückt und schwer, verschiedene Größen, vorn der Anführer mit Banner. Fackeln und Lichtschein am Boden heben die Umrisse vom Wald ab. Lage bleibt, `clear: true`.

### Schritt 5 und Nachbesserung der verborgenen Tür

Freigabe von Schritt 4 durch den Nutzer am 24.12.2026, dazu der Auftrag, die verborgene Tür nachzubessern. Stellen auf der Karte vergrößert angesehen:

- **Verborgene Tür** (4308, 882): helle, fast rechteckige Wand mit glattem Rand neben dem Vorberg des Erebor. Neu: gebrochener Grat in den Gesteinstönen des Berges, mit Rippen, Falten und auslaufendem Fuß; rechts verschwindet er hinter dem Vorberg. Tür nur als Haarfuge über einem schmalen Sims. Lage bleibt, der Platz für die Drossel links bleibt ruhig.
- **Eingesponnene Beute** (4162, 982): freie Lichtung, das Bündel hängt an einem Ast ohne Baum. Neu: zwei tote Bäume, dazwischen Fäden und eine eingesponnene Gestalt mit Kopf, Schultern und Stiefeln, dahinter ein zweites kleines Bündel. Lage bleibt.
- **Gartenwall** (4288, 1455): Ein neu geführter Fluss läuft mitten durch die Zeichnung. Lage auf freies Land südlich davon (4279,5, 1462,5). Neu: Mauerreste um ein verwildertes Beet, Torsteine, toter Obstbaum, dürres Gras.
- **Weiße Steine** (3884, 1410): hinter einem Mallorn und weit weg vom Wasser. Lage an das Ufer des Anduin (3907,5, 1410), direkt unter die Elbenboote. Neu: abgetretene helle Steinplatten bis zum Wasser, weiße Blöcke, Pflock mit Tau.

## Verlauf

Plan geschrieben, bevor gezeichnet wurde. Danach die drei Probenmotive in `web/js/pakete/feinschliff/motive.js` und `index.js`. Erste Fassungen im Schaukasten: Stollen zu rund, Karren zu klein, Hütte zu kastig. Nachgezogen: kantigere Felswand, größeres Gespann, Anbau an der Hütte. Schaukasten danach 0 Fehler, 0 Hinweise, Sichtbarkeit geprüft. Auf der Karte alle drei bei 10× in Papier, Farbe und Nacht angesehen und angeklickt. Commit: Probe.

Nach der Freigabe der Probe: Pony umgedreht, Kopf vom Karren weg, Brustgeschirr; Erz als kantige Brocken. An der Hütte das Loch rechts als Schaden mit dunklem Innenraum und Sparren, Dach sonst an die Wand geschlossen. Danach Schritt 2 gezeichnet. Erste Passhöhle noch zu rundbogig, erste Tür zu deutlich, erste Bäume zu rund. Nachgezogen: Spalt, blasse Fuge, unregelmäßigere Kronen. Schaukasten 0 Fehler, 1 Hinweis zur Überschneidung mit der Drossel. Auf der Karte Schritt 2 und die beiden Korrekturen bei 10× in Papier, Farbe und Nacht angesehen, die drei neuen Motive angeklickt.

Schritt 3 (Claude Opus 5.6): Zuerst Flusslauf und Uferlinien aus den Kartendaten gemessen, dann gezeichnet. Gestalten, Bäume und Boote stehen als eigene Bausteine in `web/js/pakete/feinschliff/gestalten.js`, die drei Szenen in `elben.js`. Mehrere Durchgänge im Schaukasten und auf der Karte: Kronen neu aufgebaut, Flammen vergrößert, Seile verstärkt, Mäntel der Leute am Ufer für die Nacht aufgehellt. Neben die Schmieden von Gorgoroth und den Schwarzen Reiter gestellt.

Schritt 4 (Claude Opus 5.6): Alle drei Zeichnungen stehen in `web/js/pakete/feinschliff/thal.js`. Käufer und Kind nutzen die Gestalt aus `gestalten.js`, für die Orks gibt es eine eigene Form mit krummem Rücken, drei Schrittstellungen und wechselnder Bewaffnung. Drei Durchgänge im Schaukasten und auf der Karte. Abweichung vom Plan: Der Drache hängt nicht am Faden, der Käufer hält ihn.

Schritt 5 und verborgene Tür (Claude Opus 5.6): Alle vier Zeichnungen stehen in `web/js/pakete/feinschliff/verborgen.js`, die alte Fassung der Tür ist aus `motive.js` entfernt. Für die Tür Umriss und Lage des Vorbergs auf der Karte abgelesen und den Grat so gelegt, dass er dahinter verschwindet. Drei Durchgänge im Schaukasten und auf der Karte.

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Plan vor der Zeichnung | Auftrag und Paketregeln verlangen das | Sofort zeichnen und den Plan nachtragen |
| Karren mit Zugpony, ohne Schiene | Die Stelle liegt am Weg nördlich der Eisenhügel, nicht in einem Stollen | Schienenspur, die dort wie ein Bergwerk ohne Berg wirkte |
| Eigene Figuren für Pony, Zwerg und Wache | Stilleitfaden: Figuren selbst zeichnen, nicht aus `hires_figures.js` | Die gemeinsame Rückfallfassung übernehmen |
| Größere `up`/`half`/`scale` | Die alten Kästen trugen den Umriss auf Kartengröße nicht | Lage und Texte ändern |
| `cliff()` für den Stollen verworfen | Die Hilfsform rundete die Wand zum Hügel | Die erste runde Fassung stehen lassen |
| Pony zieht, Kopf vom Karren weg | So steht das Zugtier vor dem Wagen, Geschirr an der Brust | Pony mit Blick zum Kasten |
| Dachloch der Hütte als Schaden | Der Nutzer ließ Schließen oder klaren Schaden zu; der Schaden trägt Alter und Wetter | Das Loch unsichtbar lassen |
| Türwand größer als die alte Fassung | Sonst bleibt die glatte Wand auf der Karte ein Fleck | Die alte kleine Fassung behalten, damit die Drossel frei bleibt |
| Seil führt schräg vom hinteren zum vorderen Ufer | Der Celebrant fließt an der Stelle quer durchs Bild, das alte Seil lief an ihm entlang | Lage ändern und eine Stelle suchen, an der der Fluss senkrecht läuft |
| Boote räumlich berechnet: Bordwand, Innenraum und Steven aus einer Form, in jede Richtung drehbar | Das dritte Boot folgt dem Knick des Anduin, ein gedrehtes Seitenbild sähe gekippt aus | Dreimal dieselbe Seitenansicht |
| Zwei Boote im Wasser, eines am Ufer | Der Anduin ist hier nur 3 Daten-Pixel breit, drei Boote dieser Länge passen nicht hinein | Kleinere Boote |
| `clear: true` bei Booten und Seil | Mallorns verdeckten beide Szenen, die Lage kann so bleiben | Szenen verschieben |
| Menschen und Elben bei 2,6 bis 3,1 Daten-Pixeln | Obere Grenze des Stilleitfadens, größer wären sie höher als die Häuser daneben | Figuren weiter vergrößern |
| Neun große Orks statt elf kleiner | Bei 10× und nachts zählt der einzelne Umriss mehr als die Zahl | Dichteres Gedränge |
| Orks 3,4 bis 3,8 Daten-Pixel hoch, Anführer 4,6, damit über dem Richtwert von 3 für Menschen | Kleiner waren sie nachts nicht zu lesen, sie stehen frei zwischen viel höheren Bäumen | Richtwert halten |
| Fackeln und Lichtschein im Trupp | Dunkle Gestalten verschwinden sonst nachts im Düsterwald | Hellere Kleidung |
| `clear: true` bei Schilden und Ausfall | Fichten standen direkt an oder vor den Zeichnungen | Szenen verschieben |
| Ein Rundschild und ein Langschild | Zwei gleiche Rundschilde lasen sich nachts wie die Räder eines Karrens | Zwei Rundschilde |
| Bude steht frei neben der Mauer, Käufer rund 2 Daten-Pixel | Rechts fließt der Fluss, die Häuser von Thal sind klein | Größere Bude |
| Türwand als Grat statt als Fläche, löst die Entscheidung aus Schritt 2 ab | Die glatte Wand wirkte bei 10× wie ein Karton neben dem Berg | Nur Farbe und Rand der alten Wand ändern |
| Gartenwall auf (4279,5, 1462,5) verschoben, etwa 11 Daten-Pixel | Der neu geführte Fluss lief durch die Mauer | Mauer links und rechts des Flusses zeichnen |
| Weiße Steine auf (3907,5, 1410) verschoben, etwa 24 Daten-Pixel | Der Text nennt den Anleger, die alte Stelle lag im Wald hinter einem Mallorn | Mallorn wegräumen, Steine im Wald lassen |
| Tote Bäume beim Netzbündel gehören zur Zeichnung | Der Ast der alten Fassung hing in der Luft | Einen Baum der Karte als Halt suchen |

## Fehlschläge und Korrekturen

- Erste Felswand mit `cliff()` wurde ein runder Hügel mit Tür. Neu als kantige Wand mit Grat gezeichnet.
- Karren ragte über `half` hinaus. `half` auf 14 gesetzt.
- Erster Klick auf der Karte traf die Gegend, weil die Bildschirmkoordinaten nicht zur Kartenfläche passten. Danach die drei Motive getroffen.
- Hütte blieb trotz Anbau nah am Haus von vorn. Ausguck und Wache tragen den Unterschied, die Wand ist noch zu ruhig.
- Probe: Pony schaute zum Karren, Ladung war rund, unter dem Dach sah man den Boden. Korrigiert nach der Freigabe.
- Erste Passhöhle hatte wieder einen Rundbogen. Neu als unregelmäßiger Spalt.
- Erste verborgene Tür war als Rechteck zu deutlich. Fuge und Schlüsselloch blasser gesetzt.
- `rhovanion-geheimtuer` überschneidet `rhovanion-drossel`. Die Drossel sitzt im Buch auf dem Stein bei der Tür; die Lage bleibt, die größere Wand ist nötig, damit der Sims trägt.
- Schritt 3: Erste Kronen waren glatte Ballen und damit wieder Lutscher. Neu aus vielen Büscheln mit unruhigem Rand und sichtbaren Ästen.
- Zweite Mallornkrone wirkte wie ein Fächer aus geraden Stangen. Weniger Äste, größere vordere Büschel.
- Seil war in Strohfarbe auf dem gelben Boden kaum zu sehen. Jetzt hell mit dunkler Kontur.
- Der Gehende auf dem Seil und die Wartenden waren nachts nicht zu lesen. Hellere Mäntel.
- Paddel tauchte ins Gras, das vordere Boot lag am Südufer auf. Boot in die Flussmitte gerückt, Paddel gekürzt.
- `rhovanion-celebrant-seil` überschneidet den Kasten von Caras Galadhon um etwa 4 Daten-Pixel an der Ecke. Auf der Karte berühren sich die Zeichnungen nicht, der Name bleibt frei. Lage bleibt.
- Schritt 4: Erster Trupp war nachts zu klein und zu dunkel. Größere Gestalten, helle Kante am Rücken, Lichtschein an den Fackeln statt harter Ringe.
- Pfahl war neben Thal zu groß, Schildfarben und Klinge zu bunt. Verkleinert, Töne gebrochen.
- Schindelfugen liefen über den Dachrand, Kleid und Bart waren grell. Behoben.
- Der Käufer hielt erst ein drittes Segelboot, der Text nennt zwei. Jetzt ein Holzdrache.
- Erste Klickprobe ohne Ergebnis, weil das HUD ausgeblendet war. Mit HUD wiederholt, alle drei öffnen ihre Karte.
- Schritt 5: Die eingesponnene Gestalt sah zuerst aus wie eine Mumie, zu groß und zu starr. Kleiner, schief hängend, Knie eingeknickt, ein Arm frei.
- Weiße Steine waren zuerst gleiche Platten in Reihe wie ein Pflaster. Jetzt unregelmäßige, verschieden große Steine.
- Der Gartenwall berührte an der ersten neuen Stelle noch den Fluss. Weiter nach Südwesten gerückt.
- Türfugen und Schlüsselloch waren zu deutlich. Dünner gezeichnet.
- Breite des Netzbündels im Eintrag war zu knapp angegeben, der Schaukasten wies darauf hin. Berichtigt.

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | Nach Schritt 5: 0 Fehler, 2 Hinweise: `rhovanion-geheimtuer` überschneidet `rhovanion-drossel`, `rhovanion-celebrant-seil` überschneidet Caras Galadhon (beide oben begründet); Sichtbarkeit auf der Karte: geprüft |
| `tools/pakete.py pruefen feinschliff` | 7 geänderte Dateien, 0 Probleme |
| Auf der Karte angesehen: wie viele, welche Stile | Schritte 1 und 2: 6 Motive durch Grok. Schritt 3: 3 Motive bei 10× in Papier, Farbe und Nacht, jedes angeklickt. Schritt 4: ebenso 3 Motive, der Ausfall zusätzlich nachts bei 3,6×. Schritt 5 und verborgene Tür: ebenso 4 Motive, dazu die Drossel angeklickt und die Steine am Tag der Elbenboote angesehen |
| Browser-Konsole | Nur „AbortError“ bei schnellen Sprüngen der Kamera; Herkunft nicht untersucht |
| Nicht geprüft | Safari, iPad; Überblendung der Motive aus Schritt 3 bis 5 beim langsamen Hineinzoomen; Schritt 6 noch nicht gezeichnet |

## Selbstbewertung

Stand nach Schritt 2, von Grok 4.7. Wird nach Schritt 6 für das ganze Paket neu ausgefüllt. Zu Schritt 3 vorab: Am schwächsten sind die Wartenden am Celebrant, nachts bleiben sie blass. Zu Schritt 4 vorab: Am schwächsten ist die Bude, bei 10× sind Käufer und Spielzeug kaum zu unterscheiden, nachts sieht man vor allem Dach und Laterne. Zu Schritt 5 vorab: Am schwächsten ist der Gartenwall, bei 10× zerfällt das Mauerwerk in kleine helle Flecken. Bei der verborgenen Tür ist auf Kartengröße der Sims zu sehen, die Tür selbst fast nur nachts.

Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../../bereiche/A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | 3 | Die drei Motive sind erkennbar und schwerer als zuvor, bleiben aber hinter Schmieden und Schwarzem Reiter zurück |
| Einbindung in die Karte | 3 | Lage und Fuß stimmen, der Stollen wirkt neben den Grauen Bergen noch etwas aufgesetzt |
| Tolkien-Treue | 3 | Orte und Quellen der alten Einträge bleiben, die Szenen sind frei ergänzt wie zuvor |
| Entdeckerfreude | 3 | Beim Hineinzoomen ist mehr zu sehen als der graue Kasten, die Texte sind unverändert |
| Sauberkeit im Code | 4 | Nur eigene Dateien, Töne aus `TONE`, Zufall über `p.rng()`, Prüfung ohne Farbwerte |

- Beste drei Entdeckungen: Karren mit gewendetem Pony; Passhöhle mit Spalt im Fels; verborgene Tür, weil Sims und Wand den Ort tragen, ohne die Tür laut zu machen
- Schwächste drei und warum: Rhosgobel, weil Haus und Bäume auf der Karte noch klein im Wald stehen; Hütte, weil sie trotz Schaden nah am Holzhaus bleibt; Stollen, weil die Wand neben den Grauen Bergen kompakt bleibt

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt: nichts, das die Probe blockiert. `cliff()` eignet sich schlecht für kleine, freistehende Stollenwände, weil der Umriss zu stark verrundet.

Aufgefallen in Schritt 3: In einem 2200 Pixel breiten Fenster endete der Zoom nach „Nur Karte“ bei 8,49×. Motive der Stufe 4 erscheinen erst ab 8,5× und blieben dort unsichtbar. Einmal beobachtet, Ursache nicht untersucht.
