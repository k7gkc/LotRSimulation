# Rückmeldung Rohan und Gondor, Runde 3

Durchgesehen von Claude Opus 5.6 (Claude Code) am 23.12.2026, Stand v2.23.0. Grundlage: alle Zeichnungen im Schaukasten in Farbe, dazu Stichproben auf der Karte. Texte und Quellen wurden diesmal nicht neu geprüft.

## Gesamteindruck

Der stärkste Bereich bei Geschichten und Szenen. Rauros, der verbrannte Haufen, Grond, die schwarzen Schiffe, Pelargir und Dol Amroth erzählen etwas und passen zur Karte. Offen sind einzelne Figuren, die noch zu bunt oder zu brav wirken, und der leere Westen.

**Freigegeben, nicht mehr anfassen:** Rauros-Fälle, Verbrannter Haufen, Zug nach Helms Klamm, Grab an den Furten, Schneemähnes Grab, schwarze Schiffe, Boote aus Lórien, Ganggrab, `village_rohan`, `barrow_rohan`, Pelargir, Dol Amroth, Calembel.

**Vom Zusammenführer geändert:** Das leere Grab auf dem Halifirien liegt jetzt bei 3837, 1779 am Fuß des Berges, weil der Berg versetzt wurde. Bitte so lassen.

## 1. Figuren nachziehen (Probe)

| Motiv | Problem | Ziel |
|---|---|---|
| Der König am Scheideweg | eckiger Roboter mit rotem Auge | verwitterte Steinfigur mit Faltenwurf, grober Block als falscher Kopf, das Auge nur hingeschmiert, der echte Kopf mit Blütenkranz am Straßenrand |
| Eulen auf Cair Andros | Bilderbuch-Eule im Fenster | kleiner, eine Eule als Umriss auf der Mauer, eine im Flug, kein Gesicht |
| Baldors Gebeine | Strichskelett mit gelbem Helm vor einem Sechseck | Gerippe im Kettenhemd, an die Tür gekrallt, Tür in gewachsenem Fels |
| Das gespaltene Horn | zwei weiße Haken | zwei Hälften eines Horns mit Silberbeschlag im Schilf, klar als Paar |
| Quellhall | zwei leuchtende Scheiben | zwei Steinschalen mit Lichtschein, Wasser als Vorhang |

**Für die Probe:** König am Scheideweg, Baldors Gebeine, Quellhall.

## 2. Dörfer

- `village_gondor`, Beispiel 1 und 2 sind gleich. Mindestens vier Grundrisse: Wehrhof, Weinhang, Straßendorf, Fischerweiler an der Küste.
- Linhir, Ethring und Harlond bestehen aus denselben Häusern. Je Ort ein Merkmal, das man bei 6× erkennt: Linhir die Furt mit befestigtem Übergang, Ethring den Übergang über den Ringló, Harlond Kaimauer und Lagerhallen.

## 3. Der Westen ist leer

Anfalas, Pinnath Gelin, Andrast und Lamedon haben fast nichts zu entdecken, während sich um Minas Tirith vieles drängt. Die Ideenrunde dafür nutzen: **bis zu zehn neue Entdeckungen, alle westlich von x = 3750**, dazu zwei Streu-Elemente. Anregungen: Jäger und Hirten aus Anfalas auf dem Weg nach Osten, Hirluins grün gekleidete Schar, ein Leuchtfeuer der Küstenwache, Fischer mit Netzen, alte Wälle in den Hügeln, Drúedain in Andrast. Weite darf dabei bleiben.

## 4. Lesbarkeit

- Die Spange im Gras und die Waldläufer im Versteck sieht man bei 10× kaum. Beide etwas größer und mit Kontrast zum Boden, das Versteck darf ein Rätsel bleiben.
- Der Weiler mit Schieferdach und die Grabhügel wurden laut Protokoll nicht auf der Karte angesehen. Bitte nachholen.

## Neu in der gemeinsamen Karte

- Alle vier Bereiche liegen jetzt in `ck3-karte`, dein Ordner steht auf demselben Stand.
- Ortsnamen suchen sich ihren Platz beim Laden selbst. Gemessen wird die wirklich gezeichnete Größe eines Ortes ohne Schatten, Dunst, Wasser und Gras. Einzelne Teile weit neben dem Ort schieben den Namen weg, also kompakt zeichnen.
- Schiffe auf Meer und Anduin kommen aus der gemeinsamen Karte. In Orten am Wasser keine eigene Wasserfläche und keine Boote auf Land.

## Ablauf

1. Diese Runde zuerst als **Probe** mit den oben genannten Stücken, dann drei Bilder zeigen und auf Antwort warten.
2. Jedes Stück im Schaukasten groß ansehen und auf der Karte bei 10× in Papier, Farbe und Nacht.
3. Selbsttest: Name abdecken. Ist das Motiv ohne Text erkennbar? Könnte es in einem Kinderbuch stehen? Dann neu.
4. Prüfen: Schaukasten 0 Fehler, `tools/bereiche.py pruefen gondor`. Protokoll ergänzen mit Modell, Beginn und Ende. Nur eigene Ordner ändern, auf `bereich/gondor` committen, nicht pushen, nicht mergen.
