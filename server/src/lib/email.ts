import { Resend } from 'resend';
import { env } from '../config/env.js';

const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;

export interface SentEmailRecord {
  to: string;
  subject: string;
  verifyUrl?: string;
  sentAt: string;
}

// In-memory dev log so developers/tests can inspect verification links when RESEND_API_KEY is unset
export const devEmailOutbox: SentEmailRecord[] = [];

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  verifyUrl?: string;
}): Promise<void> {
  devEmailOutbox.unshift({
    to: params.to,
    subject: params.subject,
    verifyUrl: params.verifyUrl,
    sentAt: new Date().toISOString(),
  });
  if (devEmailOutbox.length > 50) devEmailOutbox.pop();

  if (!resend) {
    console.log(`[EMAIL:DEV] To: ${params.to} | Subject: ${params.subject}`);
    if (params.verifyUrl) {
      console.log(`[EMAIL:DEV] Verification URL: ${params.verifyUrl}`);
    }
    return;
  }

  try {
    await resend.emails.send({
      from: env.emailFrom,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
  } catch (err) {
    console.error('[EMAIL:ERROR] Failed to send email via Resend:', err);
  }
}
