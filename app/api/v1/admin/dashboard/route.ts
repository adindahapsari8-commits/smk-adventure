import { getDB, getGameConfig, getSchoolProfile } from "@/lib/db/cloudflare";
import { requireStaff } from "@/lib/auth/session";

export async function GET() {
  const staff = await requireStaff(["ADMIN"]);
  if (!staff) {
    return Response.json({ error: "Akses khusus Admin" }, { status: 403 });
  }

  const db = getDB();
  const [
    kpiRow,
    popularGames,
    popularDepts,
    rewards,
    games,
    players,
    auditLogs,
    gameConfig,
    schoolProfile,
  ] = await Promise.all([
    db
      .prepare(
        `SELECT
          (SELECT COUNT(*) FROM players) as total_players,
          (SELECT COUNT(DISTINCT player_id) FROM game_sessions WHERE status = 'completed') as active_players,
          (SELECT COUNT(*) FROM game_sessions WHERE status = 'completed') as total_completed_games,
          (SELECT COUNT(*) FROM reward_claims WHERE status = 'claimed') as total_claimed_rewards,
          (SELECT COUNT(*) FROM reward_claims WHERE status = 'pending') as pending_claims,
          (SELECT COUNT(*) FROM spin_records) as total_spins`
      )
      .first(),
    db
      .prepare(
        `SELECT g.id, g.title, g.game_type, d.code as dept_code,
                COUNT(gs.id) as play_count,
                ROUND(AVG(gs.score), 1) as avg_score
         FROM games g
         JOIN departments d ON d.id = g.department_id
         LEFT JOIN game_sessions gs ON gs.game_id = g.id AND gs.status = 'completed'
         GROUP BY g.id
         ORDER BY play_count DESC`
      )
      .all(),
    db
      .prepare(
        `SELECT d.code, d.name, d.world_name, COUNT(gs.id) as play_count
         FROM departments d
         LEFT JOIN games g ON g.department_id = d.id
         LEFT JOIN game_sessions gs ON gs.game_id = g.id AND gs.status = 'completed'
         GROUP BY d.id
         ORDER BY play_count DESC`
      )
      .all(),
    db.prepare("SELECT * FROM rewards ORDER BY point_cost ASC").all(),
    db
      .prepare(
        `SELECT g.*, d.code as dept_code,
                (SELECT COUNT(*) FROM questions q WHERE q.game_id = g.id) as question_count
         FROM games g
         JOIN departments d ON d.id = g.department_id
         ORDER BY d.code ASC, g.id ASC`
      )
      .all(),
    db
      .prepare(
        `SELECT id, nickname, avatar, total_xp, total_points, level, spin_tickets, created_at
         FROM players
         ORDER BY total_xp DESC, created_at ASC
         LIMIT 100`
      )
      .all(),
    db
      .prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50")
      .all(),
    getGameConfig(db),
    getSchoolProfile(db),
  ]);

  return Response.json({
    staff,
    kpi: kpiRow,
    popularGames: popularGames.results,
    popularDepts: popularDepts.results,
    rewards: rewards.results,
    games: games.results,
    players: players.results,
    auditLogs: auditLogs.results,
    gameConfig,
    schoolProfile,
  });
}
