import React, { useMemo, useState } from "react";
import { Box, Dim, IsoFrame, P, box3, iso } from "./iso.jsx";
import "./IsoFigures.css";

/* Cuatro objetos isométricos interactivos, uno por pestaña de "Resultados".
   Lenguaje de dibujo técnico (como las láminas de accessgrid): trazo fino, cotas con medida,
   rayado en vez de sombra y un único acento que marca lo que está "vivo".
   Cada objeto produce algo al tocarlo (lectura abajo a la derecha) y usa solo datos del sitio. */

const cycle = (i, n, dir) => (i + dir + n) % n;
const arrows = (cur, set, n) => (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowDown") { set(cycle(cur, n, 1)); e.preventDefault(); }
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") { set(cycle(cur, n, -1)); e.preventDefault(); }
};
const pts = (list) => list.map((p) => p.join(",")).join(" ");

/* ═════════ Fig 1 · Credenciales ═════════
   Fichero con cuatro credenciales (formato ID-1, 85,6 × 54 mm). La elegida sube y muestra
   sus cotas; las de adelante tapan la parte baja de las de atrás, como en un fichero real. */
const CREDS = [
  { k: "FILACP", sub: ["Federación Ibero", "Latinoamericana"] },
  { k: "SCPREU", sub: ["Sociedad de Cirugía", "Plástica del Uruguay"] },
  { k: "ALAM", sub: ["Asociación Latinoamericana", "de Microcirugía"] },
  { k: "UB", sub: ["Universitat de Barcelona", "Maestría en Cirugía Mamaria"] },
];
const CARD_W = 128;
const CARD_H = 81; // 128 × 81 = proporción ID-1

function CredentialCard({ c, i, on, onPick }) {
  const y = 12 + i * 15;
  return (
    <g className={`press card ${on ? "lift sel" : ""}`} onClick={onPick}>
      <Box x={11} y={y} z={8} w={CARD_W} d={3} h={CARD_H} r={5} className={on ? "live" : ""} />
      <g transform={iso.FRONT(11, y + 3, 8 + CARD_H)}>
        <text className={`nm ${on ? "on" : ""}`} x="10" y="17" fontSize="10.5">{c.k}</text>
        <text className="lbl" x="10" y="26" fontSize="5.2">{c.sub[0]}</text>
        <text className="lbl" x="10" y="32.5" fontSize="5.2">{c.sub[1]}</text>
        <circle className={on ? "stroke-live" : "detail"} cx="111" cy="17" r="8.5" />
        <circle className="detail dash" cx="111" cy="17" r="5.2" />
        <path className={`check ${on ? "show" : ""}`} d="M106.6 17.2 l3.1 3.1 l5.6 -6.3" />
        <rect className="detail" x="10" y="40" width="30" height="32" rx="3" />
        <rect x="10" y="40" width="30" height="32" rx="3" fill="url(#iso-hatch)" />
        <text className={`nm small ${on ? "on" : ""}`} x="48" y="56" fontSize="7.2">Dr. Guzmán Ripoll</text>
        <text className="lbl" x="48" y="64" fontSize="5">CIRUJANO PLÁSTICO</text>
        <rect className="detail" x="104" y="54" width="15" height="12" rx="2" />
        <path className="detail" d="M104 60 H119 M111.5 54 V66" />
        {on && (
          <>
            <Dim x1={0} y1={-9} x2={CARD_W} y2={-9} label="85,6 mm" />
            <Dim x1={CARD_W + 8} y1={0} x2={CARD_W + 8} y2={CARD_H} label="54 mm" />
          </>
        )}
      </g>
    </g>
  );
}

export function IsoCredenciales() {
  const [sel, setSel] = useState(0);
  const points = useMemo(() => [...box3(0, 0, 0, 150, 80, 150)], []);
  return (
    <IsoFrame
      fig={1}
      name="Credenciales"
      hint="Tocá una credencial"
      readout={`${CREDS[sel].k.toLowerCase()} · ${CREDS[sel].sub.join(" ").toLowerCase()}`}
      label="Fichero isométrico con cuatro credenciales del Dr. Guzmán Ripoll. Tocá una o usá las flechas para verla completa."
      points={points}
      onKey={arrows(sel, setSel, CREDS.length)}
    >
      <defs>
        <pattern id="iso-hatch" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="3.4" className="hatch" />
        </pattern>
      </defs>
      {/* base, pared trasera e izquierda */}
      <Box x={0} y={0} z={0} w={150} d={80} h={8} r={4} />
      <Box x={0} y={0} z={8} w={150} d={6} h={22} r={2} />
      <Box x={0} y={6} z={8} w={6} d={68} h={22} r={2} />
      {CREDS.map((c, i) => (
        <CredentialCard key={c.k} c={c} i={i} on={i === sel} onPick={() => setSel(i)} />
      ))}
      {/* pared derecha y frente: tapan la parte baja de las tarjetas */}
      <Box x={144} y={6} z={8} w={6} d={68} h={22} r={2} />
      <Box x={0} y={74} z={8} w={150} d={6} h={22} r={2} />
      <g transform={iso.FRONT(0, 80, 30)}>
        <text className="lbl" x="10" y="13" fontSize="5.6">CREDENCIALES · 04</text>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} className={i === sel ? "tick on" : "tick"} x={112 + i * 7} y="8.5" width="4" height="4" rx="1" />
        ))}
      </g>
    </IsoFrame>
  );
}

/* ═════════ Fig 2 · Simulación 3D ═════════
   Escáner con torso en nube de puntos. El contorno sale de una curva anatómica (medio
   ancho en función de la altura); los puntos se agrandan hacia el centro: volumen sin sombras. */
const TORSO_H = 150;
const CX = 60;
// [altura relativa, medio ancho relativo a la altura]
const SHAPE_ANTES = [[0, 0.07], [0.06, 0.075], [0.1, 0.17], [0.14, 0.28], [0.2, 0.3], [0.3, 0.28], [0.4, 0.265], [0.52, 0.21], [0.6, 0.198], [0.72, 0.245], [0.84, 0.28], [0.94, 0.268], [1, 0.25]];
const SHAPE_DESPUES = [[0, 0.07], [0.06, 0.075], [0.1, 0.17], [0.14, 0.28], [0.2, 0.3], [0.3, 0.282], [0.4, 0.272], [0.52, 0.205], [0.6, 0.186], [0.72, 0.24], [0.84, 0.278], [0.94, 0.268], [1, 0.25]];

function halfWidth(shape, t) {
  for (let i = 1; i < shape.length; i++) {
    const [t1, w1] = shape[i];
    const [t0, w0] = shape[i - 1];
    if (t <= t1) {
      const u = (t - t0) / (t1 - t0);
      return (w0 + (w1 - w0) * (1 - Math.cos(Math.PI * u)) / 2) * TORSO_H;
    }
  }
  return shape[shape.length - 1][1] * TORSO_H;
}
function torsoSides(shape) {
  const left = [];
  const right = [];
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const hw = halfWidth(shape, t);
    left.push(`${(CX - hw).toFixed(2)},${(t * TORSO_H).toFixed(2)}`);
    right.push(`${(CX + hw).toFixed(2)},${(t * TORSO_H).toFixed(2)}`);
  }
  return [`M${left.join(" L")}`, `M${right.join(" L")}`];
}
function torsoDots(shape) {
  const out = [];
  const step = 4.2;
  for (let y = 3; y < TORSO_H - 1; y += step) {
    const t = y / TORSO_H;
    const hw = halfWidth(shape, t) - 1.5;
    const row = Math.round(y / step) % 2 ? step / 2 : 0; // tresbolillo
    for (let x = CX - hw + row; x <= CX + hw; x += step) {
      const u = (x - CX) / hw;
      const body = Math.sqrt(Math.max(0, 1 - u * u)); // superficie redondeada
      const r = 0.35 + 0.95 * body * (0.8 + 0.2 * Math.sin(Math.PI * t));
      out.push([x, y, r, 0.25 + 0.75 * body]);
    }
  }
  return out;
}

export function IsoSimulacion() {
  const [mode, setMode] = useState("antes");
  const after = mode === "despues";
  const shapeNow = after ? SHAPE_DESPUES : SHAPE_ANTES;
  const dots = useMemo(() => torsoDots(shapeNow), [shapeNow]);
  const sidesNow = useMemo(() => torsoSides(shapeNow), [shapeNow]);
  const sidesBefore = useMemo(() => torsoSides(SHAPE_ANTES), []);
  const fold = after ? 7 : 3.5; // pliegue submamario: más marcado después
  const points = useMemo(() => [...box3(0, 0, 0, 170, 150, 196)], []);
  return (
    <IsoFrame
      fig={2}
      name="Simulación 3D"
      hint="Antes / después"
      readout={`crisalix 3d · ${after ? "después" : "antes"}`}
      label="Escáner isométrico con un torso en nube de puntos. Dos teclas alternan la simulación entre antes y después."
      points={points}
      onKey={arrows(after ? 1 : 0, (i) => setMode(i ? "despues" : "antes"), 2)}
    >
      {/* plataforma, columnas y travesaño */}
      <Box x={0} y={0} z={0} w={170} d={150} h={12} r={6} />
      <g transform={iso.TOP(0, 0, 12)}>
        <circle className="detail dash" cx="85" cy="74" r="52" />
        <circle className="detail" cx="85" cy="74" r="40" />
      </g>
      <Box x={4} y={6} z={12} w={12} d={12} h={172} r={3} />
      <Box x={154} y={6} z={12} w={12} d={12} h={172} r={3} />
      <Box x={4} y={6} z={184} w={162} d={12} h={10} r={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={iso.FRONT(154, 18, 168 - i * 22)}>
          <rect className={`led ${after ? "on" : ""}`} x="4" y="0" width="4" height="10" rx="1.5" />
        </g>
      ))}
      {/* el torso sobre un plano frontal a media profundidad */}
      <g transform={iso.FRONT(25, 74, 12 + 160)}>
        <g transform="translate(0 6)">
          {dots.map(([x, y, r, a], i) => (
            <circle key={i} className="pt" cx={x} cy={y} r={r} style={{ opacity: a }} />
          ))}
          {after && sidesBefore.map((d, i) => <path key={`b${i}`} className="detail dash" d={d} />)}
          {sidesNow.map((d, i) => <path key={`n${i}`} className="contour" d={d} />)}
          <path className="contour thin" d={`M${CX - 30} ${TORSO_H * 0.4} q11 ${fold} 22 0 M${CX + 8} ${TORSO_H * 0.4} q11 ${fold} 22 0`} />
          <rect className="scan" x={CX - 52} y="0" width="104" height="1.6" rx="0.8" />
          {[[2, -2, 1, 1], [118, -2, -1, 1], [2, 154, 1, -1], [118, 154, -1, -1]].map(([x, y, sx, sy], i) => (
            <path key={i} className="bracket" d={`M${x} ${y + 12 * sy} V${y} H${x + 12 * sx}`} />
          ))}
          <path className={`ok ${after ? "show" : ""}`} d={`M${CX - 7} 162 l5 5 l10 -11`} />
        </g>
      </g>
      {/* teclas */}
      {[["antes", 26, "Antes"], ["despues", 92, "Después"]].map(([key, x, txt]) => (
        <g key={key} className={`press ${mode === key ? "down" : ""}`} onClick={() => setMode(key)}>
          <Box x={x} y={122} z={12} w={52} d={22} h={8} r={3} />
          <g transform={iso.TOP(x, 122, 20)}>
            <text className={`nm small ${mode === key ? "on" : ""}`} x="26" y="14" fontSize="8.4" textAnchor="middle">{txt}</text>
          </g>
        </g>
      ))}
    </IsoFrame>
  );
}

/* ═════════ Fig 3 · Capas de piel ═════════
   Corte escalonado: cada capa asoma por delante de la de arriba, así se leen las tres.
   El aplicador emite un haz que baja (en rayos X) hasta la profundidad de cada equipo. */
const LAYERS = [
  { label: "Epidermis", z: 68, h: 8, d: 56 },
  { label: "Dermis", z: 42, h: 26, d: 88 },
  { label: "Hipodermis", z: 0, h: 42, d: 124 },
];
const DEVICES = [
  { name: "DuoGlide", layer: 0, depth: 4, note: "superficie de la piel" },
  { name: "Morpheus8", layer: 1, depth: 16, note: "colágeno en profundidad" },
  { name: "INDIBA", layer: 1, depth: 28, note: "regeneración desde adentro" },
  { name: "BodyTite", layer: 2, depth: 56, note: "grasa y tensado de piel" },
];
const AX = 122; // aplicador
const AY = 26;
const SURFACE = 76;

export function IsoTecnologia() {
  const [dev, setDev] = useState(2);
  const d = DEVICES[dev];
  const points = useMemo(() => [...box3(0, 0, 0, 200, 176, 132)], []);
  const [sx, sy] = P(AX, AY, SURFACE);
  const [, ty] = P(AX, AY, SURFACE - d.depth);
  return (
    <IsoFrame
      fig={3}
      name="Capas de piel"
      hint="Elegí un equipo"
      readout={`${d.name.toLowerCase()} · ${LAYERS[d.layer].label.toLowerCase()} · ${d.note}`}
      label="Corte isométrico de piel en tres capas con un aplicador y cuatro equipos. Elegí un equipo para ver hasta qué capa llega."
      points={points}
      onKey={arrows(dev, setDev, DEVICES.length)}
    >
      {[...LAYERS].reverse().map((L) => {
        const on = LAYERS[d.layer] === L;
        return (
          <g key={L.label} className={on ? "layer on" : "layer"}>
            <Box x={0} y={0} z={L.z} w={200} d={L.d} h={L.h} r={3} className={on ? "live" : ""} />
            <g transform={iso.FRONT(0, L.d, L.z + L.h)}>
              {L.label === "Dermis" && [0, 1, 2].map((i) => (
                <path key={i} className="detail" d={`M8 ${7 + i * 6.5} q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`} />
              ))}
              {L.label === "Hipodermis" && [[30, 24, 10], [62, 18, 8], [92, 27, 11], [126, 20, 9], [158, 26, 10], [184, 17, 6]].map(([cx, cy, r]) => (
                <circle key={cx} className="detail" cx={cx} cy={cy} r={r} />
              ))}
              {L.label === "Epidermis" && <path className="detail dash" d="M6 4 H194" />}
            </g>
            <g transform={iso.TOP(0, 0, L.z + L.h)}>
              {L.label === "Hipodermis" && [[24, 104], [58, 112], [96, 100], [134, 110], [170, 102]].map(([cx, cy]) => (
                <circle key={cx} className="detail" cx={cx} cy={cy} r="8" />
              ))}
              {L.label === "Dermis" && [64, 72, 80].map((y) => (
                <path key={y} className="detail" d={`M8 ${y} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} />
              ))}
              {L.label === "Epidermis" && Array.from({ length: 30 }, (_, i) => (
                <circle key={i} className="pore" cx={10 + (i % 10) * 19} cy={10 + Math.floor(i / 10) * 16} r="0.9" />
              ))}
            </g>
            {/* etiqueta con línea guía */}
            <g transform={iso.FRONT(0, L.d, L.z + L.h)}>
              <text className={`nm small ${on ? "on" : ""}`} x={-10} y={Math.min(L.h / 2 + 2.6, 13)} fontSize="7.4" textAnchor="end">{L.label}</text>
              <line className="guide" x1={-7} y1={Math.min(L.h / 2, 10.4)} x2={-1} y2={Math.min(L.h / 2, 10.4)} />
            </g>
          </g>
        );
      })}
      {/* aplicador: cabezal + cuerpo */}
      <Box x={AX - 7} y={AY - 7} z={SURFACE} w={14} d={14} h={5} r={2} className="live" />
      <Box x={AX - 9} y={AY - 9} z={SURFACE + 5} w={18} d={18} h={40} r={6} />
      <g transform={iso.FRONT(AX - 9, AY + 9, SURFACE + 45)}>
        <path className="detail" d="M4 8 H14 M4 12 H14 M4 16 H14" />
        <circle className="led on" cx="9" cy="30" r="1.6" />
      </g>
      {/* haz (rayos X) hasta la profundidad del equipo */}
      <g className="beamwrap" style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <g className="beamlen" style={{ transform: `scaleY(${ty - sy})` }}>
          <line className="beam" x1="0" y1="0" x2="0" y2="1" />
        </g>
      </g>
      <g className="target" style={{ transform: `translate(${sx}px, ${ty}px)` }}>
        <ellipse className="ring" cx="0" cy="0" rx="11" ry="6.35" />
        <ellipse className="ring soft" cx="0" cy="0" rx="18" ry="10.4" />
        <circle className="beam-dot" cx="0" cy="0" r="2.4" />
      </g>
      {/* bandeja de equipos */}
      <Box x={0} y={140} z={0} w={200} d={36} h={6} r={4} />
      {DEVICES.map((v, i) => (
        <g key={v.name} className={`press ${dev === i ? "down" : ""}`} onClick={() => setDev(i)}>
          <Box x={6 + i * 48} y={147} z={6} w={44} d={22} h={8} r={3} />
          <g transform={iso.TOP(6 + i * 48, 147, 14)}>
            <text className={`nm small ${dev === i ? "on" : ""}`} x="22" y="14" fontSize="7.6" textAnchor="middle">{v.name}</text>
          </g>
        </g>
      ))}
    </IsoFrame>
  );
}

/* ═════════ Fig 4 · Etapas del seguimiento ═════════ */
const STEPS = ["Plan", "Control", "Asesoría", "Óptima"];
const SW = 46;
const SD = 70;
const stepH = (i) => 16 + i * 16;

export function IsoRecuperacion() {
  const [sel, setSel] = useState(1);
  const points = useMemo(() => [...box3(0, 0, 0, SW * 4, SD, 112)], []);
  const tops = STEPS.map((_, i) => P(i * SW + SW / 2, SD / 2, stepH(i)));
  const path = [];
  STEPS.forEach((_, i) => {
    const a = P(i * SW + 4, SD / 2, stepH(i));
    const b = P(i * SW + SW - 4, SD / 2, stepH(i));
    path.push(a, b);
    if (i < STEPS.length - 1) path.push(P((i + 1) * SW + 4, SD / 2, stepH(i)));
  });
  const [mx, my] = tops[sel];
  return (
    <IsoFrame
      fig={4}
      name="Recuperación"
      hint="Subí por las etapas"
      readout={`etapa ${sel + 1} de 4 · ${STEPS[sel].toLowerCase()}`}
      label="Escalera isométrica de cuatro etapas del seguimiento post cirugía. Tocá una etapa o usá las flechas."
      points={points}
      onKey={arrows(sel, setSel, STEPS.length)}
    >
      {STEPS.map((s, i) => {
        const on = sel === i;
        return (
          <g key={s} className={`press ${on ? "sel" : ""}`} onClick={() => setSel(i)}>
            <Box x={i * SW} y={0} z={0} w={SW} d={SD} h={stepH(i)} r={3} className={on ? "live" : ""} />
            <g transform={iso.FRONT(i * SW, SD, stepH(i))}>
              <text className={`nm small ${on ? "on" : ""}`} x="6" y="11.5" fontSize="8">{`0${i + 1}`}</text>
              {stepH(i) > 22 && <text className="lbl" x="6" y="21" fontSize="5.6">{s.toUpperCase()}</text>}
            </g>
            <g transform={iso.TOP(i * SW, 0, stepH(i))}>
              {stepH(i) <= 22 && <text className="lbl" x="6" y={SD - 7} fontSize="6">{s.toUpperCase()}</text>}
            </g>
          </g>
        );
      })}
      <polyline className="trail" points={pts(path)} />
      <g className="marker" style={{ transform: `translate(${mx}px, ${my}px)` }}>
        <line className="stroke-live" x1="0" y1="0" x2="0" y2="-26" />
        <ellipse className="ring" cx="0" cy="0" rx="7" ry="4" />
        <path className="heart" d="M0 -27 C-7 -32 -9 -38 -5 -41 C-3 -43 -1 -42 0 -39.5 C1 -42 3 -43 5 -41 C9 -38 7 -32 0 -27 Z" />
      </g>
    </IsoFrame>
  );
}

export const ISO_SCENES = [IsoCredenciales, IsoSimulacion, IsoTecnologia, IsoRecuperacion];
