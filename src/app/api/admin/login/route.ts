import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";

interface AdminLoginBody {
  email?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AdminLoginBody;
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || "";

    if (!expectedEmail || !expectedPassword) {
      return NextResponse.json(
        {
          error:
            "Admin credentials are not configured in .env.local (ADMIN_EMAIL / ADMIN_PASSWORD).",
        },
        { status: 500 }
      );
    }

    if (email !== expectedEmail || password !== expectedPassword) {
      return NextResponse.json(
        { error: "Invalid admin email or password." },
        { status: 401 }
      );
    }

    const admin = createAdminClient();

    // Ensure Auth user exists and password stays synced with .env.local
    let userId: string | null = null;

    const { data: created, error: createErr } =
      await admin.auth.admin.createUser({
        email: expectedEmail,
        password: expectedPassword,
        email_confirm: true,
        user_metadata: { full_name: "Yozaimpex Admin" },
      });

    if (created?.user) {
      userId = created.user.id;
    } else if (createErr) {
      // User already exists in auth.users — look up ID and sync password
      const { data: profileRow } = await admin
        .from("profiles")
        .select("id")
        .eq("email", expectedEmail)
        .maybeSingle();

      if (profileRow?.id) {
        userId = String(profileRow.id);
      } else {
        const { data: listed } = await admin.auth.admin.listUsers({
          page: 1,
          perPage: 1000,
        });
        const match = listed?.users?.find(
          (u) => (u.email || "").toLowerCase() === expectedEmail
        );
        userId = match?.id ?? null;
      }

      if (!userId) {
        return NextResponse.json(
          { error: createErr.message || "Could not locate admin user." },
          { status: 500 }
        );
      }

      const { error: updateErr } = await admin.auth.admin.updateUserById(
        userId,
        {
          password: expectedPassword,
          email_confirm: true,
          user_metadata: { full_name: "Yozaimpex Admin" },
        }
      );
      if (updateErr) {
        return NextResponse.json(
          { error: updateErr.message },
          { status: 500 }
        );
      }
    }

    if (!userId) {
      return NextResponse.json(
        { error: "Unable to provision admin account." },
        { status: 500 }
      );
    }

    // Ensure public.profiles row exists with role = 'admin'
    const { error: profileErr } = await admin.from("profiles").upsert(
      {
        id: userId,
        email: expectedEmail,
        display_name: "Yozaimpex Admin",
        role: "admin",
        auth_provider: "password",
        disabled: false,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      if (
        profileErr.message.includes("relation") &&
        profileErr.message.includes("profiles")
      ) {
        return NextResponse.json(
          {
            error:
              "Database tables are not created yet. Run supabase/schema.sql in Supabase SQL Editor first.",
          },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { error: profileErr.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, email: expectedEmail, uid: userId });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Admin verification failed.",
      },
      { status: 500 }
    );
  }
}
