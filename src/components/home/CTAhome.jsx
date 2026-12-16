import { Box, Typography, useMediaQuery } from "@mui/material";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link as RouterLink } from "react-router-dom";
import BeamCTAButton from "../UI/BeamCTAButton";
import { phoneBtnPrimary } from "../UI/phoneButtons";
import VideoBackground from "../UI/VideoBackground";
import {
  SimulationIllustration,
  IconSeal,
  IconScanTorso,
  IconLayers,
  IconRecovery,
} from "./CTAhomeIllustrations";
import { SafetyIllustration, TechDevicesIllustration, RecoveryChatIllustration } from "./CTAhomeDevices";

gsap.registerPlugin(ScrollTrigger);

export const cards = [
  {
    title: "Confianza",
    number: "1",
    image: "/images/clinic1.webp",
    Icon: IconSeal,
    Illustration: SafetyIllustration,
    subtitle: "Tu seguridad es nuestra prioridad",
    text: "Nuestra sólida trayectoria y experiencia avalan cada procedimiento. Trabajamos con los más altos estándares de seguridad, brindándote total confianza desde la primera consulta.",
  },
  {
    title: "Simulación",
    number: "2",
    image: "/images/maxi2.webp",
    Icon: IconScanTorso,
    Illustration: SimulationIllustration,
    subtitle: "Visualiza tu cambio antes de operar",
    text: "La tecnología Crisalix genera una simulación 3D detallada de tu procedimiento. Visualiza tu aspecto postoperatorio antes de tomar cualquier decisión.",
  },
  {
    title: "Técnologia",
    number: "3",
    image: "/images/confianza.webp",
    Icon: IconLayers,
    Illustration: TechDevicesIllustration,
    subtitle: "Procedimientos de vanguardia",
    text: "Empleamos técnicas de última generación diseñadas a medida para cada paciente. Nuestro enfoque combina precisión técnica con criterio estético para resultados naturales.",
  },
  {
    title: "Recuperación", // imagen placeholder de un video (se reemplazará por <video>)
    number: "4",
    image: "/images/recupera.webp",
    Icon: IconRecovery,
    Illustration: RecoveryChatIllustration,
    subtitle: "Cuidado integral post cirugía",
    text: "Contarás con un plan de seguimiento personalizado y asesoría continua. Nuestro equipo te acompaña en cada etapa para una recuperación óptima.",
  },
];

// Entrada de cada feature (como accessgrid): sus partes llegan una tras otra,
// asentandose desde 6px abajo y 4px de blur.
const featureVariants = {
  hidden: {},
  shown: { transition: { delayChildren: 0.18, staggerChildren: 0.07 } },
};
const featurePart = {
  hidden: { opacity: 0, y: 6, filter: "blur(4px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] } },
};

export default function CTAhome() {
  // Video en movimiento en desktop; frame fijo solo en mobile (ahi si pega en performance)
  const isMobileViewport = useMediaQuery('(max-width:768px)');
  const isPhone = useMediaQuery('(max-width:599.95px)', { noSsr: true });
  const reduceMotion = useReducedMotion();

  // Lightbox del video de Recuperacion (deka): se abre al click, con audio y controles
  const [dekaOpen, setDekaOpen] = useState(false);

  useEffect(() => {
    if (!dekaOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setDekaOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dekaOpen]);

  useEffect(() => {
    const leftSection = document.getElementById("left-section");
    if (!leftSection) return;

    const isMobile = () => window.innerWidth <= 768;
    let scrollTriggerInstance;

    const createScrollTrigger = () => {
      if (scrollTriggerInstance) {
        scrollTriggerInstance.kill();
      }

      scrollTriggerInstance = ScrollTrigger.create({
        trigger: leftSection,
        start: "top 12%",
        end: isMobile() ? "bottom+=5000% top" : "bottom+=300% top",
        pin: isMobile() ? false : true,
        pinSpacing: false,
        markers: false,
        invalidateOnRefresh: true,
      });
    };

    createScrollTrigger();

    const handleResize = () => {
      createScrollTrigger();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      if (scrollTriggerInstance) {
        scrollTriggerInstance.kill();
      }
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <Box
      sx={{
        position: "relative",
        height: { xs: "auto", md: "275vh" },
        marginTop: { xs: "0px", md: "0px" },
        overflowY: "scroll",
        overflowX: "hidden",
        "&::-webkit-scrollbar": {
          display: "none",
        },
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        display: "grid",
        gridTemplateColumns: "repeat(12, 1fr)",
        flexDirection: { xs: "column", md: "row" },
        columnGap: { xs: "16px", md: "20px" },
        paddingInline: { xs: "18px", md: "var(--page-x)" },
        paddingTop: { xs: "36px", md: 0 },
        paddingBottom: { xs: "44px", md: 0 },
        marginBottom: { xs: "6vh", md: "4vh" },
        // Mobile: la seccion oscura flota como una card, con un margen fino a cada lado
        marginInline: { xs: "6px", md: 0 },
        borderRadius: { xs: "14px", md: 0 },
        backgroundColor: "#07111C",
      }}
    >
      <Box
        sx={{
          display: "block",
          position: "absolute",
          inset: 0,
          // clip (no hidden): recorta igual pero no rompe el sticky del video
          overflow: "clip",
          zIndex: 0,
          backgroundColor: "#050816",
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(2, 4, 16, 0.28) 0%, rgba(2, 4, 16, 0.08) 38%, rgba(2, 4, 16, 0.34) 100%)",
            zIndex: 1,
            pointerEvents: "none",
          },
          "& .shader-frame": {
            position: "absolute",
            inset: 0,
            zIndex: 0,
          }
        }}
      >
        <Box className="shader-frame">
          {isMobileViewport ? (
            /* Mobile: frame fijo del video — mismo look, sin costo de decodificar un segundo video */
            <img
              src="/videos/Background-poster.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                pointerEvents: "none",
                userSelect: "none",
              }}
            />
          ) : (
            /* Desktop: video en movimiento (mismo archivo que el hero, ya cacheado) */
            <VideoBackground
              src="/videos/Background.mp4"
              webmSrc="/videos/Background.webm"
              poster="/videos/Background-poster.webp"
            />
          )}
        </Box>
      </Box>

      <Box
        sx={{
          marginTop: { xs: 0, md: "100px" },
          '@media (max-width:599.95px)': { marginTop: "36px" },
          gridColumn: { xs: "1 / 13", md: "1 / 7" },
          gridRow: "1 / 1",
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          textAlign: "start",
          alignItems: "start",
          justifyContent: "start",
          '@media (max-width:599.95px)': { textAlign: "center", alignItems: "center" },
        }}
      >
        <Box
          sx={{
            display: "flex",  // Show on both mobile and desktop
            alignItems: "baseline",
            gap: "10px",
            mb: 2,
            '@media (max-width:599.95px)': { display: "none" },  // teléfono: sin "03 · RESULTADOS"
          }}
        >
          <Typography
            component="span"
            sx={{
              fontFamily: "Poppins, sans-serif",
              fontSize: { xs: "16px", md: "18px" },
              fontWeight: 600,
              color: "rgba(255,255,255,0.42)",
              lineHeight: 1,
              '@media (max-width:599.95px)': { color: "#ffffff", fontWeight: 500 },
            }}
          >
            03
          </Typography>
          <Typography
            sx={{
              fontFamily: "Poppins",
              fontSize: { xs: "16px", md: "18px" },
              fontWeight: 500,
              textTransform: "uppercase",
              color: "rgba(245,247,251,0.92)",
              letterSpacing: "0.03em",
              lineHeight: 1,
              '@media (max-width:599.95px)': { color: "#ffffff" },
            }}
          >
            Resultados
          </Typography>
        </Box>

        <div id="left-section" style={{ width: "100%" }}>
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              mb: { xs: 3, md: 0 },
              '@media (max-width:599.95px)': { justifyContent: "center", mb: "52px" },
            }}
          >
            <Typography
              sx={{
                fontFamily: "Poppins",
                fontSize: { xs: "clamp(34px, 9vw, 42px)", md: "clamp(40px, 3.2vw, 64px)" },
                fontWeight: 400,
                color: "#F5F7FB",
                lineHeight: { xs: 1.04, md: 1.1 },
                letterSpacing: { xs: "-1px", md: "-2px" },
                textAlign: "left",
                maxWidth: { xs: "100%", md: "unset" },
                '@media (max-width:599.95px)': { textAlign: "center" },
              }}
            >
              Cirugía precisa,
              <Box component="span" sx={{ display: "block", color: "#5C9DFF", '@media (max-width:599.95px)': { color: "#F5F7FB" } }}>
                resultados naturales.
              </Box>
            </Typography>
          </Box>

          <Box sx={{ marginTop: { xs: "4px", md: "28px" }, display: "flex", justifyContent: { xs: "center", md: "flex-start" }, '@media (max-width:599.95px)': { display: "none" } /* teléfono: sin botón aquí */ }}>
            {isPhone ? (
              <Box
                component={RouterLink}
                to="/contacto"
                sx={{ ...phoneBtnPrimary, height: "52px", padding: "0 30px", fontSize: "16px", borderRadius: "8px", marginTop: "8px" }}
              >
                Agendar consulta
              </Box>
            ) : (
            <BeamCTAButton
              to="/contacto"
              tone="light"
              sx={{
                minHeight: { xs: "42px", md: "44px" },
                px: { xs: 2.2, md: 2.5 },
                py: { xs: 1, md: 1.1 },
                fontSize: { xs: "13px", md: "14px" },
                fontWeight: 500,
              }}
              beamProps={{
                size: "sm",
                strength: 0.5,
                brightness: 1.1,
                saturation: 1.1,
                hueRange: 12,
                duration: 3.1,
              }}
            >
              Agendar consulta
            </BeamCTAButton>
            )}
          </Box>
        </div>
      </Box>

      <Box
        sx={{
          fontFamily: "Poppins",
          fontWeight: 200,
          display: "flex",
          gridColumn: { xs: "1 / 13", md: "8 / 13" },
          gridRow: { xs: "2 / 3", md: "1 / 1" },
          position: "relative",
          zIndex: 1,
          flexDirection: "column",
          height: "fit-content",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "flex-end" },
          flexWrap: "wrap",
          marginTop: { xs: "28px", md: "100px" },
        }}
      >
        {cards.map((card, index) => {
          const { Icon, Illustration } = card;
          return (
            <Box
              component={motion.div}
              key={card.title}
              initial={reduceMotion ? false : "hidden"}
              whileInView="shown"
              viewport={{ once: true, margin: "-12% 0px" }}
              variants={featureVariants}
              sx={{
                width: "100%",
                mb: { xs: 6, md: card.title === "Recuperación" ? 8 : 6 },
                mr: { xs: 0, md: 20 },
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left",
              }}
            >
              {/* Icono + numero. En teléfono: solo el icono, más grande, sin número ni título (patrón accessgrid) */}
              <Box component={motion.div} variants={featurePart} sx={{ display: "flex", alignItems: "center", gap: "12px", mb: { xs: 2.5, md: 2.5 } }}>
                <Box
                  role="img"
                  aria-label={card.title}
                  sx={{
                    color: "#F5F7FB",
                    display: "flex",
                    lineHeight: 0,
                    "& svg": {
                      width: { xs: "32px", md: "26px" },
                      height: { xs: "32px", md: "26px" },
                      strokeWidth: { xs: 1.2, md: 1.3 },
                    },
                  }}
                >
                  <Icon />
                </Box>
                <Box sx={{ display: { xs: "none", md: "block" }, fontSize: "12px", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: "rgba(245,247,251,0.5)" }}>
                  {String(index + 1).padStart(2, "0")} · {card.title}
                </Box>
              </Box>

              {/* Lead en negrita + texto (patron accessgrid) */}
              <Box
                component={motion.p}
                variants={featurePart}
                sx={{
                  m: 0,
                  width: { xs: "100%", md: "calc((100% - 80px) * 3 / 5 + 40px)" },
                  fontSize: { xs: "0.92rem", md: "0.95rem" },
                  fontWeight: 400,
                  lineHeight: 1.55,
                  color: "rgba(245,247,251,0.66)",
                }}
              >
                <Box component="strong" sx={{ fontWeight: 600, color: "#F5F7FB" }}>
                  {card.subtitle}.
                </Box>{" "}
                {card.text}
              </Box>

              <Box
                component={motion.div}
                variants={featurePart}
                sx={{
                  width: { xs: "100%", md: "calc((100% - 80px) * 3 / 5 + 40px)" },
                  mt: { xs: 2.5, md: 3 },
                }}
              >
                <Illustration poster={card.image} onOpen={() => setDekaOpen(true)} />
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* ── Lightbox del video de Recuperacion: fondo blurred, controles nativos y audio ── */}
      {dekaOpen && (
        <Box
          data-lenis-prevent
          onClick={() => setDekaOpen(false)}
          sx={{
            position: "fixed",
            inset: 0,
            zIndex: 30000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(4, 8, 20, 0.72)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            p: { xs: "16px", md: "40px" },
          }}
        >
          <Box onClick={(e) => e.stopPropagation()} sx={{ position: "relative", lineHeight: 0 }}>
            <Box
              component="video"
              controls
              autoPlay
              playsInline
              sx={{
                display: "block",
                maxHeight: { xs: "76vh", md: "82vh" },
                maxWidth: "92vw",
                width: "auto",
                height: "auto",
                borderRadius: "18px",
                backgroundColor: "#000",
                boxShadow: "0 30px 90px rgba(0,0,0,0.55)",
              }}
            >
              <source src="/videos/recupera.webm" type="video/webm" />
              <source src="/videos/recupera.mp4" type="video/mp4" />
            </Box>

            <Box
              component="button"
              onClick={() => setDekaOpen(false)}
              aria-label="Cerrar video"
              sx={{
                position: "absolute",
                top: { xs: "-12px", md: "-16px" },
                right: { xs: "-8px", md: "-16px" },
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.35)",
                backgroundColor: "rgba(10, 16, 34, 0.85)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
                transition: "transform 0.2s ease, background-color 0.2s ease",
                "&:hover": {
                  transform: "scale(1.08)",
                  backgroundColor: "rgba(20, 30, 58, 0.95)",
                },
              }}
            >
              <X size={18} />
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
