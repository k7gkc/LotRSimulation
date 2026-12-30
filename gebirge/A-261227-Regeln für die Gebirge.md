# Regeln für die Gebirge

Seit v3.8.0 zeigt die High-Res-Karte echte Bergzüge und Täler aus dem Höhenmodell. Sieben Sitzungen geben je einem Gebirge sein Gesicht. Es gelten `AGENTS.md`, der Stilleitfaden in `bereiche/` und `web/js/gebirge/README.md`. Bei Widerspruch gilt dieses Dokument.

## 1. Ziel

Der Nutzer wünscht sich Gebirge, in denen man **Bergzüge, Grate, Seitentäler und Pässe** erkennt und die **nicht aufgezeichnet wirken**. Sie sollen **im Sinne Tolkiens und seiner Karten** sein. Der unterschiedliche Stil der Gebirge bleibt, dazu kommen mehr Abwechslung und mehr eigene Elemente.

## 2. Tolkiens Karte als Maßstab

Vor der Arbeit die Vorlage ansehen: https://lotrproject.com/map/, dort „Drawn“ (nach den Buchkarten) und „3D“. Nur ansehen und verstehen, nichts herunterladen, nachzeichnen oder ins Repo legen.

- Ein Gebirge ist ein **zusammenhängendes Band** mit klarer Richtung, Knicken und Ausläufern. Lage, Verlauf, Lücken und Pässe müssen zur Vorlage passen.
- **Eine Seite hell, eine Seite dunkel.** Der Kamm ist die Linie dazwischen. So liest man das Gebirge auch in der Übersicht und auf Papier.
- Vom Hauptkamm gehen **Seitengrate** ab, dazwischen liegen Täler, in denen die Flüsse entspringen.
- **Benannte Berge** fallen auf, aber als Teil der Kette. Kein Kegel, der auf der Karte klebt.
- Wo Tolkien ein Gebirge beschreibt (Farbe, Gestalt, Schnee, Bewuchs, Bewohner), gilt seine Beschreibung.

## 3. Aufgabe

| Schritt | Was | Menge |
|---|---|---|
| A | **Verlauf prüfen und formen.** Das ganze Gebirge bei 1,7×, 5× und 10× abfahren, mit der Vorlage vergleichen. Kämme, Seitengrate, Täler, Pässe, Kare und Gipfel mit `TERRAIN` herausarbeiten | so viel, wie der Verlauf braucht |
| B | **Gesicht geben.** `land` einstellen und das Gebirge in `ZONES` gliedern: Nord und Süd, Hochlagen und Vorberge, verbrannte, bewaldete oder vereiste Stücke | 4 bis 8 Teilstücke |
| C | **Benannte Berge und Orte einbetten.** Sie wachsen aus dem Gelände: Gipfel in `TERRAIN` darunter, Licht, Farbe und Fuß passend, oder `hide: true` und ganz als Gelände | alle im Gebiet |
| D | **Neue Elemente zeichnen,** die nur hierher gehören: Bergseen, Wasserfälle, Gletscher, Klüfte, Felsnadeln, Steinschlag, Pfade, Stollen, Ruinen, Wachposten, Tiere | 15 bis 25 Entdeckungen, 6 bis 10 Streu-Elemente |

Streu-Elemente der Stufe 3 bis 6 sorgen dafür, dass die Hänge auch bei 10× bis 24× etwas zu erzählen haben. Höchstens ein Drittel der Entdeckungen ist `canon: "frei"`. Wird eine Menge nicht erreicht, im Protokoll begründen. Lieber weniger und gut.

## 4. So wirkt es nicht gezeichnet

- Kein Muster, das sich wiederholt: Abstände, Höhen und Richtungen der Grate wechseln.
- Grate verzweigen sich und laufen aus. Kein Grat endet stumpf.
- Zeichnungen auf dem Hang ohne Sockel und harten Rand. Der Fuß löst sich in Schutt, Gras oder Schnee auf.
- Schatten nach rechts unten, Licht von links oben, Töne vom umgebenden Fels.
- Kleines bleibt klein: Mensch 1,8 bis 3 Daten-Pixel, Haus 3 bis 5. Ein Gebirge wirkt groß, wenn das daneben klein ist.
- Erwachsen und ernst, kein Spiel, nichts Niedliches. Kein Filmbild, kein Zitat, nichts aus dem CK3-Mod.

## 5. Dateien

| Erlaubt | Regel |
|---|---|
| `web/js/gebirge/<ordner>/` | `gebirge.js` (nur Daten, ohne Importe), `motive.js` und eigene `motive_*.js` daneben |
| `gebirge/<ordner>/` | Protokoll. Der Auftrag bleibt, wie er ist |

Alles andere ist gemeinsam und tabu, auch `relief_layer.js` und `relief_shape.js`. Was dort fehlt oder stört, kommt mit Ort (x, y), Zoom und Vorschlag unter „Wünsche an das Gemeinsame“ ins Protokoll.

Ebenfalls tabu:

- Nachbargebirge. Am Rand auf einen weichen Übergang achten.
- Das **Flachland** und `web/js/areas/`: Daran arbeiten gleichzeitig vier andere Sitzungen.
- Lage benannter Orte, Zeiten und Szenen des Films (`film_*.js`, `armies.js`, `routes_follow.js`, Zeitleiste). Wege und Routen über Pässe müssen frei und lesbar bleiben.
- Exporte (`tools/web_export/`) und alles unter `.mapcache`: Alle Ordner teilen sich denselben Cache. Er darf nie ins Repo.
- `CHANGELOG.md`: Den Eintrag schreibt der Zusammenführer.

## 6. Technik

- Sichtbare Breite in Daten-Pixeln ist etwa 2200 geteilt durch den Zoom, bei 10× also 220.
- Änderungen an `TERRAIN`, `ZONES` und `land` sieht man nach dem Neuladen der Seite.
- `TERRAIN` mit Bedacht: `h` addiert sich zum vorhandenen Gelände. Erst ansehen, was schon da ist.
- Zufall nur über `p.rng()`, Farben nur aus `TONE`.
- Höchstens 2500 Streu-Elemente je Gebirge. Zahl und Startzeit stehen in `appState.hiresStats` (`objects`, `readyMs`).

Zu einer Stelle springen, in der Browser-Konsole:

```js
window.zeig = async (x, y, k) => { const B = await import("/js/bus.js"), P = await import("/js/proj.js"), m = B.appState.map; m.jumpTo({ center: P.dataToLngLat(x, y), zoom: P.karteZoomToMapZoom(k, m.getContainer().clientWidth) }); await new Promise((r) => setTimeout(r, 1800)); return JSON.stringify([B.appState.relief, B.appState.hiresStats.error]); };
```

## 7. Ablauf

Die Sitzung arbeitet **selbstständig bis zum Ende**, ohne auf Freigaben zu warten.

1. Unterlagen lesen, Vorlage ansehen, das eigene Gebirge abfahren. Befunde ins Protokoll.
2. Schritt A und B. In Papier, Farbe und Nacht bei 1,7×, 5×, 10× und 18× ansehen, eigene Schwächen notieren, verbessern. Commit.
3. Schritt C. Commit.
4. Plan für D mit Quelle je Motiv ins Protokoll. Unsichere Quellen im Netz nachprüfen. Zuerst vier Motive als Probe, dann der Rest in Schritten von etwa acht. Jedes Motiv **auf der Karte** ansehen.
5. Zum Schluss das ganze Gebirge noch einmal neben der Vorlage ansehen: Erkennt man es ohne Namen?
6. Bericht an den Nutzer auf Deutsch: was neu ist, die fünf besten Stellen mit Koordinaten und Zoom, was offen oder nicht geprüft ist.

Commit-Nachricht: `Gebirge <Name>: <was>`, am Ende ein Block ohne Leerzeile dazwischen: `Modell: <Modell> (<Werkzeug>)` und, falls das Werkzeug eine verlangt, die Zeile `Co-Authored-By`. **Nicht pushen, nicht mergen, keine PRs.** `.DS_Store` nicht committen.

## 8. Prüfen

- `../.venv/bin/python tools/pakete.py pruefen gebirge-<ordner>`: keine Probleme.
- Schaukasten `/bereich.html?area=gebirge-<ordner>`: „Fehler: 0“, nachdem dort „Sichtbarkeit auf der Karte: geprüft“ steht.
- `../.venv/bin/python tools/pruefen.py` am Ende einmal. Konsole ohne neue Fehler.
- Rücksicht auf den Rechner: Elf Sitzungen laufen gleichzeitig. Kein `tests/leistung.py`, immer nur ein Browser-Tab, keine Dauerschleifen, Messungen unter einer Minute. Den eigenen Kartenserver am Ende beenden, fremde Server laufen lassen.
