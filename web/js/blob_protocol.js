/**
 * Läuft in den Hintergrund-Prozessen von MapLibre (map_engine.js lädt es dort hinein). Adressen mit "blob:" hält MapLibre
 * für fremd und lässt sie vom Haupt-Prozess holen: Nach jeder Drehung läse der mehrere Megabyte Bäche ein und das Bild
 * stünde eine Viertelsekunde. So holt sie jeder Hintergrund-Prozess selbst.
 */
for (const scheme of ["blob:http", "blob:https"]) {
  self.addProtocol(scheme, async ({ url }, abort) => {
    const res = await fetch(url, { signal: abort?.signal });
    return { data: await res.json() };
  });
}
