/**
 * Wie räumliches Wasser aussieht (water_look.js): ein Stück GLSL für die Wasserflächen (water_layer.js) und für Wasser an
 * Körpern (solid_layer.js). Alles hängt an der Karte: Striche laufen gleichlaufend zum Ufer und dem Fluss nach, vorn dick,
 * hinten dünn. Beim Drehen der Kamera bleiben sie liegen.
 */
export const WATER_GLSL = `
uniform vec3 u_wet[6]; // Farbe des Stils: Wasser, flaches Wasser, Glanz, Ufer, Kies, Uferschatten
vec3 foamTone() { return mix(vec3(1.0), u_wet[2], 0.55) * mix(0.66, 0.99, smoothstep(0.35, 0.75, dot(u_wet[2], vec3(0.33)))); } // Gischt: nachts gedämpft, auf Papier warm
float gravelAt(vec2 p) { return smoothstep(0.56, 0.70, noise(p * 0.15 + 80.0) * 0.8 + noise(p * 0.55 + 33.0) * 0.2); } // wo Kies liegt, im Wasser und am Ufer
/** Strömung: Bahnen im Abstand gap neben dem Ufer. along zählt flussaufwärts, der dicke Kopf jedes Strichs zeigt also dorthin, wohin das Wasser fließt. */
float streaks(float along, float shore, float gap, float px, float t, float seed) {
  float lane = shore / gap, id = floor(lane), len = max(gap * 10.0, 3.6), a = along / len + noise(vec2(id * 5.3 + seed, 3.0)) * 7.0 + t * 0.06, k = floor(a), f = a - k;
  float r = noise(vec2(k * 3.0 + seed, id * 5.0 + 11.0)), size = 0.42 + 0.5 * noise(vec2(k * 5.0 + 60.0, id * 3.0 + seed)), hair = 1.0 / (gap * px);
  float thick = (0.75 + 0.06 * gap * px) * hair * (1.0 - f / size), at = abs(lane - id - 0.5 + 0.22 * (noise(vec2(along * 0.45, id * 7.0)) - 0.5));
  return smoothstep(0.34, 0.38, r) * smoothstep(0.0, 0.03, f) * smoothstep(size, size * 0.55, f) * smoothstep(thick + hair, thick, at);
}
/** p Ort auf der Karte, shore Abstand vom Ufer, breadth halbe Breite des Laufs, run: Weg bis zur Mündung und Stärke der Strömung, foam 0 bis 1 aufgewühlt. */
vec3 waterLook(vec2 p, float shore, float breadth, vec2 run, float foam, float px, float t) {
  float broad = noise(p * 0.21 + 5.0) - 0.5, fine = noise(p * 0.8 + 31.0) - 0.5, slim = min(1.0, breadth / 1.6), flow = run.y;
  float edge = (0.45 + 1.5 * noise(p * 0.13 + 3.0)) * slim, stones = gravelAt(p) * flow;
  vec3 col = u_wet[0] * (1.0 + 0.16 * broad + 0.05 * fine - 0.17 * smoothstep(edge * 0.8, edge * 3.0, shore) * max(flow, 0.35));
  col = mix(col, u_wet[1], 0.62 * smoothstep(edge * (1.0 + 0.5 * fine), edge * 0.1, shore));
  float bar = (0.25 + 1.3 * noise(p * 0.3 + 12.0)) * stones * slim + fine * 0.25 * stones; // Kiesbank, reicht verschieden weit hinein
  col = mix(col, mix(u_wet[4], u_wet[1], 0.45), 0.75 * smoothstep(bar + 0.12, bar * 0.7, shore) * step(0.05, bar));
  col = mix(col, mix(u_wet[4], u_wet[3], 0.12 + 0.35 * smoothstep(0.62, 0.7, noise(p * 5.0 + 2.0 * vec2(noise(p * 3.7), noise(p * 3.7 + 40.0))))), smoothstep(bar * 0.62 + 0.05, bar * 0.62 - 0.03, shore) * step(0.12, bar));
  vec2 bank = vec2(dFdx(shore), dFdy(shore)), way = vec2(dFdx(run.x), dFdy(run.x)); // Hinter Inseln und an Mündungen biegt der Abstand vom Ufer scharf um: Dort liefen die Striche quer und bildeten Pfeile und Dreiecke
  float with_ = 1.0 - smoothstep(0.40, 0.75, abs(dot(bank, way)) / (length(bank) * length(way) + 1e-6));
  float near = smoothstep(2.0, 4.5, px), hair = 1.0 / px, dry = smoothstep(bar * 0.9, bar * 1.2 + 0.05, shore);
  float want = log2(9.0 / px), step_ = floor(want), swap = smoothstep(0.3, 0.7, want - step_), side = noise(p * 0.021) * 90.0; // Abstand der Bahnen wächst beim Herauszoomen in Stufen
  float g = min(clamp(exp2(step_), 0.22, 2.4), breadth * 0.62), g2 = min(clamp(exp2(step_ + 1.0), 0.22, 2.4), breadth * 0.62);
  float bent = shore + (noise(p * 0.17 + 60.0) - 0.5) * min(shore, 4.0) * 0.9; // die Bahnen schwingen, je weiter vom Ufer, desto freier
  if (flow > 0.01) {
    float light = mix(streaks(run.x + side, bent, g, px, t, 2.0), streaks(run.x + side, bent, g2, px, t, 2.0), swap);
    float dark = mix(streaks(run.x + side + 37.0, bent + g * 0.5, g, px, t, 91.0), streaks(run.x + side + 37.0, bent + g2 * 0.5, g2, px, t, 91.0), swap);
    col = mix(col, mix(u_wet[0], u_wet[5], 0.62), near * flow * dry * 0.62 * dark * with_);
    col = mix(col, mix(u_wet[2], foamTone(), 0.35), near * flow * dry * 0.85 * light * with_);
    // Rauschen über flachen Stellen: Bögen quer zum Lauf, in der Mitte weit voraus
    float rough = smoothstep(0.64, 0.74, noise(p * 0.14 + 40.0)) * smoothstep(0.5, 1.4, breadth), gap = 1.15, row = (run.x + 1.5 * (1.0 - exp(-shore * 1.3)) + 0.9 * fine) / gap, arc = abs(fract(row) - 0.5) * gap;
    col = mix(col, foamTone(), near * flow * dry * rough * 0.5 * smoothstep(0.04 + hair, 0.02, arc) * smoothstep(0.40, 0.52, noise(vec2(floor(row) * 3.0, shore * 0.9 + broad * 3.0))) * smoothstep(0.1, 0.5, shore));
  }
  if (flow < 0.99) { // stehendes Wasser: wenige ruhige Linien gleichlaufend zum Ufer
    float lane = bent / g2 + (noise(p * 0.3) - 0.5) * 0.9, at = abs(fract(lane) - 0.5) * g2;
    col = mix(col, u_wet[2], near * (1.0 - flow) * 0.5 * smoothstep(1.3 * hair, 0.4 * hair, at) * smoothstep(0.60, 0.72, noise(p * vec2(0.42, 0.42) + floor(lane) * 9.7)));
  }
  float rim = min(max(0.10 * slim + 0.03, 1.5 * hair), breadth * 0.3); // Schatten der Böschung, ringsum
  col = mix(col, u_wet[5], mix(0.42, 0.72, slim) * smoothstep(rim * 1.7, rim * 0.5, shore) * smoothstep(1.5, 3.0, px));
  if (foam <= 0.0) return col;
  vec2 q = p + (vec2(noise(p * 2.3 + 11.0), noise(p * 2.3 + 47.0)) - 0.5) * 0.9;
  float churn = noise(q * vec2(1.5, 1.1) + vec2(0.0, -t * 0.6)) * 0.55 + noise(mat2(0.8, 0.6, -0.6, 0.8) * q * 3.1 + vec2(4.0, -t)) * 0.28 + noise(mat2(0.6, 0.8, -0.8, 0.6) * q * 7.3 + vec2(9.0, -t)) * 0.17;
  return mix(col, foamTone(), smoothstep(0.62, 0.30, churn - foam * 0.55 + 0.12) * smoothstep(0.02, 0.35, foam) * 0.9);
}`;
