import { motion, useReducedMotion } from "framer-motion";
import { Box as BoxIcon, ScanFace, ShieldCheck } from "lucide-react";
import "./MixHero.css";

/* Variante "mix" del hero en teléfono: copy del hero original sobre el fondo de la home tech,
   y abajo un panel con un "shader" de color de marca (blobs desenfocados que solo se trasladan)
   con flags en vidrio esmerilado. Se activa con ?hero=mix (se recuerda); ?hero=classic vuelve. */
const EASE = [0.23, 1, 0.32, 1];

export function useHeroMix() {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search).get("hero");
  try {
    if (q === "mix" || q === "classic") localStorage.setItem("gr-hero", q);
    return (localStorage.getItem("gr-hero") || "classic") === "mix";
  } catch (e) {
    return q === "mix";
  }
}

const FLAGS = [
  { icon: BoxIcon, lead: "Simulación 3D", text: "Visualizá tu resultado antes de operar" },
  { icon: ScanFace, lead: "Único en Uruguay con VASER", text: "Lipoescultura de alta definición" },
  { icon: ShieldCheck, lead: "Especialistas en cirugía mamaria", text: "Seguimiento en cada etapa" },
];

export default function MixHeroVisual() {
  const reduce = useReducedMotion();
  const enter = (delay, y = 12) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.6, ease: EASE, delay },
        };

  return (
    <motion.div className="mx-panel" {...enter(0.85, 24)}>
      <div className="mx-shader" aria-hidden="true">
        <span className="mx-blob mx-blob--a" />
        <span className="mx-blob mx-blob--b" />
        <span className="mx-blob mx-blob--c" />
        <span className="mx-grain" />
      </div>
      <ul className="mx-flags">
        {FLAGS.map((f, i) => (
          <motion.li key={f.lead} className="mx-glass" {...enter(1.2 + i * 0.09)}>
            <span className="mx-glass__icon"><f.icon size={16} strokeWidth={1.75} /></span>
            <span className="mx-glass__copy">
              <strong>{f.lead}</strong>
              <small>{f.text}</small>
            </span>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
