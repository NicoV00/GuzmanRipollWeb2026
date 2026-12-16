import useEditorialMotion from "../../hooks/useEditorialMotion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { procedimientoPath, procedimientosData } from "../../data/procedimientos";
import GrainFlowBackground from "../UI/GrainFlowBackground";
import Footer from "../UI/Footer";
import HowWeEvaluate from "./HowWeEvaluate";
import MiaShader from "./MiaShader";
import MiaMark from "./MiaMark";
import GlassTag from "../UI/GlassTag";
import useNavOnPink from "../../lib/useNavOnPink";
import { Box } from "@mui/material";
import { phoneBtnPrimary } from "../UI/phoneButtons";
import { CasosProcedimiento } from "../resultados/CasosInstagram";
import "../../pages/ProcedimientosEditorial.css";
import "../UI/GlassButton.css";
import "./MiaFemtech.css";
import "./CirugiaMamariaHub.css";
import { whatsappHref } from "../../lib/contacto";

/* Cirugía mamaria = página índice. No describe una cirugía: muestra todas y deriva a cada una.
   Aumento mamario va destacado (es lo que más hace el Dr. Ripoll); el resto en una grilla pareja.
   Contenido basado en lo que el doctor publica en instagram.com/dr.guzmanripoll. */

const WA = whatsappHref;

const DESTACADO = {
  id: "01a",
  title: "Aumento mamario",
  image: "/images/aumento.webp",
  text: "Más volumen y proyección con implantes elegidos a medida: volumen, perfil y plano de colocación según tu tórax, tus tejidos y tu estilo de vida.",
  puntos: ["Implante y plano elegidos según tu anatomía", "Simulación 3D Crisalix antes de decidir", "Recuperación ágil: deporte al mes"],
};

const OTROS = [
  { id: "01b", title: "Mastopexia", image: "/images/mamaria.webp", text: "Elevar y remodelar la mama. En L para una cicatriz más corta y un escote libre; con o sin implantes." },
  { id: "01c", title: "Reducción mamaria", image: "/images/mama.webp", text: "Menos peso y volumen para aliviar molestias y volver a moverte y vestirte con comodidad." },
  { id: null, title: "Cirugía secundaria", image: "/images/implantes2.webp", text: "Explantación o recambio de implantes previos por rotura, contractura o malposición, con reconstrucción de la forma." },
  { id: "01d", title: "Reconstrucción mamaria", image: "/images/bias.webp", text: "Restituir volumen y forma después de una mastectomía, con un plan acompañado en cada etapa." },
  { id: "01e", title: "Ginecomastia", image: "/images/clinicasi.webp", text: "Corrección del desarrollo mamario en hombres para un tórax más plano y definido." },
];

// link a la página propia si existe (publicada o borrador visible); si no, consulta por WhatsApp
const destino = (p) => (p.id && procedimientosData[p.id] ? { to: procedimientoPath(p.id) } : { href: WA(p.title) });

function Card({ p }) {
  const d = destino(p);
  const inner = (
    <>
      <div className="pe-card__image"><img src={p.image} alt="" loading="lazy" decoding="async" /></div>
      <div className="pe-card__info">
        <div>
          <h3>{p.title}</h3>
          <p>{p.text}</p>
        </div>
        <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" />
      </div>
    </>
  );
  return d.to
    ? <Link className="pe-card cm-card" to={d.to}>{inner}</Link>
    : <a className="pe-card cm-card" href={d.href} target="_blank" rel="noopener noreferrer">{inner}</a>;
}

export default function CirugiaMamariaHub() {
  const motionRef = useEditorialMotion({
    intro: ".pe-hero h1 > span, .pe-hero__link",
    blocks: ".cm-feature__text > *, .cm-head, .cm-card",
    images: ".cm-feature__image",
  });
  const aumento = destino(DESTACADO);
  const mia = useRef(null);
  useNavOnPink(mia);

  return (
    <main ref={motionRef} className="pe">
      <section className="pe-hero">
        <div className="pe-hero__shader" aria-hidden="true"><GrainFlowBackground muted level={0.3} timeOffset={19} /></div>
        <div className="pe-wrap pe-hero__content">
          <h1 className="cm-hero-title"><span>Cirugía mamaria.</span><br /><span>Una técnica para cada objetivo.</span></h1>
          <p>Aumento, Mia Femtech®, mastopexia, reducción, cirugía secundaria y reconstrucción. La indicación se define en consulta según tu anatomía, la calidad de tu piel y lo que buscás.</p>
          <a className="pe-hero__link" href="#opciones">Ver opciones</a>
        </div>
      </section>

      <div id="opciones" className="pe-wrap cm-content">
        {/* Destacado: aumento mamario */}
        <article className="cm-feature">
          <Link to={aumento.to || "#"} className="cm-feature__image" tabIndex={-1} aria-hidden="true">
            <img src={DESTACADO.image} alt="" loading="lazy" decoding="async" />
          </Link>
          <div className="cm-feature__text">
            <span className="cm-eyebrow">El procedimiento que más realizamos</span>
            <h2>{DESTACADO.title}</h2>
            <p>{DESTACADO.text}</p>
            <ul>{DESTACADO.puntos.map((t) => <li key={t}>{t}</li>)}</ul>
            <Link className="cm-feature__cta" to={aumento.to || "#"}>
              Ver aumento mamario <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Mia Femtech: nueva experiencia mínimamente invasiva, diferenciada del aumento tradicional. Mismo rosa que su landing y el CTA de la home */}
        <Link to={procedimientoPath("01f")} className="cm-mia" ref={mia}>
          <MiaShader seed={25} />
          <span className="cm-mia__tag"><GlassTag tone="pink">Nuevo en Uruguay</GlassTag></span>
          <div className="cm-mia__text">
            <h2><MiaMark /></h2>
            <p>Armonización mamaria mínimamente invasiva: un aumento sutil, sin anestesia general, sin cicatrices en el pecho y con vuelta a casa el mismo día.</p>
          </div>
          <span className="cm-mia__cta">Conocer Mia <ArrowUpRight size={16} aria-hidden="true" /></span>
        </Link>

        {/* Resto de la cirugía mamaria */}
        <div className="cm-head">
          <h2>Otras cirugías mamarias</h2>
          <p>Cada una responde a un objetivo distinto. Si no sabés cuál es la tuya, lo vemos juntos en la consulta.</p>
        </div>
        <div className="cm-grid">{OTROS.map((p) => <Card key={p.title} p={p} />)}</div>

        <div className="cm-actions">
          <span>¿No sabés cuál es la tuya?</span>
          <div className="cm-actions__row">
            <HowWeEvaluate fullWidth label="Cómo evaluamos tu caso"
              text="Analizamos tus proporciones, simetría y calidad de piel con planificación digital y simulación 3D para definir qué cirugía mamaria es la indicada para vos." />
            <Box component="a" href={WA("cirugía mamaria")} target="_blank" rel="noopener noreferrer" sx={phoneBtnPrimary}>Consultar</Box>
          </div>
        </div>
      </div>

      <CasosProcedimiento titulo="Casos reales de cirugía mamaria" slugs={["mastopexia-l-315", "reduccion-mamaria", "explantacion-recambio"]} />
      <Footer variant="contact" />
    </main>
  );
}
