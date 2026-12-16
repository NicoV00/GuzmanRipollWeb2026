import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { phoneBtnPrimaryLight } from "../UI/phoneButtons";
import GrainFlowBackground from "../UI/GrainFlowBackground";
import ScrollReveal from "../UI/ScrollReveal";
import ScrollEdge from "../UI/ScrollEdge";
import { TechFooter } from "../../pages/HomeTechChrome";
import "../../pages/HomeTech.css";

/* Cierre de la home: CTA + footer en un solo bloque oscuro con el mismo shader (antes el CTA era
   una card aparte arriba del footer). El borde de arriba tiene forma: un SVG del color de la
   sección anterior "muerde" el bloque. Al entrar en pantalla la forma se invierte con el scroll:
   empieza con la lengüeta clara bajando al centro y termina con el centro oscuro subiendo. */

export default function CTAFooterHome({ edgeColor = "#FAFFFF" }) {
  const btnSize = { height: { xs: "44px", md: "48px" }, px: { xs: "20px", md: "24px" }, fontSize: { xs: "15px", md: "16px" } };

  return (
    <Box component="section" aria-label="Agendar consulta" sx={{ position: "relative", isolation: "isolate", background: "#030a19", clipPath: "inset(-3px 0 0 0)" /* recorta como overflow hidden, pero deja 3px arriba para el borde (ScrollEdge) */ }}>
      {/* un solo shader para CTA y footer, con sombra al centro para el titular */}
      <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}>
        <GrainFlowBackground muted level={0.26} center={0.35} timeOffset={41} />
      </Box>

      {/* borde superior con forma: lo claro de la sección de arriba entrando en el bloque; se invierte al scrollear */}
      <ScrollEdge edge="top" mode="invert" color={edgeColor} height={{ base: 22, md: "clamp(12px, 0.95vw, 18px)" }} x1={130} ramp={85} k={14} />

      {/* CTA centrado, como pausa final antes del footer */}
      <Box sx={{ maxWidth: "1920px", mx: "auto", px: { xs: "20px", md: "var(--page-x)" }, pt: { xs: "112px", md: "168px" }, pb: { xs: "88px", md: "136px" }, textAlign: "center" }}>
        <ScrollReveal>
          <Typography
            component="h2"
            sx={{
              maxWidth: { xs: "none", md: "1200px" }, // dos líneas en escritorio
              mx: "auto",
              fontFamily: "Poppins, sans-serif",
              fontWeight: 500,
              fontSize: { xs: "clamp(30px, 8.4vw, 36px)", md: "clamp(44px, 4vw, 72px)" },
              lineHeight: 1.08,
              letterSpacing: "-0.04em",
              color: "#F5F7FB",
              textWrap: "balance",
              mb: { xs: "32px", md: "48px" }, // sin bajada: el botón va directo, con aire
            }}
          >
            Tu mejor versión empieza con una consulta.
          </Typography>
          <Box sx={{ display: "flex", gap: { xs: "10px", md: "14px" }, alignItems: "center", justifyContent: "center" }}>
            {/* una sola acción: "Ver procedimientos" ya está en la nav */}
            <Box component={RouterLink} to="/contacto" sx={{ ...phoneBtnPrimaryLight, ...btnSize }}>Agendar consulta</Box>
          </Box>
        </ScrollReveal>
      </Box>

      <div className="tl tl-home-foot cta-foot" style={{ background: "transparent" }}><TechFooter onShader /></div>
    </Box>
  );
}
