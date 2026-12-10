import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ScrollEdge.css";

gsap.registerPlugin(ScrollTrigger);

/* Borde con forma entre una sección oscura y una clara, que cambia con el scroll (idea de Terminal).
   SVGs del color de la sección clara apoyados en el borde del bloque oscuro (su padre, con
   position relative) que "muerden" los costados o el centro y así dibujan la lengüeta.
     edge="top"    → borde de arriba del bloque oscuro (lo claro viene de arriba)
     edge="bottom" → borde de abajo (lo claro sigue debajo)
     mode="invert"  → arranca con lo claro bajando al centro y termina con los costados mordidos
     mode="flatten" → arranca con los costados mordidos (lengüeta oscura al centro) y termina recto

   Suavidad: la forma NO se redibuja en cada cuadro. Son dos capas fijas (costados y centro) a
   profundidad completa que solo se escalan en Y con transform → lo hace la GPU, sin repintar.
   La unión de las dos capas da la forma intermedia. Scrub corto porque Lenis ya suaviza el scroll.

   Hairline: el bloque oscuro cae en medio píxel al scrollear y esa fila se pinta gris. El SVG
   sobresale 2px hacia la sección clara para taparla; el padre debe recortar con clip-path
   (inset negativo de ese lado) en vez de overflow hidden, que cortaría ese sobrante. */

const VB_W = 1000;
const VB_H = 100;

// forma a profundidad completa: s = profundidad en los costados, c = en el centro (0..VB_H)
function shape(s, c, { x1, ramp, k, flip }) {
  const X1 = x1, X2 = x1 + ramp, X3 = VB_W - X2, X4 = VB_W - X1;
  const Y = (y) => (flip ? VB_H - y : y);
  const base = flip ? VB_H + 2 : -2; // arranca afuera del viewBox: cubre el borde sin dejar filo
  return [
    `M0 ${base} H${VB_W} V${Y(s)} H${X4}`,
    `C${X4 - k} ${Y(s)} ${X3 + k} ${Y(c)} ${X3} ${Y(c)}`,
    `H${X2}`,
    `C${X2 - k} ${Y(c)} ${X1 + k} ${Y(s)} ${X1} ${Y(s)}`,
    `H0 Z`,
  ].join(" ");
}

export default function ScrollEdge({
  edge = "top",
  mode = "invert",
  color = "#FAFFFF",
  height = { base: 16, md: "clamp(18px, 1.4vw, 28px)" },
  x1 = 145, // dónde arranca la rampa (unidades de 1000 a lo ancho)
  ramp = 50, // ancho de la rampa
  k = 9, // tirador de la curva: chico = rampa recta con esquinas apenas redondeadas
  start,
  end,
}) {
  const sidesRef = useRef(null);
  const centerRef = useRef(null);
  const geo = { x1, ramp, k, flip: edge === "bottom" };
  const invert = mode === "invert";

  useEffect(() => {
    const sides = sidesRef.current;
    const center = centerRef.current;
    const host = sides?.parentElement;
    if (!sides || !host) return;
    // estado inicial: invert → solo el centro; flatten → solo los costados
    gsap.set(sides, { scaleY: invert ? 0 : 1 });
    if (center) gsap.set(center, { scaleY: 1 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = gsap.timeline({
      defaults: { ease: "sine.inOut", duration: 1 },
      scrollTrigger: {
        trigger: host,
        // el borde se queda un rato quieto a la vista antes de empezar a moverse
        start: start ?? (edge === "top" ? "top 78%" : "bottom 82%"),
        end: end ?? (edge === "top" ? "top 22%" : "bottom 30%"),
        scrub: 0.6,
      },
    });
    if (invert) {
      tl.to(sides, { scaleY: 1 }, 0).to(center, { scaleY: 0 }, 0);
    } else {
      tl.to(sides, { scaleY: 0 }, 0);
    }
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, [edge, invert, start, end]);

  const h = typeof height === "object" ? height : { base: height, md: height };
  const px = (v) => (typeof v === "number" ? `${v}px` : v);
  const layer = (ref, d) => (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="none"
      className="scroll-edge"
      style={{
        [edge]: "-2px", // sobresale 2px hacia lo claro: tapa la fila gris del borde
        transformOrigin: edge === "top" ? "50% 0" : "50% 100%",
        "--se-h": px(h.base),
        "--se-h-md": px(h.md ?? h.base),
      }}
    >
      <path d={d} fill={color} />
    </svg>
  );

  return (
    <>
      {/* franja fija de 3px que tapa la fila gris del borde (2px afuera, 1px adentro) */}
      <span aria-hidden="true" className="scroll-edge-seam" style={{ [edge]: "-2px", background: color }} />
      {/* costados mordidos, lengüeta oscura al centro */}
      {layer(sidesRef, shape(VB_H, 0, geo))}
      {/* centro mordido (solo en invert). Su rampa va justo antes que la de los costados, sin
          cruzarse: así la unión de las dos capas nunca hace un "bultito" a mitad del cambio */}
      {invert && layer(centerRef, shape(0, VB_H, { ...geo, x1: x1 - ramp }))}
    </>
  );
}
