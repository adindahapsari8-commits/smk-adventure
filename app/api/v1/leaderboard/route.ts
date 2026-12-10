import { getDB, getGameConfig } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";

export async function GET() {
  const db = getDB();
  const [config, player, rows] = await Promise.all([
    getGameConfig(db),
    getCurrentPlayer(),
    db
      .prepare(
        `SELECT p.id, p.nickname, p.avatar, p.total_xp, p.level, p.created_at,
                (SELECT COUNT(*) FROM player_achievements pa WHERE pa.player_id = p.id) as badge_count
         FROM players p
         ORDER BY p.total_xp DESC, p.created_at ASC
         LIMIT 50`
      )
      .all<{
        id: string;
        nickname: string;
        avatar: string;
        total_xp: number;
        level: number;
        created_at: string;
        badge_count: number;
      }>(),
  ]);

  const entries = rows.results.map((r, idx) => ({
    rank: idx + 1,
    ...r,
  }));

  let myRank: number | null = null;
  if (player) {
    const found = entries.find((e) => e.id === player.id);
    if (found) {
      myRank = found.rank;
    } else {
      const higher = await db
        .prepare(
          "SELECT COUNT(*) as cnt FROM players WHERE total_xp > ? OR (total_xp = ? AND created_at < ?)"
        )
        .bind(player.total_xp, player.total_xp, player.created_at)
        .first<{ cnt: number }>();
      myRank = (higher?.cnt ?? 0) + 1;
    }
  }

  return Response.json(
    {
      leaderboardLocked: config.leaderboardLocked,
      eventTitle: config.eventTitle,
      entries,
      myRank,
      currentPlayerId: player?.id ?? null,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=5",
      },
    }
  );
}
