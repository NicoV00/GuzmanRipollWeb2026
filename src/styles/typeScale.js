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
  // = "Especialistas en cirugía mamaria" de la home: el eje de todo el sitio
  fontSize: { xs: "clamp(34px, 9.4vw, 42px)", md: "clamp(44px, 3.6vw, 60px)" },
  fontWeight: 400,
  lineHeight: 1.04,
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
