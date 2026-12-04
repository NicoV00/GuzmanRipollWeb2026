"use client"

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Box, Typography, Collapse } from "@mui/material";
import { faqItems } from "../../data/faq";
import AskAI from "./AskAI";

// Por defecto muestra el FAQ de la home; las páginas de procedimiento pasan sus propias preguntas.
// Home: título a la izquierda (sticky) + preguntas a la derecha. compact: una columna.
export default function Faq({ items = faqItems, number = "05", title = "¿Tenés dudas?", subtitle = "Tenemos respuestas", compact = false, askAI }) {
  const [expandedItem, setExpandedItem] = useState(1);
  const toggleItem = (id) => setExpandedItem(expandedItem === id ? null : id);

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
      px: { xs: "20px", md: "70px" },
      bgcolor: "#FAFFFF",
      textAlign: "left",
    }}>
      <Box sx={{
        gridColumn: compact ? "1 / 13" : { xs: "1 / 13", md: "1 / 6" },
        gridRow: "1 / 1",
        ...(!compact && { position: { md: "sticky" }, top: { md: "112px" } }),
        mb: compact ? { xs: "32px", md: "48px" } : { xs: "40px", md: 0 },
        ...(!compact && { alignSelf: "start" }),
      }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: "10px", mb: { xs: "20px", md: "24px" } }}>
          {number && (
            <Typography component="span" sx={{ fontFamily: "Poppins, sans-serif", fontSize: { xs: "16px", md: "18px" }, fontWeight: 600, color: "rgba(0,0,0,0.42)", lineHeight: 1 }}>
              {number}
            </Typography>
          )}
          <Typography component="span" sx={{ fontFamily: "Poppins, sans-serif", fontSize: { xs: "16px", md: "18px" }, fontWeight: 500, textTransform: "uppercase", color: "#000", letterSpacing: "0.03em", lineHeight: 1 }}>
            FAQ
          </Typography>
        </Box>
        <Typography variant="h2" component="h2" sx={{ ...titleSx, color: "text.primary" }}>{title}</Typography>
        <Typography variant="h2" component="p" sx={{ ...titleSx, color: "#808080", mb: "20px" }}>{subtitle}</Typography>
        <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "15px", lineHeight: 1.6, color: "rgba(15,23,42,0.6)", maxWidth: 380 }}>
          Si tu consulta no figura aquí, nuestro equipo te responde de forma personalizada.
        </Typography>
        {/* Home: bloque general. Procedimientos: askAI={{ title, path }} arma un prompt propio */}
        {/* en teléfono va debajo de las preguntas */}
        {(!compact || askAI) && <Box sx={{ display: { xs: "none", md: "block" } }}><AskAI procedimiento={askAI} /></Box>}
      </Box>

      <Box sx={{
        gridColumn: compact ? "1 / 13" : { xs: "1 / 13", md: "6 / 13" },
        gridRow: compact ? "2 / 2" : { xs: "2 / 2", md: "1 / 1" },
        mb: { xs: 4, md: 6 },
        alignSelf: "start",
        /* minimal: solo líneas finas entre preguntas, sin cajas */
        borderTop: "1px solid rgba(15,23,42,0.08)",
      }}>
        {items.map((item, i) => {
          const open = expandedItem === item.id;
          return (
            <Box key={item.id} sx={{ borderBottom: "1px solid rgba(15,23,42,0.08)" }}>
              <Box
                component="button"
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={open}
                sx={{
                  all: "unset", boxSizing: "border-box", cursor: "pointer", width: "100%",
                  display: "flex", alignItems: "baseline", gap: "14px",
                  py: { xs: "20px", md: "26px" },
                  "&:focus-visible": { outline: "2px solid #0b1530", outlineOffset: 2 },
                  "@media (hover:hover)": { "&:hover .faq-q": { color: "rgba(11,21,48,0.7)" } },
                }}
              >
                <Box component="span" sx={{ alignSelf: "baseline", flexShrink: 0, minWidth: "20px", fontFamily: "Poppins, sans-serif", fontSize: "12px", fontWeight: 500, color: "textAccent", fontVariantNumeric: "tabular-nums" }}>
                  {String(i + 1).padStart(2, "0")}
                </Box>
                <Typography component="h3" className="faq-q" sx={{ flex: 1, fontFamily: "Poppins, sans-serif", fontSize: { xs: "16px", md: "18px" }, fontWeight: 400, letterSpacing: "-0.015em", color: "#0b1530", transition: "color 160ms ease-out" }}>
                  {item.question}
                </Typography>
                <Box component="span" sx={{
                  display: "grid", placeItems: "center", flexShrink: 0, alignSelf: "center", color: "rgba(11,21,48,0.55)",
                  transition: "transform 240ms cubic-bezier(0.23,1,0.32,1)", transform: open ? "rotate(90deg)" : "none",
                }}>
                  <ChevronRight size={16} strokeWidth={1.75} />
                </Box>
              </Box>
              <Collapse in={open}>
                <Typography sx={{
                  fontFamily: "Poppins, sans-serif", fontSize: { xs: "14.5px", md: "15px" }, lineHeight: 1.7,
                  color: "rgba(15,23,42,0.6)", textWrap: "pretty",
                  pl: "34px", pr: { xs: "24px", md: "48px" }, pb: { xs: "22px", md: "28px" }, mt: "-4px",
                }}>
                  {item.answer}
                </Typography>
              </Collapse>
            </Box>
          );
        })}
        {(!compact || askAI) && <Box sx={{ display: { xs: "block", md: "none" }, mt: "8px" }}><AskAI procedimiento={askAI} /></Box>}
      </Box>
    </Box>
  );
}
