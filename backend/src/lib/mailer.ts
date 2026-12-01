import nodemailer, { type Transporter } from 'nodemailer'

export type Mail = { to: string; subject: string; text: string; html: string }

// without SMTP_HOST (tests, or dev without email) mails are only printed and kept here
export const devOutbox: Mail[] = []

let transport: Transporter | undefined

// "Name <email>" or just "email", as in MAIL_FROM
export function parseSender(from: string) {
  const match = from.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/)
  return match ? { name: match[1] || undefined, email: match[2].trim() } : { email: from.trim() }
}

// Brevo's HTTPS API, for hosts that block SMTP (Railway below the Pro plan). MAIL_FROM must be a sender
// verified in Brevo.
async function sendWithBrevo(apiKey: string, from: string, mail: Mail) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: parseSender(from),
      to: [{ email: mail.to }],
      subject: mail.subject,
      textContent: mail.text,
      htmlContent: mail.html,
    }),
  })
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`)
}

export async function sendMail(mail: Mail) {
  const { SMTP_HOST, SMTP_PORT = '465', SMTP_USER, SMTP_PASS, BREVO_API_KEY } = process.env
  // empty variables (docker compose `${VAR:-}`) count as missing
  const from =
    process.env.MAIL_FROM || SMTP_USER || 'Conectando Social <nao-responda@conectando.local>'
  if (BREVO_API_KEY) return sendWithBrevo(BREVO_API_KEY, from, mail)
  if (!SMTP_HOST) {
    devOutbox.push(mail)
    console.log(`[mail] para ${mail.to}: ${mail.subject}\n${mail.text}`)
    return
  }
  transport ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_PORT === '465',
    // Mailpit (dev) takes mail without login
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  })
  await transport.sendMail({ from, ...mail })
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c])
