import { getDB } from "@/lib/db/cloudflare";
import {
  buildClearCookieHeader,
  getCurrentPlayer,
  PLAYER_COOKIE_NAME,
} from "@/lib/auth/session";
import { syncPlayerMissionsAndAchievements } from "@/features/gamification/engine";

export async function GET() {
  const player = await getCurrentPlayer();
  if (!player) {
    return Response.json({ player: null }, { status: 401 });
  }

  const db = getDB();
  await syncPlayerMissionsAndAchievements(db, player.id);

  const [missionsRes, achievementsRes, deptProgressRes, claimsRes, completedGamesRes] =
    await Promise.all([
      db
        .prepare(
          `SELECT m.id, m.code, m.title, m.description, m.mission_type, m.target_value,
                  m.xp_reward, m.point_reward, m.grants_spin,
                  COALESCE(pm.progress, 0) as progress, pm.completed_at, pm.claimed_at
           FROM missions m
           LEFT JOIN player_missions pm ON pm.mission_id = m.id AND pm.player_id = ?
           WHERE m.is_active = 1
           ORDER BY m.target_value ASC, m.id ASC`
        )
        .bind(player.id)
        .all(),
      db
        .prepare(
          `SELECT a.id, a.code, a.name, a.description, a.icon_url, a.condition_type, a.condition_value,
                  pa.earned_at
           FROM achievements a
           LEFT JOIN player_achievements pa ON pa.achievement_id = a.id AND pa.player_id = ?
           ORDER BY pa.earned_at DESC, a.condition_value ASC`
        )
        .bind(player.id)
        .all(),
      db
        .prepare(
          `SELECT d.id, d.code, d.slug, d.name, d.world_name, d.accent_color, d.description,
                  (SELECT COUNT(*) FROM games g WHERE g.department_id = d.id AND g.is_active = 1) as total_games,
                  (SELECT COUNT(DISTINCT gs.game_id) FROM game_sessions gs
                   JOIN games g ON g.id = gs.game_id
                   WHERE gs.player_id = ? AND gs.status = 'completed' AND g.department_id = d.id) as completed_games
           FROM departments d
           WHERE d.is_active = 1
           ORDER BY d.code ASC`
        )
        .bind(player.id)
        .all(),
      db
        .prepare(
          `SELECT rc.id, rc.reward_id, r.name as reward_name, rc.source_type, rc.claim_code,
                  rc.status, rc.created_at, rc.claimed_at
           FROM reward_claims rc
           JOIN rewards r ON r.id = rc.reward_id
           WHERE rc.player_id = ?
           ORDER BY rc.created_at DESC
           LIMIT 30`
        )
        .bind(player.id)
        .all(),
      db
        .prepare(
          "SELECT COUNT(DISTINCT game_id) as cnt FROM game_sessions WHERE player_id = ? AND status = 'completed'"
        )
        .bind(player.id)
        .first<{ cnt: number }>(),
    ]);

  return Response.json({
    player,
    missions: missionsRes.results,
    achievements: achievementsRes.results,
    departments: deptProgressRes.results,
    claims: claimsRes.results,
    completedGamesCount: completedGamesRes?.cnt ?? 0,
  });
}

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": buildClearCookieHeader(PLAYER_COOKIE_NAME),
    },
  });
}
