# Ausbaustufe: 3D-Karte

**Stand:** Idee, noch nicht begonnen. Start erst, wenn Elemente, Regionen und Zeichenstile fertig sind.

## Vorbilder

- [Karte von LotrProject](https://lotrproject.com/map/): schräge 3D-Ansicht mit Dunst zum Horizont, Kompass, Umschalter zwischen 3D und gezeichneter Karte.
- Karte von Josh Puckett: Detailtiefe und ruhiger, gezeichneter Look. Sie ist schon Vorbild der flachen Karte.

Beide sind Anregung für Wirkung und Bedienung. Bilder, Daten oder Code werden nicht übernommen.

## Was schon da ist

- MapLibre GL kann die Karte neigen und drehen und ein Gelände aus Höhenkacheln anzeigen.
- Der Import liest die Höhenkarte (`tools/karte_import.py`, `heightmap.npy`). Sie bleibt wie alle Mod-Daten im lokalen Cache.
- Alle Zeichnungen sind Vektoren mit bekanntem Fußpunkt. Sie lassen sich als aufrecht stehende Bilder ins Gelände stellen.

## Was dafür nötig wäre

1. Höhenkacheln aus der Höhenkarte erzeugen und das Gelände leicht überhöhen.
2. `hires_layer.js` von flacher auf räumliche Ansicht umstellen: Zeichnungen stehen am Fußpunkt auf dem Gelände und drehen sich zur Kamera.
3. Gebirge entscheiden: gezeichnete Gipfel behalten oder durch das Gelände ersetzen. Beides zusammen doppelt sich.
4. `overlay_fx.js` und die Schrift umrechnen, sie gehen heute von einer senkrechten Ansicht aus.
5. Neigung begrenzen, Dunst am Horizont, Leistung auf iPad prüfen.

## Reihenfolge

Zuerst ein kleiner Versuch mit einer Gegend (Minas Tirith und Weißes Gebirge) und beiden Varianten für die Berge. Danach entscheiden. Die flache Karte bleibt als eigene Ansicht erhalten.
