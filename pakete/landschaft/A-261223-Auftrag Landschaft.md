# Auftrag Paket Landschaft

Auch abseits der bekannten Orte lohnt sich das Hineinzoomen: Jede Gegend bekommt ihre eigene Natur und einige stille Fundstücke.

## Startprompt

Den Ordner `LotRSimulation-landschaft` im Werkzeug öffnen und diesen Text einfügen:

```text
Du übernimmst das Paket „Landschaft“ einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Auch abseits der bekannten Orte lohnt sich das Hineinzoomen: Jede Gegend bekommt ihre eigene Natur und einige stille Fundstücke.

Lies zuerst vollständig:
1. AGENTS.md
2. pakete/A-261223-Regeln für Pakete.md
3. pakete/landschaft/A-261223-Auftrag Landschaft.md
4. bereiche/A-261222-Stilleitfaden Mittelerde.md
5. bereiche/A-261222-Gemeinsame Regeln.md, Abschnitte 1, 3, 4 und 8
6. web/js/pakete/README.md und web/js/areas/README.md

Du änderst nur web/js/pakete/landschaft/ und dein Protokoll in pakete/landschaft/. Vorhandene Motive änderst du nur, wenn sie im Auftrag stehen.
Schreib erst den Plan ins Protokoll, dann die Probe mit drei Motiven. Zeig mir danach drei Bilder von der Karte und warte auf meine Antwort.
Trag dich im Protokoll mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Dateien | `web/js/pakete/landschaft/index.js`, eigene Dateien daneben erlaubt |
| Branch | `paket/landschaft` |
| Karte starten | `../.venv/bin/python web/server.py --port 8783 --no-open` |
| Karte | `http://127.0.0.1:8783/` |
| Schaukasten | `http://127.0.0.1:8783/bereich.html?area=landschaft` |
| Prüfen | `../.venv/bin/python tools/pakete.py pruefen landschaft` |
| Probe | ein Streu-Element, eine Entdeckung aus dem fernen Süden, ein Dorf im Auenland |

## Aufgabe

| Was | Menge |
|---|---|
| Neue Streu-Elemente, je mindestens 4 wirklich verschiedene Varianten | 10 |
| Neue Entdeckungen in den leeren Gegenden | 18 |
| `canon: "frei"` | höchstens 9, weil Tolkien über diese Gegenden wenig sagt |
| Vorhandenes neu zeichnen, siehe unten | 10 Motive, 11 Dörfer |

Größe der Schritte nach der Probe: etwa 8 Motive. Nach jedem Schritt eine Durchsicht abwarten.

## Gegenden

Bis v2.27.1 liegt in diesen Gebieten fast nichts. Die Angaben sind grob, in Daten-Pixeln.

| Gegend | x | y | Entdeckungen | Streu, Vorschläge |
|---|---|---|---|---|
| Forodwaith und die Nordküste | 3000 bis 5200 | 450 bis 750 | 3 | Schneewehen, Rentiere, Flechten auf Fels |
| Minhiriath und Enedwaith | 2900 bis 3480 | 1250 bis 1650 | 3 | Heide, verwilderte Hecken |
| Braune Lande | 4080 bis 4430 | 1380 bis 1580 | 2 | verbrannte Gärten, trockene Rinnen |
| Ebene östlich des Düsterwalds | 4400 bis 4800 | 1000 bis 1500 | 2 | Steppengras im Wind |
| Rhûn und Khand | 4800 bis 6200 | 900 bis 2500 | 3 | Steppenpferde, Kraniche, Felstürme |
| Harad und der ferne Süden | 3900 bis 5400 | 2300 bis 5200 | 5 | Schirmbäume, Dünenspuren, Termitenhügel, Wasserlöcher |

In Rhûn, Khand und Harad zeichnet das Paket `bauwerke` einzelne Entdeckungen. Dort nur Natur, Tiere und Spuren, keine Bauten.
Tolkien beschreibt die Braunen Lande und Forodwaith als leer. Dort sparsam bleiben: Leere darf man spüren.

## Neu zeichnen

| Motiv | Was fehlt |
|---|---|
| `rhovanion-elanor`, `rhovanion-klee`, `rhovanion-schilf`, `rhovanion-duerrhalm` | Sterne, Kleckse und gerade Striche statt Pflanzen |
| `rhovanion-seide`, `rhovanion-treibholz`, `rhovanion-erzhalde`, `rhovanion-passmale` | nicht erkennbar, zu grob |
| `eriador-crebain-schwarm-eregion` | nachts kaum zu sehen |
| `eriador-schwanenfleet-nebel` | flache Ellipse statt Nebel |
| Dörfer im Auenland mit Standard-Zeichnung (`PLACES`): `Greenfields`, `Oatbarton`, `Brockenborings`, `Needlehole`, `Budgeford`, `Waymeet`, `Tuckborough`, `Pincup`, `Nobottle`, `Longbottom`, dazu `Staddle` im Breeland | sehen alle gleich aus. Jedes bekommt ein eigenes Kennzeichen, etwa Steinbruch, Tabakscheune oder Wegkreuz |
