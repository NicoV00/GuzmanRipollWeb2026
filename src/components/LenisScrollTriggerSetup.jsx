import { useEffect } from 'react';
import { useLenis } from 'lenis/dist/lenis-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Componente que configura la integración entre Lenis y GSAP ScrollTrigger
 * Debe ser renderizado dentro del contexto de ReactLenis
 */
export default function LenisScrollTriggerSetup() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    // Actualizar ScrollTrigger cuando Lenis hace scroll
    function update(e) {
      ScrollTrigger.update();
    }

    lenis.on('scroll', update);

    // Sincronizar Lenis con el ticker de GSAP para que el scroll y los pins
    // se actualicen en el MISMO frame (evita el "rebote" al fijar secciones).
    function raf(time) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Lenis mueve el scroll nativo de la ventana: ScrollTrigger lo lee directo, no hace falta
    // scrollerProxy (forzaba scrollTo inmediatos y metía saltos al refrescar).
    const onRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener('refresh', onRefresh);
    ScrollTrigger.refresh();

    return () => {
      lenis.off('scroll', update);
      gsap.ticker.remove(raf);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
    };
  }, [lenis]);

  return null;
}