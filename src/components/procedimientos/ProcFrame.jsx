import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { phoneBtn, phoneBtnPrimary } from "../UI/phoneButtons";
import { procedimientoPath } from "../../data/procedimientos";
import "../../pages/ProcedimientosEditorial.css";
import "./ProcFrame.css";

/* Frame de un procedimiento (home y página de Procedimientos): imagen + texto.
   Texto en Poppins: rótulo chico, título liviano, una línea de bajada, tres datos que responden
   las preguntas de siempre (duración, reposo, simulación) y dos acciones con los botones del
   sitio: primario azul "Ver procedimiento" y secundario "Consultar" (WhatsApp con el procedimiento
   ya escrito: es el canal por el que llegan las consultas). */

const WA = "https://wa.me/59892566656";

const btnSecondary = {
  ...phoneBtn,
  color: "#17191e",
  backgroundColor: "#fff",
  boxShadow: "0 0 0 1px rgba(11, 11, 15, 0.06), 0 1px 2px rgba(11, 11, 15, 0.06)",
  "&:hover": { backgroundColor: "#f7f8fa" },
};

/* variant="card": tarjeta vertical (imagen arriba, texto abajo) para la grilla de 2 por fila de la
   home. Sin botones: "Ver procedimiento" como rótulo en mayúscula al pie y toda la tarjeta es link. */
export default function ProcFrame({ item, index, flip = false, featured = false, variant = "row", cta = "Ver procedimiento", imgStyle, children, after }) {
  const card = variant === "card";
  const to = procedimientoPath(item.id);
  const wa = `${WA}?text=${encodeURIComponent(`Hola, quiero consultar por ${item.title.toLowerCase()}.`)}`;
  return (
    <section className={`pe-frame pf${card ? " pf--card" : ""}${flip && !card ? " pe-frame--flip" : ""}${featured ? " pe-frame--featured" : ""}`}>
      <Link className="pe-frame__image" to={to} tabIndex={-1} aria-hidden="true">
        <img src={item.image} alt="" loading="lazy" decoding="async" style={{ objectPosition: item.objectPosition || "center", ...imgStyle }} />
      </Link>
      <div className="pe-frame__text">
        {/* pf-main / pf-side: en la tarjeta ancha (≥1200px) los datos y el link pasan a una columna a la
            derecha; en el resto son display: contents y el texto queda en una sola columna */}
        <div className="pf-main">
          <div className="pf-meta">
            <span>{String(index).padStart(2, "0")}</span>
            <span>{item.tag}</span>
          </div>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </div>
        <div className="pf-side">
          {item.facts && (
            <dl className="pf-facts">
              {item.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {children}
          {card ? (
            <Link className="pf-link" to={to}>
              {cta} <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          ) : (
            <div className="pf-actions">
              <Box component={Link} to={to} sx={phoneBtnPrimary}>{cta}</Box>
              <Box component="a" href={wa} target="_blank" rel="noopener noreferrer" sx={btnSecondary}>Consultar</Box>
            </div>
          )}
        </div>
      </div>
      {after}
    </section>
  );
}
