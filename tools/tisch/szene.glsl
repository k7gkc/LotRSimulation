#version 300 es
// Bilbos Schreibtisch in Beutelsend: eigene 3D-Szene, von tisch_zeichnen.py in Kacheln gerendert.
// Einheit = 1000 Daten-Pixel der Karte, x nach rechts, y nach unten (Süden), z zum Betrachter.
// Schräge Parallelprojektion: die Tischfläche bleibt unverzerrt und deckt sich mit der Karte.
precision highp float;
uniform vec4 u_rect;   // x0, y0, Breite, Höhe des Bildausschnitts in Einheiten
uniform vec2 u_size;   // Bildpunkte
uniform int u_aa;
out vec4 o_col;

const float K = 0.42;                    // Neigung: Höhe verschiebt nach oben
const vec3 SUN = normalize(vec3(-0.62, -0.30, 0.74));
const vec3 FLAME = vec3(-1.45, 1.05, 1.62);
const vec2 MAP = vec2(8.192, 5.632);

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= 0.5; } return s; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }

float box2(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
float rbox(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float cyl(vec3 p, float r, float z0, float z1, float e) {
  vec2 d = vec2(length(p.xy) - r, abs(p.z - 0.5 * (z0 + z1)) - 0.5 * (z1 - z0)) + e;
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - e;
}
float torusZ(vec3 p, float R, float r) { return length(vec2(length(p.xy) - R, p.z)) - r; }
float cone(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - mix(ra, rb, h); }
float ell(vec3 p, vec3 r) { float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.0) / b; }

// Materialien
#define M_WOOD 1.
#define M_SHEET 2.
#define M_BRASS 3.
#define M_WAX 4.
#define M_FLAME 5.
#define M_LEATHER_R 6.
#define M_PAGE 7.
#define M_LEATHER_G 8.
#define M_LEATHER_B 9.
#define M_EDGE 10.
#define M_SCROLL 11.
#define M_RIBBON 12.
#define M_GLAZE 13.
#define M_INK 14.
#define M_FEATHER 15.
#define M_STONE 16.
#define M_FOAM 17.
#define M_BRIAR 18.
#define M_HORN 19.
#define M_POUCH 20.
#define M_GOLD 21.
#define M_SILVER 22.
#define M_APPLE 23.
#define M_FACE 24.
#define M_PLATE 25.
#define M_BREAD 26.
#define M_LETTER 27.
#define M_SEAL 28.
#define M_CHEESE 29.

vec2 U(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
#define BOUND(c, r) float bd = length(p - (c)) - (r); if (bd > 0.35) { res = U(res, vec2(bd, 1.0)); } else

float sheetZ(vec2 p) {
  vec2 c = MAP * 0.5, e = abs(p - c) - (c + 0.44);     // 0 am Blattrand
  float corner = smoothstep(1.25, 0.0, length(min(e + 0.0, 0.0)) + 0.0) ;
  float k = max(0.0, 0.9 + (e.x + e.y));               // nur die äußersten Ecken heben sich
  return 0.012 + 0.16 * k * k + 0.012 * vn(p * 1.7) * smoothstep(-0.5, 0.0, max(e.x, e.y)) + 0.0 * corner;
}
float deckle(vec2 p) { return 0.05 * (vn(p * 2.3) - 0.5) + 0.035 * (vn(p * 9.0) - 0.5) + 0.012 * (vn(p * 31.0) - 0.5); }

vec2 closedBook(vec3 p, vec3 b, float mat) {
  vec3 q = p - vec3(0, 0, b.z);
  float cover = min(rbox(q - vec3(0, 0, b.z - 0.025), vec3(b.xy, 0.028), 0.02), rbox(q + vec3(0, 0, b.z - 0.025), vec3(b.xy, 0.028), 0.02));
  float spine = max(length((q.xz + vec2(b.x - 0.02, 0)) * vec2(1.6, 1.0)) - b.z, abs(q.y) - b.y);
  spine = max(spine * 0.7, q.x + b.x - 0.05);
  float ribs = max(length((q.xz + vec2(b.x - 0.02, 0)) * vec2(1.6, 1.0)) - b.z - 0.016, abs(abs(abs(q.y) - b.y * 0.42) - b.y * 0.2) - 0.022);
  ribs = max(ribs * 0.7, q.x + b.x - 0.05);
  float pages = rbox(q, b - vec3(0.055, 0.055, 0.03), 0.005);
  return U(vec2(min(min(cover, spine), ribs), mat), vec2(pages, M_EDGE));
}

vec2 featherUV(vec3 p) { vec2 q = rot(-0.52) * (p.xy - vec2(9.2, 2.55)); q.y += 0.10 * sin(q.x * 1.25); return q; }

vec2 scene(vec3 p) {
  vec2 res = vec2(p.z, M_WOOD);
  { // Kartenblatt
    float d2 = box2(p.xy - MAP * 0.5, MAP * 0.5 + 0.42) + deckle(p.xy);
    float d = max(d2, abs(p.z - sheetZ(p.xy)) - 0.006) * 0.6;
    res = U(res, vec2(d, M_SHEET));
  }
  { BOUND(vec3(-1.5, 1.05, 0.8), 1.5) { // Kerzenhalter
    vec3 q = p - vec3(-1.45, 1.05, 0.0);
    float r = length(q.xy);
    float d = max(abs(q.z - 0.035 - 0.10 * smoothstep(0.45, 0.8, r)) - 0.018, r - 0.78) * 0.8;
    d = min(d, torusZ(q - vec3(0, 0, 0.135), 0.78, 0.028));
    d = smin(d, max(cyl(q, 0.29, 0.03, 0.34, 0.02), -cyl(q, 0.21, 0.1, 0.6, 0.01)), 0.06);
    d = min(d, torusZ(q - vec3(0, 0, 0.35), 0.27, 0.03));
    d = min(d, torusZ(q - vec3(-0.93, 0.18, 0.13), 0.17, 0.038));
    res = U(res, vec2(d, M_BRASS));
    float a = atan(q.y, q.x);
    float w = length(q.xy) - 0.205 - 0.018 * vn(vec2(a * 3.0, q.z * 1.5));
    float c = max(w, max(-q.z, q.z - 1.34 - 0.05 * sin(a * 2.0 + 0.6)));
    c = max(c, -ell(q - vec3(0, 0, 1.40), vec3(0.15, 0.15, 0.13)));
    for (int i = 0; i < 6; i++) {
      float f = float(i), an = f * 1.07 + 0.3, l = 0.35 + 0.65 * h21(vec2(f, 3.0));
      vec3 b = vec3(cos(an) * 0.205, sin(an) * 0.205, 0);
      c = smin(c, cone(q, b + vec3(0, 0, 1.33), b * 1.05 + vec3(0, 0, 1.33 - l), 0.028, 0.042), 0.035);
    }
    c = smin(c, ell(q - vec3(0.12, 0.14, 0.36), vec3(0.24, 0.2, 0.06)), 0.05);
    res = U(res, vec2(c * 0.8, M_WAX));
    res = U(res, vec2(cone(q, vec3(0, 0, 1.25), vec3(0.02, 0, 1.46), 0.014, 0.011), M_INK));
    vec3 fq = q - vec3(0.015, 0, 1.62);
    float fw = 0.075 * smoothstep(0.30, -0.10, fq.z);
    res = U(res, vec2((length(vec3(fq.xy, max(0.0, abs(fq.z) - 0.15))) - fw - 0.008) * 0.6, M_FLAME));
  } }
  { BOUND(vec3(-2.45, 4.05, 0.1), 2.3) { // Aufgeschlagenes rotes Buch
    vec3 q = p - vec3(-2.45, 4.05, 0.0); q.xy = rot(0.13) * q.xy;
    float ax = abs(q.x);
    float cov = rbox(q - vec3(0, 0, 0.035), vec3(1.78, 1.24, 0.035), 0.03);
    res = U(res, vec2(cov, M_LEATHER_R));
    float u = clamp(ax / 1.66, 0.0, 1.0);
    float h = 0.075 + 0.27 * sqrt(clamp(u * 6.0, 0.0, 1.0)) * (1.0 - 0.62 * u * u);
    float pg = max(box2(q.xy, vec2(1.66 + 0.02 * sin(q.z * 70.0), 1.14)), q.z - h);
    pg = max(pg, 0.05 - q.z);
    res = U(res, vec2(pg * 0.55, M_PAGE));
    vec3 rb = q - vec3(0.10 + 0.05 * sin(q.y * 2.0), 1.05, 0.0);
    float rz = q.y < 1.14 ? h + 0.004 : max(0.02, 0.21 - (q.y - 1.14) * 1.4);
    res = U(res, vec2(max(max(abs(rb.x) - 0.045, abs(q.z - rz) - 0.006), abs(rb.y) - 0.62) * 0.4, M_RIBBON));
  } }
  { BOUND(vec3(6.9, -1.6, 0.3), 1.75) { // Zwei geschlossene Bücher
    vec3 q = p - vec3(6.9, -1.55, 0.0); q.xy = rot(-0.12) * q.xy;
    res = U(res, closedBook(q, vec3(1.25, 0.86, 0.17), M_LEATHER_G));
    vec3 s = p - vec3(6.98, -1.62, 0.34); s.xy = rot(0.24) * s.xy;
    res = U(res, closedBook(s, vec3(0.98, 0.68, 0.13), M_LEATHER_B));
  } }
  { BOUND(vec3(2.2, -1.35, 0.2), 2.3) { // Schriftrollen
    for (int i = 0; i < 2; i++) {
      vec3 q = p - (i == 0 ? vec3(2.1, -1.55, 0.25) : vec3(2.5, -1.02, 0.19));
      q.xy = rot(i == 0 ? 0.07 : -0.10) * q.xy;
      float R = i == 0 ? 0.25 : 0.19, L = i == 0 ? 1.85 : 1.45;
      float a = atan(q.z, q.y), r = length(q.yz);
      float sp = R - 0.05 * fract(a / 6.2832);
      float d = max(abs(r - sp + 0.02) - 0.018, abs(q.x) - L - 0.03 * vn(vec2(a * 2.0, 4.0)));
      d = min(d, max(abs(r - R * 0.55) - 0.012, abs(q.x) - L + 0.03));
      res = U(res, vec2(d * 0.75, M_SCROLL));
      res = U(res, vec2(max(abs(r - R - 0.008) - 0.012, abs(q.x - 0.12) - 0.07) * 0.8, M_RIBBON));
      if (i == 0) {
        res = U(res, vec2(cone(q, vec3(0.12, 0.1, R + 0.03), vec3(-0.18, 0.28, R - 0.04), 0.03, 0.05) * 0.8, M_RIBBON));
        res = U(res, vec2(cone(q, vec3(0.12, 0.1, R + 0.03), vec3(0.40, 0.27, R - 0.03), 0.03, 0.05) * 0.8, M_RIBBON));
      }
    }
  } }
  { BOUND(vec3(9.85, 0.75, 0.3), 0.75) { // Tintenfass
    vec3 q = p - vec3(9.85, 0.75, 0.0);
    float a = atan(q.y, q.x), r = length(q.xy);
    float d = cyl(q * vec3(1, 1, 1), 0.40 + 0.012 * cos(a * 8.0), 0.0, 0.42, 0.09);
    d = smin(d, cyl(q, 0.19, 0.3, 0.55, 0.02), 0.07);
    d = min(d, torusZ(q - vec3(0, 0, 0.56), 0.19, 0.04));
    d = max(d, -cyl(q, 0.155, 0.45, 0.9, 0.0));
    res = U(res, vec2(d * 0.9, M_GLAZE));
    res = U(res, vec2(cyl(q, 0.16, 0.3, 0.50, 0.0), M_INK));
  } }
  { BOUND(vec3(10.3, 1.95, 0.1), 1.75) { // Feder
    vec2 f = featherUV(p);
    float s = f.x, z = 0.035 + 0.13 * smoothstep(0.3, 2.6, s);
    float d = max(length(vec2(f.y, p.z - z)) - mix(0.024, 0.008, clamp(s / 2.5, 0.0, 1.0)) * smoothstep(-0.02, 0.18, s), max(-s, s - 2.5));
    float w = 0.24 * smoothstep(0.62, 1.05, s) * smoothstep(2.62, 1.7, s) * (f.y > 0.0 ? 1.0 : 0.62);
    w -= 0.10 * smoothstep(0.90, 1.0, vn(vec2(s * 5.0 - abs(f.y) * 4.0, f.y > 0.0 ? 2.0 : 9.0)) + 0.12);
    float v = max(max(abs(f.y) - w + 0.012, max(0.6 - s, s - 2.5)), abs(p.z - z - 0.35 * f.y * f.y) - 0.005);
    res = U(res, vec2(min(d, v) * 0.55, M_FEATHER));
  } }
  { BOUND(vec3(10.15, 4.2, 0.5), 1.15) { // Krug
    vec3 q = p - vec3(10.05, 4.25, 0.0);
    float R = 0.52 + 0.05 * sin(q.z * 3.2 + 0.4);
    float d = cyl(q, R, 0.0, 1.05, 0.05);
    d = max(d, -cyl(q, R - 0.07, 0.10, 1.4, 0.02));
    d = min(d, torusZ(q - vec3(0, 0, 0.16), R + 0.005, 0.022));
    d = min(d, torusZ(q - vec3(0, 0, 0.86), R + 0.005, 0.022));
    vec3 hq = q - vec3(0.60, 0.10, 0.54);
    d = smin(d, max(length(vec2(length(hq.xz * vec2(1.0, 0.85)) - 0.30, hq.y)) - 0.062, 0.42 - length(q.xy)), 0.05);
    res = U(res, vec2(d * 0.8, M_STONE));
    res = U(res, vec2(max(length(q.xy) - R + 0.06, q.z - 0.90 - 0.035 * vn(q.xy * 9.0) - 0.03 * vn(q.xy * 23.0)) * 0.8, M_FOAM));
  } }
  { BOUND(vec3(4.2, 6.95, 0.1), 1.95) { // Lange Pfeife
    vec3 q = p - vec3(2.95, 7.05, 0.0);
    vec3 b = q - vec3(0, 0, 0.20);
    float d = ell(b, vec3(0.20, 0.20, 0.21));
    d = smin(d, cone(q, vec3(0, 0, 0.2), vec3(-0.05, -0.03, 0.46), 0.17, 0.165), 0.05);
    d = max(d, q.z - 0.47);
    d = max(d, -cone(q, vec3(-0.02, -0.01, 0.30), vec3(-0.07, -0.04, 0.60), 0.115, 0.13));
    d = smin(d, cone(q, vec3(0.12, 0, 0.13), vec3(0.75, -0.05, 0.12), 0.075, 0.055), 0.06);
    res = U(res, vec2(d * 0.85, M_BRIAR));
    res = U(res, vec2(cone(q, vec3(-0.02, -0.01, 0.30), vec3(-0.02, -0.01, 0.31), 0.10, 0.10), M_POUCH));
    res = U(res, vec2(torusZ((q - vec3(0.76, -0.05, 0.12)).yzx, 0.045, 0.02), M_SILVER));
    float s = min(cone(q, vec3(0.76, -0.05, 0.12), vec3(1.7, -0.20, 0.085), 0.048, 0.038), cone(q, vec3(1.7, -0.20, 0.085), vec3(2.55, -0.46, 0.05), 0.038, 0.03));
    res = U(res, vec2(s, M_HORN));
  } }
  { BOUND(vec3(6.4, 7.05, 0.15), 0.9) { // Tabaksbeutel
    vec3 q = p - vec3(6.35, 7.10, 0.0);
    float a = atan(q.y, q.x);
    float d = ell(q - vec3(0, 0, 0.20), vec3(0.50, 0.42, 0.25)) + 0.014 * sin(a * 9.0) * smoothstep(0.0, 0.5, q.x) + 0.02 * vn(q.xy * 6.0);
    d = smin(d, cone(q, vec3(0.42, -0.10, 0.20), vec3(0.56, -0.14, 0.20), 0.12, 0.10), 0.10);
    d = smin(d, cone(q, vec3(0.58, -0.15, 0.20), vec3(0.76, -0.20, 0.17), 0.09, 0.19) + 0.02 * sin(atan(q.z - 0.2, q.y + 0.15) * 7.0), 0.05);
    res = U(res, vec2(d * 0.7, M_POUCH));
    vec3 k = q - vec3(0.55, -0.14, 0.20); k.xy = rot(0.26) * k.xy;
    res = U(res, vec2(length(vec2(length(k.yz) - 0.115, k.x)) - 0.022, M_RIBBON));
  } }
  { BOUND(vec3(7.75, 6.85, 0.05), 0.6) { // Münzen
    res = U(res, vec2(cyl(p - vec3(7.60, 6.72, 0), 0.145, 0.0, 0.032, 0.01), M_GOLD));
    res = U(res, vec2(cyl(p - vec3(7.64, 6.75, 0), 0.145, 0.034, 0.066, 0.01), M_GOLD));
    res = U(res, vec2(cyl(p - vec3(7.93, 6.80, 0), 0.125, 0.0, 0.03, 0.01), M_SILVER));
    res = U(res, vec2(cyl(p - vec3(7.70, 7.08, 0), 0.145, 0.0, 0.032, 0.01), M_GOLD));
    res = U(res, vec2(cyl(p - vec3(8.02, 7.05, 0), 0.115, 0.0, 0.028, 0.01), M_SILVER));
  } }
  { BOUND(vec3(1.15, 6.85, 0.05), 0.3) { // Der Ring
    vec3 q = p - vec3(1.15, 6.85, 0.045);
    vec2 t = vec2(length(q.xy) - 0.135, q.z);
    res = U(res, vec2((length(t * vec2(1.7, 1.0)) - 0.045) * 0.55, M_GOLD));
  } }
  { BOUND(vec3(-1.05, 6.75, 0.35), 0.75) { // Apfel
    vec3 q = p - vec3(-1.05, 6.75, 0.36);
    float a = atan(q.y, q.x), r = length(q.xy);
    float d = length(q * vec3(1, 1, 1.08)) - 0.38 - 0.012 * cos(a * 5.0) * smoothstep(0.2, -0.4, q.z) + 0.14 * exp(-r * r * 40.0) * step(0.0, q.z);
    res = U(res, vec2(d * 0.75, M_APPLE));
    res = U(res, vec2(cone(q, vec3(0, 0, 0.22), vec3(0.07, -0.03, 0.50), 0.016, 0.022), M_HORN));
  } }
  { BOUND(vec3(9.75, 6.35, 0.1), 0.75) { // Kompass
    vec3 q = p - vec3(9.75, 6.35, 0.0);
    float d = max(cyl(q, 0.46, 0.0, 0.17, 0.03), -cyl(q, 0.39, 0.12, 0.5, 0.0));
    d = min(d, torusZ(q - vec3(0, 0, 0.17), 0.425, 0.03));
    d = min(d, torusZ((q - vec3(0.36, -0.42, 0.06)), 0.10, 0.022));
    d = min(d, cone(q, vec3(0, 0, 0.1), vec3(0, 0, 0.16), 0.03, 0.02));
    res = U(res, vec2(d, M_BRASS));
    res = U(res, vec2(cyl(q, 0.40, 0.0, 0.125, 0.0), M_FACE));
  } }
  { BOUND(vec3(11.9, 2.3, 0.2), 1.6) { // Teller mit Brot und Käse
    vec3 q = p - vec3(11.95, 2.35, 0.0);
    float r = length(q.xy), z = 0.05 + 0.13 * smoothstep(0.62, 1.05, r);
    res = U(res, vec2(max(abs(q.z - z) - 0.028, r - 1.08) * 0.8, M_PLATE));
    vec3 b = q - vec3(-0.22, -0.18, 0.28); b.xy = rot(0.5) * b.xy;
    float d = ell(b, vec3(0.62, 0.36, 0.27)) + 0.03 * smoothstep(0.55, 1.0, sin(b.x * 14.0 + b.y * 5.0)) * step(0.0, b.z) + 0.015 * vn(b.xy * 14.0);
    res = U(res, vec2(d * 0.7, M_BREAD));
    vec3 c = q - vec3(0.36, 0.36, 0.20); c.xy = rot(-0.4) * c.xy;
    float w = max(max(length(c.xy + vec2(0.36, 0)) - 0.74, abs(c.z) - 0.14), abs(c.y) * 0.93 - (c.x + 0.36) * 0.36);
    w = max(w, 0.075 - length(c - vec3(0.12, 0.02, 0.15)));
    w = max(w, 0.055 - length(c - vec3(0.02, 0.16, 0.03)));
    res = U(res, vec2(w * 0.8, M_CHEESE));
  } }
  { BOUND(vec3(-3.4, -1.7, 0.05), 1.35) { // Gefalteter Brief mit Siegel
    vec3 q = p - vec3(-3.3, -1.65, 0.0); q.xy = rot(-0.22) * q.xy;
    float z = 0.03 + 0.05 * smoothstep(0.2, 0.75, abs(q.y)) * step(0.0, q.y);
    res = U(res, vec2(max(box2(q.xy, vec2(1.0, 0.64)), abs(q.z - z) - 0.022) * 0.8, M_LETTER));
    float a = atan(q.y - 0.05, q.x);
    float sr = length(q.xy - vec2(0, 0.05));
    float sd = cyl(q - vec3(0, 0.05, 0), 0.17 + 0.014 * sin(a * 5.0) + 0.01 * sin(a * 3.0 + 1.0), 0.03, 0.10, 0.02);
    sd = max(sd, -cyl(q - vec3(0, 0.05, 0), 0.115, 0.086, 0.3, 0.0));
    res = U(res, vec2(sd * 0.8, M_SEAL));
  } }
  return res;
}

// ---- Holz: Bohlen, Maserung, Astlöcher, Gebrauchsspuren
float plankOf(vec2 p, out float edge) {
  float w = 1.55, y = p.y / w + 0.32 , i = floor(y), f = fract(y) * w;
  edge = min(f, w - f);
  return i;
}
vec3 woodCol(vec2 p, out float hgt, out float gloss) {
  float e, id = plankOf(p, e);
  vec2 q = p + vec2(h21(vec2(id, 1.0)) * 40.0, h21(vec2(id, 5.0)) * 9.0);
  float kn = 0.0;                                  // Astlöcher verbiegen die Fasern
  vec2 bend = vec2(0);
  for (int i = 0; i < 4; i++) {
    float f = float(i);
    vec2 c = vec2(-5.0 + 18.4 * h21(vec2(id + 3.0, f)), (id - 0.32 + 0.22 + 0.56 * h21(vec2(id, f + 9.0))) * 1.55);
    vec2 d = (p - c) * vec2(0.55, 1.0); float r = length(d), s = 0.055 + 0.07 * h21(vec2(f, id));
    kn = max(kn, smoothstep(s * 1.15, s * 0.6, r));
    bend.y += d.y / (r + 0.04) * 0.26 * exp(-r * 3.6);
  }
  vec2 g = q + bend; g.y += 0.10 * (fbm(vec2(q.x * 0.45, q.y * 0.9)) - 0.5) * 2.0;
  float rings = fbm(vec2(g.x * 0.22, g.y * 5.5));
  float line = abs(fract(rings * 7.0) - 0.5) * 2.0;
  float fine = vn(vec2(g.x * 3.0 + g.y * 37.0, g.y * 95.0)) * 0.6 + vn(vec2(g.x * 7.0 - g.y * 83.0, g.y * 210.0)) * 0.4;
  float pores = smoothstep(0.76, 0.92, vn(vec2(g.x * 5.0 + g.y * 61.0, g.y * 150.0)));
  vec3 a = vec3(0.105, 0.050, 0.022), b = vec3(0.300, 0.163, 0.074);
  vec3 c = mix(a, b, 0.22 + 0.62 * smoothstep(0.05, 0.95, line) * 0.75 + 0.22 * (fine - 0.5));
  c *= 0.80 + 0.38 * h21(vec2(id, 2.7));
  c *= mix(vec3(1), vec3(1.10, 0.95, 0.82), h21(vec2(id, 7.7)));
  c *= 1.0 - 0.42 * pores;
  c = mix(c, vec3(0.075, 0.034, 0.016), kn * 0.82);
  float wear = fbm(p * 0.9 + 3.0);                 // blankgewetzte und dunkle Stellen
  c *= 0.80 + 0.42 * wear;
  gloss = 0.35 + 0.5 * wear;
  hgt = -0.010 * pores - 0.006 * (1.0 - line) + 0.004 * fine;
  for (int i = 0; i < 14; i++) {                   // Kratzer
    float f = float(i); vec2 o = vec2(-5.0 + 18.0 * h21(vec2(f, 31.0)), -4.0 + 13.6 * h21(vec2(f, 37.0)));
    vec2 d = rot(h21(vec2(f, 41.0)) * 1.4 - 0.7) * (p - o); d.y += 0.03 * d.x * d.x;
    float L = 0.4 + h21(vec2(f, 43.0)) * 0.9, s = smoothstep(0.014, 0.0, abs(d.y)) * smoothstep(L, L * 0.5, abs(d.x));
    c = mix(c, c * 1.55 + 0.02, s * 0.4); hgt -= 0.008 * s;
  }
  vec3 st[3] = vec3[3](vec3(11.0, 5.55, 0.50), vec3(9.1, 7.65, 0.50), vec3(-3.1, 1.75, 0.46)); // Ränder vom Krug
  for (int i = 0; i < 3; i++) {
    float r = length(p - st[i].xy), n = fbm(p * 3.0 + float(i));
    c *= 1.0 - 0.36 * smoothstep(0.035, 0.0, abs(r - st[i].z - 0.02 * (n - 0.5))) * smoothstep(0.30, 0.55, n) - 0.05 * smoothstep(st[i].z, st[i].z - 0.1, r);
  }
  vec3 ink[5] = vec3[5](vec3(9.3, 1.45, 0.07), vec3(9.52, 1.62, 0.035), vec3(9.05, 1.25, 0.022), vec3(10.55, 0.35, 0.03), vec3(9.18, 1.7, 0.016));
  for (int i = 0; i < 5; i++) c = mix(c, vec3(0.02, 0.02, 0.035), 0.85 * smoothstep(0.012, -0.012, length(p - ink[i].xy) - ink[i].z * (0.8 + 0.5 * vn(p * 24.0))));
  for (int i = 0; i < 4; i++) {                    // Wachstropfen
    float f = float(i); vec2 o = vec2(-0.75 - 1.5 * h21(vec2(f, 71.0)), 1.95 + 0.6 * h21(vec2(f, 73.0)));
    float r = length(p - o) - 0.04 - 0.035 * h21(vec2(f, 79.0)), m = smoothstep(0.01, -0.01, r);
    c = mix(c, vec3(0.74, 0.62, 0.42), m); hgt += 0.03 * smoothstep(0.0, -0.05, r);
  }
  float gap = smoothstep(0.030, 0.008, e + 0.010 * (vn(vec2(p.x * 3.0, id)) - 0.5));
  c = mix(c, vec3(0.018, 0.009, 0.005), gap * 0.94);
  c *= 1.0 - 0.32 * smoothstep(0.13, 0.02, e);
  hgt -= 0.05 * smoothstep(0.055, 0.0, e);
  float jx = -5.0 + mod(id, 2.0) * 7.0 + 9.3 * h21(vec2(id, 51.0));  // Stoß zweier Bohlen, Holznägel
  float je = abs(p.x - jx);
  c = mix(c, vec3(0.018, 0.009, 0.005), smoothstep(0.022, 0.008, je) * 0.9); gloss *= smoothstep(0.0, 0.05, min(je, e));
  float ny = (id - 0.32 + 0.5) * 1.55;
  for (int i = 0; i < 4; i++) {
    vec2 n = vec2(jx + (i < 2 ? -0.17 : 0.17), ny + (i % 2 == 0 ? -0.42 : 0.42));
    float r = length(p - n);
    c = mix(c, vec3(0.13, 0.066, 0.030) * (0.8 + 0.5 * vn(p * vec2(20.0, 60.0))), smoothstep(0.075, 0.065, r));
    c *= 1.0 - 0.6 * smoothstep(0.014, 0.0, abs(r - 0.072));
  }
  return c;
}

float words(vec2 p, float seed) { // Schreibschrift: Zeilen aus kleinen Bögen
  float row = floor(p.y / 0.105), y = fract(p.y / 0.105) - 0.5;
  p.x += y * 0.035;                                  // Schräglage
  float w = vn(vec2(p.x * 7.0 + row * 13.7, row + seed));
  float ink = smoothstep(0.30, 0.36, w);
  float a = p.x * 150.0 + 7.0 * vn(vec2(p.x * 13.0, row + seed)), t = vn(vec2(p.x * 24.0, row * 3.0 + seed));
  float s = sin(a) * (0.09 + 0.05 * t) + (sin(a) > 0.0 ? 1.0 : -0.8) * abs(sin(a)) * 0.26 * smoothstep(0.62, 0.80, t);
  return ink * smoothstep(0.15, 0.04, abs(y - s)) * (0.65 + 0.35 * t);
}

float star8(vec2 p, float r) { // achtstrahliger Stern
  float a = atan(p.y, p.x), l = length(p), k = abs(mod(a + 0.3927, 0.7854) - 0.3927);
  float long4 = abs(mod(a + 0.7854, 1.5708) - 0.7854);
  float s = min(l * cos(long4) + l * sin(long4) * 4.2 - r, l * cos(k) + l * sin(k) * 5.0 - r * 0.68);
  return s;
}

struct Mat { vec3 c; float spec, gloss, metal; vec3 emit; float hgt; };

Mat material(float id, vec3 p) {
  Mat m = Mat(vec3(0.5), 0.05, 20.0, 0.0, vec3(0), 0.0);
  if (id == M_WOOD) { float g; m.c = woodCol(p.xy, m.hgt, g); m.spec = 0.02 + 0.22 * g; m.gloss = 26.0; }
  else if (id == M_SHEET) {
    float d = box2(p.xy - MAP * 0.5, MAP * 0.5 + 0.42) + deckle(p.xy);
    float f = fbm(p.xy * 1.3), g = fbm(p.xy * 6.0 + 4.0), fib = vn(p.xy * vec2(60.0, 9.0)) * 0.5 + vn(p.xy * vec2(11.0, 70.0)) * 0.5;
    m.c = mix(vec3(0.66, 0.51, 0.31), vec3(0.80, 0.68, 0.46), smoothstep(0.25, 0.75, f)) * (0.90 + 0.12 * g + 0.07 * fib);
    m.c = mix(m.c, vec3(0.30, 0.17, 0.08), 0.75 * smoothstep(-0.16 - 0.10 * g, 0.02, d));
    m.c *= 1.0 - 0.30 * smoothstep(0.62, 0.80, fbm(p.xy * 2.1 + 19.0));
    m.hgt = 0.004 * g; m.spec = 0.02;
  }
  else if (id == M_BRASS) { float t = fbm(p.xy * 5.0 + p.z * 4.0); m.c = mix(vec3(0.72, 0.46, 0.16), vec3(0.36, 0.23, 0.09), smoothstep(0.35, 0.75, t)); m.metal = 0.85; m.spec = 0.8; m.gloss = 60.0; }
  else if (id == M_WAX) { float g = smoothstep(0.35, 1.4, p.z); m.c = vec3(0.88, 0.77, 0.55); m.emit = vec3(0.95, 0.42, 0.10) * g * g * 0.5; m.spec = 0.18; m.gloss = 30.0; }
  else if (id == M_FLAME) { float h = (p.z - 1.45) / 0.35; m.c = vec3(0); m.emit = mix(vec3(1.0, 0.62, 0.20) * 1.6, vec3(1.0, 0.90, 0.62) * 2.2, smoothstep(0.75, 0.1, h)); }
  else if (id == M_LEATHER_R || id == M_LEATHER_G || id == M_LEATHER_B) {
    vec2 q; vec3 b; float gold = 0.0;
    if (id == M_LEATHER_R) { q = rot(0.13) * (p.xy - vec2(-2.45, 4.05)); m.c = vec3(0.34, 0.052, 0.034); gold = smoothstep(0.012, 0.004, abs(box2(q, vec2(1.72, 1.18)))); }
    else {
      bool g = id == M_LEATHER_G;
      q = g ? rot(-0.12) * (p.xy - vec2(6.9, -1.55)) : rot(0.24) * (p.xy - vec2(6.98, -1.62));
      vec2 h = g ? vec2(1.25, 0.86) : vec2(0.98, 0.68);
      m.c = g ? vec3(0.060, 0.125, 0.062) : vec3(0.27, 0.115, 0.045);
      if (p.z > (g ? 0.32 : 0.58)) {
        float e = box2(q, h);
        gold = max(smoothstep(0.010, 0.003, abs(e + 0.10)), smoothstep(0.007, 0.002, abs(e + 0.135)));
        if (!g) { gold = max(gold, smoothstep(0.008, 0.0, star8(q, 0.24))); gold = max(gold, smoothstep(0.010, 0.003, abs(length(q) - 0.32))); }
        vec2 c = abs(q) - h + 0.23; gold = max(gold, smoothstep(0.008, 0.0, star8(c, 0.075)));
      }
    }
    float n = fbm(p.xy * 9.0); m.c *= 0.72 + 0.55 * n; m.hgt = 0.006 * vn(p.xy * 48.0);
    m.spec = 0.22; m.gloss = 22.0;
    gold *= 0.55 + 0.45 * smoothstep(0.3, 0.55, n);
    m.c = mix(m.c, vec3(0.80, 0.54, 0.18), gold); m.metal = gold * 0.7;
  }
  else if (id == M_PAGE) {
    vec2 q = rot(0.13) * (p.xy - vec2(-2.45, 4.05));
    float side = max(abs(q.x) - 1.645, abs(q.y) - 1.132);
    m.c = vec3(0.82, 0.72, 0.52) * (0.90 + 0.16 * fbm(q * 4.0));
    m.c *= 1.0 - 0.50 * smoothstep(0.20, 0.0, abs(q.x));
    if (side < 0.0) {
      bool R = q.x > 0.0; vec2 t = vec2(abs(q.x) * (R ? 1.0 : -1.0), q.y);
      float in1 = step(0.24, abs(q.x)) * step(abs(q.x), 1.42) * step(abs(q.y), 0.92);
      if (R) { // rechts eine Skizze: der einsame Berg mit Weg, darunter Text
        vec2 s = q - vec2(0.84, -0.42); float mt = 0.40 - abs(s.x) * 0.95 + 0.06 * (vn(vec2(s.x * 14.0, 1.0)) - 0.5);
        float ink = smoothstep(0.014, 0.004, abs(-s.y + 0.02 - mt + 0.22)) * step(abs(s.x), 0.48);
        ink = max(ink, step(0.0, s.x) * step(-s.y + 0.24, mt + 0.0) * step(s.y, 0.23) * smoothstep(0.35, 0.65, sin((s.x * 0.7 - s.y) * 90.0)) * 0.6);
        ink = max(ink, smoothstep(0.012, 0.004, abs(box2(s, vec2(0.56, 0.44)))));
        if (q.y > 0.10) ink = words(q, 7.0) * in1;
        m.c = mix(m.c, vec3(0.16, 0.085, 0.045), ink * 0.80);
      } else {
        float ink = words(q, 2.0) * in1;
        vec2 s = q - vec2(-1.27, -0.76); // rote Initiale
        float ini = step(box2(s, vec2(0.14, 0.15)), 0.0);
        ink *= 1.0 - ini;
        m.c = mix(m.c, vec3(0.16, 0.085, 0.045), ink * 0.80);
        m.c = mix(m.c, vec3(0.50, 0.10, 0.05), ini * 0.85);
        m.c = mix(m.c, vec3(0.82, 0.60, 0.22), step(star8(s, 0.13), 0.0));
      }
    } else m.c *= 0.70 + 0.30 * smoothstep(-0.4, 0.5, sin(p.z * 190.0));
    m.spec = 0.02;
  }
  else if (id == M_EDGE) { m.c = vec3(0.74, 0.62, 0.42) * (0.66 + 0.34 * smoothstep(-0.5, 0.6, sin(p.z * 210.0 + 3.0 * vn(p.xy * 3.0)))); m.spec = 0.02; }
  else if (id == M_SCROLL) { m.c = vec3(0.76, 0.62, 0.40) * (0.74 + 0.42 * fbm(p.xy * 3.0)); m.c *= 1.0 - 0.25 * smoothstep(0.6, 0.8, fbm(p.xy * 7.0 + 3.0)); m.spec = 0.03; }
  else if (id == M_RIBBON) { m.c = vec3(0.42, 0.045, 0.035); m.spec = 0.16; m.gloss = 18.0; }
  else if (id == M_GLAZE) { m.c = mix(vec3(0.045, 0.105, 0.155), vec3(0.09, 0.19, 0.22), fbm(p.xy * 6.0 + p.z * 5.0)); m.spec = 0.75; m.gloss = 90.0; }
  else if (id == M_INK) { m.c = vec3(0.012, 0.012, 0.022); m.spec = 0.6; m.gloss = 120.0; }
  else if (id == M_FEATHER) {
    vec2 f = featherUV(p); float b = sin((f.x * 1.0 - abs(f.y) * 0.9) * 150.0);
    m.c = mix(vec3(0.86, 0.82, 0.73), vec3(0.42, 0.33, 0.25), smoothstep(0.35, 0.75, fbm(vec2(f.x * 2.4, abs(f.y) * 4.0) + 2.0)) * 0.7) * (0.90 + 0.10 * b);
    if (f.x < 0.24) m.c = mix(vec3(0.03, 0.03, 0.05), vec3(0.70, 0.58, 0.36), smoothstep(0.12, 0.20, f.x));
    if (abs(f.y) < 0.018) m.c = vec3(0.90, 0.84, 0.70);
    m.spec = 0.06;
  }
  else if (id == M_STONE) { float t = fbm(vec2(atan(p.y - 4.25, p.x - 10.05) * 2.0, p.z * 5.0)); m.c = mix(vec3(0.42, 0.28, 0.16), vec3(0.56, 0.41, 0.25), t); m.c = mix(m.c, vec3(0.12, 0.17, 0.20), smoothstep(0.58, 0.62, p.z + 0.06 * t) * smoothstep(0.80, 0.77, p.z) * step(0.4, length(p.xy - vec2(10.05, 4.25)))); m.spec = 0.45; m.gloss = 50.0; }
  else if (id == M_FOAM) { m.c = mix(vec3(0.62, 0.36, 0.10), vec3(0.90, 0.82, 0.64), smoothstep(0.28, 0.5, fbm(p.xy * 7.0))); m.spec = 0.10; }
  else if (id == M_BRIAR) { m.c = mix(vec3(0.16, 0.062, 0.028), vec3(0.33, 0.145, 0.062), fbm(vec2(p.x * 5.0 + p.z * 9.0, p.y * 12.0))); m.spec = 0.5; m.gloss = 55.0; }
  else if (id == M_HORN) { m.c = mix(vec3(0.055, 0.036, 0.026), vec3(0.15, 0.09, 0.05), vn(p.xy * 8.0)); m.spec = 0.45; m.gloss = 60.0; }
  else if (id == M_POUCH) { m.c = mix(vec3(0.24, 0.135, 0.066), vec3(0.40, 0.25, 0.135), fbm(p.xy * 5.0 + p.z * 3.0)); m.hgt = 0.006 * vn(p.xy * 40.0); m.spec = 0.10; }
  else if (id == M_GOLD) { m.c = vec3(0.95, 0.62, 0.18); m.metal = 0.95; m.spec = 1.0; m.gloss = 80.0; m.hgt = length(p.xy - vec2(1.15, 6.85)) > 0.3 ? 0.014 * smoothstep(0.45, 0.55, vn(p.xy * 24.0)) : 0.0; }
  else if (id == M_SILVER) { m.c = vec3(0.70, 0.68, 0.62); m.metal = 0.9; m.spec = 0.9; m.gloss = 70.0; m.hgt = 0.012 * smoothstep(0.45, 0.55, vn(p.xy * 24.0)); }
  else if (id == M_APPLE) { vec3 q = p - vec3(-1.05, 6.75, 0.36); float a = atan(q.y, q.x), n = fbm(vec2(a * 5.0, q.z * 1.2)); m.c = mix(vec3(0.56, 0.055, 0.030), vec3(0.66, 0.46, 0.10), smoothstep(0.45, 0.85, n + 0.35 * exp(-dot(q.xy, q.xy) * 22.0) + 0.16 * q.x)); m.c = mix(m.c, vec3(0.82, 0.62, 0.30), 0.35 * smoothstep(0.86, 0.94, vn(vec2(a * 22.0, q.z * 40.0)))); m.spec = 0.45; m.gloss = 40.0; }
  else if (id == M_FACE) {
    vec2 q = p.xy - vec2(9.75, 6.35); float l = length(q), a = atan(q.y, q.x);
    m.c = vec3(0.80, 0.71, 0.52) * (0.86 + 0.2 * fbm(q * 9.0));
    float ink = smoothstep(0.008, 0.002, abs(l - 0.34)) + smoothstep(0.006, 0.001, abs(l - 0.27)) + step(0.29, l) * step(l, 0.34) * smoothstep(0.75, 0.95, cos(a * 32.0)) + smoothstep(0.008, 0.0, star8(q, 0.25)) * 0.55;
    m.c = mix(m.c, vec3(0.14, 0.09, 0.05), clamp(ink, 0.0, 1.0) * 0.85);
    vec2 n = rot(0.30) * q; float nd = abs(n.x) * 6.0 + abs(n.y) - 0.27;
    m.c = mix(m.c, n.y < 0.0 ? vec3(0.50, 0.05, 0.03) : vec3(0.05, 0.06, 0.08), smoothstep(0.012, 0.0, nd));
    m.spec = 0.35; m.gloss = 90.0;
  }
  else if (id == M_PLATE) { float r = length(p.xy - vec2(11.95, 2.35)); m.c = vec3(0.60, 0.53, 0.41) * (0.88 + 0.22 * fbm(p.xy * 4.0)); m.c = mix(m.c, vec3(0.16, 0.24, 0.27), 0.8 * (smoothstep(0.018, 0.008, abs(r - 0.92)) + smoothstep(0.010, 0.003, abs(r - 0.86)))); m.spec = 0.40; m.gloss = 55.0; }
  else if (id == M_BREAD) { float n = fbm(p.xy * 7.0 + p.z * 5.0); m.c = mix(vec3(0.30, 0.135, 0.045), vec3(0.66, 0.40, 0.17), n); m.c = mix(m.c, vec3(0.84, 0.74, 0.56), 0.4 * smoothstep(0.55, 0.8, vn(p.xy * 13.0))); m.hgt = 0.02 * vn(p.xy * 30.0); }
  else if (id == M_CHEESE) { m.c = vec3(0.86, 0.60, 0.20) * (0.90 + 0.14 * fbm(p.xy * 8.0)); m.spec = 0.10; }
  else if (id == M_LETTER) { vec2 q = rot(-0.22) * (p.xy - vec2(-3.3, -1.65)); m.c = vec3(0.80, 0.70, 0.50) * (0.84 + 0.24 * fbm(q * 3.0)); float fold = min(abs(q.y - 0.05 + 0.55 * (1.0 - abs(q.x))), 9.0); m.c *= 1.0 - 0.30 * smoothstep(0.014, 0.0, fold); m.spec = 0.02; }
  else if (id == M_SEAL) { vec2 q = rot(-0.22) * (p.xy - vec2(-3.3, -1.65)) - vec2(0, 0.05); m.c = vec3(0.46, 0.035, 0.028); m.hgt = 0.02 * smoothstep(0.012, -0.004, star8(q, 0.09)); m.spec = 0.5; m.gloss = 35.0; }
  return m;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0016, -0.0016);
  return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x + e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x);
}
float shadow(vec3 o, vec3 d, float tmax, float k) {
  float s = 1.0, t = 0.02;
  for (int i = 0; i < 48; i++) {
    float h = scene(o + d * t).x; if (scene(o + d * t).y == M_FLAME) h = 0.2;
    s = min(s, 0.5 + 0.5 * h * k / t); if (s < 0.0) break;
    t += clamp(h, 0.02, 0.30); if (t > tmax) break;
  }
  s = clamp(s, 0.0, 1.0); return s * s * (3.0 - 2.0 * s);
}
float occl(vec3 p, vec3 n) {
  float o = 0.0, w = 1.0;
  for (int i = 1; i <= 6; i++) { float h = 0.035 * float(i * i) * 0.6; o += max(0.0, h - scene(p + n * h).x) * w; w *= 0.62; }
  return clamp(1.0 - 1.9 * o, 0.0, 1.0);
}
vec3 env(vec3 r) { // Stube: warmes Fenster links oben, Kaminschein, dunkle Decke
  float win = smoothstep(0.80, 0.93, dot(r, SUN));
  return vec3(0.20, 0.125, 0.07) * (0.55 + 0.6 * r.z) + vec3(1.0, 0.86, 0.62) * win * 1.1 + vec3(0.8, 0.32, 0.08) * 0.35 * smoothstep(0.3, 1.0, dot(r, normalize(vec3(0.7, 0.5, 0.3))));
}

vec3 render(vec2 s) {
  vec3 rd = normalize(vec3(0, -K, -1.0));            // Blickrichtung
  float tz = 2.1; vec3 ro = vec3(s, 0.0) - rd * (tz / -rd.z);
  float t = 0.0; vec2 h = vec2(0); float glowD = 9.0;
  for (int i = 0; i < 220; i++) {
    vec3 p = ro + rd * t; h = scene(p);
    if (h.x < 0.0008) break;
    t += h.x * 0.9; if (p.z < -0.02) break;
  }
  vec3 p = ro + rd * t, n = normalAt(p);
  Mat m = material(h.y, p);
  float e = 0.004;                                   // feines Relief aus dem Material
  float hx = material(h.y, p + vec3(e, 0, 0)).hgt, hy = material(h.y, p + vec3(0, e, 0)).hgt;
  n = normalize(n - vec3(hx - m.hgt, hy - m.hgt, 0.0) / e * 0.35);
  vec3 v = -rd, o = p + n * 0.004;
  float ao = occl(p, n);
  float sun = max(0.0, dot(n, SUN)) * shadow(o, SUN, 3.2, 9.0);
  // Fensterlicht wird zu den Tischrändern hin schwächer
  float fall = mix(0.30, 1.0, smoothstep(9.5, 1.5, length((s - vec2(2.6, 1.8)) * vec2(0.80, 1.0))));
  vec3 sunC = vec3(1.0, 0.84, 0.62) * 1.02 * fall;
  vec3 fl = FLAME - p; float fd = length(fl); vec3 fL = fl / fd;
  float can = h.y == M_WAX ? 0.0 : max(0.0, dot(n, fL)) * shadow(o, fL, fd - 0.12, 7.0) / (0.55 + fd * fd * 0.62);
  vec3 canC = vec3(1.0, 0.47, 0.15) * 3.0;
  vec3 amb = mix(vec3(0.075, 0.046, 0.030), vec3(0.150, 0.118, 0.094), 0.5 + 0.5 * n.z) * ao * (0.55 + 0.45 * fall);
  vec3 dif = m.c * (sun * sunC + can * canC + amb * 1.15) * (1.0 - 0.75 * m.metal);
  vec3 hv = normalize(SUN + v), hf = normalize(fL + v);
  float fr = pow(1.0 - max(0.0, dot(n, v)), 5.0);
  vec3 sc = mix(vec3(1), m.c, m.metal);
  vec3 spc = sc * m.spec * (pow(max(0.0, dot(n, hv)), m.gloss) * sun * sunC * 1.4 + pow(max(0.0, dot(n, hf)), m.gloss) * can * canC * 1.6);
  spc += sc * env(reflect(rd, n)) * (m.metal * 1.5 + m.spec * 0.25 + fr * 0.3 * m.spec) * ao;
  vec3 c = dif + spc + m.emit;
  vec2 fp = s - vec2(FLAME.x, FLAME.y - K * FLAME.z); // Lichtschein um die Flamme
  c += vec3(1.0, 0.56, 0.20) * (0.55 * exp(-dot(fp, fp) * 9.0) + 0.10 * exp(-dot(fp, fp) * 0.9));
  return c;
}

void main() {
  vec3 c = vec3(0);
  vec2 f = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y);
  for (int i = 0; i < u_aa; i++) for (int j = 0; j < u_aa; j++) {
    vec2 q = (floor(f) + (vec2(i, j) + 0.5) / float(u_aa)) / u_size;
    vec3 k = render(u_rect.xy + q * u_rect.zw);
    k = k * (2.51 * k + 0.03) / (k * (2.43 * k + 0.59) + 0.14);  // Filmkurve
    c += pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2));
  }
  o_col = vec4(c / float(u_aa * u_aa), 1.0);
}
