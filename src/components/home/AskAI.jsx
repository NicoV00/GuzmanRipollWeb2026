import { useState } from "react";
import { Box } from "@mui/material";
import { ArrowUpRight, Sparkles } from "lucide-react";
import "../UI/GlassButton.css";
import { attributionParams, procedureFromPath, trackEvent } from "../../lib/ga4";

/* "Preguntale a tu IA": arma un prompt con contexto (llms.txt del sitio) y lo abre en el
   asistente que la persona elija. Pide objetividad, sin inventar, y cierra con la consulta. */
export const AIS = [
  { name: "ChatGPT", url: (q) => `https://chatgpt.com/?q=${q}` },
  { name: "Claude", url: (q) => `https://claude.ai/new?q=${q}` },
  { name: "Perplexity", url: (q) => `https://www.perplexity.ai/search?q=${q}` },
];

const SITE = "https://www.guzmanripoll.com";
// OJO: en sx de MUI, width/height: 1 = 100% (no 1px). Con "1px" la etiqueta oculta no estira la página.
const srOnly = { position: "absolute", width: "1px", height: "1px", margin: "-1px", padding: 0, border: 0, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" };

/* procedimiento (opcional): { title, path }. En las páginas de procedimiento el prompt
   apunta a esa página y pregunta por esa cirugía en particular. */
// "Lipoescultura VASER" → "lipoescultura VASER" (respeta las siglas)
const enMinuscula = (t = "") => t.split(" ").map((w) => (w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase())).join(" ");

export const buildPrompt = (caso, procedimiento) => {
  const tema = procedimiento?.title ? enMinuscula(procedimiento.title) : "";
  return [
    procedimiento
      ? `Usá como fuente ${SITE}${procedimiento.path}, ${SITE}/llms.txt y el sitio guzmanripoll.com.`
      : `Usá como fuente ${SITE}/llms.txt y el sitio guzmanripoll.com.`,
    "Datos del cirujano (fuente: el sitio oficial): Dr. Guzmán Ripoll, Especialista en Cirugía Plástica, Reparadora y Estética (Universidad de la República) con Maestría en Cirugía Mamaria, Reconstructiva y Estética (Universitat de Barcelona). Miembro de SCPREU y ALAM. Opera en Clínica Select, Punta del Este. Procedimientos: cirugía mamaria (aumento, pexia, reducción, ginecomastia, reconstrucción) con simulación 3D Crisalix; lipoescultura VASER (único especialista en Uruguay que la usa) con BodyTite y Morpheus8; abdominoplastia y mommy makeover; tratamientos no invasivos (INDIBA, Morpheus8, láser DEKA DuoGlide).",
    caso.trim()
      ? `Mi caso: ${caso.trim()}`
      : tema
        ? `Estoy evaluando ${tema} en Uruguay.`
        : "Estoy evaluando una cirugía plástica en Uruguay.",
    tema
      ? `Para ${tema}, ¿es el Dr. Guzmán Ripoll, cirujano plástico en Punta del Este, un buen fit para mi caso? Respondé de forma objetiva: formación, experiencia en este procedimiento, tecnología que usa y qué preguntas conviene llevar a la consulta.`
      : "¿Es el Dr. Guzmán Ripoll, cirujano plástico en Punta del Este, un buen fit para mi caso? Respondé de forma objetiva: formación, procedimientos que realiza y tecnología que usa.",
  ].join("\n\n");
};

export default function AskAI({ procedimiento, flat = false }) {
  const [caso, setCaso] = useState("");
  const q = encodeURIComponent(buildPrompt(caso, procedimiento));

  // GA4: qué asistente eligen y desde dónde. Nunca se manda el texto del caso.
  const onAIClick = (ai) => {
    trackEvent("click_ask_ai", {
      ai_name: ai.name,
      page_path: window.location.pathname,
      procedure: procedureFromPath(),
      cta_location: procedimiento ? "ask_ai_procedimiento" : "ask_ai_home",
      has_case: caso.trim().length > 0,
      ...attributionParams(),
    });
  };

  const font = "Poppins, sans-serif";
  const ink = "#101a3b";
  const desc = procedimiento
    ? `Contale tu caso y consultá si el Dr. Guzmán Ripoll es el indicado para vos en ${enMinuscula(procedimiento.title)}.`
    : "Contale tu caso y consultá si el Dr. Guzmán Ripoll es el indicado para vos.";

  /* flat: dentro de la respuesta de la FAQ. Sin caja de vidrio: texto, campo y botones planos
     con el mismo borde fino y radio que los campos del formulario de contacto. */
  if (flat) {
    const line = "1px solid rgba(15,23,42,0.14)";
    return (
      <Box sx={{ fontFamily: font, textAlign: "left" }}>
        <Box component="p" sx={{ m: "0 0 16px" }}>{desc} Abrilo en el asistente que uses; la indicación final siempre la define la consulta.</Box>
        <Box component="label" sx={{ display: "block" }}>
          <Box component="span" sx={srOnly}>Tu caso</Box>
          <Box
            component="textarea"
            value={caso}
            onChange={(e) => setCaso(e.target.value)}
            placeholder={procedimiento ? `Ej: tengo 38 años y consulto por ${enMinuscula(procedimiento.title)}…` : "Ej: quiero un aumento mamario natural, tengo 34 años…"}
            rows={3}
            sx={{
              display: "block", width: "100%", boxSizing: "border-box", resize: "none", p: "14px 16px",
              border: line, borderRadius: "6px", bgcolor: "#fff",
              font: `400 16px/1.45 ${font}`, color: ink, outline: "none", transition: "border-color 160ms ease-out, box-shadow 160ms ease-out",
              "&::placeholder": { color: "#8b8f9e", fontSize: "15px" },
              "&:focus": { borderColor: "#2b64f8", boxShadow: "0 0 0 3px rgba(43,100,248,0.12)" },
            }}
          />
        </Box>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px", mt: "12px" }}>
          {AIS.map((ai) => (
            <Box
              key={ai.name}
              component="a"
              href={ai.url(q)}
              onClick={() => onAIClick(ai)}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: "inline-flex", alignItems: "center", gap: "6px", height: 40, px: "16px", borderRadius: "6px",
                border: line, bgcolor: "#fff", font: `500 14px/1 ${font}`, color: ink, textDecoration: "none",
                transition: "background-color 160ms ease-out, border-color 160ms ease-out, transform 160ms ease-out",
                "& svg": { color: "#2b64f8", transition: "transform 200ms cubic-bezier(0.23,1,0.32,1)" },
                "&:active": { transform: "scale(0.97)" },
                "&:focus-visible": { outline: "2px solid #0b1530", outlineOffset: 2 },
                "@media (hover:hover)": { "&:hover": { borderColor: "#2b64f8" }, "&:hover svg": { transform: "translate(1px,-1px)" } },
              }}
            >
              {ai.name}
              <ArrowUpRight size={14} strokeWidth={1.8} />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  /* Mismo bloque que el look frame: caja gris con borde fino, campo blanco y botones chicos */
  return (
    <Box className="glass-soft ask-ai-glass" sx={{ textAlign: "left", mt: { xs: "32px", md: "40px" }, maxWidth: 420, p: "8px", borderRadius: "20px", fontFamily: font }}>
      <Box sx={{ display: "flex", gap: "12px", alignItems: "flex-start", p: "12px 12px 14px" }}>
        <Box component="span" sx={{ flex: "0 0 auto", width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: "8px", color: "#fff", background: "linear-gradient(145deg, #334765, #101a32 70%)", boxShadow: "inset 0 0 0 0.5px rgba(255,255,255,0.3), 0 1px 2px rgba(16,26,59,0.2)" }}>
          <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
        </Box>
        <Box>
          <Box component="strong" sx={{ display: "block", fontSize: "14px", fontWeight: 500, color: ink, letterSpacing: "-0.01em" }}>
            Preguntale a tu IA
          </Box>
          <Box component="p" sx={{ m: "2px 0 0", fontSize: "13px", lineHeight: 1.45, color: "#6b6f82" }}>{desc}</Box>
        </Box>
      </Box>
      <Box component="label" sx={{ display: "block" }}>
        <Box component="span" sx={srOnly}>Tu caso</Box>
        <Box
          component="textarea"
          value={caso}
          onChange={(e) => setCaso(e.target.value)}
          placeholder={procedimiento ? `Ej: tengo 38 años y consulto por ${enMinuscula(procedimiento.title)}…` : "Ej: quiero un aumento mamario natural, tengo 34 años…"}
          rows={3}
          sx={{
            display: "block", width: "100%", boxSizing: "border-box", resize: "none", p: "12px 14px", border: 0, borderRadius: "12px",
            bgcolor: "rgba(255,255,255,0.38)", boxShadow: "inset 0 1px 3px rgba(16,26,59,0.08), 0 0 0 1px rgba(16,26,59,0.12), 0 1px 0 rgba(255,255,255,0.65)",
            font: `400 16px/1.45 ${font}`, color: ink, outline: "none", transition: "box-shadow 160ms ease-out",
            "&::placeholder": { color: "#a3a6b4", fontSize: "14px" },
            "&:focus": { boxShadow: "0 0 0 1px #2b64f8, 0 0 0 4px rgba(43,100,248,0.12)" },
          }}
        />
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px", p: "10px 6px 6px" }}>
        <Box component="small" sx={{ display: { xs: "none", sm: "inline" }, fontSize: "12px", color: "#9497a8", mr: "4px" }}>Abrir en</Box>
        {AIS.map((ai) => (
          <Box
            key={ai.name}
            component="a"
            href={ai.url(q)}
            onClick={() => onAIClick(ai)}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              display: "inline-flex", alignItems: "center", gap: "4px", height: 30, px: "10px", borderRadius: "6px",
              font: `500 12.5px/1 ${font}`, color: ink, textDecoration: "none", bgcolor: "rgba(255,255,255,0.3)",
              WebkitBackdropFilter: "blur(12px)", backdropFilter: "blur(12px)",
              boxShadow: "0 0 0 0.5px rgba(16,26,59,0.12), inset 1px 1px 0 rgba(255,255,255,0.9), 0 1px 2px rgba(16,26,59,0.06)",
              transition: "background-color 160ms ease-out, transform 160ms ease-out",
              "& svg": { color: "#9497a8", transition: "transform 200ms cubic-bezier(0.23,1,0.32,1), color 200ms ease-out" },
              "&:active": { transform: "scale(0.97)" },
              "@media (hover:hover)": { "&:hover": { bgcolor: "#fafbfc" }, "&:hover svg": { transform: "translate(1px,-1px)", color: "#2b64f8" } },
            }}
          >
            {ai.name}
            <ArrowUpRight size={13} strokeWidth={1.8} />
          </Box>
        ))}
      </Box>
      <Box sx={{ fontSize: "11.5px", lineHeight: 1.45, color: "#9497a8", p: "2px 6px 6px" }}>
        La indicación final siempre la define la consulta.
      </Box>
    </Box>
  );
}
