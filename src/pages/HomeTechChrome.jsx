import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- motion se usa como <motion.x>, la regla no lo ve
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Facebook,
  Instagram,
  Linkedin,
} from "lucide-react";
import { procedimientoPath } from "../data/procedimientos";

/* Nav y footer propios de la home "look tech" (sistema accessgrid.com):
   barra blanca de 64px con hilo inferior que aparece al bajar, links de 14px con una
   pastilla gris que se desliza entre ellos, menú de procedimientos que cae con blur,
   y footer de columnas con hilos finos y la firma grande recortada abajo. */

const EASE = [0.23, 1, 0.32, 1];
const WHATSAPP = "https://wa.me/59892566656";

const PROCS = [
  {
    to: procedimientoPath("01"),
    name: "Cirugía mamaria",
    sub: "Aumento, mastopexia y reconstrucción",
  },
  {
    to: procedimientoPath("01a"),
    name: "Aumento mamario",
    sub: "Implantes de gel cohesivo",
  },
  {
    to: procedimientoPath("02"),
    name: "Lipoescultura VASER",
    sub: "Definición corporal de alta precisión",
  },
  {
    to: procedimientoPath("04"),
    name: "Abdominoplastia",
    sub: "Remodelación del abdomen",
  },
  {
    to: procedimientoPath("04a"),
    name: "Mommy makeover",
    sub: "Abdomen y mamas en un solo proceso",
  },
  {
    to: procedimientoPath("06"),
    name: "Tratamientos no invasivos",
    sub: "INDIBA & DEKA DuoGlide",
  },
];
const LINKS = [
  { to: "/clinica", label: "Clínica" },
  { to: "/procedimientos", label: "Procedimientos", menu: true },
  { to: "/resultados", label: "Resultados" },
  { to: "/contacto", label: "Contacto" },
];

const WhatsAppGlyph = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/* ───────── Nav ───────── */
export function TechNav() {
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState(null);
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const closeT = useRef(0);

  // hilo inferior al bajar; se esconde bajando y vuelve apenas se sube
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 480);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const showMenu = () => {
    clearTimeout(closeT.current);
    setMenu(true);
  };
  const hideMenu = () => {
    closeT.current = setTimeout(() => setMenu(false), 120);
  };

  return (
    <>
      <header
        className={`tn ${scrolled || open ? "tn--line" : ""} ${hidden && !open && !menu ? "tn--hide" : ""}`}
      >
        <div className="tn__bar">
          <Link
            to="/"
            className="tn__logo"
            aria-label="Dr. Guzmán Ripoll, inicio"
          >
            <img
              src="/images/GR_9_Isologo.png"
              alt=""
            />
          </Link>

          <nav
            className="tn__links"
            aria-label="Principal"
            onMouseLeave={() => setHover(null)}
          >
            {LINKS.map((l) => (
              <div
                key={l.to}
                className="tn__item"
                onMouseEnter={() => {
                  setHover(l.to);
                  if (l.menu) showMenu();
                }}
                onMouseLeave={() => l.menu && hideMenu()}
              >
                <Link
                  to={l.to}
                  className="tn__link"
                  aria-haspopup={l.menu || undefined}
                  aria-expanded={l.menu ? menu : undefined}
                  onFocus={() => l.menu && showMenu()}
                >
                  {hover === l.to && (
                    <motion.span
                      layoutId="tn-pill"
                      className="tn__pill"
                      transition={{
                        duration: reduce ? 0 : 0.25,
                        ease: [0.77, 0, 0.175, 1],
                      }}
                    />
                  )}
                  <span className="tn__label">{l.label}</span>
                  {l.menu && (
                    <ChevronDown
                      size={13}
                      strokeWidth={2}
                      className={`tn__caret ${menu ? "on" : ""}`}
                    />
                  )}
                </Link>
                {l.menu && (
                  <AnimatePresence>
                    {menu && (
                      <motion.div
                        className="tn__drop"
                        initial={{
                          opacity: 0,
                          y: -4,
                          scale: 0.98,
                          filter: "blur(4px)",
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          filter: "blur(0px)",
                        }}
                        exit={{
                          opacity: 0,
                          y: -2,
                          scale: 0.99,
                          filter: "blur(2px)",
                          transition: { duration: 0.14 },
                        }}
                        transition={{ duration: 0.22, ease: EASE }}
                        onMouseEnter={showMenu}
                        onMouseLeave={hideMenu}
                      >
                        {PROCS.map((p) => (
                          <Link
                            key={p.to}
                            to={p.to}
                            className="tn__dropItem"
                            onClick={() => setMenu(false)}
                          >
                            <span>{p.name}</span>
                            <small>{p.sub}</small>
                          </Link>
                        ))}
                        <Link
                          to="/procedimientos"
                          className="tn__dropAll"
                          onClick={() => setMenu(false)}
                        >
                          Ver todos los procedimientos{" "}
                          <ChevronRight size={13} strokeWidth={2} />
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </nav>

          <div className="tn__actions">
            <a
              className="tl-btn tl-btn--ghost tn__wa"
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppGlyph /> WhatsApp
            </a>
            <Link className="tl-btn tl-btn--primary tn__cta" to="/contacto">
              Agendar consulta
            </Link>
            <button
              type="button"
              className="tn__burger"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={open ? "on" : ""} />
              <span className={open ? "on" : ""} />
            </button>
          </div>
        </div>
      </header>

      {/* el panel va fuera del header: su backdrop-filter haría de contenedor del position:fixed */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="tn__sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="tl-wrap tn__sheetIn"
              initial="hidden"
              animate="shown"
              variants={{
                hidden: {},
                shown: {
                  transition: { delayChildren: 0.04, staggerChildren: 0.035 },
                },
              }}
            >
              {[
                ...LINKS.map((l) => ({ to: l.to, label: l.label })),
                ...PROCS.map((p) => ({ to: p.to, label: p.name, sub: true })),
              ].map((l) => (
                <motion.div
                  key={l.to}
                  variants={{
                    hidden: { opacity: 0, y: 6, filter: "blur(4px)" },
                    shown: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: { duration: 0.4, ease: EASE },
                    },
                  }}
                >
                  <Link
                    to={l.to}
                    className={`tn__sheetLink ${l.sub ? "tn__sheetLink--sub" : ""}`}
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                    <ChevronRight size={15} strokeWidth={1.8} />
                  </Link>
                </motion.div>
              ))}
              <motion.div
                className="tn__sheetCtas"
                variants={{
                  hidden: { opacity: 0, y: 6 },
                  shown: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease: EASE },
                  },
                }}
              >
                <Link
                  className="tl-btn tl-btn--primary"
                  to="/contacto"
                  onClick={() => setOpen(false)}
                >
                  Agendar consulta
                </Link>
                <a
                  className="tl-btn tl-btn--ghost"
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppGlyph /> WhatsApp
                </a>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────── Footer ───────── */
const FOOT_COLS = [
  {
    title: "Navegación",
    links: [
      { to: "/", label: "Inicio" },
      ...LINKS.map((l) => ({ to: l.to, label: l.label })),
    ],
  },
  {
    title: "Procedimientos",
    links: PROCS.map((p) => ({ to: p.to, label: p.name })),
  },
  {
    title: "Contacto",
    links: [
      {
        href: "https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica+Select+Av.+Roosevelt+Punta+del+Este",
        label: "Punta del Este, Uruguay",
      },
      { href: "tel:+59892566656", label: "+598 92 566 656" },
      { href: "mailto:info@guzmanripoll.com", label: "info@guzmanripoll.com" },
    ],
  },
];
const SOCIALS = [
  {
    href: "https://www.instagram.com/dr.guzmanripoll/",
    Icon: Instagram,
    label: "Instagram",
  },
  {
    href: "https://www.facebook.com/dr.guzmanripoll",
    Icon: Facebook,
    label: "Facebook",
  },
  {
    href: "https://www.linkedin.com/in/guzmanripoll/",
    Icon: Linkedin,
    label: "LinkedIn",
  },
  { href: WHATSAPP, Icon: WhatsAppGlyph, label: "WhatsApp" },
];

const FootLink = ({ to, href, children }) =>
  href ? (
    <a
      className="tf__link"
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ) : (
    <Link className="tf__link" to={to}>
      {children}
    </Link>
  );

export function TechFooter({ onShader = false } = {}) {
  const reduce = useReducedMotion();
  const markRef = useRef(null);
  const markIn = useInView(markRef, { once: true, margin: "0px 0px -10% 0px" });
  const word = "Guzmán Ripoll";

  return (
    <footer className={onShader ? "tf tf--shader" : "tf"}>
      <div className="tl-wrap">
        <div className="tf__cols">
          {FOOT_COLS.map((c) => (
            <div key={c.title} className="tf__col">
              <p className="tf__title">{c.title}</p>
              {c.links.map((l) => (
                <FootLink key={l.label} to={l.to} href={l.href}>
                  {l.label}
                </FootLink>
              ))}
            </div>
          ))}
          <div className="tf__col">
            <p className="tf__title">Redes</p>
            {SOCIALS.map((s) => (
              <FootLink key={s.label} href={s.href}>
                {s.label}
              </FootLink>
            ))}
          </div>
        </div>

        {/* firma con líneas de construcción: los hilos se trazan y las letras suben una a una */}
        <div className="tf__sig" ref={markRef} aria-hidden="true">
          {["h1", "h2", "h3", "v1", "v2", "v3", "v4"].map((k, i) => (
            <motion.i
              key={k}
              className={`tf__guide tf__guide--${k}`}
              initial={reduce ? false : { scaleX: k[0] === "h" ? 0 : 1, scaleY: k[0] === "v" ? 0 : 1 }}
              animate={markIn || reduce ? { scaleX: 1, scaleY: 1 } : undefined}
              transition={{ duration: 1.1, ease: EASE, delay: 0.05 * i }}
            />
          ))}
          <motion.img
            className="tf__iso"
            src="/images/GR_9_Isologo.png"
            alt=""
            initial={reduce ? false : { opacity: 0, filter: "blur(8px) grayscale(1)" }}
            animate={markIn || reduce ? { opacity: 0.16, filter: "blur(0px) grayscale(1)" } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
          />
          <span className="tf__word">
            {[...word].map((ch, i) => (
              <motion.span
                key={i}
                initial={reduce ? false : { y: "30%", opacity: 0, filter: "blur(8px)" }}
                animate={markIn || reduce ? { y: "0%", opacity: 1, filter: "blur(0px)" } : undefined}
                transition={{ duration: 0.9, ease: EASE, delay: 0.3 + 0.035 * i }}
              >
                {ch === " " ? " " : ch}
              </motion.span>
            ))}
          </span>
        </div>

        <div className="tf__bottom">
          <span>© {new Date().getFullYear()} Dr. Guzmán Ripoll</span>
          {/* un solo link legal; la política enlaza al detalle de procesamiento de datos */}
          <span className="tf__legal">
            <Link className="tf__link" to="/politica-privacidad">Datos y privacidad</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
