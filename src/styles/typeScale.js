/* Escala tipográfica única del sitio. Todo texto usa uno de estos 4 estilos; entre textos del
   mismo estilo solo cambia el color. No inventar tamaños sueltos en los componentes.

   DISPLAY = solo el título del hero de cada página
   TITLE   = títulos de sección (Conexión humana, Líderes en cirugía…, Resultados, Testimonios…)
   BODY    = textos secundarios y párrafos destacados
   LABEL   = banderas en mayúscula

   Los objetos sirven directo en `sx` de MUI; las mismas medidas están en index.css como
   variables (--t-display, --t-title…) para los componentes con CSS plano. */
const font = "Poppins, sans-serif";

export const T_DISPLAY = {
  fontFamily: font,
  fontSize: { xs: "clamp(34px, 9vw, 48px)", md: "clamp(40px, 5.2vw, 86px)" },
  fontWeight: 500,
  lineHeight: 1.05,
  letterSpacing: "-0.045em",
};

export const T_TITLE = {
  fontFamily: font,
  // estilo spring.tech: escala 55/1728 del ancho, un solo color. Peso 500 sobre claro;
  // sobre fondo oscuro usar 400 (blanco sobre oscuro se ve más grueso).
  fontSize: { xs: "clamp(34px, 9vw, 42px)", md: "clamp(40px, 3.2vw, 64px)" },
  fontWeight: 500,
  lineHeight: 1.15,
  letterSpacing: "-0.035em",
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

/* Rótulo de sección numerado ("02 CIRUGÍA", "03 PROCEDIMIENTOS"…): mismo tamaño y peso que los
   rótulos del hero. Número en gris, nombre en el color del texto. */
const SECTION_SIZE = { xs: "18px", sm: "16px", md: "20px" };
export const T_SECTION_NUM = {
  fontFamily: font, fontSize: SECTION_SIZE, fontWeight: 600, lineHeight: 1.2,
  letterSpacing: "0.01em", fontVariantNumeric: "tabular-nums", color: "rgba(0,0,0,0.42)",
};
export const T_SECTION_NAME = {
  fontFamily: font, fontSize: SECTION_SIZE, fontWeight: 600, lineHeight: 1.2,
  letterSpacing: "0.01em", textTransform: "uppercase", color: "#000",
};
