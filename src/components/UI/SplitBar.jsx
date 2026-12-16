import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { procedimientoPath } from "../../data/procedimientos";
import { WHATSAPP_HREF, whatsappHref } from "../../lib/contacto";
import "./SplitBar.css";

/* Barra fija de abajo en teléfono y tablet (prueba): dos botones pegados, recta en la unión y con
   esquinas suaves (10px) solo en las puntas. Reemplaza a la barra de vidrio
   (ContactFloatingBar), que se puede volver a ver con ?bar=glass.
   Los botones cambian para no llevar nunca a la página en la que ya estás. */
export default function SplitBar() {
  const pathname = useLocation().pathname.replace(/(.)\/$/, "$1"); // sin barra final
  const [visible, setVisible] = useState(false);
  const isContacto = pathname === "/contacto";
  const isMia = pathname === procedimientoPath("01f");

  useEffect(() => {
    const check = () => {
      const footer = document.querySelector("footer");
      const past = isContacto || window.scrollY > 100;
      setVisible(past && (!footer || footer.getBoundingClientRect().top >= window.innerHeight));
    };
    const t = setTimeout(check, 100);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { clearTimeout(t); window.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, [isContacto, pathname]);

  const tab = visible ? 0 : -1;
  const second = pathname === "/procedimientos" ? ["/resultados", "Ver resultados"] : ["/procedimientos", "Ver procedimientos"];

  return (
    <nav className={"split-bar" + (visible ? " is-visible" : "") + (isMia ? " split-bar--mia" : "")} aria-label="Accesos rápidos" aria-hidden={!visible}>
      {isContacto || isMia ? (
        <a className="split-bar__btn split-bar__btn--main" href={isMia ? whatsappHref("Mia Femtech") : WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" tabIndex={tab}>
          {isMia ? "Agendar consulta" : "WhatsApp"}
        </a>
      ) : (
        <Link className="split-bar__btn split-bar__btn--main" to="/contacto" tabIndex={tab}>Agendar consulta</Link>
      )}
      <Link className="split-bar__btn" to={second[0]} tabIndex={tab}>{second[1]}</Link>
    </nav>
  );
}
