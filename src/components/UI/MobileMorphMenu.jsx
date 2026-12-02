import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import './MobileMorphMenu.css';

/* Menú móvil que se transforma desde el botón "Menú" (arriba a la derecha) en una
   tarjeta. Queda siempre montado y anima entre dos estados (píldora ⇄ tarjeta) con
   springs: si se toca cerrar y enseguida Menú, revierte desde donde está, sin saltos.
   Al cerrar, la tarjeta vuelve al botón y se disuelve antes de llegar: no queda
   ninguna píldora colgando, el "Menú" real del header aparece debajo. */

const EASE_OUT = [0.23, 1, 0.32, 1];
const OPEN_SPRING = { type: 'spring', stiffness: 380, damping: 34, mass: 0.9 };
const CLOSE_SPRING = { type: 'spring', stiffness: 520, damping: 48, mass: 0.9 };

export default function MobileMorphMenu({ open, origin, links, subLinks, onClose, onNavigate }) {
  const reduce = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const [contentH, setContentH] = useState(372);
  const [width, setWidth] = useState(() => Math.min(window.innerWidth - 16, 560));
  const innerRef = useRef(null);
  const closeRef = useRef(null);

  /* La altura de la tarjeta sigue a la del contenido (p. ej. al desplegar Procedimientos).
     El contenido se escala con transform, que no afecta offsetHeight. */
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return undefined;
    const update = () => setContentH(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => setWidth(Math.min(window.innerWidth - 16, 560));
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

  const pill = {
    top: origin.top,
    right: origin.right,
    width: origin.width,
    height: origin.height,
    borderRadius: origin.height / 2,
  };

  const card = {
    open: {
      top: 8,
      right: 8,
      width,
      height: contentH,
      borderRadius: 4,
      opacity: 1,
      transition: reduce
        ? { duration: 0.18 }
        : { ...OPEN_SPRING, opacity: { duration: 0.12, ease: 'easeOut' } },
    },
    closed: {
      ...pill,
      opacity: 0,
      transition: reduce
        ? { duration: 0.14 }
        : /* se apaga en el último tramo del viaje: llega al botón ya invisible */
          { ...CLOSE_SPRING, opacity: { duration: 0.16, delay: 0.12, ease: [0.4, 0, 1, 1] } },
    },
  };

  /* El contenido viaja con la tarjeta: crece desde la esquina del botón y, al cerrar,
     se encoge y desenfoca primero, para que la tarjeta se vea vacía al llegar. */
  const inner = {
    open: {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      transition: reduce
        ? { duration: 0.18 }
        : {
            opacity: { duration: 0.22, delay: 0.06, ease: 'easeOut' },
            scale: { ...OPEN_SPRING },
            filter: { duration: 0.24, delay: 0.04, ease: 'easeOut' },
            staggerChildren: 0.035,
            delayChildren: 0.08,
          },
    },
    closed: {
      opacity: 0,
      scale: reduce ? 1 : 0.92,
      filter: reduce ? 'blur(0px)' : 'blur(3px)',
      transition: { duration: 0.14, ease: 'easeOut', staggerChildren: 0 },
    },
  };

  const item = {
    open: { opacity: 1, y: 0, transition: { duration: 0.34, ease: EASE_OUT } },
    closed: { opacity: 0, y: reduce ? 0 : 10, transition: { duration: 0 } },
  };

  const state = open ? 'open' : 'closed';

  return (
    <>
      <motion.div
        className="mm-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: open ? 0.26 : 0.32, ease: 'easeOut' }}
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
        variants={card}
        style={{ pointerEvents: open ? 'auto' : 'none' }}
      >
        <motion.div
          className="mm-inner"
          ref={innerRef}
          style={{ width, transformOrigin: `${width - origin.right + 8 - origin.width / 2}px ${origin.top - 8 + origin.height / 2}px` }}
          variants={inner}
        >
          <motion.div className="mm-head" variants={item}>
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
                <motion.div key={link.name} variants={item}>
                  <button
                    type="button"
                    className="mm-row"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((v) => !v)}
                  >
                    <span>{link.name}</span>
                    <motion.span
                      className="mm-chev"
                      animate={{ rotate: expanded ? 90 : 0 }}
                      transition={{ duration: 0.3, ease: EASE_OUT }}
                    >
                      <ChevronRight size={18} strokeWidth={2} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        className="mm-sub"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: EASE_OUT }}
                      >
                        {subLinks.map((sub) => (
                          <Link key={sub.path} to={sub.path} onClick={onNavigate}>
                            {sub.name}
                          </Link>
                        ))}
                        <Link to="/procedimientos" className="mm-sub-all" onClick={onNavigate}>
                          Ver todos
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.div key={link.name} variants={item}>
                  <Link to={link.path} className="mm-row" onClick={onNavigate}>
                    <span>{link.name}</span>
                  </Link>
                </motion.div>
              ),
            )}
          </nav>

          <motion.div className="mm-divider" variants={item} />

          <motion.div className="mm-actions" variants={item}>
            <a className="mm-btn mm-btn-ghost" href="https://wa.me/59892566656" target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <Link className="mm-btn mm-btn-primary" to="/contacto" onClick={onNavigate}>
              Agendar consulta
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
}
