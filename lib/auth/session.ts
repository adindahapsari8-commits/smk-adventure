import { cookies } from "next/headers";
import { getDB, getSessionSecret } from "@/lib/db/cloudflare";
import { sha256Hex, signToken, verifyToken } from "@/lib/auth/crypto";
import type { Player, StaffRole } from "@/types";

export const PLAYER_COOKIE_NAME = "smk_player_session";
export const STAFF_COOKIE_NAME = "smk_staff_session";

export interface StaffSession {
  id: string;
  username: string;
  fullName: string;
  role: StaffRole;
  exp: number;
}

export function buildCookieHeader(
  name: string,
  value: string,
  maxAgeSeconds = 60 * 60 * 24 * 7
): string {
  const isProd = process.env.NODE_ENV === "production";
  const parts = [
    `${name}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearCookieHeader(name: string): string {
  return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export async function getCurrentPlayer(): Promise<Player | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(PLAYER_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = await sha256Hex(rawToken);
  const db = getDB();
  const player = await db
    .prepare(
      "SELECT id, nickname, avatar, total_xp, total_points, level, spin_tickets, created_at FROM players WHERE player_token_hash = ?"
    )
    .bind(tokenHash)
    .first<Player>();

  return player ?? null;
}

export async function createStaffToken(staff: Omit<StaffSession, "exp">): Promise<string> {
  return signToken(
    {
      ...staff,
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
    },
    getSessionSecret()
  );
}

export async function getCurrentStaff(): Promise<StaffSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(STAFF_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyToken<StaffSession>(token, getSessionSecret());
  if (!payload || !payload.id || !payload.role) return null;
  return payload;
}

export async function requireStaff(allowedRoles: StaffRole[]): Promise<StaffSession | null> {
  const staff = await getCurrentStaff();
  if (!staff) return null;
  if (!allowedRoles.includes(staff.role)) return null;
  return staff;
}
