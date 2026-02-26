import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

let transporter = null

function getTransporter() {
  if (transporter) return transporter
  if (!env.SMTP_HOST || !env.SMTP_USER) return null
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: false,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  })
  return transporter
}

export async function sendAppointmentConfirmation(toEmail, patientName, doctorName, date) {
  const transport = getTransporter()
  if (!transport) return
  const formattedDate = new Date(date).toLocaleString('ar-EG', {
    dateStyle: 'full',
    timeStyle: 'short',
  })
  await transport.sendMail({
    from: env.MAIL_FROM,
    to: toEmail,
    subject: 'تأكيد حجز الموعد',
    text: `مرحباً ${patientName}، تم تأكيد حجز موعدك مع د. ${doctorName} في ${formattedDate}.`,
    html: `<p>مرحباً ${patientName}،</p><p>تم تأكيد حجز موعدك مع د. ${doctorName} في <strong>${formattedDate}</strong>.</p>`,
  })
}
