// Atribución de la visita: de dónde vino (UTM, click id o referrer), por qué página entró y en qué canal cae.
//
// Se guardan dos "toques":
// - sesión (sessionStorage): cómo llegó en ESTA visita. Como es una SPA, document.referrer y los UTM
//   solo existen en la primera carga, así que se capturan al aterrizar.
// - primer contacto (localStorage, 180 días): cómo nos conoció la primera vez. Sirve para ver, por ejemplo,
//   quien entró por Google y semanas después escribió entrando directo.
//
// Los mismos datos van al evento generate_lead de GA4 y al documento "consulta" en Sanity, con un lead_id
// común, para poder cruzar las dos fuentes.
const SESSION_KEY = 'gr_attribution_session';
const FIRST_KEY = 'gr_attribution_first';
const FIRST_TTL_MS = 180 * 24 * 60 * 60 * 1000;

const SEARCH_ENGINES = ['google.', 'bing.', 'duckduckgo.', 'yahoo.', 'ecosia.', 'yandex.', 'search.brave.'];
const SOCIAL = {
  'instagram.': 'instagram',
  'facebook.': 'facebook',
  'fb.com': 'facebook',
  'fb.me': 'facebook',
  'm.me': 'facebook',
  'messenger.': 'facebook',
  'tiktok.': 'tiktok',
  'linkedin.': 'linkedin',
  'lnkd.in': 'linkedin',
  't.co': 'x',
  'twitter.': 'x',
  'x.com': 'x',
  'youtube.': 'youtube',
  'pinterest.': 'pinterest',
  'linktr.ee': 'linktree',
  'whatsapp.': 'whatsapp',
  'wa.me': 'whatsapp',
  't.me': 'telegram',
  'telegram.': 'telegram',
};
const AI_ASSISTANTS = {
  'chatgpt.com': 'chatgpt',
  'chat.openai.com': 'chatgpt',
  'perplexity.ai': 'perplexity',
  'gemini.google.com': 'gemini',
  'claude.ai': 'claude',
  'copilot.microsoft.com': 'copilot',
  'deepseek.com': 'deepseek',
};

const PAID_MEDIUMS = /^(cpc|ppc|paid|paidsearch|paid_search|paid_social|paidsocial|cpm|display|ads?)$/i;

const safeGet = (storage, key) => {
  try {
    return window[storage].getItem(key);
  } catch {
    return null;
  }
};
const safeSet = (storage, key, value) => {
  try {
    window[storage].setItem(key, value);
  } catch {
    /* modo privado / storage bloqueado: la atribución queda solo en memoria */
  }
};

const matchMap = (host, map) => {
  const key = Object.keys(map).find((k) => host === k || host.endsWith(`.${k}`) || host.includes(k));
  return key ? map[key] : null;
};

function classify({ source, medium, clickId, referrerHost }) {
  const m = (medium || '').toLowerCase();
  const s = (source || '').toLowerCase();

  if (clickId === 'gclid' || clickId === 'msclkid' || (PAID_MEDIUMS.test(m) && /google|bing/.test(s))) return 'Paid Search';
  if (PAID_MEDIUMS.test(m) || clickId === 'ttclid') return /instagram|facebook|meta|tiktok|linkedin/.test(s) ? 'Paid Social' : 'Paid Other';
  if (m === 'email' || m === 'newsletter') return 'Email';
  if (Object.values(AI_ASSISTANTS).includes(s)) return 'AI Assistant';
  if (m === 'social' || m === 'bio' || Object.values(SOCIAL).includes(s)) return 'Organic Social';
  if (m === 'organic' || (referrerHost && SEARCH_ENGINES.some((e) => referrerHost.includes(e)))) return 'Organic Search';
  if (m === 'qr' || m === 'print' || m === 'offline') return 'Offline';
  if (s && s !== '(direct)') return 'Referral';
  return 'Direct';
}

function computeTouch() {
  const params = new URLSearchParams(window.location.search);
  const touch = {
    source: '',
    medium: '',
    campaign: params.get('utm_campaign') || '',
    term: params.get('utm_term') || '',
    content: params.get('utm_content') || '',
    clickId: '',
    referrer: '',
    landingPage: window.location.pathname,
    at: new Date().toISOString(),
  };

  const clickId = ['gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid', 'ttclid'].find((k) => params.get(k));
  if (clickId) touch.clickId = clickId === 'gbraid' || clickId === 'wbraid' ? 'gclid' : clickId;

  let referrerHost = '';
  try {
    if (document.referrer) {
      referrerHost = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (referrerHost === window.location.hostname.replace(/^www\./, '')) referrerHost = '';
    }
  } catch {
    referrerHost = '';
  }
  touch.referrer = referrerHost;

  const utmSource = params.get('utm_source');
  if (utmSource) {
    touch.source = utmSource.toLowerCase();
    touch.medium = (params.get('utm_medium') || '').toLowerCase();
  } else if (touch.clickId === 'gclid' || touch.clickId === 'msclkid') {
    touch.source = touch.clickId === 'gclid' ? 'google' : 'bing';
    touch.medium = 'cpc';
  } else if (referrerHost) {
    const ai = matchMap(referrerHost, AI_ASSISTANTS);
    const social = matchMap(referrerHost, SOCIAL);
    const engine = SEARCH_ENGINES.find((e) => referrerHost.includes(e));
    if (ai) [touch.source, touch.medium] = [ai, 'referral'];
    else if (social) [touch.source, touch.medium] = [social, 'social'];
    else if (engine) [touch.source, touch.medium] = [engine.replace(/\.$/, '').replace('search.', ''), 'organic'];
    else [touch.source, touch.medium] = [referrerHost, 'referral'];
  } else if (touch.clickId === 'fbclid') {
    // Links desde la app de Instagram/Facebook suelen llegar sin referrer pero con fbclid.
    [touch.source, touch.medium] = ['facebook', 'social'];
  } else {
    [touch.source, touch.medium] = ['(direct)', '(none)'];
  }

  touch.channel = classify({ ...touch, referrerHost });
  return touch;
}

const parse = (raw) => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function captureTrafficSource() {
  if (typeof window === 'undefined') return;
  if (parse(safeGet('sessionStorage', SESSION_KEY))) return;

  const touch = computeTouch();
  safeSet('sessionStorage', SESSION_KEY, JSON.stringify(touch));

  const first = parse(safeGet('localStorage', FIRST_KEY));
  const expired = !first || Date.now() - new Date(first.at).getTime() > FIRST_TTL_MS;
  // Un primer contacto "directo" se reemplaza si después aparece una fuente real.
  if (expired || (first.channel === 'Direct' && touch.channel !== 'Direct')) {
    safeSet('localStorage', FIRST_KEY, JSON.stringify(touch));
  }
}

let memoryTouch = null;
export function getAttribution() {
  if (typeof window === 'undefined') return { session: null, first: null };
  const session = parse(safeGet('sessionStorage', SESSION_KEY)) || (memoryTouch ||= computeTouch());
  const first = parse(safeGet('localStorage', FIRST_KEY)) || session;
  return { session, first };
}

// Texto corto legible (se sigue usando en el mail y en la columna "De donde vino").
export function formatTouch(t) {
  if (!t) return 'directo';
  if (t.channel === 'Direct') return 'directo';
  return [t.source, t.medium, t.campaign].filter(Boolean).join(' / ');
}

export function getTrafficSource() {
  return formatTouch(getAttribution().session);
}
