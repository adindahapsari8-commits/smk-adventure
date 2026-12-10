import { calculateLevel } from "@/types";

export async function awardXpAndPoints(
  db: D1Database,
  params: {
    playerId: string;
    transactionType:
      | "game_reward"
      | "mission_reward"
      | "department_bonus"
      | "all_departments_bonus"
      | "spin_bonus"
      | "admin_adjust";
    xpAmount: number;
    pointAmount: number;
    referenceId?: string | null;
    idempotencyKey: string;
    grantSpinTickets?: number;
  }
): Promise<{ applied: boolean; totalXp: number; totalPoints: number; level: number }> {
  // Check idempotency first
  const existing = await db
    .prepare("SELECT id FROM point_transactions WHERE idempotency_key = ?")
    .bind(params.idempotencyKey)
    .first<{ id: string }>();

  const player = await db
    .prepare("SELECT total_xp, total_points, level FROM players WHERE id = ?")
    .bind(params.playerId)
    .first<{ total_xp: number; total_points: number; level: number }>();

  if (!player) {
    throw new Error("Player not found");
  }

  if (existing) {
    return {
      applied: false,
      totalXp: player.total_xp,
      totalPoints: player.total_points,
      level: player.level,
    };
  }

  const newXp = Math.max(0, player.total_xp + params.xpAmount);
  const newPoints = Math.max(0, player.total_points + params.pointAmount);
  const newLevel = calculateLevel(newXp);
  const spinDelta = params.grantSpinTickets ?? 0;

  await db.batch([
    db
      .prepare(
        "INSERT INTO point_transactions (id, player_id, transaction_type, xp_amount, point_amount, reference_id, idempotency_key) VALUES (?, ?, ?, ?, ?, ?, ?)"
      )
      .bind(
        crypto.randomUUID(),
        params.playerId,
        params.transactionType,
        params.xpAmount,
        params.pointAmount,
        params.referenceId ?? null,
        params.idempotencyKey
      ),
    db
      .prepare(
        "UPDATE players SET total_xp = ?, total_points = ?, level = ?, spin_tickets = spin_tickets + ? WHERE id = ?"
      )
      .bind(newXp, newPoints, newLevel, spinDelta, params.playerId),
  ]);

  return { applied: true, totalXp: newXp, totalPoints: newPoints, level: newLevel };
}

export async function syncPlayerMissionsAndAchievements(
  db: D1Database,
  playerId: string
): Promise<{ newlyUnlockedBadges: Array<{ id: string; code: string; name: string }> }> {
  const stats = await db
    .prepare(
      `SELECT
        (SELECT COUNT(DISTINCT game_id) FROM game_sessions WHERE player_id = ? AND status = 'completed') as unique_games,
        (SELECT COUNT(*) FROM game_sessions gs JOIN games g ON g.id = gs.game_id WHERE gs.player_id = ? AND gs.status = 'completed' AND g.department_id = 'dept-dpib') as dpib_done,
        (SELECT COUNT(*) FROM game_sessions gs JOIN games g ON g.id = gs.game_id WHERE gs.player_id = ? AND gs.status = 'completed' AND g.department_id = 'dept-titl') as titl_done,
        (SELECT COUNT(*) FROM game_sessions gs JOIN games g ON g.id = gs.game_id WHERE gs.player_id = ? AND gs.status = 'completed' AND g.department_id = 'dept-tp') as tp_done,
        (SELECT COUNT(*) FROM game_sessions WHERE player_id = ? AND status = 'completed' AND score = 100) as perfect_scores,
        (SELECT total_xp FROM players WHERE id = ?) as total_xp`
    )
    .bind(playerId, playerId, playerId, playerId, playerId, playerId)
    .first<{
      unique_games: number;
      dpib_done: number;
      titl_done: number;
      tp_done: number;
      perfect_scores: number;
      total_xp: number;
    }>();

  if (!stats) return { newlyUnlockedBadges: [] };

  const deptsCompleted =
    (stats.dpib_done > 0 ? 1 : 0) +
    (stats.titl_done > 0 ? 1 : 0) +
    (stats.tp_done > 0 ? 1 : 0);

  // 1. Update Missions
  const missions = await db
    .prepare("SELECT id, mission_type, target_value FROM missions WHERE is_active = 1")
    .all<{ id: string; mission_type: string; target_value: number }>();

  const missionStatements: D1PreparedStatement[] = [];
  for (const m of missions.results) {
    let progress = 0;
    if (m.mission_type === "games_completed") progress = stats.unique_games;
    else if (m.mission_type === "dept_dpib") progress = stats.dpib_done > 0 ? 1 : 0;
    else if (m.mission_type === "dept_titl") progress = stats.titl_done > 0 ? 1 : 0;
    else if (m.mission_type === "dept_tp") progress = stats.tp_done > 0 ? 1 : 0;
    else if (m.mission_type === "all_departments") progress = deptsCompleted;

    const clamped = Math.min(progress, m.target_value);
    const isCompleted = clamped >= m.target_value;

    missionStatements.push(
      db
        .prepare(
          `INSERT INTO player_missions (id, player_id, mission_id, progress, completed_at)
           VALUES (?, ?, ?, ?, CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END)
           ON CONFLICT(player_id, mission_id) DO UPDATE SET
             progress = MAX(progress, excluded.progress),
             completed_at = COALESCE(completed_at, excluded.completed_at)`
        )
        .bind(crypto.randomUUID(), playerId, m.id, clamped, isCompleted ? 1 : 0)
    );
  }
  if (missionStatements.length > 0) {
    await db.batch(missionStatements);
  }

  // 2. Check Achievements
  const achievements = await db
    .prepare(
      `SELECT a.id, a.code, a.name, a.condition_type, a.condition_value, pa.earned_at
       FROM achievements a
       LEFT JOIN player_achievements pa ON pa.achievement_id = a.id AND pa.player_id = ?`
    )
    .bind(playerId)
    .all<{
      id: string;
      code: string;
      name: string;
      condition_type: string;
      condition_value: number;
      earned_at: string | null;
    }>();

  const newlyUnlockedBadges: Array<{ id: string; code: string; name: string }> = [];
  const badgeStatements: D1PreparedStatement[] = [];

  for (const a of achievements.results) {
    if (a.earned_at) continue;
    let earned = false;
    if (a.condition_type === "games_completed") earned = stats.unique_games >= a.condition_value;
    else if (a.condition_type === "dept_dpib_completed") earned = stats.dpib_done >= a.condition_value;
    else if (a.condition_type === "dept_titl_completed") earned = stats.titl_done >= a.condition_value;
    else if (a.condition_type === "dept_tp_completed") earned = stats.tp_done >= a.condition_value;
    else if (a.condition_type === "perfect_score") earned = stats.perfect_scores >= a.condition_value;
    else if (a.condition_type === "all_departments") earned = deptsCompleted >= a.condition_value;
    else if (a.condition_type === "total_xp") earned = stats.total_xp >= a.condition_value;

    if (earned) {
      newlyUnlockedBadges.push({ id: a.id, code: a.code, name: a.name });
      badgeStatements.push(
        db
          .prepare(
            "INSERT OR IGNORE INTO player_achievements (id, player_id, achievement_id) VALUES (?, ?, ?)"
          )
          .bind(crypto.randomUUID(), playerId, a.id)
      );
    }
  }

  if (badgeStatements.length > 0) {
    await db.batch(badgeStatements);
  }

  return { newlyUnlockedBadges };
}
