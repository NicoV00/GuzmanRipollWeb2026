import { Box, Typography } from "@mui/material";
import { Suspense, lazy, useEffect, useState } from "react";
import useSEO from "../hooks/useSEO";
import { PAGE_SEO } from "../seo/seo";
import GrainFlowBackground from "../components/UI/GrainFlowBackground";
import IntroHome from "../components/home/IntroHome";
import ConoceMasHome from "../components/home/ConoceMasHome";
// Variantes de prueba (?look=tech / ?look=frame): en chunks aparte para no sumar peso a la home real
const HomeTech = lazy(() => import("./HomeTech"));
const HomeFrame = lazy(() => import("./HomeFrame"));
// Todo lo que está debajo de "Conocé más" se descarga y monta después de pintar el hero
const loadBelowFold = () => import("./HomeBelowFold");
const HomeBelowFold = lazy(loadBelowFold);

/* Monta las secciones de abajo cuando el navegador queda libre después de la carga,
   o antes si la persona empieza a scrollear o tocar la pantalla. */
function useDeferredMount() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      loadBelowFold().then(() => setReady(true));
    };
    const events = ["scroll", "wheel", "touchstart", "keydown"];
    events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
    let idleId;
    const onLoad = () => {
      idleId = "requestIdleCallback" in window
        ? window.requestIdleCallback(go, { timeout: 1500 })
        : window.setTimeout(go, 300);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      events.forEach((e) => window.removeEventListener(e, go));
      window.removeEventListener("load", onLoad);
      if (idleId && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
    };
  }, [ready]);
  return ready;
}
import { useMediaQuery } from "@mui/material";
import "./HomeTech.css";

/* Teléfono y escritorio: footer estilo accessgrid (el de la home tech) por defecto; ?footer=classic vuelve al anterior */
function useTechFooter() {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search).get("footer");
  try {
    if (q === "tech" || q === "classic") localStorage.setItem("gr-footer", q);
    return localStorage.getItem("gr-footer") !== "classic";
  } catch (e) {
    return q !== "classic";
  }
}

/* Variantes de prueba: ?look=tech / ?look=frame solo para esa visita (no se recuerda).
   Antes quedaba guardado en localStorage y la home seguía mostrando la versión clara. */
function useLook() {
  if (typeof window === "undefined") return "classic";
  try { localStorage.removeItem("gr-look"); } catch { /* sin storage */ }
  const q = new URLSearchParams(window.location.search).get("look");
  return q === "tech" || q === "frame" ? q : "classic";
}

export default function Home({ toggleTheme }) {
  const [isPinned, setIsPinned] = useState(true)

  useSEO(PAGE_SEO["/"]);
  const look = useLook();
  const isPhone = useMediaQuery("(max-width:599.95px)", { noSsr: true });
  const techFooter = useTechFooter();
  const belowFoldReady = useDeferredMount();
  if (look === "tech") return <Suspense fallback={null}><HomeTech /></Suspense>;
  if (look === "frame") return <Suspense fallback={null}><HomeFrame /></Suspense>;


  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#07111C', // azul noche detrás del hero (teléfono también: el hero es el shader)
        overflowX: 'clip',
        position: 'relative',
        width: '100%',
        maxWidth: '100vw',
      }}
    >
      <Box sx={{ position: 'relative', isolation: 'isolate', overflow: 'hidden' }}>
        <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none' }}>
          <GrainFlowBackground poster="/images/hero-shader-poster.webp" coverHero="#hero-home" lightSpread={1} announce dimOnScroll dimLevel={isPhone ? 0.48 : 0.38} />
        </Box>
        <IntroHome sharedBackground />
        <ConoceMasHome sharedBackground />
      </Box>
      <Box sx={{ position: 'relative', zIndex: 10, backgroundColor: '#FAFFFF' }}>
        {/* Mientras carga, reserva alto para que el scroll no salte */}
        {belowFoldReady ? (
          <Suspense fallback={<Box sx={{ minHeight: "100vh" }} />}>
            <HomeBelowFold techFooter={techFooter} />
          </Suspense>
        ) : (
          <Box sx={{ minHeight: "100vh" }} />
        )}
      </Box>
    </Box>
  );
}
