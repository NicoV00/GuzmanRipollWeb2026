import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import useSEO from "../hooks/useSEO";
import { PAGE_SEO } from "../seo/seo";
import { procedimientoPath, procedimientosData } from "../data/procedimientos";
import GrainFlowBackground from "../components/UI/GrainFlowBackground";
import Footer from "../components/UI/Footer";
import "./ProcedimientosEditorial.css";
import "../components/UI/GlassButton.css";
import CTACard from "../components/procedimientos/CTACard";

/* Los cuatro procedimientos, mismo tamaño y descripciones de largo parejo */
const PROCS = [
  { id: "01", tag: "Cirugía mamaria", title: "Cirugía mamaria", image: "/images/bias.webp", description: "Forma, posición y proporción de las mamas, según tu anatomía." },
  { id: "01a", tag: "Cirugía mamaria", title: "Aumento mamario", image: "/images/aumento.webp", description: "Volumen y proyección planificados con simulación 3D." },
  { id: "02", tag: "Contorno corporal", title: "Lipoescultura VASER", image: "/images/lipo.webp", description: "Tecnología de ultrasonido para definir el contorno corporal." },
  { id: "06", tag: "Sin cirugía", title: "Tratamientos no invasivos", image: "/images/indibaa.webp", description: "Cuidado de la piel y el contorno, sin pasar por quirófano." },
];

/* Cada procedimiento es un frame propio: shader apagado de fondo (grano azul), imagen apaisada
   y texto en blanco; los frames alternan imagen izquierda / derecha */
function ProcedureFrame({ item, index }) {
  const flip = index % 2 === 1;
  return (
    <section className={`pe-frame${flip ? " pe-frame--flip" : ""}`}>
      <Link className="pe-frame__image" to={procedimientoPath(item.id)} tabIndex={-1} aria-hidden="true">
        <img src={item.image} alt="" loading="lazy" decoding="async" />
      </Link>
      <div className="pe-frame__text">
        <div className="pe-frame__meta"><span>/{String(index + 1).padStart(2, "0")}</span><span>{item.tag}</span></div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <Link className="pe-frame__cta glass-btn" to={procedimientoPath(item.id)}>
          Ver procedimiento <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export default function Procedimientos() {
  const { pathname } = useLocation();
  useSEO(PAGE_SEO["/procedimientos"]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <main className="pe">
      <section className="pe-hero">
        <div className="pe-hero__shader" aria-hidden="true"><GrainFlowBackground muted level={0.3} timeOffset={19} /></div>
        <div className="pe-wrap pe-hero__content">
                    <h1>Una decisión personal.<br /><span>Un plan hecho para vos.</span></h1>
          <p>Cirugía mamaria, contorno corporal y tratamientos personalizados, con criterio médico y acompañamiento en cada etapa.</p>
          <a className="pe-hero__link" href="#explorar">Explorar procedimientos</a>
        </div>
      </section>

      <div id="explorar" className="pe-wrap pe-content">
        <div className="pe-head">
          <h2>Procedimientos</h2>
          <p>Cuatro caminos, un mismo criterio: planificar con precisión y acompañarte en cada etapa.</p>
        </div>
        <div className="pe-frames">{PROCS.map((item, i) => <ProcedureFrame key={item.id} item={item} index={i} />)}</div>
        <div className="pe-also">
          <span>También abordamos</span>
          {[["01b", "Mastopexia"], ["01c", "Reducción mamaria"], ["01d", "Reconstrucción mamaria"]].map(([id, title]) =>
            procedimientosData[id]
              ? <Link key={id} className="pe-pill" to={procedimientoPath(id)}>{title}</Link>
              : <span key={id} className="pe-pill">{title}</span>)}
        </div>
      </div>

      {/* el CTA propio de procedimientos (isologo de arena sobre shader), no el de la home */}
      <CTACard />
      <Footer variant="contact" />
    </main>
  );
}
