import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { procedimientoPath } from "../../data/procedimientos";
import { whatsappHref } from "../../lib/contacto";
import useNavOnPink from "../../lib/useNavOnPink";
import MiaShader from "../procedimientos/MiaShader";
import GlassTag from "../UI/GlassTag";
import MiaMark from "../procedimientos/MiaMark";
import "../procedimientos/MiaFemtech.css";
import "./MiaBannerHome.css";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* CTA de Mia Femtech® en la home (el checklist pide que la landing esté destacada en el inicio
   y a un clic). Mismo fondo rosa con luz, líneas y grano que la landing. Arranca con el ancho de
   Procedimientos y, al scrollear, se agranda hasta ocupar todo el ancho. */
export default function MiaBannerHome() {
  const ref = useRef(null);
  useNavOnPink(ref, ".mia-home__card");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector(".mia-home__card");
    // margen lateral del sitio en px (--page-x resuelto por el navegador)
    const px = () => parseFloat(getComputedStyle(el.querySelector(".mia-home__probe")).paddingLeft) || 0;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(card,
        { clipPath: () => `inset(16px ${px()}px 16px ${px()}px round 12px)` },
        {
          clipPath: "inset(0px 0px 0px 0px round 0px)", ease: "none",
          // recorrido largo (desde que asoma hasta que queda centrada) e inercia de 1s: crece sin saltos
          scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: 1, invalidateOnRefresh: true },
        });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} className="mia-home" aria-label="Mia Femtech, nuevo en Uruguay">
      <span className="mia-home__probe" aria-hidden="true" />
      <div className="mia-home__card">
        <MiaShader seed={60} />
        <span className="mia-glow__ring" aria-hidden="true" />
        <div className="mia-home__content">
          <GlassTag tone="pink">Nuevo en Uruguay</GlassTag>{/* A CONFIRMAR: únicos en Uruguay */}
          <h2><MiaMark /></h2>
          <p>Armonización mamaria mínimamente invasiva,<br />sin anestesia general y a casa el mismo día.</p>
          <div className="mia-home__actions">
            <Link className="mia-home__btn mia-home__btn--white" to={procedimientoPath("01f")}>Conocer Mia</Link>
            <a className="mia-home__btn mia-home__btn--pink" href={whatsappHref("Mia Femtech")} target="_blank" rel="noopener noreferrer">Agendar consulta</a>
          </div>
        </div>
      </div>
    </section>
  );
}
