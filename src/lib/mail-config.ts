export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

export interface ImapConfig {
  host: string;
  port: number;
  user: string;
  password: string;
}

export function getSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD || "";
  const from = (process.env.MAIL_FROM || user || "").trim();
  const port = Number(process.env.SMTP_PORT || "465");
  if (!host || !user || !password || !from) return null;
  return { host, port, user, password, from };
}

export function getImapConfig(): ImapConfig | null {
  const host = process.env.IMAP_HOST?.trim();
  const user = process.env.IMAP_USER?.trim();
  const password = process.env.IMAP_PASSWORD || process.env.SMTP_PASSWORD || "";
  const port = Number(process.env.IMAP_PORT || "993");
  if (!host || !user || !password) return null;
  return { host, port, user, password };
}

export function getContactToEmail(): string {
  return (
    process.env.CONTACT_TO_EMAIL?.trim() ||
    process.env.MAIL_FROM?.trim() ||
    "contact@yozaimpex.com"
  );
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://yozaimpex.com"
  );
}