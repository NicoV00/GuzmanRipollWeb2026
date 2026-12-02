// Guía del paciente (/preguntas): respuestas cortas, que se entienden solas, agrupadas por la
// decisión que está tomando la paciente. Alimentan la página, el schema FAQPage (src/seo/seo.js)
// y el HTML prerenderizado que leen Google y los asistentes de IA.
//
// pendiente: true → texto nuevo sobre precios o temas clínicos. Se muestra con la marca
// "PENDIENTE DE APROBACIÓN DEL DR.", no entra en el schema FAQPage y, mientras quede alguno,
// la página sale con noindex y fuera del sitemap. Cuando el Dr. lo apruebe (o lo corrija),
// se borra `pendiente: true`. Los corchetes [ ] marcan datos que faltan completar.
//
// Lo que no tiene `pendiente` sale de textos que ya están publicados en el sitio
// (FAQ de la home, bio del Dr. y fichas de los procedimientos visibles).
import { faqItems } from "./faq.js"
import { procedimientosData } from "./procedimientos.js"

export const PENDIENTE_LABEL = "PENDIENTE DE APROBACIÓN DEL DR."

const faq = (id) => faqItems.find((f) => f.id === id)?.answer || ""
const proc = (n) => procedimientosData[n]

const NOMBRE_CON_ARTICULO = {
  "01": "de la cirugía mamaria",
  "02": "de la lipoescultura VASER",
  "04": "de la abdominoplastia",
  "06": "de los tratamientos no invasivos",
}

// Recuperación de los procedimientos publicados, con los mismos datos de su ficha
const recuperacion = ["01", "02", "04", "06"]
  .map(proc)
  .filter(Boolean)
  .filter((p) => p.recuperacion)
  .map((p) => ({
    q: `¿Cuánto dura la recuperación ${NOMBRE_CON_ARTICULO[p.number] || `de ${p.title}`}?`,
    a: [
      p.recuperacion,
      p.specs?.duracion && p.specs?.anestesia
        ? `El procedimiento dura ${p.specs.duracion.toLowerCase()} y la anestesia es ${p.specs.anestesia.toLowerCase()}.`
        : "",
    ].filter(Boolean).join(" "),
    procedimiento: p.number,
  }))

export const preguntasGrupos = [
  {
    id: "precio",
    title: "Precio y formas de pago",
    items: [
      {
        q: "¿Cuánto cuesta la consulta con el Dr. Guzmán Ripoll?",
        a: "La primera consulta tiene un valor de [completar]. [Aclarar si ese valor se descuenta de la cirugía si la paciente decide operarse.] Se agenda por WhatsApp al +598 92 566 656 o desde el formulario de contacto.",
        pendiente: true,
      },
      {
        q: "¿Cuánto cuesta una cirugía plástica en Punta del Este?",
        a: "El presupuesto depende del procedimiento, la técnica, el tiempo de block quirúrgico, la anestesia, los implantes cuando se usan y la internación. Por eso se entrega por escrito después de la consulta, cuando el Dr. Guzmán Ripoll define qué está indicado para cada paciente. [Si el Dr. aprueba publicarlo, agregar un rango orientativo por procedimiento.]",
        pendiente: true,
      },
      {
        q: "¿Hay financiación o formas de pago en cuotas?",
        a: "Sí, hay distintas opciones de pago y financiación. [Completar: medios de pago aceptados, cuotas con tarjeta y si hay financiación propia.] Los detalles se explican junto con el presupuesto.",
        pendiente: true,
      },
    ],
  },
  {
    id: "consulta",
    title: "La primera consulta",
    items: [
      {
        q: "¿Cómo agendo una consulta?",
        a: "Por WhatsApp al +598 92 566 656 o desde el formulario de contacto de la web. El equipo de la clínica te responde para coordinar día y hora en Clínica Select, Punta del Este.",
      },
      {
        q: "¿Qué pasa en la primera consulta?",
        a: faq(1),
      },
      {
        q: "¿Puedo ver cómo quedaría antes de operarme?",
        a: "En el aumento mamario, sí: en la consulta el Dr. Guzmán Ripoll usa la simulación 3D Crisalix, que permite ver una proyección del resultado con distintos volúmenes de implante antes de decidir.",
      },
    ],
  },
  {
    id: "recuperacion",
    title: "Recuperación y tiempos",
    items: recuperacion,
  },
  {
    id: "seguridad",
    title: "Seguridad y formación del Dr.",
    items: [
      {
        q: "¿Qué formación tiene el Dr. Guzmán Ripoll?",
        a: "Es Doctor en Medicina (CLAEH, Uruguay), Especialista en Cirugía Plástica, Reparadora y Estética (Universidad de la República, Uruguay) y tiene una Maestría en Cirugía Mamaria, Reconstructiva y Estética (Universitat de Barcelona). Integra la Sociedad de Cirugía Plástica, Reparadora y Estética del Uruguay (SCPREU) y la Asociación Latinoamericana de Microcirugía (ALAM).",
      },
      {
        q: "¿Dónde se hacen las cirugías?",
        a: "Las consultas son en Clínica Select (Av. Franklin Delano Roosevelt esq. Mónaco, Punta del Este) y las cirugías se hacen en block quirúrgico habilitado.",
      },
      {
        q: "¿Qué seguimiento hay después de la cirugía?",
        a: faq(6),
      },
      {
        q: "¿Cuáles son los riesgos y cómo se minimizan?",
        a: faq(7),
      },
    ],
  },
  {
    id: "tecnologia",
    title: "Tecnología",
    items: [
      {
        q: "¿Qué es la lipoescultura VASER y en qué se diferencia de una liposucción tradicional?",
        a: "VASER usa energía de ultrasonido para emulsionar la grasa antes de aspirarla. Eso permite trabajar con más precisión, cuidar los tejidos que rodean la grasa y definir mejor el contorno que con una liposucción tradicional. El Dr. Guzmán Ripoll es el único especialista en Uruguay que utiliza VASER. [Revisar la comparación con la liposucción tradicional.]",
        pendiente: true,
      },
      {
        q: "¿Hay tratamientos sin cirugía?",
        a: proc("06")?.description || "Sí: radiofrecuencia INDIBA, Morpheus8 y láser DEKA DuoGlide, para reafirmar la piel y mejorar la flacidez sin cirugía.",
      },
    ],
  },
  {
    id: "implantes",
    title: "Implantes: recambio y explante",
    items: [
      {
        q: "¿Cada cuánto hay que cambiar los implantes mamarios?",
        a: "Los implantes no son de por vida. No tienen una fecha fija de recambio: se recomiendan controles periódicos y se cambian cuando aparece algún problema (por ejemplo, contractura capsular o rotura) o cuando la paciente quiere modificar el resultado. [Completar con el criterio del Dr. sobre controles y estudios.]",
        pendiente: true,
      },
      {
        q: "¿Qué es un explante mamario?",
        a: "Es la cirugía para retirar los implantes. Según el caso, puede incluir retirar la cápsula que se formó alrededor del implante y asociar una mastopexia para mejorar la forma de la mama sin implantes. [Revisar técnica y casos en que se indica.]",
        pendiente: true,
      },
      {
        q: "¿Recambio o explante: cómo se decide?",
        a: "Depende del motivo de la consulta, del estado de los implantes y de los tejidos, y de lo que la paciente quiere a futuro. En la consulta el Dr. Guzmán Ripoll evalúa el caso, puede pedir estudios de imagen y explica las opciones con sus ventajas y límites. [Revisar.]",
        pendiente: true,
      },
    ],
  },
  {
    id: "viaje",
    title: "Si venís de otra ciudad o de Argentina",
    items: [
      {
        q: "¿Me puedo operar en Punta del Este si vivo en Montevideo o en Argentina?",
        a: "Sí. [Completar: si la primera consulta puede ser virtual o tiene que ser presencial.] Después de la cirugía se indica quedarse [completar] días en la zona para los primeros controles, y el resto del seguimiento se coordina con la clínica.",
        pendiente: true,
      },
    ],
  },
]

export const preguntasTodas = preguntasGrupos.flatMap((g) => g.items)
export const preguntasAprobadas = preguntasTodas.filter((i) => !i.pendiente)

// Mientras quede algo pendiente, la página no se indexa ni sale en el sitemap.
export const PREGUNTAS_PUBLICADA = preguntasTodas.every((i) => !i.pendiente)
