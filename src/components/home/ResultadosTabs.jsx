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
// Duración de cada pestaña = una vuelta completa de su escena (loop perfecto al cambiar):
// Tecnología: 4 equipos × 3 s. Recuperación: el video recupera.mp4 entero (22,7 s).
const AUTOPLAY_MS = [8000, 8000, 12000, 22700];

// Textos de la fila de abajo: frase clave + dos frases de apoyo (el texto largo queda en `cards`)
const SHORT = [
  { lead: "Seguridad primero", text: "Protocolos internacionales y un equipo con trayectoria en cada procedimiento. Cada etapa se planifica y se controla, de la primera consulta al alta." },
  { lead: "Mirá tu resultado antes", text: "Con Crisalix 3D ves una simulación de tu cuerpo antes de decidir. Comparás volúmenes y formas en la consulta y elegís con información." },
  { lead: "Equipos de vanguardia", text: "DuoGlide, INDIBA y Morpheus8 complementan la cirugía: reafirman la piel, acompañan la recuperación y ayudan a lograr resultados naturales." },
  { lead: "Acompañamiento real", text: "Seguimiento cercano del preoperatorio al alta, siempre a un mensaje. El equipo responde tus dudas en el día a día y te acompaña en cada control." },
];

const rise = {
  hidden: { opacity: 0, y: 8, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE } },
};
const stagger = { hidden: {}, shown: { transition: { staggerChildren: 0.08 } } };

/* variant="tech": versión de la home tech (negro de accessgrid, panel a todo el ancho,
   la ilustración ocupa el panel entero y textos cortos vía `infos`). La clásica no cambia. */
const TECH = { bg: "#141416", panel: "#1d1d21", second: "#6F93F7" };

export default function ResultadosTabs({ variant = "classic", infos: infosProp } = {}) {
  const tech = variant === "tech";
  const infos = infosProp ?? SHORT;
  const [active, setActive] = useState(0);
  const [dekaOpen, setDekaOpen] = useState(false);
  const [mark, setMark] = useState({ left: 0, width: 0, ready: false });
  const [hold, setHold] = useState(false); // el cursor sobre el panel o la fila pausa el avance
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const tabRefs = useRef([]);
  const inView = useInView(rootRef, { margin: "-20% 0px" });
  const reduce = useReducedMotion();

  // Elegir reinicia el anillo de esa columna; el avance sigue desde ahí
  const [lap, setLap] = useState(0);
  const select = useCallback((i) => {
    setActive(i);
    setLap((l) => l + 1);
  }, []);
  const next = useCallback(() => setActive((a) => (a + 1) % cards.length), []);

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

  // Autoplay: lo marca el anillo de la columna activa (al completarse pasa a la siguiente).
  // Se pausa fuera de pantalla y con el cursor encima; con reduced motion no avanza solo.
  const paused = !inView || hold;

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
          {/* teléfono: la franja de luz más angosta (en pantalla chica la masa gris ocupaba demasiado) */}
          <GrainFlowBackground muted timeOffset={24} lightSpread={isStacked ? 0.72 : 1} />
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
            /* misma escala que todos los títulos de sección (FAQs, Testimonios…); peso 400 por ir sobre oscuro */
            fontWeight: 400,
            fontSize: { xs: "clamp(34px, 9vw, 42px)", md: "clamp(40px, 3.2vw, 64px)" },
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
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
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
            onMouseEnter={() => setHold(true)}
            onMouseLeave={() => setHold(false)}
            sx={{
              display: { xs: "none", md: "grid" },
              gridTemplateColumns: "repeat(4, 1fr)",
              columnGap: "48px",
              px: "32px",
              textAlign: "left",
            }}
          >
            {cards.map((c, i) => {
              const on = active === i;
              return (
                <Box
                  key={c.title}
                  onClick={() => select(i)}
                  sx={{
                    position: "relative",
                    cursor: "pointer",
                    // la activa se adelanta 4px: se lee "esta es la que se ve arriba" sin otro adorno
                    transform: on ? "translateY(-4px)" : "none",
                    opacity: on ? 1 : 0.45,
                    transition: "transform 420ms cubic-bezier(0.23,1,0.32,1), opacity 300ms ease",
                    "&:hover": { opacity: on ? 1 : 0.8 },
                  }}
                >
                  {on && !reduce && (
                    <Ring key={`${i}-${lap}`} ms={AUTOPLAY_MS[i]} paused={paused} onDone={next} />
                  )}
                  <Info card={c} tone={on ? "on" : "off"} info={infos?.[i]} />
                </Box>
              );
            })}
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

/* Anillo de progreso de la columna activa (arriba a la derecha): se completa en AUTOPLAY_MS[i]
   y entonces pasa a la siguiente. Pausado = se congela donde está. */
function Ring({ ms, paused, onDone }) {
  const C = 2 * Math.PI * 6;
  return (
    <Box
      component="svg"
      viewBox="0 0 16 16"
      aria-hidden="true"
      sx={{
        position: "absolute",
        right: 0,
        top: "4px",
        width: "16px",
        height: "16px",
        transform: "rotate(-90deg)",
        "@keyframes resRing": { from: { strokeDashoffset: C }, to: { strokeDashoffset: 0 } },
        "& .arc": {
          strokeDasharray: C,
          strokeDashoffset: C,
          animation: `resRing ${ms}ms linear forwards`,
          animationPlayState: paused ? "paused" : "running",
        },
      }}
    >
      <circle cx="8" cy="8" r="6" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
      <circle className="arc" cx="8" cy="8" r="6" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" onAnimationEnd={onDone} />
    </Box>
  );
}

/* Icono suelto (sin baldosa) + frase clave + una línea. Jerarquía por peso y color:
   frase 500 en blanco, texto 400 al 56%; mismo tamaño para que se lea como una sola idea. */
function Info({ card, tone, info }) {
  const Icon = card.Icon;
  const on = tone === "on";
  return (
    <>
      <Box
        role="img"
        aria-label={card.title}
        sx={{
          width: "24px",
          height: "24px",
          mb: "22px",
          color: on ? WHITE : MUTED,
          transition: "color 300ms ease",
          "& svg": { width: "24px", height: "24px", display: "block", strokeWidth: 1.2 },
        }}
      >
        <Icon />
      </Box>
      <Box
        component="p"
        sx={{ m: 0, maxWidth: { xs: "none", md: "30ch" }, fontFamily: "Poppins", fontSize: "15px", lineHeight: 1.7, fontWeight: 400, letterSpacing: "-0.005em", color: "rgba(245,247,251,0.56)", textWrap: "pretty" }}
      >
        <Box component="strong" sx={{ fontWeight: 500, color: WHITE }}>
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
