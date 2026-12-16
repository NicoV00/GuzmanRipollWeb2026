import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import './MobileMorphMenu.css';
import { WHATSAPP_HREF } from "../../lib/contacto";
import { procedimientoPath } from "../../data/procedimientos";

/* Menú móvil: panel desplegable que sale del botón "Menú" (arriba a la derecha).
   Motion según la filosofía de Emil Kowalski (skill animate):
   - Se abre unas pocas veces por visita → animación estándar. Propósito: continuidad espacial
     (el panel nace del botón que tocaste) e indicar estado (Procedimientos abierto/cerrado).
   - Solo transform + opacity en el panel (nada de animar ancho/alto: era lo que lo hacía pesado).
     El panel mide lo que mide su contenido; al desplegar Procedimientos solo anima la altura
     de esa lista (acordeón) y el panel la acompaña solo, sin saltos.
   - Curva ease-out fuerte, 220ms al abrir y 150ms al cerrar (las salidas más rápidas).
   - Las filas entran escalonadas (40ms) y al cerrar se va todo junto. */

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function MobileMorphMenu({ open, origin, links, subLinks, onClose, onNavigate }) {
  const reduce = useReducedMotion();
  const isMia = useLocation().pathname.startsWith(procedimientoPath("01f")); // en Mia el botón principal va en rosa
  const [expanded, setExpanded] = useState(false);
  const [vw, setVw] = useState(() => window.innerWidth);
  const closeRef = useRef(null);

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    setExpanded(false);
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // transform-origin en el botón "Menú": el panel crece desde ahí (panel: left/right 8px, top 8px)
  const panelW = vw - 16;
  const originX = Math.max(0, panelW - (origin.right - 8) - origin.width / 2);
  const originY = Math.max(0, origin.top - 8 + origin.height / 2);

  const panel = {
    open: {
      opacity: 1,
      transform: 'translateY(0px) scale(1)',
      visibility: 'visible',
      transition: reduce
        ? { duration: 0.16, ease: 'easeOut' }
        : { duration: 0.22, ease: EASE_OUT, staggerChildren: 0.04, delayChildren: 0.03 },
    },
    closed: {
      opacity: 0,
      transform: reduce ? 'translateY(0px) scale(1)' : 'translateY(-6px) scale(0.96)',
      transition: { duration: 0.15, ease: EASE_OUT },
      transitionEnd: { visibility: 'hidden' },
    },
  };

  const row = {
    open: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.24, ease: EASE_OUT } },
    closed: { opacity: 0, transform: reduce ? 'translateY(0px)' : 'translateY(6px)', transition: { duration: 0 } },
  };

  const sub = {
    open: {
      height: 'auto',
      opacity: 1,
      transition: reduce
        ? { duration: 0.16 }
        : { height: { duration: 0.22, ease: EASE_OUT }, opacity: { duration: 0.18, ease: EASE_OUT }, staggerChildren: 0.03, delayChildren: 0.04 },
    },
    closed: {
      height: 0,
      opacity: 0,
      transition: { height: { duration: 0.18, ease: EASE_OUT }, opacity: { duration: 0.12, ease: EASE_OUT } },
    },
  };
  const subItem = {
    open: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.2, ease: EASE_OUT } },
    closed: { opacity: 0, transform: reduce ? 'translateY(0px)' : 'translateY(4px)', transition: { duration: 0.1 } },
  };

  const state = open ? 'open' : 'closed';

  return (
    <>
      <motion.div
        className="mm-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: open ? 0.2 : 0.15, ease: EASE_OUT }}
        style={{ pointerEvents: open ? 'auto' : 'none' }}
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        className="mm-card"
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        aria-hidden={!open}
        inert={!open}
        initial="closed"
        animate={state}
        variants={panel}
        style={{ pointerEvents: open ? 'auto' : 'none', transformOrigin: `${originX}px ${originY}px` }}
      >
        <div className="mm-inner">
          <motion.div className="mm-head" variants={row}>
            <Link to="/" className="mm-logo" onClick={onNavigate} aria-label="Inicio">
              <img src="/images/GR_9_Isologo_Blanco.png" alt="Guzmán Ripoll" />
            </Link>
            <button ref={closeRef} type="button" className="mm-close" onClick={onClose} aria-label="Cerrar menú">
              <X size={20} strokeWidth={2.1} />
            </button>
          </motion.div>

          <nav className="mm-list" aria-label="Principal">
            {links.map((link) =>
              link.name === 'Procedimientos' ? (
                <motion.div key={link.name} variants={row}>
                  <button
                    type="button"
                    className="mm-row"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((v) => !v)}
                  >
                    <span>{link.name}</span>
                    <motion.span
                      className="mm-chev"
                      initial={false}
                      animate={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)' }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                    >
                      <ChevronRight size={18} strokeWidth={2} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        className="mm-sub"
                        key="sub"
                        variants={sub}
                        initial="closed"
                        animate="open"
                        exit="closed"
                        style={{ overflow: 'hidden' }}
                      >
                        {subLinks.map((s) => (
                          <motion.div key={s.path} variants={subItem}>
                            <Link to={s.path} onClick={onNavigate}>{s.name}</Link>
                          </motion.div>
                        ))}
                        <motion.div variants={subItem}>
                          <Link to="/procedimientos" className="mm-sub-all" onClick={onNavigate}>Ver todos</Link>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.div key={link.name} variants={row}>
                  <Link to={link.path} className="mm-row" onClick={onNavigate}>
                    <span>{link.name}</span>
                  </Link>
                </motion.div>
              ),
            )}
          </nav>

          <motion.div className="mm-divider" variants={row} />

          <motion.div className="mm-actions" variants={row}>
            <a className="mm-btn mm-btn-ghost" href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <Link className={"mm-btn mm-btn-primary" + (isMia ? " mm-btn-primary--mia" : "")} to="/contacto" onClick={onNavigate}>
              Agendar consulta
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
