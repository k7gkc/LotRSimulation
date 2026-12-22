/**
 * Zeichen der Reisenden: Jede Figur hat ihren eigenen Umriss statt eines runden Siegels (Elbenblatt, Ring und
 * Klinge, Flügelhelm, Horn, Spitzhut, Kapuze ...). Karte und Legende benutzen dieselben Pfade. Die Zeichnung
 * liegt in einem Kasten von 32 × 32, Farben sind gedeckt und mit brauner Feder umrandet.
 */

const INK = "#3b2818";
const PARCHMENT = "#efe4c8";
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Je Teil: d = Pfad, fill = Fläche oder line = Strich mit Breite w, rot = Drehung um die Mitte, flat = ohne Kontur. */
const ICONS = {
  fellowship: [ // Blattspange aus Lórien
    { d: "M16 2.500C23 7 26.500 13.500 24.500 20C22.500 25 19 27 16 28C13 27 9.500 25 7.500 20C5.500 13.500 9 7 16 2.500Z", fill: "#7d9a5a" },
    { d: "M16 2.500C23 7 26.500 13.500 24.500 20C22.500 25 19 27 16 28Z", fill: "#5f7c47", flat: true },
    { d: "M16 7V31M16 13L11.500 10.500M16 13L20.500 10.500M16 18.500L10.500 15.500M16 18.500L21.500 15.500M16 24L11.500 21.500M16 24L20.500 21.500", line: "#e3dfc6", w: 1.2 },
  ],
  frodo_sam: [ // Der Ring vor Stich
    { d: "M16 0.800L18.300 4.500V21H13.700V4.500Z", fill: "#c3cbc8" },
    { d: "M16 0.800L18.300 4.500V21H16Z", fill: "#94a3a6", flat: true },
    { d: "M9.500 20.500C13 19.200 19 19.200 22.500 20.500L22 23C18.500 22 13.500 22 10 23Z", fill: "#a98a4b" },
    { d: "M14.600 22.500H17.400V28H14.600Z", fill: "#6d4b30" },
    { d: disc(16, 29.2, 1.8), fill: "#a98a4b" },
    { d: disc(16, 13, 9.2) + disc(16, 13, 6), fill: "#cba14a", hole: true },
    { d: "M9.300 9.200A7.700 7.700 0 0 1 15 5.400", line: "#f2dc9a", w: 1.3 },
  ],
  hunters: [ // Schwert und Axt gekreuzt
    { d: "M15 4H17V30.500H15Z", fill: "#7a5636", rot: -42 },
    { d: "M16.500 4.500C20 4.300 23.500 3.500 26 1.500C27.500 6 27.500 11 26 15.500C23.500 13.500 20 12.700 16.500 12.500Z", fill: "#8f9c9f", rot: -42 },
    { d: "M15.200 6L10.500 8.500L15.200 11Z", fill: "#8f9c9f", rot: -42 },
    { d: "M16 0L18.300 4V20H13.700V4Z", fill: "#d3d8d3", rot: 42 },
    { d: "M16 0L18.300 4V20H16Z", fill: "#9fb0b8", rot: 42, flat: true },
    { d: "M9.500 19.500H22.500V22H9.500Z", fill: "#5f7f9d", rot: 42 },
    { d: "M14.700 22H17.300V28.500H14.700Z", fill: "#4d4038", rot: 42 },
    { d: disc(16, 29.5, 1.8), fill: "#5f7f9d", rot: 42 },
  ],
  merry_pippin: [ // Zwei Krüge, die anstoßen
    { d: "M8.500 14.500C2.500 13 1.200 24 9.500 24.500", line: "#7a5636", w: 2.2, edge: true, rot: 10 },
    { d: "M7 11.500H17V28.500H8Z", fill: "#a97a48", rot: 10 },
    { d: "M13 11.500H17V28.500H13Z", fill: "#87592f", flat: true, rot: 10 },
    { d: "M7.300 16H17M7.700 24.500H17", line: "#d9b878", w: 1.3, rot: 10 },
    { d: "M6 12.500C4.500 9.500 7 7.500 9 8.500C10 5.800 14 5.800 15 8.200C17.800 7.800 19 10.800 17.300 12.500Z", fill: "#f1e8d0", rot: 10 },
    { d: "M23.500 14.500C29.500 13 30.800 24 22.500 24.500", line: "#6b4a30", w: 2.2, edge: true, rot: -10 },
    { d: "M15 11.500H25L24 28.500H15Z", fill: "#94673b", rot: -10 },
    { d: "M20.500 11.500H25L24 28.500H20.500Z", fill: "#744b29", flat: true, rot: -10 },
    { d: "M15 16H24.700M15 24.500H24.300", line: "#cfae70", w: 1.3, rot: -10 },
    { d: "M14.700 12.500C13 10.800 14.200 7.800 17 8.200C18 5.800 22 5.800 23 8.500C25 7.500 27.500 9.500 26 12.500Z", fill: "#e6dbbe", rot: -10 },
  ],
  pippin: [ // Schild der Turmwache mit dem Weißen Baum
    { d: "M5 3.500C9 4.500 13 4 16 2C19 4 23 4.500 27 3.500V15C27 23 22 28 16 31C10 28 5 23 5 15Z", fill: "#3f4950" },
    { d: "M16 2C19 4 23 4.500 27 3.500V15C27 23 22 28 16 31Z", fill: "#303940", flat: true },
    { d: "M16 26V14M16 19.500L10.500 15.500M16 19.500L21.500 15.500M16 15.500L12.500 11M16 15.500L19.500 11M12.800 17.200L9.800 18.500M19.200 17.200L22.200 18.500M13 26.500C15 25 17 25 19 26.500", line: "#e9e4d2", w: 1.3 },
    { d: disc(16, 8.2, 0.9) + disc(11.6, 8.8, 0.8) + disc(20.4, 8.8, 0.8) + disc(9, 12.6, 0.7) + disc(23, 12.6, 0.7), fill: "#e9e4d2", flat: true },
  ],
  merry: [ // Rundschild der Mark mit Sonnenrad, dahinter das Schwert
    { d: "M15 0.500L16.800 3V31H13.200V3Z", fill: "#b9c0bb", rot: 42 },
    { d: "M9.500 26.500H20.500V28.300H9.500Z", fill: "#b08a45", rot: 42 },
    { d: disc(16, 16, 10.6), fill: "#b08a45" },
    { d: disc(16, 16, 8.7), fill: "#5f7a4b", flat: true },
    { d: "M16 7.300A8.700 8.700 0 0 1 16 24.700Z", fill: "#4d6640", flat: true },
    { d: "M16 9V23M9 16H23M11.050 11.050L20.950 20.950M20.950 11.050L11.050 20.950", line: "#dcc07a", w: 1.2 },
    { d: disc(16, 16, 3), fill: "#dcc07a" },
  ],
  gandalf: [ // Spitzhut
    { d: "M20 1.500C22.500 2.500 22 5 20 5.500C21.500 10.500 23 16 24.500 21.500H8C11 14.500 15 7 20 1.500Z", fill: "#e8e4d6" },
    { d: "M20 1.500C22.500 2.500 22 5 20 5.500C21.500 10.500 23 16 24.500 21.500H17.500C18.500 14.500 18.500 8 20 1.500Z", fill: "#bfc0ba", flat: true },
    { d: "M1.500 23.500C6.500 19 25.500 19 30.500 23.500C27 29 5 29 1.500 23.500Z", fill: "#dcd8c8" },
    { d: "M8.600 20.500C13 22 19.500 22 24.300 20.500", line: "#8b8f93", w: 2 },
  ],
  black_riders: [ // Kapuze ohne Gesicht
    { d: "M15.500 1.500C22.500 2.500 26 9 26 17C26.500 22.500 28.500 26.500 30.500 30L25 28.500L21.500 30.500L16 29L10.500 30.500L7 28.500L1.500 30C3.500 26.500 5.500 22.500 6 17C6 9 9 3 15.500 1.500Z", fill: "#4a4249" },
    { d: "M15.500 1.500C22.500 2.500 26 9 26 17C26.500 22.500 28.500 26.500 30.500 30L25 28.500L21.500 30.500L19 29.800C23 21 22.500 9 15.500 1.500Z", fill: "#363037", flat: true },
    { d: "M16 7.500C20.500 9 21.800 14 20.500 19.500C19 23.500 13 23.500 11.500 19.500C10.200 14 11.500 9 16 7.500Z", fill: "#17121a" },
    { d: disc(14, 15, 0.9) + disc(18.2, 15, 0.9), fill: "#b0543f", flat: true },
  ],
  witch_king: [ // Hohe Eisenkrone, schmale Zacken
    { d: "M6.500 24.500L3.200 9L8.700 19.500L8.900 4.500L12.700 18L16 0.500L19.300 18L23.100 4.500L23.300 19.500L28.800 9L25.500 24.500Z", fill: "#82868c" },
    { d: "M16 0.500L19.300 18L23.100 4.500L23.300 19.500L28.800 9L25.500 24.500H16Z", fill: "#5f636b", flat: true },
    { d: "M6 23.500C12 26 20 26 26 23.500L25.300 29.500C19.500 31.700 12.500 31.700 6.700 29.500Z", fill: "#6b6f76" },
    { d: "M9 27.200C13.500 28.700 18.500 28.700 23 27.200", line: "#2a262c", w: 1 },
  ],
  gollum: [ // Augen im Dunkeln
    { d: "M16 6C23 6 26.500 9.500 27 13L31.500 9.500L28.300 19.500C26.500 25.500 21 29 16 29C11 29 5.500 25.500 3.700 19.500L0.500 9.500L5 13C5.500 9.500 9 6 16 6Z", fill: "#8d9176" },
    { d: "M16 6C23 6 26.500 9.500 27 13L31.500 9.500L28.300 19.500C26.500 25.500 21 29 16 29C22 22 21 12 16 6Z", fill: "#727760", flat: true },
    { d: disc(10.8, 16, 4), fill: "#ece6b4" },
    { d: disc(21.2, 16, 4), fill: "#ece6b4" },
    { d: disc(11.4, 16.4, 1.6) + disc(20.6, 16.4, 1.6), fill: "#23302a", flat: true },
    { d: "M6.300 14.500C7.500 11.300 12 10.900 14.800 13.700L14.600 15.200C12 13.800 9 13.700 6.300 14.500Z M25.700 14.500C24.500 11.300 20 10.900 17.200 13.700L17.400 15.200C20 13.800 23 13.700 25.700 14.500Z", fill: "#6a6f58", flat: true },
    { d: "M12.800 25.300C14.500 23.300 17.500 23.300 19.200 25.300M9.500 21.800C10.300 22.500 11.500 22.700 12.300 22.500M22.500 21.800C21.700 22.500 20.500 22.700 19.700 22.500", line: INK, w: 1 },
  ],
  uruk_hai: [ // Schild mit der Weißen Hand
    { d: "M5 4L10 5.500L16 1.500L22 5.500L27 4L27.500 19L22 24.500V28L16 31L10 28V24.500L4.500 19Z", fill: "#4b423d" },
    { d: "M16 1.500L22 5.500L27 4L27.500 19L22 24.500V28L16 31Z", fill: "#393230", flat: true },
    { d: "M12.300 16H19.800V21C19.800 25.500 12.300 25.500 12.300 21Z", fill: "#e9e2cf", flat: true },
    { d: "M13.200 17V10.500M15.300 17V8.500M17.300 17V8.500M19.100 17V10.500M12.800 21.500L9.500 17", line: "#e9e2cf", w: 1.7 },
  ],
  morgul_host: [ // Banner von Minas Morgul
    { d: "M4.500 1H7V31H4.500Z", fill: "#54443c" },
    { d: "M7 3.500H28L26.500 13L28 25L22.500 20.500L17.500 27.500L12.500 21L7 25.500Z", fill: "#4d5a50" },
    { d: "M17.500 3.500H28L26.500 13L28 25L22.500 20.500L17.500 27.500Z", fill: "#3b463f", flat: true },
    { d: "M20.500 7A6 6 0 1 0 20.500 17.500A7 7 0 0 1 20.500 7Z", fill: "#cbd9b4", flat: true },
  ],
  corsair_black: [ // Schiff mit schwarzem Segel
    { d: "M14.200 1.500H16V22H14.200Z", fill: "#6d4b30" },
    { d: "M16.500 3C24 6.500 26.500 12.500 25 18H16.500Z", fill: "#41393b" },
    { d: "M13.500 6C8.500 9 6 13.500 6 18H13.500Z", fill: "#544a4a" },
    { d: "M1.500 19.500C10 21.500 22 21.500 30.500 17.500C29.500 24.500 26 28.500 20.500 28.500H10.500C5.500 28.500 2.500 25 1.500 19.500Z", fill: "#8a5f41" },
    { d: "M3.500 24C11 25.500 21 25.500 28.500 23", line: "#c59a62", w: 1.2 },
  ],
  fallen_boromir: [ // geborstenes Horn
    { d: "M3.500 3.500C3.500 11 6 17.500 11 22.500L10.500 18.500L14.500 19L12.500 15C10 11.500 8.200 8 7 1.500Z", fill: "#b9aa8a" },
    { d: "M15.500 26C18.500 28 22 29.300 26.500 30C29 28 30 24 29 21C24.500 20.800 21 19.800 18 18L18.500 21.800L14.800 21.800Z", fill: "#a39374" },
    { d: "M4.600 9L8.800 6.800M22 28.800L23.500 20.500", line: "#e6dab8", w: 1.4 },
  ],
  fallen_gandalf: [ // zerbrochener Stab
    { d: "M13.200 31L15 17.500L16.600 19.500L18.300 17.500L16.500 31Z", fill: "#9c8a72" },
    { d: "M12.500 15.500L14.200 13.500L16.300 15L18 8.500C21.500 8.500 23.500 5.500 21.500 3C19.500 0.500 14.500 1 13.500 4.500C15.500 3 18.500 3.500 18.500 5C18.500 6.800 15.500 6 14.500 8Z", fill: "#b7a78c", rot: -14 },
    { d: disc(8, 25, 1) + disc(24, 22, 1.1) + disc(22.500, 27, 0.8), fill: "#b7a78c" },
  ],
  faramir: [ // Bogen der Waldläufer
    { d: "M9 2V30", line: "#e4dcc0", w: 1 },
    { d: "M9 2C12 4 13 6 15.500 7.500C21 11.500 21 20.500 15.500 24.500C13 26 12 28 9 30", line: "#7c5a38", w: 3, edge: true },
    { d: "M2.500 15.200H26V16.800H2.500Z", fill: "#a98a5c" },
    { d: "M25 12.300L31.500 16L25 19.700Z", fill: "#9aa6a5" },
    { d: "M1 12.500L6 15V17L1 19.500L2.500 16Z", fill: "#5f7c4f" },
  ],
  rohan_riders: [ // Pferdekopf der Mark
    { d: "M8.500 30.500C10 25 9.500 21.500 8 20L4.500 21C2.500 19.500 2 17.500 3 15.500C6 12.500 7 8.500 11.500 6.500L12.500 1.500L16 5.500C24 6.500 28 14.500 27.500 30.500Z", fill: "#e6dabb" },
    { d: "M12.500 1.500L16 5.500C24 6.500 28 14.500 27.500 30.500H21C23.500 22 20.500 13 14 8Z", fill: "#b98d48" },
    { d: "M18.500 10.500C22.500 15 24 22 23.500 30", line: "#e0be7a", w: 1.1 },
    { d: disc(10.8, 11.8, 1) + disc(5, 17, 0.7), fill: INK, flat: true },
  ],
  rohan_eomer: [ // Speer mit grünem Wimpel
    { d: "M7.700 8H10V31.500H7.700Z", fill: "#7c5a38" },
    { d: "M8.850 0L12.200 5.500L8.850 10.500L5.500 5.500Z", fill: "#c3cbc8" },
    { d: "M10 10.500L30.500 13L23.500 17.500L30.500 23.500L10 24Z", fill: "#64854f" },
    { d: "M10 17.300L23.500 17.500L30.500 23.500L10 24Z", fill: "#4d6c3f", flat: true },
    { d: disc(15.8, 17.2, 3.2), fill: "#dcbd6c", flat: true },
  ],
};
ICONS.corsair_gondor = ICONS.corsair_black.map((p) => (
  { ...p, fill: { "#41393b": "#e8e3d2", "#544a4a": "#cfd3cf" }[p.fill] || p.fill }
));

const pathOf = (p) => {
  const path = new Path2D(p.d);
  if (!p.rot) return path;
  const turned = new Path2D();
  turned.addPath(path, new DOMMatrix().translate(16, 16).rotate(p.rot).translate(-16, -16));
  return turned;
};

const DRAW_RATIO = 4;
const BOX = 36; // etwas Rand für die Umrisse
export const TOKEN_HALF = 16;

/** Trägt alle Zeichen als Bilder "seal_*" in die Karte ein (nach jedem Stilwechsel neu). */
export function addTokenImages(map, style) {
  const px = BOX * DRAW_RATIO;
  for (const [name, parts] of Object.entries(ICONS)) {
    const id = `seal_${name}`;
    if (map.hasImage(id)) map.removeImage(id);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(DRAW_RATIO, 0, 0, DRAW_RATIO, 2 * DRAW_RATIO, 2 * DRAW_RATIO);
    ctx.lineJoin = ctx.lineCap = "round";
    const list = parts.map((p) => ({ ...p, path: pathOf(p) }));
    // Saum aus Pergament, dann die Feder, dann die Flächen
    for (const [color, extra, alpha] of [[style === "nacht" ? "#d8c79c" : PARCHMENT, 3.6, 0.85], [INK, 1.9, 1]]) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      for (const p of list) if (p.fill && !p.flat || p.edge) { ctx.lineWidth = (p.w || 0) + extra; ctx.stroke(p.path); }
    }
    for (const p of list) {
      if (p.fill) {
        if (!p.flat) { ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(p.path); }
        ctx.fillStyle = p.fill;
        ctx.fill(p.path, p.hole ? "evenodd" : "nonzero");
      } else {
        ctx.strokeStyle = p.line;
        ctx.lineWidth = p.w;
        ctx.stroke(p.path);
      }
    }
    if (style === "nacht") { // im Nachtstil etwas zurücknehmen
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(20, 24, 38, 0.2)";
      ctx.fillRect(-2, -2, BOX, BOX);
    }
    map.addImage(id, ctx.getImageData(0, 0, px, px), { pixelRatio: DRAW_RATIO });
  }
}

/** Dieselbe Zeichnung als SVG für Legende und Listen. */
export function tokenSvg(name, size) {
  const parts = ICONS[name];
  if (!parts) return "";
  const body = parts.map((p) => {
    const turn = p.rot ? ` transform="rotate(${p.rot} 16 16)"` : "";
    if (!p.fill) {
      const edge = p.edge ? `<path d="${p.d}" fill="none" stroke="${INK}" stroke-width="${p.w + 1.9}"${turn}/>` : "";
      return `${edge}<path d="${p.d}" fill="none" stroke="${p.line}" stroke-width="${p.w}"${turn}/>`;
    }
    const line = p.flat ? "" : ` stroke="${INK}" stroke-width="1.7" paint-order="stroke"`;
    return `<path d="${p.d}" fill="${p.fill}"${p.hole ? ' fill-rule="evenodd"' : ""}${line}${turn}/>`;
  }).join("");
  return `<svg viewBox="-1 -1 34 34" width="${size}" height="${size}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
}

/** Welche Zeichnung zu welcher Gruppe gehört (Spurname oder Kennung aus "Weitere Wege"). */
export const TOKEN_OF = Object.freeze({
  "The Fellowship": "fellowship",
  "Frodo & Sam": "frodo_sam",
  "Aragorn, Legolas & Gimli": "hunters",
  Pippin: "pippin",
  Merry: "merry",
  "Gandalf the White": "gandalf",
  black_riders: "black_riders",
  witch_king: "witch_king",
  gollum: "gollum",
  uruk_hai: "uruk_hai",
  morgul_host: "morgul_host",
  corsair_fleet: "corsair_black",
  faramir: "faramir",
  theoden_eowyn: "rohan_riders",
  eomer: "rohan_eomer",
});

/** Zeichnung einer Gruppe am Tag `day`: Merry und Pippin teilen sich eine, bis sich ihre Wege trennen. */
export function tokenOf(track, day) {
  return track.name === "Pippin" && day < (track.label_stages?.[1]?.day ?? 165) ? "merry_pippin" : TOKEN_OF[track.name] || "fellowship";
}
