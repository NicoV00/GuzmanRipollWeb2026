import useEditorialMotion from "../../hooks/useEditorialMotion";
import { Fragment, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, CircleCheck, CircleArrowRight } from "lucide-react";
import Footer from "../UI/Footer";
import Testimonios from "../home/Testimonios";
import Faq from "../home/faq";
import { procedimientoPath } from "../../data/procedimientos";
import { whatsappHref } from "../../lib/contacto";
import GlassTag from "../UI/GlassTag";
import MiaShader from "./MiaShader";
import MiaBand from "./MiaBand";
import MiaMark from "./MiaMark";
import MiaIcon from "./MiaIcons";
import Seal from "./MiaSeal";
import useNavOnPink from "../../lib/useNavOnPink";
import "../../pages/ProcedimientosEditorial.css";
import "./MiaFemtech.css";

/* Landing de Mia Femtech®, armada según el checklist de Establishment Labs y con la estructura
   de spring.tech: hero gris y centrado, frase sobre fondo rosa con scroll, después bloques partidos (texto a un lado,
   imagen al otro), una franja de CTA fina a todo el ancho y el cierre centrado.
   Acento: el rosa de Mia (del material de la marca) solo en esta página.
   Pendiente de la clínica: video del Dr. explicando Mia, fotos de antes y después y el logo
   oficial de Mia (pedirlo a Establishment Labs, viene en su kit de marca).
   Lo marcado "A CONFIRMAR" lo valida el Dr. Ripoll antes de publicar en la web oficial. */

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const WA = whatsappHref("Mia Femtech");
// FAQ de esta página en los tonos de Mia (en el resto del sitio, celeste)
const MIA_TONE = { bg: "#E8BDCD", fg: "#0b1530" };
const MIA_ANSWER_BG = "#FBF2F6";

const DATOS = [
  ["Sin anestesia general*", ""],
  ["Dos microincisiones en la axila", ""],
  ["90 minutos de principio a fin", ""],
  ["Vuelta a casa el mismo día", ""],
];

const BENEFICIOS = [
  { icon: "hoja", t: "Sutil y natural", d: "Un aumento liviano, con aspecto y tacto natural en cualquier posición." },
  { icon: "corazon", t: "Sin cicatrices en el pecho", d: "Dos cicatrices mínimas, escondidas en el pliegue de la axila." },
  { icon: "ojo", t: "Sin anestesia general*", d: "Menos tiempo en el quirófano y menos complicaciones ligadas a la técnica." },
  { icon: "tejido", t: "Se preserva el tejido", d: "La mama no se diseca: menos dolor y una recuperación más corta." },
  { icon: "diamante", t: "Implantes Motiva®", d: "Ergonomix2 Diamond®: complicaciones del dispositivo por debajo del 1%.*" },
  { icon: "tilde", t: "Cirujano certificado", d: "Solo lo realizan cirujanos entrenados y certificados en Mia®." }, // A CONFIRMAR
];

// [tema, Mia, tradicional]. Lo del tradicional sale de su propia página (procedimientos "01a")
const COMPARACION = [
  ["Ideal si", "Buscás un cambio sutil, sin frenar tu rutina", "Buscás más volumen, o lo perdiste con el embarazo o la lactancia"],
  ["Volumen", "Una o dos tallas", "Amplio rango, a medida"],
  ["Anestesia", "Sin anestesia general*", "General"],
  ["Cicatrices", "Mínimas, en la axila", "En el surco, la areola o la axila"],
  ["Vuelta a la rutina", "El mismo día*", "7 días de reposo laboral"], // A CONFIRMAR
];

/* Para quién es y para quién no (lo pide la checklist de la marca). Mismo criterio que la FAQ "¿Quién es candidata?" */
const PARA_VOS = [
  { title: "El resultado", items: ["Querés un aumento sutil, de una o dos tallas", "No querés cicatrices en el pecho"] },
  { title: "La recuperación", items: ["Preferís evitar la anestesia general", "Necesitás volver pronto a tu rutina"] },
];
const OTRA_OPCION = [
  ["Buscás más volumen", "Aumento tradicional", "01a"],
  ["Tenés caída de la mama", "Mastopexia", "01b"],
];

const PASOS = [
  { when: "Antes", t: "Consulta de evaluación", d: "Analizamos tu anatomía, tu piel y lo que buscás, y vemos juntos si Mia es la técnica indicada para vos." },
  { when: "Antes", t: "Planificación", d: "Elegimos el implante según tu cuerpo y te contamos cómo va a ser el día, paso a paso." },
  { when: "El día", t: "Procedimiento", d: "Sin anestesia general,* a través de dos microincisiones en la axila. Unos 90 minutos de principio a fin." },
  { when: "Después", t: "Vuelta a casa y controles", d: "Volvés a tu casa ese mismo día y te acompañamos en cada control de tu evolución." },
];

/* Proceso con scroll horizontal: la sección es alta y adentro el bloque queda fijo con
   position: sticky (lo hace el navegador, sin "pin" de GSAP, así nunca se superpone con lo que
   sigue); mientras bajás, los pasos pasan de costado (01 → 04) con una barra de progreso.
   En teléfono (y con movimiento reducido) los pasos van uno debajo del otro. */
function Timeline() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const track = el.querySelector(".mia-tl__track");
      const row = el.querySelector(".mia-tl__row");
      const fill = el.querySelector(".mia-tl__fill");
      const steps = gsap.utils.toArray(el.querySelectorAll(".mia-tl__step"));
      // recorrido = ancho de los pasos + margen a los dos lados − ancho visible,
      // así el último paso termina con el mismo margen que el primero
      const dist = () => {
        const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        return Math.max(0, row.scrollWidth + pad * 2 - track.clientWidth);
      };
      // alto de la sección = una pantalla + 1,6× el recorrido (más lento y suave)
      const setH = () => { el.style.height = `${window.innerHeight + dist() * 1.6}px`; };
      setH();
      ScrollTrigger.addEventListener("refreshInit", setH);
      gsap.to(row, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: el, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true,
          onUpdate: (self) => {
            gsap.set(fill, { scaleX: self.progress });
            const active = Math.min(steps.length - 1, Math.round(self.progress * (steps.length - 1)));
            steps.forEach((st, i) => st.classList.toggle("is-on", i <= active));
          },
        },
      });
      return () => { ScrollTrigger.removeEventListener("refreshInit", setH); el.style.height = ""; };
    });
    // las imágenes de arriba cambian la altura al cargar: recalcular posiciones
    const refresh = () => ScrollTrigger.refresh();
    const t = setTimeout(refresh, 800);
    window.addEventListener("load", refresh);
    return () => { clearTimeout(t); window.removeEventListener("load", refresh); mm.revert(); };
  }, []);
  return (
    <section className="mia-tl" ref={ref}>
      <div className="mia-tl__sticky">
      <div className="pe-wrap mia-tl__head">
        <div>
          <h2 className="mia-title">De la consulta a tu casa, el mismo día</h2>
        </div>
        <div className="mia-tl__bar" aria-hidden="true"><span className="mia-tl__fill" /></div>
      </div>
      <div className="mia-tl__track">
        <ol className="mia-tl__row">
          {PASOS.map((p, i) => (
            <li key={p.t} className={"mia-tl__step" + (i === 0 ? " is-on" : "")}>
              <span className="mia-tl__num">{String(i + 1).padStart(2, "0")}</span>
              <span className="mia-tl__when">{p.when}</span>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}
        </ol>
      </div>
      </div>
    </section>
  );
}

/* Frase sobre el shader rosa de líneas (MiaShader, técnica de spring.tech): al entrar, el
   bloque se agranda hasta ocupar todo el ancho; después queda fijo (position: sticky, sin pin
   de GSAP) y la frase se va encendiendo palabra por palabra con el scroll. Recién cuando se
   completa sigue la página. En teléfono no se fija: la frase se enciende mientras pasás. */
const FRASE = [
  "Mia Femtech® es un aumento sutil y natural que se coloca por la axila, sin cicatrices en el pecho y sin anestesia general.",
  "Pensado para mujeres que quieren mejorar su busto sin frenar su rutina.",
];

function Statement() {
  const ref = useRef(null);
  useNavOnPink(ref, ".mia-glow__frame"); // la caja del marco es el hueco: lo que se ve rosa
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector(".mia-glow__card");
    const frame = el.querySelector(".mia-glow__frame");
    const words = el.querySelectorAll(".mia-glow__w");
    const mm = gsap.matchMedia();
    // Arranca como una tarjeta más chica, con margen a los lados, y crece hasta ocupar todo el ancho.
    // No se recorta el bloque (clip-path obliga a repintar toda la pantalla en cada cuadro): encima hay
    // un marco gris con el hueco redondeado y solo cambia su escala, que la placa de video mueve sola.
    // x, top y bottom: margen inicial, en fracción del tamaño de la tarjeta.
    const grow = ({ x, top, bottom }, end, scrub) => {
      const w = () => card.offsetWidth, h = () => card.offsetHeight;
      gsap.fromTo(frame, {
        scaleX: () => (w() * (1 - 2 * x)) / frame.offsetWidth,
        scaleY: () => (h() * (1 - top - bottom)) / frame.offsetHeight,
        y: () => (h() * (top - bottom)) / 2,
      }, {
        scaleX: 1, scaleY: 1, y: 0, ease: "sine.inOut",
        scrollTrigger: { trigger: el, start: "top bottom", end, scrub, invalidateOnRefresh: true },
      });
    };
    // con Lenis el scroll ya viene suavizado: otro retraso encima se siente trabado
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => { grow({ x: 0.16, top: 0.07, bottom: 0.12 }, "top top", true); });
    mm.add("(max-width: 899px) and (prefers-reduced-motion: no-preference)", () => { grow({ x: 0.13, top: 0.03, bottom: 0.06 }, "top 15%", 0.3); });
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(words, { opacity: 0.28 }, {
        opacity: 1, ease: "none", stagger: 0.12,
        // la sección mide 220vh: el bloque queda fijo mientras se recorren los 120vh de más
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
    });
    mm.add("(max-width: 899px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(words, { opacity: 0.28 }, {
        opacity: 1, ease: "none", stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 55%", end: "bottom 80%", scrub: 0.8 },
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="mia-glow" ref={ref} aria-label="Qué es Mia Femtech">
      <div className="mia-glow__sticky">
      <div className="mia-glow__card">
        <MiaShader />
        <span className="mia-glow__ring" aria-hidden="true" />
        <div className="mia-glow__text">
          {FRASE.map((f) => (
            <p key={f}>
              {f.split(" ").map((w, i) => <Fragment key={i}><span className="mia-glow__w">{w}</span>{" "}</Fragment>)}
            </p>
          ))}
        </div>
        <span className="mia-glow__frame" aria-hidden="true" />
      </div>
      </div>
    </section>
  );
}

const FAQ_MIA = [
  { id: "mia-1", question: "¿Qué es Mia Femtech®?", answer: "Es una experiencia de armonización mamaria mínimamente invasiva desarrollada por Establishment Labs. Combina implantes de nueva generación con una técnica que preserva el tejido mamario y se coloca a través de dos microincisiones en la axila, sin anestesia general." },
  { id: "mia-2", question: "¿En qué se diferencia del aumento mamario tradicional?", answer: "Mia busca un resultado sutil (una o dos tallas), sin cicatrices en el pecho, sin anestesia general y con vuelta a casa el mismo día. El aumento tradicional permite volúmenes mayores y más opciones de perfil e implante, pero implica anestesia general y unos días de reposo. En la consulta vemos cuál se adapta mejor a lo que buscás." },
  { id: "mia-3", question: "¿Duele?", answer: "Como la técnica preserva el tejido mamario, el dolor suele ser mínimo y se controla con la medicación indicada. Cada paciente lo vive distinto, por eso te explicamos qué esperar en la consulta." },
  { id: "mia-4", question: "¿Cuánto tiempo lleva y cuándo vuelvo a mis actividades?", answer: "El procedimiento completo, de principio a fin, dura unos 90 minutos y volvés a tu casa el mismo día. La vuelta a tus actividades habituales se indica en cada caso; los tiempos pueden variar de una persona a otra." },
  { id: "mia-5", question: "¿Se ven las cicatrices?", answer: "Quedan dos cicatrices mínimas escondidas en el pliegue de la axila. En el pecho no queda ninguna." },
  { id: "mia-6", question: "¿Es seguro?", answer: "Se hace con implantes Motiva Ergonomix2 Diamond®, que tienen una tasa de complicaciones relacionadas con el dispositivo inferior al 1%, y solo lo realizan cirujanos certificados Mia®. Como todo procedimiento, tiene riesgos que se explican en detalle en la consulta." },
  { id: "mia-7", question: "¿Quién es candidata?", answer: "Mujeres que buscan un aumento sutil y natural, sin cicatrices en el pecho y sin interrumpir su rutina, y que no están interesadas en un aumento tradicional. Si buscás más volumen o tenés caída de la mama, puede convenirte un aumento tradicional o una mastopexia. La indicación final se define en la consulta." },
  { id: "mia-8", question: "¿Cuánto cuesta Mia Femtech® en Uruguay?", answer: "El costo se define después de la consulta de evaluación, donde recibís un presupuesto detallado según tu caso." },
];

export default function MiaFemtech() {
  const fitRef = useRef(null);
  useNavOnPink(fitRef);
  const motionRef = useEditorialMotion({
    intro: ".mia-hero > :first-child, .mia-hero h1 > span, .mia-hero > p",
    blocks: ".mia-hero__actions, .mia-seals, .mia-split__text > *, .mia-section h2, .mia-benefits > li, .mia-fit__head, .mia-fit__lists > *, .mia-trust h2",
    images: ".mia-split__image",
  });
  return (
    <main ref={motionRef} className="pe mia">
      {/* Hero claro y centrado (como la home de spring.tech) · CTA 1 */}
      <section className="mia-hero">
        <GlassTag tone="pink">Nuevo en Uruguay</GlassTag>{/* A CONFIRMAR: únicos en Uruguay */}
        <h1><span><MiaMark /></span><br /><span className="mia-nowrap">Armonización mamaria</span><br /><span className="mia-nowrap">mínimamente invasiva</span></h1>
        <p>Un aumento sutil y natural, sin anestesia general,* sin cicatrices en el pecho y con vuelta a casa el mismo día.</p>
        <div className="mia-hero__actions">
          <a className="mia-btn mia-btn--pink" href={WA} target="_blank" rel="noopener noreferrer">Agendar consulta</a>
          <a className="mia-btn mia-btn--ghost" href="#que-es">Cómo funciona</a>
        </div>
        <div className="mia-seals mia-seals--hero" aria-label="Garantías">
          <Seal id="h1" ring="CIRUJANO CERTIFICADO · MIA FEMTECH® · " center="Mia®" sub="CERTIFICADO" />{/* A CONFIRMAR */}
          <Seal id="h2" ring="IMPLANTES ERGONOMIX2 DIAMOND® · " center="Motiva®" sub="IMPLANTES" />
        </div>
      </section>

      {/* Frase sobre fondo rosa que se agranda y se enciende con el scroll */}
      <Statement />

      {/* Qué es: texto + datos a la izquierda, imagen a la derecha (como spring.tech) */}
      <section className="pe-wrap mia-split" id="que-es">
        <div className="mia-split__text">
          <h2>Un aumento sutil.<br />Sin frenar tu vida.</h2>
          <p>Mia Femtech® coloca un implante de nueva generación a través de la axila, con una técnica que preserva el tejido de la mama. Es para mujeres que quieren mejorar su busto sin pasar por un aumento tradicional.</p>
          <ol className="mia-facts">
            {DATOS.map(([t, nota], i) => <li key={t}><span>{i + 1}</span>{t}{nota}</li>)}
          </ol>
        </div>
        <div className="mia-split__image">
          <img src="/images/bias.webp" alt="Cirugía mamaria con el Dr. Guzmán Ripoll" loading="lazy" decoding="async" />
        </div>
      </section>

      {/* Beneficios */}
      <section className="pe-wrap mia-section">
        <h2 className="mia-title">Por qué elegir Mia</h2>
        <ul className="mia-benefits">
          {BENEFICIOS.map((b) => <li key={b.t}><MiaIcon name={b.icon} /><div><h3>{b.t}</h3><p>{b.d}</p></div></li>)}
        </ul>
      </section>

      {/* ¿Es para vos? + comparación con el tradicional: las dos sobre el mismo shader */}
      <div ref={fitRef} className="mia-ink">
      <MiaShader print base="#BB5C81" ink="#DE97B0" deep="#94416A" seed={27} />
      <section className="mia-fit" aria-labelledby="mia-fit-title">
        <div className="pe-wrap mia-fit__inner">
          <div className="mia-fit__head">
            <h2 id="mia-fit-title">Mia es para vos?</h2>
            <p>La indicación final se define en la consulta, después de evaluar tu anatomía y lo que buscás.</p>
          </div>
          <div className="mia-fit__lists">
            {PARA_VOS.map(({ title, items }) => (
              <div key={title}>
                <p>Puede ser para vos si…</p>
                <h3>{title}</h3>
                <ul>{items.map((item) => (
                  <li key={item}><CircleCheck aria-hidden="true" />{item}</li>
                ))}</ul>
              </div>
            ))}
            <div>
              <p>Si buscás algo distinto</p>
              <h3>Otras opciones</h3>
              <ul>{OTRA_OPCION.map(([text, label, id]) => (
                <li key={id}>
                  <CircleArrowRight aria-hidden="true" />
                  <div>{text}<br /><Link to={procedimientoPath(id)}>{label}</Link></div>
                </li>
              ))}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* Comparación: tabla a todo el ancho, con la columna de Mia resaltada y la acción de cada opción al pie */}
      <section className="pe-wrap mia-section mia-compare">
        <div className="mia-compare__head">
          <h2 className="mia-title">Mia o aumento tradicional</h2>
          <p className="mia-lead">Dos caminos para objetivos distintos. En la consulta vemos juntos cuál va con tu cuerpo y con lo que buscás.</p>
        </div>
        <div className="mia-table" role="table" aria-label="Comparación entre Mia Femtech y el aumento mamario tradicional">
          <div className="mia-table__row mia-table__row--head" role="row">
            <span role="columnheader"><span className="mia-sr">Tema</span></span>
            <span role="columnheader" className="is-mia"><MiaMark /></span>
            <span role="columnheader">Tradicional</span>
          </div>
          {COMPARACION.map(([k, mia, trad]) => (
            <div className="mia-table__row" role="row" key={k}>
              <span role="rowheader">{k}</span>
              <span role="cell" className="is-mia">{mia}</span>
              <span role="cell">{trad}</span>
            </div>
          ))}
          <div className="mia-table__row mia-table__row--foot" role="row">
            <span role="cell" />
            <span role="cell" className="is-mia"><a className="mia-btn mia-btn--ghost" href={WA} target="_blank" rel="noopener noreferrer">Agendar consulta</a></span>
            <span role="cell"><Link className="mia-inline-link" to={procedimientoPath("01a")}><span>Ver aumento <span className="mia-table__long">mamario </span>tradicional</span> <ArrowUpRight size={16} aria-hidden="true" /></Link></span>
          </div>
        </div>
      </section>
      </div>

      {/* Proceso: línea de tiempo con scroll */}
      <Timeline />

      <div className="mia-embed"><Testimonios number={null} /></div>

      {/* Respaldo con los sellos (como "Cloud-free environment" de spring.tech), en beige */}
      <section className="mia-trust">
        <div className="pe-wrap">
          <h2 className="mia-title">Tecnología con respaldo</h2>
          <p>Mia Femtech® fue desarrollada por Establishment Labs, los creadores de los implantes Motiva®. Solo la realizan cirujanos entrenados y certificados en la técnica.</p>{/* A CONFIRMAR: certificación del Dr. */}
          <div className="mia-seals" aria-label="Garantías">
            <Seal id="s1" ring="CIRUJANO CERTIFICADO · MIA FEMTECH® · " center="Mia®" sub="CERTIFICADO" />{/* A CONFIRMAR */}
            <Seal id="s2" ring="IMPLANTES ERGONOMIX2 DIAMOND® · " center="Motiva®" sub="IMPLANTES" />
            <Seal id="s3" ring="SIN ANESTESIA GENERAL · MISMO DÍA · " center="90'" sub="MINUTOS" />
          </div>
        </div>
      </section>

      <div className="mia-embed mia-embed--faq"><Faq items={FAQ_MIA} tone={MIA_TONE} answerBg={MIA_ANSWER_BG} /></div>

      {/* Notas de los claims (las pide la marca): debajo de las preguntas y con su mismo ancho */}
      <div className="pe-wrap mia-notes"><p>
        * El uso de anestesia general queda a criterio del cirujano y puede ser necesario en algunos casos según la historia clínica. Los resultados, la experiencia y el tiempo de recuperación con Mia® pueden variar de una persona a otra; consultá con tu médico antes de retomar tu actividad habitual. La tasa de complicaciones del dispositivo inferior al 1% surge de datos en archivo de Establishment Labs®. Mia Femtech®, Motiva® y Ergonomix2 Diamond® son marcas registradas de Establishment Labs S.A.
      </p></div>

      {/* Último CTA antes del footer: franja con la disposición de spring.tech · marca | { texto + botón } | íconos */}
      <MiaBand />

      <Footer variant="contact" noEdge />{/* en esta vista el footer arranca recto, sin el ángulo */}
    </main>
  );
}
