import { getDB, getGameConfig, logEvent } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";
import { awardXpAndPoints, syncPlayerMissionsAndAchievements } from "@/features/gamification/engine";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const player = await getCurrentPlayer();
  if (!player) {
    return Response.json({ error: "Silakan registrasi terlebih dahulu" }, { status: 401 });
  }

  const { id: sessionId } = await context.params;
  const db = getDB();

  const session = await db
    .prepare(
      `SELECT gs.id, gs.player_id, gs.game_id, gs.total_questions, gs.status,
              gs.score, gs.correct_answers, gs.xp_earned, gs.points_earned,
              g.title, g.xp_reward, g.point_reward, g.department_id
       FROM game_sessions gs
       JOIN games g ON g.id = gs.game_id
       WHERE gs.id = ? AND gs.player_id = ?`
    )
    .bind(sessionId, player.id)
    .first<{
      id: string;
      player_id: string;
      game_id: string;
      total_questions: number;
      status: string;
      score: number;
      correct_answers: number;
      xp_earned: number;
      points_earned: number;
      title: string;
      xp_reward: number;
      point_reward: number;
      department_id: string;
    }>();

  if (!session) {
    return Response.json({ error: "Sesi permainan tidak ditemukan" }, { status: 404 });
  }

  if (session.status === "completed") {
    return Response.json({
      sessionId: session.id,
      score: session.score,
      correctAnswers: session.correct_answers,
      totalQuestions: session.total_questions,
      xpEarned: session.xp_earned,
      pointsEarned: session.points_earned,
      alreadyAwardedBefore: false,
      newlyUnlockedBadges: [],
    });
  }

  const answerStats = await db
    .prepare(
      "SELECT COUNT(*) as answered, SUM(is_correct) as correct FROM session_answers WHERE session_id = ?"
    )
    .bind(sessionId)
    .first<{ answered: number; correct: number | null }>();

  const correctAnswers = Number(answerStats?.correct ?? 0);
  const totalQuestions = Math.max(1, session.total_questions);
  const score = Math.round((correctAnswers / totalQuestions) * 100);

  // Business Rule: Do NOT award repeated points for completing the exact same game twice
  const prevCompleted = await db
    .prepare(
      "SELECT COUNT(*) as cnt FROM game_sessions WHERE player_id = ? AND game_id = ? AND status = 'completed'"
    )
    .bind(player.id, session.game_id)
    .first<{ cnt: number }>();

  const alreadyAwardedBefore = (prevCompleted?.cnt ?? 0) > 0;
  const config = await getGameConfig(db);

  let xpEarned = 0;
  let pointsEarned = 0;

  if (!alreadyAwardedBefore && !config.leaderboardLocked) {
    xpEarned = correctAnswers * config.xpPerCorrect + session.xp_reward;
    pointsEarned = correctAnswers * config.pointsPerCorrect + session.point_reward;
  }

  const updateRes = await db
    .prepare(
      `UPDATE game_sessions
       SET score = ?, correct_answers = ?, xp_earned = ?, points_earned = ?,
           status = 'completed', completed_at = datetime('now')
       WHERE id = ? AND status = 'in_progress'`
    )
    .bind(score, correctAnswers, xpEarned, pointsEarned, sessionId)
    .run();

  if ((updateRes.meta?.changes ?? 0) === 0) {
    return Response.json({ error: "Sesi sudah diproses" }, { status: 409 });
  }

  let playerStats = {
    totalXp: player.total_xp,
    totalPoints: player.total_points,
    level: player.level,
  };

  if (xpEarned > 0 || pointsEarned > 0) {
    const awarded = await awardXpAndPoints(db, {
      playerId: player.id,
      transactionType: "game_reward",
      xpAmount: xpEarned,
      pointAmount: pointsEarned,
      referenceId: sessionId,
      idempotencyKey: `game-complete-${player.id}-${session.game_id}`,
    });
    playerStats = {
      totalXp: awarded.totalXp,
      totalPoints: awarded.totalPoints,
      level: awarded.level,
    };
  }

  const { newlyUnlockedBadges } = await syncPlayerMissionsAndAchievements(db, player.id);

  logEvent("info", "game_completed", {
    playerId: player.id,
    gameId: session.game_id,
    score,
    xpEarned,
    pointsEarned,
  });

  return Response.json({
    sessionId,
    gameTitle: session.title,
    score,
    correctAnswers,
    totalQuestions,
    xpEarned,
    pointsEarned,
    alreadyAwardedBefore,
    leaderboardLocked: config.leaderboardLocked,
    playerStats,
    newlyUnlockedBadges,
  });
}
