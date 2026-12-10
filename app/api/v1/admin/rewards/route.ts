import { NextRequest } from "next/server";
import { getDB, writeAuditLog } from "@/lib/db/cloudflare";
import { requireStaff } from "@/lib/auth/session";
import { adminRewardSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const staff = await requireStaff(["ADMIN"]);
  if (!staff) return Response.json({ error: "Akses khusus Admin" }, { status: 403 });

  const body = await request.json();
  const parsed = adminRewardSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Data hadiah tidak valid" }, { status: 400 });
  }

  const db = getDB();
  const id = parsed.data.id || `rew-${crypto.randomUUID().slice(0, 8)}`;

  if (parsed.data.id) {
    await db
      .prepare(
        `UPDATE rewards SET name = ?, description = ?, point_cost = ?, stock = ?, spin_weight = ?, reward_type = ?, is_active = ?
         WHERE id = ?`
      )
      .bind(
        parsed.data.name,
        parsed.data.description,
        parsed.data.point_cost,
        parsed.data.stock,
        parsed.data.spin_weight,
        parsed.data.reward_type,
        parsed.data.is_active,
        id
      )
      .run();
  } else {
    await db
      .prepare(
        `INSERT INTO rewards (id, name, description, point_cost, stock, spin_weight, reward_type, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        parsed.data.name,
        parsed.data.description,
        parsed.data.point_cost,
        parsed.data.stock,
        parsed.data.spin_weight,
        parsed.data.reward_type,
        parsed.data.is_active
      )
      .run();
  }

  await writeAuditLog(db, {
    actorId: staff.id,
    actorRole: staff.role,
    action: parsed.data.id ? "REWARD_UPDATED" : "REWARD_CREATED",
    entityType: "reward",
    entityId: id,
    metadata: parsed.data,
  });

  return Response.json({ ok: true, id });
}
