/**
 * Baut die Körper der Orte (solid_worker.js), damit das Bild dabei nicht stockt. Beim ersten Blick auf die Karte sind es rund
 * 180 Modelle aus Millionen einzelner Zahlen. Dieser Speicher gehört dem Hintergrund-Prozess: solid_layer.js beendet ihn, sobald
 * nichts mehr fehlt, und bekommt so alles zurück. Im Hauptprozess blieben mehrere hundert Megabyte liegen.
 *
 * Eingang: { i, kind } Nummer in SOLIDS, "full" oder "plain"
 * Ausgang: { verts } | { error }
 */

import { SOLIDS } from "./solid_layer.js";

onmessage = async ({ data: { i, kind } }) => {
  try {
    const o = SOLIDS[i], { [o.make]: make } = await o.load(), verts = make(kind === "plain").build(o.scale, [...o.at, 0]);
    postMessage({ verts }, [verts.buffer]);
  } catch (e) {
    postMessage({ error: String(e?.stack || e) });
  }
};
