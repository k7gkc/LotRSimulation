# Stilleitfaden Mittelerde

Gilt für jedes Modell, jeden Bereich und die gemeinsame Basis. Anlass ist der Wunsch des Nutzers: mehr Tolkien in **allen** Elementen, dazu erwachsener und realistischer. Er ergänzt Abschnitt 4 der Gemeinsamen Regeln und geht bei Widerspruch vor.

## 1. Der Ton

Die Karte sieht aus, als hätte sie ein kundiger Zeichner am Hof von Gondor angelegt: genau beobachtet, ernst, alt, manchmal schön und manchmal bedrohlich. Kein Bilderbuch, kein Spiel, kein Symbolsatz.

Frage vor jeder Zeichnung: **Könnte das genauso in einer beliebigen Fantasy-Karte oder einem Kinderbuch stehen?** Wenn ja, fehlt noch etwas.

## 2. Erwachsen und realistisch

| So nicht | Sondern |
|---|---|
| Punktaugen, Gesichter, Lächeln, Knopfnasen | Lebewesen wirken durch Umriss und Haltung. Gesichter liegen im Schatten |
| großer Kopf, kurze Beine, Rumpf als Kasten | echte Proportionen: Mensch etwa 7,5 Köpfe hoch, Pferdekopf etwa zwei Fünftel der Widerristhöhe |
| dicke Kontur um Kleines | Kontur wird mit der Figur dünner, innen nur wenige feine Striche |
| ein Gegenstand groß und allein wie ein Symbol (Fass, Biene, Kuchen, Kette) | eine kleine Szene mit Ort: das Fass zwischen anderen am Ufer, der Bienenstand vor dem Hof |
| reine, bunte Flächen | gebrochene Töne, Licht von links, Schatten rechts |
| alles neu und gerade | Gebrauch und Alter: geflicktes Dach, Riss, Moos, ausgetretener Weg |
| Figuren in Reihe, gleiche Haltung | Gruppen mit Abstand, verschiedener Größe und Blickrichtung |

Als **Maßstab** für Proportion und Ernst dient `web/js/hires_figures.js` (`horse`, `person`, `rider`, `stag`, `bird`, `soaring`, `stoneKing`). Für die eigenen Zeichnungen gilt Abschnitt 3.

**Probe aufs Kleine:** Die Zeichnung auf Kartengröße ansehen. Der Umriss muss tragen, nicht das Detail.

## 3. Eigene Handschrift jedes Modells

Der Nutzer will sehen, wie unterschiedlich die Modelle arbeiten. Deshalb ist nur das Nötigste gemeinsam.

| Gemeinsam, damit es eine Karte bleibt | Eigene Sache des Modells |
|---|---|
| Töne aus `TONE`, braune Tuschekontur, Licht von links | Umriss, Haltung, Aufbau und Strichführung |
| Größe: Mensch 1,8 bis 3 Daten-Pixel, Haus 3 bis 5, Pferd bis zum Widerrist 1,5 bis 2,5 | Bauweise, Dachform und Grundriss innerhalb der Tabelle in Abschnitt 4 |
| Abschnitt 2 und die Tolkien-Treue | Schmuck, Alter, Stimmung, Auswahl der Szenen |
| Berge, Wald, Felder, Wasser, Wege | Tiere, Menschen, Wagen, Boote, Steine, Pflanzen am Boden |

**Pflicht je Bereich**

1. **Eigene Figuren:** Mensch, Reit- oder Zugtier und ein weiteres Tier selbst zeichnen, in der eigenen Datei. Nicht aus `hires_figures.js` übernehmen, auch nicht leicht verändert.
2. **Eigene Dörfer oder Ruinen:** mindestens zwei Sorten aus der Basis im eigenen Gebiet durch eine eigene Fassung ersetzen (`SMALL` in `places.js`, siehe `web/js/areas/README.md`).
3. **Ein Leitmotiv:** eine Form oder ein Zeichen, das im ganzen Bereich leise wiederkehrt und zu seinen Völkern passt.
4. **Eigene Handschrift im Protokoll:** ein Absatz mit der gestalterischen Idee, dem Leitmotiv, einer verworfenen Richtung und dem, was andere vermutlich anders gelöst hätten.

Nicht in die Zeichnungen der anderen Bereiche sehen. Die Fassungen der Basis stammen von Claude Opus 5.6 und bleiben nur dort stehen, wo ein Bereich nichts Eigenes hat. Sie sind keine Vorlage.

## 4. Formensprache der Völker

Ein Bauwerk zeigt auf den ersten Blick, wer es gebaut hat. Die Tabelle legt fest, woran man ein Volk erkennt. Wie es gezeichnet wird, entscheidet das Modell. Wer aus einer Quelle eine bessere Form begründet, darf abweichen und notiert es im Protokoll.

| Volk | Form | Material und Ton | Schmuck |
|---|---|---|---|
| Hobbits | rund, niedrig, in den Hang gebaut | Gras, Erde, helles Holz | runde Türen und Fenster, gepflegte Gärten |
| Bree-Land | gedrungen, eng, Hecke und Tor | Stein und Fachwerk | Wirtshausschild, Laternen |
| Rohirrim | Langhallen, hohes Dach, geschnitzter Giebel | Holz, Stroh, wenig Gold | Pferdeköpfe, Flechtband, Banner |
| Gondor | Bögen, Terrassen, flache Dächer, Türme mit Umgang | heller Stein, Schiefer | Weißer Baum, Sterne, sparsam |
| Arnor (Ruinen) | dieselbe Bauart, zerbrochen | verwitterter Stein, Moos | Reste von Bögen und Stufen |
| Elben von Lindon | schlanke Türme, Dächer wie umgedrehte Schiffsrümpfe | weißer Stein, Silber, Blau | Blattlinien, Schwanenbug |
| Bruchtal | offene Hallen über Wasser, geschwungene Dächer | Holz und heller Stein | Ranken, feine Bögen |
| Lórien | Plattformen in Mallornbäumen | Silber und Gold | Laternen, Leitern |
| Waldelben | Holz, Wurzeln, Höhlentore | dunkles Holz, Laub | Äste als Pfeiler |
| Zwerge | kantig, Stufen, schwere Pfeiler im Fels | grauer Stein, dunkles Gold | Winkel- und Zackenband |
| Nordmenschen, Thal | Bohlenbau, Schindel- und Grasdach | dunkles Holz | schlichte Giebelkreuze |
| Dunland | runde Hütten, Palisade | Flechtwerk, Lehm, dunkles Stroh | Geweih und Schädel |
| Mordor und Orks | schief, spitz, zusammengeflickt | Eisen, Asche, rohes Holz | Stacheln, Ketten, zerfetzte Zeichen |
| Nurn | lange Baracken in Reihe, Wachgerüst | graues Holz | keiner |
| Harad | Lehmbau, Höfe, Zelte, Sonnenschutz | Sand, Rot, Gold | Schlange, Sonnenmuster |
| Rhûn | Zelte, Wagen, Holzhallen der Steppe | Filz, Bronze, tiefes Rot | Zackenband, Rossschweif |

Diese Formen sind eigene Entwürfe nach Tolkiens Beschreibungen. Wo er nichts sagt, füllt die Tabelle die Lücke. Keine Filmkulisse nachzeichnen.

## 5. Landschaft mit Geschichte

- **Alter zeigen.** Unter fast allem liegt etwas Älteres: Pflaster im Gras, ein Pfeilerstumpf im Fluss, ein Stein mit unlesbaren Zeichen.
- **Licht und Schatten.** Gebiete der Elben sind klar und still, Mordor drückt und verdirbt, was ihm nahe kommt. Der Wechsel ist am Gelände zu sehen, nicht nur an Gebäuden.
- **Weite.** Leere Flächen dürfen leer wirken. Wenige, gut gesetzte Dinge erzählen mehr als viele.
- **Schrift und Zeichen** höchstens als angedeutete Striche, keine lesbaren Inschriften.
- **Humor** gibt es im Auenland, leise. Nirgends Klamauk.

## 6. Prüfen

Vor jedem Commit jede neue oder geänderte Zeichnung mit diesen sechs Fragen ansehen. Ein Nein heißt nachbessern:

1. Erkennt man Volk oder Gegend ohne den Text?
2. Stimmen Proportion und Größe neben Haus, Baum und Mensch?
3. Ist es eine Szene in der Landschaft und kein einzelnes Symbol?
4. Kommt es ohne Gesicht, Punktauge und dicke Kontur aus?
5. Trägt der Umriss auf Kartengröße, in Papier, Farbe und Nacht?
6. Ist es meine eigene Lösung oder nur die der Basis?
