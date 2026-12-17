export const config = {
  maxDuration: 15,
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
                <p style="margin:0;color:#888888;font-size:13px;line-height:20px;">Recibida el ${esc(submittedAt)} · Origen: ${source}</p>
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
        textContent: `Nueva consulta web\n\nNombre: ${consulta.firstName}\nEmail: ${consulta.email}\nTeléfono: ${consulta.phone}\nMensaje: ${consulta.message}\nOrigen: ${consulta.trafficSource}\n\nTambién quedó respaldada en Sanity.`,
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

// Canal de la planilla a partir del origen que manda el formulario ("ig / social", "google (organico)", "chatgpt.com"...).
function describeChannel(trafficSource) {
  const t = trafficSource.toLowerCase();
  const isPaid = /\b(cpc|ppc|paid|ads?)\b/.test(t);
  const social = [
    [/instagram|^ig\b/, 'instagram'],
    [/facebook|^fb\b/, 'facebook'],
    [/whatsapp|^l\.wl\.co|^wa\.me/, 'whatsapp'],
  ].find(([re]) => re.test(t));
  if (social) return { channel: isPaid ? 'Paid Social' : 'Organic Social', source: social[1] };
  if (/chatgpt|openai|perplexity|gemini|copilot|claude/.test(t)) return { channel: 'AI Assistant', source: t };
  if (/google|bing|yahoo|duckduckgo|ecosia/.test(t)) return { channel: isPaid ? 'Paid Search' : 'Organic Search', source: t };
  if (t === 'directo') return { channel: 'Direct', source: '' };
  return { channel: 'Referral', source: t };
}

// Suma la consulta a la planilla de Google de la clinica. Requiere SHEETS_WEBHOOK_URL y SHEETS_SECRET.
// Nunca lanza: si falla, la consulta ya quedo en Sanity.
async function sendLeadToSheet(consulta) {
  const url = process.env.SHEETS_WEBHOOK_URL;
  const secreto = process.env.SHEETS_SECRET;
  if (!url || !secreto) {
    console.warn('[contact] Planilla sin configurar (SHEETS_WEBHOOK_URL / SHEETS_SECRET).');
    return false;
  }
  try {
    const sheetRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secreto, ...consulta, ...describeChannel(consulta.trafficSource) }),
      signal: AbortSignal.timeout(6000),
    });
    const data = await sheetRes.json().catch(() => ({}));
    if (!data.ok) console.error(`[contact] La planilla no registro la consulta (${sheetRes.status}): ${data.error || ''}`);
    return Boolean(data.ok);
  } catch (error) {
    console.error('[contact] No se pudo enviar la consulta a la planilla:', error);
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
          },
        },
      ],
    }),
  });

  if (!saveRes.ok) {
    return json(res, { error: 'No se pudo guardar la consulta. Intenta mas tarde.' }, 502);
  }

  const consulta = {
    firstName: String(firstName).trim(),
    email: String(email).trim(),
    phone: String(phone).trim(),
    message: String(message).trim(),
    trafficSource: trafficSource ? String(trafficSource).trim().slice(0, 120) : 'directo',
    createdAt,
  };

  await Promise.all([sendNotificationEmail(consulta), sendLeadToSheet(consulta)]);

  return json(res, { ok: true });
}
