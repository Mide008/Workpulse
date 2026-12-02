// apps/web/src/lib/email.ts
import { Resend } from 'resend'
import nodemailer from 'nodemailer'
import { BRAND } from '@/lib/brand'

// Resend client (for the new welcome email API)
export const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

/**
 * Legacy sendEmail via SMTP (Nodemailer).
 * Used by invitations.ts as a fallback when Resend isn't configured.
 * Throws on failure so callers can catch and fall back.
 */
export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('SMTP is not configured (missing SMTP_HOST, SMTP_USER, or SMTP_PASS)')
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  const info = await transporter.sendMail({
    from: `${BRAND.name} <${process.env.SMTP_FROM ?? process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  })

  return info
}

/**
 * Welcome email via Resend (optional convenience helper).
 */
export async function sendWelcomeEmail(to: string, name: string) {
  if (!resend) return { success: false, error: 'Resend not configured' }

  try {
    const { data, error } = await resend.emails.send({
      from: `${BRAND.name} <onboarding@resend.dev>`,
      to,
      subject: `Welcome to ${BRAND.name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0F172A;">Welcome to ${BRAND.name}, ${name}!</h1>
          <p style="color: #475569; font-size: 16px;">${BRAND.description}</p>
          <a href="${BRAND.appUrl}/dashboard" style="display: inline-block; background: ${BRAND.colors.primary}; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">
            Go to Dashboard
          </a>
          <p style="color: #94A3B8; font-size: 12px; margin-top: 32px;">
            If you have any questions, contact us at ${BRAND.supportEmail}.
          </p>
        </div>
      `,
    })
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}