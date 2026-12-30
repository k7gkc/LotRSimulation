# Gebirge

Die Gebirge bestehen aus zwei Schichten:

1. **Gelände** (`relief_layer.js`): `export_gebirge.py` setzt einzelne Berge, jeder mit Gipfel, Graten, Rippen und eigener Gestalt (`tools/web_export/berge.py`). Die Karte zeigt sie schräg von vorn: Jeder Punkt rückt um seine Höhe nach oben, vordere Berge verdecken hintere. Flüsse, Wege und Orte bleiben frei. Die Ebene zeichnet zuerst in ein Zwischenbild, das zu jedem Bildpunkt die Lage am Boden kennt. Daraus kommen Umrisse, Dunst und Schlagschatten.
2. **Zeichnungen** darin: `hires_worker.js` stellt alles auf Boden, auf dem man stehen kann, und merkt sich die Lage. `hires_layer.js` lässt weg, was hinter einem Berg steht, und färbt den Fuß im Ton des Bodens. Zeichnungen bringen deshalb **keinen eigenen Berg** mit. Braucht ein Tor, eine Höhle oder ein Wasserfall Fels im Rücken, gehört ein `ruecken` in `TERRAIN`.

Jedes Gebirge hat einen Ordner. `gebirge.js` enthält nur Daten und hat **keine Importe**, weil die Grundlage der Zeichnungen sie lädt. `motive.js` darf alles importieren, was auch die Bereiche benutzen.

## gebirge.js

| Export | Inhalt |
|---|---|
| `RANGES` | `{ name, shapes: [[x, y, rx, ry]], style, land }`. `name` nicht ändern, andere Dateien suchen danach |
| `ZONES` | `{ shapes, land }`: Teilstück mit eigenem Gesicht. Nur die genannten Felder ändern sich, spätere Einträge liegen über früheren |
| `TERRAIN` | Grate, Gipfel, Täler, Kare, freie Flächen. dazu benannte Berge und die Eigenart des Gebirges, siehe unten |
| `HEROES` | Aussehen benannter Berge. `hide: true` nimmt die Zeichnung weg, wenn der Berg als Gelände dasteht |
| `PEAKS` | `[x, Fuß, Höhe, Sprite]`: eigene gezeichnete Gipfel, sie bleiben immer stehen |
| `FORMS` | Gestalten gezeichneter Berge, siehe `../hires_mountains.js`. In `marks` steht ein Name oder eine eigene Funktion `(p) => …` mit `p.acc, p.sink, p.sub, p.M, p.at, p.top, p.shaded, p.main, p.hw, p.pen, p.rng, p.any, p.TONE, p.ribbon, p.light, p.dark, p.bright` |

`style.gap`: Zusätzlich zum Gelände bleiben gezeichnete Berge stehen, mit diesem Abstand (Anteil ihrer Breite, etwa 3). Ohne `gap` steht nur das Gelände.

### land: woraus das Gebirge besteht

| Feld | Bedeutung | Standard |
|---|---|---|
| `rock`, `shade` | heller und dunkler Fels, als `[Ton, Ton, Mischung]` mit Namen aus `TONE` | `ROCK_…` |
| `grass`, `wood`, `scree` | Matten, Bergwald, Schutt | `HILL_…`, `PINE_…` |
| `vein`, `veins` | Farbe und Anteil (0 bis 1) von Gesteinsadern | 0 |
| `snow` | Schneegrenze: 0 Tal, 1 höchster Gipfel. 1 heißt kein Schnee | 0.7 |
| `meadow`, `forest` | wie hoch Matten reichen, wie dicht der Wald ist | 0.22, 0.4 |
| `rough` | Stärke der Rinnen, bis 2 | 1 |
| `facet` | 0 weich verwittert, 1 kantige Platten | 0.6 |
| `ember` | Glut in den Rinnen | 0 |
| `strata` | Schichten im Fels, von nahem sichtbar. Viel davon dämpft die Rinnen | 0.2 |
| `relief` | Abstand der Schichten: groß heißt dünne Bänke | 1 |
| `grain` | Körnung des Felses, erst ab etwa 8-fach | 1 |

Alle Werte mischen sich am Rand mit den Nachbarn.

Ab etwa 4-fach falten sich weitere Stufen auf, die nicht im Höhenmodell stehen: Rinnen und Rippen den Hang hinab (ab 4-, 7-, 12- und 20-fach je halb so groß), Blöcke im Schutt, einzelne Nadelbäume auf den Matten. Sie rechnet `CRAG` in `relief_layer.js` auf der Grafikkarte.

### TERRAIN: Form des Geländes

Maße in Daten-Pixeln, `h` in Tausend Höheneinheiten: Ein hoher Gipfel des Nebelgebirges liegt etwa 25 über seinem Tal, ein Pass 8.

```js
{ kind: "grat",   pts: [[x, y, h], ...], w: 14 }  // Kamm, w = halbe Breite des Hangs
{ kind: "gipfel", at: [x, y], r: 18, h: 9 }       // einzelner Berg auf dem vorhandenen Gelände
{ kind: "tal",    pts: [[x, y, h], ...], w: 9 }   // schneidet h tief ein, w = halbe Breite des Talgrunds
{ kind: "kar",    at: [x, y], r: 8, h: 4 }        // runde Mulde, etwa für einen Bergsee
{ kind: "frei",   at: [x, y], r: [30, 18] }       // hier liegt kein Gebirge, weicher Rand
{ kind: "spitze", at: [x, y], r: 25, h: 23, e: 1.15 }  // benannter Berg. at = Mitte am Boden, r = halbe Breite, h = feste Höhe in Daten-Pixeln
{ kind: "schlucht", at: [x, y], r: 19, pts: [[y, h, d], ...], frei: [[x, y, r]] }  // Steilwände am Fluss: je Breite y Höhe und Abstand vom Ufer. frei = Platz für Bauten
{ kind: "insel", at: [x, y], r: 4.6, h: 13 }      // steiler Fels im Wasser, r = halbe Breite am Fuß. Nur wo das Wasser räumlich ist (water_sites.js)
{ kind: "hoch",   at: [x, y], r: [130, 430], k: 1.45 } // Gegend höher (über 1) oder niedriger
{ kind: "art",    at: [x, y], r: [200, 90], steil: 1.2, dicht: 0.8, rau: 1.3, tal: 0.8 } // Eigenart, fehlende Felder bleiben normal (1)
{ kind: "fuss",   at: [x, y], r: [74, 54], h: 7, n: 7, frei: [[x, y, r]] } // freistehender Berg: n breite Rücken laufen in das Land aus, gemalt mit dem Boden der Gegend
{ kind: "grund",  rand: [[x, y], ...], h: 5.6, saum: 1.4 } // ebene Fläche auf fester Höhe, etwa für ein Lager
{ kind: "fels",   rand: [[x, y], ...], hoch: [[x, y, h], ...], wand: 2.2, rau: 0.45 } // Felsstock nach Umriss: wand = wie breit der Rand ansteigt, hoch = Höhen im Inneren
{ kind: "rampe",  pts: [[x, y, h], ...], w: 0.42, saum: 0.9 } // Weg am Hang auf seiner Höhe
{ kind: "tunnel", at: [x, y], r: 10.5 }                 // Weg führt unter dem Berg hindurch: hier hält er kein Tal frei
```

`gestalt`: Wie die Berge hier aussehen, `{ kind: "gestalt", at, r, form: "zahn", neig: 0.4 }`. Formen: `horn`, `alp`, `alt`, `zahn`, `tafel`, `eis`, `pult`, `wand`, `huegel`. Jedes Feld aus `STIL` in `berge.py` lässt sich überschreiben. Spätere Einträge liegen über früheren. `fuss`, `grund`, `fels` und `rampe` kommen ganz zuletzt, nach Wasser und Abtragung: Damit bekommt ein Ort genau den Fels, den er braucht. Von Süden gesehen verdeckt ein Hang der Höhe h alles, was weniger als h nördlich von ihm liegt.
Im Kern eines Gebirges stehen die Berge dicht, höher und durch Grate verbunden, dort sind Täler nur Schluchten. Nach außen rücken sie auseinander, davor stehen Vorposten. Das folgt aus der Fläche (`kerngebiet`) und muss nirgends eingetragen werden. Danach schneidet Wasser Rinnen und Seitengrate ein (`verwittern`).
`ruecken`: Berg hinter einem Tor oder einer Höhle, `at` ist der Fuß des Motivs, `h` die Höhe.
`grat`, `gipfel`, `tal`, `kar` und `hoch` sagen, wo Berge stehen und wie hoch sie werden, nicht mehr ihre genaue Form. Von `art` wirkt nur noch `tal`.
`spitze`: Der Gipfel erscheint auf der Karte `h` weiter oben, bei `y - h`. `e` ist die Schärfe: 0.8 Kuppe, 1.15 normal, 1.6 Horn. Zum Vergleich: Kämme des Nebelgebirges sind 10 bis 16 hoch.

**Täler:** Jeder Bach der Karte gräbt sich sein Tal von selbst, an der Quelle eng, flussab weit. Im Gebirge steigt das Bett zur Quelle hin an, in Stufen: Das sind die Wasserfälle (`flussbetten` in `export_gebirge.py`, gezeichnet in `hires_flow.js`). Unterhalb der letzten Straße oder des letzten Orts bleibt es auf Höhe 0. `tal` in `TERRAIN` ist nur für Täler ohne Bach. `export_gebirge.py quellen x0,y0,x1,y1` zeigt Bachanfänge, über denen kein Hang ansteigt.

**Andere Blickrichtungen:** `export_gebirge.py rundblick x0,y0,x1,y1 a.png` zeigt den Ausschnitt mit Bächen von allen vier Seiten. Im Browser legt für die Bäche und Quellen allein `onSheet` in `hires_flow.js` fest, wie Höhe zu Bild wird.

Nach jeder Änderung an `TERRAIN` den Ausschnitt neu rechnen: `export_gebirge.py teil x0,y0,x1,y1`, dann die Seite neu laden. In einem Arbeitsordner landet das in `.gelaende/`, nur dessen Kartenserver zeigt es. Ein Ausschnitt als Bild: `export_gebirge.py probe x0,y0,x1,y1 bild.png`.

## motive.js

`DETAILS` und `SCATTER` wie in `../areas/README.md`. Die `id` beginnt mit `gebirge-<ordner>-`. Schaukasten: `/bereich.html?area=gebirge-<ordner>`.

## Daten

`tools/web_export/export_gebirge.py` schreibt `gebirge.bin` nach `.mapcache/web_vectors/`, das dauert etwa 50 Sekunden. Fehlt die Datei, warnt die Konsole, und die Karte zeigt die gezeichneten Berge wie bis v3.7.0.

### Bergarten

`arten` in `STIL` (`tools/web_export/berge.py`) sagt je Form, wie oft ein Berg welche Gestalt hat: Gipfel, lange Mauer mit vielen Spitzen, Kar mit ausgeschürftem Kessel, Nadeln, Dom. Eine `gestalt` kann eigene Anteile angeben, zum Beispiel `arten: [0.2, 0.6, 0.2, 0, 0]`. Benannte Berge sind davon ausgenommen.

### Blickrichtung

Die Karte lässt sich drehen. Was rechts und unten auf dem Bildschirm heißt, sagt nur `view_dir.js`. Jede Zeichnung dreht sich um ihren Fuß zum Betrachter. Wer etwas mit festem Abstand zu einer Zeichnung setzt, nimmt `standing`.

**Orte bleiben sichtbar.** Das Höhenmodell hält die Orte schon beim Rechnen frei, siehe `export_gebirge.py`. Das Gelände ist starr: Beim Drehen ändert sich keine Höhe.
