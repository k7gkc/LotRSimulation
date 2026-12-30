# Auftrag: Nebelgebirge und Rhovanion aus der Nähe

Regeln, Mengen und Ablauf stehen in `../A-261226-Regeln für den Nahbereich.md`.

| | |
|---|---|
| Gebiet | Bereich 2, Umriss in `web/js/areas/list.js` |
| Dateien | `web/js/areas/rhovanion/nah.js`, eigene `nah_*.js` daneben |
| Branch, Ordner | `nah/rhovanion`, `LotRSimulation-nah-rhovanion` |
| Karte starten | `../.venv/bin/python web/server.py --port 8792 --no-open` |
| Karte | `http://127.0.0.1:8792/` |
| Schaukasten | `http://127.0.0.1:8792/bereich.html?area=rhovanion` |
| Prüfen | `../.venv/bin/python tools/pakete.py pruefen nah-rhovanion` |
| Ältere Unterlagen | `bereiche/2-rhovanion/`, dort stehen auch Schwächen, die noch offen sein können |

## Leitidee

Die Welt des Hobbits aus der Nähe. Jede Gegend hat ihre eigene Gefahr und ihr eigenes Wunder: oben Fels und Horn, unten Wald, Fäden und Laternen, im Osten Handwerk und Handel.

## Schon bekannt, zuerst ansehen

- Mehrere Zeichnungen gelten seit ihrer Entstehung als schwach: Fischerboote am Langen See, Bärtierfährte, Elbenboote (sehr klein), Seilbäume mit Kugelkronen. Ansehen und verbessern, falls es noch stimmt.
- `rhovanion-kellertor` ist auf der Karte verdeckt. Besser zeigen oder in den Ort zeichnen.
- Unter dem Nen Hithoel verdecken Berge den Anduin. Berge sind gemeinsam, hier hilft nur ein Wunsch mit Lage.
- Die Spinnweben sind gerade neu (`hires_webs.js`, gemeinsam). Dort ergänzen, nicht ersetzen.

Das ist nur der Anfang. Die eigene Suche ist der wichtigere Teil.

## Anregungen

Keine Pflichtliste. Auswählen, an den Quellen prüfen und vor allem eigene Ideen ergänzen. Vorher nachsehen, was es schon gibt.

| Gegend | Ideen |
|---|---|
| Nebelgebirge, Moria | Orkzeichen und Knochen an Stollen, Adlerfedern, Winkelband und Hämmer der Zwerge, die Fährte der Gefährten im Schnee, Wasserlilien und Holz am Westtor |
| Lothlórien | Elanor und Niphredil im Gras, Strickleitern, Lampen, Boote mit Paddeln, Mallornblätter auf dem Boden, das Becken der Galadriel |
| Tal des Anduin | Bienenkörbe, Holzarbeiten und Tierspuren bei Beorn, Kräuter und Käfer in Rhosgobel, Schilf, Pfeilspitzen und Schmuck auf den Schwertelfeldern |
| Düsterwald, Dol Guldur | Spinnfäden und Beutekokons, schwarze Falter, Ruß und Ketten in Dol Guldur, Fässer, Flöße und Festplätze der Waldelben |
| Erebor, Thal, Esgaroth | Spielzeugstände, Drachen und Glocken in Thal, Netze und Stege in Esgaroth, Schuppen und verbrannte Pfähle, Rabenplätze am Berg |
| Eisenberge, Graue Berge, Braune Lande, Ebenen | Erzloren, alte Drachenknochen, verbrannte Gartenmauern der Entfrauen, Lagerplätze der Ostlinge und Hirten |
