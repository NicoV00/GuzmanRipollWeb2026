import { useLayoutEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { procedimientoPath } from "../../data/procedimientos";
import "./AnnouncementBar.css";

/* Barra rosa de anuncio arriba de toda la web (como la de spring.tech): se va con el scroll y el
   menú sube a ocupar su lugar (.site-nav es sticky). No aparece en la propia página de Mia.
   Su alto queda en --bar-h para que las pantallas completas (hero de la home, Contacto) lo descuenten.
   Si la cierran, no vuelve a aparecer en esa visita. */
const KEY = "gr-mia-bar";
const wasClosed = () => { try { return sessionStorage.getItem(KEY) === "off"; } catch { return false; } };

export default function AnnouncementBar({ pathname }) {
  const [closed, setClosed] = useState(wasClosed);
  const show = !closed && pathname !== procedimientoPath("01f");
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("has-announcement", show);
    return () => document.documentElement.classList.remove("has-announcement");
  }, [show]);
  if (!show) return null;
  const close = () => { setClosed(true); try { sessionStorage.setItem(KEY, "off"); } catch { /* sin storage: se cierra igual */ } };
  return (
    <aside className="ann" aria-label="Novedad">
      <Link className="ann__link" to={procedimientoPath("01f")}>
        <span>Nuevo en Uruguay: Mia Femtech®<span className="ann__more">, armonización mamaria mínimamente invasiva</span></span>{/* A CONFIRMAR: únicos en Uruguay */}
        <span className="ann__cta">Conocer Mia <ArrowRight size={15} strokeWidth={2} aria-hidden="true" /></span>
      </Link>
      <button className="ann__close" type="button" onClick={close} aria-label="Cerrar aviso"><X size={16} strokeWidth={2} aria-hidden="true" /></button>
    </aside>
  );
}
