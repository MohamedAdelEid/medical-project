import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

function getTransporter() {
  if (!env.SMTP_HOST || !env.SMTP_USER) {
    console.warn('[email] SMTP not configured — skipping email. Set SMTP_HOST and SMTP_USER in .env')
    return null
  }
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: false,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  })
}

export async function sendOtpEmail(toEmail, otp) {
  const transport = getTransporter()
  if (!transport) return
  try {
    const info = await transport.sendMail({
      from: `"نظام التحقق" <${env.SMTP_USER}>`,
      to: toEmail,
      subject: 'رمز التحقق من البريد الإلكتروني',
      text: `رمز التحقق الخاص بك هو: ${otp}\nصالح لمدة 10 دقائق فقط.`,
      html: `<div style="direction:rtl;font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px"><h2 style="color:#1d4ed8">التحقق من البريد الإلكتروني</h2><p>مرحباً،</p><p>أدخل رمز التحقق التالي لإكمال التسجيل:</p><div style="text-align:center;margin:24px 0"><span style="font-size:36px;font-weight:bold;letter-spacing:12px;color:#1d4ed8">${otp}</span></div><p style="color:#6b7280;font-size:13px">الرمز صالح لمدة <strong>10 دقائق</strong> فقط. لا تشارك هذا الرمز مع أي شخص.</p></div>`,
    })
    console.log('[email] OTP email sent to:', toEmail, '| messageId:', info.messageId)
  } catch (err) {
    console.error('[email] Failed to send OTP email:', err.message)
  }
}

export async function sendAppointmentConfirmation(toEmail, patientName, doctorName, date) {
  const transport = getTransporter()
  if (!transport) return
  const formattedDate = new Date(date).toLocaleString('ar-EG', {
    dateStyle: 'full',
    timeStyle: 'short',
  })
  try {
    const info = await transport.sendMail({
      from: `"العيادة الطبية" <${env.SMTP_USER}>`,
      to: toEmail,
      subject: 'تأكيد حجز الموعد',
      text: `مرحباً ${patientName}، تم تأكيد حجز موعدك مع د. ${doctorName} في ${formattedDate}.`,
      html: `<p>مرحباً ${patientName}،</p><p>تم تأكيد حجز موعدك مع د. ${doctorName} في <strong>${formattedDate}</strong>.</p>`,
    })
    console.log('[email] Appointment confirmation sent to:', toEmail, '| messageId:', info.messageId)
  } catch (err) {
    console.error('[email] Failed to send appointment email:', err.message)
  }
}
