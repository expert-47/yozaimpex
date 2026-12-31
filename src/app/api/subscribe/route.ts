import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { newsletterWelcomeText } from "@/lib/mail-templates";
import { sendMail } from "@/lib/mail-smtp";
import { fetchNewsletterWelcomePromotion } from "@/lib/newsletter-promo";
import { checkRateLimit, clientIpFromHeaders } from "@/lib/rate-limit";

interface SubscribeBody {
  email?: string;
  company?: string;
}

export async function POST(request: NextRequest) {
  try {
    const ip = clientIpFromHeaders(request.headers);
    const limited = await checkRateLimit("subscribe", ip);
    if (!limited.ok) {
      return NextResponse.json({ error: limited.message }, { status: 429 });
    }

    const body = (await request.json()) as SubscribeBody;
    if (body.company?.trim()) {
      return NextResponse.json({ ok: true });
    }

    const email = (body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const now = new Date().toISOString();

    const { data: existing } = await admin
      .from("newsletter_subscribers")
      .select("id, unsubscribed_at")
      .eq("email", email)
      .maybeSingle();

    if (existing?.id && !existing.unsubscribed_at) {
      return NextResponse.json({ ok: true, already: true });
    }

    if (existing?.id) {
      const { error: updErr } = await admin
        .from("newsletter_subscribers")
        .update({
          unsubscribed_at: null,
          subscribed_at: now,
          source: "footer",
        })
        .eq("id", existing.id);
      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }
    } else {
      const { error: insErr } = await admin.from("newsletter_subscribers").insert({
        email,
        source: "footer",
        subscribed_at: now,
      });
      if (insErr) {
        if (insErr.code === "23505") {
          return NextResponse.json({ ok: true, already: true });
        }
        return NextResponse.json({ error: insErr.message }, { status: 500 });
      }
    }

    const promo = await fetchNewsletterWelcomePromotion();
    const welcome = newsletterWelcomeText(promo);
    await sendMail({
      to: email,
      subject: welcome.subject,
      text: welcome.text,
      html: welcome.html,
    });

    await admin
      .from("newsletter_subscribers")
      .update({ welcome_sent_at: now })
      .eq("email", email);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not complete subscription.",
      },
      { status: 500 }
    );
  }
}