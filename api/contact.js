export const config = {
  maxDuration: 10,
};

const json = (res, data, status = 200) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
};

const getBody = (req) => {
  if (typeof req.body === 'object' && req.body !== null) return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  return {};
};

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const emailTemplate = (consulta) => {
  const name = esc(consulta.firstName);
  const email = esc(consulta.email);
  const phone = esc(consulta.phone);
  const message = esc(consulta.message).replace(/\n/g, '<br>');
  const source = esc(consulta.trafficSource);
  const wrotFrom = consulta.formPage && consulta.formPage !== consulta.landingPage ? ` · escribió desde ${esc(consulta.formPage)}` : '';
  const landing = consulta.landingPage ? `<br>Entró por ${esc(consulta.landingPage)}${wrotFrom}` : '';
  const firstTouch = consulta.firstTouch ? `<br>Primer contacto: ${esc(consulta.firstTouch)}` : '';
  const replyHref = `mailto:${encodeURIComponent(consulta.email)}?subject=${encodeURIComponent(`Re: Consulta web de ${consulta.firstName}`)}`;
  const phoneHref = `tel:${String(consulta.phone).replace(/[^\d+]/g, '')}`;
  const submittedAt = new Intl.DateTimeFormat('es-UY', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Montevideo',
  }).format(new Date(consulta.createdAt));

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Nueva consulta web</title>
  </head>
  <body style="margin:0;padding:0;background:#fafafa;color:#171717;font-family:Geist,Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Nueva consulta de ${name}: ${email}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#fafafa;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #ebebeb;border-radius:12px;box-shadow:0 1px 1px rgba(0,0,0,.02),0 8px 16px rgba(0,0,0,.04);overflow:hidden;">
            <tr>
              <td style="padding:28px 32px;background:#171717;color:#ffffff;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="font-size:15px;font-weight:600;letter-spacing:-.2px;">Guzmán Ripoll</td>
                    <td align="right" style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:11px;color:#a1a1a1;">CONSULTAS / WEB</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 32px 24px;">
                <span style="display:inline-block;padding:5px 9px;border:1px solid #ebebeb;border-radius:999px;background:#fafafa;color:#4d4d4d;font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:11px;line-height:14px;">NUEVA CONSULTA</span>
                <h1 style="margin:18px 0 8px;font-size:26px;line-height:32px;font-weight:600;letter-spacing:-.8px;color:#171717;">${name} quiere contactarse.</h1>
                <p style="margin:0;color:#888888;font-size:13px;line-height:20px;">Recibida el ${esc(submittedAt)} · Origen: ${source}${landing}${firstTouch}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 24px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;border-spacing:0;border:1px solid #ebebeb;border-radius:8px;overflow:hidden;">
                  <tr>
                    <td style="width:88px;padding:15px 16px;border-bottom:1px solid #ebebeb;background:#fafafa;color:#888888;font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:11px;vertical-align:top;">EMAIL</td>
                    <td style="padding:15px 16px;border-bottom:1px solid #ebebeb;font-size:14px;line-height:20px;word-break:break-word;"><a href="${replyHref}" style="color:#0070f3;text-decoration:none;">${email}</a></td>
                  </tr>
                  <tr>
                    <td style="width:88px;padding:15px 16px;background:#fafafa;color:#888888;font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:11px;vertical-align:top;">TELÉFONO</td>
                    <td style="padding:15px 16px;font-size:14px;line-height:20px;"><a href="${phoneHref}" style="color:#171717;text-decoration:none;">${phone}</a></td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 28px;">
                <p style="margin:0 0 8px;color:#888888;font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:11px;line-height:16px;">MENSAJE</p>
                <div style="padding:20px 22px;border-radius:8px;background:#f5f5f5;color:#171717;font-size:15px;line-height:24px;">${message}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 32px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="border-radius:100px;background:#171717;"><a href="${replyHref}" style="display:inline-block;padding:12px 18px;color:#ffffff;font-size:14px;font-weight:500;line-height:20px;text-decoration:none;">Responder consulta</a></td>
                    <td style="width:10px;"></td>
                    <td style="border:1px solid #ebebeb;border-radius:100px;background:#ffffff;"><a href="${phoneHref}" style="display:inline-block;padding:11px 18px;color:#171717;font-size:14px;font-weight:500;line-height:20px;text-decoration:none;">Llamar</a></td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid #ebebeb;background:#fafafa;color:#888888;font-size:12px;line-height:18px;">Esta consulta también quedó respaldada en Sanity.</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

// --- Respuesta automatica a la paciente ---
// Confirma que la consulta llego, explica los proximos pasos y deja el WhatsApp.
// No repite el mensaje (puede tener datos de salud) y no promete plazos ni precios.
// Se apaga con PATIENT_AUTOREPLY=off en Vercel.
const CLINIC_WHATSAPP = '59892566656';
const CLINIC_WHATSAPP_LABEL = '+598 92 566 656';

const patientTemplate = (consulta) => {
  const name = esc(consulta.firstName);
  const waText = encodeURIComponent(`Hola, soy ${consulta.firstName}. Envié una consulta desde la web.`);
  const waHref = `https://wa.me/${CLINIC_WHATSAPP}?text=${waText}`;
  const step = (n, title, text) => `
                  <tr>
                    <td style="width:28px;padding:0 0 18px;vertical-align:top;font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:12px;color:#888888;">0${n}</td>
                    <td style="padding:0 0 18px;vertical-align:top;">
                      <p style="margin:0 0 4px;font-size:15px;line-height:22px;font-weight:600;color:#171717;">${title}</p>
                      <p style="margin:0;font-size:14px;line-height:22px;color:#4d4d4d;">${text}</p>
                    </td>
                  </tr>`;

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Recibimos tu consulta</title>
  </head>
  <body style="margin:0;padding:0;background:#fafafa;color:#171717;font-family:Poppins,Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Recibimos tu consulta. Te contamos los próximos pasos.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#fafafa;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;background:#ffffff;border:1px solid #ebebeb;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:24px 32px;background:#171717;color:#ffffff;font-size:15px;font-weight:600;letter-spacing:-.2px;">Dr. Guzmán Ripoll</td>
            </tr>
            <tr>
              <td style="padding:32px 32px 8px;">
                <h1 style="margin:0 0 10px;font-size:24px;line-height:30px;font-weight:600;letter-spacing:-.6px;color:#171717;">Hola ${name}, recibimos tu consulta.</h1>
                <p style="margin:0;font-size:15px;line-height:24px;color:#4d4d4d;">Gracias por escribirnos. Así siguen las cosas:</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px 4px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  ${step(1, 'Te contactamos', 'El equipo de la clínica lee tu mensaje y te escribe por WhatsApp o te llama para coordinar.')}
                  ${step(2, 'Consulta con el Dr.', 'En la primera consulta el Dr. Guzmán Ripoll te evalúa, responde tus dudas y te indica qué procedimiento es el adecuado para tu caso.')}
                  ${step(3, 'Plan y presupuesto', 'Si decidís avanzar, recibís la indicación y el presupuesto, y coordinamos la fecha.')}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:4px 32px 28px;">
                <p style="margin:0 0 14px;font-size:14px;line-height:22px;color:#4d4d4d;">¿Querés adelantar? Escribinos por WhatsApp:</p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="border-radius:100px;background:#171717;"><a href="${waHref}" style="display:inline-block;padding:12px 20px;color:#ffffff;font-size:14px;font-weight:500;line-height:20px;text-decoration:none;">WhatsApp ${CLINIC_WHATSAPP_LABEL}</a></td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid #ebebeb;background:#fafafa;color:#888888;font-size:12px;line-height:18px;">
                Clínica Select · Av. Franklin Delano Roosevelt esq. Mónaco, Punta del Este, Uruguay<br>
                Este es un mensaje automático. Si no enviaste esta consulta, podés ignorarlo.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

async function sendPatientAutoReply(consulta) {
  if (process.env.PATIENT_AUTOREPLY === 'off' || !process.env.BREVO_API_KEY) return false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(consulta.email)) return false;
  // Si la paciente responde el mail, la respuesta va a la casilla de la clinica
  const clinicInbox = (process.env.CONTACT_NOTIFY_TO || 'info@guzmanripoll.com').split(',')[0].trim();
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { name: 'Dr. Guzmán Ripoll', email: process.env.CONTACT_FROM_EMAIL || 'info@guzmanripoll.com' },
        to: [{ email: consulta.email, name: consulta.firstName }],
        replyTo: { email: clinicInbox, name: 'Dr. Guzmán Ripoll' },
        subject: 'Recibimos tu consulta · Dr. Guzmán Ripoll',
        htmlContent: patientTemplate(consulta),
        textContent: `Hola ${consulta.firstName}, recibimos tu consulta.\n\nAsí siguen las cosas:\n1. Te contactamos: el equipo de la clínica lee tu mensaje y te escribe por WhatsApp o te llama para coordinar.\n2. Consulta con el Dr.: en la primera consulta el Dr. Guzmán Ripoll te evalúa, responde tus dudas y te indica qué procedimiento es el adecuado para tu caso.\n3. Plan y presupuesto: si decidís avanzar, recibís la indicación y el presupuesto, y coordinamos la fecha.\n\n¿Querés adelantar? WhatsApp ${CLINIC_WHATSAPP_LABEL}: https://wa.me/${CLINIC_WHATSAPP}\n\nClínica Select · Av. Franklin Delano Roosevelt esq. Mónaco, Punta del Este, Uruguay\nEste es un mensaje automático. Si no enviaste esta consulta, podés ignorarlo.`,
      }),
    });
    if (!r.ok) {
      console.error(`[contact] Brevo rechazo la respuesta a la paciente (${r.status}): ${(await r.text()).slice(0, 300)}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error('[contact] No se pudo enviar la respuesta a la paciente:', error);
    return false;
  }
}

// Envia el aviso por mail via Brevo. Nunca lanza: si falla, la consulta ya quedo en Sanity.
async function sendNotificationEmail(consulta) {
  if (!process.env.BREVO_API_KEY) {
    console.warn('[contact] Consulta guardada en Sanity, pero BREVO_API_KEY no esta configurada.');
    return false;
  }
  const to = (process.env.CONTACT_NOTIFY_TO || 'info@guzmanripoll.com')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((email) => ({ email }));
  try {
    const emailRes = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'Consultas Web',
          email: process.env.CONTACT_FROM_EMAIL || 'info@guzmanripoll.com',
        },
        to,
        replyTo: { email: consulta.email, name: consulta.firstName },
        subject: `Nueva consulta web: ${consulta.firstName}`,
        htmlContent: emailTemplate(consulta),
        textContent: `Nueva consulta web\n\nNombre: ${consulta.firstName}\nEmail: ${consulta.email}\nTeléfono: ${consulta.phone}\nMensaje: ${consulta.message}\nOrigen: ${consulta.trafficSource}${consulta.landingPage ? `\nEntró por: ${consulta.landingPage}` : ''}${consulta.firstTouch ? `\nPrimer contacto: ${consulta.firstTouch}` : ''}\n\nTambién quedó respaldada en Sanity.`,
      }),
    });
    if (!emailRes.ok) {
      const detail = await emailRes.text();
      console.error(`[contact] Brevo rechazo el aviso (${emailRes.status}): ${detail.slice(0, 500)}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error('[contact] No se pudo enviar el aviso por Brevo:', error);
    return false;
  }
}

// --- Atribución ---------------------------------------------------------------------------
const clean = (v, max = 200) => (v == null ? '' : String(v).trim().slice(0, max));

const cleanTouch = (t) => {
  if (!t || typeof t !== 'object') return null;
  return {
    channel: clean(t.channel, 40) || 'Direct',
    source: clean(t.source, 120),
    medium: clean(t.medium, 60),
    campaign: clean(t.campaign, 120),
    term: clean(t.term, 120),
    content: clean(t.content, 120),
    clickId: clean(t.clickId, 20),
    referrer: clean(t.referrer, 160),
    landingPage: clean(t.landingPage, 200),
    at: clean(t.at, 40),
  };
};

const CHANNEL_LABEL = {
  'Organic Search': 'Google / buscadores',
  'Paid Search': 'Anuncios en Google',
  'Organic Social': 'Redes sociales',
  'Paid Social': 'Anuncios en redes',
  'Paid Other': 'Anuncios',
  'AI Assistant': 'Asistentes IA (ChatGPT, etc.)',
  Referral: 'Otro sitio web',
  Email: 'Email',
  Offline: 'QR / impreso',
  Direct: 'Directo',
};
const describeTouch = (t) => {
  if (!t) return 'Directo';
  const label = CHANNEL_LABEL[t.channel] || t.channel;
  const detail = t.channel === 'Direct' ? '' : [t.source, t.campaign].filter(Boolean).join(' / ');
  return detail ? `${label} (${detail})` : label;
};

// Envía generate_lead a GA4 desde el servidor (Measurement Protocol): no lo bloquean los ad-blockers.
// Requiere GA_MEASUREMENT_ID (o VITE_GA_MEASUREMENT_ID) y GA4_API_SECRET. Nunca lanza.
async function sendLeadToGA4(lead) {
  const measurementId = process.env.GA_MEASUREMENT_ID || process.env.VITE_GA_MEASUREMENT_ID;
  const apiSecret = process.env.GA4_API_SECRET;
  if (!measurementId || !apiSecret) return false;

  const s = lead.attribution.session || {};
  const f = lead.attribution.first || {};
  const procedure = (lead.formPage.match(/^\/procedimientos\/([^/?#]+)/) || [])[1] || '';
  const params = {
    lead_id: lead.leadId,
    form: 'contacto',
    page_path: lead.formPage,
    procedure,
    traffic_source: lead.trafficSource,
    lead_channel: s.channel || 'Direct',
    lead_source: s.source || '(direct)',
    lead_medium: s.medium || '(none)',
    lead_campaign: s.campaign || '',
    landing_page: s.landingPage || '',
    first_channel: f.channel || '',
    first_source: f.source || '',
    device: lead.device,
    engagement_time_msec: 1,
  };
  if (lead.gaSessionId) params.session_id = lead.gaSessionId;

  // Sin client_id del navegador (GA bloqueado) se usa uno sintético: el lead cuenta igual
  // y los parámetros lead_* conservan la fuente.
  const clientId = lead.gaClientId || `${Math.floor(Math.random() * 1e10)}.${Math.floor(Date.now() / 1000)}`;

  try {
    const r = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(measurementId)}&api_secret=${encodeURIComponent(apiSecret)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, events: [{ name: 'generate_lead', params }] }),
      }
    );
    if (!r.ok) {
      console.error(`[contact] GA4 rechazo el lead (${r.status})`);
      return false;
    }
    return true;
  } catch (error) {
    console.error('[contact] No se pudo enviar el lead a GA4:', error);
    return false;
  }
}

const getSanityConfig = () => ({
  projectId: process.env.SANITY_CONTACT_PROJECT_ID || process.env.SANITY_PROJECT_ID || 'nzg7h3zh',
  dataset: process.env.SANITY_CONTACT_DATASET || 'consultas',
  apiVersion: '2024-01-01',
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, { error: 'Metodo no permitido.' }, 405);
  }

  let body;
  try {
    body = getBody(req);
  } catch {
    return json(res, { error: 'Solicitud invalida.' }, 400);
  }

  const { firstName, email, phone, message, token, trafficSource } = body;
  const attribution = {
    session: cleanTouch(body.attribution?.session),
    first: cleanTouch(body.attribution?.first),
  };
  const sessionTouch = attribution.session;
  const firstTouch = attribution.first;
  const leadId = clean(body.leadId, 64) || `srv-${Date.now().toString(36)}`;
  const formPage = clean(body.formPage, 200) || '/contacto';
  const rawClientId = clean(body.gaClientId, 40);
  const gaClientId = /^\d+\.\d+$/.test(rawClientId) ? rawClientId : '';
  const rawSessionId = clean(body.gaSessionId, 20);
  const gaSessionId = /^\d+$/.test(rawSessionId) ? rawSessionId : '';
  const device = ['mobile', 'tablet', 'desktop'].includes(body.device) ? body.device : '';

  if (!firstName || !email || !phone || !message || !token) {
    return json(res, { error: 'Faltan campos obligatorios.' }, 400);
  }

  const verifyRes = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: req.headers['x-forwarded-for']?.split(',')[0],
      }),
    }
  );
  const verify = await verifyRes.json();

  if (!verify.success) {
    return json(res, { error: 'Fallo la verificacion anti-bot. Recarga e intenta de nuevo.' }, 403);
  }

  const sanityWriteToken = process.env.SANITY_CONTACT_WRITE_TOKEN || process.env.SANITY_WRITE_TOKEN;
  if (!sanityWriteToken) {
    return json(res, { error: 'No esta configurado el guardado de consultas.' }, 500);
  }

  const { projectId, dataset, apiVersion } = getSanityConfig();
  const mutationUrl = `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`;
  const createdAt = new Date().toISOString();

  const saveRes = await fetch(mutationUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${sanityWriteToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      mutations: [
        {
          create: {
            _type: 'consulta',
            firstName: String(firstName).trim(),
            email: String(email).trim(),
            phone: String(phone).trim(),
            message: String(message).trim(),
            createdAt,
            source: 'web',
            trafficSource: trafficSource ? String(trafficSource).trim().slice(0, 120) : 'directo',
            leadId,
            channel: sessionTouch?.channel || 'Direct',
            utmSource: sessionTouch?.source || '',
            utmMedium: sessionTouch?.medium || '',
            utmCampaign: sessionTouch?.campaign || '',
            utmTerm: sessionTouch?.term || '',
            utmContent: sessionTouch?.content || '',
            clickId: sessionTouch?.clickId || '',
            referrer: sessionTouch?.referrer || '',
            landingPage: sessionTouch?.landingPage || '',
            formPage,
            firstChannel: firstTouch?.channel || '',
            firstSource: firstTouch?.source || '',
            firstCampaign: firstTouch?.campaign || '',
            firstLandingPage: firstTouch?.landingPage || '',
            firstSeenAt: firstTouch?.at || undefined,
            device,
            gaClientId,
          },
        },
      ],
    }),
  });

  if (!saveRes.ok) {
    return json(res, { error: 'No se pudo guardar la consulta. Intenta mas tarde.' }, 502);
  }

  const [, , serverTracked] = await Promise.all([
    sendPatientAutoReply({ firstName: String(firstName).trim(), email: String(email).trim() }),
    sendNotificationEmail({
      firstName: String(firstName).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      message: String(message).trim(),
      trafficSource: describeTouch(sessionTouch),
      firstTouch: firstTouch && firstTouch.at !== sessionTouch?.at ? describeTouch(firstTouch) : '',
      landingPage: sessionTouch?.landingPage || '',
      formPage,
      createdAt,
    }),
    sendLeadToGA4({
      leadId,
      formPage,
      trafficSource: trafficSource ? String(trafficSource).trim().slice(0, 120) : 'directo',
      attribution,
      gaClientId,
      gaSessionId,
      device,
    }),
  ]);

  return json(res, { ok: true, serverTracked });
}
