import { useEffect } from "react";

/* El menú usa mix-blend-mode "difference": sobre los bloques rosa de Mia se vería verde.
   Mientras el bloque pasa por debajo del menú (LINE px desde arriba), se marca <html> con
   .nav-on-pink y el menú va en blanco normal (regla en MiaFemtech.css).
   Mide en cada scroll en vez de usar ScrollTrigger: así no depende de posiciones calculadas
   antes de que la página termine de armarse (secciones diferidas, imágenes). */
const LINE = 40; // altura del texto del menú, en px desde arriba

// recorte de arriba de clip-path: inset(...), en px
function clipTop(el, h) {
  const m = getComputedStyle(el).clipPath.match(/^inset\(([\d.]+)(px|%)/);
  if (!m) return 0;
  return m[2] === "%" ? (parseFloat(m[1]) / 100) * h : parseFloat(m[1]);
}

export default function useNavOnPink(ref, selector) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const el = selector ? root.querySelector(selector) : root;
    if (!el) return;
    const html = document.documentElement;
    let raf = 0;
    let on = false;
    const check = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const inset = clipTop(el, r.height); // mientras crece, la tarjeta se ve recortada
      const next = r.top + inset <= LINE && r.bottom - inset >= LINE;
      if (next !== on) { on = next; html.classList.toggle("nav-on-pink", on); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      if (on) html.classList.remove("nav-on-pink");
    };
  }, [ref, selector]);
}
