import { getDB } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";

export async function GET() {
  const db = getDB();
  const player = await getCurrentPlayer();

  const res = await db
    .prepare(
      `SELECT d.id, d.code, d.slug, d.name, d.world_name, d.accent_color, d.description, d.image_url,
              (SELECT COUNT(*) FROM games g WHERE g.department_id = d.id AND g.is_active = 1) as total_games
       FROM departments d
       WHERE d.is_active = 1
       ORDER BY d.code ASC`
    )
    .all();

  if (!player) {
    return Response.json({ departments: res.results });
  }

  const completed = await db
    .prepare(
      `SELECT g.department_id, COUNT(DISTINCT gs.game_id) as completed_games
       FROM game_sessions gs
       JOIN games g ON g.id = gs.game_id
       WHERE gs.player_id = ? AND gs.status = 'completed'
       GROUP BY g.department_id`
    )
    .bind(player.id)
    .all<{ department_id: string; completed_games: number }>();

  const completedMap = new Map(completed.results.map((r) => [r.department_id, r.completed_games]));
  const departments = res.results.map((d) => ({
    ...d,
    completed_games: completedMap.get(String(d.id)) ?? 0,
  }));

  return Response.json({ departments });
}
