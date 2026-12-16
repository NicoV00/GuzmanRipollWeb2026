import useEditorialMotion from "../hooks/useEditorialMotion";
import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useEffect } from "react";
import useSEO from "../hooks/useSEO";
import { PAGE_SEO } from "../seo/seo";
import { preguntasGrupos, PENDIENTE_LABEL } from "../data/preguntas";
import { procedimientoPath } from "../data/procedimientos";
import AskAI from "../components/home/AskAI";
import Footer from "../components/UI/Footer";
import { WHATSAPP_HREF } from "../lib/contacto";

/* Guía del paciente: todas las respuestas visibles (sin acordeón) para que se lean de un vistazo
   y para que Google y los asistentes de IA encuentren cada respuesta completa en la página.
   Misma tipografía y colores que el FAQ de la home. */

const font = "Poppins, sans-serif";
const titleSx = {
  fontFamily: font,
  fontWeight: 400,
  fontSize: { xs: "clamp(30px, 8.5vw, 40px)", md: "48px", xl: "60px" },
  letterSpacing: "-0.04em",
  lineHeight: 1.04,
};

function PendienteBadge() {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        mb: "8px",
        px: "8px",
        py: "3px",
        borderRadius: "999px",
        bgcolor: "#FFF4D6",
        color: "#7A4F00",
        fontFamily: "'SFMono-Regular', Consolas, monospace",
        fontSize: "10.5px",
        letterSpacing: "0.04em",
      }}
    >
      {PENDIENTE_LABEL}
    </Box>
  );
}

export default function Preguntas() {
  const introRef = useEditorialMotion({ intro: ":scope > h1, :scope > p" });
  useSEO(PAGE_SEO["/preguntas"]);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <Box sx={{ bgcolor: "#FAFFFF", textAlign: "left" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          columnGap: { md: "32px" },
          px: { xs: "20px", md: "var(--page-x)" },
          pt: { xs: "132px", md: "180px" },
          pb: { xs: "48px", md: "96px" },
        }}
      >
        {/* Columna izquierda: título, índice y bloque de IA (fija en escritorio) */}
        <Box ref={introRef}
          sx={{
            gridColumn: { xs: "1 / 13", md: "1 / 5" },
            alignSelf: "start",
            position: { md: "sticky" },
            top: { md: "120px" },
            mb: { xs: "40px", md: 0 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "baseline", gap: "10px", mb: { xs: "20px", md: "24px" } }}>
            <Typography component="span" sx={{ fontFamily: font, fontSize: { xs: "16px", md: "18px" }, fontWeight: 500, textTransform: "uppercase", color: "#000", letterSpacing: "0.03em", lineHeight: 1 }}>
              Guía del paciente
            </Typography>
          </Box>
          <Typography variant="h1" component="h1" sx={{ ...titleSx, color: "text.primary" }}>
            Preguntas
          </Typography>
          <Typography variant="h2" component="p" sx={{ ...titleSx, color: "textAccent", mb: "20px" }}>
            antes de operarte
          </Typography>
          <Typography sx={{ fontFamily: font, fontSize: "15px", lineHeight: 1.6, color: "rgba(15,23,42,0.6)", maxWidth: 380 }}>
            Lo que más nos preguntan antes de la consulta. La indicación de cada procedimiento siempre se define en la evaluación con el Dr.
          </Typography>

          <Box component="nav" aria-label="Temas" sx={{ display: "flex", flexWrap: "wrap", gap: "8px", mt: "24px", maxWidth: 440 }}>
            {preguntasGrupos.map((g) => (
              <Box
                key={g.id}
                component="a"
                href={`#${g.id}`}
                sx={{
                  display: "inline-flex", alignItems: "center", height: 32, px: "12px", borderRadius: "999px",
                  bgcolor: "#EDEEF1", color: "#0b1530", textDecoration: "none",
                  fontFamily: font, fontSize: "13px", fontWeight: 500,
                  border: "1px solid transparent",
                  transition: "border-color 160ms ease-out",
                  "@media (hover:hover)": { "&:hover": { borderColor: "rgba(15,23,42,0.4)" } },
                }}
              >
                {g.title}
              </Box>
            ))}
          </Box>

          <Box sx={{ display: { xs: "none", md: "block" } }}>
            <AskAI />
          </Box>
        </Box>

        {/* Columna derecha: grupos con sus respuestas */}
        <Box sx={{ gridColumn: { xs: "1 / 13", md: "6 / 13" } }}>
          {preguntasGrupos.map((g, gi) => (
            <Box
              key={g.id}
              component="section"
              id={g.id}
              sx={{ scrollMarginTop: "110px", mb: { xs: "48px", md: "64px" } }}
            >
              <Box sx={{ display: "flex", alignItems: "baseline", gap: "10px", mb: "16px" }}>
                <Typography component="span" sx={{ fontFamily: font, fontSize: "16px", fontWeight: 600, color: "rgba(0,0,0,0.42)", lineHeight: 1 }}>
                  {String(gi + 1).padStart(2, "0")}
                </Typography>
                <Typography component="h2" sx={{ fontFamily: font, fontSize: { xs: "22px", md: "26px" }, fontWeight: 500, letterSpacing: "-0.03em", color: "#000", lineHeight: 1.15 }}>
                  {g.title}
                </Typography>
              </Box>

              <Box sx={{ borderTop: "1px solid rgba(15,23,42,0.08)" }}>
                {g.items.map((item) => (
                  <Box key={item.q} sx={{ py: "20px", borderBottom: "1px solid rgba(15,23,42,0.08)" }}>
                    <Typography component="h3" sx={{ fontFamily: font, fontSize: { xs: "16px", md: "17px" }, fontWeight: 500, color: "#0b1530", lineHeight: 1.4, mb: "8px" }}>
                      {item.q}
                    </Typography>
                    {item.pendiente && <PendienteBadge />}
                    <Typography sx={{ fontFamily: font, fontSize: "15px", lineHeight: 1.65, color: "rgba(15,23,42,0.7)" }}>
                      {item.a}
                    </Typography>
                    {item.procedimiento && (
                      <Box
                        component={RouterLink}
                        to={procedimientoPath(item.procedimiento)}
                        sx={{ display: "inline-block", mt: "8px", fontFamily: font, fontSize: "13.5px", fontWeight: 500, color: "#0b1530", textUnderlineOffset: "3px" }}
                      >
                        Ver el procedimiento
                      </Box>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          ))}

          <Box sx={{ display: { xs: "block", md: "none" }, mb: "40px" }}>
            <AskAI />
          </Box>

          <Typography sx={{ fontFamily: font, fontSize: "15px", lineHeight: 1.6, color: "rgba(15,23,42,0.6)" }}>
            ¿Tu pregunta no está?{" "}
            <Box component={RouterLink} to="/contacto" sx={{ color: "#0b1530", fontWeight: 500, textUnderlineOffset: "3px" }}>
              Escribinos
            </Box>{" "}
            o por WhatsApp al{" "}
            <Box component="a" href={WHATSAPP_HREF} sx={{ color: "#0b1530", fontWeight: 500, textUnderlineOffset: "3px" }}>
              +598 92 566 656
            </Box>
            .
          </Typography>
        </Box>
      </Box>

      <Footer backgroundColor="#FAFFFF" cardBackgroundColor="#EBEDEF" />
    </Box>
  );
}
