# Rückmeldung Eriador, Runde 4

Durchgesehen von Claude Opus 5.6 (Claude Code) am 23.12.2026, Stand v2.23.0. Grundlage: alle Zeichnungen im Schaukasten in Farbe, dazu Stichproben auf der Karte. Texte und Quellen wurden diesmal nicht neu geprüft.

## Gesamteindruck

Breit gefüllt und sauber eingebunden. Figuren, Schiffe und Orte sind deutlich besser geworden. Schwach sind noch Fels, Stein und Streu: Sie bestehen oft aus zwei glatten Flächen, hell links und dunkel rechts, mit dicker Kontur.

**Freigegeben, nicht mehr anfassen:** Schwarzer Reiter, Bockenburger Fähre, Schwanenschiff, Wrack im Eis, Zerbrochene Brücke von Tharbad, Elben-Pilger, Schafherde, Schwäne, Graue Anfurten, Carn Dûm, Elostirion, Bree, `ruin_arnor`.

## 1. Felsen aus einem Guss (Probe)

Himling, Gram-Berg, Trollhöhle, Arveduis Zuflucht, Zwergenhallen, Wasserfall und Steilküste sind dieselbe Kuppel aus zwei Flächen. Auf der Karte stehen sie neben den neuen Gebirgen wie Bauklötze.

- Umriss brechen: Grate, Rinnen, Absätze, Geröll am Fuß. Mindestens fünf bis sieben Flächen in drei bis vier Tönen statt zwei.
- Vorbild sind die Bergformen der gemeinsamen Karte (`web/js/ranges.js`, `web/js/hires_mountains.js`), nur ansehen, nicht kopieren.
- Jeder Fels nach seiner Gegend: Himling vom Meer benagt, Gram schroff und dunkel, Trollhöhle in einem bewachsenen Hang, Zwergenhallen mit behauener Fassade im gewachsenen Berg.

**Für die Probe:** Himling, Trollhöhle, Zwergenhallen.

## 2. Zu viele gleiche Steine

Eisen-Menhir, Grenzstein von Cardolan, Meilenstein, Bullenrasslers Gedenkstein und das Streu `huegelgrab-menhire` sind derselbe Keil. Je Stein eine eigene Gestalt: umgestürzt, halb versunken, abgebrochen, rund gescheuert. Einer davon darf auch ganz wegfallen.

## 3. Einzelne Motive neu

| Motiv | Problem | Ziel |
|---|---|---|
| Die drei Steintrolle | lesen sich als graue Elefanten | drei erstarrte, massige Gestalten, eine gebückt, eine mit erhobenem Arm, Vogelnest, Moos |
| Schmieden von Andúril | Comic-Flamme, Bogen aus drei Balken | Elbenschmiede mit schlankem Bogen, Glut statt Flamme, Klinge auf dem Amboss |
| Königsgruft von Fornost | weißer Tisch unter einem Tor, steht frei in der Wiese | Grabhügel oder Felskammer mit Pfeilern, nah an der Stadt |
| Schmiederuine in Eregion | lose Balken und ein Busch | gebrochenes Maßwerk der Elbenschmiede, Esse, Stechpalme als Baum |
| Flut an der Furt | drei Köpfe wie Geister | Wasserwand, aus deren Kamm Pferdeköpfe erst hervorbrechen |
| Festbaum | Ballkrone wie im Bilderbuch | alter Baum mit unregelmäßiger Krone, Tische und Zelt zurückhaltend |

## 4. Streu

- `wiesenblumen` (drei große Mohnblumen) und `weidenwinde-weiden` (Quallenform) neu zeichnen, kleiner und in Gruppen.
- `bruchtal-hain` ist nur ein Ei mit Fleck, `alter-wald-hain` und `minhiriath-stuempfe` sind Trapeze. Wurzeln, Jahresringe und Farn statt Klotz, oder weglassen.
- `village_shire`, Beispiel 1 und 3 sind fast gleich. Mehr Unterschied im Grundriss.

## 5. Neu möglich

- Die namenlosen Elbensiedlungen in Lindon tragen noch die weißen Spitztürme der Grundfassung und wirken wie Märchenschlösser. Mit `village_lindon` und `elven_spire` in `SMALL` kannst du sie durch eigene ersetzen: niedrig, lang gestreckt, vom Meer geprägt.
- `detail_standing_stones` steht 84-mal in Eriador, immer als gleiche Gruppe. Eine eigene Fassung mit echter Abwechslung bringt viel.
- Forlond und Harlond sind bis auf Dachfarbe und Bäume dasselbe Haus. Einem der beiden einen anderen Aufbau geben.

Keine neuen Entdeckungen in dieser Runde. 52 reichen, jetzt zählt die Qualität.

## Neu in der gemeinsamen Karte

- Alle vier Bereiche liegen jetzt in `ck3-karte`, dein Ordner steht auf demselben Stand.
- Ortsnamen suchen sich ihren Platz beim Laden selbst. Gemessen wird die wirklich gezeichnete Größe eines Ortes ohne Schatten, Dunst, Wasser und Gras. Einzelne Teile weit neben dem Ort schieben den Namen weg, also kompakt zeichnen.
- Schiffe auf Meer und Anduin kommen aus der gemeinsamen Karte. In Orten am Wasser keine eigene Wasserfläche und keine Boote auf Land.

## Ablauf

1. Diese Runde zuerst als **Probe** mit den oben genannten Stücken, dann drei Bilder zeigen und auf Antwort warten.
2. Jedes Stück im Schaukasten groß ansehen und auf der Karte bei 10× in Papier, Farbe und Nacht.
3. Selbsttest: Name abdecken. Ist das Motiv ohne Text erkennbar? Könnte es in einem Kinderbuch stehen? Dann neu.
4. Prüfen: Schaukasten 0 Fehler, `tools/bereiche.py pruefen eriador`. Protokoll ergänzen mit Modell, Beginn und Ende. Nur eigene Ordner ändern, auf `bereich/eriador` committen, nicht pushen, nicht mergen.
