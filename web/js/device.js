/**
 * Geräteklasse (device.js). Safari auf dem iPhone beendet eine Seite, die zu viel Speicher belegt, viel früher als auf iPad
 * oder Mac. Deshalb bekommt das Handy eine eigene Stufe: dieselbe Karte, nur gröber, wo man es dort kaum sieht.
 * In Hintergrund-Prozessen gibt es kein Fenster, dort muss der Aufrufer PHONE mitschicken.
 */
const page = typeof window !== "undefined" && typeof window.matchMedia === "function";
/** Finger statt Maus: iPhone und iPad. */
export const TOUCH = page && window.matchMedia("(pointer: coarse)").matches;
/** Nur das Handy. Die kürzere Seite zählt, damit Hoch- und Querformat gleich gelten. */
export const PHONE = TOUCH && Math.min(window.screen?.width ?? 9999, window.screen?.height ?? 9999) < 600;

/** Safari achtet nicht auf user-scalable=no. Ohne dies vergrößern zwei Finger auf der Leiste die ganze Seite samt Bedienung. */
export function holdPageSize() {
  if (!TOUCH) return;
  for (const type of ["gesturestart", "gesturechange"]) document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
  document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
}
