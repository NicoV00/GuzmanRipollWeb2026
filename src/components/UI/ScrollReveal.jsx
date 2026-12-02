import { motion, useReducedMotion } from "framer-motion";

/* Entrada al scrollear, la misma familia que el hero: sube 16px, se desenfoca 4px → 0, ease-out fuerte.
   Una sola vez; con prefers-reduced-motion queda solo el fundido. */
const EASE = [0.23, 1, 0.32, 1];

export default function ScrollReveal({ children, y = 16, delay = 0, amount = "-12% 0px" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: amount }}
      transition={{ duration: reduce ? 0.3 : 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}
