import { getDB } from "@/lib/db/cloudflare";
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

  const { id: missionId } = await context.params;
  const db = getDB();

  const row = await db
    .prepare(
      `SELECT m.id, m.title, m.xp_reward, m.point_reward, m.grants_spin,
              pm.completed_at, pm.claimed_at
       FROM missions m
       JOIN player_missions pm ON pm.mission_id = m.id AND pm.player_id = ?
       WHERE m.id = ? AND m.is_active = 1`
    )
    .bind(player.id, missionId)
    .first<{
      id: string;
      title: string;
      xp_reward: number;
      point_reward: number;
      grants_spin: number;
      completed_at: string | null;
      claimed_at: string | null;
    }>();

  if (!row) {
    return Response.json({ error: "Misi tidak ditemukan" }, { status: 404 });
  }
  if (!row.completed_at) {
    return Response.json({ error: "Misi belum selesai" }, { status: 400 });
  }
  if (row.claimed_at) {
    return Response.json({ error: "Hadiah misi sudah pernah diklaim" }, { status: 409 });
  }

  const updateRes = await db
    .prepare(
      "UPDATE player_missions SET claimed_at = datetime('now') WHERE player_id = ? AND mission_id = ? AND claimed_at IS NULL"
    )
    .bind(player.id, missionId)
    .run();

  if ((updateRes.meta?.changes ?? 0) === 0) {
    return Response.json({ error: "Hadiah misi sudah diklaim" }, { status: 409 });
  }

  const reward = await awardXpAndPoints(db, {
    playerId: player.id,
    transactionType: "mission_reward",
    xpAmount: row.xp_reward,
    pointAmount: row.point_reward,
    referenceId: missionId,
    idempotencyKey: `mission-claim-${player.id}-${missionId}`,
    grantSpinTickets: row.grants_spin ? 1 : 0,
  });

  const { newlyUnlockedBadges } = await syncPlayerMissionsAndAchievements(db, player.id);

  return Response.json({
    ok: true,
    missionTitle: row.title,
    xpEarned: row.xp_reward,
    pointsEarned: row.point_reward,
    spinTicketGranted: row.grants_spin === 1,
    playerStats: reward,
    newlyUnlockedBadges,
  });
}
