import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-auth";
import { getContactToEmail } from "@/lib/mail-config";
import { renderAdminEmailHtml } from "@/lib/mail-layout";
import { sendMail } from "@/lib/mail-smtp";

interface ComposeBody {
  to?: string;
  subject?: string;
  body?: string;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { to, subject, body } = (await request.json()) as ComposeBody;
    const email = (to || "").trim().toLowerCase();
    const subj = (subject || "").trim();
    const text = (body || "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Valid recipient required." }, { status: 400 });
    }
    if (!subj || !text) {
      return NextResponse.json(
        { error: "Subject and body are required." },
        { status: 400 }
      );
    }

    const sent = await sendMail({
      to: email,
      subject: subj,
      text,
      html: renderAdminEmailHtml(text, subj),
      replyTo: getContactToEmail(),
    });

    return NextResponse.json({ ok: true, messageId: sent.messageId });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Could not send email.",
      },
      { status: 500 }
    );
  }
}