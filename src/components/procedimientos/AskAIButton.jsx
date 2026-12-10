import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import AskAI from "../home/AskAI";

/* Pill "Preguntale a tu IA" junto a "Cómo evaluamos tu caso" y "Consultar".
   Abre el bloque AskAI en una ventana centrada, en vez de dejarlo suelto al final de la página. */
export default function AskAIButton({ procedimiento, pillSx }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      btnRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button ref={btnRef} type="button" onClick={() => setOpen(true)} style={pillSx}>
        <Sparkles size={16} strokeWidth={1.75} aria-hidden="true" />
        Preguntale a tu IA
      </button>
      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div key="ia" role="dialog" aria-modal="true" aria-label="Preguntale a tu IA"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.2 }} onClick={() => setOpen(false)}
              style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(8,10,14,0.55)", backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
              <motion.div onClick={(e) => e.stopPropagation()} data-lenis-prevent
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.99, transition: { duration: 0.15 } }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                style={{ position: "relative", width: "min(560px, 100%)", maxHeight: "100%", overflowY: "auto",
                  background: "#FAFFFF", borderRadius: 4, padding: 8, textAlign: "left" }}>
                <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" autoFocus
                  style={{ position: "absolute", top: 6, right: 6, zIndex: 1, width: 40, height: 40, display: "grid", placeItems: "center",
                    border: 0, background: "transparent", cursor: "pointer", color: "#101a3b" }}>
                  <X size={18} strokeWidth={1.75} />
                </button>
                <AskAI procedimiento={procedimiento} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
