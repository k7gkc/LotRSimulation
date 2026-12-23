# Rückmeldung Nebelgebirge und Rhovanion, Runde 4

Durchgesehen von Claude Opus 5.6 (Claude Code) am 23.12.2026, Stand v2.23.0. Grundlage: alle Zeichnungen im Schaukasten in Farbe, dazu Stichproben auf der Karte. Texte und Quellen wurden diesmal nicht neu geprüft.

## Gesamteindruck

Die Orte sind stark: Thranduils Hallen, Seestadt, beide Moria-Tore, Dol Guldur, Carrock und die Höhlen des Goblinkönigs gehören zum Besten der Karte. Caras Galadhon ist mit den hohen Mallorn ein großer Schritt. Bei den kleinen Entdeckungen ist die Hälfte noch ein Zeichen aus wenigen Flächen und fällt neben den Orten deutlich ab.

**Freigegeben, nicht mehr anfassen:** Adler, Pony, Bienenkörbe, Steinriesen, Drossel, Rabe, Wachtflett, Cerin Amroth, `village_north`, Carrock, Caras Galadhon, Thal.

## 1. Boote (Probe)

Aus der Nähe sind Lastkahn, Waldboot, Schwanenschiff und Elbenboote flache Blätter oder Muscheln. Es fehlt die Seitenansicht mit Bordwand.

- Blick schräg von der Seite wie bei allen Häusern der Karte: sichtbare Bordwand mit zwei bis drei Planken, hochgezogener Bug und Heck, darüber die schmale Innenseite.
- Das Schwanenschiff hat einen Schwanenhals mit Schwung aus dem Rumpf heraus, keinen Strich mit Schnabel.
- Der Lastkahn ist im Langen See so breit wie die halbe Seestadt. Auf ein Drittel verkleinern.
- Die drei Elbenboote liegen übereinander wie eine Kette. Nebeneinander ans Ufer ziehen, Bug an Land. Eines darf im Wasser liegen.

**Für die Probe:** Schwanenschiff, Elbenboote, Lastkahn.

## 2. Motive, die ohne Text nicht zu erkennen sind

| Motiv | Problem | Ziel |
|---|---|---|
| Knochen im Langen See | Fischgräte mit rundem Kopf, weiß und mitten vor der Seestadt | mächtiger Brustkorb und langer Schädel, halb unter Wasser, dunkler Ton, abseits der Stadt |
| Feuer der Waldelben | Spielfiguren neben Zelten aus Feuer | ein Feuer mit Glut, drei bis vier sitzende Gestalten im Kreis, Lichtschein |
| Zertrümmertes Westtor | zwei Platten mit Strich | gesplitterte Türflügel mit Resten der Zeichnung, entwurzelte Stechpalme |
| Weißes Wild | Holzspielzeug, Hals wie ein Rohr | Hirsch im Schritt, geschwungener Hals, Brust, Geweih mit Enden |
| Geborstener Durinsturm, Höhle am Pass, Verlassener Stollen, Verborgene Tür | Klotz mit Loch | gewachsener Fels, Eingang im Schatten, Geröll, Bearbeitungsspuren |
| Schneewall | weiße Fläche | verwehte Kämme, Schatten in den Mulden, Spur hindurch |
| Seil über dem Celebrant | zwei Striche | zwei Bäume, gespannte Seile, eine Gestalt hinüber |
| Fass auf dem Waldfluss | Holzblock | drei einzelne Fässer mit Reifen, tief im Wasser |
| Karren der Eisenberge | Kiste auf zwei Achtecken | Räder mit Speichen, Erz, Zugtier oder Deichsel |
| Spuren bei Gundabad, Verwehter Gartenwall, Weiße Steine | zu wenig | ausbauen oder streichen |

Hütte an der Alten Furt und Haus am Waldrand sind dasselbe Haus mit anderem Dach. Rhosgobel gehört Radagast: mit dem Wald verwachsen, Kräuter, Vögel.

## 3. Streu

`schilf`, `seide`, `treibholz`, `erzhalde`, `duerrhalm`, `klee` und `elanor` sind einzelne Grundformen. Jedes Streu-Element als kleine Gruppe von drei bis sieben Teilen in verschiedener Größe und Neigung. Elanor bitte als niedrige Sternblüten im Gras, nicht als gelbe Sterne am Stiel.

## 4. Neu möglich

- In Lothlórien stehen noch Fletts der Grundfassung mit blauen Spitzdächern, sie wirken wie Vogelhäuschen. Mit `village_galadhrim` in `SMALL` kannst du sie durch deine Plattformen aus Caras Galadhon ersetzen. Das bringt der Gegend am meisten.
- Dasselbe geht mit `village_silvan` für die Waldelben.
- `village_dwarf` sind graue Würfel im Raster. Halle in den Hang bauen, eine große statt vier kleiner.

## 5. Arbeitsweise

- Lieber 25 starke Entdeckungen als 40 halbe. Streichen ist erlaubt, bitte im Protokoll begründen.
- Deine Runden dauern lange. Arbeite in Paketen von höchstens fünf Motiven und schau jedes sofort groß an, statt am Ende alles nachzuziehen.
- „0 Fehler im Schaukasten“ sagt nichts über die Zeichnung. Entscheidend ist der Selbsttest unten.

## Neu in der gemeinsamen Karte

- Alle vier Bereiche liegen jetzt in `ck3-karte`, dein Ordner steht auf demselben Stand.
- Ortsnamen suchen sich ihren Platz beim Laden selbst. Gemessen wird die wirklich gezeichnete Größe eines Ortes ohne Schatten, Dunst, Wasser und Gras. Einzelne Teile weit neben dem Ort schieben den Namen weg, also kompakt zeichnen.
- Schiffe auf Meer und Anduin kommen aus der gemeinsamen Karte. In Orten am Wasser keine eigene Wasserfläche und keine Boote auf Land.

## Ablauf

1. Diese Runde zuerst als **Probe** mit den oben genannten Stücken, dann drei Bilder zeigen und auf Antwort warten.
2. Jedes Stück im Schaukasten groß ansehen und auf der Karte bei 10× in Papier, Farbe und Nacht.
3. Selbsttest: Name abdecken. Ist das Motiv ohne Text erkennbar? Könnte es in einem Kinderbuch stehen? Dann neu.
4. Prüfen: Schaukasten 0 Fehler, `tools/bereiche.py pruefen rhovanion`. Protokoll ergänzen mit Modell, Beginn und Ende. Nur eigene Ordner ändern, auf `bereich/rhovanion` committen, nicht pushen, nicht mergen.
