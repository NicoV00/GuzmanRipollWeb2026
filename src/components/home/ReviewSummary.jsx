import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Star } from "lucide-react";
import { REVIEW_SOURCES } from "../../data/reviews";

/* Resumen de reputación: puntaje grande, estrellas que se llenan y total de reseñas por fuente.
   Ficha gris plana, como las cards de testimonio. Solo muestra fuentes con datos cargados. */
const EASE = [0.23, 1, 0.32, 1];
const fmt = (n) => n.toFixed(1).replace(".", ",");

function Stars({ value, delay }) {
  const reduce = useReducedMotion();
  return (
    <span style={{ display: "inline-flex", gap: 2 }} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} style={{ position: "relative", width: 16, height: 16 }}>
            <Star size={16} strokeWidth={0} fill="#D3D6DD" style={{ position: "absolute", inset: 0 }} />
            <motion.span
              style={{ position: "absolute", inset: 0, overflow: "hidden", width: `${fill * 100}%` }}
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, ease: EASE, delay: delay + i * 0.06 }}
            >
              <Star size={16} strokeWidth={0} fill="#f5b400" />
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export default function ReviewSummary() {
  const sources = REVIEW_SOURCES.filter((s) => s.rating != null);
  if (!sources.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
      {sources.map((s, i) => {
        const Tag = s.href ? "a" : "div";
        return (
          <Tag
            key={s.id}
            href={s.href || undefined}
            target={s.href ? "_blank" : undefined}
            rel={s.href ? "noopener noreferrer" : undefined}
            aria-label={`${fmt(s.rating)} de 5 en ${s.name}, ${s.count} reseñas`}
            style={{
              /* mismo gris frío que las cards de testimonio; sin sombra ni borde */
              display: "flex", alignItems: "center", gap: 16, padding: "12px 16px", borderRadius: 8,
              background: "linear-gradient(180deg, #F2F3F6 0%, #E9EBEF 100%)",
              textDecoration: "none", color: "#1c1c21", fontFamily: "Poppins, sans-serif",
            }}
          >
            <span style={{ fontSize: 30, lineHeight: 1, fontWeight: 500, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{fmt(s.rating)}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4, textAlign: "left" }}>
              <Stars value={s.rating} delay={0.2 + i * 0.15} />
              <span style={{ fontSize: 12, lineHeight: "16px", color: "#5d5e68" }}>
                {s.count} reseñas en <strong style={{ fontWeight: 500, color: "#1c1c21" }}>{s.name}</strong>
              </span>
            </span>
            {s.href && <ArrowUpRight size={14} color="#8b8c96" style={{ marginLeft: 2 }} />}
          </Tag>
        );
      })}
    </div>
  );
}
