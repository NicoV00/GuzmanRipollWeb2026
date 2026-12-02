import { Box } from "@mui/material";
import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- motion se usa como <motion.x>
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { IllustrationPanel } from "./CTAhomeIllustrations";
import "./CTAhomeDevices.css";

/* Ilustraciones 01 (seguridad) y 03 (tecnología) de la sección oscura de la home.
   Sin líneas que se dibujan: piezas sólidas que entran, se asientan y cambian de estado.
   Movimiento: solo transform/opacity, ease-out fuerte, una vez en vista y en bucle lento. */
const EASE = [0.23, 1, 0.32, 1];
const WHITE = "#FFFFFF";
const G400 = "#92939E";

function useLoop(ref, length, every) {
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setStep((s) => (s + 1) % length), every);
    return () => clearInterval(id);
  }, [inView, reduce, length, every]);
  return { step, inView, reduce };
}

/* ───────── 01 Seguridad: la foto del quirófano anotada ─────────
   Foto real a todo el panel. Dos puntos marcan detalles de la imagen y una guía fina
   los une a etiquetas de vidrio esmerilado (quietas). Abajo a la izquierda, la tarjeta de vidrio.
   Entra en orden: foto, puntos, guías, etiquetas, tarjeta. Nada se mueve después. */
const MARKS = [
  { x: 40, y: 24, tx: 58, ty: 14, label: "Equipo especializado" },
  { x: 63, y: 72, tx: 80, ty: 58, label: "Técnica de precisión" },
];

export function SafetyIllustration() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const show = (delay, from = { opacity: 0 }) =>
    reduce ? {} : { initial: from, animate: inView ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" } : {}, transition: { duration: 0.6, ease: EASE, delay } };

  return (
    <IllustrationPanel sx={{ backgroundColor: "#0b1222" }}>
      <Box ref={ref} sx={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <motion.img
          src="/images/clinic1.webp"
          alt=""
          loading="lazy"
          decoding="async"
          {...show(0, { opacity: 0, scale: 1.04 })}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%", filter: "saturate(0.9) brightness(0.88)" }}
        />
        <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,8,22,0) 40%, rgba(5,8,22,0.55) 100%)" }} />

        {/* guías: 1px, sin dibujarse; solo aparecen */}
        <Box component="svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: { xs: "none", md: "block" } }}>
          {MARKS.map((m, i) => (
            <motion.path
              key={m.label}
              d={`M${m.x} ${m.y} L${m.x} ${m.ty} L${m.tx} ${m.ty}`}
              fill="none"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              {...show(0.55 + i * 0.12)}
            />
          ))}
        </Box>

        {MARKS.map((m, i) => (
          <Box key={m.label} sx={{ display: { xs: "none", md: "block" } }}>
            <motion.span className="safe-dot" style={{ left: `${m.x}%`, top: `${m.y}%` }} {...show(0.4 + i * 0.12, { opacity: 0, scale: 0.5 })} />
            <motion.span
              className="safe-tag"
              style={{ left: `${m.tx}%`, top: `${m.ty}%` }}
              {...show(0.7 + i * 0.12, { opacity: 0, y: 6, filter: "blur(4px)" })}
            >
              {m.label}
            </motion.span>
          </Box>
        ))}

        <motion.div className="safe-glass" {...show(0.9, { opacity: 0, y: 12, filter: "blur(6px)" })}>
          <Box sx={{ fontSize: "11px", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: "rgba(255,255,255,0.72)", mb: "6px" }}>
            Tu seguridad primero
          </Box>
          <Box sx={{ fontSize: { xs: "17px", md: "20px" }, lineHeight: { xs: "22px", md: "26px" }, fontWeight: 500, letterSpacing: "-0.02em", color: WHITE }}>
            Estándares internacionales
            <br />
            en cada procedimiento
          </Box>
        </motion.div>
      </Box>
    </IllustrationPanel>
  );
}

/* ───────── 03 Tecnología: los tres equipos, recortados ─────────
   Escenario oscuro con margen (no toca los rieles). Al centro, una tarjeta clara chica con el
   equipo en recorte (fotos de producto, fondo blanco → multiply). Pestañas de texto arriba,
   una línea de nota abajo. Cambia en bucle lento; click fija. */
const DEVICES = [
  { name: "DuoGlide", note: "Láser híbrido DEKA para la piel", img: "/images/devices/deka-duoglide.png", floor: true },
  { name: "INDIBA", note: "Radiofrecuencia para regenerar tejidos", img: "/images/devices/indiba.png", floor: true },
  { name: "Morpheus8", note: "Radiofrecuencia con microagujas", img: "/images/devices/morpheus8.png", floor: true },
];

export function TechDevicesIllustration() {
  const ref = useRef(null);
  const { step, reduce } = useLoop(ref, DEVICES.length, 4200);
  const [pick, setPick] = useState(null);
  const i = pick ?? step;
  const dev = DEVICES[i];

  return (
    <IllustrationPanel sx={{ backgroundColor: "transparent" }}>
      <Box ref={ref} className="tech-stage">
        <Box className="tech-tabs" role="tablist">
          {DEVICES.map((d, k) => (
            <button key={d.name} type="button" role="tab" aria-selected={k === i} onClick={() => setPick(k)} className={`tech-tab ${k === i ? "on" : ""}`}>
              {d.name}
            </button>
          ))}
        </Box>

        <Box className="tech-card">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.img
              key={dev.name}
              src={dev.img}
              alt={dev.name}
              className={dev.floor ? "floor" : undefined}
              decoding="async"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.18, ease: "easeIn" } }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </AnimatePresence>
        </Box>

        <Box className="tech-note">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={dev.name}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {dev.note}
            </motion.span>
          </AnimatePresence>
        </Box>
      </Box>
    </IllustrationPanel>
  );
}

/* ───────── 04 Recuperación: el seguimiento como chat ─────────
   Mensajes reales del acompañamiento, del preoperatorio al control. Paciente a la izquierda
   (gris), equipo a la derecha (azul). Entran de a uno con un "escribiendo…" antes de cada
   respuesta del equipo; al terminar, pausa y vuelve a empezar. */
const CHAT = [
  { stage: "Preoperatorio" },
  { from: "p", text: "Mañana es la cirugía. ¿Tengo que estar en ayunas?" },
  { from: "t", text: "Sí, 8 horas antes. Te mandamos la guía preoperatoria completa." },
  { stage: "Día 3 · postoperatorio" },
  { from: "p", text: "Noto menos hinchazón hoy. ¿Es normal?" },
  { from: "t", text: "Es lo esperado. Mandanos una foto y la revisa el Dr." },
  { from: "t", text: "Control el jueves a las 10 h. ¡Vas muy bien!" },
];

const SPRING = { type: "spring", duration: 0.45, bounce: 0 };

export function RecoveryChatIllustration() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? CHAT.length : 1);
  const [typing, setTyping] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    let t;
    if (shown >= CHAT.length) {
      t = setTimeout(() => { setRound((r) => r + 1); setShown(1); }, 3800);
    } else if (CHAT[shown].from === "t" && !typing) {
      t = setTimeout(() => setTyping(true), 450);
    } else {
      t = setTimeout(() => { setTyping(false); setShown((s) => s + 1); }, typing ? 1200 : CHAT[shown].stage ? 600 : 1300);
    }
    return () => clearTimeout(t);
  }, [inView, reduce, shown, typing]);

  const visible = CHAT.slice(0, shown);

  return (
    <IllustrationPanel sx={{ backgroundColor: "transparent" }}>
      <Box ref={ref} className="chat-stage">
        <span className="chat-glow" aria-hidden="true" />
        <motion.div
          className="chat-phone"
          initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className="chat-screen">
            <div className="chat-status">
              <span className="chat-time">9:41</span>
              <span className="chat-island" />
              <span className="chat-sys" aria-hidden="true">
                <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
                <svg viewBox="0 0 16 12"><path d="M8 2.2c2.4 0 4.6.9 6.2 2.5l1.2-1.2A10.4 10.4 0 0 0 8 .5 10.4 10.4 0 0 0 .6 3.5l1.2 1.2A8.7 8.7 0 0 1 8 2.2Zm0 3.4c1.5 0 2.8.6 3.8 1.5L13 5.9a7 7 0 0 0-10 0l1.2 1.2c1-.9 2.3-1.5 3.8-1.5Zm0 3.4c.6 0 1.1.2 1.5.6L8 11.1 6.5 9.6c.4-.4.9-.6 1.5-.6Z" /></svg>
                <span className="chat-bat"><i /></span>
              </span>
            </div>
            <div className="chat-head">
              <span className="chat-back" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M8 1 2 8l6 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              <div className="chat-who">
                <span className="chat-avatar"><img src="/images/GR_9_Isologo.png" alt="" /></span>
                <b>Equipo Guzmán Ripoll</b>
              </div>
            </div>
            <div className="chat-list">
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((m, k) =>
                  m.stage ? (
                    <motion.div key={`${round}-s${k}`} layout="position" className="chat-day" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={SPRING}>
                      {m.stage}
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`${round}-m${k}`}
                      layout="position"
                      layoutId={m.from === "t" && k === shown - 1 ? `typing-${round}-${k}` : undefined}
                      className={`chat-bubble ${m.from === "t" ? "team" : "pat"}`}
                      initial={{ opacity: 0, scale: 0.86, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8, transition: { duration: 0.2, ease: "easeOut" } }}
                      transition={SPRING}
                    >
                      {m.text}
                    </motion.div>
                  )
                )}
                {typing && (
                  <motion.div
                    key={`typing-${round}-${shown}`}
                    layoutId={`typing-${round}-${shown}`}
                    className="chat-bubble team typing"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={SPRING}
                  >
                    <span /><span /><span />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="chat-dock" aria-hidden="true">
              <span className="chat-plus">+</span>
              <span className="chat-field">Mensaje<i /></span>
            </div>
            <span className="chat-home" aria-hidden="true" />
          </div>
          <img className="chat-frame" src="/images/iphone-negro-frontal.webp" alt="" aria-hidden="true" />
        </motion.div>
      </Box>
    </IllustrationPanel>
  );
}
