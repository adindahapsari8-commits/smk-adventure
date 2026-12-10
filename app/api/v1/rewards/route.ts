import { getDB } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";

export async function GET() {
  const db = getDB();
  const player = await getCurrentPlayer();

  const rewardsRes = await db
    .prepare(
      `SELECT id, name, description, image_url, point_cost, stock, spin_weight, reward_type, is_active
       FROM rewards
       WHERE is_active = 1
       ORDER BY point_cost ASC`
    )
    .all();

  let claims: unknown[] = [];
  if (player) {
    const claimsRes = await db
      .prepare(
        `SELECT rc.id, rc.reward_id, r.name as reward_name, rc.source_type, rc.claim_code,
                rc.status, rc.created_at, rc.claimed_at
         FROM reward_claims rc
         JOIN rewards r ON r.id = rc.reward_id
         WHERE rc.player_id = ?
         ORDER BY rc.created_at DESC`
      )
      .bind(player.id)
      .all();
    claims = claimsRes.results;
  }

  return Response.json({
    rewards: rewardsRes.results,
    player: player
      ? {
          id: player.id,
          nickname: player.nickname,
          total_points: player.total_points,
          spin_tickets: player.spin_tickets,
        }
      : null,
    claims,
  });
}
