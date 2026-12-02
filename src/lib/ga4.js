// Google Analytics 4. Se activa solo si existe VITE_GA_MEASUREMENT_ID (ej. "G-XXXXXXXXXX");
// sin esa variable todas las funciones son no-op, así que dev y previews no ensucian los datos.
//
// - gtag.js se carga después del load + idle para no competir con el hero (LCP).
// - Es una SPA: el page_view automático está apagado y lo dispara useSEO al cambiar de ruta,
//   cuando el <title> ya es el de la página nueva.
// - Clicks de contacto (WhatsApp, teléfono, email, Instagram, Telegram) se registran con la página y el
//   lugar del sitio donde estaba el botón (cta_location) para marcarlos como eventos clave en GA4.
// - El formulario manda generate_lead con un lead_id que también queda guardado en Sanity: con ese id
//   (y el client_id de GA) se cruza cada consulta con su sesión en GA4.
import { getAttribution } from '../utils/trafficSource.js';

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
const enabled = typeof window !== 'undefined' && Boolean(GA_ID);

let lastTrackedPath = null;

function gtag() {
  window.dataLayer.push(arguments);
}

export function initAnalytics() {
  if (!enabled || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID, { send_page_view: false });

  // Primer contacto como propiedad de usuario: permite segmentar cualquier reporte por
  // "cómo nos conoció" aunque la conversión llegue en otra visita.
  const { first } = getAttribution();
  if (first) {
    gtag('set', 'user_properties', {
      first_channel: first.channel,
      first_source: first.source,
      first_landing_page: first.landingPage,
    });
  }

  const load = () => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  };
  const whenIdle = () => (window.requestIdleCallback ? requestIdleCallback(load, { timeout: 3000 }) : setTimeout(load, 1500));
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });

  document.addEventListener('click', onLinkClick, { capture: true });
}

export function trackPageView() {
  if (!enabled || !window.gtag) return;
  const path = window.location.pathname;
  if (path === lastTrackedPath) return; // useSEO puede re-ejecutarse en la misma ruta (ej. datos de Sanity)
  lastTrackedPath = path;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function trackEvent(name, params = {}) {
  if (!enabled || !window.gtag) return;
  window.gtag('event', name, params);
}

// --- Identificadores de GA para cruzar con Sanity y para el envío server-side ---

const readCookie = (name) => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&')}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
};

// _ga = "GA1.1.1234567890.1699999999" → client_id "1234567890.1699999999"
export function getGaClientId() {
  if (typeof document === 'undefined') return '';
  const parts = readCookie('_ga').split('.');
  return parts.length >= 4 ? parts.slice(-2).join('.') : '';
}

// _ga_XXXX = "GS1.1.1699999999.3.1..." (formato viejo) o "GS2.1.s1699999999$o3$..." (nuevo)
export function getGaSessionId() {
  if (!GA_ID || typeof document === 'undefined') return '';
  const raw = readCookie(`_ga_${GA_ID.replace(/^G-/, '')}`);
  const modern = raw.match(/\bs(\d+)/);
  if (raw.startsWith('GS2') && modern) return modern[1];
  return raw.split('.')[2] || '';
}

export function newLeadId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// Parámetros de atribución que acompañan a los eventos de contacto.
export function attributionParams() {
  const { session, first } = getAttribution();
  return {
    lead_channel: session?.channel || 'Direct',
    lead_source: session?.source || '(direct)',
    lead_medium: session?.medium || '(none)',
    lead_campaign: session?.campaign || '',
    landing_page: session?.landingPage || '',
    first_channel: first?.channel || '',
    first_source: first?.source || '',
  };
}

// "/procedimientos/abdominoplastia" → "abdominoplastia"; sirve para ver qué tratamiento genera consultas.
export function procedureFromPath(path = window.location.pathname) {
  const m = path.match(/^\/procedimientos\/([^/?#]+)/);
  return m ? m[1] : '';
}

// Lugar del sitio donde estaba el botón: data-cta explícito, o el header/nav/footer/sección más cercana.
function ctaLocation(el) {
  const tagged = el.closest('[data-cta]');
  if (tagged) return tagged.getAttribute('data-cta');
  const landmark = el.closest('header, nav, footer, section[id], [id^="section-"], aside');
  if (!landmark) return 'page';
  return landmark.id || landmark.tagName.toLowerCase();
}

const CONTACT_LINKS = [
  { test: (h) => h.includes('wa.me/') || h.includes('api.whatsapp.com') || h.startsWith('whatsapp:'), event: 'click_whatsapp', method: 'whatsapp' },
  { test: (h) => h.startsWith('tel:'), event: 'click_telefono', method: 'telefono' },
  { test: (h) => h.startsWith('mailto:'), event: 'click_email', method: 'email' },
  { test: (h) => h.includes('instagram.com'), event: 'click_instagram', method: 'instagram' },
  { test: (h) => h.includes('t.me/') || h.includes('telegram.me') || h.startsWith('tg:'), event: 'click_telegram', method: 'telegram' },
];

function onLinkClick(e) {
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  const match = CONTACT_LINKS.find((c) => c.test(href));
  if (!match) return;
  trackEvent(match.event, {
    contact_method: match.method,
    page_path: window.location.pathname,
    procedure: procedureFromPath(),
    cta_location: ctaLocation(a),
    link_text: a.textContent.trim().slice(0, 80),
    ...attributionParams(),
  });
}
