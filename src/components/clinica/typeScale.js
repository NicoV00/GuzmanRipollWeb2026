/* Escala tipográfica de la página Clínica: solo 3 estilos.
   DISPLAY = frases grandes · BODY = textos secundarios · LABEL = banderas en mayúscula.
   Entre textos del mismo estilo solo cambia el color (p. ej. secundarios más o menos grises). */
const font = "Poppins, sans-serif";

export const T_DISPLAY = {
  fontFamily: font,
  fontSize: { xs: "clamp(29px, 8.2vw, 36px)", sm: "36px", md: "clamp(36px, 3.9vw, 72px)" },
  fontWeight: 500,
  lineHeight: { xs: 1.04, md: 1.0 },
  letterSpacing: "-0.04em",
};

export const T_BODY = {
  fontFamily: font,
  fontSize: { xs: "17px", md: "18px", lg: "20px" },
  fontWeight: 500,
  lineHeight: 1.4,
  letterSpacing: "-0.01em",
  textWrap: "pretty",
};

export const T_LABEL = {
  fontFamily: font,
  fontSize: { xs: "16px", md: "20px" },
  fontWeight: 600,
  lineHeight: 1.2,
  letterSpacing: "0.01em",
  textTransform: "uppercase",
};
