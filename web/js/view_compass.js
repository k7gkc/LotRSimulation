/**
 * Kompass (view_compass.js): dreht die Karte in Schritten von 45 Grad. Die Nadel zeigt nach Norden, ein Klick darauf stellt
 * den gewohnten Blick wieder her. Frei dreht und neigt man mit der Maus (rechte Taste halten und ziehen)
 * oder mit zwei Fingern.
 */

import { appState, bus, EV } from "./bus.js";
import { facing } from "./view_dir.js";

const TEXT = {
  de: { left: "Blickrichtung nach links drehen (Q)", right: "Blickrichtung nach rechts drehen (E)", north: "Wieder von oben nach Norden schauen (N). Frei drehen und neigen: rechte Maustaste halten und ziehen", look: "Blick nach" },
  en: { left: "Turn the view left (Q)", right: "Turn the view right (E)", north: "Face north from above again (N). Turn and tilt freely: hold the right mouse button and drag", look: "Facing" },
};

export function initViewCompass(map) {
  const pill = document.getElementById("map-zoom-pill");
  if (!pill) return;
  const box = document.createElement("div"), button = (cls, html, run) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls; b.innerHTML = html;
    b.addEventListener("click", run);
    box.append(b);
    return b;
  };
  box.id = "view-compass";
  box.setAttribute("role", "group");
  let run = 0; // laufende Drehung während einer Kamerafahrt
  const to = (bearing, pitch = map.getPitch()) => {
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900, mine = ++run;
    if (!appState.followActive) { map.easeTo({ bearing, pitch, duration, essential: true }); return; }
    // Die Kamera folgt gerade und bräche easeTo ab. Dann dreht sich nur der Blick, die Fahrt läuft weiter
    const from = map.getBearing(), way = ((bearing - from + 540) % 360 + 360) % 360 - 180, lean = map.getPitch(), start = performance.now();
    const turn = () => {
      if (mine !== run) return;
      const t = Math.min(1, (performance.now() - start) / Math.max(1, duration)), u = t * t * (3 - 2 * t);
      map.transform.bearing = from + way * u;
      map.transform.pitch = lean + (pitch - lean) * u;
      map.triggerRepaint();
      map.fire("rotate");
      if (t < 1) requestAnimationFrame(turn); else { goal = null; map.fire("rotateend"); }
    };
    turn();
  };
  let goal = null; // Ziel der laufenden Drehung, damit zwei schnelle Klicks zwei Schritte sind
  const step = (n) => { goal = (Math.round((goal ?? map.getBearing()) / 45) + n) * 45; to(goal); };
  const left = button("pill-z-btn", "↺", () => step(-1));
  const north = button("pill-z-btn view-needle", '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M10 1 13.4 10H6.6Z" fill="#a8321f"/><path d="M10 19 6.6 10h6.8Z" fill="currentColor" opacity=".45"/></svg>', () => { goal = null; to(0, 0); });
  const right = button("pill-z-btn", "↻", () => step(1));
  pill.before(box);
  const show = () => {
    const lang = appState.lang === "en" ? "en" : "de", t = TEXT[lang], b = map.getBearing();
    north.firstChild.style.transform = `rotateX(${map.getPitch()}deg) rotate(${-b}deg)`;
    box.setAttribute("aria-label", `${t.look} ${facing(b, lang)}`); // für Vorlesehilfen
    for (const [el, text] of [[left, t.left], [right, t.right], [north, t.north]]) { el.title = text; el.setAttribute("aria-label", text); }
  };
  map.on("rotate", show);
  map.on("pitch", show);
  map.on("moveend", () => { if (!appState.followActive) goal = null; });
  bus.on(EV.LANG_CHANGE, show);
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === "q") step(-1); else if (k === "e") step(1); else if (k === "n") { goal = null; to(0, 0); }
  });
  show();
  // Sitzt immer über der Zoom-Leiste, die je nach Gerät woanders liegt
  const scale = document.getElementById("scale-bar"), sit = () => {
    if (!pill.offsetParent) return;
    box.style.left = `${pill.offsetLeft}px`;
    const place = (over) => { box.style.bottom = `${pill.offsetParent.clientHeight - over + 5}px`; };
    place(pill.offsetTop);
    // Auf dem Telefon steht dort schon der Maßstab: dann eine Zeile höher
    const a = box.getBoundingClientRect(), b = scale?.getBoundingClientRect();
    if (b?.width && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) place(pill.offsetTop - (pill.getBoundingClientRect().top - b.top));
  };
  const watch = new ResizeObserver(sit);
  watch.observe(pill);
  if (scale) watch.observe(scale);
  window.addEventListener("resize", sit);
  sit();
}
