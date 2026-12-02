import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus, Sparkles } from "lucide-react";
import ResultadosTabs from "../components/home/ResultadosTabs";
import { procedures } from "../components/home/VerMasProcedimientosHome";
import { faqItems } from "../data/faq";
import { AIS, buildPrompt } from "../components/home/AskAI";
import { TechFooter, TechNav } from "./HomeTechChrome";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import "./HomeTech.css";
import "./HomeFrame.css";

/* Home "frame" (?look=frame): toda la home vive en paneles azul marino contenidos, como la
   sección de Resultados. Sistema de líneas: rieles verticales, hilos punteados, vértices "+"
   y trazos curvos punteados que conectan rótulo y contenido. Editorial, mínimo, tech. */

const EASE = [0.23, 1, 0.32, 1];
const WHATSAPP = "https://wa.me/59892566656";

const rise = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.55, ease: EASE } },
};
const group = { hidden: {}, shown: { transition: { delayChildren: 0.06, staggerChildren: 0.07 } } };

function Reveal({ as = "div", className, children, ...rest }) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp className={className} initial={false} {...rest}>
      {children}
    </Comp>
  );
}
const Item = ({ as = "div", className, children, ...rest }) => {
  const Comp = motion[as];
  return <Comp className={className} variants={rise} {...rest}>{children}</Comp>;
};

/* titular: primera línea blanca, segunda atenuada */
function Title({ a, b, as = "h2", className = "fx-h2" }) {
  const Comp = motion[as];
  const reduce = useReducedMotion();
  return (
    <Comp className={className} initial={false}>
      <motion.span className="fx-line" variants={rise}>{a}</motion.span>
      <motion.span className="fx-line fx-dim" variants={rise}>{b}</motion.span>
    </Comp>
  );
}

/* vértices "+" en las esquinas de la columna */
const Plus4 = () => (
  <>
    <i className="fx-plus fx-plus--tl" aria-hidden="true" />
    <i className="fx-plus fx-plus--tr" aria-hidden="true" />
    <i className="fx-plus fx-plus--bl" aria-hidden="true" />
    <i className="fx-plus fx-plus--br" aria-hidden="true" />
  </>
);

/* trazo curvo punteado: baja por el riel, gira con radio y corre hasta el rótulo; se dibuja al entrar */
function Trace({ side = "l" }) {
  const reduce = useReducedMotion();
  return (
    <svg className={`fx-trace fx-trace--${side}`} viewBox="0 0 120 72" aria-hidden="true">
      <motion.path
        d="M0.5 0 V40 Q0.5 64 24.5 64 H112"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: EASE }}
      />
      <circle cx="114" cy="64" r="2.5" />
    </svg>
  );
}

/* rótulo editorial: índice + nombre */
const Label = ({ n, children }) => (
  <p className="fx-label"><b>{n}</b><span>/</span>{children}</p>
);

/* panel contenedor */
function Panel({ id, n, label, trace = "l", className = "", children, plain, dark }) {
  return (
    <section className={`fx-panel ${dark ? "" : "fx-panel--light"} ${className}`} aria-labelledby={id}>
      <div className="fx-col">
        <Plus4 />
        {false && (
          <div className="fx-head">
            <Trace side={trace} />
            <Label n={n}>{label}</Label>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

const Btn = ({ to, href, kind = "primary", children, arrow }) => {
  const cls = `tl-btn tl-btn--${kind}`;
  const inner = <>{children}{arrow && <ChevronRight size={14} strokeWidth={2} className="tl-btn__arrow" />}</>;
  return href ? <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{inner}</a> : <Link className={cls} to={to}>{inner}</Link>;
};

/* ───────── Hero ───────── */
function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="fx-panel fx-panel--light fx-hero">
      <div className="fx-shade" aria-hidden="true" />
      <div className="fx-col fx-hero__grid">
        <Plus4 />
        <div className="fx-hero__copy">
          <motion.h1
            className="fx-h1"
            initial={reduce ? false : "hidden"}
            animate="shown"
            variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } } }}
          >
            <motion.span className="fx-line" variants={rise}>Conexión humana,</motion.span>
            <motion.span className="fx-line fx-dim" variants={rise}>innovación tecnológica.</motion.span>
          </motion.h1>
          <Reveal>
            <Item as="p" className="fx-body fx-hero__p">Cirugía plástica, estética y reconstructiva. Especialistas en cirugía mamaria.</Item>
            <Item className="fx-actions">
              <Btn to="/contacto">Agendar consulta</Btn>
              <Btn to="/procedimientos" kind="ghost">Ver procedimientos</Btn>
            </Item>
          </Reveal>
        </div>

        <motion.div
          className="fx-hero__visual"
          initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
        >
          <div className="fx-hgrid" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} />)}</div>
          <svg hidden className="fx-hloop" viewBox="0 0 40 120" aria-hidden="true"><circle cx="20" cy="20" r="16" /><path d="M20 36 C 8 56, 32 64, 20 84" /><circle cx="20" cy="100" r="16" /></svg>
          <figure className="fx-hero__shot">
            <img src="/images/grande.webp" alt="El Dr. Guzmán Ripoll operando junto a su equipo en Clínica Select" fetchpriority="high" decoding="async" />
            <figcaption className="fx-tag"><i /> En quirófano · Clínica Select</figcaption>
          </figure>
        </motion.div>
      </div>
      <div className="fx-col fx-col--band">
        <Reveal className="fx-cells fx-societies">
          <Item className="fx-cell fx-societies__lead"><p className="fx-body">Miembro de las sociedades <span>que avalan cada procedimiento.</span></p></Item>
          {[
            ["/images/logo-scpreu.png", "Sociedad de Cirugía Plástica del Uruguay"],
            ["/images/logo-apaisado.png", "Federación Ibero Latinoamericana de Cirugía Plástica"],
            ["/images/alam-logo-trim.webp", "Asociación Latinoamericana de Microcirugía"],
          ].map(([src, name]) => (
            <Item key={src} className="fx-cell">
              <img src={src} alt={name} loading="lazy" decoding="async" />
            </Item>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Manifiesto + pilares ───────── */
const PILLARS = [
  ["01", "Procedimientos personalizados", "Cada plan es único, como vos."],
  ["02", "Cirugía inteligente", "Inteligencia artificial y tecnología 3D."],
  ["03", "Técnicas de vanguardia", "Métodos que optimizan tu recuperación."],
];
function Statement() {
  return (
    <Panel id="fx-statement" n="01" label="Enfoque">
      <div className="fx-center">
        <Title a="Precisa, segura" b="y humana." />
        <Reveal><Item as="p" className="fx-body fx-lede">Combinamos tecnología avanzada, experiencia médica y atención cercana.</Item></Reveal>
      </div>
      <Reveal className="fx-cells fx-cells--3">
        {PILLARS.map(([n, t, d]) => (
          <Item key={n} className="fx-cell fx-cell--text">
            <strong>{t}</strong>
            <p className="fx-body">{d}</p>
          </Item>
        ))}
      </Reveal>
    </Panel>
  );
}


/* ───────── Principios: sección a sangre en azul de marca, los rieles la atraviesan ───────── */
/* hemisferio de puntos: esfera proyectada con inclinación; el tamaño y la opacidad siguen la profundidad */
function Dome() {
  const dots = [];
  const R = 92, tilt = 0.42, cx = 120, cy = 104;
  for (let la = 0; la <= 84; la += 6) {
    const phi = (la * Math.PI) / 180;
    const ring = Math.max(6, Math.round(Math.cos(phi) * 56));
    for (let k = 0; k < ring; k++) {
      const th = (k / ring) * Math.PI * 2;
      const x = R * Math.cos(phi) * Math.cos(th);
      const y = R * Math.sin(phi);
      const z = R * Math.cos(phi) * Math.sin(th);
      const py = -(y * Math.cos(tilt) - z * Math.sin(tilt));
      const depth = (y * Math.sin(tilt) + z * Math.cos(tilt)) / R; // -1 atrás · 1 adelante
      if (depth < -0.15) continue;
      dots.push(<circle key={`${la}-${k}`} cx={(cx + x).toFixed(1)} cy={(cy + py * 0.9).toFixed(1)} r={(0.55 + depth * 0.55).toFixed(2)} opacity={(0.35 + depth * 0.6).toFixed(2)} />);
    }
  }
  return <svg viewBox="0 0 240 120" className="fx-ill fx-ill--fill">{dots}</svg>;
}
const ILL = [
  <Dome key="d" />,
  <svg key="g" viewBox="0 0 240 140" className="fx-ill">
    <g className="fx-ill__grid">{Array.from({ length: 8 }, (_, i) => <line key={`v${i}`} x1={50 + i * 20} y1="10" x2={50 + i * 20} y2="130" />)}{Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1="50" y1={10 + i * 20} x2="190" y2={10 + i * 20} />)}</g>
    <polyline pathLength="1" className="fx-draw" points="50,130 70,110 90,90 110,90 130,90 150,70 170,50 190,30" />
    {[[70, 110], [90, 90], [110, 90], [130, 90], [150, 70], [170, 50], [190, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" className="fx-ill__dot" />)}
  </svg>,
  <svg key="l" viewBox="0 0 240 110" className="fx-ill">
    <g className="fx-ill__grid">{Array.from({ length: 9 }, (_, i) => <line key={i} x1="30" y1={15 + i * 10} x2="210" y2={15 + i * 10} />)}</g>
    <path pathLength="1" className="fx-draw" d="M30 65 H110 C150 65 160 55 175 25" />
  </svg>,
  <svg key="c" viewBox="0 0 240 140" className="fx-ill fx-ill--dash">
    <circle cx="105" cy="58" r="36" /><circle cx="135" cy="58" r="36" /><circle cx="120" cy="84" r="36" />
  </svg>,
  <svg key="t" viewBox="0 0 240 140" className="fx-ill fx-ill--target">
    <g className="fx-ill__grid"><line x1="120" y1="8" x2="120" y2="132" /><line x1="50" y1="70" x2="190" y2="70" /></g>
    <circle cx="120" cy="70" r="52" className="fx-ring" /><circle cx="120" cy="70" r="34" className="fx-ring fx-ring--2" />
    <circle cx="120" cy="70" r="16" /><circle cx="120" cy="70" r="2.6" className="fx-ill__dot fx-ill__dot--c" />
  </svg>,
  <svg key="p" viewBox="0 0 240 140" className="fx-ill">
    <g className="fx-ill__grid">{Array.from({ length: 5 }, (_, i) => <line key={i} x1="30" y1={30 + i * 20} x2="210" y2={30 + i * 20} />)}</g>
    <path pathLength="1" className="fx-draw" d="M30 70 H84 L94 52 L106 96 L118 34 L130 84 L140 70 H210" />
  </svg>,
];
const PRINCIPLES = [
  ["Tu seguridad primero", "Los más altos estándares médicos, desde la primera consulta hasta el alta."],
  ["Mejora continua", "Formación permanente y técnicas que evolucionan con la evidencia."],
  ["Resultados naturales", "Buscamos armonía: que el resultado se vea propio, no operado."],
  ["Acompañamiento real", "Un equipo cerca tuyo en cada etapa, antes y después de la cirugía."],
  ["Precisión en cada detalle", "Planificación milimétrica: cada decisión quirúrgica tiene un porqué."],
  ["Tecnología con criterio", "VASER, simulación 3D e INDIBA, usados solo cuando suman a tu resultado."],
];
function Principles() {
  return (
    <section className="fx-bleed" aria-label="Principios">
      <div className="fx-bleed__col">
        <h2 className="fx-h2 fx-bleed__title">
          <span className="fx-line">Principios que</span>
          <span className="fx-line fx-dim fx-indent">guían cada cirugía.</span>
        </h2>
        <div className="fx-bleed__grid">
          {PRINCIPLES.map(([t, d], i) => (
            <div key={t} className="fx-bleed__cell">
              {ILL[i]}
              <strong>{t}</strong>
              <p className="fx-body">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Procedimientos: grilla con bordes compartidos ───────── */
const PROC_NAMES = {
  "CIRUGIA MAMARIA": "Cirugía mamaria", "AUMENTO MAMARIO": "Aumento mamario", "TRATAMIENTOS NO INVASIVOS": "No invasivos",
  "MOMMY MAKEOVER": "Mommy makeover", ABDOMINOPLASTIA: "Abdominoplastia", "LIPOESCULTURA VASER": "Lipoescultura VASER",
};
const PROC_ORDER = ["CIRUGIA MAMARIA", "AUMENTO MAMARIO", "LIPOESCULTURA VASER", "ABDOMINOPLASTIA", "MOMMY MAKEOVER", "TRATAMIENTOS NO INVASIVOS"];
function Procedures() {
  const list = PROC_ORDER.map((n) => procedures.find((p) => p.name === n)).filter(Boolean);
  return (
    <Panel id="fx-procs" n="02" label="Procedimientos" trace="r">
      <div className="fx-split-head">
        <Title a="Especialistas en" b="cirugía mamaria." />
        <Btn to="/procedimientos" kind="ghost" arrow>Ver todos</Btn>
      </div>
      <Reveal className="fx-cells fx-cells--3 fx-procs">
        {list.map((p, i) => (
          <Item key={p.name}>
            <Link to={p.to} className="fx-proc">
              <div className="fx-proc__img">
                <img src={p.image} alt="" loading="lazy" decoding="async" style={{ objectPosition: p.objectPosition || "center" }} />
              </div>
              <div className="fx-proc__meta">
                <span className="fx-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="fx-proc__name">{PROC_NAMES[p.name]}</span>
                <ChevronRight size={15} strokeWidth={1.6} className="fx-proc__go" />
              </div>
            </Link>
          </Item>
        ))}
      </Reveal>
    </Panel>
  );
}

/* ───────── Especialista ───────── */
const CREDS = [
  ["Doctor en Medicina", "CLAEH, Uruguay"],
  ["Especialista en Cirugía Plástica", "Universidad de la República"],
  ["Maestría en Cirugía Mamaria", "Universitat de Barcelona"],
];
function Specialist() {
  return (
    <Panel id="fx-doc" n="04" label="El especialista">
      <div className="fx-split">
        <Reveal className="fx-split__media">
          <Item as="figure" className="fx-frame">
            <img src="/images/conexion.webp" alt="El Dr. Guzmán Ripoll explicando un tratamiento" loading="lazy" decoding="async" />
            <span className="fx-crop fx-crop--tl" /><span className="fx-crop fx-crop--br" />
          </Item>
        </Reveal>
        <div className="fx-split__copy">
          <Title a="Una mirada personal" b="en cada decisión." />
          <Reveal>
            <Item as="p" className="fx-body fx-lede">Dr. Guzmán Ripoll. Cirugía mamaria y remodelamiento corporal. Único en Uruguay con lipoaspiración VASER.</Item>
            <Item as="dl" className="fx-creds">
              {CREDS.map(([t, s]) => (<div key={t}><dt>{t}</dt><dd>{s}</dd></div>))}
            </Item>
            <Item className="fx-actions"><Btn to="/clinica" kind="ghost" arrow>Conocer la clínica</Btn></Item>
          </Reveal>
        </div>
      </div>
    </Panel>
  );
}

/* ───────── Proceso: nodos unidos por un trazo punteado con curvas ───────── */
const STEPS = [
  ["Consulta", "Evaluamos tu caso y definimos el plan."],
  ["Simulación 3D", "Ves tu resultado estimado con Crisalix."],
  ["Cirugía", "Precisión y tecnología de vanguardia."],
  ["Recuperación", "Seguimiento personalizado en cada etapa."],
];
function Process() {
  const reduce = useReducedMotion();
  return (
    <Panel id="fx-process" n="05" label="Proceso" trace="r">
      <div className="fx-center">
        <Title a="Un proceso claro" b="de principio a fin." />
      </div>
      <div className="fx-process">
        <svg className="fx-wave" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
          <motion.path
            d="M0 40 H80 C110 40 110 10 140 10 H360 C390 10 390 70 420 70 H580 C610 70 610 10 640 10 H860 C890 10 890 40 920 40 H1000"
            vectorEffect="non-scaling-stroke"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ duration: 1.6, ease: EASE }}
          />
        </svg>
        <Reveal className="fx-cells fx-cells--4">
          {STEPS.map(([t, d], i) => (
            <Item key={t} className="fx-cell fx-cell--text fx-step">
              <span className="fx-node" />
              <span className="fx-num">{String(i + 1).padStart(2, "0")}</span>
              <strong>{t}</strong>
              <p className="fx-body">{d}</p>
            </Item>
          ))}
        </Reveal>
      </div>
    </Panel>
  );
}

/* ───────── Testimonios ───────── */
const QUOTES = [
  ["Ignacio Espeche", "En todo momento me hizo sentir seguro, explicándome paso a paso."],
  ["María González", "Me explicó cada detalle y el resultado superó mis expectativas."],
  ["Laura Martínez", "Su atención personalizada demuestra un verdadero compromiso con cada paciente."],
  ["Ana Patricia Silva", "Profesionalismo y calidez humana durante todo el proceso."],
  ["Diego Herrera", "Cada consulta fue clara y el resultado, natural."],
];
function Stories() {
  const rail = useRef(null);
  const go = (d) => rail.current?.scrollBy({ left: d * 340, behavior: "smooth" });
  return (
    <Panel id="fx-stories" n="06" label="Pacientes">
      <div className="fx-split-head">
        <Title a="Lo que dicen" b="nuestros pacientes." />
        <div className="fx-arrows">
          <button type="button" className="fx-icon" onClick={() => go(-1)} aria-label="Anterior"><ChevronLeft size={16} /></button>
          <button type="button" className="fx-icon" onClick={() => go(1)} aria-label="Siguiente"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="fx-rail" ref={rail} data-lenis-prevent>
        {QUOTES.map(([a, t]) => (
          <figure key={a} className="fx-quote">
            <blockquote>“{t}”</blockquote>
            <figcaption>{a}<small>Paciente</small></figcaption>
          </figure>
        ))}
      </div>
    </Panel>
  );
}

/* ───────── Preguntale a tu IA: arma un prompt con contexto y lo abre en el asistente elegido ───────── */
function AskBox() {
  const [caso, setCaso] = useState("");
  const q = encodeURIComponent(buildPrompt(caso));
  return (
    <div className="fx-ask">
      <div className="fx-ask__head">
        <span className="fx-ask__icon"><Sparkles size={14} strokeWidth={1.8} /></span>
        <div>
          <strong>Preguntale a tu IA</strong>
          <p>Contale tu caso y consultá si somos el equipo indicado para vos.</p>
        </div>
      </div>
      <label className="fx-ask__field">
        <span className="sr-only">Tu caso</span>
        <textarea rows={3} value={caso} onChange={(e) => setCaso(e.target.value)} placeholder="Ej: quiero un aumento mamario natural, tengo 34 años…" />
      </label>
      <div className="fx-ask__ais">
        <small>Abrir en</small>
        {AIS.map((ai) => (
          <a key={ai.name} className="fx-ask__ai" href={ai.url(q)} target="_blank" rel="noopener noreferrer">
            {ai.name}<ArrowUpRight size={13} strokeWidth={1.8} />
          </a>
        ))}
      </div>
    </div>
  );
}

/* ───────── FAQ ───────── */
function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <Panel id="fx-faq" n="07" label="Preguntas">
      <div className="fx-split fx-split--faq">
        <div>
          <Title a="Preguntas" b="frecuentes." />
          <p className="fx-body fx-lede">¿Otra duda? <a className="fx-inline" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Escribinos por WhatsApp</a></p>
          <AskBox />
        </div>
        <div className="fx-faq">
          {faqItems.map((f, i) => {
            const on = open === i;
            return (
              <div key={f.id} className={`fx-faq__item ${on ? "on" : ""}`}>
                <button type="button" className="fx-faq__q" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
                  <span className="fx-num">{String(i + 1).padStart(2, "0")}</span>
                  <span>{f.question}</span>
                  <Plus size={16} strokeWidth={1.6} className="fx-faq__plus" />
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div className="fx-faq__a" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                      <p className="fx-body">{f.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

/* ───────── CTA final ───────── */
function FinalCta() {
  return (
    <section className="fx-panel fx-final fx-last">
      <div className="fx-col">
        <Plus4 />
        <svg className="fx-arc" viewBox="0 0 400 200" aria-hidden="true"><path d="M0 200 A200 200 0 0 1 400 200" /></svg>
        <div className="fx-center">
          <Title as="h2" className="fx-h1" a="Tu mejor versión" b="empieza con una consulta." />
          <Reveal>
            <Item as="p" className="fx-body fx-lede">Clínica Select · Av. Roosevelt esq. Mónaco, Punta del Este.</Item>
            <Item className="fx-actions fx-actions--c">
              <Btn to="/contacto">Agendar consulta</Btn>
              <Btn href={WHATSAPP} kind="ghost">WhatsApp</Btn>
            </Item>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default function HomeFrame() {
  const root = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    document.documentElement.classList.add("tl-mode");
    return () => document.documentElement.classList.remove("tl-mode");
  }, []);
  useEffect(() => {
    if (reduce) return undefined;
    const ctx = gsap.context(() => {
      /* textos: de desenfocado a nítido, línea por línea */
      gsap.utils.toArray(".fx-stack .fx-panel, .fx-stack .fx-embed, .fx-stack .fx-bleed").forEach((sec) => {
        const els = sec.querySelectorAll(".fx-label, .fx-line, .fx-body, .fx-num, .fx-cell strong, .fx-proc__name, .fx-bleed__cell, .fx-creds > div, .fx-quote, .fx-faq__item, .fx-actions");
        if (!els.length) return;
        gsap.fromTo(els, { opacity: 0, y: 14, filter: "blur(10px)" }, {
          opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "power3.out", stagger: 0.05,
          clearProps: "filter,transform",
          scrollTrigger: { trigger: sec, start: "top 78%", once: true },
        });
      });
      /* footer: hoja que sube y se superpone; el último panel se hunde un poco */
      const sheet = root.current.querySelector(".fx-sheet");
      /* el footer entra como tarjeta; su contenido aparece de desenfocado a nítido */
      gsap.fromTo(sheet.querySelectorAll("a, p, h2, h3, h4, small, span, svg, img"), { opacity: 0, y: 10, filter: "blur(8px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out", stagger: 0.015, clearProps: "filter,transform",
        scrollTrigger: { trigger: sheet, start: "top 70%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduce]);
  return (
    <div className="tl fx" ref={root}>
      <TechNav />
      <main className="fx-stack">
        <Hero />
        <Statement />
        <Principles />
        <Procedures />
        <div className="fx-embed"><ResultadosTabs /></div>
        <Specialist />
        <Process />
        <Stories />
        <Faq />
        <FinalCta />
      </main>
      <div className="fx-sheet"><TechFooter /></div>
    </div>
  );
}
