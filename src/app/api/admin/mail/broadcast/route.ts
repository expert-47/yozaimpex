import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-auth";
import { getContactToEmail } from "@/lib/mail-config";
import { renderAdminEmailHtml } from "@/lib/mail-layout";
import { sendMail } from "@/lib/mail-smtp";
import { createAdminClient } from "@/utils/supabase/admin";

interface BroadcastBody {
  subject?: string;
  body?: string;
}

const MAX_RECIPIENTS = 200;

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { subject, body } = (await request.json()) as BroadcastBody;
    const subj = (subject || "").trim();
    const text = (body || "").trim();
    if (!subj || !text) {
      return NextResponse.json(
        { error: "Subject and body are required." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: rows, error } = await admin
      .from("newsletter_subscribers")
      .select("email")
      .is("unsubscribed_at", null)
      .order("subscribed_at", { ascending: false })
      .limit(MAX_RECIPIENTS);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const emails = (rows || [])
      .map((r) => String(r.email || "").trim().toLowerCase())
      .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));

    let sent = 0;
    const failures: string[] = [];
    for (const email of emails) {
      try {
        await sendMail({
          to: email,
          subject: subj,
          text,
          html: renderAdminEmailHtml(text, subj),
          replyTo: getContactToEmail(),
        });
        sent++;
      } catch {
        failures.push(email);
      }
    }

    return NextResponse.json({
      ok: true,
      sent,
      failed: failures.length,
      cappedAt: MAX_RECIPIENTS,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Broadcast failed.",
      },
      { status: 500 }
    );
  }
}