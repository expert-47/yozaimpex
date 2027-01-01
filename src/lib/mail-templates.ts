import { getSiteUrl } from "@/lib/mail-config";
import {
  emailDiscountCode,
  emailGreeting,
  emailMessageCard,
  emailMetaTable,
  emailParagraph,
  escapeHtml,
  renderEmailLayout,
} from "@/lib/mail-layout";

export function contactStaffNotificationText(input: {
  name: string;
  email: string;
  message: string;
  subject?: string;
}): { subject: string; text: string; html: string } {
  const subject = input.subject?.trim()
    ? `${input.subject.trim()} — ${input.name}`
    : `Yozaimpex contact — ${input.name}`;
  const text = [
    `New message from ${input.name} <${input.email}>`,
    "",
    input.message,
    "",
    `Reply directly to ${input.email}`,
  ].join("\n");

  const bodyHtml = `
    ${emailParagraph("You have a new message from the contact form.")}
    ${emailMetaTable([
      { label: "Name", value: input.name },
      { label: "Email", value: input.email },
    ])}
    ${emailMessageCard(input.message)}
    ${emailParagraph(`Reply to this address: ${input.email}`)}
  `;

  const html = renderEmailLayout({
    preheader: `New contact from ${input.name}`,
    eyebrow: "Admin alert",
    title: "New contact message",
    bodyHtml,
    primaryCta: {
      href: `mailto:${input.email.replace(/"/g, "")}`,
      label: "Reply by email",
    },
    footerNote: "This notification was sent to your Yozaimpex inbox.",
  });

  return { subject, text, html };
}

export function contactAutoReplyText(input: {
  name: string;
}): { subject: string; text: string; html: string } {
  const subject = "We received your message — Yozaimpex";
  const text = `Hi ${input.name},\n\nThanks for contacting Yozaimpex. We reply within one business day.\n\n— Yozaimpex Customer Care\n${getSiteUrl()}`;

  const bodyHtml = `
    ${emailGreeting(input.name)}
    ${emailParagraph(
      "Thanks for getting in touch. Our team has your message and we aim to reply within one business day."
    )}
    ${emailParagraph(
      "While you wait, browse new cricket, football and multisport kit — or ask us about team quotes anytime."
    )}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 0;">
      <tr>
        <td style="border-radius:12px;background:#F4F1EA;padding:16px 18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.55;color:#0E1116;">
          <strong>Orders &amp; sizing</strong> — include your order number if you have one.<br/>
          <strong>Team kits</strong> — tell us squad sizes and we will quote options.
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailLayout({
    preheader: "We will reply within one business day",
    eyebrow: "We are on it",
    title: "Message received",
    bodyHtml,
    primaryCta: { href: `${getSiteUrl()}/shop`, label: "Browse the shop" },
    footerNote: "— Yozaimpex Customer Care",
  });

  return { subject, text, html };
}

export function newsletterWelcomeText(input: {
  discountCode?: string;
  promotionTitle?: string;
}): { subject: string; text: string; html: string } {
  const subject = "Welcome to the squad — Yozaimpex";
  const promoLine = input.promotionTitle
    ? input.promotionTitle.replace(/\n/g, " ").trim()
    : "";
  const codeLine = input.discountCode
    ? `Mention code ${input.discountCode} when you enquire to order your first item.`
    : "Browse the latest drops at yozaimpex.com.";
  const text = `Welcome to Yozaimpex!${promoLine ? ` ${promoLine}` : ""}\n\n${codeLine}\n\n${getSiteUrl()}/shop`;

  const promoHtml = promoLine
    ? emailParagraph(promoLine)
    : emailParagraph(
        "You are on the list for early access to drops, offers and match-day kit news."
      );

  const codeHtml = input.discountCode
    ? emailDiscountCode(
        input.discountCode,
        "Your welcome offer — 10% off your first order"
      )
    : "";

  const bodyHtml = `
    ${emailParagraph("Welcome to the squad.")}
    ${promoHtml}
    ${codeHtml}
    ${emailParagraph("Train hard. Play louder. We will see you on the pitch.")}
  `;

  const html = renderEmailLayout({
    preheader: input.discountCode
      ? `Your code: ${input.discountCode}`
      : "Welcome to Yozaimpex",
    eyebrow: "Join the squad",
    title: "You are in",
    bodyHtml,
    primaryCta: { href: `${getSiteUrl()}/shop`, label: "Browse products" },
    footerNote: `You subscribed at ${getSiteUrl()}.`,
  });

  return { subject, text, html };
}