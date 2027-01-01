import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { getContactToEmail } from "@/lib/mail-config";
import {
  contactAutoReplyText,
  contactStaffNotificationText,
} from "@/lib/mail-templates";
import { sendMail } from "@/lib/mail-smtp";
import { checkRateLimit, clientIpFromHeaders } from "@/lib/rate-limit";

interface ContactBody {
  name?: string;
  email?: string;
  message?: string;
  company?: string;
  product?: string;
}

export async function POST(request: NextRequest) {
  try {
    const ip = clientIpFromHeaders(request.headers);
    const limited = await checkRateLimit("contact", ip);
    if (!limited.ok) {
      return NextResponse.json({ error: limited.message }, { status: 429 });
    }

    const body = (await request.json()) as ContactBody;
    if (body.company?.trim()) {
      return NextResponse.json({ ok: true });
    }

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const message = (body.message || "").trim();

    if (!name) {
      return NextResponse.json({ error: "Your name is required." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Message should be at least 10 characters." },
        { status: 400 }
      );
    }

    const product = (body.product || "").replace(/\s+/g, " ").trim().slice(0, 120);
    const subject = product
      ? `Product enquiry: ${product}`
      : "Website contact form";
    const fullMessage =
      product && !message.toLowerCase().includes(product.toLowerCase())
        ? `Product: ${product}\n\n${message}`
        : message;

    const now = new Date().toISOString();
    const admin = createAdminClient();

    const { data: thread, error: threadErr } = await admin
      .from("contact_threads")
      .insert({
        visitor_name: name,
        visitor_email: email,
        subject,
        status: "new",
        source: "web_form",
        updated_at: now,
      })
      .select("id")
      .single();

    if (threadErr || !thread) {
      return NextResponse.json(
        { error: threadErr?.message || "Could not save your message." },
        { status: 500 }
      );
    }

    const { error: msgErr } = await admin.from("contact_messages").insert({
      thread_id: thread.id,
      direction: "inbound",
      from_email: email,
      to_email: getContactToEmail(),
      subject,
      body_text: fullMessage,
    });

    if (msgErr) {
      return NextResponse.json(
        { error: msgErr.message || "Could not save your message." },
        { status: 500 }
      );
    }

    const staff = contactStaffNotificationText({
      name,
      email,
      message: fullMessage,
      subject,
    });
    await sendMail({
      to: getContactToEmail(),
      subject: staff.subject,
      text: staff.text,
      html: staff.html,
      replyTo: email,
    });

    const auto = contactAutoReplyText({ name });
    await sendMail({
      to: email,
      subject: auto.subject,
      text: auto.text,
      html: auto.html,
    });

    return NextResponse.json({ ok: true, threadId: thread.id });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not send your message.",
      },
      { status: 500 }
    );
  }
}