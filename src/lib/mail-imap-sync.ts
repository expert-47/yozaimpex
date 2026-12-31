import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { createAdminClient } from "@/utils/supabase/admin";
import { getImapConfig } from "@/lib/mail-config";

function parseAddressList(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value
      .map((a) => (typeof a === "object" && a && "address" in a ? String(a.address) : ""))
      .filter(Boolean)
      .join(", ");
  }
  if (typeof value === "object" && value && "text" in value) {
    return String((value as { text?: string }).text || "");
  }
  return "";
}

function displayNameFrom(parsed: {
  from?: { value?: { name?: string; address?: string }[] };
}): string {
  const first = parsed.from?.value?.[0];
  if (first?.name?.trim()) return first.name.trim();
  if (first?.address) return first.address.split("@")[0] || "Guest";
  return "Guest";
}

function emailFrom(parsed: {
  from?: { value?: { address?: string }[] };
}): string {
  return parsed.from?.value?.[0]?.address?.trim().toLowerCase() || "";
}

export interface ImapSyncResult {
  imported: number;
  skipped: number;
  lastUid: number;
}

export async function syncInboundMailbox(): Promise<ImapSyncResult> {
  const cfg = getImapConfig();
  if (!cfg) {
    throw new Error(
      "IMAP is not configured. Set IMAP_HOST, IMAP_USER, and IMAP_PASSWORD."
    );
  }

  const admin = createAdminClient();
  const { data: stateRow } = await admin
    .from("mail_sync_state")
    .select("last_uid")
    .eq("id", "default")
    .maybeSingle();

  let lastUid = Number(stateRow?.last_uid ?? 0);
  let imported = 0;
  let skipped = 0;
  let maxUid = lastUid;

  const client = new ImapFlow({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 993,
    auth: { user: cfg.user, pass: cfg.password },
    logger: false,
  });

  await client.connect();
  try {
    const lock = await client.getMailboxLock("INBOX");
    try {
      const range = lastUid > 0 ? `${lastUid + 1}:*` : "1:50";
      for await (const msg of client.fetch(range, {
        uid: true,
        source: true,
      })) {
        const uid = Number(msg.uid);
        if (uid > maxUid) maxUid = uid;
        if (uid <= lastUid) {
          skipped++;
          continue;
        }
        if (!msg.source) {
          skipped++;
          continue;
        }

        const parsed = await simpleParser(msg.source);
        const messageId = parsed.messageId?.trim();
        if (messageId) {
          const { data: existing } = await admin
            .from("contact_messages")
            .select("id")
            .eq("message_id", messageId)
            .maybeSingle();
          if (existing?.id) {
            skipped++;
            continue;
          }
        }

        const visitorEmail = emailFrom(parsed);
        const visitorName = displayNameFrom(parsed);
        const subject =
          parsed.subject?.trim() || "(No subject)";
        const bodyText = parsed.text?.trim() || parsed.html?.toString() || "";
        const bodyHtml =
          typeof parsed.html === "string" ? parsed.html : undefined;
        const now = new Date().toISOString();

        let threadId: string | null = null;
        const inReplyTo = parsed.inReplyTo?.trim();
        if (inReplyTo) {
          const { data: parentMsg } = await admin
            .from("contact_messages")
            .select("thread_id")
            .eq("message_id", inReplyTo)
            .maybeSingle();
          threadId = parentMsg?.thread_id ? String(parentMsg.thread_id) : null;
        }

        if (!threadId) {
          const { data: thread, error: threadErr } = await admin
            .from("contact_threads")
            .insert({
              visitor_name: visitorName,
              visitor_email: visitorEmail,
              subject,
              status: "new",
              source: "imap",
              external_message_id: messageId || `imap-uid-${uid}`,
              updated_at: now,
            })
            .select("id")
            .single();
          if (threadErr || !thread) {
            skipped++;
            continue;
          }
          threadId = String(thread.id);
        } else {
          await admin
            .from("contact_threads")
            .update({ updated_at: now, status: "new" })
            .eq("id", threadId);
        }

        const { error: msgErr } = await admin.from("contact_messages").insert({
          thread_id: threadId,
          direction: "inbound",
          from_email: visitorEmail || parseAddressList(parsed.from),
          to_email: parseAddressList(parsed.to) || cfg.user,
          subject,
          body_text: bodyText.slice(0, 50000),
          body_html: bodyHtml ? bodyHtml.slice(0, 100000) : null,
          message_id: messageId || `imap-uid-${uid}@yozaimpex`,
        });

        if (msgErr) {
          skipped++;
          continue;
        }
        imported++;
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }

  await admin.from("mail_sync_state").upsert({
    id: "default",
    last_uid: maxUid,
    updated_at: new Date().toISOString(),
  });

  return { imported, skipped, lastUid: maxUid };
}