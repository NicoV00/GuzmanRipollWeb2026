import GrainFlowBackground from "../components/UI/GrainFlowBackground";
import { TechFooter } from "./HomeTechChrome";
import "./HomeTech.css";

/* Laboratorio: el footer de la home sobre el shader apagado (azul noche), para comparar
   con el footer claro actual sin tocarlo. Ruta: /footer-lab */
export default function FooterLab() {
  return (
    <div style={{ background: "#FAFFFF", minHeight: "100vh", paddingTop: "120px" }}>
      <p style={{ fontFamily: "Poppins, sans-serif", fontSize: 13, color: "#666", margin: "0 70px 24px" }}>
        Footer sobre shader (prueba). El de la web sigue siendo el claro.
      </p>
      <div style={{ position: "relative", isolation: "isolate", backgroundColor: "#030a19" }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}>
          <GrainFlowBackground muted level={0.42} timeOffset={77} />
        </div>
        <div className="tl tl-home-foot" style={{ background: "transparent" }}>
          <TechFooter onShader />
        </div>
      </div>
    </div>
  );
}
