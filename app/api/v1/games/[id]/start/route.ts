import { getDB } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const player = await getCurrentPlayer();
  if (!player) {
    return Response.json({ error: "Silakan registrasi terlebih dahulu" }, { status: 401 });
  }

  const { id: gameId } = await context.params;
  const db = getDB();

  const game = await db
    .prepare(
      `SELECT g.id, g.department_id, g.title, g.game_type, g.description, g.difficulty,
              g.xp_reward, g.point_reward, d.code as dept_code, d.slug as dept_slug,
              d.world_name, d.accent_color
       FROM games g
       JOIN departments d ON d.id = g.department_id
       WHERE g.id = ? AND g.is_active = 1`
    )
    .bind(gameId)
    .first();

  if (!game) {
    return Response.json({ error: "Game tidak ditemukan" }, { status: 404 });
  }

  // NEVER select correct_answer in public start payload!
  const questionsRes = await db
    .prepare(
      `SELECT id, game_id, question_text, image_url, options, difficulty, sort_order
       FROM questions
       WHERE game_id = ?
       ORDER BY sort_order ASC, id ASC`
    )
    .bind(gameId)
    .all<{
      id: string;
      game_id: string;
      question_text: string;
      image_url: string | null;
      options: string;
      difficulty: string;
      sort_order: number;
    }>();

  if (questionsRes.results.length === 0) {
    return Response.json({ error: "Belum ada soal pada game ini" }, { status: 400 });
  }

  const alreadyCompleted = await db
    .prepare(
      "SELECT COUNT(*) as cnt FROM game_sessions WHERE player_id = ? AND game_id = ? AND status = 'completed'"
    )
    .bind(player.id, gameId)
    .first<{ cnt: number }>();

  const sessionId = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO game_sessions (id, player_id, game_id, score, correct_answers, total_questions, status)
       VALUES (?, ?, ?, 0, 0, ?, 'in_progress')`
    )
    .bind(sessionId, player.id, gameId, questionsRes.results.length)
    .run();

  const questions = questionsRes.results.map((q) => {
    let parsedOptions: unknown = [];
    try {
      parsedOptions = JSON.parse(q.options);
    } catch {
      parsedOptions = [];
    }
    return {
      id: q.id,
      game_id: q.game_id,
      question_text: q.question_text,
      image_url: q.image_url,
      options: parsedOptions,
      difficulty: q.difficulty,
      sort_order: q.sort_order,
    };
  });

  return Response.json(
    {
      sessionId,
      game,
      questions,
      alreadyCompletedBefore: (alreadyCompleted?.cnt ?? 0) > 0,
    },
    { status: 201 }
  );
}
