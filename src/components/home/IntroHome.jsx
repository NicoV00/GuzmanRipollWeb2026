'use client';
import { Box, Typography, useMediaQuery } from "@mui/material";
import { useState, useRef, useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { gsap } from "gsap";
import GrainFlowBackground from "../UI/GrainFlowBackground";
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

/* Secundario del hero: el shader tiene zonas muy claras, el vidrio blanco se pierde ahí.
   Vidrio azul noche translúcido: se lee igual sobre la zona clara y la oscura. */
/* Secundario como link de texto con flecha: sin caja, así no compite con el primario
   ni depende de si cae sobre la zona clara u oscura del shader. Mismo alto para alinear. */
/* Secundario de vidrio: mismo material que la barra flotante de teléfono (GlassButton.css) */


const SHOW_SPECIALTY = false
import { useHeroMix } from "./MixHeroVisual";

// Rótulo del hero ("Cirugía plástica y estética…") y SCROLL: igual que los rótulos de la fila de
// Clínica que sigue (ConoceMasHome `label`): 16px → 20px desde 900px, 600, 0.01em, 1.2, #F5F7FB
const HERO_LABEL_SIZE = { sm: '16px', md: '20px' };
const HERO_LABEL_WHITE = '#F5F7FB';

export default function IntroHome({ sharedBackground = false }) {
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
        minHeight: { xs: "auto", sm: "calc(100dvh - var(--bar-h))", md: "calc(100vh - var(--bar-h))" },
        maxHeight: { xs: "none", sm: "calc(100dvh - var(--bar-h))", md: "calc(100vh - var(--bar-h))" },
        display: { xs: "flex", sm: "grid" },
        flexDirection: "column",
        gridTemplateColumns: "repeat(12, 1fr)",
        paddingX: { xs: "20px", sm: "30px", md: "50px", lg: "var(--page-x)" },
        columnGap: { xs: "15px", sm: "20px" },
        /* teléfono con shader: hero de pantalla completa, título arriba y bajada + botones abajo */
        ...(phoneShader && { minHeight: "calc(100svh - var(--bar-h))", justifyContent: "flex-start", gap: "32px" }),
        paddingTop: { xs: mix ? "120px" : phoneShader ? "24px" : "132px", sm: "140px", md: "160px", lg: "180px", xl: "200px" },
        /* abajo = mismo margen que los costados en cada tamaño (30 / 50 / 70) */
        paddingBottom: { xs: mix ? "56px" : phoneShader ? "max(24px, env(safe-area-inset-bottom, 0px))" : "96px", sm: "24px", md: "28px", lg: "32px" },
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
      {!sharedBackground && (<>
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
            <GrainFlowBackground poster="/images/hero-shader-poster.webp" lightSpread={isPhone ? 0.55 : 0.88} announce dimOnScroll dimLevel={0.3} />
          </Box>
        )}
      </Box>

      </>)}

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
          // 46%: centro óptico entre los rótulos de arriba y la fila de abajo (al 50% exacto se ve caída)
          ...(phoneShader && { position: 'absolute', top: '46%', left: '20px', right: '20px', transform: 'translateY(-50%)', textAlign: 'left', alignItems: 'flex-start' }),
          /* tablet y escritorio: el titular en UNA sola línea, centrado en el medio de todo el hero,
             con la letra lo más grande que entra en el ancho de la grilla */
          '@media (min-width:600px)': {
            '--hp': '30px',
            position: 'absolute', gridColumn: '1 / -1 !important', gridRow: 'auto !important',
            top: '50px', bottom: 0, left: 0, right: 0, marginBottom: 0,   // top 50px: el área llega 50px antes del borde inferior; así queda centrado en el hero entero
            flexDirection: 'row !important', alignItems: 'center !important', justifyContent: 'center !important', textAlign: 'center !important',
            gap: '0.26em', whiteSpace: 'nowrap', pointerEvents: 'none',
            fontSize: 'calc((100vw - 2 * var(--hp)) / 20.3)',
            '@media (min-width:900px)': { '--hp': '50px' },
            '@media (min-width:1200px)': { '--hp': 'var(--page-x)' },
            '& > *': { width: 'auto !important', fontSize: 'inherit !important', letterSpacing: '-0.04em !important', lineHeight: '1.1 !important', whiteSpace: 'nowrap !important', flexWrap: 'nowrap !important', gap: '0.26em !important', justifyContent: 'center', textAlign: 'center' },
          },
        }}
      >
        <Typography
          fontFamily={'Poppins'}
          sx={{
            fontSize: { xs: 'clamp(25px, 6.8vw, 30px)', sm: '34px', md: 'clamp(36px, 3.9vw, 72px)' },
            fontWeight: 500,
            width: '100%',
            color: '#F5F7FB',
            letterSpacing: { xs: '-1.5px', sm: '-1.5px', md: '-2px', lg: '-2.5px', xl: '-3px' },
            lineHeight: { xs: 1.08, sm: 1.1 },
            alignItems: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            whiteSpace: 'normal',
            gap: { xs: '4px', sm: '5px', md: '6px', lg: '7px', xl: '8px' },
            '@media (max-width:599.95px)': { color: phoneShader ? '#fff' : phoneInk, justifyContent: phoneShader ? 'flex-start' : undefined, fontWeight: 500, letterSpacing: '-0.03em', fontSize: phoneShader ? 'min(44px, 8.2vw, calc((100vw - 32px) / 11.3))' : 'min(38px, calc((100vw - 48px) / 11.6))', lineHeight: 1.14, whiteSpace: 'nowrap' },
          }}
        >
          Conexión{' '}
          <Typography
            ref={inteligenteTextRef}
            component="span"
            fontFamily={'Poppins'}
            sx={{
              fontSize: 'inherit',
              color: '#F5F7FB',
              letterSpacing: 'inherit',
              fontWeight: 500,
              lineHeight: 1.2,
              whiteSpace: 'normal',
              '@media (max-width:599.95px)': { color: '#F5F7FB', fontWeight: 500 },
            }}
          >
            humana,
          </Typography>
        </Typography>

        <Typography
          fontFamily={'Poppins'}
          sx={{
            fontSize: { xs: 'clamp(25px, 6.8vw, 30px)', sm: '34px', md: 'clamp(36px, 3.9vw, 72px)' },
            fontWeight: 500,
            width: '100%',
            color: '#F5F7FB',
            letterSpacing: { xs: '-1.5px', sm: '-1.5px', md: '-2px', lg: '-2.5px', xl: '-3px' },
            lineHeight: 1.1,
            '@media (max-width:599.95px)': { color: phoneShader ? '#fff' : phoneInk, justifyContent: phoneShader ? 'flex-start' : undefined, fontWeight: 500, letterSpacing: '-0.03em', fontSize: phoneShader ? 'min(44px, 8.2vw, calc((100vw - 32px) / 11.3))' : 'min(38px, calc((100vw - 48px) / 11.6))', lineHeight: 1.14, whiteSpace: 'nowrap' },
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
          fontFamily={'Poppins'}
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
            md: '6 / 11',
            lg: '6 / 10'
          },
          gridRow: { xs: '2', md: '2' },
          display: 'flex',
          zIndex: 1,
          flexDirection: 'column',
          alignItems: { xs: 'flex-start', sm: 'flex-start', md: 'flex-start' },
          justifyContent: 'flex-start',
          alignSelf: { sm: 'end' },
          '@media (min-width:600px)': { position: 'absolute', gridColumn: '1 / -1 !important', gridRow: 'auto !important', left: 0, bottom: '24px', width: 'min(540px, 58%)', marginTop: 0, '& .intro-animate': { whiteSpace: 'nowrap', maxWidth: '100%', fontSize: HERO_LABEL_SIZE.sm, lineHeight: 1.2, letterSpacing: '0.01em', '@media (min-width:900px)': { fontSize: HERO_LABEL_SIZE.md } }, '@media (min-width:900px)': { bottom: '28px' }, '@media (min-width:1200px)': { bottom: '32px' } },
          marginTop: { xs: phoneShader ? '0px' : '24px', sm: '-30px', md: 'auto' },
          ...(phoneShader && { width: 'calc(100% - 80px)' }),
          marginBottom: { xs: '0px', md: '0px' },
        }}
      >
        <Typography
          component="h1"
          className="intro-animate"
          color={HERO_LABEL_WHITE}
          fontFamily={'Poppins'}
          sx={{
            fontSize: {
              xs: 'clamp(15px, 4.1vw, 17px)',
              sm: 'clamp(14px, 3vw, 15px)',
              // desde 600px manda HERO_LABEL_SIZE (ver el contenedor); acá queda igual por claridad
              md: HERO_LABEL_SIZE.md
            },
            textAlign: { xs: 'left', sm: 'left', md: 'left' },
            marginBottom: 0,
            letterSpacing: { xs: '-0.2px', sm: '-0.3px', md: '-0.01em' },
            lineHeight: 1.18,
            
            // rótulo en mayúsculas (como SCROLL y los eyebrows); la nav y el footer van con inicial
            fontWeight: 600,
            textTransform: 'uppercase',
            maxWidth: { xs: '92%', sm: '100%', md: '90%' },
            '& strong': { fontWeight: 'inherit' },
            '@media (max-width:599.95px)': { fontSize: phoneShader ? '18px' : '16px', lineHeight: phoneShader ? '1.18' : '24px',  fontWeight: 600, letterSpacing: '0px', color: '#fff', maxWidth: '100%', marginBottom: '0px', '& strong': { fontWeight: 600, color: phoneShader ? '#fff' : '#26262b' } },
          }}
        >
          <>Cirugía plástica y estética<br />Punta del Este, Uruguay</>
        </Typography>

        {/* Segundo párrafo ("Especialista en cirugía mamaria…"): oculto en la prueba de bajada única.
            Volver a mostrarlo: SHOW_SPECIALTY = true */}
        {SHOW_SPECIALTY && <Typography
          className="intro-animate"
          fontFamily={'Poppins'}
          sx={{
            display: 'block',
            textAlign: 'left',
            // teléfono: 18px, igual que "MENÚ" y "CONTACTO" (todas las mayúsculas del hero del mismo tamaño)
            fontSize: { xs: '18px', md: '18px', lg: '20px' },
            '@media (max-width:599.95px)': { letterSpacing: '0px' },
            lineHeight: 1.18,
            
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '-0.015em',
            color: '#fff',
            marginTop: mix ? '20px' : '24px',
            marginBottom: 0,
            textWrap: 'pretty',
          }}
        >
          <>Especialista en cirugía mamaria<br />estética y reconstructiva</>
        </Typography>}


      </Box>

      {phoneShader && (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '24px', position: 'relative', zIndex: 1, mt: 'auto', pt: '64px' }}>
          <Box component={RouterLink} to="/" aria-label="Inicio" sx={{ display: 'flex', minWidth: '44px', minHeight: '44px', alignItems: 'center' }}>
            <Box component="img" src="/images/GR_9_Isologo_Blanco.png" alt="Guzmán Ripoll" sx={{ width: '72px', height: 'auto' }} />
          </Box>
          <Box component={RouterLink} to="/contacto" sx={{ color: '#fff', textDecoration: 'none', fontFamily: 'Poppins, sans-serif', fontSize: '18px', fontWeight: 600, textTransform: 'uppercase', minHeight: '44px', display: 'inline-flex', alignItems: 'center', touchAction: 'manipulation' }}>Agendate</Box>
        </Box>
      )}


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
          color={HERO_LABEL_WHITE}
          fontFamily={'Poppins'}
          sx={{
            // mismo tamaño y tracking que el rótulo de la izquierda
            fontSize: { xs: '16px', ...HERO_LABEL_SIZE },
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: { xs: '0.5px', sm: '0.01em' }
          }}
        >
          SCROLL
        </Typography>
      </Box>
    </Box>

    </>
  );
}
