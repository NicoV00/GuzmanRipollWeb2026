import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useEffect, useRef } from "react";
import { ArrowRight } from 'lucide-react';
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import GrainFlowBackground from "../UI/GrainFlowBackground";

gsap.registerPlugin(ScrollTrigger);

/* Valores del fondo y del logo de arena (se afinan en /logo-lab) */
export const CTA_SAND = {
  // fondo: azul noche del branding (poco gris), una sola onda grande que avanza como impulso
  level: 0.45, gray: 0, freq: 0.3, warp: 1.8, flow: 5,   // más luz y azul (antes 0.3 + gris: se veía casi negro)
  // logo
  amount: 0.3,
  // estela del cursor sobre el logo
  trailScale: 0.7, trailPush: 0.3, scatter: 0.2, wind: 0.2, dropout: 0.2,
  // repulsión alrededor del cursor
  radius: 0.12, strength: 0.15, hole: 0.15, rim: 0.1, grain: 0.1, follow: 0.25, fade: 0.12,
};

export default function CTACard({
  title = "Da el primer paso hoy",
  subtitle = "Contactanos hoy y agendá tu consulta personalizada con nuestro equipo de especialistas.",
  buttonText = "Agenda tu consulta",
  href = "/contacto",
  logoSrc = "/images/GR_9_Isologo_Blanco.png",
  tune = null, // solo el lab: objeto que se lee en cada frame
}) {
  // teléfono: menos luz en la tela para que el isologo de arena se lea más
  const isPhoneCta = useMediaQuery("(max-width:599.95px)", { noSsr: true });
  const containerRef = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Logo de arena dentro del shader: a la derecha en desktop, centrado detrás del texto en mobile
  const sandLogo = {
    src: logoSrc,
    x: (w) => (w < 900 ? 0.5 : 0.8),
    y: 0.5,
    h: 1.25,
    ...CTA_SAND,
    amount: CTA_SAND.amount,   // mismo brillo del isologo en teléfono (antes la mitad y se perdía)
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <Box
      sx={{
        width: "100%",
        mx: "auto",
        position: "relative",
        mt: { xs: 6, md: 10 },
        mb: { xs: 6, md: 10 },
        px: { xs: "20px", md: "70px" },
      }}
    >
      <Box
        ref={containerRef}
        component={RouterLink}
        to={href}
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: "center",
          justifyContent: { xs: "center", md: "space-between" },
          backgroundColor: "#030a19",
          isolation: "isolate",
          borderRadius: "12px", // mismo radio que los bloques de la página
          position: "relative",
          overflow: "hidden",
          textDecoration: "none",
          color: "white",
          boxShadow: "0 20px 40px -10px rgba(11, 21, 40, 0.4)",
          minHeight: { xs: "300px", md: "280px" },
          px: { xs: 4, md: 10 },
          py: { xs: 6, md: 8 },
          textAlign: { xs: "center", md: "left" },
        }}
      >
        {/* Shader del hero + isologo hecho de arena; el cursor lo barre como viento */}
        <Box sx={{ position: "absolute", inset: 0, zIndex: 0 }}>
          {/* fondo apagado y gris (como la sección bajo el hero) para que el logo sea lo único con luz */}
          <GrainFlowBackground muted level={isPhoneCta ? 0.26 : CTA_SAND.level} grainAmount={0.25} gray={CTA_SAND.gray} shape={CTA_SAND} trailScale={CTA_SAND.trailScale} timeOffset={23} logo={sandLogo} live={tune} />
        </Box>
        {/* Velo a la izquierda: el texto se lee sobre sombra */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            pointerEvents: "none",
            background: {
              xs: "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(2,4,16,0.55), rgba(2,4,16,0.15))",
              md: "linear-gradient(90deg, rgba(2,4,16,0.62) 0%, rgba(2,4,16,0.35) 40%, rgba(2,4,16,0) 65%)",
            },
          }}
        />

        {/* Content */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: { xs: "center", md: "flex-start" },
            gap: { xs: 1.5, md: 1.2 },
            zIndex: 2,
            width: "100%",
            position: "relative",
            justifyContent: { xs: "center", md: "center" },
          }}
        >
          <Typography
            sx={{
              fontFamily: "Poppins, sans-serif",
              fontSize: { xs: "24px", md: "34px" },
              fontWeight: 500,
              color: "#ffffff",
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              maxWidth: { md: "700px" },
              textAlign: { xs: "center", md: "left" },
            }}
          >
            {title}
          </Typography>

          {/* Subtitle en letra más chica */}
          <Typography
            sx={{
              fontFamily: "Poppins, sans-serif",
              fontSize: { xs: "14px", md: "15px" },
              fontWeight: 300,
              color: "rgba(255, 255, 255, 0.85)",
              lineHeight: 1.5,
              maxWidth: { md: "500px" },
              textAlign: { xs: "center", md: "left" },
              mb: { xs: 1, md: 2 }
            }}
          >
            {subtitle}
          </Typography>

          {/* Button: Agenda tu consulta con flechita ultra clean */}
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1.5,
              backgroundColor: "#ffffff",
              color: "#0B1528",
              px: { xs: 2.5, md: 3 },
              py: { xs: 1, md: 1.2 },
              borderRadius: "12px",
              fontSize: { xs: "13px", md: "14px" },
              fontWeight: 600,
              letterSpacing: "0.01em",
              fontFamily: "Poppins, sans-serif",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: "0 10px 24px rgba(0,0,0,0.2)",
                backgroundColor: "#f8fafc"
              },
              "&:hover .arrow-icon": {
                transform: "translateX(4px)"
              }
            }}
          >
            {buttonText}
            <ArrowRight
              className="arrow-icon"
              size={20}
              strokeWidth={2}
              style={{ transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }}
            />
          </Box>
        </Box>

      </Box>
    </Box>
  );
}
