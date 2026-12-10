import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import useSEO from "../hooks/useSEO";
import { PAGE_SEO } from "../seo/seo";
import { procedimientoPath, procedimientosData } from "../data/procedimientos";
import GrainFlowBackground from "../components/UI/GrainFlowBackground";
import Footer from "../components/UI/Footer";
import "./ProcedimientosEditorial.css";
import ProcFrame from "../components/procedimientos/ProcFrame";
import CTACard from "../components/procedimientos/CTACard";

/* Cirugía mamaria es la especialidad principal: va primero, en un frame destacado que reúne
   todas las cirugías mamarias. Después, los otros dos caminos. */
const FEATURED = {
  id: "01", tag: "Cirugía mamaria", title: "Cirugía mamaria", image: "/images/bias.webp",
  description: "Forma, posición y proporción de las mamas, planificadas según tu anatomía.",
};
const MAMARIAS = [
  ["01a", "Aumento mamario"],
  ["01b", "Mastopexia"],
  ["01c", "Reducción mamaria"],
  ["01d", "Reconstrucción mamaria"],
  ["01e", "Ginecomastia"],
];
const PROCS = [
  { id: "02", tag: "Contorno corporal", title: "Lipoescultura VASER", image: "/images/lipo.webp", description: "Tecnología de ultrasonido para definir el contorno corporal.",
    facts: [["Tipo", "Ambulatoria"], ["Duración", "2–3 h"], ["Reposo", "7–10 días"]] },
  { id: "06", tag: "Sin cirugía", title: "Tratamientos no invasivos", image: "/images/indibaa.webp", objectPosition: "center 40%", description: "Cuidado de la piel y el contorno, sin pasar por quirófano.",
    facts: [["Lugar", "Consultorio"], ["Sesión", "30–60 min"], ["Reposo", "Mínimo"]] },
];

/* Cirugía mamaria primero, destacada: sello y la lista de todas las cirugías mamarias
   (en lugar de los datos). Después, los otros caminos, alternando el lado de la imagen. */
function FeaturedFrame({ item }) {
  return (
    <ProcFrame item={item} index={1} featured cta="Ver cirugía mamaria">
      <span className="pe-frame__badge">Especialidad principal</span>
      <ul className="pe-frame__list">
        {MAMARIAS.filter(([id]) => procedimientosData[id]).map(([id, title]) => (
          <li key={id}>
            <Link to={procedimientoPath(id)}>{title}<ArrowUpRight size={14} aria-hidden="true" /></Link>
          </li>
        ))}
      </ul>
    </ProcFrame>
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
          <p>La cirugía mamaria es nuestra especialidad. Contorno corporal y tratamientos sin cirugía, con el mismo criterio: planificar con precisión y acompañarte en cada etapa.</p>
        </div>
        <div className="pe-frames">
          <FeaturedFrame item={FEATURED} />
          {PROCS.map((item, i) => <ProcFrame key={item.id} item={item} index={i + 2} flip={i % 2 === 0} />)}
        </div>
      </div>

      {/* el CTA propio de procedimientos (isologo de arena sobre shader), no el de la home */}
      <CTACard />
      <Footer variant="contact" />
    </main>
  );
}
