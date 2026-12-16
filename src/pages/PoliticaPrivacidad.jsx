import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import Footer from "../components/UI/Footer";
import "./Legal.css";
import useSEO from "../hooks/useSEO";
import { PAGE_SEO } from "../seo/seo";

// Contenido básico de privacidad (Ley N° 18.331 de Protección de Datos Personales, Uruguay)
const secciones = [
  {
    titulo: "Introducción y responsable del tratamiento",
    parrafos: [
      "En la clínica del Dr. Guzmán Ripoll nos comprometemos a proteger la privacidad de nuestros pacientes y de quienes visitan este sitio web. La presente política describe qué datos personales recopilamos, con qué finalidad y cuáles son tus derechos, en conformidad con la Ley N° 18.331 de Protección de Datos Personales de la República Oriental del Uruguay.",
      "El responsable del tratamiento de los datos es el Dr. Guzmán Ripoll, con sede en Punta del Este, Uruguay. Podés contactarnos por cualquier consulta vinculada a esta política a info@guzmanripoll.com.",
    ],
  },
  {
    titulo: "Datos que recopilamos",
    parrafos: [
      "Recopilamos únicamente los datos que nos proporcionás de forma voluntaria al comunicarte con nosotros:",
    ],
    lista: [
      "Datos de contacto: nombre, teléfono y correo electrónico, cuando completás el formulario de contacto, agendás una consulta o nos escribís por WhatsApp.",
      "Información de la consulta: el procedimiento o tratamiento por el que consultás y los mensajes que nos envíes.",
      "Datos de navegación: información técnica básica (tipo de dispositivo, navegador y páginas visitadas) recopilada de forma anónima para mejorar el funcionamiento del sitio.",
    ],
  },
  {
    titulo: "Finalidad del tratamiento",
    parrafos: [
      "Utilizamos tus datos exclusivamente para:",
    ],
    lista: [
      "Responder tus consultas y coordinar citas médicas.",
      "Brindarte información sobre los procedimientos por los que consultaste.",
      "Realizar el seguimiento de tu atención cuando ya sos paciente.",
      "Mejorar la experiencia de uso y el contenido de nuestro sitio web.",
    ],
    cierre:
      "No utilizamos tus datos con fines publicitarios masivos ni los vendemos o cedemos a terceros con fines comerciales.",
  },
  {
    titulo: "Confidencialidad y datos de salud",
    parrafos: [
      "La información vinculada a tu salud que compartas durante una consulta está protegida por el secreto profesional médico y por la normativa sanitaria vigente. Solo el equipo de salud interviniente en tu atención accede a ella, y se conserva con las medidas de seguridad adecuadas.",
    ],
  },
  {
    titulo: "Imágenes de resultados de pacientes",
    parrafos: [
      "Las fotografías de resultados (antes y después) publicadas en la sección Resultados de este sitio se difunden con el consentimiento informado, expreso y por escrito de cada paciente, otorgado de forma libre y revocable. Las imágenes se publican preservando la identidad de la persona: no incluyen el rostro ni datos que permitan identificarla.",
      "Cualquier paciente puede revocar su consentimiento en cualquier momento escribiendo a info@guzmanripoll.com, en cuyo caso las imágenes serán retiradas del sitio a la brevedad. Estas fotografías tienen una finalidad exclusivamente informativa sobre los procedimientos realizados y no constituyen una garantía de resultados, que varían según cada paciente.",
    ],
  },
  {
    titulo: "Servicios de terceros",
    parrafos: [
      "Este sitio puede utilizar servicios de terceros para su funcionamiento, como plataformas de mensajería (WhatsApp), herramientas de medición de audiencia y servicios de alojamiento. Estos proveedores procesan datos según sus propias políticas de privacidad y solo en la medida necesaria para prestar el servicio.",
    ],
  },
  {
    titulo: "Cookies",
    parrafos: [
      "Utilizamos cookies técnicas necesarias para el funcionamiento del sitio y, eventualmente, cookies de analítica para conocer de forma agregada cómo se usa la web. Podés configurar tu navegador para bloquear o eliminar cookies en cualquier momento sin que ello afecte tu acceso al contenido.",
    ],
  },
  {
    titulo: "Tus derechos",
    parrafos: [
      "En cualquier momento podés ejercer los derechos de acceso, rectificación, actualización, inclusión o supresión de tus datos personales, previstos por la Ley N° 18.331. Para hacerlo, escribinos a info@guzmanripoll.com indicando tu solicitud, y la responderemos dentro de los plazos legales.",
      "También tenés derecho a presentar una consulta o denuncia ante la Unidad Reguladora y de Control de Datos Personales (URCDP) si considerás que el tratamiento de tus datos no se ajusta a la normativa.",
    ],
  },
  {
    titulo: "Seguridad y conservación",
    parrafos: [
      "Aplicamos medidas técnicas y organizativas razonables para proteger tus datos contra el acceso no autorizado, la pérdida o la alteración. Conservamos la información únicamente durante el tiempo necesario para las finalidades descritas o el que exija la normativa aplicable.",
    ],
  },
  {
    titulo: "Cambios en esta política",
    parrafos: [
      "Podemos actualizar esta política para reflejar cambios normativos o en nuestros servicios. La versión vigente estará siempre publicada en esta página, con su fecha de última actualización.",
    ],
  },
];

export default function PoliticaPrivacidad() {
  useSEO(PAGE_SEO["/politica-privacidad"]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // índice de la derecha: marca la sección que está leyendo (la última cuyo título ya pasó los 160px de arriba)
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const els = secciones.map((_, i) => document.getElementById(`seccion-${i + 1}`));
        let cur = 0;
        els.forEach((el, i) => { if (el && el.getBoundingClientRect().top < 160) cur = i; });
        // al final de la página, la última
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = els.length - 1;
        setActive(cur);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); };
  }, []);

  const goTo = (e, i) => {
    e.preventDefault();
    const el = document.getElementById(`seccion-${i + 1}`);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 140;
    if (window.__lenis?.scrollTo) window.__lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  /* Diseño de spring.tech/privacy: fondo gris, texto a 900px de ancho y a la derecha un índice
     blanco fijo que se pinta con el celeste de la marca en la sección que se está leyendo. */
  return (
    <>
      <main className="legal">
        <article className="legal__doc">
          <header className="legal__head">
            <img className="legal__mark" src="/images/GR_9_Isologo.png" alt="" aria-hidden="true" />
            <h1 className="legal__title">Política de privacidad</h1>
            <p className="legal__updated">Última actualización: julio 2026</p>
          </header>

          <div className="legal__body">
            {secciones.map((s, i) => (
              <section key={s.titulo} id={`seccion-${i + 1}`} className="legal__section">
                <h2>{i + 1}. {s.titulo}</h2>
                {s.parrafos.map((p, j) => <p key={j}>{p}</p>)}
                {s.lista && (
                  <ul className="legal__list">
                    {s.lista.map((item, j) => <li key={j}>{item}</li>)}
                  </ul>
                )}
                {s.cierre && <p>{s.cierre}</p>}
              </section>
            ))}

            {/* El footer tiene un solo link ("Datos y privacidad"): desde acá se llega al detalle */}
            <p>
              Detalle de cómo tratamos los datos de las consultas:{" "}
              <RouterLink to="/procesamiento-datos">Procesamiento de datos</RouterLink>.
            </p>
          </div>
        </article>

        <nav className="legal__toc" aria-label="Secciones">
          <ul>
            {secciones.map((s, i) => (
              <li key={s.titulo}>
                <a
                  href={`#seccion-${i + 1}`}
                  className="legal__tocItem"
                  data-active={active === i}
                  aria-current={active === i ? "true" : undefined}
                  onClick={(e) => goTo(e, i)}
                >
                  {s.titulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <Footer edgeColor="#E6E6E6" />
    </>
  );
}
