import { NextRequest } from "next/server";
import { getDB } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";
import { submitAnswerSchema } from "@/lib/validation/schemas";
import { evaluateAnswer } from "@/features/games/evaluator";
import type { GameType } from "@/types";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const player = await getCurrentPlayer();
  if (!player) {
    return Response.json({ error: "Silakan registrasi terlebih dahulu" }, { status: 401 });
  }

  const { id: sessionId } = await context.params;
  const body = await request.json();
  const parsed = submitAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Payload jawaban tidak valid" },
      { status: 400 }
    );
  }

  const db = getDB();
  const session = await db
    .prepare(
      `SELECT gs.id, gs.player_id, gs.game_id, gs.status, g.game_type
       FROM game_sessions gs
       JOIN games g ON g.id = gs.game_id
       WHERE gs.id = ? AND gs.player_id = ?`
    )
    .bind(sessionId, player.id)
    .first<{
      id: string;
      player_id: string;
      game_id: string;
      status: string;
      game_type: GameType;
    }>();

  if (!session) {
    return Response.json({ error: "Sesi permainan tidak ditemukan" }, { status: 404 });
  }
  if (session.status !== "in_progress") {
    return Response.json({ error: "Sesi permainan sudah selesai" }, { status: 400 });
  }

  // Check idempotency or duplicate answer for same question
  const existingAnswer = await db
    .prepare(
      `SELECT sa.is_correct, q.explanation
       FROM session_answers sa
       JOIN questions q ON q.id = sa.question_id
       WHERE sa.session_id = ? AND (sa.question_id = ? OR sa.idempotency_key = ?)`
    )
    .bind(sessionId, parsed.data.questionId, parsed.data.idempotencyKey)
    .first<{ is_correct: number; explanation: string }>();

  if (existingAnswer) {
    return Response.json({
      isCorrect: existingAnswer.is_correct === 1,
      explanation: existingAnswer.explanation,
      duplicate: true,
    });
  }

  const question = await db
    .prepare(
      "SELECT id, correct_answer, explanation FROM questions WHERE id = ? AND game_id = ?"
    )
    .bind(parsed.data.questionId, session.game_id)
    .first<{ id: string; correct_answer: string; explanation: string }>();

  if (!question) {
    return Response.json({ error: "Soal tidak ditemukan dalam game ini" }, { status: 404 });
  }

  const isCorrect = evaluateAnswer(session.game_type, parsed.data.answer, question.correct_answer);

  await db
    .prepare(
      `INSERT INTO session_answers (id, session_id, question_id, submitted_answer, is_correct, idempotency_key)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(
      crypto.randomUUID(),
      sessionId,
      question.id,
      typeof parsed.data.answer === "string"
        ? parsed.data.answer
        : JSON.stringify(parsed.data.answer),
      isCorrect ? 1 : 0,
      parsed.data.idempotencyKey
    )
    .run();

  return Response.json({
    isCorrect,
    explanation: question.explanation,
    duplicate: false,
  });
}
