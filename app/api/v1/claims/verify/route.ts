import { NextRequest } from "next/server";
import { getDB, logEvent, writeAuditLog } from "@/lib/db/cloudflare";
import { requireStaff } from "@/lib/auth/session";
import { verifyClaimSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const staff = await requireStaff(["ADMIN", "OPERATOR"]);
  if (!staff) {
    return Response.json({ error: "Akses ditolak. Login Operator/Admin diperlukan." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = verifyClaimSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Kode klaim tidak valid" }, { status: 400 });
  }

  const code = parsed.data.claimCode.toUpperCase();
  const db = getDB();

  const claim = await db
    .prepare(
      `SELECT rc.id, rc.player_id, rc.reward_id, rc.source_type, rc.claim_code, rc.status,
              rc.claimed_at, p.nickname as player_nickname, r.name as reward_name
       FROM reward_claims rc
       JOIN players p ON p.id = rc.player_id
       JOIN rewards r ON r.id = rc.reward_id
       WHERE rc.claim_code = ?`
    )
    .bind(code)
    .first<{
      id: string;
      player_id: string;
      reward_id: string;
      source_type: string;
      claim_code: string;
      status: string;
      claimed_at: string | null;
      player_nickname: string;
      reward_name: string;
    }>();

  if (!claim) {
    return Response.json({ error: `Kode klaim "${code}" tidak ditemukan.` }, { status: 404 });
  }
  if (claim.status === "claimed") {
    return Response.json(
      {
        error: `Kode "${code}" SUDAH PERNAH DIKLAIM pada ${claim.claimed_at} oleh ${claim.player_nickname}.`,
        claim,
      },
      { status: 409 }
    );
  }
  if (claim.status !== "pending") {
    return Response.json({ error: `Kode "${code}" berstatus ${claim.status}.` }, { status: 400 });
  }

  const updateRes = await db
    .prepare(
      "UPDATE reward_claims SET status = 'claimed', verified_by = ?, claimed_at = datetime('now') WHERE id = ? AND status = 'pending'"
    )
    .bind(staff.id, claim.id)
    .run();

  if ((updateRes.meta?.changes ?? 0) === 0) {
    return Response.json({ error: "Kode baru saja diverifikasi" }, { status: 409 });
  }

  if (claim.source_type === "spin") {
    await db
      .prepare(
        "UPDATE spin_records SET status = 'claimed', verified_by = ?, claimed_at = datetime('now') WHERE result_code = ?"
      )
      .bind(staff.id, code)
      .run();
  }

  await writeAuditLog(db, {
    actorId: staff.id,
    actorRole: staff.role,
    action: "REWARD_CLAIM_VERIFIED",
    entityType: "reward_claim",
    entityId: claim.id,
    metadata: {
      claimCode: code,
      playerNickname: claim.player_nickname,
      rewardName: claim.reward_name,
    },
  });

  logEvent("info", "claim_verified", { staffId: staff.id, claimCode: code });

  return Response.json({
    ok: true,
    message: `Hadiah "${claim.reward_name}" untuk ${claim.player_nickname} berhasil diverifikasi!`,
    claim: {
      ...claim,
      status: "claimed",
    },
  });
}
