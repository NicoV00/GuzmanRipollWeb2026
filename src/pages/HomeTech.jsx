import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Brain, ChevronLeft, ChevronRight, HeartHandshake, MapPin, Plus, Sparkles } from "lucide-react";
import ResultadosTabs from "../components/home/ResultadosTabs";
import { procedures } from "../components/home/VerMasProcedimientosHome";
import { faqItems } from "../data/faq";
import { DecodeText } from "../components/home/CTAhomeIllustrations";
import { TechFooter, TechNav } from "./HomeTechChrome";
import "./HomeTech.css";

/* Home "look tech" (sistema accessgrid.com, medido en su CSS y su JS):
   página de 1440px con rieles finos, titulares en dos líneas (negra + azul), radios cortos,
   botones azul + gris, y entradas con blur. Solo contenido real del sitio.
   Se activa con ?look=tech; ?look=classic vuelve. La home clásica no se toca. */

const EASE = [0.23, 1, 0.32, 1];
/* coreografía de accessgrid: blur 4px + 8px de subida, 550ms, 70ms entre piezas */
const rise = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.55, ease: EASE } },
};
/* tarjetas: escala 0.96 + blur 6px */
const cardV = {
  hidden: { opacity: 0, scale: 0.96, filter: "blur(6px)" },
  shown: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE } },
};
const group = { hidden: {}, shown: { transition: { delayChildren: 0.08, staggerChildren: 0.07 } } };

function Reveal({ as = "div", className, children, amount = "-12% 0px", ...rest }) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp className={className} variants={group} initial={reduce ? false : "hidden"} whileInView="shown" viewport={{ once: true, margin: amount }} {...rest}>
      {children}
    </Comp>
  );
}
const Item = ({ as = "div", className, children, ...rest }) => {
  const Comp = motion[as];
  return <Comp className={className} variants={rise} {...rest}>{children}</Comp>;
};

/* titular de dos líneas: la primera en negro, la segunda en azul; entra palabra por palabra */
const wordV = {
  hidden: { opacity: 0, y: "0.3em", filter: "blur(8px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};
function Title({ a, b, as = "h2", className = "tl-h2", inView = true }) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const words = (text, accent) =>
    text.split(" ").map((w, i) => (
      <motion.span key={i} className={`tl-word ${accent ? "tl-accent" : ""}`} variants={wordV}>
        {w}
      </motion.span>
    ));
  const trigger = inView ? { whileInView: "shown", viewport: { once: true, margin: "-10% 0px" } } : { animate: "shown" };
  return (
    <Comp
      className={className}
      initial={reduce ? false : "hidden"}
      {...trigger}
      variants={{ hidden: {}, shown: { transition: { delayChildren: 0.05, staggerChildren: 0.035 } } }}
    >
      <span className="tl-line">{words(a)}</span>
      <span className="tl-line">{words(b, true)}</span>
    </Comp>
  );
}

const WHATSAPP = "https://wa.me/59892566656";

/* nombres con mayúscula de oración y tildes */
const PROC_NAMES = {
  "CIRUGIA MAMARIA": "Cirugía mamaria",
  "AUMENTO MAMARIO": "Aumento mamario",
  "TRATAMIENTOS NO INVASIVOS": "Tratamientos no invasivos",
  "MOMMY MAKEOVER": "Mommy makeover",
  ABDOMINOPLASTIA: "Abdominoplastia",
  "LIPOESCULTURA VASER": "Lipoescultura VASER",
};
const PROC_ORDER = ["CIRUGIA MAMARIA", "AUMENTO MAMARIO", "LIPOESCULTURA VASER", "ABDOMINOPLASTIA", "MOMMY MAKEOVER", "TRATAMIENTOS NO INVASIVOS"];

const TESTIMONIOS = [
  { author: "Ignacio Espeche", text: "Excelente el Dr. Ripoll, en todo momento me hizo sentir seguro, explicándome paso a paso. El equipo del Dr. dando apoyo en el pre y postoperatorio, muy atentos y cuidadosos." },
  { author: "María González", text: "La atención del Dr. Ripoll fue excepcional. Me explicó cada detalle del procedimiento y el resultado superó todas mis expectativas. Su equipo es muy profesional." },
  { author: "Carlos Mendoza", text: "Increíble experiencia con el Dr. Ripoll. Su técnica y dedicación son incomparables. Me sentí en las mejores manos desde el primer día hasta la recuperación completa." },
  { author: "Ana Patricia Silva", text: "Recomiendo al Dr. Ripoll sin dudarlo. Su profesionalismo y calidez humana hacen que te sientas cómodo y confiado durante todo el proceso quirúrgico." },
  { author: "Roberto Fernández", text: "El Dr. Ripoll cambió mi vida. Su expertise y el cuidado de todo su equipo médico fueron fundamentales para obtener los resultados que siempre había soñado." },
  { author: "Laura Martínez", text: "Estoy muy agradecida con el Dr. Ripoll. Su atención personalizada y seguimiento post-operatorio demuestran su verdadero compromiso con cada paciente." },
  { author: "Diego Herrera", text: "La precisión y el arte del Dr. Ripoll son extraordinarios. Cada consulta fue educativa y el resultado final superó todas mis expectativas por completo." },
];

/* textos cortos para el bloque oscuro (resumen de los de CTAhome) */
const DARK_INFOS = [
  { lead: "Tu seguridad primero", text: "Trayectoria y los más altos estándares desde la primera consulta." },
  { lead: "Visualizá antes de operar", text: "Simulación 3D Crisalix de tu resultado postoperatorio." },
  { lead: "Técnicas de vanguardia", text: "Tecnología a medida, con criterio estético." },
  { lead: "Acompañamiento continuo", text: "Seguimiento personalizado en cada etapa." },
];

const Btn = ({ to, href, kind = "primary", children, arrow }) => {
  const cls = `tl-btn tl-btn--${kind}`;
  const inner = (
    <>
      {children}
      {arrow && <ChevronRight size={14} strokeWidth={2} className="tl-btn__arrow" />}
    </>
  );
  return href ? (
    <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
  ) : (
    <Link className={cls} to={to}>{inner}</Link>
  );
};

/* ───────── Hero: texto a la izquierda, el doctor en consulta a la derecha ───────── */
function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const pop = (delay) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 10, scale: 0.97, filter: "blur(6px)" }, animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }, transition: { duration: 0.6, ease: EASE, delay } };

  return (
    <section className="tl-sec tl-hero" ref={ref}>
      <div className="tl-wrap tl-hero__grid">
        <div className="tl-hero__copy">
          <Title as="h1" className="tl-h1" a="Conexión humana," b="innovación tecnológica." inView={false} />
          <Reveal amount="0px">
            <Item as="p" className="tl-body tl-hero__p">
              Cirugía Plástica, Estética y Reconstructiva en Punta del Este, Uruguay. <strong>Especialistas en cirugía mamaria.</strong>
            </Item>
            <Item className="tl-actions">
              <Btn to="/contacto">Agendar consulta</Btn>
              <Btn to="/procedimientos" kind="ghost" arrow>Ver procedimientos</Btn>
            </Item>
          </Reveal>
        </div>

        <div className="tl-hero__visual">
          <motion.div
            className="tl-hero__photo"
            style={reduce ? undefined : { y: lift }}
            initial={reduce ? false : { opacity: 0, y: 32, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, ease: EASE, delay: 0.2 }}
          >
            <img src="/images/clinica3.webp" alt="El Dr. Guzmán Ripoll explicando opciones de implantes en una consulta" fetchpriority="high" decoding="async" />
            <motion.div className="tl-hero__card" {...pop(0.75)}>
              <img src="/images/GR_9_Isologo.png" alt="" />
              <div>
                <strong>Dr. Guzmán Ripoll</strong>
                <span>Cirujano plástico, estético y reconstructivo</span>
              </div>
            </motion.div>
            <motion.span className="tl-hero__chip" {...pop(0.95)}>
              <i /> Único en Uruguay con VASER
            </motion.span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Federaciones: franja de logos con esquinas curvas encastradas ───────── */
const SOCIETIES = [
  { src: "/images/logo-scpreu.png", name: "Sociedad de Cirugía Plástica del Uruguay", h: 40 },
  { src: "/images/logo-apaisado.png", name: "Federación Ibero Latinoamericana de Cirugía Plástica", h: 52 },
  { src: "/images/alam-logo-trim.webp", name: "Asociación Latinoamericana de Microcirugía", h: 56 },
];
function Proof() {
  return (
    <section className="tl-band" aria-label="Sociedades científicas">
      <span className="tl-band__side tl-band__side--l" aria-hidden="true" />
      <Reveal className="tl-band__mid tl-proof">
        <Item className="tl-proof__lead">
          <p className="tl-body">Miembro de las sociedades científicas que avalan cada procedimiento.</p>
          <Btn to="/clinica" kind="ghost" arrow>Ver formación</Btn>
        </Item>
        {SOCIETIES.map((s) => (
          <Item key={s.src} className="tl-proof__cell">
            <img src={s.src} alt={s.name} style={{ height: s.h }} loading="lazy" decoding="async" />
            <small>{s.name}</small>
          </Item>
        ))}
      </Reveal>
      <span className="tl-band__side tl-band__side--r" aria-hidden="true" />
    </section>
  );
}

/* ───────── Frase principal (de la home original) en tarjeta punteada + 3 pilares ───────── */
const STATEMENT = [
  ["Como especialistas en cirugía mamaria,", true],
  ["combinamos tecnología avanzada, experiencia médica y atención cercana para brindar una experiencia", false],
  ["precisa, segura y humana.", true],
];
const PILLARS = [
  { icon: HeartHandshake, title: "Procedimientos personalizados", text: "Cada plan es único, como vos." },
  { icon: Brain, title: "Cirugía inteligente", text: "Integramos inteligencia artificial y tecnología 3D." },
  { icon: Sparkles, title: "Técnicas de vanguardia", text: "Métodos innovadores para optimizar tu recuperación." },
];
function Statement() {
  const reduce = useReducedMotion();
  return (
    <section className="tl-sec tl-sec--card tl-statement">
      <div className="tl-wrap">
        <div className="tl-dashcard">
          <motion.p
            className="tl-statement__text"
            initial={reduce ? false : "hidden"}
            whileInView="shown"
            viewport={{ once: true, margin: "-15% 0px" }}
            variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.018 } } }}
          >
            {STATEMENT.map(([chunk, accent], c) =>
              chunk.split(" ").map((w, i) => (
                <motion.span key={`${c}-${i}`} className={`tl-word ${accent ? "tl-accent" : ""}`} variants={wordV}>
                  {w}
                </motion.span>
              ))
            )}
          </motion.p>
          <Reveal className="tl-pillars">
            {PILLARS.map(({ icon, title, text }) => (
              <Item key={title} className="tl-pillar">
                <span className="tl-pillar__icon">{React.createElement(icon, { size: 16, strokeWidth: 1.7 })}</span>
                <p className="tl-body"><strong>{title}.</strong> {text}</p>
              </Item>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────── El especialista (foto real + formación, de la página Clínica) ───────── */
const CREDS = [
  ["Doctor en Medicina", "CLAEH, Uruguay"],
  ["Especialista en Cirugía Plástica", "Universidad de la República"],
  ["Maestría en Cirugía Mamaria", "Universitat de Barcelona"],
];
function Specialist() {
  return (
    <section className="tl-sec tl-doc">
      <div className="tl-wrap tl-split">
        <Reveal className="tl-doc__media">
          <Item className="tl-frame" variants={cardV}>
            <img src="/images/conexion.webp" alt="El Dr. Guzmán Ripoll explicando un tratamiento con tecnología DEKA" loading="lazy" decoding="async" />
          </Item>
        </Reveal>
        <div className="tl-doc__copy">
          <Title a="Una mirada personal" b="en cada decisión." />
          <Reveal>
            <Item as="p" className="tl-body tl-lede">
              El Dr. Guzmán Ripoll es Cirujano Plástico, Reconstructivo y Estético. Se dedica principalmente a la cirugía mamaria y al remodelamiento corporal, y es{" "}
              <strong>el único especialista en Uruguay que utiliza la lipoaspiración VASER.</strong>
            </Item>
            <Item as="dl" className="tl-creds">
              {CREDS.map(([t, s]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{s}</dd>
                </div>
              ))}
            </Item>
            <Item className="tl-actions">
              <Btn to="/clinica" kind="ghost" arrow>Conocer la clínica</Btn>
            </Item>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────── Tecnología: 3 pestañas; la imagen rota sola (barra de progreso) y responde al hover ───────── */
const TECH = [
  { title: "Simulación 3D", text: "Visualizá un resultado estimado antes de la cirugía, con Crisalix.", img: "/images/maxi1.webp", pos: "center 40%" },
  { title: "VASER", text: "Lipoescultura de alta definición. Único especialista en Uruguay que la utiliza.", img: "/images/clinicasi.webp", pos: "center 35%" },
  { title: "INDIBA", text: "Radiofrecuencia que regenera, reafirma y acompaña tu recuperación.", img: "/images/indiba.webp", pos: "center 62%" },
];
const TECH_MS = 5200;
function Technology() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const [on, setOn] = useState(0);
  const [hold, setHold] = useState(false);
  const running = !reduce && !hold && inView;
  const next = () => setOn((i) => (i + 1) % TECH.length);

  return (
    <section className="tl-sec tl-tech" ref={ref}>
      <div className="tl-wrap">
        <div className="tl-tech__top">
          <div>
            <Title a="Tecnología al servicio" b="de decisiones informadas." />
            <Reveal>
              <Item as="p" className="tl-body tl-lede">
                Herramientas que nos permiten planificar con mayor precisión y acompañarte en todo el proceso.
              </Item>
            </Reveal>
          </div>
          <Reveal className="tl-tech__media">
            <Item className="tl-frame tl-tech__frame" variants={cardV}>
              {TECH.map((t, i) => (
                <img
                  key={t.title}
                  src={t.img}
                  alt={i === on ? t.title : ""}
                  className={i === on ? "on" : ""}
                  style={{ objectPosition: t.pos }}
                  loading="lazy"
                  decoding="async"
                />
              ))}
              <span className="tl-tech__tag">
                <DecodeText key={on} text={TECH[on].title} mode={reduce ? "still" : "sweep"} sweep={420} />
              </span>
            </Item>
          </Reveal>
        </div>

        <Reveal className="tl-tech__tabs" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
          {TECH.map((t, i) => (
            <Item
              as="button"
              type="button"
              key={t.title}
              className={`tl-tech__tab ${i === on ? "on" : ""}`}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onClick={() => setOn(i)}
              aria-pressed={i === on}
            >
              <span className="tl-tech__track" aria-hidden="true">
                {i === on && (
                  <i
                    key={on}
                    className="tl-tech__bar"
                    style={{ animationDuration: `${TECH_MS}ms`, animationPlayState: running ? "running" : "paused" }}
                    onAnimationEnd={next}
                  />
                )}
              </span>
              <span className="tl-tech__title"><b>/</b> {t.title}</span>
              <span className="tl-body tl-tech__text">{t.text}</span>
            </Item>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Resultados (tomas provisorias: se reemplazan por las nuevas) ───────── */
const SHOTS = [
  { src: "/images/bias.webp", alt: "Resultado natural en el contorno del pecho", pos: "center" },
  { src: "/images/mama.webp", alt: "Resultado armónico del torso", pos: "center" },
  { src: "/images/implantes2.webp", alt: "Contorno natural del pecho", pos: "center" },
];
function Results() {
  return (
    <section className="tl-sec tl-results">
      <div className="tl-wrap tl-results__grid">
        <div>
          <Title a="Resultados naturales" b="y armónicos." />
          <Reveal>
            <Item as="p" className="tl-body tl-lede">Cada cuerpo es distinto: buscamos resultados que se vean propios.</Item>
            <Item className="tl-actions">
              <Btn to="/resultados" kind="ghost" arrow>Ver resultados</Btn>
            </Item>
          </Reveal>
        </div>
        <Reveal className="tl-results__shots">
          {SHOTS.map((s) => (
            <Item key={s.src} className="tl-frame tl-results__shot" variants={cardV}>
              <img src={s.src} alt={s.alt} style={{ objectPosition: s.pos }} loading="lazy" decoding="async" />
            </Item>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Procedimientos ───────── */
function Procedures() {
  const list = PROC_ORDER.map((n) => procedures.find((p) => p.name === n)).filter(Boolean);
  return (
    <section className="tl-sec tl-sec--open tl-procs">
      <div className="tl-wrap">
        <div className="tl-head">
          <Title a="Especialistas en" b="cirugía mamaria." />
          <Reveal>
            <Item>
              <Btn to="/procedimientos" kind="ghost" arrow>Ver todos</Btn>
            </Item>
          </Reveal>
        </div>
        <Reveal className="tl-procs__grid">
          {list.map((p) => (
            <Item key={p.name} variants={cardV}>
              <Link to={p.to} className="tl-card">
                <div className="tl-card__img">
                  <img src={p.image} alt={PROC_NAMES[p.name]} loading="lazy" decoding="async" style={{ objectPosition: p.objectPosition || "center" }} />
                </div>
                <div className="tl-card__meta">
                  <p className="tl-body">
                    <strong>{PROC_NAMES[p.name]}.</strong> {p.subtitle}
                  </p>
                  <span className="tl-card__go"><ChevronRight size={15} strokeWidth={1.8} /></span>
                </div>
              </Link>
            </Item>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Proceso (pasos de accessgrid: chip azul numerado + hilo vertical) ───────── */
const STEPS = [
  { n: 1, label: "Consulta", lead: "Te escuchamos primero", text: "evaluamos tu caso y definimos juntos el plan." },
  { n: 2, label: "Simulación 3D", lead: "Ves tu resultado antes", text: "con la simulación Crisalix de tu procedimiento." },
  { n: 3, label: "Cirugía", lead: "Precisión en quirófano", text: "con técnicas y tecnología de vanguardia." },
  { n: 4, label: "Recuperación", lead: "Te acompañamos siempre", text: "con un seguimiento personalizado en cada etapa." },
];
function Process() {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(0);
  return (
    <section className="tl-sec tl-process">
      <div className="tl-wrap tl-process__grid">
        <div>
          <Title a="Un proceso claro" b="de principio a fin." />
          <Reveal>
            <Item className="tl-actions">
              <Btn to="/contacto">Agendar consulta</Btn>
            </Item>
          </Reveal>
        </div>
        <Reveal className="tl-steps">
          {STEPS.map((s, i) => (
            <Item key={s.n} className={`tl-step ${on === i ? "on" : ""}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} tabIndex={0}>
              <span className="tl-step__chip">
                <span>{s.n}.</span> {s.label}
              </span>
              <div className="tl-step__body">
                {on === i && !reduce && <motion.i layoutId="tl-step-rail" className="tl-step__rail" transition={{ duration: 0.35, ease: EASE }} />}
                <p className="tl-body">
                  <strong>{s.lead}:</strong> {s.text}
                </p>
              </div>
            </Item>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Testimonios ───────── */
function Stories() {
  const rail = useRef(null);
  const go = (dir) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector(".tl-quote");
    el.scrollBy({ left: dir * ((card?.offsetWidth || 320) + 16), behavior: "smooth" });
  };
  return (
    <section className="tl-sec tl-stories">
      <div className="tl-wrap">
        <div className="tl-head">
          <Title a="Lo que dicen" b="nuestros pacientes." />
          <div className="tl-arrows">
            <button type="button" className="tl-icon-btn" onClick={() => go(-1)} aria-label="Anterior"><ChevronLeft size={16} /></button>
            <button type="button" className="tl-icon-btn" onClick={() => go(1)} aria-label="Siguiente"><ChevronRight size={16} /></button>
          </div>
        </div>
        <Reveal className="tl-stories__rail" ref={rail} data-lenis-prevent>
          {TESTIMONIOS.map((t) => (
            <Item as="figure" key={t.author} className="tl-quote" variants={cardV}>
              <blockquote>“{t.text}”</blockquote>
              <figcaption>
                <span>{t.author}</span>
                <small>Paciente</small>
              </figcaption>
            </Item>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Preguntas frecuentes ───────── */
function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="tl-sec tl-faq">
      <div className="tl-wrap tl-faq__grid">
        <div>
          <Title a="Preguntas" b="frecuentes." />
          <Reveal>
            <Item as="p" className="tl-body tl-faq__aside">
              ¿Te quedó una duda? <a className="tl-inline" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Escribinos por WhatsApp<ChevronRight size={13} strokeWidth={2} /></a>
            </Item>
          </Reveal>
        </div>
        <Reveal className="tl-faq__list">
          {faqItems.map((f, i) => {
            const on = open === i;
            return (
              <Item key={f.id} className={`tl-faq__item ${on ? "on" : ""}`}>
                <button type="button" className="tl-faq__q" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
                  <span>{f.question}</span>
                  <Plus size={16} strokeWidth={1.8} className="tl-faq__plus" />
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      className="tl-faq__a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: EASE }}
                    >
                      <p className="tl-body">{f.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Item>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── CTA final: tarjeta con la recepción de Clínica Select ───────── */
function FinalCta() {
  return (
    <section className="tl-sec tl-sec--open tl-final">
      <div className="tl-wrap">
        <Reveal className="tl-cta">
          <div className="tl-cta__copy">
            <Title a="Hablemos de" b="tu consulta." />
            <Item as="p" className="tl-body tl-cta__p">
              Te recibimos en <strong>Clínica Select</strong>, Av. Roosevelt esquina Mónaco, Punta del Este. Coordiná una evaluación personalizada.
            </Item>
            <Item className="tl-actions">
              <Btn to="/contacto">Agendar consulta</Btn>
              <Btn href={WHATSAPP} kind="ghost" arrow>WhatsApp</Btn>
            </Item>
          </div>
          <motion.div
            className="tl-cta__media"
            variants={{ hidden: { opacity: 0, x: 24, filter: "blur(8px)" }, shown: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.9, ease: EASE } } }}
          >
            <img src="/images/contacto.webp" alt="Recepción de Clínica Select en Punta del Este" loading="lazy" decoding="async" />
            <span className="tl-cta__tag"><MapPin size={13} strokeWidth={1.8} /> Clínica Select · Punta del Este</span>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}

export default function HomeTech() {
  // esta home trae su nav y su footer: oculta la nav global y la barra flotante mientras está montada
  useEffect(() => {
    document.documentElement.classList.add("tl-mode");
    return () => document.documentElement.classList.remove("tl-mode");
  }, []);
  return (
    <div className="tl">
      <TechNav />
      <Hero />
      <Proof />
      <Statement />
      <Procedures />
      <div className="tl-dark">
        <ResultadosTabs variant="tech" infos={DARK_INFOS} />
      </div>
      <Results />
      <Stories />
      <Specialist />
      <Technology />
      <Process />
      <Faq />
      <FinalCta />
      <TechFooter />
    </div>
  );
}
