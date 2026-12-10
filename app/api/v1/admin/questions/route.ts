import { NextRequest } from "next/server";
import { getDB, writeAuditLog } from "@/lib/db/cloudflare";
import { requireStaff } from "@/lib/auth/session";
import { adminQuestionSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const staff = await requireStaff(["ADMIN"]);
  if (!staff) return Response.json({ error: "Akses khusus Admin" }, { status: 403 });

  const body = await request.json();
  const parsed = adminQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Data soal tidak valid" }, { status: 400 });
  }

  const db = getDB();
  const id = `q-${crypto.randomUUID().slice(0, 8)}`;

  await db
    .prepare(
      `INSERT INTO questions (id, game_id, question_text, options, correct_answer, explanation, difficulty, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, 99)`
    )
    .bind(
      id,
      parsed.data.game_id,
      parsed.data.question_text,
      JSON.stringify(parsed.data.options),
      parsed.data.correct_answer,
      parsed.data.explanation,
      parsed.data.difficulty
    )
    .run();

  await writeAuditLog(db, {
    actorId: staff.id,
    actorRole: staff.role,
    action: "QUESTION_CREATED",
    entityType: "question",
    entityId: id,
    metadata: { gameId: parsed.data.game_id },
  });

  return Response.json({ ok: true, id }, { status: 201 });
}
