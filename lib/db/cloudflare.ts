import { env } from "cloudflare:workers";
import { hashPassword } from "@/lib/auth/crypto";
import type { GameConfig, SchoolProfile } from "@/types";

export interface CloudflareAppEnv {
  DB: D1Database;
  ASSETS_BUCKET?: R2Bucket;
  APP_SESSION_SECRET?: string;
}

export function getAppEnv(): CloudflareAppEnv {
  return env as unknown as CloudflareAppEnv;
}

export function getDB(): D1Database {
  const db = getAppEnv().DB;
  if (!db) {
    throw new Error("Cloudflare D1 binding (DB) is not available.");
  }
  return db;
}

export function getSessionSecret(): string {
  return getAppEnv().APP_SESSION_SECRET || "dev-smk-adventure-session-secret-change-in-prod";
}

export function logEvent(
  level: "info" | "warn" | "error",
  event: string,
  meta: Record<string, unknown> = {}
) {
  console[level](
    JSON.stringify({
      ts: new Date().toISOString(),
      service: "smk-adventure",
      level,
      event,
      ...meta,
    })
  );
}

let staffBootstrapped = false;

export async function ensureDefaultStaffAccounts(db: D1Database): Promise<void> {
  if (staffBootstrapped) return;
  const row = await db.prepare("SELECT COUNT(*) as cnt FROM admin_users").first<{ cnt: number }>();
  if (row && row.cnt > 0) {
    staffBootstrapped = true;
    return;
  }

  const adminHash = await hashPassword("admin123");
  const operatorHash = await hashPassword("operator123");

  await db.batch([
    db
      .prepare(
        "INSERT OR IGNORE INTO admin_users (id, username, full_name, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?, 1)"
      )
      .bind("staff-admin-1", "admin", "Administrator SMK", adminHash, "ADMIN"),
    db
      .prepare(
        "INSERT OR IGNORE INTO admin_users (id, username, full_name, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?, 1)"
      )
      .bind("staff-op-1", "operator", "Petugas Stand Hadiah", operatorHash, "OPERATOR"),
  ]);

  staffBootstrapped = true;
}

export async function writeAuditLog(
  db: D1Database,
  params: {
    actorId: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
  }
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO audit_logs (id, actor_id, actor_role, action, entity_type, entity_id, metadata) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(
      crypto.randomUUID(),
      params.actorId,
      params.actorRole,
      params.action,
      params.entityType,
      params.entityId ?? null,
      JSON.stringify(params.metadata ?? {})
    )
    .run();
}

export async function getGameConfig(db: D1Database): Promise<GameConfig> {
  const row = await db
    .prepare("SELECT value FROM app_settings WHERE key = 'game_config'")
    .first<{ value: string }>();
  if (!row) {
    return {
      xpPerCorrect: 10,
      pointsPerCorrect: 10,
      leaderboardLocked: false,
      eventDate: "14 Desember 2026",
      eventTitle: "SMK ADVENTURE EXPO 2026",
    };
  }
  return JSON.parse(row.value) as GameConfig;
}

export async function getSchoolProfile(db: D1Database): Promise<SchoolProfile> {
  const row = await db
    .prepare("SELECT value FROM app_settings WHERE key = 'school_profile'")
    .first<{ value: string }>();
  if (!row) {
    throw new Error("School profile setting not found.");
  }
  return JSON.parse(row.value) as SchoolProfile;
}
