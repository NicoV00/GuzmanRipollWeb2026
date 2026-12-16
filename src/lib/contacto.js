// Links de contacto con mensaje ya escrito: el que escribe por WhatsApp o mail desde la web
// llega con "desde la web" en el texto, así la clínica sabe de dónde vino y lo puede anotar
// en la planilla de consultas. GA4 cuenta los clics por separado (ver lib/ga4.js).
const WHATSAPP_NUMERO = '59892566656';
const EMAIL = 'info@guzmanripoll.com';

export const whatsappHref = (procedimiento) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
    procedimiento
      ? `Hola, les escribo desde la web. Quiero consultar por ${procedimiento}.`
      : 'Hola, les escribo desde la web. Quiero hacer una consulta.'
  )}`;

export const WHATSAPP_HREF = whatsappHref();

export const EMAIL_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Consulta desde la web')}&body=${encodeURIComponent('Hola, les escribo desde la web.\n\n')}`;
