import useEditorialMotion from "../../hooks/useEditorialMotion";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { casosInstagram } from "../../data/casosInstagram";

/* Últimos casos del Instagram del doctor: grilla editorial (12 col, márgenes 70px) y, al tocar un caso,
   una ventana de detalle centrada con radio mínimo, todas las vistas antes/después y la descripción. */

const EASE = [0.23, 1, 0.32, 1];
const INK = "#0b0b0c";
const MUTED = "rgba(11,11,12,0.55)";
const LINE = "rgba(11,11,12,0.12)";
const FONT = "Poppins, sans-serif";
// links cortos ("Ver caso", "Ver todos los resultados"): mayúscula como las etiquetas del sitio, en celeste
const CELESTE = "#0077B8";
const linkSx = { fontSize: 13, fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", whiteSpace: "nowrap", color: CELESTE };

const fmtFecha = (iso) =>
  new Date(iso + "T12:00:00").toLocaleDateString("es-UY", { day: "numeric", month: "long", year: "numeric" });

function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const on = () => setM(window.innerWidth <= 768);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return m;
}

const tag = {
  position: "absolute", left: 8, bottom: 8, padding: "3px 8px", borderRadius: 2,
  background: "rgba(11,11,12,0.6)", color: "#fff", fontSize: 10, letterSpacing: "0.08em",
  textTransform: "uppercase", fontFamily: FONT, fontWeight: 500, pointerEvents: "none",
};

function Par({ par, alto }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 4, minWidth: 0 }}>
      {[["Antes", par.antes], ["Después", par.despues]].map(([label, src]) => (
        <div key={label} style={{ position: "relative", height: alto, overflow: "hidden", borderRadius: 6, background: "#e6e6e6" }}>
          <img src={src} alt={`${label} — ${par.vista}`} loading="lazy" decoding="async"
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block" }} />
          <span style={tag}>{label}</span>
        </div>
      ))}
    </div>
  );
}

export function Tarjeta({ caso, onOpen, mobile }) {
  const [hover, setHover] = useState(false);
  return (
    <button type="button" onClick={onOpen} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      aria-label={`Ver caso: ${caso.titulo}`}
      style={{ all: "unset", cursor: "pointer", display: "block", width: "100%", minWidth: 0, boxSizing: "border-box", textAlign: "left", WebkitTapHighlightColor: "transparent" }}>
      <div style={{ transform: hover ? "scale(0.995)" : "none", opacity: hover ? 0.92 : 1, transition: "transform .3s cubic-bezier(.23,1,.32,1), opacity .3s" }}>
        <Par par={caso.pares[0]} alto={mobile ? 300 : 460} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, paddingTop: 14, fontFamily: FONT }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: mobile ? 16 : 15, fontWeight: 600, color: INK, textTransform: "uppercase", letterSpacing: "0.01em", lineHeight: 1.3 }}>{caso.titulo}</div>
          <div style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>{caso.datos.join(" · ")}</div>
        </div>
        <span style={{ ...linkSx, borderBottom: `1px solid ${hover ? CELESTE : "transparent"}`, transition: "border-color .2s" }}>
          Ver caso
        </span>
      </div>
    </button>
  );
}

export function Detalle({ caso, onClose, mobile }) {
  const reduce = useReducedMotion();
  const closeRef = useRef(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__lenis?.stop?.();
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.__lenis?.start?.();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div role="dialog" aria-modal="true" aria-labelledby="caso-titulo"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2 }} onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(8,10,14,0.55)", backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: mobile ? 10 : 40 }}>
      <motion.div onClick={(e) => e.stopPropagation()} data-lenis-prevent
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.99, transition: { duration: 0.15 } }}
        transition={{ duration: 0.22, ease: EASE }}
        style={{ width: "min(1180px, 100%)", maxHeight: "100%", overflowY: "auto", overscrollBehavior: "contain",
          background: "#F7F7F5", borderRadius: 4, fontFamily: FONT, color: INK, textAlign: "left",
          display: "grid", gridTemplateColumns: mobile ? "minmax(0,1fr)" : "minmax(0,1.45fr) minmax(0,1fr)" }}>
        {mobile && (
          /* En teléfono la descripción queda debajo de las fotos: el cierre se fija arriba para no tener que buscarlo. */
          <div style={{ position: "sticky", top: 0, height: 0, zIndex: 2 }}>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Cerrar"
              style={{ all: "unset", cursor: "pointer", position: "absolute", top: 16, right: 16, width: 40, height: 40, display: "grid", placeItems: "center",
                borderRadius: 2, background: "rgba(247,247,245,0.92)", fontSize: 22, lineHeight: 1, color: INK, WebkitTapHighlightColor: "transparent" }}>
              ×
            </button>
          </div>
        )}
        <div style={{ padding: mobile ? 10 : 16, display: "grid", gap: 16, alignContent: "start" }}>
          {caso.pares.map((p) => (
            <div key={p.vista}>
              <Par par={p} alto={mobile ? 280 : 470} />
              <div style={{ fontSize: 11, color: MUTED, marginTop: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>{p.vista}</div>
            </div>
          ))}
        </div>
        <div style={{ padding: mobile ? "8px 18px 24px" : "28px 32px 32px 16px", position: mobile ? "static" : "sticky", top: 0, alignSelf: "start" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 12, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em" }}>{caso.categoria}</span>
            {!mobile && (
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Cerrar"
                style={{ all: "unset", cursor: "pointer", width: 40, height: 40, display: "grid", placeItems: "center", marginRight: -10, fontSize: 22, lineHeight: 1, color: INK }}>
                ×
              </button>
            )}
          </div>
          <h2 id="caso-titulo" style={{ fontSize: mobile ? 22 : 26, fontWeight: 600, lineHeight: 1.15, margin: "8px 0 0", textTransform: "uppercase", letterSpacing: "-0.01em" }}>
            {caso.titulo}
          </h2>
          <div style={{ fontSize: 13, color: MUTED, marginTop: 8 }}>{fmtFecha(caso.fecha)}</div>
          <div className="gr-tags" style={{ marginTop: 16 }}>
            {caso.datos.map((d) => <span key={d} className="gr-tag">{d}</span>)}
          </div>
          <div style={{ marginTop: 22, display: "grid", gap: 12, fontSize: 14, lineHeight: 1.6, color: "rgba(11,11,12,0.82)", textWrap: "pretty" }}>
            {caso.texto.map((t, i) => <p key={i} style={{ margin: 0 }}>{t}</p>)}
          </div>
          <div style={{ marginTop: 24, paddingTop: 16, borderTop: `1px solid ${LINE}`, fontSize: 11.5, lineHeight: 1.5, color: MUTED }}>
            Paciente real. Imágenes compartidas con consentimiento informado. Los resultados pueden variar según la anatomía y características individuales de cada paciente.
          </div>
          <a href={caso.url} target="_blank" rel="noopener noreferrer" className="gr-arrow-link" style={{ marginTop: 18 }}>
            Ver publicación en Instagram
            <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M2 8L8 2M3.25 2H8v4.75" stroke="currentColor" strokeWidth="1.3" strokeLinecap="square" />
            </svg>
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function CasosInstagram() {
  const motionRef = useEditorialMotion({ intro: ":scope > header", blocks: "[data-case-card]" });
  const mobile = useIsMobile();
  const [abierto, setAbierto] = useState(null);
  const caso = casosInstagram.find((c) => c.slug === abierto);
  const cerrar = useCallback(() => setAbierto(null), []);

  return (
    <section ref={motionRef} style={{ padding: mobile ? "75px 20px 40px" : "100px var(--page-x) 60px", maxWidth: 1920, margin: "0 auto", fontFamily: FONT }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 20, marginBottom: mobile ? 32 : 56 }}>
        <h1 style={{ margin: 0, fontSize: mobile ? 24 : 20, fontWeight: 600, textTransform: "uppercase", color: INK }}>Casos recientes</h1>
        <span style={{ fontSize: mobile ? 14 : 20, fontWeight: 600, color: "#9CA3AF" }}>{String(casosInstagram.length).padStart(2, "0")}</span>
      </header>
      <div style={{ display: "grid", gridTemplateColumns: mobile ? "minmax(0,1fr)" : "repeat(12, minmax(0,1fr))", columnGap: 20, rowGap: mobile ? 40 : 56 }}>
        {casosInstagram.map((c) => (
          <div data-case-card="" key={c.slug} style={{ gridColumn: mobile ? "auto" : "span 6", minWidth: 0 }}>
            <Tarjeta caso={c} mobile={mobile} onOpen={() => setAbierto(c.slug)} />
          </div>
        ))}
      </div>
      <AnimatePresence>{caso && <Detalle key={caso.slug} caso={caso} mobile={mobile} onClose={cerrar} />}</AnimatePresence>
    </section>
  );
}

/* Casos reales dentro de una página de procedimiento: mismas tarjetas y ventana de detalle. */
export function CasosProcedimiento({ slugs = [], titulo = "Casos reales" }) {
  const mobile = useIsMobile();
  const [abierto, setAbierto] = useState(null);
  const cerrar = useCallback(() => setAbierto(null), []);
  const lista = slugs.map((s) => casosInstagram.find((c) => c.slug === s)).filter(Boolean);
  if (!lista.length) return null;
  const caso = lista.find((c) => c.slug === abierto);
  return (
    <section style={{ padding: mobile ? "56px 20px" : "96px var(--page-x)", background: "#FAFFFF", fontFamily: FONT, textAlign: "left" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 20, marginBottom: mobile ? 28 : 44 }}>
        <h2 style={{ margin: 0, fontSize: mobile ? 18 : 20, fontWeight: 600, textTransform: "uppercase", color: INK }}>{titulo}</h2>
        {/* teléfono: "Ver todo" corto y en una línea (el largo se partía en dos con la rayita rota) */}
        <a href="/resultados" style={{ ...linkSx, flexShrink: 0, lineHeight: 1.3, textDecoration: "none" }}>
          {mobile ? "Ver todo" : "Ver todos los resultados"}
        </a>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: mobile ? "minmax(0,1fr)" : `repeat(${Math.min(lista.length, 3)}, minmax(0, 1fr))`, gap: mobile ? 36 : 20 }}>
        {lista.map((c) => <Tarjeta key={c.slug} caso={c} mobile={mobile} onOpen={() => setAbierto(c.slug)} />)}
      </div>
      <AnimatePresence>{caso && <Detalle key={caso.slug} caso={caso} mobile={mobile} onClose={cerrar} />}</AnimatePresence>
    </section>
  );
}
