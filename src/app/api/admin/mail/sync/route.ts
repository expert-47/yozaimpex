import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-auth";
import { syncInboundMailbox } from "@/lib/mail-imap-sync";

export async function POST() {
  const auth = await requireAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  try {
    const result = await syncInboundMailbox();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Mailbox sync failed.",
      },
      { status: 500 }
    );
  }
}