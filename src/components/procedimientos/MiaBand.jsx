import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { procedimientoPath } from "../../data/procedimientos";
import { whatsappHref } from "../../lib/contacto";
import MiaMark from "./MiaMark";
import "./MiaFemtech.css";

/* Corchete propio de Mia: una llave dibujada como el perfil de una mama (caída suave arriba,
   punta, curva más llena abajo). El de apertura es el mismo espejado (CSS). */
function Bracket({ open }) {
  return (
    <svg className={`mia-band__bracket${open ? " mia-band__bracket--open" : ""}`} viewBox="0 0 44 120" aria-hidden="true">
      <path d="M5 5C8 30 19 46 33 61C35 63 39 64 39 68C39 71 36 72 36 75C35 98 24 113 5 115" />
    </svg>
  );
}

/* Marca, llamada a la acci?n y correo.
   to="landing": el botón lleva a la página de Mia (en Procedimientos); si no, a WhatsApp. */

export default function MiaBand({ to }) {
  return (
    <section className="mia-band" aria-label="Mia Femtech">
      <div className="pe-wrap mia-band__inner">
        <span className="mia-band__mark"><MiaMark /></span>
        <div className="mia-band__mid">
          <Bracket open />
          <div className="mia-band__body">
          {to === "landing" ? (
            <>
              <p>Nuevo en Uruguay.<br />Un aumento sutil,<br />mínimamente invasivo.</p>
              <Link className="mia-btn mia-btn--pink" to={procedimientoPath("01f")}>Conocer Mia</Link>
            </>
          ) : (
            <>
              <p>¿Es para vos?<br />Lo vemos juntos en la consulta.</p>
              <a className="mia-btn mia-btn--pink" href={whatsappHref("Mia Femtech")} target="_blank" rel="noopener noreferrer">Agendar consulta</a>
            </>
          )}
          </div>
          <Bracket />
        </div>
        <a className="mia-band__mail" href="mailto:contacto@guzmanripoll.com?subject=Consulta%20desde%20la%20web%20-%20Mia%20Femtech">
          contacto@guzmanripoll.com
          <ArrowRight size="1.45em" strokeWidth={2.4} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
