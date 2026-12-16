"use client"

import { useState } from "react";
// Flecha propia, estilo spring.tech: brazos largos, casi del largo del palo (la de lucide los tiene cortos)
function FaqArrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 4V17.25M2.5 9.75L10 17.25L17.5 9.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}
import { Box, Typography, Collapse } from "@mui/material";
import { faqItems } from "../../data/faq";
import AskAI from "./AskAI";

// Pregunta abierta: bloque de color de marca (rota entre 3 azules) y respuesta en bloque claro.
// Celeste de la marca (#0081C7, el textAccent del tema), uno solo para todas. La intensidad la da el
// movimiento: la pregunta bajo el cursor se prende al instante y al salir se apaga despacio, así al
// pasar por varias queda una estela (la actual más fuerte, las anteriores cada vez más suaves).
const TONE = { bg: "#0081C7", fg: "#0b1530" };
const toneFor = () => TONE;
const ANSWER_BG = "#F5F7FB";
const ASK_AI_ID = "ask-ai";

// Por defecto muestra el FAQ de la home; las páginas de procedimiento pasan sus propias preguntas.
// Home: título a la izquierda (sticky) + preguntas a la derecha. compact: una columna.
// tone / answerBg: otra paleta para una página puntual (ej. Mia Femtech en rosa)
export default function Faq({ items = faqItems, title = "¿Tenés dudas?", subtitle = "Tenemos respuestas", compact = false, askAI, tone: toneProp, answerBg = ANSWER_BG }) {
  const [expandedItem, setExpandedItem] = useState(1);
  const toggleItem = (id) => setExpandedItem(expandedItem === id ? null : id);
  // Home: "Preguntale a tu IA" como última pregunta, con el mismo bloque que el resto.
  const listItems = compact ? items : [...items, { id: ASK_AI_ID, question: "¿Tenés otra duda? Preguntale a tu IA" }];

  const titleSx = {
    fontWeight: 400,
    fontFamily: "Poppins, sans-serif",
    fontSize: compact ? { xs: "26px", md: "34px", xl: "40px" } : { xs: "clamp(30px, 8.5vw, 40px)", md: "48px", xl: "60px" },
    letterSpacing: "-0.04em",
    lineHeight: 1.04,
  };

  return (
    <Box id={compact ? undefined : "faq-home"} sx={{
      display: "grid",
      gridTemplateColumns: "repeat(12, 1fr)",
      columnGap: { md: "20px" },
      mx: "auto",
      p: 3,
      pt: compact ? { xs: "40px", md: "64px" } : { xs: "64px", md: "120px" },
      pb: compact ? undefined : { xs: "48px", md: "96px" },
      /* mismos márgenes que el resto de la home (20px teléfono, 70px escritorio) */
      px: { xs: "20px", md: "var(--page-x)" },
      bgcolor: "#FAFFFF",
      textAlign: "left",
    }}>
      <Box sx={{
        gridColumn: compact ? "1 / 13" : { xs: "1 / 13", md: "1 / 6" },
        /* como spring.tech: el título entra un poco más que el margen (30/1728 del ancho ≈ 25px a 1440) */
        ...(!compact && { pl: { md: "1.75vw" } }),
        gridRow: "1 / 1",
        ...(!compact && { position: { md: "sticky" }, top: { md: "112px" } }),
        mb: compact ? { xs: "32px", md: "48px" } : { xs: "40px", md: 0 },
        ...(!compact && { alignSelf: "start" }),
      }}>
        {compact ? (
          <>
            <Typography variant="h2" component="h2" sx={{ ...titleSx, color: "text.primary" }}>{title}</Typography>
            <Typography variant="h2" component="p" sx={{ ...titleSx, color: "#808080", mb: "20px" }}>{subtitle}</Typography>
            {askAI && <Box sx={{ display: { xs: "none", md: "block" } }}><AskAI procedimiento={askAI} /></Box>}
          </>
        ) : (
          /* Home: solo el título, como spring.tech. La IA va debajo de las preguntas. */
          <Typography variant="h2" component="h2" sx={{
            /* escala de spring.tech: 55/1728 del ancho (≈46px a 1440, ≈61px a 1920) */
            fontFamily: "Poppins, sans-serif", fontWeight: 500, color: "#0b1530",
            fontSize: { xs: "clamp(34px, 9vw, 42px)", md: "clamp(40px, 3.2vw, 64px)" },
            letterSpacing: "-0.035em", lineHeight: 1.15,
          }}>
            FAQs
          </Typography>
        )}
      </Box>

      <Box sx={{
        gridColumn: compact ? "1 / 13" : { xs: "1 / 13", md: "7 / 13" },
        gridRow: compact ? "2 / 2" : { xs: "2 / 2", md: "1 / 1" },
        mb: { xs: 4, md: 6 },
        alignSelf: "start",
        /* minimal: solo líneas finas entre preguntas, sin cajas */
      }}>
        {listItems.map((item, i) => {
          const open = expandedItem === item.id;
          const tone = toneProp || toneFor(i, listItems.length);
          // la línea que separa esta pregunta de la siguiente se oculta si la siguiente está abierta
          const nextOpen = listItems[i + 1]?.id === expandedItem;
          return (
            <Box key={item.id} sx={{
              borderBottom: "1px solid rgba(15,23,42,0.08)",
              /* abierta: pregunta + respuesta como una sola tarjeta, con el radio del resto del sitio */
              borderRadius: open ? "8px" : 0, overflow: "hidden",
              borderBottomColor: open || nextOpen ? "transparent" : "rgba(15,23,42,0.08)",
              transition: "border-radius 240ms cubic-bezier(0.23,1,0.32,1), border-color 160ms ease-out",
            }}>
              <Box
                component="button"
                type="button"
                className="faq-btn"
                onClick={() => toggleItem(item.id)}
                aria-expanded={open}
                sx={{
                  all: "unset", boxSizing: "border-box", cursor: "pointer", width: "100%",
                  display: "flex", alignItems: "baseline", gap: "14px",
                  py: { xs: "20px", md: "26px" }, px: { xs: "16px", md: "20px" },
                  bgcolor: open ? tone.bg : "transparent",
                  borderRadius: open ? 0 : "8px",
                  /* se enciende al instante y se apaga lento: eso arma la estela */
                  transition: "background-color 900ms cubic-bezier(0.23,1,0.32,1)",
                  "&:focus-visible": { outline: "2px solid #0b1530", outlineOffset: 2 },
                  ...(!open && { "@media (hover:hover)": { "&:hover": { bgcolor: tone.bg, transition: "background-color 0ms" } } }),
                }}
              >
                <Typography component="h3" className="faq-q" sx={{ flex: 1, fontFamily: "Poppins, sans-serif", fontSize: { xs: "16px", md: "18px" }, fontWeight: 400, letterSpacing: "-0.015em", color: open ? tone.fg : "#0b1530", transition: "color 160ms ease-out" }}>
                  {item.question}
                </Typography>
                <Box component="span" sx={{
                  display: "grid", placeItems: "center", flexShrink: 0, alignSelf: "center", color: open ? tone.fg : "#0b1530",
                  transition: "transform 240ms cubic-bezier(0.23,1,0.32,1), color 160ms ease-out", transform: open ? "rotate(180deg)" : "none",
                }}>
                  <FaqArrow />
                </Box>
              </Box>
              <Collapse in={open}>
                <Typography component="div" sx={{
                  fontFamily: "Poppins, sans-serif", fontSize: { xs: "14.5px", md: "15px" }, lineHeight: 1.7,
                  color: "rgba(15,23,42,0.7)", textWrap: "pretty", bgcolor: answerBg,
                  pl: { xs: "16px", md: "20px" }, pr: { xs: "16px", md: "56px" }, py: { xs: "22px", md: "30px" },
                }}>
                  {item.id === ASK_AI_ID ? <AskAI procedimiento={askAI} flat /> : item.answer}
                </Typography>
              </Collapse>
            </Box>
          );
        })}
        {compact && askAI && <Box sx={{ display: { xs: "block", md: "none" }, mt: "8px" }}><AskAI procedimiento={askAI} /></Box>}
      </Box>
    </Box>
  );
}
