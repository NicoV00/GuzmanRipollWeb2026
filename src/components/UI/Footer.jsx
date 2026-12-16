import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Typography, Link as MuiLink } from "@mui/material";
import { Instagram, Linkedin, Facebook } from 'lucide-react';
import { procedimientoPath } from "../../data/procedimientos";
import { TechFooter } from "../../pages/HomeTechChrome";
import GrainFlowBackground from "./GrainFlowBackground";
import ScrollEdge from "./ScrollEdge";
import "../../pages/HomeTech.css";
import { EMAIL_HREF } from "../../lib/contacto";

/* Footer del sitio: estilo accessgrid en todas las páginas; ?footer=classic vuelve al anterior */
function useClassicFooter() {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search).get("footer");
  try {
    if (q === "tech" || q === "classic") localStorage.setItem("gr-footer", q);
    return localStorage.getItem("gr-footer") === "classic";
  } catch (e) {
    return q === "classic";
  }
}

const COLORS = {
  textDark: "#000000",
  textGrey: "#666666",
};

const navLinks = [
  { to: "/", text: "Inicio" },
  { to: "/clinica", text: "Clínica" },
  { to: "/procedimientos", text: "Procedimientos" },
  { to: "/resultados", text: "Resultados" },
  { to: "/contacto", text: "Contacto" },
];

const procedimientosLinks = [
  { to: procedimientoPath("01"), text: "Cirugía Mamaria" },
  { to: procedimientoPath("02"), text: "Lipoescultura VASER" },
  { to: procedimientoPath("01a"), text: "Aumento Mamario" },
  { to: procedimientoPath("06"), text: "Tratamientos No Invasivos" },
];

const colHeadingStyles = {
  fontFamily: "Poppins, sans-serif",
  fontSize: { xs: "12px", md: "13px" },
  fontWeight: 400,
  color: "rgba(0,0,0,0.45)",
  mb: { xs: "14px", md: "18px" },
  textAlign: "left",
};

const colLinkStyles = {
  fontFamily: "Poppins, sans-serif",
  fontSize: "15px",
  color: "#111",
  textDecoration: "none",
  display: "block",
  lineHeight: 1.6,
  fontWeight: 500,
  textAlign: "left",
  transition: "color 0.2s ease",
  "&:hover": { color: "rgba(0,0,0,0.5)" },
};

const socials = [
  { href: "https://www.instagram.com/dr.guzmanripoll/", Icon: Instagram, label: "Instagram" },
  { href: "https://www.facebook.com/dr.guzmanripoll", Icon: Facebook, label: "Facebook" },
  { href: "https://www.linkedin.com/in/guzmanripoll/", Icon: Linkedin, label: "LinkedIn" },
];

const socialCircleStyles = {
  gap: "8px",
  color: "#111",
  textDecoration: "none",
  fontFamily: "Poppins, sans-serif",
  fontSize: "13px",
  fontWeight: 500,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "opacity 0.2s ease",
  "&:hover": { opacity: 0.6 },
};

// Estilo base del wordmark grande (compartido por la capa nítida y la borrosa)
const brandBaseStyles = {
  fontFamily: "'Archivo', sans-serif",
  fontWeight: 400,
  color: COLORS.textDark,
  lineHeight: 1.0,
  letterSpacing: { xs: "-2px", lg: "-4px" },
  textTransform: "uppercase",
  // sm/md (tablet y laptops chicas): el wordmark ocupa todo el ancho en vez de 3/4
  fontSize: { xs: "calc((100vw - 72px) / 7.6)", sm: "12.2vw", lg: "clamp(48px, 6.2vw, 100px)" },
  textAlign: { xs: "left", lg: "right" },
  whiteSpace: "nowrap",
  width: { xs: "100%", lg: "auto" },
  m: 0,
};

export default function Footer(props) {
  const q = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("footer") : null;
  const classic = q === "classic";
  const plano = q === "plano"; // prueba: mismo footer sobre azul sólido, sin shader
  // Mismo footer que la home en todas las páginas (columnas al centro, firma contenida, sin curva)
  // color de la sección clara de arriba (las páginas de procedimientos usan #fafafa)
  const edgeColor = props.edgeColor ?? (props.variant === "contact" ? "#fafafa" : "#FAFFFF");
  if (!classic) return (
    <div style={{ position: "relative", isolation: "isolate", background: "#030a19", clipPath: "inset(-3px 0 0 0)" /* deja 3px arriba para el borde */ }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}>
        {!plano && <GrainFlowBackground muted level={0.22} timeOffset={77} />}
      </div>
      {/* mismo borde con ángulo que el resto del sitio: entra con los costados mordidos y termina recto */}
      {!props.noEdge && <ScrollEdge edge="top" mode="flatten" color={edgeColor} height={{ base: 22, md: "clamp(12px, 0.95vw, 18px)" }} x1={130} ramp={85} k={14} />}
      <div className="tl tl-home-foot" style={{ background: "transparent" }}><TechFooter onShader /></div>
    </div>
  );
  return <ClassicFooter {...props} />;
}

function ClassicFooter({ backgroundColor = "transparent" }) {
  const currentYear = new Date().getFullYear();

  return (
    // Contenedor alineado al sistema global: maxWidth 1920, px 70, 12 cols, gap 20
    <Box sx={{
      maxWidth: "1920px",
      mx: "auto",
      px: { xs: "10px", md: "var(--page-x)" },
      pt: { xs: "14px", md: "60px" },
      pb: { xs: "calc(8px + env(safe-area-inset-bottom))", md: "8px" },
      width: "100%",
      boxSizing: "border-box",
      backgroundColor,
    }}>
      {/* ─── CARD (no pasa el margen: ocupa exactamente col 1 → col 12) ─── */}
      <Box component="footer" sx={{
        width: "100%",
        px: { xs: "8px", md: 0 },
        pt: { xs: "28px", md: "64px" },
        pb: { xs: "22px", md: "44px" },
        /* sin card: footer abierto sobre el fondo de la página */
        bgcolor: "transparent",
        color: COLORS.textDark,
        borderRadius: 0,
        boxSizing: "border-box",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        display: "flex",
        flexDirection: "column",
        minHeight: { xs: "auto", md: "380px" },
      }}>
        {/* Columnas — grid de 12 alineado al sistema global */}
        <Box sx={{
          /* mobile: grilla de 2 columnas con aire (ref. accessgrid); desktop sin cambios */
          display: { xs: "grid", md: "flex" },
          gridTemplateColumns: { xs: "1fr 1fr" },
          flexWrap: "wrap",
          gap: { xs: "40px 24px", md: "96px" },
          alignItems: "flex-start",
        }}>
          {/* Navegación */}
          <Box>
            <Typography sx={colHeadingStyles}>Navegación</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: "12px", md: "8px" } }}>
              {navLinks.map((link) => (
                <MuiLink key={link.to} component={RouterLink} to={link.to} underline="none" sx={colLinkStyles}>
                  {link.text}
                </MuiLink>
              ))}
            </Box>
          </Box>

          {/* Procedimientos */}
          <Box>
            <Typography sx={colHeadingStyles}>Procedimientos</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: "12px", md: "8px" } }}>
              {procedimientosLinks.map((link) => (
                <MuiLink key={link.to} component={RouterLink} to={link.to} underline="none" sx={colLinkStyles}>
                  {link.text}
                </MuiLink>
              ))}
            </Box>
          </Box>

          {/* Contacto (mobile: columna izquierda de la 2da fila) */}
          <Box sx={{ minWidth: 0, "& a": { overflowWrap: "anywhere" } }}>
            <Typography sx={colHeadingStyles}>Contacto</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: "12px", md: "8px" } }}>
              <MuiLink href="https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica+Select+Av.+Roosevelt+Punta+del+Este" target="_blank" rel="noopener noreferrer" underline="none" sx={colLinkStyles}>
                Punta del Este, Uruguay
              </MuiLink>
              <MuiLink href="tel:+59892566656" underline="none" sx={colLinkStyles}>
                +598 92 566 656
              </MuiLink>
              <MuiLink href={EMAIL_HREF} underline="none" sx={colLinkStyles}>
                info@guzmanripoll.com
              </MuiLink>
            </Box>
          </Box>

          {/* Redes — mobile: columna derecha de la 2da fila; desktop: al borde derecho */}
          <Box sx={{ ml: { md: "auto" } }}>
          <Typography sx={colHeadingStyles}>Redes</Typography>
          <Box sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: "12px", md: "8px" },
            alignItems: "flex-start",
          }}>
            {socials.map(({ href, Icon, label }) => (
              <MuiLink key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} sx={socialCircleStyles}>
                <Icon size={18} strokeWidth={2} />
                <span>{label}</span>
              </MuiLink>
            ))}
          </Box>
          </Box>
        </Box>

        {/* Fila inferior de la card: tagline izquierda + Política derecha */}
        <Box sx={{
          mt: { xs: "40px", md: "auto" },
          pt: { xs: "24px", md: "56px" },
          borderTop: "1px solid rgba(0,0,0,0.06)",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", md: "center" },
          gap: "16px",
        }}>
          <Typography sx={{
            fontFamily: "Poppins, sans-serif",
            fontSize: "15px",
            fontWeight: 600,
            color: "#111",
            textAlign: "left",
          }}>
            Conexión humana, innovación tecnológica.
          </Typography>

          <Box sx={{ display: "flex", gap: "20px", alignItems: "center", flexWrap: "wrap" }}>
            <MuiLink component={RouterLink} to="/politica-privacidad" underline="none" sx={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "13px",
              fontWeight: 400,
              color: "rgba(0,0,0,0.55)",
              transition: "opacity 0.2s ease",
              "&:hover": { opacity: 0.6 },
            }}>
              Datos y privacidad
            </MuiLink>
          </Box>
        </Box>
      </Box>

      {/* ─── FUERA DE LA CARD: copyright (col 1) + nombre grande (col 12) ─── */}
      <Box sx={{
        mt: { xs: "12px", lg: "40px" },
        display: "flex",
        // En mobile: GUZMÁN RIPOLL arriba y el © abajo (column-reverse). Desktop sin cambios.
        flexDirection: { xs: "column-reverse", lg: "row" },
        justifyContent: "space-between",
        alignItems: { xs: "flex-start", lg: "flex-end" },
        gap: { xs: "2px", lg: "20px" },
        // En mobile el bloque se sale del padding del wrapper (full-bleed) para que GUZMÁN RIPOLL ocupe todo el ancho
        /* mobile: dentro del ancho de la card (antes era full-bleed con 100vw y se cortaba a la izquierda) */
        width: "100%",
        px: { xs: 0, lg: 0 },
        boxSizing: "border-box",
      }}>
        <Typography sx={{
          fontFamily: "Poppins, sans-serif",
          fontSize: { xs: "11px", lg: "16px" },
          fontWeight: 500,
          color: "#000000",
          textAlign: "left",
          whiteSpace: { xs: "normal", lg: "nowrap" },
          mb: { xs: 0, lg: "10px" },
          pl: 0,
          pr: 0,
        }}>
          © {currentYear} Dr. Guzmán Ripoll. Todos los derechos reservados.
        </Typography>

        {/* Wordmark grande con glass/refraction sutil contenido dentro de la letra */}
        <Box sx={{
          position: "relative",
          width: { xs: "100%", lg: "auto" },
          overflow: "hidden",
          isolation: "isolate",
          pb: "0.02em",
          mb: { xs: "-0.2em", lg: "-0.14em" },
          // Margen lateral en mobile (el bloque es full-bleed y quedaba pegado al borde)
          px: { xs: 0, lg: 0 },
          boxSizing: "border-box",
          // Efecto tipo "J A C O": por defecto solo se ven las iniciales (G, R) y el resto
          // queda invisible pero CONSERVANDO su espacio; al hover aparece el nombre completo.
          "& .wm-rest": {
            opacity: 0,
            transition: "opacity 0.6s cubic-bezier(0.22,1,0.36,1)",
          },
          "&:hover .wm-rest": { opacity: 1 },
          // En touch (sin hover) el nombre completo queda fijo, sin efecto
          "@media (hover: none)": {
            "& .wm-rest": { opacity: 1, transition: "none" },
          },
        }}>
          {/* Capa nitida principal */}
          {/* Color directo (sin background-clip): con el clip de gradiente, la opacidad
              de los spans no tiene efecto y el nombre se ve siempre completo. */}
          <Typography sx={{
            ...brandBaseStyles,
            position: "relative",
            color: "#000",
            textShadow: "none",
            WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 90%, rgba(0,0,0,0.86) 100%)",
            maskImage: "linear-gradient(to bottom, #000 0%, #000 90%, rgba(0,0,0,0.86) 100%)",
          }}>
            <Box component="span" className="wm-initial">G</Box>
            <Box component="span" className="wm-rest">uzm{"á"}n&nbsp;</Box>
            <Box component="span" className="wm-initial">R</Box>
            <Box component="span" className="wm-rest">ipoll</Box>
          </Typography>
          {/* Refraccion cromatica fina */}
          <Typography aria-hidden sx={{
            ...brandBaseStyles,
            position: "absolute",
            inset: 0,
            color: "transparent",
            opacity: 0.12,
            filter: "blur(0.08px)",
            textShadow: "0.4px 0 rgba(0,122,255,0.6), -0.4px 0 rgba(255,126,36,0.45)",
            clipPath: "polygon(0 82%, 100% 82%, 100% 93%, 0 93%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, transparent 80%, rgba(0,0,0,0.55) 88%, transparent 96%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, transparent 80%, rgba(0,0,0,0.55) 88%, transparent 96%)",
            pointerEvents: "none",
          }}>
            <Box component="span" className="wm-initial">G</Box>
            <Box component="span" className="wm-rest">uzm{"á"}n&nbsp;</Box>
            <Box component="span" className="wm-initial">R</Box>
            <Box component="span" className="wm-rest">ipoll</Box>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
