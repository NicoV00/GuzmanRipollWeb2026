import React, { useEffect, useMemo, useRef, useState } from "react";

/* Núcleo isométrico (skill iso-figure): todo es una forma 2D plana puesta sobre un plano 3D
   con una sola matrix(). Textos, círculos y esquinas redondeadas heredan la perspectiva
   gratis. +x baja a la derecha, +y baja a la izquierda, +z sube. */
const C = Math.cos(Math.PI / 6);
const S = Math.sin(Math.PI / 6);

export const P = (x, y, z) => [(x - y) * C, (x + y) * S - z];
const plane = (O, U, V) => {
  const o = P(...O);
  const u = P(...U);
  const v = P(...V);
  return `matrix(${u[0]} ${u[1]} ${v[0]} ${v[1]} ${o[0]} ${o[1]})`;
};
export const iso = {
  P,
  TOP: (x, y, z) => plane([x, y, z], [1, 0, 0], [0, 1, 0]), // z = const
  FRONT: (x, y, z) => plane([x, y, z], [1, 0, 0], [0, 0, -1]), // y = const, mira abajo-izquierda
  SIDE: (x, y, z) => plane([x, y, z], [0, -1, 0], [0, 0, -1]), // x = const, mira abajo-derecha
};

export const box3 = (x, y, z, w, d, h) => [
  [x, y, z], [x + w, y, z], [x, y + d, z], [x + w, y + d, z],
  [x, y, z + h], [x + w, y, z + h], [x, y + d, z + h], [x + w, y + d, z + h],
];

/* Escala y centra la escena en el viewBox según sus esquinas 3D extremas */
function fit(points, W, H, mx, my) {
  const pr = points.map((p) => P(...p));
  const xs = pr.map((p) => p[0]);
  const ys = pr.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const k = Math.min((W * (1 - 2 * mx)) / (maxX - minX), (H * (1 - 2 * my)) / (maxY - minY));
  return { k, tx: W / 2 - (k * (minX + maxX)) / 2, ty: H / 2 - (k * (minY + maxY)) / 2 };
}

/* Caja = sus tres caras visibles (w en x, d en y, h en z). Caras opacas: el orden de
   pintado (menor x+y y menor z primero) resuelve la profundidad. */
export function Box({ x, y, z, w, d, h, r = 0, className = "" }) {
  const rr = Math.min(r, h / 4);
  return (
    <>
      <g transform={iso.SIDE(x + w, y + d, z + h)}>
        <rect className={`face side ${className}`} width={d} height={h} rx={rr} />
      </g>
      <g transform={iso.FRONT(x, y + d, z + h)}>
        <rect className={`face ${className}`} width={w} height={h} rx={rr} />
      </g>
      <g transform={iso.TOP(x, y, z + h)}>
        <rect className={`face top ${className}`} width={w} height={d} rx={r} />
      </g>
    </>
  );
}

/* Cota de dibujo técnico en coordenadas de la cara: línea, topes y medida */
export function Dim({ x1, y1, x2, y2, label, size = 5.4 }) {
  const vertical = x1 === x2;
  const t = 2.6;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g className="dim">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {vertical ? (
        <>
          <line x1={x1 - t} y1={y1} x2={x1 + t} y2={y1} />
          <line x1={x2 - t} y1={y2} x2={x2 + t} y2={y2} />
          <text x={mx + 3.4} y={my} fontSize={size} transform={`rotate(90 ${mx + 3.4} ${my})`} textAnchor="middle">{label}</text>
        </>
      ) : (
        <>
          <line x1={x1} y1={y1 - t} x2={x1} y2={y1 + t} />
          <line x1={x2} y1={y2 - t} x2={x2} y2={y2 + t} />
          <text x={mx} y={my - 2.6} fontSize={size} textAnchor="middle">{label}</text>
        </>
      )}
    </g>
  );
}

/* Marco de lámina: Fig N / OBJETO / instrucción / lectura en vivo. Se mide a sí mismo
   para que la escena llene el panel en cualquier tamaño. */
export function IsoFrame({ fig, name, hint, readout, label, points, onKey, children }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ W: 640, H: 400 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width > 0 && height > 0) setSize({ W: Math.round(width), H: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { W, H } = size;
  const narrow = W < 520;
  const { k, tx, ty } = useMemo(() => fit(points, W, H, narrow ? 0.06 : 0.12, narrow ? 0.15 : 0.13), [points, W, H, narrow]);
  return (
    <div className="iso" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" tabIndex={0} aria-label={label} onKeyDown={onKey}>
        <g transform={`translate(${tx} ${ty}) scale(${k})`}>{children}</g>
      </svg>
      <span className="iso__cap iso__cap--tl">Fig {fig}</span>
      <span className="iso__cap iso__cap--tr">{name}</span>
      <span className="iso__cap iso__cap--bl">{hint}</span>
      <span className="iso__cap iso__cap--br" aria-live="polite">{readout}</span>
    </div>
  );
}
