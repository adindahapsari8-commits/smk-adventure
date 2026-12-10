import { NextRequest } from "next/server";
import { getDB, writeAuditLog } from "@/lib/db/cloudflare";
import { requireStaff } from "@/lib/auth/session";
import { adminGameConfigSchema } from "@/lib/validation/schemas";

export async function PUT(request: NextRequest) {
  const staff = await requireStaff(["ADMIN"]);
  if (!staff) return Response.json({ error: "Akses khusus Admin" }, { status: 403 });

  const body = (await request.json()) as {
    gameConfig?: unknown;
    schoolProfile?: Record<string, unknown>;
  };
  const db = getDB();

  if (body.gameConfig) {
    const parsed = adminGameConfigSchema.safeParse(body.gameConfig);
    if (!parsed.success) {
      return Response.json({ error: "Konfigurasi game tidak valid" }, { status: 400 });
    }
    await db
      .prepare(
        "INSERT INTO app_settings (key, value, updated_at) VALUES ('game_config', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')"
      )
      .bind(JSON.stringify(parsed.data))
      .run();

    await writeAuditLog(db, {
      actorId: staff.id,
      actorRole: staff.role,
      action: "GAME_CONFIG_UPDATED",
      entityType: "app_settings",
      entityId: "game_config",
      metadata: parsed.data,
    });
  }

  if (body.schoolProfile) {
    await db
      .prepare(
        "INSERT INTO app_settings (key, value, updated_at) VALUES ('school_profile', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')"
      )
      .bind(JSON.stringify(body.schoolProfile))
      .run();

    await writeAuditLog(db, {
      actorId: staff.id,
      actorRole: staff.role,
      action: "SCHOOL_PROFILE_UPDATED",
      entityType: "app_settings",
      entityId: "school_profile",
      metadata: { schoolName: body.schoolProfile.schoolName },
    });
  }

  return Response.json({ ok: true });
}
