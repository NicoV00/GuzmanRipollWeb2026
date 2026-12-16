import { Box, Typography, useMediaQuery } from "@mui/material";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import { styled } from "@mui/material/styles";
import GrainFlowBackground from "../UI/GrainFlowBackground";

gsap.registerPlugin(ScrollTrigger);

// Escala de texto de la sección (la misma que el texto del hero en teléfono):
// los dos párrafos comparten tamaño, peso y color; el subtítulo solo cambia el peso.
const bodySx = {
  fontFamily: "Poppins, sans-serif",
  fontSize: { xs: "17px", md: "18px", lg: "20px" },
  fontWeight: 600,
  lineHeight: { xs: 1.3, md: 1.4 },
  letterSpacing: "-0.01em",
  color: "#26262b",
  textAlign: "left",
  textWrap: "pretty",
};
const subSx = { ...bodySx, fontWeight: 600, color: "#1c1c21" };

// Estilos para el borde animado
const AnimatedBorderBox = styled(Box)(({ theme }) => ({
  position: "relative",
  paddingBottom: "5px",
  cursor: "pointer",
  display: "inline-block",
  overflow: "hidden",
  "&::before": {
    content: '""',
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    height: "1px",
    backgroundColor: "#000000",
    transform: "translateX(0)",
    transition: "transform 0.4s ease",
    zIndex: 1
  },
  "&::after": {
    content: '""',
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    height: "1px",
    backgroundColor: "#000000",
    transform: "translateX(-100%)",
    transition: "transform 0.4s ease",
    zIndex: 1
  },
  "&:hover::before": { transform: "translateX(100%)" },
  "&:hover::after": { transform: "translateX(0)" },
  "a:hover &::before": { transform: "translateX(100%)" },
  "a:hover &::after": { transform: "translateX(0)" }
}));

export default function ConoceMasHome({ sharedBackground = false }) {
  const rootRef = useRef(null);
  const isPhone = useMediaQuery("(max-width:599.95px)", { noSsr: true });

  /* Párrafo grande (estructura de propagande: fila de etiquetas arriba y la frase a todo el ancho).
     Mezcla al cirujano con la clínica: especialidad, lugar y cómo se trabaja. */
  const statement =
    // Los dos pilares del manual de marca ("Conexión humana, innovación tecnológica"), con el Dr. como sujeto
    "El Dr. Guzmán Ripoll es cirujano plástico dedicado a la cirugía mamaria estética y reconstructiva, con formación en microcirugía y un equipo que te acompaña de la primera consulta al alta, en Punta del Este.";

  // Reveal por líneas (mismo efecto de máscara que el hero/contacto):
  // cada línea entra desde abajo dentro de su propia línea, al scrollear.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let splits = [];
    let tweens = [];
    let cancelled = false;
    // párrafos que ya entraron: se les quita el corte en líneas para que el texto vuelva a
    // fluir solo (si no, al cambiar el ancho las líneas fijas se parten y queda todo cortado)
    const done = new WeakSet();

    const run = () => {
      if (cancelled) return;

      root.querySelectorAll("[data-line-reveal]").forEach((el) => {
        // Ignora la copia oculta del layout (desktop vs mobile)
        if (el.offsetParent === null) return;
        if (done.has(el)) return;

        // text-indent del párrafo grande: al partir en líneas-bloque lo
        // heredarían todas; se preserva solo en la primera.
        const indent = window.getComputedStyle(el).textIndent;
        const split = new SplitType(el, { types: "lines" });
        splits.push(split);
        if (indent && indent !== "0px" && split.lines.length) {
          el.style.textIndent = "0";
          split.lines[0].style.textIndent = indent;
        }

        // Máscara por línea para que entren "dentro de su propia línea"
        split.lines.forEach((line) => {
          const mask = document.createElement("div");
          mask.style.overflow = "hidden";
          mask.style.display = "block";
          // Con lineHeight 1 la máscara corta descendentes (g, j, p) y tildes.
          // Se agranda la caja y se compensa con margen negativo: el interlineado no cambia.
          mask.style.paddingTop = "0.12em";
          mask.style.marginTop = "-0.12em";
          mask.style.paddingBottom = "0.22em";
          mask.style.marginBottom = "-0.22em";
          line.parentNode.insertBefore(mask, line);
          mask.appendChild(line);
        });

        gsap.set(split.lines, { yPercent: 140 }); // sale entera por debajo de la máscara agrandada
        tweens.push(
          gsap.to(split.lines, {
            yPercent: 0,
            duration: 1.05,
            ease: "power4.out",
            stagger: 0.09,
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              toggleActions: "play none none none",
            },
            onComplete: () => {
              done.add(el);
              split.revert();
              el.style.textIndent = "";
            },
          })
        );
      });

      root.querySelectorAll("[data-fade-reveal]").forEach((el) => {
        if (el.offsetParent === null) return;
        tweens.push(
          gsap.fromTo(
            el,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                toggleActions: "play none none none",
              },
            }
          )
        );
      });

      ScrollTrigger.refresh();
    };

    // deshace los cortes y animaciones pendientes (al desmontar o al cambiar el ancho)
    const reset = () => {
      tweens.forEach((tw) => {
        tw.scrollTrigger?.kill();
        tw.kill();
      });
      splits.forEach((s) => s.revert());
      root.querySelectorAll("[data-line-reveal]").forEach((el) => { el.style.textIndent = ""; });
      tweens = [];
      splits = [];
    };

    // si cambia el ancho antes de que un párrafo entre, se vuelve a partir con el ancho nuevo
    let lastW = window.innerWidth;
    let resizeTimer;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { reset(); run(); }, 200);
    };
    window.addEventListener("resize", onResize);

    // Espera a que carguen las fuentes para que el corte de líneas sea el real
    const timer = setTimeout(() => {
      if (document.fonts?.ready) document.fonts.ready.then(run);
      else run();
    }, 100);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      reset();
    };
  }, []);

  const WHITE = "#F5F7FB";
  const label = {
    fontFamily: "Poppins, sans-serif",
    // mismo tamaño que los rótulos del hero: 18px en teléfono, 16px tablet, 20px desde 900px
    fontSize: { xs: "18px", sm: "16px", md: "20px" },
    fontWeight: 600,
    letterSpacing: "0.01em",
    textTransform: "uppercase",
    lineHeight: 1.2,
    color: WHITE,
    textAlign: "left",
  };

  /* Sigue al hero: el mismo shader pero apagado (menos luz, trama fina, mismo grano azul) y la letra en blanco.
     También en teléfono: sigue al hero de shader sin corte. */
  return (
    <Box
      ref={rootRef}
      id="clinica-home"
      component="section"
      sx={{
        position: "relative",
        zIndex: 1,
        isolation: "isolate",
        overflow: "hidden",
        backgroundColor: sharedBackground ? "transparent" : "#030a19",
        color: WHITE,
        px: { xs: "16px", md: "var(--page-x)" },
        pt: { xs: "24px", sm: "24px", md: "28px", lg: "32px" },   // = distancia del texto del hero a la línea (arriba), así es simétrico
        pb: { xs: "64px", md: "104px" },
      }}
    >
      {/* Continuación del hero: misma tela, mismo tiempo; se apaga de a poco en los primeros ~900px */}
      {!sharedBackground && (<>
      <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}>
        {/* fadeLen corto: la luz del hero se apaga en los primeros ~240px; antes (620) el texto caía todavía sobre la tela encendida */}
        <GrainFlowBackground muted level={0.3} lightSpread={isPhone ? 0.55 : 0.88} continueFrom="#hero-home" fadeLen={240} dimOnScroll />
        {/* el hero tiene un velo oscuro abajo; acá arranca igual y se disuelve */}
      </Box>

      </>)}

      {/* Filete de borde a borde, como la referencia */}
      <Box aria-hidden="true" sx={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", bgcolor: "rgba(245,247,251,0.18)" }} />

      {/* Fila de etiquetas: número · sección · foto del cirujano (en el lugar de la bajada de la referencia) */}
      <Box
        data-fade-reveal
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(6, minmax(0, 1fr))", md: "repeat(12, minmax(0, 1fr))" },
          columnGap: { xs: "16px", md: "20px" },
          rowGap: "20px",
          alignItems: "start",
          textAlign: "left",
        }}
      >
        <Typography sx={{ ...label, gridColumn: { xs: "1 / 2", md: "1 / 4" }, color: "rgba(245,247,251,0.45)", fontVariantNumeric: "tabular-nums" }}>
          01
        </Typography>
        <Typography sx={{ ...label, gridColumn: { xs: "2 / -1", md: "4 / 7" }, textAlign: { xs: "right", md: "left" } }}>Clínica</Typography>

        <Box sx={{ display: { xs: "none", md: "block" }, gridColumn: "8 / 10" }}>
          <Typography sx={label}>Especialista en cirugía mamaria</Typography>
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" }, gridColumn: "11 / 13", aspectRatio: "4 / 3", borderRadius: "6px", overflow: "hidden" }}>
          <Box component="img" src="/images/Paper Texture@2160p.webp" alt="Dr. Guzmán Ripoll en el quirófano" loading="lazy" decoding="async" sx={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
        </Box>

      </Box>

      {/* La frase, a todo el ancho */}
      <Typography
        id="main-paragraph"
        component="p"
        data-line-reveal
        sx={{
          fontFamily: "Poppins",
          // ≤ 6 líneas en desktop: escala con el ancho (antes 64px fijo en lg → 7 líneas)
          fontSize: { xs: "clamp(26px, 7.2vw, 32px)", sm: "34px", md: "clamp(36px, 3.9vw, 72px)" },
          fontWeight: 500,
          // 1.0: lo más justo sin que la "g" toque las tildes de la línea de abajo
          lineHeight: { xs: 1.12, md: 1.0 },
          letterSpacing: { xs: "-0.04em", md: "-0.04em" },
          color: WHITE,
          textAlign: "left",
          textWrap: "pretty",
          m: 0,
          mt: { xs: "64px", md: "160px" },
          maxWidth: "1640px",
        }}
      >
        {statement}
      </Typography>

      <Box sx={{ display: { xs: "block", md: "none" }, mt: { xs: "64px", md: "96px" }, maxWidth: { md: "720px" }, mx: { md: "auto" } }}>
        <Typography data-fade-reveal component="h2" sx={{ ...label, mb: "20px" }}>
          Especialista en cirugía mamaria
        </Typography>
        <Box
          sx={{
            width: "100%",
            aspectRatio: { xs: "1 / 1", md: "4 / 3" },
            borderRadius: "6px",
            overflow: "hidden",
            bgcolor: "#0b1633",
          }}
        >
          <Box
            component="img"
            src="/images/Paper Texture@2160p.webp"
            alt="Dr. Guzmán Ripoll en el quirófano"
            loading="lazy"
            decoding="async"
            sx={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Box>
      </Box>

      {/* Bloque chico: etiqueta | texto */}
      <Box
        sx={{
          mt: { xs: "88px", md: "160px" },
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(12, minmax(0, 1fr))" },
          columnGap: "20px",
          rowGap: { xs: "32px", md: "20px" },
          alignItems: "start",
        }}
      >
        <Typography sx={{ ...label, gridColumn: { xs: "1", md: "1 / 4" }, color: "rgba(245,247,251,0.45)", fontVariantNumeric: "tabular-nums" }}>02</Typography>
        <Typography component="h3" sx={{ ...label, gridColumn: { xs: "2", md: "4 / 7" }, textAlign: { xs: "right", md: "left" }, m: 0 }}>
          Cirugía
        </Typography>
        <Box sx={{ gridColumn: { xs: "1 / -1", md: "7 / 12" }, display: "grid", gap: { xs: "24px", md: "28px" } }}>
          <Typography data-line-reveal sx={{ ...bodySx, fontSize: { xs: "17px", md: "20px", lg: "22px" }, color: "rgba(245,247,251,0.82)", fontWeight: 400 }}>
            Cada persona tiene su historia y su propia manera de sentirse bien. Por eso, empezamos por escucharte: conocer tus expectativas, resolver tus dudas y definir con vos un tratamiento que respete tu cuerpo y tus decisiones.
          </Typography>
          <Typography data-line-reveal sx={{ ...bodySx, fontSize: { xs: "17px", md: "20px", lg: "22px" }, color: "rgba(245,247,251,0.82)", fontWeight: 400 }}>
            Combinamos experiencia en cirugía mamaria, simulación 3D y tecnología aplicada a cada caso. La innovación nos ayuda a planificar; la cercanía de nuestro equipo, a acompañarte desde la primera consulta hasta los cuidados después de la cirugía.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
