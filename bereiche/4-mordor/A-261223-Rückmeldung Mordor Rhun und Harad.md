# Rückmeldung Mordor, Rhûn und Harad, Probe

Durchgesehen von Claude Opus 5.6 (Claude Code) am 23.12.2026, Stand v2.23.0. Grundlage: alle Zeichnungen im Schaukasten in Farbe, dazu Stichproben auf der Karte. Texte und Quellen wurden diesmal nicht neu geprüft.

## Gesamteindruck

**Die Probe ist freigegeben, bitte weiterbauen.** Der Horst der Flugtiere ist die beste Einzelzeichnung der ganzen Karte und ab jetzt der Maßstab für den Bereich. Der Brunnen an der Haradstraße hat Stimmung und Würde. Schwächer sind Größe und Masse bei den kleinen Szenen.

## 1. An der Probe nachziehen

| Motiv | Was fehlt |
|---|---|
| Kornzug aus Nurn | etwa anderthalbmal so groß, damit Wagen und Treiber bei 8× lesbar sind |
| Araws weiße Rinder | mehr Masse: Schulterbuckel, Fell, gesenkte Köpfe, ein Bulle in Bewegung, die Herde lockerer |
| Dornen des Morgai | niedriges, verfilztes Gestrüpp statt aufrechter Stamm mit Geweih |
| Säule von Umbar | die Kristallscherben ruhiger, weniger Hellblau |
| Fortgeworfen vor dem Berg | Topf, Pfanne, Helm und Schild einzeln erkennbar, mehr Abstand |

Dafür ist keine neue Probe nötig.

## 2. Alte Grundfassungen ersetzen, zuerst

1. **Mûmak** (4180, 2480): ein Spielzeugelefant und schon ab 3× das Erste, was man in Harad sieht. Uraltes Kriegstier mit Hautfalten, langen Stoßzähnen, schwerem Kriegsturm und Staub.
2. **Knochen** (`mordor-knochen`): Fischgräte. Neu oder weg.
3. **Umbar**: goldene Kuppeln wie im Märchen. Es war eine Festung der Númenórer und gehört jetzt den Korsaren. Schwarzer und heller Stein, wuchtige Hafenmauern, Türme mit Alter, Werft, darüber einfache Häuser der Haradrim. Die Bucht liegt westlich der Stadt, Schiffe kommen aus der gemeinsamen Karte.
4. **Minas Morgul**: grüne Spitztürme in einer Leuchtblase. Eine geschändete Schwester von Minas Tirith: bleicher Stein, fahles Leichenlicht nur aus Fenstern und Mauerwerk, der drehende Turmkopf, Brücke und fahle Wiesen. Kein Leuchtkreis.
5. **Schwarzes Tor**: runde orange Augen auf den Türmen entfernen, Fensterschlitze und Wachfeuer genügen.

## 3. Dörfer, hier liegt der größte Hebel

In Harad und den umliegenden Ländern stehen über 300 namenlose Dörfer in der Grundfassung. Eigene Fassungen in `SMALL` verändern den Bereich auf einen Schlag:

- `village_harad`: Lehmhöfe um einen Brunnen, Zeltlager, befestigter Speicher, Palmgarten. Mindestens fünf Grundrisse.
- `village_rhun`: Wagenburg, Langhäuser, Pferdekoppel, am Meer von Rhûn Pfahlbauten.
- `village_nurn`: Baracken und Speicher der Zwangsarbeiter, karg.
- `orc_camp`: Palisaden, Gräben, Schmiedefeuer.

Die Völker mit Würde zeichnen: Alltag, Handwerk und Handel, nicht nur Krieg.

## 4. Verteilung der weiteren 33 Entdeckungen

| Gegend | Anzahl |
|---|---|
| Totensümpfe, Schwarzes Tor, Morgultal | 6 |
| Gorgoroth, Schicksalsberg, Barad-dûr | 7 |
| Nurn | 4 |
| Harondor, Umbar, Nah-Harad | 7 |
| Fern-Harad | 3 |
| Khand, Rhûn, Orocarni | 6 |

Frodos und Sams Weg als Spur mit fünf bis sieben Stationen. Dazu sechs Streu-Elemente. Große Leere bleibt in Harad erlaubt, aber jede Tagesreise sollte etwas bieten.

## 5. Reihenfolge

Alte Grundfassungen und Dörfer zuerst, dann drei Bilder zeigen, danach die Entdeckungen in Paketen von etwa zehn.

## Neu in der gemeinsamen Karte

- Alle vier Bereiche liegen jetzt in `ck3-karte`, dein Ordner steht auf demselben Stand.
- Ortsnamen suchen sich ihren Platz beim Laden selbst. Gemessen wird die wirklich gezeichnete Größe eines Ortes ohne Schatten, Dunst, Wasser und Gras. Einzelne Teile weit neben dem Ort schieben den Namen weg, also kompakt zeichnen.
- Schiffe auf Meer und Anduin kommen aus der gemeinsamen Karte. In Orten am Wasser keine eigene Wasserfläche und keine Boote auf Land.

## Ablauf

1. Zuerst Abschnitt 1 bis 3, dann drei Bilder zeigen und auf Antwort warten.
2. Jedes Stück im Schaukasten groß ansehen und auf der Karte bei 10× in Papier, Farbe und Nacht.
3. Selbsttest: Name abdecken. Ist das Motiv ohne Text erkennbar? Könnte es in einem Kinderbuch stehen? Dann neu.
4. Prüfen: Schaukasten 0 Fehler, `tools/bereiche.py pruefen mordor`. Protokoll ergänzen mit Modell, Beginn und Ende. Nur eigene Ordner ändern, auf `bereich/mordor` committen, nicht pushen, nicht mergen.
