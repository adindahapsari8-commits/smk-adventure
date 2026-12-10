import { NextRequest } from "next/server";
import { ensureDefaultStaffAccounts, getDB, logEvent } from "@/lib/db/cloudflare";
import { verifyPassword } from "@/lib/auth/crypto";
import {
  buildClearCookieHeader,
  buildCookieHeader,
  createStaffToken,
  getCurrentStaff,
  STAFF_COOKIE_NAME,
} from "@/lib/auth/session";
import { staffLoginSchema } from "@/lib/validation/schemas";
import type { StaffRole } from "@/types";

export async function GET() {
  const staff = await getCurrentStaff();
  if (!staff) return Response.json({ staff: null }, { status: 401 });
  return Response.json({ staff });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = staffLoginSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Username atau password tidak valid" }, { status: 400 });
  }

  const db = getDB();
  await ensureDefaultStaffAccounts(db);

  const user = await db
    .prepare(
      "SELECT id, username, full_name, password_hash, role, is_active FROM admin_users WHERE username = ?"
    )
    .bind(parsed.data.username.toLowerCase())
    .first<{
      id: string;
      username: string;
      full_name: string;
      password_hash: string;
      role: StaffRole;
      is_active: number;
    }>();

  if (!user || user.is_active !== 1) {
    return Response.json({ error: "Username atau password salah" }, { status: 401 });
  }

  const valid = await verifyPassword(parsed.data.password, user.password_hash);
  if (!valid) {
    return Response.json({ error: "Username atau password salah" }, { status: 401 });
  }

  const token = await createStaffToken({
    id: user.id,
    username: user.username,
    fullName: user.full_name,
    role: user.role,
  });

  logEvent("info", "staff_login", { staffId: user.id, role: user.role });

  return new Response(
    JSON.stringify({
      ok: true,
      staff: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
      },
    }),
    {
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": buildCookieHeader(STAFF_COOKIE_NAME, token, 60 * 60 * 12),
      },
    }
  );
}

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": buildClearCookieHeader(STAFF_COOKIE_NAME),
    },
  });
}
