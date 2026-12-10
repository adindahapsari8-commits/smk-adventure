import { getDB } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = getDB();
  const player = await getCurrentPlayer();

  const department = await db
    .prepare(
      "SELECT id, code, slug, name, world_name, accent_color, description, image_url FROM departments WHERE (slug = ? OR id = ?) AND is_active = 1"
    )
    .bind(slug.toLowerCase(), slug)
    .first();

  if (!department) {
    return Response.json({ error: "Jurusan tidak ditemukan" }, { status: 404 });
  }

  const gamesRes = await db
    .prepare(
      `SELECT g.id, g.department_id, g.title, g.game_type, g.description, g.difficulty,
              g.xp_reward, g.point_reward,
              (SELECT COUNT(*) FROM questions q WHERE q.game_id = g.id) as question_count
       FROM games g
       WHERE g.department_id = ? AND g.is_active = 1
       ORDER BY g.id ASC`
    )
    .bind(department.id)
    .all();

  let completedMap = new Map<string, number>();
  if (player) {
    const done = await db
      .prepare(
        `SELECT game_id, MAX(score) as best_score
         FROM game_sessions
         WHERE player_id = ? AND status = 'completed'
         GROUP BY game_id`
      )
      .bind(player.id)
      .all<{ game_id: string; best_score: number }>();
    completedMap = new Map(done.results.map((r) => [r.game_id, r.best_score]));
  }

  const games = gamesRes.results.map((g) => ({
    ...g,
    completed: completedMap.has(String(g.id)),
    best_score: completedMap.get(String(g.id)) ?? null,
  }));

  return Response.json({ department, games });
}
