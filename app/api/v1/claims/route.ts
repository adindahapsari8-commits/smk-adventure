import { NextRequest } from "next/server";
import { getDB } from "@/lib/db/cloudflare";
import { requireStaff } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const staff = await requireStaff(["ADMIN", "OPERATOR"]);
  if (!staff) {
    return Response.json({ error: "Unauthorized" }, { status: 403 });
  }

  const search = request.nextUrl.searchParams.get("q")?.trim() || "";
  const db = getDB();

  const [claimsRes, playersRes, rewardsRes] = await Promise.all([
    db
      .prepare(
        `SELECT rc.id, rc.claim_code, rc.source_type, rc.status, rc.created_at, rc.claimed_at,
                p.nickname as player_nickname, p.avatar as player_avatar,
                r.name as reward_name
         FROM reward_claims rc
         JOIN players p ON p.id = rc.player_id
         JOIN rewards r ON r.id = rc.reward_id
         ORDER BY CASE WHEN rc.status = 'pending' THEN 0 ELSE 1 END, rc.created_at DESC
         LIMIT 100`
      )
      .all(),
    search
      ? db
          .prepare(
            `SELECT id, nickname, avatar, total_xp, total_points, level, spin_tickets, created_at
             FROM players
             WHERE nickname LIKE ?
             ORDER BY total_xp DESC
             LIMIT 30`
          )
          .bind(`%${search}%`)
          .all()
      : db
          .prepare(
            `SELECT id, nickname, avatar, total_xp, total_points, level, spin_tickets, created_at
             FROM players
             ORDER BY created_at DESC
             LIMIT 30`
          )
          .all(),
    db
      .prepare("SELECT id, name, point_cost, stock, spin_weight, reward_type, is_active FROM rewards ORDER BY point_cost ASC")
      .all(),
  ]);

  return Response.json({
    staff,
    claims: claimsRes.results,
    players: playersRes.results,
    rewards: rewardsRes.results,
  });
}
