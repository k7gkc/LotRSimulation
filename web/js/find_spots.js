/**
 * Wo die Fundstücke auf der High-Res-Karte liegen (find_spots.js). world_data.json kennt nur grobe Punkte aus der alten Karte. Seit
 * die Orte als Körper dastehen, fällt auf, wenn ein Punkt einen halben Fingerbreit neben seinem Ort liegt. Hier stehen die Plätze
 * daneben, in Daten-Pixeln, immer knapp neben dem Bild, damit es frei bleibt. Schauplätze des Films sind nicht dabei.
 */
const SPOTS = Object.freeze({
  three_farthing_stone: [3024.5, 1036.2], green_dragon_bywater: [3015.6, 1046.4], bucklebury_ferry: [3079, 1091], old_man_willow: [3115, 1092.2], // Auenland und Alter Wald
  last_bridge_mitheithel: [3498, 1051.4], goblin_town_caves: [3811, 991.5], // Nebelgebirge
  mirrormere: [3716.4, 1324], durins_stone: [3737.8, 1325.2], cerin_amroth: [3804.6, 1304.4], // Schattenbachtal und Lórien
  the_carrock: [3958.4, 996.6], beorns_house: [3989.6, 1023.4], sarn_gebir_rapids: [4028, 1554.4], // Anduin
  glittering_caves: [3571.6, 1649.6], cormallen_field: [4146, 1806.4], crossroads_ithilien: [4173.6, 1876.4], sammath_naur: [4309, 1800], // Süden
});

/** Rückt die Fundstücke an ihren Platz. fixed: Der Punkt weicht keinem Ortsbild mehr aus (besidePlace in map_styles.js). */
export function placeFindSpots(world) {
  for (const f of world?.fundstuecke?.items ?? []) if (SPOTS[f.id]) { [f.x, f.y] = SPOTS[f.id]; f.fixed = true; }
}
