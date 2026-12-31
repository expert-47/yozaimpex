import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-auth";
import { getContactToEmail } from "@/lib/mail-config";
import { renderAdminEmailHtml } from "@/lib/mail-layout";
import { sendMail } from "@/lib/mail-smtp";
import { createAdminClient } from "@/utils/supabase/admin";

interface ReplyBody {
  threadId?: string;
  body?: string;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { threadId, body } = (await request.json()) as ReplyBody;
    const text = (body || "").trim();
    if (!threadId || text.length < 1) {
      return NextResponse.json(
        { error: "Thread and message body are required." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: thread, error: threadErr } = await admin
      .from("contact_threads")
      .select("*")
      .eq("id", threadId)
      .maybeSingle();

    if (threadErr || !thread) {
      return NextResponse.json({ error: "Thread not found." }, { status: 404 });
    }

    const to = String(thread.visitor_email || "").trim();
    if (!to) {
      return NextResponse.json(
        { error: "Thread has no recipient email." },
        { status: 400 }
      );
    }

    const subject =
      String(thread.subject || "Your message").startsWith("Re:")
        ? String(thread.subject)
        : `Re: ${thread.subject || "Your message"}`;

    const { data: lastIn } = await admin
      .from("contact_messages")
      .select("message_id")
      .eq("thread_id", threadId)
      .not("message_id", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const sent = await sendMail({
      to,
      subject,
      text,
      html: renderAdminEmailHtml(text, "Reply from Yozaimpex"),
      replyTo: getContactToEmail(),
      inReplyTo: lastIn?.message_id ? String(lastIn.message_id) : undefined,
      references: lastIn?.message_id ? String(lastIn.message_id) : undefined,
    });

    const now = new Date().toISOString();
    const { error: insErr } = await admin.from("contact_messages").insert({
      thread_id: threadId,
      direction: "outbound",
      from_email: getContactToEmail(),
      to_email: to,
      subject,
      body_text: text,
      message_id: sent.messageId,
      admin_email: auth.adminEmail,
    });

    if (insErr) {
      return NextResponse.json({ error: insErr.message }, { status: 500 });
    }

    await admin
      .from("contact_threads")
      .update({ status: "replied", updated_at: now })
      .eq("id", threadId);

    return NextResponse.json({ ok: true, messageId: sent.messageId });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Could not send reply.",
      },
      { status: 500 }
    );
  }
}