import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { procedimientoPath } from "../../data/procedimientos";

// Lista compartida con las variantes ?look=tech y ?look=frame (no sacar items de acá).
export const procedures = [
  {
    name: "CIRUGIA MAMARIA",
    to: procedimientoPath("01"),
    subtitle: "Aumento, mastopexia y reconstrucción",
    image: "/images/bias.webp", // foto plana (sin el círculo dibujado)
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
    name: "MOMMY MAKEOVER",
    to: procedimientoPath("04a"),
    subtitle: "Abdomen y mamas en un solo proceso",
    image: "/images/mom.webp",
    col: { xs: "auto", md: "1 / 5" },
    row: 2,
    height: { xs: "320px", sm: "360px", md: "80%" },
  },
  {
    name: "ABDOMINOPLASTIA",
    to: procedimientoPath("04"),
    subtitle: "Remodelación del abdomen",
    image: "/images/abdomino.webp",
    objectPosition: "center bottom",
    col: { xs: "auto", md: "5 / 9" },
    row: 2,
    height: { xs: "290px", sm: "330px", md: "50%" },
  },
  {
    name: "LIPOESCULTURA VASER",
    to: procedimientoPath("02"),
    subtitle: "Definición corporal de alta precisión",
    image: "/images/lipo2.webp",
    col: { xs: "auto", md: "5 / 9" },
    row: 1,
    height: { xs: "340px", sm: "380px", md: "80%" },
  },
];


/* Home oficial: grilla con líneas finas compartidas (idea del look frame) usando el ancho de la home.
   Escritorio: fila 1 con las dos de cirugía mamaria grandes, fila 2 con tres.
   Teléfono: la primera ocupa todo el ancho y el resto va de a dos.
   Abdominoplastia y mommy makeover no van en la home: el foco es cirugía mamaria (sus páginas siguen publicadas). */
const HOME = [
  { name: "CIRUGIA MAMARIA", label: "Cirugía mamaria" },
  { name: "AUMENTO MAMARIO", label: "Aumento mamario" },
  { name: "LIPOESCULTURA VASER", label: "Lipoescultura VASER" },
  { name: "TRATAMIENTOS NO INVASIVOS", label: "No invasivos" },
];

const font = "Poppins, sans-serif";
const line = "1px solid rgba(15,23,42,0.08)";
const titleSx = {
  fontFamily: font,
  fontWeight: 400,
  fontSize: { xs: "clamp(30px, 8.5vw, 40px)", md: "48px", xl: "60px" },
  letterSpacing: "-0.04em",
  lineHeight: 1.04,
};
const pillSx = {
  alignItems: "center",
  gap: "4px",
  borderRadius: "999px",
  bgcolor: "#EDEEF1",
  color: "#0b1530",
  textDecoration: "none",
  fontFamily: font,
  fontSize: "14px",
  fontWeight: 500,
  flexShrink: 0,
  border: "1px solid transparent",
  transition: "border-color 160ms ease-out",
  "@media (hover:hover)": { "&:hover": { borderColor: "rgba(15,23,42,0.4)" } },
};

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
          aspectRatio: { xs: first ? "16 / 11" : fullXs ? "16 / 9" : "1 / 1", md: big ? "16 / 10" : span === 6 ? "16 / 8" : "4 / 3" },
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

export default function VerMasProcedimientosHome() {
  const list = HOME.map((h) => ({ ...h, p: procedures.find((p) => p.name === h.name) })).filter((h) => h.p);

  return (
    <Box
      id="procedimientos-home-section" // lo usa MobileFloatingBar
      component="section"
      sx={{
        px: { xs: "20px", md: "70px" },
        pt: { xs: "64px", md: "120px" },
        pb: { xs: "72px", md: "120px" },
        bgcolor: "#FAFFFF",
        textAlign: "left",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "24px", mb: { xs: "32px", md: "56px" } }}>
        <Box>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: "10px", mb: { xs: "20px", md: "24px" } }}>
            <Typography component="span" sx={{ fontFamily: font, fontSize: { xs: "16px", md: "18px" }, fontWeight: 600, color: "rgba(0,0,0,0.42)", lineHeight: 1 }}>
              02
            </Typography>
            <Typography component="span" sx={{ fontFamily: font, fontSize: { xs: "16px", md: "18px" }, fontWeight: 500, textTransform: "uppercase", color: "#000", letterSpacing: "0.03em", lineHeight: 1 }}>
              Procedimientos
            </Typography>
          </Box>
          <Typography component="h2" sx={{ ...titleSx, color: "text.primary" }}>Especialistas en</Typography>
          <Typography component="p" sx={{ ...titleSx, color: "textAccent" }}>cirugía mamaria</Typography>
        </Box>
        <Box component={RouterLink} to="/procedimientos" sx={{ ...pillSx, display: { xs: "none", md: "inline-flex" }, height: 40, px: "16px" }}>
          Ver todos <ChevronRight size={15} strokeWidth={1.75} />
        </Box>
      </Box>

      {/* Líneas compartidas: cada celda dibuja arriba y a la derecha; el contenedor cierra izquierda y abajo */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(12, minmax(0, 1fr))" },
          borderLeft: line,
          borderBottom: line,
        }}
      >
        {list.map((h, i) => {
          /* fila 2 reparte las 12 columnas entre las que queden (2 → mitad cada una, 3 → tercios);
             en teléfono, si la última queda sola, ocupa todo el ancho */
          const rest = Math.max(list.length - 2, 1);
          const lastAlone = i === list.length - 1 && (list.length - 1) % 2 === 1;
          return <ProcCell key={h.name} p={h.p} label={h.label} index={i} big={i < 2} span={12 / rest} fullXs={lastAlone} />;
        })}
      </Box>

      <Box component={RouterLink} to="/procedimientos" sx={{ ...pillSx, display: { xs: "inline-flex", md: "none" }, mt: "24px", height: 44, px: "18px" }}>
        Ver todos los procedimientos <ChevronRight size={15} strokeWidth={1.75} />
      </Box>
    </Box>
  );
}
