import { getSiteUrl } from "@/lib/mail-config";

const BRAND = {
  heat: "#2D4BFF",
  navy: "#0E1116",
  navyDeep: "#0b1a73",
  bg: "#F4F1EA",
  card: "#FFFFFF",
  mut: "#5B5F69",
  volt: "#D6FF3F",
  line: "#E6E2D8",
} as const;

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wordmarkBlock(): string {
  const site = getSiteUrl();
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
      <tr>
        <td style="padding:0;">
          <a href="${site}" style="text-decoration:none;display:inline-block;">
            <span style="font-family:Impact,'Arial Black',sans-serif;font-size:26px;line-height:1;letter-spacing:0.06em;color:#FFFFFF;text-transform:uppercase;">Yoza</span><span style="font-family:Impact,'Arial Black',sans-serif;font-size:26px;line-height:1;letter-spacing:0.06em;color:${BRAND.volt};text-transform:uppercase;">impex</span>
          </a>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 0 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:12px;line-height:1.4;color:rgba(255,255,255,0.82);">
          UK sports equipment &amp; team kits
        </td>
      </tr>
    </table>`;
}

export interface EmailLayoutOptions {
  /** Hidden inbox preview line */
  preheader?: string;
  /** Eyebrow above main heading */
  eyebrow?: string;
  /** Main H1-style title */
  title: string;
  /** Inner HTML (already escaped where needed) */
  bodyHtml: string;
  primaryCta?: { href: string; label: string };
  footerNote?: string;
}

/**
 * Table-based, inline-styled layout for Gmail / Apple Mail / Outlook (reasonable subset).
 */
export function renderEmailLayout(opts: EmailLayoutOptions): string {
  const site = getSiteUrl();
  const preheader = opts.preheader
    ? escapeHtml(opts.preheader)
    : escapeHtml(opts.title);
  const eyebrow = opts.eyebrow
    ? `<p style="margin:0 0 8px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${BRAND.heat};">${escapeHtml(opts.eyebrow)}</p>`
    : "";
  const title = `<h1 style="margin:0 0 20px;font-family:Impact,'Arial Black',sans-serif;font-size:28px;line-height:1.05;font-weight:400;color:${BRAND.navy};text-transform:uppercase;">${escapeHtml(opts.title)}</h1>`;

  const cta = opts.primaryCta
    ? `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0;">
      <tr>
        <td style="border-radius:999px;background:${BRAND.heat};">
          <a href="${opts.primaryCta.href}" style="display:inline-block;padding:14px 28px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;letter-spacing:0.04em;text-transform:uppercase;">${escapeHtml(opts.primaryCta.label)}</a>
        </td>
      </tr>
    </table>`
    : "";

  const footerExtra = opts.footerNote
    ? `<p style="margin:16px 0 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:13px;line-height:1.55;color:${BRAND.mut};">${opts.footerNote}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.bg};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${BRAND.bg};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;">
          <tr>
            <td style="border-radius:24px 24px 0 0;background:linear-gradient(145deg,${BRAND.heat} 0%,${BRAND.navyDeep} 100%);padding:28px 32px;">
              ${wordmarkBlock()}
            </td>
          </tr>
          <tr>
            <td style="background:${BRAND.card};padding:36px 32px;border-left:1px solid ${BRAND.line};border-right:1px solid ${BRAND.line};">
              ${eyebrow}
              ${title}
              <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:16px;line-height:1.65;color:${BRAND.navy};">
                ${opts.bodyHtml}
              </div>
              ${cta}
              ${footerExtra}
            </td>
          </tr>
          <tr>
            <td style="border-radius:0 0 24px 24px;background:${BRAND.card};padding:0 32px 32px;border:1px solid ${BRAND.line};border-top:0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr><td style="border-top:1px solid ${BRAND.line};height:1px;line-height:1px;font-size:0;">&nbsp;</td></tr>
              </table>
              <p style="margin:20px 0 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:12px;line-height:1.6;color:${BRAND.mut};text-align:center;">
                <a href="${site}" style="color:${BRAND.heat};text-decoration:none;font-weight:600;">yozaimpex.com</a>
                &nbsp;·&nbsp;
                <a href="${site}/contact" style="color:${BRAND.mut};text-decoration:underline;">Contact</a>
                &nbsp;·&nbsp;
                <a href="${site}/shop" style="color:${BRAND.mut};text-decoration:underline;">Shop</a>
              </p>
              <p style="margin:8px 0 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:11px;line-height:1.5;color:#9CA3AF;text-align:center;">
                Yozaimpex · UK orders, kit sizing &amp; team quotes
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.replace("<motionPlaceholder />", "");
}

export function emailParagraph(text: string): string {
  return `<p style="margin:0 0 16px;">${escapeHtml(text)}</p>`;
}

export function emailGreeting(name: string): string {
  const first = name.trim().split(/\s+/)[0] || "there";
  return emailParagraph(`Hi ${first},`);
}

export function emailMessageCard(message: string): string {
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;">
    <tr>
      <td style="background:${BRAND.bg};border-left:4px solid ${BRAND.heat};border-radius:12px;padding:18px 20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.6;color:${BRAND.navy};white-space:pre-wrap;">${escapeHtml(message)}</td>
    </tr>
  </table>`;
}

export function emailMetaTable(rows: { label: string; value: string }[]): string {
  const trs = rows
    .map(
      (r) => `
    <tr>
      <td style="padding:6px 12px 6px 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:12px;font-weight:700;color:${BRAND.mut};text-transform:uppercase;letter-spacing:0.06em;vertical-align:top;white-space:nowrap;">${escapeHtml(r.label)}</td>
      <td style="padding:6px 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;color:${BRAND.navy};">${escapeHtml(r.value)}</td>
    </tr>`
    )
    .join("");
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
    ${trs}
  </table>`;
}

export function emailDiscountCode(code: string, subtitle?: string): string {
  const sub = subtitle
    ? `<p style="margin:0 0 12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;color:rgba(255,255,255,0.9);">${escapeHtml(subtitle)}</p>`
    : "";
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
    <tr>
      <td align="center" style="border-radius:16px;background:linear-gradient(135deg,${BRAND.heat},${BRAND.navyDeep});padding:28px 24px;">
        ${sub}
        <p style="margin:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:28px;font-weight:700;letter-spacing:0.12em;color:${BRAND.volt};">${escapeHtml(code)}</p>
        <p style="margin:12px 0 0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:12px;color:rgba(255,255,255,0.75);">Mention this code when you enquire to order</p>
      </td>
    </tr>
  </table>`;
}

/** Admin / freeform outbound copy */
export function renderAdminEmailHtml(message: string, title = "Message from Yozaimpex"): string {
  return renderEmailLayout({
    preheader: message.slice(0, 120),
    eyebrow: "Customer care",
    title,
    bodyHtml: emailMessageCard(message),
    primaryCta: { href: `${getSiteUrl()}/shop`, label: "Visit the shop" },
  });
}