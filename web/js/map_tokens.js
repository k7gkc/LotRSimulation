/**
 * Zeichen der Reisenden: Jede Figur hat ihren eigenen Umriss statt eines runden Siegels (Elbenblatt, Ring und
 * Klinge, Flügelhelm, Horn, Spitzhut, Kapuze ...). Karte und Legende benutzen dieselben Pfade. Die Zeichnung
 * liegt in einem Kasten von 32 × 32, Farben sind gedeckt und mit brauner Feder umrandet.
 */

const INK = "#3b2818";
const PARCHMENT = "#efe4c8";
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Geschlossener weicher Umriss, doppelte Punkte bleiben eine Spitze. */
const soft = (pts) => {
  const mid = ([a, b], [c, d]) => `${((a + c) / 2).toFixed(2)} ${((b + d) / 2).toFixed(2)}`;
  return `M${mid(pts[pts.length - 1], pts[0])}${pts.map((p, i) => `Q${p[0]} ${p[1]} ${mid(p, pts[(i + 1) % pts.length])}`).join("")}Z`;
};

/** Je Teil: d = Pfad, fill = Fläche oder line = Strich mit Breite w, rot = Drehung um die Mitte, flat = ohne Kontur, fine = dünne Feder. */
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
  merry_pippin: [ // Die beiden Klingen aus dem Hügelgrab, davor die Blattspange aus Lórien
    { d: "M16 -1C18.400 3.500 19.300 8 18 13L17.700 19H14.300L14 13C12.700 8 13.600 3.500 16 -1Z", fill: "#cdd2cc", rot: -46, fine: true },
    { d: "M16 -1C18.400 3.500 19.300 8 18 13L17.700 19H16Z", fill: "#98a4a8", rot: -46, flat: true },
    { d: "M16 5L16.900 8L16 11L15.100 8ZM16 12L16.700 14.500L16 17L15.300 14.500Z", fill: "#a4513c", rot: -46, flat: true },
    { d: "M10.800 18.600C13 19.800 19 19.800 21.200 18.600L21.600 21C19 22.300 13 22.300 10.400 21Z", fill: "#c39a48", rot: -46, fine: true },
    { d: "M14.600 21.800H17.400L17 28.500H15Z", fill: "#5b3d2c", rot: -46, fine: true },
    { d: disc(16, 29.800, 1.900), fill: "#c39a48", rot: -46, fine: true },
    { d: "M16 -1C18.400 3.500 19.300 8 18 13L17.700 19H14.300L14 13C12.700 8 13.600 3.500 16 -1Z", fill: "#cdd2cc", rot: 46, fine: true },
    { d: "M16 -1C18.400 3.500 19.300 8 18 13L17.700 19H16Z", fill: "#98a4a8", rot: 46, flat: true },
    { d: "M16 5L16.900 8L16 11L15.100 8ZM16 12L16.700 14.500L16 17L15.300 14.500Z", fill: "#a4513c", rot: 46, flat: true },
    { d: "M10.800 18.600C13 19.800 19 19.800 21.200 18.600L21.600 21C19 22.300 13 22.300 10.400 21Z", fill: "#c39a48", rot: 46, fine: true },
    { d: "M14.600 21.800H17.400L17 28.500H15Z", fill: "#5b3d2c", rot: 46, fine: true },
    { d: disc(16, 29.800, 1.900), fill: "#c39a48", rot: 46, fine: true },
    { d: "M16 4.500C22 8.500 24.500 14 22.500 19.500C21.300 23 18.800 25.300 16 27C13.200 25.300 10.700 23 9.500 19.500C7.500 14 10 8.500 16 4.500Z", fill: "#5f8a52" },
    { d: "M16 4.500C22 8.500 24.500 14 22.500 19.500C21.300 23 18.800 25.300 16 27Z", fill: "#43693f", flat: true },
    { d: "M16 7V30.500M16 12.500L20 10.500M16 12.500L12 10.500M16 17L21.300 14.300M16 17L10.700 14.300M16 21.500L20.500 19M16 21.500L11.500 19", line: "#dfe4d3", w: 0.95 },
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
  black_riders: [ // Ringgeist im Galopp: schmaler Reiter, zerfetzter Mantel im Wind, unter der Kapuze nichts
    { d: soft([[5.6, 16.4], [2.2, 18], [0.6, 21], [0.4, 25], [2.2, 21.8], [4.2, 20], [6, 19.4]]), fill: "#211d22", fine: true },
    { d: soft([[25.1, 5.6], [25.1, 5.6], [25.9, 7.4], [27, 9], [29.900, 13], [29.700, 14.7], [28.2, 15], [26.4, 13.4], [25, 13.6], [24.2, 16], [23.7, 18.8], [25, 20], [27.900, 19.700], [28.200, 20.700], [27, 23.300], [27.300, 25.300], [27.300, 25.300], [25.500, 24.800], [25.500, 24.800], [26.400, 21.600], [23.600, 22.400], [21.900, 23], [21.700, 26.200], [21.800, 29.200], [23.400, 31], [23.400, 31], [20.900, 31], [20.900, 31], [20.700, 29], [20.700, 26.200], [19.400, 22.800], [15.500, 23.300], [12.200, 21.900], [11.800, 23.700], [9.300, 26], [9.900, 29], [11.500, 31], [11.500, 31], [9, 31], [9, 31], [8.700, 29], [7.900, 25.900], [8.300, 22.800], [6.600, 24.500], [4.200, 26.300], [3.700, 29], [5, 31], [5, 31], [2.500, 31], [2.500, 31], [2.500, 28.800], [3, 25.500], [5.400, 21.700], [5, 18], [7.600, 15.500], [13, 15.600], [18.600, 14.200], [21.800, 9.800], [24.200, 7.600]]), fill: "#2c272d", fine: true },
    { d: "M24.300 8.500C22.300 10.300 21.300 12.800 19.600 14.900M26.900 10.300L27.700 11.500M8 17.500C6.800 19 7 21 7.800 22.300", line: "#7d747c", w: 0.45 },
    { d: "M22.200 11.900L28.600 0.300L22.900 12.300Z", fill: "#cfd5d0", fine: true },
    { d: soft([[16.900, 2.200], [19.700, 0.700], [19.700, 0.700], [20.900, 2.900], [21.900, 5.400], [20.300, 7.200], [21.700, 8.900], [23.300, 11.100], [22.600, 12.400], [20.300, 11.600], [20, 14.200], [20.800, 18], [21.900, 21], [19.900, 21.600], [17.900, 19.200], [15.300, 21.900], [15.300, 21.900], [14.300, 18.800], [11, 21.700], [11, 21.700], [10.700, 17.600], [6.200, 19.600], [6.200, 19.600], [7.600, 16], [1.600, 16.700], [1.600, 16.700], [5.400, 13.500], [0.200, 11.800], [0.200, 11.800], [6.800, 11.300], [11.200, 9.200], [14.600, 6.700], [15.700, 3.600]]), fill: "#494149", fine: true },
    { d: soft([[19.700, 2], [20.800, 3.600], [21.200, 5.400], [19.700, 6.900], [18.500, 5.400], [18.700, 3.400]]), fill: "#0c090e", flat: true },
    { d: "M16.300 7.500C13.500 10.500 9.500 12.700 4.200 12.400M17 8.700C15 12.200 11.800 14.700 7.200 15.300M18 9.500C17.300 13 15.500 15.700 12.300 18M19 10.500C18.800 13.500 18.300 16 16.700 18.500M17.300 3.200C16.700 4.500 16.500 5.500 16.700 6.600", line: "#8a808a", w: 0.45 },
  ],
  witch_king: [ // Eisenhelm mit hohen Zacken, darunter kein Gesicht, nur der Mantel hält die Gestalt
    { d: "M11 14.500C9.200 19.500 7 23 2.800 26.200L5 26.800L3 31L8.800 29.200L11.800 31.700L16 29.600L20.200 31.700L23.200 29.200L29 31L27 26.800L29.200 26.200C25 23 22.800 19.500 21 14.500Z", fill: "#3b343b", fine: true },
    { d: "M21 14.500C22.800 19.500 25 23 29.200 26.200L27 26.800L29 31L23.200 29.200L20.200 31.700L16 29.600V26Z", fill: "#292329", flat: true },
    { d: "M10.300 19.500C9 23.500 7.200 26.300 5.200 28.700M11.600 22C11 25.500 10 28 8.900 29M13.600 24.800C13.300 27.500 12.700 29.300 11.900 31M21.700 19.500C23 23.500 24.800 26.300 26.800 28.700M20.400 22C21 25.500 22 28 23.100 29M18.400 24.800C18.700 27.500 19.300 29.300 20.100 31", line: "#847a83", w: 0.45 },
    { d: "M11.200 13H20.800C21.400 18.500 19.600 23.500 16 28C12.400 23.500 10.600 18.500 11.200 13Z", fill: "#0b080d", fine: true },
    { d: "M10.400 13.400H12.900C12.600 17.500 13.300 21.200 15.300 26.200C11.900 23 9.800 18.700 10.400 13.400Z", fill: "#8f9598", fine: true },
    { d: "M21.600 13.400H19.100C19.400 17.500 18.700 21.200 16.700 26.200C20.100 23 22.200 18.700 21.600 13.400Z", fill: "#666b71", fine: true },
    { d: "M15.300 13H16.700L16.200 20H15.800Z", fill: "#7d8387", fine: true },
    { d: "M10 14.4C9.6 12.6 8 11.2 5.4 9.6C7.8 9.9 9.5 10.5 10.7 11.4C10.5 9 9.7 6.6 8.2 3.9C10.7 5.9 12.1 8.2 12.7 10.4C13.1 7.6 12.9 4.9 12.2 1.4C14.1 3.9 14.7 6.6 15 9.2C15.3 6 15.6 2.6 16 -0.600C16.4 2.6 16.7 6 17 9.2C17.3 6.6 17.9 3.9 19.8 1.4C19.1 4.9 18.9 7.6 19.3 10.4C19.9 8.2 21.3 5.9 23.8 3.9C22.3 6.6 21.5 9 21.3 11.4C22.5 10.5 24.2 9.9 26.6 9.6C24 11.2 22.4 12.6 22 14.4Q16 12.500 10 14.400Z", fill: "#969ca0", fine: true },
    { d: "M16 -0.600C16.4 2.6 16.7 6 17 9.2C17.3 6.6 17.9 3.9 19.8 1.4C19.1 4.9 18.9 7.6 19.3 10.4C19.9 8.2 21.3 5.9 23.8 3.9C22.3 6.6 21.5 9 21.3 11.4C22.5 10.5 24.2 9.9 26.6 9.6C24 11.2 22.4 12.6 22 14.4Q19 13.400 16 13.400Z", fill: "#666b71", flat: true },
    { d: "M10.700 12.900C14 11.500 18 11.500 21.300 12.900M13.500 10.800L13.100 6.500M18.500 10.800L18.900 6.500M16 10.500V4M10.900 10.500L10.100 8", line: "#2f3136", w: 0.45 },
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

/** Malt eine Zeichnung aus Teilen: Saum aus Pergament, dann die Feder, dann die Flächen. seam und ink sind Strichbreiten. */
export function paintParts(ctx, parts, style, { seam = 3.6, ink = 1.9, dim = true } = {}) {
  ctx.lineJoin = ctx.lineCap = "round";
  const list = parts.map((p) => ({ ...p, path: pathOf(p) }));
  for (const [color, extra, alpha] of [[style === "nacht" ? "#d8c79c" : PARCHMENT, seam, 0.85], [INK, ink, 1]]) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    for (const p of list) if (p.fill && !p.flat || p.edge) { ctx.lineWidth = (p.w || 0) + (p.fine ? extra * 0.62 : extra); ctx.stroke(p.path); }
  }
  for (const p of list) {
    if (p.fill) {
      if (!p.flat) { ctx.strokeStyle = INK; ctx.lineWidth = p.fine ? 0.6 : 1.5; ctx.stroke(p.path); }
      ctx.fillStyle = p.fill;
      ctx.fill(p.path, p.hole ? "evenodd" : "nonzero");
    } else {
      ctx.strokeStyle = p.line;
      ctx.lineWidth = p.w;
      ctx.stroke(p.path);
    }
  }
  if (dim && style === "nacht") { // im Nachtstil etwas zurücknehmen
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = "rgba(20, 24, 38, 0.2)";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
}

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
    paintParts(ctx, parts, style);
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
    const line = p.flat ? "" : ` stroke="${INK}" stroke-width="${p.fine ? 0.7 : 1.7}" paint-order="stroke"`;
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
