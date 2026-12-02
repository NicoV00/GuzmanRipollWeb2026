import { Box, Typography, useMediaQuery } from "@mui/material";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cards } from "./CTAhome";
import { ISO_SCENES } from "./iso/IsoFigures.jsx";
import GrainFlowBackground from "../UI/GrainFlowBackground";

// Por defecto, las ilustraciones animadas de CTAhomeIllustrations. ?scene=iso muestra las láminas isométricas.
const useIsoScenes = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("scene") === "iso";

/* Sección "Resultados" con la estructura de accessgrid.com (bloque oscuro con tabs):
   título centrado, tabs con marca deslizante, un panel al medio con la escena activa y la
   información de abajo que cambia con la pestaña. Las escenas son TUS ilustraciones
   (CTAhomeIllustrations), sin tocar. Fondo azul sólido: sin video ni shader. */

const BLUE = "#030a19"; // azul noche del shader (debajo va el shader apagado)
const PANEL = "rgba(8, 18, 40, 0.78)"; // panel de la misma familia, deja pasar apenas el movimiento
const LINE = "rgba(255,255,255,0.07)";
const WHITE = "#F5F7FB";
const MUTED = "rgba(245,247,251,0.5)";
const EASE = [0.23, 1, 0.32, 1];

const TAB_LABELS = ["Confianza", "Simulación", "Tecnología", "Recuperación"];
const AUTOPLAY_MS = 8000;

const rise = {
  hidden: { opacity: 0, y: 8, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE } },
};
const stagger = { hidden: {}, shown: { transition: { staggerChildren: 0.08 } } };

/* variant="tech": versión de la home tech (negro de accessgrid, panel a todo el ancho,
   la ilustración ocupa el panel entero y textos cortos vía `infos`). La clásica no cambia. */
const TECH = { bg: "#141416", panel: "#1d1d21", second: "#6F93F7" };

export default function ResultadosTabs({ variant = "classic", infos } = {}) {
  const tech = variant === "tech";
  const [active, setActive] = useState(0);
  const [dekaOpen, setDekaOpen] = useState(false);
  const [mark, setMark] = useState({ left: 0, width: 0, ready: false });
  const [userPicked, setUserPicked] = useState(false);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const tabRefs = useRef([]);
  const inView = useInView(rootRef, { margin: "-20% 0px" });
  const reduce = useReducedMotion();

  const select = useCallback((i) => {
    setUserPicked(true); // si el usuario elige, el autoplay deja de pelear con él
    setActive(i);
  }, []);

  // La marca desliza bajo la pestaña activa (se mide: los anchos dependen de la fuente)
  const measure = useCallback(() => {
    const el = tabRefs.current[active];
    if (!el) return;
    setMark({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  }, [active]);
  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // Autoplay suave: solo en pantalla, sin reduced motion y hasta que el usuario elija
  useEffect(() => {
    if (!inView || reduce || userPicked) return undefined;
    const id = setInterval(() => setActive((a) => (a + 1) % cards.length), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [inView, reduce, userPicked]);

  // Lightbox del video de Recuperación
  useEffect(() => {
    if (!dekaOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setDekaOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dekaOpen]);

  const onTabKey = (e) => {
    if (e.key === "ArrowRight") select((active + 1) % cards.length);
    if (e.key === "ArrowLeft") select((active - 1 + cards.length) % cards.length);
  };

  const card = cards[active];
  const { Illustration } = card;
  const Scene = ISO_SCENES[active];
  const oldScenes = !useIsoScenes();
  // Teléfono y tablet: las cuatro apiladas hacia abajo, como estaban. Escritorio: pestañas.
  const isStacked = useMediaQuery("(max-width:899.95px)", { noSsr: true });

  return (
    <Box
      component="section"
      ref={rootRef}
      sx={{
        position: "relative",
        // no toca los bordes: card flotante con margen fino, igual en teléfono y escritorio
        marginInline: tech ? 0 : { xs: "6px", md: "8px" },
        marginBottom: tech ? 0 : { xs: "6vh", md: "4vh" },
        borderRadius: tech ? 0 : { xs: "14px", md: "16px" },
        backgroundColor: tech ? TECH.bg : BLUE,
        color: WHITE,
        overflow: "hidden",
        py: { xs: "64px", md: "112px" },
        "&::before": {
          // guías verticales finas, como las de accessgrid (solo escritorio)
          content: '""',
          display: { xs: "none", lg: "block" },
          position: "absolute",
          inset: 0,
          marginInline: "auto",
          width: tech ? "min(1012px, calc(100% - 80px))" : "min(1216px, calc(100% - 96px))",
          borderInline: `1px solid ${LINE}`,
          pointerEvents: "none",
          zIndex: 1, // por encima del shader
        },
      }}
    >
      {/* Fondo: el shader del hero en versión apagada (menos luz, trama más fina, mismo grano) */}
      {!tech && (
        <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}>
          <GrainFlowBackground muted timeOffset={24} desktopOnly />
        </Box>
      )}
      <Box
        component={motion.div}
        variants={stagger}
        initial={reduce ? false : "hidden"}
        whileInView="shown"
        viewport={{ once: true, margin: "-10% 0px" }}
        sx={{ position: "relative", zIndex: 1, mx: "auto", width: tech ? "min(972px, 100% - 2 * clamp(16px, 4vw, 48px))" : "min(1216px, 100% - 2 * clamp(16px, 4vw, 48px))" }}
      >
        {/* Título centrado */}
        <Typography
          component={motion.h2}
          variants={rise}
          sx={{
            fontFamily: "Poppins",
            fontWeight: 400,
            fontSize: { xs: "clamp(30px, 8.4vw, 36px)", md: "46px", xl: "54px" },
            lineHeight: { xs: 1.08, md: 1.06 },
            letterSpacing: { xs: "-0.03em", md: "-0.035em" },
            textAlign: "center",
            m: 0,
          }}
        >
          Cirugía precisa,
          <Box component="span" sx={{ display: "block", color: tech ? TECH.second : undefined }}>
            resultados naturales.
          </Box>
        </Typography>

        {isStacked ? (
          <MobileStack reduce={reduce} onOpen={() => setDekaOpen(true)} infos={infos} />
        ) : (
          <>
        {/* Tabs con marca deslizante */}
        <Box
          component={motion.div}
          variants={rise}
          ref={listRef}
          role="tablist"
          aria-label="Resultados"
          onKeyDown={onTabKey}
          sx={{
            position: "relative",
            mt: { xs: "40px", md: "64px" },
            pt: "12px",
            display: "flex",
            justifyContent: { xs: "flex-start", sm: "center" },
            gap: { xs: "22px", md: "32px" },
            overflowX: "auto",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
            borderTop: "1px dashed rgba(255,255,255,0.16)",
          }}
        >
          {cards.map((c, i) => (
            <Box
              key={c.title}
              component="button"
              type="button"
              role="tab"
              id={`res-tab-${i}`}
              aria-selected={active === i}
              aria-controls="res-panel"
              tabIndex={active === i ? 0 : -1}
              ref={(el) => (tabRefs.current[i] = el)}
              onClick={() => select(i)}
              sx={{
                appearance: "none",
                background: "none",
                border: 0,
                p: "0 0 10px",
                cursor: "pointer",
                whiteSpace: "nowrap",
                fontFamily: "Poppins",
                fontWeight: 500,
                fontSize: { xs: "13.5px", md: "14px" },
                lineHeight: "24px",
                color: active === i ? WHITE : MUTED,
                transition: "color 300ms ease",
                WebkitTapHighlightColor: "transparent",
                "&:hover": { color: WHITE },
                "&:focus-visible": { outline: "2px solid #5C9DFF", outlineOffset: "4px", borderRadius: "4px" },
              }}
            >
              {TAB_LABELS[i]}
            </Box>
          ))}
          <Box
            component="i"
            aria-hidden="true"
            sx={{
              position: "absolute",
              top: "-1px",
              left: 0,
              height: "2px",
              borderRadius: "1px",
              backgroundColor: "#fff",
              transform: `translateX(${mark.left}px)`,
              width: `${mark.width}px`,
              opacity: mark.ready ? 1 : 0,
              transition: reduce ? "none" : "transform 380ms cubic-bezier(0.23,1,0.32,1), width 380ms cubic-bezier(0.23,1,0.32,1)",
            }}
          />
        </Box>

        {/* Panel con la escena activa (tus ilustraciones, tal cual) */}
        <Box
          component={motion.div}
          variants={rise}
          id="res-panel"
          role="tabpanel"
          aria-labelledby={`res-tab-${active}`}
          sx={{
            position: "relative",
            mt: "12px",
            mx: { xs: 0, md: "32px" },
            height: { xs: "360px", md: "560px" },
            borderRadius: tech ? "8px" : "10px",
            backgroundColor: tech ? TECH.panel : PANEL,
            // tech: la ilustración llena el panel (sin un segundo recuadro adentro)
            ...(tech && {
              "& .illu-panel": { height: "100% !important", border: 0, borderRadius: 0, backgroundColor: "transparent" },
            }),
            border: `1px solid ${LINE}`,
            overflow: "hidden",
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <Box
              key={active}
              component={motion.div}
              initial={reduce ? false : { opacity: 0, filter: "blur(8px)", scale: 0.985 }}
              animate={{ opacity: 1, filter: "blur(0px)", scale: 1, transition: { duration: 0.34, ease: EASE } }}
              exit={{ opacity: 0, filter: "blur(8px)", transition: { duration: 0.18 } }}
              sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", p: 0 }}
            >
              {oldScenes ? (
                <Box sx={{ width: "100%", height: "100%", "& .illu-panel": { height: "100% !important", border: 0, borderRadius: 0, backgroundColor: "transparent" } }}>
                  <Illustration poster={card.image} onOpen={() => setDekaOpen(true)} />
                </Box>
              ) : (
                <Scene />
              )}
            </Box>
          </AnimatePresence>
        </Box>

        {/* Información de abajo */}
        <Box component={motion.div} variants={rise} sx={{ mt: { xs: "32px", md: "44px" } }}>
          {/* Teléfono: solo la activa, cambia con la pestaña */}
          <Box sx={{ display: { xs: "block", md: "none" }, minHeight: "170px" }}>
            <AnimatePresence mode="wait" initial={false}>
              <Box
                key={active}
                component={motion.div}
                initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.4, ease: EASE } }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
              >
                <Info card={card} tone="on" info={infos?.[active]} />
              </Box>
            </AnimatePresence>
          </Box>

          {/* Escritorio: las cuatro; la activa se ilumina y cualquiera se puede tocar */}
          <Box
            sx={{
              display: { xs: "none", md: "grid" },
              gridTemplateColumns: "repeat(4, 1fr)",
              columnGap: "56px",
              px: "32px",
              textAlign: "left",
            }}
          >
            {cards.map((c, i) => (
              <Box
                key={c.title}
                onClick={() => select(i)}
                sx={{ cursor: "pointer", transition: "opacity 300ms ease", opacity: active === i ? 1 : 0.5, "&:hover": { opacity: 1 } }}
              >
                <Info card={c} tone={active === i ? "on" : "off"} info={infos?.[i]} />
              </Box>
            ))}
          </Box>
        </Box>
          </>
        )}
      </Box>

      {/* Lightbox del video de Recuperación */}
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
              sx={{ display: "block", maxHeight: { xs: "76vh", md: "82vh" }, maxWidth: "92vw", width: "auto", height: "auto", borderRadius: "18px", backgroundColor: "#000", boxShadow: "0 30px 90px rgba(0,0,0,0.55)" }}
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
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                p: 0,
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

/* Icono + frase clave en negrita + texto (patrón accessgrid) */
function Info({ card, tone, info }) {
  const Icon = card.Icon;
  const on = tone === "on";
  return (
    <>
      <Box
        role="img"
        aria-label={card.title}
        sx={{
          /* ícono en una baldosa fina: borde de 1px, fondo apenas más claro, ícono a 20px */
          width: "40px",
          height: "40px",
          display: "grid",
          placeItems: "center",
          mb: "18px",
          borderRadius: "8px",
          color: on ? WHITE : MUTED,
          backgroundColor: on ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.025)",
          boxShadow: on
            ? "inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 1px 0 rgba(255,255,255,0.08)"
            : "inset 0 0 0 1px rgba(255,255,255,0.08)",
          transition: "color 300ms ease, background-color 300ms ease, box-shadow 300ms ease",
          "& svg": { width: "20px", height: "20px", display: "block" },
        }}
      >
        <Icon />
      </Box>
      <Box
        component="p"
        sx={{ m: 0, fontFamily: "Poppins", fontSize: "0.92rem", lineHeight: 1.55, fontWeight: 400, color: "rgba(245,247,251,0.62)" }}
      >
        <Box component="strong" sx={{ fontWeight: 600, color: WHITE }}>
          {info?.lead ?? card.subtitle}.
        </Box>{" "}
        {info?.text ?? card.text}
      </Box>
    </>
  );
}

/* Teléfono/tablet: lista vertical (icono, frase clave + texto e ilustración debajo) */
function MobileStack({ reduce, onOpen, infos }) {
  return (
    <Box sx={{ mt: "52px", display: "flex", flexDirection: "column", gap: "56px", textAlign: "left" }}>
      {cards.map((c, i) => {
        const Illustration = c.Illustration;
        return (
          <Box
            key={c.title}
            component={motion.div}
            initial={reduce ? false : "hidden"}
            whileInView="shown"
            viewport={{ once: true, margin: "-12% 0px" }}
            variants={stagger}
          >
            <Box component={motion.div} variants={rise}>
              <Info card={c} tone="on" info={infos?.[i]} />
            </Box>
            <Box component={motion.div} variants={rise} sx={{ mt: "20px" }}>
              <Illustration poster={c.image} onOpen={onOpen} />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
