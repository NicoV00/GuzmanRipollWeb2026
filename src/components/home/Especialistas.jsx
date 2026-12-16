import { Box, Typography } from "@mui/material";
import { T_SECTION_NUM, T_SECTION_NAME } from "../../styles/typeScale";
import GrainFlowBackground from "../UI/GrainFlowBackground";

/* "Especialistas en cirugía mamaria": versión editorial.
   Izquierda la foto; derecha un panel con el shader apagado de fondo (menos luz, trama fina, grano)
   y el contenido como índice: etiqueta arriba, titular grande y filas numeradas con filete fino.
   Sin íconos en círculos: la jerarquía la dan el número, el peso y el gris. */

const font = "Poppins, sans-serif";
const WHITE = "#F5F7FB";
const MUTED = "rgba(245,247,251,0.56)";
const FAINT = "rgba(245,247,251,0.38)";
const RULE = "rgba(255,255,255,0.12)";

const ITEMS = [
  { n: "01", title: "Procedimientos personalizados", text: "Cada plan es único, como vos." },
  { n: "02", title: "Cirugía inteligente", text: "Inteligencia artificial y simulación 3D para planificar cada caso." },
  { n: "03", title: "Técnicas de vanguardia", text: "Métodos que cuidan el resultado y acortan la recuperación." },
];

const label = {
  fontFamily: font,
  fontSize: "12px",
  fontWeight: 500,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  lineHeight: 1.45,
};

export default function Especialistas() {
  return (
    <Box
      component="section"
      sx={{
        minHeight: { md: "88vh" },
        bgcolor: "#FAFFFF",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
      }}
    >
      {/* Foto */}
      <Box sx={{ flex: { md: "1 1 0" }, position: "relative", overflow: "hidden", height: { xs: "auto", md: "auto" }, aspectRatio: { xs: "16 / 11", md: "auto" } }}>
        <Box
          component="img"
          src="/images/bias.webp"
          alt="Cirugía mamaria"
          loading="lazy"
          decoding="async"
          sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Box>

      {/* Panel editorial con el shader apagado */}
      <Box
        sx={{
          flex: { md: "0 0 46%" },
          position: "relative",
          overflow: "hidden",
          isolation: "isolate",
          backgroundColor: "#030a19",
          color: WHITE,
          textAlign: "left",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: { xs: "72px", md: "96px" },
          px: { xs: "16px", md: "48px", lg: "56px" },
          py: { xs: "40px", md: "48px", lg: "56px" },
        }}
      >
        <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}>
          <GrainFlowBackground muted timeOffset={63} />
        </Box>

        {/* Fila de etiquetas, como un índice */}
        {/* como estaba: número + etiqueta a la izquierda, bajada a la derecha, en la misma fila */}
        <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.4fr)", columnGap: "24px", borderTop: `1px solid ${RULE}`, pt: "16px" }}>
          {/* mismo rótulo de sección que 02 Cirugía, 03 Procedimientos, 04 Testimonios, 06 FAQ */}
          <Typography sx={{ ...T_SECTION_NAME, color: WHITE }}>
            <Box component="span" sx={{ ...T_SECTION_NUM, color: FAINT, mr: "10px" }}>05</Box>
            Especialidad
          </Typography>
          {/* bajada: más chica y sin mayúsculas, para que mande el rótulo */}
          <Typography sx={{ ...T_SECTION_NAME, color: MUTED, fontSize: { xs: "13px", sm: "14px", md: "16px" }, fontWeight: 500, textTransform: "none", letterSpacing: "-0.005em", lineHeight: 1.4, maxWidth: "44ch" }}>
            Historia clínica, simulación 3D y técnicas de vanguardia en cada paso.
          </Typography>
        </Box>

        <Box>
          <Typography
            component="h2"
            sx={{
              /* estilo spring.tech (igual que "FAQs"): un solo color, sin segunda línea atenuada.
                 Peso 400 y no 500: blanco sobre oscuro se ve más grueso, así iguala ópticamente a los títulos oscuros */
              fontFamily: font,
              fontWeight: 400,
              fontSize: { xs: "clamp(34px, 9vw, 42px)", md: "clamp(40px, 3.2vw, 64px)" },
              lineHeight: 1.15,
              letterSpacing: "-0.035em",
              textWrap: "balance",
              m: 0,
              mb: { xs: "40px", md: "56px" },
            }}
          >
            Especialistas en cirugía mamaria
          </Typography>

          <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, borderBottom: `1px solid ${RULE}` }}>
            {ITEMS.map((it) => (
              <Box
                key={it.n}
                component="li"
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "36px minmax(0, 1fr)", sm: "44px minmax(0, 0.9fr) minmax(0, 1.1fr)" },
                  columnGap: { xs: "8px", sm: "20px" },
                  rowGap: "4px",
                  alignItems: "baseline",
                  borderTop: `1px solid ${RULE}`,
                  py: { xs: "18px", md: "22px" },
                }}
              >
                <Typography sx={{ fontFamily: font, fontSize: "13px", fontWeight: 500, color: FAINT, fontVariantNumeric: "tabular-nums", lineHeight: "24px" }}>
                  {it.n}
                </Typography>
                <Typography component="h3" sx={{ fontFamily: font, fontSize: { xs: "16px", md: "17px" }, fontWeight: 500, letterSpacing: "-0.015em", lineHeight: "24px", m: 0 }}>
                  {it.title}
                </Typography>
                <Typography sx={{ gridColumn: { xs: "2", sm: "auto" }, fontFamily: font, fontSize: { xs: "14px", md: "15px" }, color: MUTED, lineHeight: 1.5, textWrap: "pretty" }}>
                  {it.text}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
