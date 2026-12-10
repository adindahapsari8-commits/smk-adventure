import { NextRequest } from "next/server";
import { getDB, logEvent } from "@/lib/db/cloudflare";
import { randomToken, sha256Hex } from "@/lib/auth/crypto";
import {
  buildCookieHeader,
  getCurrentPlayer,
  PLAYER_COOKIE_NAME,
} from "@/lib/auth/session";
import { registerPlayerSchema } from "@/lib/validation/schemas";
import { syncPlayerMissionsAndAchievements } from "@/features/gamification/engine";

export async function POST(request: NextRequest) {
  try {
    const existing = await getCurrentPlayer();
    if (existing) {
      return Response.json({
        player: existing,
        alreadyRegistered: true,
      });
    }

    const body = await request.json();
    const parsed = registerPlayerSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Input tidak valid" },
        { status: 400 }
      );
    }

    const db = getDB();
    const playerId = crypto.randomUUID();
    const rawToken = randomToken(32);
    const tokenHash = await sha256Hex(rawToken);

    // Give 1 starter welcome mission tracking right away
    await db
      .prepare(
        `INSERT INTO players (id, nickname, avatar, player_token_hash, total_xp, total_points, level, spin_tickets)
         VALUES (?, ?, ?, ?, 0, 0, 1, 0)`
      )
      .bind(playerId, parsed.data.nickname, parsed.data.avatar, tokenHash)
      .run();

    await syncPlayerMissionsAndAchievements(db, playerId);

    const player = await db
      .prepare(
        "SELECT id, nickname, avatar, total_xp, total_points, level, spin_tickets, created_at FROM players WHERE id = ?"
      )
      .bind(playerId)
      .first();

    logEvent("info", "player_registered", { playerId, nickname: parsed.data.nickname });

    return new Response(JSON.stringify({ player, alreadyRegistered: false }), {
      status: 201,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": buildCookieHeader(PLAYER_COOKIE_NAME, rawToken, 60 * 60 * 24 * 14),
      },
    });
  } catch (err) {
    logEvent("error", "player_register_failed", { error: String(err) });
    return Response.json({ error: "Gagal mendaftarkan pemain" }, { status: 500 });
  }
}
