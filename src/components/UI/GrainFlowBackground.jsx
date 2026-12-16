import { useEffect, useRef } from "react";

/**
 * GrainFlowBackground
 * Fondo WebGL del hero: una masa de luz blanda (franja + rama en Y) que se deforma como tela,
 * con grano fino de film encima. El cursor deja una estela que oscurece y arrastra la luz,
 * y se disuelve sola en ~1.5 s.
 *
 * Cómo está armado:
 * - Pasada 1 (estela): textura chica (1/4 de resolución) en ping-pong. Cada frame se apaga un poco
 *   y se "estampa" el tramo recorrido por el mouse.
 * - Pasada 2 (imagen): campo de luz con domain warp + estela (oscurece y desplaza) + grano.
 *
 * Performance:
 * - WebGL 1 crudo, triángulo de pantalla completa. Canvas a 1x CSS px (en retina el grano queda de 2px).
 * - 30 fps, se pausa fuera de pantalla y con la pestaña oculta.
 * - Sin WebGL: queda el poster (imagen) como fondo.
 */

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// Estela del cursor. Cada paso (2 por frame):
// - deriva por un campo de ruido → la estela se estira en vetas (líneas), no en una mancha redonda
// - toma el máximo de los vecinos → se abre hacia afuera (repulsión)
// - cada pixel se apaga a un ritmo distinto (0.94–1.03 por paso) → al morir se parte en fragmentos
// - el trazo nuevo es un cono alrededor del segmento recorrido; más ancho cuanto más rápido el gesto
const TRAIL_FRAG = `
precision highp float;
uniform sampler2D u_prev;
uniform vec2 u_res;
uniform vec2 u_a;
uniform vec2 u_b;
uniform float u_aspect;
uniform float u_radius;
uniform float u_force;
uniform float u_time;
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * noise(p) + 0.3 * noise(p * 2.1 + 3.1) + 0.15 * noise(p * 4.3 + 7.7); }
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 o = 1.0 / u_res;
  vec2 np = uv * vec2(u_aspect, 1.0) * 2.0;
  vec2 nv = vec2(fbm(np + vec2(0.0, u_time * 0.08)), fbm(np + vec2(13.7, 4.2) - vec2(u_time * 0.08, 0.0)));
  vec2 dir = (nv - 0.5) * 2.4;
  float sp = mix(0.3, 1.2, nv.x);
  // la estela envejece en humo: cuanto más vieja (más tenue), más la arrastra y la ondula una turbulencia
  // fina, así el trazo deja de ser una línea recta y se abre en volutas al irse
  float m0 = texture2D(u_prev, uv).r;
  vec2 tp = uv * vec2(u_aspect, 1.0) * 7.0;
  vec2 tw = vec2(fbm(tp + vec2(u_time * 0.55, 1.3)), fbm(tp + vec2(5.1, -u_time * 0.5))) - 0.5;
  float age = 1.0 - smoothstep(0.15, 0.85, m0);   // 0 recién estampada · 1 casi apagada
  vec2 q = uv + dir * sp * 0.4 * o + tw * mix(0.6, 3.2, age) * o;
  float m = texture2D(u_prev, q).r;
  float g = max(max(texture2D(u_prev, q + vec2(o.x, 0.0)).r, texture2D(u_prev, q - vec2(o.x, 0.0)).r),
                max(texture2D(u_prev, q + vec2(0.0, o.y)).r, texture2D(u_prev, q - vec2(0.0, o.y)).r));
  float hs = hash(gl_FragCoord.xy + fract(u_time * 7.13) * 397.0);
  // se abre hacia los costados a medida que envejece: cada paso de expansión pierde
  // intensidad (g * k < g), así el borde se diluye solo y nunca llena la pantalla
  float k = mix(0.86, 0.955, hs);
  float v = max(m, g * k);
  // difuminado: lo viejo se promedia con sus vecinos (se ablanda y se esfuma), lo nuevo mantiene el trazo
  float avg = (m + texture2D(u_prev, q + vec2(o.x, o.y)).r + texture2D(u_prev, q - vec2(o.x, o.y)).r
             + texture2D(u_prev, q + vec2(o.x, -o.y)).r + texture2D(u_prev, q - vec2(o.x, -o.y)).r) * 0.2;
  v = mix(v, max(avg * 1.04, m * 0.97), 0.55 * age);
  // el -0.006 garantiza que llegue a cero (en 8 bits los restos chicos redondean hacia arriba y no mueren)
  // nunca crece en promedio: siempre termina de apagarse aunque se mueva mucho el cursor
  v = max(v * 0.995 * mix(0.965, 1.0, hs) - 0.001, 0.0);
  vec2 pa = (uv - u_a) * vec2(u_aspect, 1.0);
  vec2 ba = (u_b - u_a) * vec2(u_aspect, 1.0);
  float hh = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  float d = length(pa - ba * hh);
  float stamp = smoothstep(1.0, 0.35, d / max(u_radius, 1e-4)) * u_force;   // núcleo lleno, borde suave
  v = max(v, stamp);
  gl_FragColor = vec4(clamp(v, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_grainSeed;
uniform sampler2D u_trail;
uniform float u_debug;
uniform float u_level;    // intensidad de la luz (1 = hero; ~0.4 = secciones apagadas, como propagande)
uniform float u_grainAmount;
uniform float u_cover; // continuous field over the shared hero and clinic canvas
uniform float u_lightSpread; // width of the moving light ribbons
uniform float u_hero;     // 1: sombras detrás del titular y la bajada del hero
uniform float u_center;   // sombra suave al centro (textos centrados: CTA)
uniform float u_fine;     // 0 hero · 1 secciones apagadas: trama más chica y suave, grano que se sigue sintiendo
uniform vec2 u_vres;      // resolución "virtual" de la tela (en continuación = la del hero)
uniform vec2 u_offset;    // corrimiento de este canvas dentro de la tela (continuación: justo debajo del hero)
uniform float u_fadeLen;  // >0: el apagado crece de 0 a 1 en estos px desde el borde superior (continuación)
uniform sampler2D u_logo; // máscara del logo (alfa)
uniform float u_logoOn;   // 0: sin logo
uniform vec4 u_logoBox;   // centro (xy) y tamaño (zw) del logo, en uv del canvas
uniform float u_logoAmt;  // cuánta luz suma el logo
uniform float u_gray;     // 0 azul de la rampa · 1 gris neutro
uniform vec3 u_shape;     // forma de la tela: frecuencia de las franjas · deformación · velocidad de avance (1,1,1 = hero)
uniform vec4 u_lp;       // logo: empuje de la estela · dispersión · viento · granos que se apagan
uniform vec4 u_rep;      // repulsión: cursor (xy, uv) · radio (en altos) · fuerza
uniform vec2 u_repV;     // repulsión: hacia dónde se mueve el cursor (uv, suavizado): arrastra la arena
uniform vec4 u_rep2;     // repulsión: hueco · presencia del cursor (0..1) · borde de arena · grano de la repulsión
uniform float u_scrollOn;  // 1: el apagado también sigue al scroll (cambio de luz al salir del hero)
uniform float u_scrollDim; // 0 arriba de todo · 1 ya pasado el hero
uniform float u_weave;   // fuerza de la trama (teléfono: más suave, si no se lee como tela de jean)
uniform float u_px;      // px de dispositivo por px CSS (teléfono a 2x): trama y ruido se miden en px CSS
uniform float u_pass;      // 0: campo suave (luz + pliegues) a 1/4 de resolución · 1: imagen final
uniform vec2 u_fscale;     // px del canvas final por px de este pase (≈4 en el campo, 1 en la imagen)
uniform sampler2D u_field; // el campo suave del pase 0 (luz en 16 bits + corrimiento de la trama)
uniform float u_trailOn;   // 0: no hay estela viva → se saltean las lecturas de la textura y el ruido del humo
uniform float u_dimLevel;  // intensidad a la que baja cuando está apagado por scroll (= la de la sección de abajo)

// Rampa medida pixel a pixel de la referencia y girada de verde agua a nuestro azul:
// negro azulado → azul pizarra → gris azulado → gris claro frío. Desaturada: el azul es la mezcla, no un color fuerte.
vec3 ramp(float x) {
  // por encima de 1: destellos que llegan a blanco (antes se recortaban y el grano de las luces quedaba chato)
  if (x > 1.0) return mix(vec3(0.960, 0.968, 0.980), vec3(1.0), clamp((x - 1.0) / 0.3, 0.0, 1.0));
  x = max(x, 0.0);
  vec3 c0 = vec3(0.008, 0.035, 0.078);
  vec3 c1 = vec3(0.040, 0.094, 0.165);
  vec3 c2 = vec3(0.176, 0.259, 0.360);
  vec3 c3 = vec3(0.360, 0.420, 0.500);
  vec3 c4 = vec3(0.630, 0.660, 0.705);
  vec3 c5 = vec3(0.870, 0.890, 0.920);
  vec3 c6 = vec3(0.960, 0.968, 0.980);
  if (x < 0.12) return mix(c0, c1, x / 0.12);
  if (x < 0.28) return mix(c1, c2, (x - 0.12) / 0.16);
  if (x < 0.45) return mix(c2, c3, (x - 0.28) / 0.17);
  if (x < 0.65) return mix(c3, c4, (x - 0.45) / 0.20);
  if (x < 0.85) return mix(c4, c5, (x - 0.65) / 0.20);
  return mix(c5, c6, (x - 0.85) / 0.15);
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + 5.3; a *= 0.5; }
  return v;
}

// Ruido suave de 2 octavas: formas grandes de bordes limpios (tela), sin aspecto de nube
float fbm2(vec2 p) {
  return 0.66 * noise(p) + 0.34 * noise(p * 2.03 + 5.3);
}

void main() {
  // Dos pases con el mismo programa. La luz, las cintas, las máscaras y los pliegues son campos
  // suaves (cambian a lo largo de cientos de px): se calculan a 1/4 de resolución y se interpolan.
  // La trama, el grano y el humo son de 1 px: se calculan a resolución completa. Mismo dibujo,
  // ~4 veces menos trabajo por pixel.
  vec2 fcd = gl_FragCoord.xy * u_fscale;   // px del canvas final (en el pase 1 es gl_FragCoord)
  vec2 uv = fcd / u_res;
  // coordenadas de la tela compartida: en continuación seguimos el mismo dibujo del hero hacia abajo
  vec2 fcv = fcd + u_offset;
  vec2 p = (fcv - 0.5 * u_vres) / u_vres.y;   // y: -0.5..0.5 en el hero
  // cuánto apagado: fijo (u_fine) o creciendo desde arriba (continuación del hero)
  float fz = u_fadeLen > 0.0 ? u_fine * smoothstep(0.0, u_fadeLen, u_res.y - fcd.y) : u_fine;
  // cambio de luz con el scroll: al pasar el hero todo baja junto (hero y sección), al volver arriba se prende
  // con scroll manda SOLO el scroll (sin fundido propio por altura): hero y sección quedan siempre iguales en la unión
  if (u_scrollOn > 0.5) fz = u_scrollDim;
  float t = u_time;

  // Estela del cursor: humo. Ya viene difuminada, así que no hace anillos.
  // Sin estela viva (u_trailOn = 0) todo esto vale 0: se saltea (rama uniforme, igual en todos los píxeles)
  float tr = 0.0, tx = 0.0, ty = 0.0, smoke = 0.0;
  if (u_trailOn > 0.5) {
  vec2 px = 6.0 / u_res;
  tr = texture2D(u_trail, uv).r;
  tx = texture2D(u_trail, uv + vec2(px.x, 0.0)).r - texture2D(u_trail, uv - vec2(px.x, 0.0)).r;
  ty = texture2D(u_trail, uv + vec2(0.0, px.y)).r - texture2D(u_trail, uv - vec2(0.0, px.y)).r;
  if (u_pass > 0.5) {
  // La estela se compara contra ruido: con valor alto cubre todo; al apagarse quedan islas que se parten
  // se disuelve en grano: el umbral es mayormente ruido por pixel
  float nz = fbm2(gl_FragCoord.xy / (60.0 * u_px) + vec2(t * 0.12, -t * 0.08)) * 0.4 + hash(gl_FragCoord.xy + 17.0) * 0.6;
  // multiplicativo: sin estela no hay efecto (antes el ruido solo podía prender manchas fijas)
  // humo suave: semitransparente, sin bordes duros; el ruido solo lo motea un poco
  smoke = smoothstep(0.0, 0.4, tr * (0.75 + 0.5 * (1.0 - nz)));   // humo suave, semitransparente
  }
  }
  // sin desplazar la masa: eso generaba relieve

  float T = t * 2.0;   // la masa se reacomoda en pocos segundos, siempre suave
  float L;
  vec2 bend;
  if (u_pass < 0.5) {
  // ───── pase 0: campo suave ─────

  // Warp suave (solo para curvar la trama del tejido más abajo)
  vec2 wq = p * 0.85;
  vec2 w1 = vec2(fbm2(wq + vec2(0.0, T * 0.030)), fbm2(wq + vec2(5.2, 1.3) - vec2(T * 0.026, 0.0)));
  vec2 w2 = vec2(fbm2(wq * 1.3 + 1.4 * w1 + vec2(1.7, 9.2) + T * 0.018), fbm2(wq * 1.3 + 1.4 * w1 + vec2(8.3, 2.8) - T * 0.021));

  // Masa de luz como la referencia: 3 cintas anchas de bordes largos y limpios (no manchas).
  // Cada cinta sigue una curva suave que ondula, se angosta y se ensancha en partes, y donde dos
  // se cruzan se funden (mezcla "screen"). Entre ellas quedan lóbulos oscuros grandes y convexos.
  vec2 q = p + 0.07 * vec2(sin(p.y * 2.3 + t * 0.13), sin(p.x * 1.9 - t * 0.11));   // curva orgánica, muy lenta
  q += vec2(tx, ty) * 0.16;
  L = 0.0;
  {
    // cinta 1: banda empinada que baja en curva (la que cruza la pantalla de arriba hacia abajo-izq.)
    float a = 1.02; vec2 r = vec2(q.x * cos(a) + q.y * sin(a), -q.x * sin(a) + q.y * cos(a));
    float c = 0.02 + 0.06 * sin(t * 0.08) + 0.16 * sin(r.x * 1.5 + t * 0.15) + 0.05 * sin(r.x * 3.1 - t * 0.11 + 1.3);
    float w = 0.2 * u_lightSpread * (1.0 + 0.45 * sin(r.x * 1.9 - t * 0.13 + 0.7));
    float k = (1.0 - smoothstep(w * 0.05, w * 1.6, abs(r.y - c))) * 0.95;
    L = 1.0 - (1.0 - L) * (1.0 - k);
  }
  {
    // cinta 2: cuerpo ancho y bajo, casi horizontal, que se abre hacia la derecha
    float a = 0.14; vec2 r = vec2(q.x * cos(a) + q.y * sin(a), -q.x * sin(a) + q.y * cos(a));
    float c = -0.1 + 0.05 * sin(t * 0.07 + 2.0) + 0.12 * sin(r.x * 1.25 - t * 0.14 + 2.1) + 0.04 * sin(r.x * 2.9 + t * 0.1);
    float w = 0.25 * u_lightSpread * (1.0 + 0.4 * sin(r.x * 1.6 + t * 0.11 + 1.9));
    float k = (1.0 - smoothstep(w * 0.05, w * 1.6, abs(r.y - c))) * 0.85;
    L = 1.0 - (1.0 - L) * (1.0 - k);
  }
  {
    // resplandor ancho y tenue que se pasea (sin cruzar como cinta): suma volumen donde cae
    vec2 gc = vec2(0.45 * sin(t * 0.07 + 1.0), -0.05 + 0.18 * sin(t * 0.09 + 3.0));
    float g = exp(-dot((q - gc) * vec2(0.9, 1.4), (q - gc) * vec2(0.9, 1.4)) / (0.09 * u_lightSpread * u_lightSpread)) * 0.45;
    L = 1.0 - (1.0 - L) * (1.0 - g);
  }
  // un respiro muy leve adentro de la masa (la luz no es un plano), sin romper el borde
  L *= 0.9 + 0.12 * fbm2(p * 1.6 + vec2(t * 0.05, -t * 0.04));
  L = smoothstep(0.04, 0.92, L);

  // Que el texto respire: el titular (arriba izq.) y el subtítulo (abajo izq.) caen en sombra suave
  float head = exp(-pow((p.x + 0.36) / 0.76, 2.0) - pow((p.y - 0.22) / 0.17, 2.0));
  float sub = exp(-pow((p.x + 0.62) / 0.40, 2.0) - pow((p.y + 0.36) / 0.16, 2.0));
  L *= 1.0 - u_hero * (0.72 * head + 0.75 * sub);
  // textos centrados: sombra elíptica al medio (ancho relativo a la caja, no a la altura)
  vec2 pc = (uv - 0.5) * vec2(1.0, 1.0);
  float cen = exp(-pow(pc.x / 0.38, 2.0) - pow(pc.y / 0.48, 2.0));
  L *= 1.0 - u_center * cen;
  // apagado: la luz se curva (L²) para que quede casi todo en sombra y solo los picos brillen como un resplandor
  float lev = u_fine > 0.5 ? mix(1.0, u_level, fz) : (u_scrollOn > 0.5 ? mix(u_level, u_dimLevel, fz) : u_level);
  L = mix(L, 0.12 + 0.88 * L * L * L, fz) * lev;   // base 0.12: la sombra queda azul, no negra
  // corrimiento de la trama por los pliegues (en px)
  bend = vec2((w2.x - 0.5) * 22.0 + (w1.y - 0.5) * 8.0, (w2.y - 0.5) * 14.0);
  // luz en 16 bits repartida en dos canales (r alto, g bajo): la interpolación lineal la reconstruye exacta
  float v = clamp(L, 0.0, 2.0) * 0.5;
  gl_FragColor = vec4(floor(v * 255.0) / 255.0, fract(v * 255.0), bend.x / 32.0 + 0.5, bend.y / 16.0 + 0.5);
  return;
  }
  // ───── pase 1: imagen final, sobre el campo interpolado ─────
  vec4 F = texture2D(u_field, uv);
  L = (F.r + F.g / 255.0) * 2.0;
  bend = vec2((F.b - 0.5) * 32.0, (F.a - 0.5) * 16.0);

  // Cursor (medido contra la referencia): hunde la tela. La estela OSCURECE la luz (no la agrisa),
  // la trama sigue viéndose adentro, y en el borde queda un filo claro como el lomo de un pliegue.
  float sm = smoke;
  // Hacia un tono medio: en lo claro hunde, en lo oscuro levanta un par de capas (sin llegar a gris)
  // lo claro se agrisa un poco, lo oscuro sube un poco: velo, sin relieve
  // apagado: el cursor es mucho más sutil y actúa sobre las masas (las hunde), no levanta la sombra
  L *= 1.0 - sm * 0.12;

  // Trama de la tela (como la referencia): grilla de celdas de 6px con líneas oscuras finas,
  // que se dobla con los pliegues. Se ve en medios tonos y luces; el humo la borra.
  vec2 fc = fcv / u_px;
  // La estela también ondula la trama (los hilos se corren por donde pasó el cursor)
  // (bend viene del campo)
  // Medida sobre la referencia (FFT + autocorrelación): red de nudos de 8px x 5px girada ~7°.
  vec2 fr = mat2(0.9925, 0.1219, -0.1219, 0.9925) * (fc + bend);   // ~7°, medido por autocorrelación
  // dos redes (8x5px del hero y ~5x3px del apagado) que se funden según fz: así la trama se achica sin saltos
  float cx = abs(fract(fr.x / 8.0) - 0.5);
  float cy = abs(fract(fr.y / 5.0) - 0.5);
  float cx2 = abs(fract(fr.x / 4.96) - 0.5);
  float cy2 = abs(fract(fr.y / 3.1) - 0.5);
  // Nudo = cruce de los dos hilos (producto, no suma: la suma da rayas, el producto da puntos de tejido)
  float knotA = smoothstep(0.42, 0.10, cx) * (0.35 + 0.65 * smoothstep(0.50, 0.04, cy));
  float knotB = smoothstep(0.42, 0.10, cx2) * (0.35 + 0.65 * smoothstep(0.50, 0.04, cy2));
  float knot = mix(knotA, knotB, fz);   // puntos de ~2-3px en una red de 8x5px
  // Más marcada en los medios, más sutil en la luz plena (como la referencia); la estela la borra
  float wAmt = smoothstep(0.0, 0.22, L) * (1.0 - 0.7 * smoothstep(0.45, 0.9, L)) * mix(1.0, 0.55, fz) * u_weave;
  // Energía de cada hilo calibrada por FFT contra la referencia, por rango de brillo
  L *= 1.0 + (knot - 0.24) * 0.58 * wAmt;

  // Logo de arena: el isologo es luz extra hecha del mismo grano. El cursor lo barre como viento:
  // la estela empuja la máscara hacia afuera (gradiente), cada grano salta a un lugar al azar
  // (cuanto más fuerte la estela, más lejos) y parte de los granos se apaga. Al disiparse la estela
  // los granos vuelven solos a su lugar.
  if (u_logoOn > 0.5) {
    vec2 gj = vec2(hash(fc * 1.37 + 3.1), hash(fc * 0.73 + 9.2)) - 0.5;
    float storm = smoothstep(0.0, 0.55, tr);
    vec2 wind = vec2(fbm2(fc / 90.0 + t * 0.4), fbm2(fc / 90.0 + 7.3 - t * 0.35)) - 0.5;
    vec2 disp = vec2(tx, ty) * 0.09 * u_lp.x + gj * storm * 0.16 * u_lp.y + wind * storm * 0.05 * u_lp.z;
    disp.x *= u_res.y / u_res.x;
    // Repulsión limpia: los granos del logo se corren hacia afuera del cursor y se juntan en el borde
    // del círculo (sin copias, sin polvo ni granos que se apagan al azar). Es un mapeo radial que
    // conserva el área: un punto que estaba a distancia s del cursor se ve a d = sqrt(s² + h²·g(d)).
    // Al irse el cursor (presencia → 0) el hueco se cierra y cada grano vuelve a su lugar.
    vec2 asp = vec2(u_res.x / u_res.y, 1.0);
    vec2 dm = (uv - u_rep.xy) * asp;
    float d = length(dm);
    float R = max(u_rep.z, 1e-4);
    float h = R * u_rep.w * u_rep2.y;              // radio del hueco (0 sin cursor)
    float g = exp(-pow(d / (R * 1.7), 2.0));       // el empuje se apaga lejos del cursor
    // cada grano tiene su peso (u_rep2.w = cuánto varía): unos vuelan más lejos que otros, así el
    // borde del hueco es arena y no un círculo perfecto
    float gw = 1.0 + u_rep2.w * (hash(fc * 2.31 + 1.7) - 0.5);
    float hh = h * h * g * gw * gw;
    float s = sqrt(max(d * d - hh, 0.0));
    vec2 src = uv + disp - (dm / asp) * (1.0 - s / max(d, 1e-5));
    // al mover el cursor la arena se arrastra un poco en esa dirección (se toma de atrás)
    src -= u_repV * g * u_rep2.y * 1.3 * gw;
    float px = 1.5 / u_res.y;
    float open = smoothstep(hh, hh + 2.0 * d * px + px * px, d * d);
    vec2 luv = (src - u_logoBox.xy) / u_logoBox.zw + 0.5;
    float inside = step(0.0, luv.x) * step(luv.x, 1.0) * step(0.0, luv.y) * step(luv.y, 1.0);
    float lm = texture2D(u_logo, luv).a * inside * open;
    // la arena comprimida contra el borde brilla apenas más (se ve que fue empujada)
    lm *= 1.0 + u_rep2.z * u_rep2.y * smoothstep(0.0, 1.0, hh / max(d * d, 1e-6));
    // la estela del cursor (no la repulsión) puede seguir apagando granos si se pide
    float drop = storm * u_lp.w;
    float keep = step(hash(fc + 41.7 + floor(t * 12.0)), 1.0 - 0.7 * drop);
    lm *= mix(1.0, keep, drop);
    // la luz de la tela respira adentro del logo: nunca es un sello plano
    vec2 w1l = vec2(fbm2(p * 0.85 + vec2(0.0, T * 0.030)), fbm2(p * 0.85 + vec2(5.2, 1.3) - vec2(T * 0.026, 0.0)));
    float lb = 0.75 + 0.45 * fbm2(p * 2.2 + w1l * 1.1 + vec2(T * 0.02, 0.0));
    L += lm * u_logoAmt * lb * (0.7 + 0.6 * hash(fc * 0.91 + 5.0));
  }

  // Arena: dither con grano fijo (no vibra). Más fino que antes para que la trama se lea.
  // Grano asimétrico como la referencia (sesgo +1 medido): base más oscura con destellos claros sueltos.
  // En las luces vuelve a ser parejo.
  // grano por píxel de dispositivo (no por px CSS): en teléfono queda más chico y definido; en desktop (1x) es igual
  float hn = hash(fcv + u_grainSeed * 61.7);
  float skewAmt = 1.0 - 0.75 * smoothstep(0.55, 0.9, L);
  // granos más separados: más píxeles quedan en la base y los destellos claros aparecen sueltos (cúbico)
  float n = mix(hn - 0.5, (hn * hn * hn - 0.25) * 1.12, skewAmt);
  // Curva ajustada a 5 puntos medidos en la referencia (desvío del grano por nivel de luz)
  float amp = (0.12 + 1.05 * L - 0.35 * L * L) * (0.94 - 0.21 * exp(-pow((L - 0.27) / 0.14, 2.0)));
  // los destellos se juntan en los nudos del tejido y entre nudos queda más oscuro (como la referencia)
  amp *= 1.0 + (knot - 0.24) * 1.1 * wAmt * smoothstep(0.15, 0.40, L);
  // apagado: con poca luz el grano casi desaparecía; se le da un piso para que la arena se siga sintiendo
  amp = mix(amp, max(amp * 0.5, 0.075), fz);

  vec3 col = ramp(L + n * amp * u_grainAmount);
  if (u_cover > 0.5) {
    // Compress concentrated highlights without flattening the darker moving fabric.
    col = col / (vec3(1.0) + 0.62 * col);
    // A restrained brand-blue layer lives in the midtones, beneath the grain.
    float blueLayer = smoothstep(0.12, 0.38, L) * (1.0 - smoothstep(0.62, 0.95, L));
    col = mix(col, col * vec3(0.68, 1.06, 1.18), blueLayer * 0.38);
  }
  // en secciones apagadas el gris entra junto con el apagado (sin corte de color contra el hero)
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), u_gray * ((u_fine > 0.5 || u_scrollOn > 0.5) ? fz : 1.0));
  gl_FragColor = vec4(col, 1.0);
  if (u_debug > 0.5) gl_FragColor = vec4(vec3(smoke), 1.0);   // ?trail=debug: solo la estela
}
`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("[GrainFlow] shader:", gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function link(gl, fragSrc) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, "a_pos");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  return prog;
}

function makeTarget(gl, w, h) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fb, w, h };
}

/* level: intensidad de la luz (1 hero, ~0.4 apagado) · heroMasks: sombras del texto del hero ·
   center: sombra al centro para textos centrados · announce: avisa a la pantalla de carga ·
   muted: versión apagada para secciones (menos luz, trama más chica, mismo grano) ·
   timeOffset: arranca en otro momento del movimiento (que dos secciones no se vean iguales) */
// Reloj compartido: todas las instancias se mueven en el mismo tiempo, así una sección puede
// continuar el dibujo del hero sin desfasarse (aunque haya estado pausada fuera de pantalla)
const CLOCK0 = typeof performance !== "undefined" ? performance.now() : 0;

export default function GrainFlowBackground({ poster, className = "", style = {}, muted = false, level = muted ? 0.22 : 1, grainAmount = 1, heroMasks = false, lightSpread = 1, center = 0, announce = false, timeOffset = 0, desktopOnly = false, continueFrom = null, coverHero = null, fadeLen = 900, logo = null, trailScale = 1, gray = 0, dimOnScroll = false, dimLevel = 0.14, live = null, shape = null }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // desktopOnly: en teléfono no corre WebGL (batería); queda el color de fondo
    if (desktopOnly && window.matchMedia("(max-width:599.95px)").matches) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: true });   // true: se redibuja solo la franja visible y el resto conserva lo último
    // Avisa a la pantalla de carga (index.html) que el fondo ya está listo
    const signalReady = () => { if (announce) window.dispatchEvent(new Event("grainflow:ready")); };
    if (!gl) { signalReady(); return; } // queda el poster

    // sin dither: el campo guarda la luz en 16 bits repartida en dos canales de 8 y el dither la ensuciaría
    gl.disable(gl.DITHER);
    const prog = link(gl, FRAG);
    const trailProg = link(gl, TRAIL_FRAG);
    if (!prog || !trailProg) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const U = (p, n) => gl.getUniformLocation(p, n);
    const u = {
      vres: U(prog, "u_vres"), offset: U(prog, "u_offset"), fadeLen: U(prog, "u_fadeLen"),
      cover: U(prog, "u_cover"), lightSpread: U(prog, "u_lightSpread"), level: U(prog, "u_level"), grainAmount: U(prog, "u_grainAmount"), fine: U(prog, "u_fine"), hero: U(prog, "u_hero"), center: U(prog, "u_center"),
      res: U(prog, "u_res"), debug: U(prog, "u_debug"), time: U(prog, "u_time"), seed: U(prog, "u_grainSeed"), trail: U(prog, "u_trail"),
      tPrev: U(trailProg, "u_prev"), tRes: U(trailProg, "u_res"), tA: U(trailProg, "u_a"), tB: U(trailProg, "u_b"),
      logo: U(prog, "u_logo"), logoOn: U(prog, "u_logoOn"), logoBox: U(prog, "u_logoBox"), logoAmt: U(prog, "u_logoAmt"), gray: U(prog, "u_gray"), lp: U(prog, "u_lp"), shape: U(prog, "u_shape"), rep: U(prog, "u_rep"), rep2: U(prog, "u_rep2"), repV: U(prog, "u_repV"),
      scrollOn: U(prog, "u_scrollOn"), trailOn: U(prog, "u_trailOn"), pass: U(prog, "u_pass"), fscale: U(prog, "u_fscale"), field: U(prog, "u_field"), px: U(prog, "u_px"), weave: U(prog, "u_weave"), scrollDim: U(prog, "u_scrollDim"), dimLevel: U(prog, "u_dimLevel"),
      tAspect: U(trailProg, "u_aspect"), tRadius: U(trailProg, "u_radius"), tForce: U(trailProg, "u_force"), tTime: U(trailProg, "u_time"),
    };

    // Logo (opcional): se sube a la unidad 1; la 0 queda para la estela
    let logoTex = null;
    let logoReady = false;
    if (logo?.src) {
      logoTex = gl.createTexture();
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!logoTex) return;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, logoTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.activeTexture(gl.TEXTURE0);
        logoReady = true;
      };
      img.src = logo.src;
    }

    const debugTrail = new URLSearchParams(window.location.search).get("trail") === "debug";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let running = false;
    let targets = [];
    let field = null;

    let pxScale = 1;
    // Medidas que el dibujo usa en cada cuadro: se cachean y se actualizan con ResizeObserver.
    // Leer clientHeight/offsetHeight a 30 fps forzaba layout sincrónico en pleno scroll.
    let cw = canvas.clientWidth, ch = canvas.clientHeight;
    const hostSel = continueFrom || coverHero;
    let hostEl = hostSel ? document.querySelector(hostSel) : null;
    let hostH = hostEl ? hostEl.clientHeight : 0;
    let heroEl = dimOnScroll ? document.querySelector("#hero-home") : null;
    let heroH = heroEl ? heroEl.offsetHeight : window.innerHeight;
    const measureHosts = () => {
      if (hostSel && !hostEl) hostEl = document.querySelector(hostSel);
      if (dimOnScroll && !heroEl) heroEl = document.querySelector("#hero-home");
      hostH = hostEl ? hostEl.clientHeight : 0;
      heroH = heroEl ? heroEl.offsetHeight : window.innerHeight;
    };
    const resize = () => {
      cw = canvas.clientWidth; ch = canvas.clientHeight;
      measureHosts();
      // canvas chicos (íconos): se dibujan a la densidad real de la pantalla para que el grano tenga definición
      // teléfono: a 1x el shader se estiraba ~3x y se veía borroso; 1.5x lo define sin trabar la GPU
      // (2x eran 4 veces los píxeles y el teléfono perdía frames). Tope de ~1.1 MP por canvas.
      const phone = window.matchMedia("(max-width:899.95px)").matches;
      // teléfono a 2x: como solo se dibuja la franja visible, el costo ya no depende del alto del canvas.
      // Topes por memoria y por el máximo de la GPU (alto ≤ 8192 px, área ≤ 4.2 MP).
      let dpr = canvas.clientWidth < 240 ? Math.min(window.devicePixelRatio || 1, 3) * 2 : phone ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      if (phone && canvas.clientWidth >= 240) {
        const area = canvas.clientWidth * canvas.clientHeight * dpr * dpr;
        if (area > 4.2e6) dpr = dpr * Math.sqrt(4.2e6 / area);
        dpr = Math.max(1, Math.min(dpr, 8192 / Math.max(canvas.clientHeight, 1)));
      }
      pxScale = canvas.clientWidth < 240 ? 1 : dpr;
      const w = Math.min(Math.round(canvas.clientWidth * dpr), 1920);
      const h = Math.round(canvas.clientHeight * (w / Math.max(canvas.clientWidth, 1)));
      // targets vacío también: en StrictMode el segundo montaje encuentra el canvas ya dimensionado
      if (canvas.width !== w || canvas.height !== h || !targets.length) {
        canvas.width = w;
        canvas.height = h;
        targets.forEach((t) => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
        if (field) { gl.deleteTexture(field.tex); gl.deleteFramebuffer(field.fb); }
        field = makeTarget(gl, Math.max(1, Math.ceil(w / 4)), Math.max(1, Math.ceil(h / 4)));   // campo suave: 1/16 de los píxeles
        const tw = Math.max(1, Math.round(w / (2 * pxScale))), th = Math.max(1, Math.round(h / (2 * pxScale)));   // la estela es humo: no necesita la densidad extra   // estela a media resolución: se difumina menos por paso
        targets = [makeTarget(gl, tw, th), makeTarget(gl, tw, th)];
      }
    };

    // Mouse en uv del canvas (0..1, y hacia arriba). La estela usa el tramo recorrido desde el frame anterior.
    const cur = { x: -1, y: -1, has: false };
    const last = { x: -1, y: -1 };
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      cur.x = (e.clientX - r.left) / Math.max(r.width, 1);
      cur.y = 1 - (e.clientY - r.top) / Math.max(r.height, 1);
      if (!cur.has) { last.x = cur.x; last.y = cur.y; cur.has = true; }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // Teléfono: el navegador corta pointermove apenas el dedo scrollea; con touchmove la estela sigue
    // al dedo también mientras se desliza la página. Cada toque nuevo arranca un trazo (sin línea
    // desde donde quedó el anterior).
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const onTouchMove = (e) => { const t = e.touches[0]; if (t) onMove(t); };
    const onTouchStart = (e) => { cur.has = false; onTouchMove(e); };
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    // teléfono: las secciones apagadas casi no se veían; más luz (la velocidad queda igual: más rápida a 30 fps se ve a saltos)
    const phoneBoost = window.matchMedia("(max-width:599.95px)").matches;
    const phoneWeave = window.matchMedia("(max-width:899.95px)").matches;
    const speed = reduced ? 0.35 : 1;
    const rep = { x: 0.5, y: 0.5, p: 0 };   // cursor suavizado para la repulsión del logo

    let lastT = 6.0 + timeOffset + ((performance.now() - CLOCK0) / 1000) * speed;
    let prevT = lastT;
    let vel = 0; // velocidad del gesto en altos de pantalla por segundo, suavizada
    let lastStamp = -1e9, trailLive = false;
    // franja visible (px CSS) con margen, para no dibujar las partes del canvas que están fuera de pantalla
    const BAND_MARGIN = 220;
    const draw = (t, band = false) => {
      // 1) estela: dos pasos por frame (el humo evoluciona a 60 pasos/s aunque dibujemos a 30 fps)
      const dt = Math.max(t - prevT, 1 / 120);
      prevT = t;
      const dist = Math.hypot((cur.x - last.x) * (canvas.width / canvas.height), cur.y - last.y);
      vel += (dist / dt - vel) * 0.35;
      const moving = cur.has && dist > 0.0005;
      // más rápido → trazo más ancho y más fuerte (gesto lento = marca leve, como la referencia)
      // live: objeto que se lee en cada frame (el lab lo cambia con sliders)
      const LV = live || {};
      const trailHeightScale = coverHero && hostEl ? hostH / Math.max(ch, 1) : 1;
      const radius = 0.038 * trailHeightScale * (LV.trailScale ?? trailScale) * (0.4 + 0.6 * Math.min(vel / 1.2, 1)) * (coarse ? 0.55 : 1);   // trazo fino; con el dedo, más fino todavía
      if (moving) lastStamp = t;
      // la estela se apaga sola en ~6 s: sin trazos nuevos en 9 s no hay nada que simular ni muestrear
      trailLive = debugTrail || t - lastStamp < 9;
      if (trailLive) {
      gl.useProgram(trailProg);
      gl.uniform1f(u.tAspect, canvas.width / canvas.height);
      gl.uniform1i(u.tPrev, 0);
      gl.activeTexture(gl.TEXTURE0);
      for (let k = 0; k < 2; k++) {
        const [src, dst] = targets;
        gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
        gl.viewport(0, 0, dst.w, dst.h);
        gl.bindTexture(gl.TEXTURE_2D, src.tex);
        gl.uniform2f(u.tRes, dst.w, dst.h);
        gl.uniform2f(u.tA, last.x, last.y);
        gl.uniform2f(u.tB, cur.x, cur.y);
        gl.uniform1f(u.tTime, t + k * 0.0167);
        gl.uniform1f(u.tRadius, radius);
        gl.uniform1f(u.tForce, moving && k === 0 ? Math.min(0.35 + vel / 0.9, 1) : 0); // solo estampa si el cursor se movió
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        targets = [dst, src];
      }
      }
      last.x = cur.x; last.y = cur.y;
      const trailTex = targets[0].tex;

      // 2) imagen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.bindTexture(gl.TEXTURE_2D, trailTex);
      gl.uniform1i(u.trail, 0);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      // continuación: la tela mide lo que el hero y este canvas va pegado debajo
      const host = hostEl;
      const k = canvas.width / Math.max(cw, 1);
      const vh = host ? hostH * k : canvas.height;
      gl.uniform2f(u.vres, canvas.width, vh);
      gl.uniform2f(u.offset, 0, host ? (coverHero ? vh - canvas.height : -canvas.height) : 0);
      gl.uniform1f(u.fadeLen, host ? fadeLen * k : 0);
      gl.uniform1f(u.time, t);
      gl.uniform1f(u.trailOn, trailLive ? 1 : 0);
      gl.uniform1f(u.debug, debugTrail ? 1 : 0);
      // teléfono: la trama un poco más chica (en 390 px de ancho la de escritorio se leía como tela de jean)
      gl.uniform1f(u.px, pxScale * (phoneWeave ? 1.35 : 1));
      gl.uniform1f(u.weave, phoneWeave ? (muted ? 0 : 0.5) : 1);
      gl.uniform1f(u.level, (LV.level ?? level) * (phoneBoost && muted ? 1.25 : 1));
      gl.uniform1f(u.grainAmount, grainAmount);
      gl.uniform1f(u.cover, coverHero ? 1 : 0);
      gl.uniform1f(u.lightSpread, lightSpread);
      gl.uniform1f(u.hero, heroMasks ? 1 : 0);
      gl.uniform1f(u.center, center);
      gl.uniform1f(u.fine, muted ? 1 : 0);
      // logo: centro (x, y en uv, y hacia arriba) y alto relativo al canvas; el ancho sale del aspecto
      gl.uniform1i(u.logo, 1);
      gl.uniform1f(u.logoOn, logoReady ? 1 : 0);
      if (logoReady) {
        const ar = canvas.width / Math.max(canvas.height, 1);
        const lh = (typeof logo.h === "function" ? logo.h(cw) : logo.h) ?? 1;
        const lx = (typeof logo.x === "function" ? logo.x(canvas.clientWidth) : logo.x) ?? 0.5;
        gl.uniform4f(u.logoBox, lx, logo.y ?? 0.5, lh / ar, lh);
        gl.uniform1f(u.logoAmt, LV.amount ?? logo.amount ?? 0.45);
        // repulsión: sigue al cursor con inercia y aparece/desaparece al entrar/salir del canvas
        const R = { ...logo, ...LV };
        const inside = cur.has && cur.x >= 0 && cur.x <= 1 && cur.y >= 0 && cur.y <= 1;
        if (rep.p < 0.01 && inside) { rep.x = cur.x; rep.y = cur.y; }
        const fol = R.follow ?? 0.25;
        // dirección del gesto (lo que el cursor le lleva de ventaja al centro de la repulsión), suavizada y con tope
        let vx = (cur.x - rep.x), vy = (cur.y - rep.y);
        const vl = Math.hypot(vx, vy), vmax = 0.06;
        if (vl > vmax) { vx *= vmax / vl; vy *= vmax / vl; }
        rep.vx = (rep.vx || 0) + (vx - (rep.vx || 0)) * 0.2;
        rep.vy = (rep.vy || 0) + (vy - (rep.vy || 0)) * 0.2;
        rep.x += (cur.x - rep.x) * fol;
        rep.y += (cur.y - rep.y) * fol;
        rep.p += ((inside ? 1 : 0) - rep.p) * (R.fade ?? 0.12);
        gl.uniform4f(u.lp, R.trailPush ?? 1, R.scatter ?? 1, R.wind ?? 1, R.dropout ?? 1);
        gl.uniform4f(u.rep, rep.x, rep.y, R.radius ?? 0.28, R.strength ?? 0.55);
        gl.uniform4f(u.rep2, R.hole ?? 0.6, rep.p, R.rim ?? 0.5, R.grain ?? 0.6);
        gl.uniform2f(u.repV, rep.vx * rep.p, rep.vy * rep.p);
      }
      gl.uniform1f(u.gray, LV.gray ?? gray);
      const SH = { ...(shape || {}), ...LV };
      gl.uniform3f(u.shape, SH.freq ?? 1, SH.warp ?? 1, SH.flow ?? 1);
      // scroll: 0 con el hero entero en pantalla, 1 cuando ya se pasó buena parte (cambio de luz)
      let sd = 0;
      if (dimOnScroll) {
        const hh = heroH;
        // tramo largo (del 10% al 100% del hero) y curva suave en las dos puntas: el cambio de luz no se nota como barrido
        const x = Math.min(Math.max((window.scrollY - hh * 0.1) / (hh * 0.9), 0), 1);
        sd = x * x * x * (x * (x * 6 - 15) + 10);
      }
      gl.uniform1f(u.scrollOn, dimOnScroll ? 1 : 0);
      gl.uniform1f(u.scrollDim, sd);
      gl.uniform1f(u.dimLevel, dimLevel * (phoneBoost ? 1.4 : 1));
      gl.uniform1f(u.seed, 0.0); // grano fijo: no vibra; cambia de color solo cuando la luz se mueve encima (arena)
      // El buffer de WebGL puede descartarse después de cada presentación. Dibujar solo
      // una franja deja zonas sin contenido al hacer scroll, especialmente en móviles.
      // pase 0: campo suave a 1/4 (la textura del campo no puede estar enlazada mientras se escribe)
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, field.fb);
      gl.viewport(0, 0, field.w, field.h);
      gl.uniform1i(u.field, 2);
      gl.uniform1f(u.pass, 0);
      gl.uniform2f(u.fscale, canvas.width / field.w, canvas.height / field.h);
      let by = 0, bh = canvas.height;
      if (band) {
        const r = canvas.getBoundingClientRect();
        const y0 = Math.max(0, -r.top - BAND_MARGIN), y1 = Math.min(ch, window.innerHeight - r.top + BAND_MARGIN);
        if (y1 <= y0) return;
        const kk = canvas.height / Math.max(ch, 1);
        by = Math.max(0, Math.floor((ch - y1) * kk)); bh = Math.min(canvas.height - by, Math.ceil((y1 - y0) * kk) + 1);
      }
      const clip = band && bh < canvas.height;
      if (clip) {
        gl.enable(gl.SCISSOR_TEST);
        const fk = field.h / canvas.height;
        const fy = Math.max(0, Math.floor(by * fk) - 2);
        gl.scissor(0, fy, field.w, Math.min(field.h - fy, Math.ceil(bh * fk) + 4));
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (clip) gl.scissor(0, by, canvas.width, bh);
      // pase 1: imagen final a resolución completa
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, field.tex);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(u.pass, 1);
      gl.uniform2f(u.fscale, 1, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (clip) gl.disable(gl.SCISSOR_TEST);
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw(lastT);
    });
    ro.observe(canvas);
    if (hostEl) ro.observe(hostEl);
    if (heroEl && heroEl !== hostEl) ro.observe(heroEl);

    resize();
    draw(lastT);
    canvas.style.opacity = "1";
    // dos frames: el primero compila/sube todo a la GPU, en el segundo ya está en pantalla
    requestAnimationFrame(() => requestAnimationFrame(signalReady));

    let raf = 0;
    let visible = true;
    let prev = 0;
    let elapsed = lastT;
    const FRAME = 1000 / 30;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!prev) prev = now;
      const dt = now - prev;
      if (dt < FRAME) return;
      prev = now - (dt % FRAME);
      elapsed = 6.0 + timeOffset + ((now - CLOCK0) / 1000) * speed;
      lastT = elapsed;
      draw(elapsed, true);
    };
    const start = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      prev = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    }, { threshold: 0, rootMargin: "240px 0px" });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      // Sin loseContext(): en StrictMode el efecto corre dos veces y el segundo getContext
      // devolvería el mismo contexto ya perdido (canvas en blanco).
      targets.forEach((t) => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
      if (field) { gl.deleteTexture(field.tex); gl.deleteFramebuffer(field.fb); field = null; }
      if (logoTex) { gl.deleteTexture(logoTex); logoTex = null; }
      gl.deleteProgram(prog);
      gl.deleteProgram(trailProg);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <div
      className={className}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#030a19",
        backgroundImage: poster ? `url(${poster})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        pointerEvents: "none",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          opacity: 0,
          transition: "opacity 600ms ease-out",
        }}
      />
    </div>
  );
}
