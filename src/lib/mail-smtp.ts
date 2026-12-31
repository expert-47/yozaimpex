import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { getSmtpConfig } from "@/lib/mail-config";

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  const cfg = getSmtpConfig();
  if (!cfg) {
    throw new Error(
      "Mail is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and MAIL_FROM."
    );
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: { user: cfg.user, pass: cfg.password },
    });
  }
  return transporter;
}

export interface SendMailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  inReplyTo?: string;
  references?: string;
}

export async function sendMail(
  input: SendMailInput
): Promise<{ messageId: string }> {
  const cfg = getSmtpConfig();
  if (!cfg) {
    throw new Error("SMTP is not configured.");
  }
  const info = await getTransporter().sendMail({
    from: `"Yozaimpex" <${cfg.from}>`,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
    replyTo: input.replyTo,
    inReplyTo: input.inReplyTo,
    references: input.references,
  });
  const messageId = String(info.messageId || `local-${Date.now()}`);
  return { messageId };
}