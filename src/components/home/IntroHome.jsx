'use client';
import { Box, Typography, useMediaQuery } from "@mui/material";
import { useState, useRef, useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { gsap } from "gsap";
import GrainFlowBackground from "../UI/GrainFlowBackground";
import { phoneBtn, phoneBtnPrimary, phoneBtnSecondary, phoneBtnPrimaryLight } from "../UI/phoneButtons";
import "../UI/GlassButton.css";

/* Variantes de prueba, solo para esa visita (no se guardan):
   ?hero=sinbotones → escritorio sin botones (solo título, bajada y "(Scroll)")
   ?mhero=grid      → teléfono con el estilo claro accessgrid anterior (por defecto: shader oscuro como en escritorio) */
/* Corre cb cuando termina la pantalla de carga de index.html (o enseguida si no hay).
   Devuelve una función para cancelar. */
function whenBootDone(cb) {
  if (typeof window === "undefined" || !window.__boot || window.__boot.done) { cb(); return () => {}; }
  window.addEventListener("boot:done", cb, { once: true });
  return () => window.removeEventListener("boot:done", cb);
}

function heroParam(name) {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

/* Mismos botones planos que el CTA final (radio 6px, sin brillo ni vidrio grueso) */
const deskBtnSize = { height: "44px", px: "20px", fontSize: "15px" };
/* Secundario del hero: el shader tiene zonas muy claras, el vidrio blanco se pierde ahí.
   Vidrio azul noche translúcido: se lee igual sobre la zona clara y la oscura. */
/* Secundario como link de texto con flecha: sin caja, así no compite con el primario
   ni depende de si cae sobre la zona clara u oscura del shader. Mismo alto para alinear. */
/* Secundario de vidrio: mismo material que la barra flotante de teléfono (GlassButton.css) */
const heroBtnSecondary = phoneBtn;
import { useHeroMix } from "./MixHeroVisual";

export default function IntroHome() {
  const [isPinned, setIsPinned] = useState(true);
  const biasVideoRef = useRef(null);
  const videoRef = useRef(null);
  const inteligenteBoxRef = useRef(null);
  const inteligenteTextRef = useRef(null);
  const isMobile = window.innerWidth <= 768;
  /* Solo teléfonos (<600px): hero sin video, tipografía apilada. Tablet y escritorio no cambian. */
  const isPhone = useMediaQuery("(max-width:599.95px)", { noSsr: true });
  /* ?hero=mix: en teléfono copy original sobre el fondo de la home tech (gris + rieles) */
  const phoneShader = isPhone && heroParam("mhero") !== "grid";
  const mix = useHeroMix() && isPhone && !phoneShader;
  const noButtons = heroParam("hero") === "sinbotones";
  /* color de texto en teléfono: oscuro sobre el gris accessgrid, claro sobre el shader */
  const phoneInk = phoneShader ? undefined : "#26262b";

  useEffect(() => whenBootDone(() => {
    if (biasVideoRef.current) {
      gsap.fromTo(
        biasVideoRef.current,
        {
          scale: 0.8,
          opacity: 0,
        },
        {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
          delay: 0.3
        }
      );
    }
  }), []);

  useEffect(() => whenBootDone(() => {
    if (inteligenteBoxRef.current && inteligenteTextRef.current) {
      const box = inteligenteBoxRef.current;
      const text = inteligenteTextRef.current;
      const wOffset = isMobile ? 15 : 50;

      const finalHeight = text.offsetHeight + 15;
      const finalWidth = text.offsetWidth + wOffset;

      gsap.set(box, {
        width: 0,
        height: 0,
        opacity: 1
      });

      const tl = gsap.timeline({ delay: 0.5 });

      tl.to(box, {
        width: 1,
        height: finalHeight,
        duration: 0.4,
        ease: "power2.out"
      }).to(box, {
        width: finalWidth,
        duration: 0.6,
        ease: "power2.out"
      });
    }
  }), []);

  useEffect(() => whenBootDone(() => {
    gsap.fromTo(".intro-animate",
      {
        opacity: 0,
        y: 20,
        filter: "blur(20px)"
      },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 1.2,
        stagger: 0.15,
        ease: "power3.out",
        delay: 0.15
      }
    );
  }), []);

  return (
    <>
    <Box
      id="hero-home"
      sx={{
        position: "relative",
        width: "100%",
        minHeight: { xs: "auto", sm: "100dvh", md: "100vh" },
        maxHeight: { xs: "none", sm: "100dvh", md: "100vh" },
        display: { xs: "flex", sm: "grid" },
        flexDirection: "column",
        gridTemplateColumns: "repeat(12, 1fr)",
        paddingX: { xs: "24px", sm: "30px", md: "50px", lg: "70px" },
        columnGap: { xs: "15px", sm: "20px" },
        /* teléfono con shader: hero de pantalla completa, título arriba y bajada + botones abajo */
        ...(phoneShader && { minHeight: "100svh", justifyContent: "space-between" }),
        paddingTop: { xs: mix ? "120px" : phoneShader ? "124px" : "132px", sm: "140px", md: "160px", lg: "180px", xl: "200px" },
        /* abajo = mismo margen que los costados en cada tamaño (30 / 50 / 70) */
        paddingBottom: { xs: mix ? "56px" : phoneShader ? "24px" : "96px", sm: "30px", md: "50px", lg: "70px" },
        overflow: "hidden",
        marginBottom: { xs: "-1px", sm: 0 },
        "& > section": {
          gridColumn: "1 / -1",
        },
        "& .intro-animate": {
          opacity: 0,
        }
      }}
    >
      {/* ── Background: shader + overlays + grain ── */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          overflow: "hidden",
          backgroundColor: { xs: phoneShader ? "#030a19" : "#f7f7f8", sm: "#030a19" },
          /* teléfono: el gris del hero se funde con el color de la sección siguiente (#FAFFFF) en los últimos 140px con curva suave (smoothstep), así no se ve la división */
          backgroundImage: {
            xs: mix || phoneShader ? "none" : "linear-gradient(180deg, #f7f7f8 0%, rgb(247,247,248) calc(100% - 140px), rgb(247,247,248) calc(100% - 120px), rgb(248,249,249) calc(100% - 100px), rgb(248,250,251) calc(100% - 80px), rgb(249,252,252) calc(100% - 60px), rgb(249,253,254) calc(100% - 40px), rgb(250,255,255) calc(100% - 20px), rgb(250,255,255) calc(100% - 0px))",
            sm: "none",
          },
          /* color / gradient overlay */
          "&::before": {
            display: { xs: phoneShader ? "block" : "none", sm: "block" },
            content: '""',
            position: "absolute",
            inset: 0,
            /* teléfono con shader: la bajada cae abajo, sobre la zona clara; se oscurece la base para que se lea */
            background: phoneShader
              ? { xs: "linear-gradient(180deg, rgba(3, 8, 30, 0.30) 0%, rgba(3, 8, 30, 0.04) 30%, rgba(3, 8, 30, 0.10) 50%, rgba(3, 8, 30, 0.72) 82%, rgba(3, 8, 30, 0.80) 100%)",
                  sm: "linear-gradient(180deg, rgba(3, 8, 30, 0.22) 0%, rgba(3, 8, 30, 0.04) 38%, rgba(3, 8, 30, 0.26) 100%)" }
              : "linear-gradient(180deg, rgba(3, 8, 30, 0.22) 0%, rgba(3, 8, 30, 0.04) 38%, rgba(3, 8, 30, 0.26) 100%)",
            zIndex: 1,
            pointerEvents: "none"
          },
          /* radial glow + vignette */
          "&::after": {
            display: { xs: phoneShader ? "block" : "none", sm: "block" },
            content: '""',
            position: "absolute",
            inset: 0,
            background: `
              radial-gradient(circle at 50% 50%, transparent 0%, rgba(4, 10, 36, 0.08) 62%, rgba(4, 10, 36, 0.45) 100%)
            `,
            zIndex: 2,
            pointerEvents: "none"
          },
          "& .shader-frame": {
            position: "absolute",
            inset: 0,
            zIndex: 0,
          }
        }}
      >
        {mix && <Box className="mx-hero-ground" sx={{ position: "absolute", inset: 0 }} />}
        {(!isPhone || phoneShader) && (
          <Box className="shader-frame">
            <GrainFlowBackground poster="/images/hero-shader-poster.webp" heroMasks announce dimOnScroll dimLevel={0.3} />
          </Box>
        )}
      </Box>

      {/* ── Heading ── */}
      <Box
        className="intro-animate"
        sx={{
          gridColumn: {
            xs: '1 / 13',
            sm: '1 / 13',
            md: '1 / 13',
            lg: '1 / 10',
            xl: '1 / 8'
          },
          backgroundColor: "transparent",
          gridRow: '1',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          textAlign: { xs: 'left', sm: 'left', md: 'left', lg: 'left' },
          alignItems: { xs: 'flex-start', sm: 'flex-start', md: 'flex-start', lg: 'flex-start' },
          justifyContent: 'flex-start',
          marginBottom: { xs: '0px', sm: '40px', md: '50px' },
        }}
      >
        <Typography
          fontFamily={'Poppins'}
          sx={{
            fontSize: {
              xs: 'clamp(28px, 8.3vw, 33px)',
              sm: 'clamp(40px, 7vw, 50px)',
              md: 'clamp(48px, 6vw, 60px)',
              lg: 'clamp(55px, 5vw, 65px)',
              xl: 'clamp(60px, 4.5vw, 70px)'
            },
            width: '100%',
            color: 'textSecondary',
            letterSpacing: { xs: '-1.5px', sm: '-1.5px', md: '-2px', lg: '-2.5px', xl: '-3px' },
            lineHeight: { xs: 1.08, sm: 1.1 },
            alignItems: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            whiteSpace: 'normal',
            gap: { xs: '4px', sm: '5px', md: '6px', lg: '7px', xl: '8px' },
            '@media (max-width:599.95px)': { color: phoneInk, fontWeight: 500, letterSpacing: '-0.03em', fontSize: 'min(38px, calc((100vw - 48px) / 11.6))', lineHeight: 1.14, whiteSpace: 'nowrap' },
          }}
        >
          Conexión{' '}
          <Typography
            ref={inteligenteTextRef}
            component="span"
            fontFamily={'Poppins'}
            sx={{
              fontSize: 'inherit',
              color: 'textAccent',
              letterSpacing: 'inherit',
              fontWeight: 'semibold',
              lineHeight: 1.2,
              whiteSpace: 'normal',
              '@media (max-width:599.95px)': { color: phoneShader ? undefined : '#2b64f8', fontWeight: 500 },
            }}
          >
            humana,
          </Typography>
        </Typography>

        <Typography
          fontFamily={'Poppins'}
          sx={{
            fontSize: {
              xs: 'clamp(28px, 8.3vw, 33px)',
              sm: 'clamp(40px, 7vw, 50px)',
              md: 'clamp(48px, 6vw, 60px)',
              lg: 'clamp(55px, 5vw, 65px)',
              xl: 'clamp(60px, 4.5vw, 70px)'
            },
            width: '100%',
            color: 'textSecondary',
            letterSpacing: { xs: '-1.5px', sm: '-1.5px', md: '-2px', lg: '-2.5px', xl: '-3px' },
            lineHeight: 1.1,
            '@media (max-width:599.95px)': { color: phoneInk, fontWeight: 500, letterSpacing: '-0.03em', fontSize: 'min(38px, calc((100vw - 48px) / 11.6))', lineHeight: 1.14, whiteSpace: 'nowrap' },
          }}
        >
          innovación tecnológica
        </Typography>
      </Box>

      {/* ── Stats (hidden) ── */}
      <Box
        sx={{
          gridColumn: { xs: '1 / 13', md: '10 / 13' },
          gridRow: { xs: '4', md: '1' },
          display: 'none',
          flexDirection: 'row',
          textAlign: { xs: 'left', md: 'right' },
          alignItems: 'center',
          zIndex: 1,
          justifyContent: { xs: 'flex-start', md: 'flex-end' },
          marginBottom: { xs: '20px', md: '0' },
        }}
      >
        <Typography
          fontFamily={'Red Hat Display'}
          sx={{
            fontSize: {
              xs: 'clamp(14px, 4vw, 16px)',
              sm: 'clamp(16px, 3.5vw, 18px)',
              md: 'clamp(18px, 2vw, 21px)'
            },
            width: '100%',
            color: 'textSecondary',
            textTransform: 'capitalize',
            letterSpacing: '-0.5px',
            fontWeight: 500
          }}
        >
          + 400 intervenciones exitosas
        </Typography>
      </Box>

      {/* ── Subtitle + CTAs ── */}
      <Box
        sx={{
          gridColumn: {
            xs: '1 / 13',
            sm: '1 / 13',
            md: '1 / 6',
            lg: '1 / 5'
          },
          gridRow: { xs: '2', md: '2' },
          display: 'flex',
          zIndex: 1,
          flexDirection: 'column',
          alignItems: { xs: 'flex-start', sm: 'flex-start', md: 'flex-start' },
          justifyContent: 'flex-start',
          marginTop: { xs: '24px', sm: '-30px', md: 'auto' },
          marginBottom: { xs: '0px', md: '0px' },
        }}
      >
        <Typography
          component="h1"
          className="intro-animate"
          color="#E9E9E9"
          fontFamily={'Poppins'}
          sx={{
            fontSize: {
              xs: 'clamp(15px, 4.1vw, 17px)',
              sm: 'clamp(14px, 3vw, 15px)',
              md: 'clamp(16px, 2vw, 18px)',
              lg: 'clamp(18px, 1.8vw, 20px)'
            },
            textAlign: { xs: 'left', sm: 'left', md: 'left' },
            marginBottom: { xs: '28px', sm: '18px', md: '20px' },
            letterSpacing: { xs: '-0.2px', sm: '-0.3px', md: '-0.5px', lg: '-0.8px' },
            lineHeight: { xs: 1.5, sm: 1.5 },
            fontWeight: 400,
            maxWidth: { xs: '92%', sm: '100%', md: '90%' },
            '& strong': { fontWeight: 'inherit' },
            '@media (max-width:599.95px)': { fontSize: '16px', lineHeight: '24px', letterSpacing: '-0.015em', color: phoneShader ? 'rgba(236,238,244,0.82)' : '#4d4e57', maxWidth: '100%', marginBottom: '0px', '& strong': { fontWeight: 600, color: phoneShader ? '#fff' : '#26262b' } },
          }}
        >
          Cirugía Plástica, Estética y Reconstructiva en <strong>Punta del Este, Uruguay</strong>
        </Typography>

        {/* Solo teléfono: segundo párrafo, como en el hero de referencia */}
        <Typography
          className="intro-animate"
          fontFamily={'Poppins'}
          sx={{
            display: { xs: 'block', sm: 'none' },
            textAlign: 'left',
            fontSize: '16px',
            lineHeight: '24px',
            letterSpacing: '-0.015em',
            color: phoneShader ? 'rgba(236,238,244,0.82)' : '#4d4e57',
            marginTop: mix ? '20px' : '24px',
            marginBottom: mix ? '32px' : '28px',
            textWrap: 'pretty',
          }}
        >
          Cirugía mamaria, lipoescultura VASER y tratamientos no invasivos.
        </Typography>

        {!(noButtons && !isPhone) && (
        <Box
          className="intro-animate"
          sx={{
            display: 'flex',
            gap: { xs: '12px', sm: '12px', md: '14px' },
            flexWrap: 'nowrap',
            justifyContent: 'flex-start',
            alignItems: 'center',
            width: 'auto',
            flexDirection: 'row',
          }}
        >
          {isPhone ? (
            <>
              <Box component={RouterLink} to="/contacto" sx={phoneShader ? phoneBtnPrimaryLight : phoneBtnPrimary}>
                Agendar consulta
              </Box>
              <Box component={RouterLink} to="/procedimientos" className={phoneShader ? "glass-btn" : undefined} sx={phoneShader ? heroBtnSecondary : phoneBtnSecondary}>
                Ver procedimientos
              </Box>
            </>
          ) : (
            <>
              <Box component={RouterLink} to="/contacto" sx={{ ...phoneBtnPrimaryLight, ...deskBtnSize }}>
                Agendar consulta
              </Box>
              <Box component={RouterLink} to="/procedimientos" className="glass-btn" sx={{ ...heroBtnSecondary, ...deskBtnSize }}>
                Ver procedimientos
              </Box>
            </>
          )}
        </Box>
        )}
      </Box>

      {/* ── Scroll indicator ── */}
      <Box
        sx={{
          gridColumn: { xs: '1 / 13', md: '12 / 13' },
          gridRow: { xs: '4', md: '2' },
          display: { xs: 'none', sm: 'flex' },
          zIndex: 1,
          alignItems: { xs: 'flex-end', md: 'flex-end' },
          justifyContent: { xs: 'flex-end', md: 'flex-end' },
          marginTop: { xs: '-15%', md: '0px' },
        }}
      >
        <Typography
          color="#ffffff"
          fontFamily={'Poppins'}
          sx={{
            fontSize: {
              xs: 'clamp(14px, 4vw, 16px)',
              sm: 'clamp(16px, 3.5vw, 18px)',
              md: 'clamp(18px, 2vw, 20px)'
            },
            fontWeight: 300,
            letterSpacing: '0.5px'
          }}
        >
          (Scroll)
        </Typography>
      </Box>
    </Box>

    </>
  );
}