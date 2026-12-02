import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import VerMasProcedimientosHome from "../components/home/VerMasProcedimientosHome";
import ResultadosTabs from "../components/home/ResultadosTabs";
import Testimonios from "../components/home/Testimonios";
import Especialistas from "../components/home/Especialistas";
import Faq from "../components/home/faq";
import CTAFinalHome from "../components/home/CTAFinalHome";
import Footer from "../components/UI/Footer";
import ScrollReveal from "../components/UI/ScrollReveal";
import { TechFooter } from "./HomeTechChrome";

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

      <ResultadosTabs />

      <ScrollReveal><Testimonios /></ScrollReveal>

      <ScrollReveal><Especialistas /></ScrollReveal>

      <ScrollReveal><Faq /></ScrollReveal>

      <ScrollReveal><CTAFinalHome /></ScrollReveal>

      {techFooter ? (
        <div className="tl tl-home-foot"><TechFooter /></div>
      ) : (
        <Footer backgroundColor="#FAFFFF" cardBackgroundColor="#EBEDEF" />
      )}
    </>
  );
}
