import { useRef, useState } from "react";
import CTACard, { CTA_SAND } from "../components/procedimientos/CTACard";

/* /logo-lab: el CTA real con el logo de arena y sliders en vivo.
   Los sliders modifican un objeto que el shader lee en cada frame (sin remontar el WebGL).
   "Copiar valores" deja en el portapapeles el bloque para pegar en CTA_SAND (CTACard.jsx). */

const GROUPS = [
  {
    title: "Fondo",
    items: [
      ["level", "Luz", 0, 1, 0.01],
      ["gray", "Gris (0 = azul branding)", 0, 1, 0.01],
      ["freq", "Franjas (bajo = una sola onda)", 0.1, 1.5, 0.01],
      ["warp", "Deformación (orgánica)", 0, 4, 0.05],
      ["flow", "Avance (impulso)", 0, 15, 0.1],
    ],
  },
  {
    title: "Logo",
    items: [["amount", "Luz del logo", 0, 1.5, 0.01]],
  },
  {
    title: "Repulsión del cursor",
    items: [
      ["radius", "Radio", 0.05, 0.8, 0.01],
      ["strength", "Fuerza (empuje hacia afuera)", 0, 1, 0.01],
      ["hole", "Hueco en el centro", 0, 1, 0.01],
      ["rim", "Arena acumulada en el borde", 0, 2, 0.01],
      ["grain", "Grano del borde (desprolijo)", 0, 2, 0.01],
      ["follow", "Seguimiento (bajo = más inercia)", 0.02, 1, 0.01],
      ["fade", "Entrada/salida", 0.02, 0.5, 0.01],
    ],
  },
  {
    title: "Estela (viento de arena)",
    items: [
      ["trailScale", "Ancho de la estela", 0.5, 6, 0.1],
      ["trailPush", "Empuje de la estela", 0, 3, 0.05],
      ["scatter", "Dispersión de granos", 0, 3, 0.05],
      ["wind", "Viento", 0, 3, 0.05],
      ["dropout", "Granos que se apagan", 0, 1.5, 0.05],
    ],
  },
];

const KEYS = GROUPS.flatMap((g) => g.items.map((i) => i[0]));

export default function LogoLab() {
  const live = useRef({ ...CTA_SAND });
  const [vals, setVals] = useState({ ...CTA_SAND });
  const [copied, setCopied] = useState(false);

  const set = (k, v) => {
    live.current[k] = v;
    setVals((s) => ({ ...s, [k]: v }));
  };
  const reset = () => {
    Object.assign(live.current, CTA_SAND);
    setVals({ ...CTA_SAND });
  };
  const copy = () => {
    const body = KEYS.map((k) => `${k}: ${+vals[k].toFixed(3)}`).join(", ");
    navigator.clipboard?.writeText(`{ ${body} }`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f1f2", paddingTop: 110, paddingBottom: 80, fontFamily: "Poppins, sans-serif", textAlign: "left" }}>
      <CTACard tune={live.current} />

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "0 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
        {GROUPS.map((g) => (
          <section key={g.title} style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "#26262b" }}>{g.title}</h3>
            {g.items.map(([k, label, min, max, step]) => (
              <label key={k} style={{ display: "block", marginBottom: 12, fontSize: 13, color: "#4d4e57" }}>
                <span style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{label}</span>
                  <span style={{ fontVariantNumeric: "tabular-nums", color: "#26262b" }}>{(+vals[k]).toFixed(2)}</span>
                </span>
                <input type="range" min={min} max={max} step={step} value={vals[k]} onChange={(e) => set(k, +e.target.value)} style={{ width: "100%" }} />
              </label>
            ))}
          </section>
        ))}
      </div>

      <div style={{ maxWidth: 1180, margin: "20px auto 0", padding: "0 24px", display: "flex", gap: 12 }}>
        <button onClick={copy} style={btn(true)}>{copied ? "Copiado" : "Copiar valores"}</button>
        <button onClick={reset} style={btn(false)}>Volver a los valores actuales</button>
      </div>
    </div>
  );
}

const btn = (primary) => ({
  height: 40,
  padding: "0 18px",
  borderRadius: 8,
  border: primary ? "none" : "1px solid #d8d8dd",
  background: primary ? "#0B1528" : "#fff",
  color: primary ? "#fff" : "#26262b",
  fontFamily: "Poppins, sans-serif",
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer",
});
