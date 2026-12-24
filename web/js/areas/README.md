# Dateien der Bereiche

Jeder Ordner gehört genau einem Bereich. Umrisse: `list.js`. Regeln und Aufträge: `bereiche/` im Repo.

| Datei | Inhalt |
|---|---|
| `<bereich>/details.js` | `DETAILS` (Entdeckungen) und `SCATTER` (Streu-Elemente), die beim Hineinzoomen erscheinen |
| `<bereich>/places.js` | Zeichnungen der benannten Orte |
| `<bereich>/regions.json` | Farben der Gegenden |

`list.js`, `index.js` und `check.js` sind gemeinsam und werden nur vom Zusammenführer geändert.

Seit v2.28.0 läuft neue Arbeit in Paketen, siehe `web/js/pakete/README.md`. Die Dateien der Bereiche bleiben dann unverändert.

## Koordinaten

- Karte: Daten-Pixel, 8192 × 5632, x nach Osten, y nach Süden. Hobbingen liegt bei 2986, 1024, Minas Tirith bei 4102, 1876.
- Zeichnung: (0, 0) ist die Mitte der Grundlinie, x nach rechts, y nach unten, also ist oben negativ. Licht von links oben. `scale` rechnet in Daten-Pixel um.

## Stufen

| `stage` | erscheint ab Zoom | gedacht für |
|---|---|---|
| 1 | 3× | große Landmarken, Schiffe, Herden, Lager |
| 2 | 4,5× | einzelne Bauten, Ruinen, große Tiere |
| 3 | 6,5× | Einzelheiten an Orten, Wegzeichen, Gräber, Figuren |
| 4 | 8,5× | Kleines und Verstecktes: Gegenstände, Spuren, Tiere |

## Entdeckung (`DETAILS`)

| Feld | Bedeutung |
|---|---|
| `id` | `<bereich>-kurzer-name`, eindeutig |
| `x`, `y` | Fußpunkt auf der Karte |
| `stage` | 1 bis 4 |
| `scale`, `up`, `down`, `half` | Maßstab, Höhe über, Tiefe unter der Grundlinie, halbe Breite in Einheiten der Zeichnung |
| `name_de`, `name_en`, `text_de`, `text_en` | Info-Karte beim Anklicken, Texte höchstens 260 Zeichen, eigene Worte |
| `canon` | `"buch"`, `"film"` oder `"frei"` (erfunden, passt aber in die Welt) |
| `source` | Werk und Kapitel oder Film. Bei `frei`: „Frei ergänzt“ mit Begründung in Stichworten |
| `draw(p, v)` | Zeichnung, `v` ist ein fester Zufallswert |
| `off_mountain` | `true`: Der Name klingt nach Gebirge (Höhle, Pass, Stollen), der Ort liegt aber richtig außerhalb. Schaltet den Hinweis im Schaukasten ab |
| `clear` | `true`: Bäume, Büsche, Steine und Hügel, die sie verdecken, fallen weg. Berge und Orte bleiben stehen. `"all"`: auch namenlose Dörfer und Berge fallen weg, in allen Zoomstufen. Nur für einsame Stellen wie eine unbewohnte Insel, nie mitten im Gebirge |
| `on` | Untergrund: ohne Angabe Land, sonst `"water"`, `"road"` oder `"any"` |
| `place` | englischer Name des Ortes, auf dem sie absichtlich liegt. Der Ort wird trotzdem darüber gezeichnet: daneben stellen oder in `places.js` in den Ort zeichnen |
| `days` | `[von, bis]`: nur an diesen Tagen der Handlung zu sehen. Tag 0 ist der 23. September 3018 |
| `flat` | `true`: liegt am Boden, alles andere steht darüber |

## Streu-Element (`SCATTER`)

Viele kleine Dinge in einer Gegend, ohne Info-Karte. Sie weichen Wasser, Straßen, Bergen, Häusern und Orten selbst aus.
Felder: `id`, `stage`, `scale`, `up`, `half`, `flat`, `draw(p, v)`, dazu `shapes` (Ellipsen `[x, y, rx, ry]`), `every` (Abstand, mindestens 36, 22, 13 und 8 in Stufe 1 bis 4), `variants` (Zahl der Zeichnungen, sonst 6), `on: "water"` und `under: true` für weichen Boden, der unter allem liegt, nichts verdrängt und über seinen Kasten hinauslaufen darf.

## Benannte Orte (`places.js`)

`PLACES` ordnet einem Bild aus dem Export oder dem englischen Namen eines Ortes eine Zeichnung zu. Orte ohne Eintrag haben eine Standard-Zeichnung aus `hires_places.js`. Ein Eintrag mit dem englischen Namen, etwa `"Bywater"`, ersetzt sie.
`scale`, `up` und `down` bestehender Einträge bleiben, wie sie sind: Der Export hat danach Platz geschaffen.

Häfen und Flussstädte liegen am Wasser der Karte: Steht ein Ort in `web/js/shore.js`, zeichnen `water()`, `pond()` und meist auch `boat()` dort nichts. Neue Orte bitte ohne eigene Wasserfläche entwerfen.

## Eigene Dörfer, Ruinen und Gräber (`SMALL` in `places.js`)

Namenlose Dörfer, Ruinen, Hügelgräber, Steinkreise und Orklager haben eine Standardfassung. Jeder Bereich kann sie in seinem Gebiet durch eigene ersetzen:

```js
export const SMALL = { village_rohan: (p, v) => { /* eigenes Dorf */ }, barrow_rohan: (p, v) => { /* … */ } };
```

Schlüssel: `village_shire`, `village_gondor`, `village_rohan`, `village_harad`, `village_rhun`, `village_galadhrim`, `village_silvan`, `village_lindon`, `village_north`, `village_dwarf`, `village_dunland`, `village_nurn`, `village_` (übrige Menschen), `ruin_arnor`, `ruin_elven`, `barrow_eriador`, `barrow_rohan`, `angmar_spire`, `elven_spire`, `orc_camp`, `detail_standing_stones`.
Größe etwa ±15 breit, 12 hoch. Jedes Dorf muss über `p.rng()` anders aussehen. Grundrisse und Beiwerk liefert auf Wunsch `hamlet()` aus `hires_hamlet.js`. Der Schaukasten zeigt je drei Beispiele.

## Stift und Bauteile

`p.group()` beginnt eine neue Lage über der vorigen. `shape(p, ebene, ton, ring, kontur)` ist eine Fläche mit Tuschekontur, `line(p, ebene, ton, punkte, w0, w1)` ein Strich, `p.add(ebene, ton, ring)` eine Fläche ohne Kontur. Fertige Bauteile (Haus, Turm, Zaun, Boot, Baum, Säule, Rauch …) stehen in `hires_kit.js`, Figuren als Maßstab für Proportionen in `hires_figures.js` (eigene zeichnen, siehe Stilleitfaden), die Töne in `TONE` in `hires_art.js`. Zufall nur über `p.rng()`.
