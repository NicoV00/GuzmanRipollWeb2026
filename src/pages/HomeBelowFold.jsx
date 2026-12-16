import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import VerMasProcedimientosHome from "../components/home/VerMasProcedimientosHome";
import MiaBannerHome from "../components/home/MiaBannerHome";
import ResultadosTabs from "../components/home/ResultadosTabs";
import Testimonios from "../components/home/Testimonios";
import Especialistas from "../components/home/Especialistas";
import Faq from "../components/home/faq";
import CTAFooterHome from "../components/home/CTAFooterHome";
import ScrollReveal from "../components/UI/ScrollReveal";

/* Secciones de la home que no se ven al cargar. Van en su propio chunk y se montan después
   de que pinta el hero (ver Home.jsx), para que no compitan con el LCP en mobile. */
export default function HomeBelowFold({ techFooter }) {
  // Las posiciones de los ScrollTrigger de arriba cambian al sumar estas secciones
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <ScrollReveal><VerMasProcedimientosHome /></ScrollReveal>
      <MiaBannerHome />

      <ResultadosTabs />

      <ScrollReveal><Testimonios /></ScrollReveal>

      <ScrollReveal><Especialistas /></ScrollReveal>

      <ScrollReveal><Faq /></ScrollReveal>

      {/* CTA + footer en un solo bloque oscuro con borde que se invierte al scrollear.
          Para volver al CTA en card + footer aparte: CTAFinalHome + Footer (ver git). */}
      <CTAFooterHome />
    </>
  );
}
