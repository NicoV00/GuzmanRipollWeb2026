import { Box, Typography } from "@mui/material";
import { T_SECTION_NUM, T_SECTION_NAME } from "../../styles/typeScale";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import "../../pages/ProcedimientosEditorial.css";
import ProcFrame from "../procedimientos/ProcFrame";
import { procedimientoPath } from "../../data/procedimientos";
import { phoneBtnSecondary } from "../UI/phoneButtons";

// Lista compartida con las variantes ?look=tech y ?look=frame (no sacar items de acá).
export const procedures = [
  {
    name: "CIRUGIA MAMARIA",
    to: procedimientoPath("01"),
    subtitle: "Aumento, mastopexia y reconstrucción",
    image: "/images/mama.webp", // foto plana (sin el círculo dibujado)
    col: { xs: "auto", md: "1 / 5" },
    row: 1,
    height: { xs: "290px", sm: "330px", md: "50%" },
  },
  {
    name: "AUMENTO MAMARIO",
    to: procedimientoPath("01a"),
    subtitle: "Implantes de gel cohesivo",
    image: "/images/aumento.webp",
    topBlur: true,
    col: { xs: "auto", md: "9 / 13" },
    row: 2,
    height: { xs: "310px", sm: "350px", md: "80%" },
  },
  {
    name: "TRATAMIENTOS NO INVASIVOS",
    to: procedimientoPath("06"),
    subtitle: "INDIBA & DEKA DuoGlide",
    image: "/images/indibaa.webp",
    objectPosition: "center 40%", // protagonismo del cabezal INDIBA sobre la piel
    col: { xs: "auto", md: "9 / 13" },
    row: 1,
    height: { xs: "240px", sm: "280px", md: "50%" },
  },
  {
    name: "LIPOESCULTURA VASER",
    to: procedimientoPath("02"),
    subtitle: "Definición corporal de alta precisión",
    image: "/images/lipo.webp", // más definición y mismo encuadre de cerca que las otras
    col: { xs: "auto", md: "5 / 9" },
    row: 1,
    height: { xs: "340px", sm: "380px", md: "80%" },
  },
];


/* Home oficial: grilla con líneas finas compartidas (idea del look frame) usando el ancho de la home.
   Escritorio: fila 1 con las dos de cirugía mamaria grandes, fila 2 con tres.
   Teléfono: la primera ocupa todo el ancho y el resto va de a dos.
   El foco es cirugía mamaria. */
const HOME = [
  { name: "CIRUGIA MAMARIA", label: "Cirugía mamaria" },
  { name: "AUMENTO MAMARIO", label: "Aumento mamario" },
  { name: "LIPOESCULTURA VASER", label: "Lipoescultura VASER" },
  { name: "TRATAMIENTOS NO INVASIVOS", label: "No invasivos" },
];

const font = "Poppins, sans-serif";
const line = "1px solid rgba(15,23,42,0.08)";
/* estilo spring.tech (igual que "FAQs" y Testimonios): un solo color, peso 500 */
const titleSx = {
  fontFamily: font,
  fontWeight: 500,
  fontSize: { xs: "clamp(34px, 9vw, 42px)", md: "clamp(40px, 3.2vw, 64px)" },
  letterSpacing: "-0.035em",
  lineHeight: 1.15,
  textWrap: "balance",
  m: 0,
};
/* "Ver todos": el secundario del sitio (gris plano, radio 6px), no una pill aparte */
const pillSx = { ...phoneBtnSecondary, gap: "4px", flexShrink: 0 };

function ProcCell({ p, label, index, big, span = 4, fullXs = false }) {
  const first = index === 0;
  return (
    <Box
      component={RouterLink}
      to={p.to}
      sx={{
        display: "block",
        p: { xs: "8px 8px 14px", md: "12px 12px 18px" },
        color: "inherit",
        textDecoration: "none",
        gridColumn: { xs: first || fullXs ? "1 / -1" : "auto", md: big ? "span 6" : `span ${span}` },
        borderTop: line,
        borderRight: line,
        "&:focus-visible": { outline: "2px solid #0b1530", outlineOffset: -2 },
        "@media (hover: hover) and (pointer: fine)": {
          "&:hover img": { transform: "scale(1.03)" },
          "&:hover .proc-go": { transform: "translateX(3px)", color: "#0b1530" },
        },
      }}
    >
      <Box
        sx={{
          overflow: "hidden",
          borderRadius: "6px",
          aspectRatio: { xs: "16 / 11", md: "4 / 3" },
          bgcolor: "#EBEDEF",
        }}
      >
        <Box
          component="img"
          src={p.image}
          alt={label}
          loading="lazy"
          decoding="async"
          sx={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: p.objectPosition || "center",
            filter: GRADE,
            transition: "transform 500ms cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        />
      </Box>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: "10px", mt: { xs: "12px", md: "16px" }, px: { xs: "2px", md: "4px" } }}>
        <Typography component="span" sx={{ display: { xs: "none", sm: "inline" }, fontFamily: font, fontSize: "12px", fontWeight: 500, lineHeight: "24px", color: "textAccent", fontVariantNumeric: "tabular-nums" }}>
          {String(index + 1).padStart(2, "0")}
        </Typography>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h3" sx={{ fontFamily: font, fontSize: { xs: first ? "16px" : "14.5px", md: "18px" }, fontWeight: 500, letterSpacing: "-0.015em", color: "#0b1530", lineHeight: { xs: 1.35, md: "24px" }, whiteSpace: { xs: first ? "normal" : "nowrap", sm: "normal" } }}>
            {label}
          </Typography>
          <Typography sx={{ display: { xs: first ? "block" : "none", sm: "block" }, fontFamily: font, fontSize: { xs: "13px", md: "15px" }, color: "rgba(15,23,42,0.55)", lineHeight: 1.4, mt: "2px" }}>
            {p.subtitle}
          </Typography>
        </Box>
        <Box component="span" className="proc-go" sx={{ display: { xs: first ? "grid" : "none", sm: "grid" }, placeItems: "center", height: { xs: "20px", md: "24px" }, color: "rgba(15,23,42,0.4)", transition: "transform 200ms ease-out, color 200ms ease-out", flexShrink: 0 }}>
          <ChevronRight size={16} strokeWidth={1.75} />
        </Box>
      </Box>
    </Box>
  );
}

/* Teléfono: carrusel infinito. La tarjeta activa queda centrada; las vecinas asoman a los lados
   apenas más chicas. La lista se repite 3 veces y al acercarse a un extremo el scroll salta
   (sin animación) a la copia equivalente del medio: no se ven los bordes nunca. */
function MobileProcCarousel({ list }) {
  const trackRef = useRef(null);
  const items = [...list, ...list, ...list];
  const n = list.length;

  const paint = () => {
    const el = trackRef.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    for (const card of el.children) {
      const c = card.offsetLeft + card.offsetWidth / 2;
      const d = Math.min(Math.abs(c - mid) / card.offsetWidth, 1);
      card.style.transform = `scale(${1 - 0.07 * d})`;
      card.style.opacity = String(1 - 0.25 * d);
    }
  };
  const slot = () => {
    const el = trackRef.current;
    const a = el.children[0], b = el.children[1];
    return b.offsetLeft - a.offsetLeft;
  };
  // arranca centrado en la primera tarjeta de la copia del medio
  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el || !el.children.length) return;
    const first = el.children[n];
    el.scrollLeft = first.offsetLeft + first.offsetWidth / 2 - el.clientWidth / 2;
    paint();
  }, [n]);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    let raf = 0, idle = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
      clearTimeout(idle);
      // al detenerse: si quedó en la primera o la última copia, salta a la del medio (mismo lugar visual)
      idle = setTimeout(() => {
        const w = slot() * n;
        const mid = el.scrollLeft + el.clientWidth / 2;
        const first = el.children[0].offsetLeft;
        if (mid < first + w) el.scrollLeft += w;
        else if (mid > first + 2 * w) el.scrollLeft -= w;
        paint();
      }, 120);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", paint);
    return () => { el.removeEventListener("scroll", onScroll); window.removeEventListener("resize", paint); cancelAnimationFrame(raf); clearTimeout(idle); };
  }, [n]);

  return (
    <Box
      ref={trackRef}
      sx={{
        display: "flex",
        gap: "10px",
        overflowX: "auto",
        scrollSnapType: "x mandatory",
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
        WebkitOverflowScrolling: "touch",
        // sangra hasta los bordes de la pantalla (sin márgenes visibles)
        mx: "-20px",
        px: "20px",
        pb: "4px",
      }}
    >
      {items.map((h, i) => (
        <Box
          key={`${h.name}-${i}`}
          component={RouterLink}
          to={h.p.to}
          aria-hidden={i < n || i >= 2 * n ? "true" : undefined}
          tabIndex={i < n || i >= 2 * n ? -1 : undefined}
          sx={{
            flex: "0 0 calc(100vw - 40px)",   // la activa llega a los márgenes
            scrollSnapAlign: "center",
            color: "inherit",
            textDecoration: "none",
            transformOrigin: "50% 50%",
            transition: "opacity 120ms linear",
            willChange: "transform",
          }}
        >
          <Box sx={{ position: "relative", borderRadius: "10px", overflow: "hidden", aspectRatio: "4 / 3", bgcolor: "#EBEDEF",
            /* grano fino encima: unifica las fotos y disimula la compresión */
            "&::after": { content: '""', position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.12, mixBlendMode: "overlay",
              backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "140px 140px" } }}>
            <Box component="img" src={h.p.image} alt={i >= n && i < 2 * n ? h.label : ""} loading="lazy" decoding="async"
              sx={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: h.p.objectPosition || "center", filter: GRADE }} />
          </Box>
          <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", mt: "14px", px: "2px" }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography component="h3" sx={{ fontFamily: font, fontSize: "18px", fontWeight: 500, letterSpacing: "-0.015em", color: "#0b1530", lineHeight: 1.3 }}>{h.label}</Typography>
              <Typography sx={{ fontFamily: font, fontSize: "14px", color: "rgba(15,23,42,0.55)", lineHeight: 1.4, mt: "2px" }}>{h.p.subtitle}</Typography>
            </Box>
            <ChevronRight size={18} strokeWidth={1.75} color="rgba(15,23,42,0.45)" style={{ flexShrink: 0, marginTop: 3 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/* misma corrección de color para todas las fotos: tono cálido parejo, menos saturación */
const GRADE = "saturate(0.88) contrast(1.03)";   // piel natural: las fotos ya son cálidas; saturar más las volvía naranjas


/* ───────── Escritorio y tablet: cards apiladas ─────────
   Mismos frames que la página de Procedimientos (imagen + texto en gris de la marca). Cada card
   queda fija (sticky) un poco más abajo que la anterior y la siguiente sube por encima; la de abajo
   se achica y se sombrea apenas, atado al scroll. Solo transform y opacity: lo hace la GPU. */
// Datos de cada frame: specs y recuperación de src/data/procedimientos.js
const STACK = [
  { id: "01", tag: "Cirugía mamaria", title: "Cirugía mamaria", image: "/images/mama.webp",
    description: "Forma, posición y proporción, según tu anatomía.",
    facts: [["Tipo", "Ambulatoria"], ["Simulación", "3D Crisalix"], ["Reposo", "7 días"]] },
  { id: "01a", tag: "Cirugía mamaria", title: "Aumento mamario", image: "/images/aumento.webp",
    description: "Volumen y proyección, a tu medida.",
    facts: [["Duración", "90 min"], ["Simulación", "3D Crisalix"], ["Reposo", "7 días"]] },
  { id: "02", tag: "Contorno corporal", title: "Lipoescultura VASER", image: "/images/lipo.webp",
    description: "Ultrasonido para definir el contorno corporal.",
    facts: [["Tipo", "Ambulatoria"], ["Duración", "2–3 h"], ["Reposo", "7–10 días"]] },
  { id: "06", tag: "Sin cirugía", title: "Tratamientos no invasivos", image: "/images/indibaa.webp", objectPosition: "center 40%",
    description: "Piel y contorno, sin pasar por quirófano.",
    facts: [["Lugar", "Consultorio"], ["Sesión", "30–60 min"], ["Reposo", "Mínimo"]] },
];

/* Tablet y escritorio: un procedimiento por fila, imagen a la izquierda e info a la derecha
   (como los equipos de No invasivos). ?cards=grid vuelve a la grilla de 2 por fila para comparar. */
function ProcGrid() {
  const grid = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("cards") === "grid";
  return (
    <div className={grid ? "pf-grid" : "pf-list"}>
      {STACK.map((item, i) => (
        <ProcFrame key={item.id} item={item} index={i + 1} variant={grid ? "card" : "row"} flip={i % 2 === 1} imgStyle={{ filter: GRADE }} />
      ))}
    </div>
  );
}

export default function VerMasProcedimientosHome() {
  const list = HOME.map((h) => ({ ...h, p: procedures.find((p) => p.name === h.name) })).filter((h) => h.p);

  return (
    <Box
      id="procedimientos-home-section" // lo usa MobileFloatingBar
      component="section"
      sx={{
        px: { xs: "20px", md: "var(--page-x)" },
        pt: { xs: "64px", md: "120px" },
        pb: { xs: "72px", md: "120px" },
        bgcolor: "#FAFFFF",
        textAlign: "left",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "24px", mb: { xs: "32px", md: "56px" } }}>
        <Box>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: "10px", mb: { xs: "20px", md: "24px" } }}>
            <Typography component="span" sx={T_SECTION_NUM}>
              03
            </Typography>
            <Typography component="span" sx={T_SECTION_NAME}>
              Procedimientos
            </Typography>
          </Box>
          <Typography component="h2" sx={{ ...titleSx, color: "#0b1530" }}>Especialistas en cirugía mamaria</Typography>
        </Box>
        <Box component={RouterLink} to="/procedimientos" sx={{ ...pillSx, display: { xs: "none", md: "inline-flex" } }}>
          Ver todos <ChevronRight size={15} strokeWidth={1.75} />
        </Box>
      </Box>

      {/* Teléfono: carrusel; tablet y escritorio: grilla */}
      <Box sx={{ display: { xs: "block", sm: "none" } }}>
        <MobileProcCarousel list={list} />
      </Box>

      {/* Tablet y escritorio: cards apiladas (la grilla de 4 celdas sigue en ProcCell, sin usar) */}
      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <ProcGrid />
      </Box>

      <Box component={RouterLink} to="/procedimientos" sx={{ ...pillSx, display: { xs: "inline-flex", md: "none" }, mt: "24px", height: 44 }}>
        Ver todos los procedimientos <ChevronRight size={15} strokeWidth={1.75} />
      </Box>
    </Box>
  );
}
