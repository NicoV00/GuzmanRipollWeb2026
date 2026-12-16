/* Resumen de reseñas que muestra la sección Testimonios.
   Mientras `rating` sea null, esa fuente no se muestra. */
export const REVIEW_SOURCES = [
  {
    id: "google",
    name: "Google",
    rating: 5.0,
    count: 186,
    // ficha de Google Maps del Dr. Guzmán Ripoll (cid = 0xf4e8178a613d5234)
    href: "https://www.google.com/maps?cid=17647381022955622964",
  },
];

/* Testimonios del carrusel: 10 reseñas reales de Google, copiadas textuales y recortadas con "…"
   a un largo parecido (las cards igualan su alto a la más larga: si una es mucho más larga, las
   demás quedan con aire abajo). `date` es el mes aproximado según la fecha relativa que muestra
   Google al 10/12/2026; las de hace más de un año van sin fecha.
   Para cambiarlas: ficha de Google → Opiniones → "Más recientes". */
export const TESTIMONIOS = [
  {
    author: "Fernanda Brunel",
    date: "nov. 2026",
    text: "Desde la primera consulta me sentí sumamente contenida, me sacaron todas las dudas y me transmitieron mucha tranquilidad. … Estoy muy feliz con los resultados.",
  },
  {
    author: "Karen Sleseris",
    date: "sep. 2026",
    text: "Después de perder 40 kg tenía un importante exceso de piel, y esta cirugía ha cambiado mi vida. Estoy muy feliz con el resultado y con la decisión de haberme operado.",
  },
  {
    author: "Lucia Diaz",
    text: "Viajé desde el exterior para mi cirugía y fue la mejor decisión que pude haber tomado. Estoy sumamente feliz con los resultados. … Lo volvería a elegir 100 veces más!",
  },
  {
    author: "Vascavale Aispuru",
    date: "nov. 2026",
    text: "Hace 4 años me realizaron una abdominoplastia...y todo el proceso tanto de preoperatorio como el post fue super seguro. Ahora me realicé una mastopexia sin implantes y también excelente.",
  },
  {
    author: "Grace De los Santos",
    date: "oct. 2026",
    text: "Entras al quirofano con la música que elijas, te esperan con una sonrisa y te toman de la mano, hasta que termina tú cirugía. Eso es humanidad, preocuparse por todos los detalles.",
  },
  {
    author: "Ana Irazoqui",
    date: "nov. 2026",
    text: "La posibilidad de visualizar los posibles resultados a través de Crisalix también fue una herramienta muy valiosa para conocer y conversar sobre las expectativas de la cirugía.",
  },
  {
    author: "Dra. Esc. Vanessa Dufour",
    date: "jun. 2026",
    text: "Tuve varias entrevistas anteriores con otras clínicas y realmente quien me dio seguridad, experiencia y confianza fue el Doctor Guzmán y su equipo.",
  },
  {
    author: "Daniela Arrieta Guarino",
    date: "mar. 2026",
    text: "Mi recuperación fue excelente, sin dolor, y al tercer día ya estaba manejando. … Se nota cuando un equipo trabaja con profesionalismo… y también con corazón.",
  },
  {
    author: "Martinaa Silva",
    date: "sep. 2026",
    text: "…me pareció excelente contar con la posibilidad de realizar una simulación 3D, porque permite visualizar de una manera mucho más realista el posible resultado.",
  },
  {
    author: "Leonela Machado",
    text: "Me operé con el Dr. Guzmán Ripoll, especialista en cirugía mamaria, quien realizó mi reducción mamaria con recambio por implantes más pequeños. … 100% recomendado.",
  },
].map((t) => ({ ...t, source: "google" }));
