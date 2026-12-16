import { useEffect } from "react";

/* Color de las barras del navegador (zona del notch/isla arriba y la barra de Safari abajo).
   Safari 26 ignora <meta name="theme-color"> y tiñe con el fondo del body (gris fijo: no coincidía
   con Clínica/Contacto ni con el hero oscuro), PERO si hay un elemento fijo opaco pegado al borde
   usa el color de ese elemento. Entonces: dos franjas fijas de 1px (arriba y abajo) que copian el
   color real de la sección que está en ese borde.
   OJO: esas franjas se veían como líneas cuando la sección tiene shader o imagen (el color de
   fondo no es lo que se pinta). Ahora no hay nada visible: el color va al fondo del <html>
   (lo que Safari usa para la zona fuera de la página) y al theme-color. El body sigue con su
   propio fondo y tapa al html, así que en pantalla no cambia nada. */

const TRANSPARENT = /^(transparent|rgba\(0, 0, 0, 0\))$/;

function isInFixedLayer(el) {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    const pos = getComputedStyle(n).position;
    if (pos === "fixed" || pos === "sticky") return true;
  }
  return false;
}

function colorAt(y) {
  const x = Math.round(window.innerWidth / 2);
  const stack = document.elementsFromPoint(x, y);
  for (const top of stack) {
    if (top === document.documentElement || top === document.body) break;
    if (top.dataset && top.dataset.chromeTint) continue;
    if (isInFixedLayer(top)) continue;
    // primer fondo opaco subiendo desde el elemento de la página que está en ese punto
    for (let n = top; n && n !== document.body; n = n.parentElement) {
      const bg = getComputedStyle(n).backgroundColor;
      if (bg && !TRANSPARENT.test(bg)) return bg;
    }
    return null;
  }
  return null;
}

export default function useBrowserChromeColor(routeKey) {
  useEffect(() => {
    const metas = () => document.querySelectorAll('meta[name="theme-color"]');
    let last = "";
    let raf = 0;
    let lastRun = 0;

    const root = document.documentElement;
    const originalBg = root.style.backgroundColor;

    const apply = () => {
      raf = 0;
      lastRun = performance.now();
      const c = colorAt(3);
      if (c && c !== last) {
        last = c;
        root.style.backgroundColor = c;
        metas().forEach((m) => m.setAttribute("content", c));
      }
    };
    const schedule = () => {
      if (raf) return;
      // como mucho ~6 veces por segundo: leer estilos en cada cuadro del scroll no hace falta
      const wait = Math.max(0, 160 - (performance.now() - lastRun));
      raf = window.setTimeout(() => requestAnimationFrame(apply), wait);
    };

    // después de la transición de página, cuando el contenido nuevo ya está pintado
    const t1 = window.setTimeout(apply, 120);
    const t2 = window.setTimeout(apply, 900);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (raf) window.clearTimeout(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.style.backgroundColor = originalBg;
    };
  }, [routeKey]);
}
