/* Botones del teléfono (<600px). Medidos en accessgrid.com a 390px:
   radio 5-6px, 14px/500, primario con degradado azul + hilo azul + brillo interior,
   secundario un punto más oscuro que el fondo (#eeeef0 sobre #f7f7f8).
   Se usan en el hero y en la sección de Resultados para que sean idénticos. */
export const phoneBtn = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  height: "40px",
  padding: "0 16px",
  borderRadius: "6px",
  fontFamily: "Poppins, sans-serif",
  fontSize: "14px",
  fontWeight: 500,
  letterSpacing: "-0.01em",
  lineHeight: 1,
  whiteSpace: "nowrap",
  textDecoration: "none",
  cursor: "pointer",
  WebkitTapHighlightColor: "transparent",
  transition: "transform 160ms cubic-bezier(0.32, 0.72, 0, 1), filter 160ms ease-out",
  "&:active": { transform: "scale(0.97)" },
};

export const phoneBtnPrimary = {
  ...phoneBtn,
  // celeste de la marca, plano (sin degradé ni brillo). Un punto más profundo que #0081C7
  // (#0077B8) para que el texto blanco de 14px pase el contraste AA (4.9:1); a la vista es el mismo celeste.
  color: "#fff",
  backgroundColor: "#0077B8",
  boxShadow: "none",
  transition: "transform 160ms cubic-bezier(0.32, 0.72, 0, 1), background-color 160ms ease-out",
  "&:hover": { backgroundColor: "#00669E" },
};

export const phoneBtnSecondary = {
  ...phoneBtn,
  color: "#26262b",
  backgroundColor: "#eeeef0",
  boxShadow: "0 0 0 1px #eeeef0",
  "&:hover": { filter: "brightness(0.98)" },
};

/* Secundario sobre fondos oscuros (banners con video): vidrio claro, mismo radio y alto */
export const phoneBtnSecondaryDark = {
  ...phoneBtn,
  color: "#fff",
  backgroundColor: "rgba(255, 255, 255, 0.10)",
  WebkitBackdropFilter: "blur(16px) saturate(160%)",
  backdropFilter: "blur(16px) saturate(160%)",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.10)",
  "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.14)" },
};

/* Primario sobre fondos oscuros: blanco (igual que el botón claro de escritorio), radio 6px */
export const phoneBtnPrimaryLight = {
  ...phoneBtn,
  color: "#0b1530",
  backgroundImage: "linear-gradient(180deg, #ffffff 0%, #eef2f8 100%)",
  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.25), 0 6px 16px -8px rgba(0, 0, 0, 0.5), inset 0 1px 0 #fff",
  "&:hover": { filter: "brightness(0.98)" },
};

/* Secundario sobre el shader: pill sólida azul noche con hilo claro. Se lee igual sobre la zona
   clara y la oscura del fondo (el vidrio translúcido se perdía en las luces). Hero y CTA final. */
export const btnSecondaryNavy = {
  ...phoneBtn,
  color: "#fff",
  backgroundColor: "#030a19",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.10), inset 0 0 0 1px rgba(255, 255, 255, 0.16), 0 1px 2px rgba(0, 0, 0, 0.25)",
  "&:hover": { backgroundColor: "#0a1730" },
};
