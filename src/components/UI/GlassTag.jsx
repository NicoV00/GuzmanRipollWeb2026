import { useEffect, useId, useRef, useState } from "react";
import { GlassFilter, makeLensMap } from "./glassMaps.jsx";
import "./GlassTag.css";

/* Etiqueta de vidrio: el mismo material de la barra inferior anterior (ContactFloatingBar), con el
   lente que refracta el fondo en los cantos. En Chromium refracta de verdad (backdrop-filter con
   SVG); en Safari y Firefox queda el vidrio con blur, los brillos y el filete.
   tone="pink": vidrio rosado para fondos claros y lisos (hero de Mia). */
export default function GlassTag({ children, tone }) {
  const id = `gt-${useId().replace(/:/g, "")}`;
  const ref = useRef(null);
  const [map, setMap] = useState("");
  useEffect(() => {
    const chromium = window.CSS?.supports?.("backdrop-filter", "url(#a) blur(2px)") && (typeof window.chrome === "object" || navigator.vendor === "Google Inc.");
    const el = ref.current;
    if (!chromium || !el) return;
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (w && h) setMap(makeLensMap({ w, h, r: h / 2 }, { bezel: 12, n: 1.5 }));
  }, []);
  return (
    <span ref={ref} className={"glass-tag" + (tone === "pink" ? " glass-tag--pink" : "")} style={map ? { "--lens": `url(#${id})` } : undefined} data-lens={map ? "" : undefined}>
      {map && <svg className="glass-tag__svg" aria-hidden="true" focusable="false"><defs><GlassFilter id={id} href={map} scale={26} ca={0.04} /></defs></svg>}
      <span className="glass-tag__text">{children}</span>
    </span>
  );
}
