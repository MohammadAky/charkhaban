import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import type { EmailAdapter, Payload } from 'payload'

const emailAddress = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/

const unavailableEmail: EmailAdapter = () => ({
  name: 'unavailable',
  defaultFromAddress: 'no-reply@example.invalid',
  defaultFromName: 'Charkhaban',
  // Payload's default adapter writes email content, including reset links, to logs.
  sendEmail: async () => { console.warn('Email delivery is not configured') },
})

export function configureEmail() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, INQUIRY_NOTIFICATION_TO } = process.env
  const host = SMTP_HOST?.trim()
  const user = SMTP_USER?.trim()
  const from = SMTP_FROM?.trim()
  const recipient = INQUIRY_NOTIFICATION_TO?.trim()
  if (!host && !user && !SMTP_PASSWORD && !from && !recipient) {
    return process.env.NODE_ENV === 'production' ? unavailableEmail : undefined
  }

  const port = Number(process.env.SMTP_PORT || 587)
  if (!host || !user || !SMTP_PASSWORD || !from || !emailAddress.test(from) ||
      !Number.isInteger(port) || port < 1 || port > 65535 ||
      (recipient && !emailAddress.test(recipient))) {
    throw new Error('Invalid SMTP settings. Check the host, port, credentials, sender, and notification inbox.')
  }

  return nodemailerAdapter({
    defaultFromAddress: from,
    defaultFromName: 'Charkhaban',
    skipVerify: true,
    transportOptions: {
      host,
      port,
      secure: port === 465,
      requireTLS: true,
      auth: { user, pass: SMTP_PASSWORD },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000,
      dnsTimeout: 5000,
    },
  })
}

export async function notifyInquiry(payload: Pick<Payload, 'sendEmail'>) {
  const recipient = process.env.INQUIRY_NOTIFICATION_TO?.trim()
  if (!recipient) return

  try {
    await payload.sendEmail({
      to: recipient,
      subject: 'استعلام جدید چرخابان',
      text: 'یک استعلام جدید ثبت شده است. برای بررسی، بخش استعلام‌ها را در پنل مدیریت چرخابان باز کنید.',
    })
  } catch {
    console.error('Inquiry notification could not be sent')
  }
}
