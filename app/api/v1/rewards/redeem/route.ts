import { NextRequest } from "next/server";
import { getDB, logEvent, writeAuditLog } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";
import { generateClaimCode, sha256Hex } from "@/lib/auth/crypto";
import { redeemRewardSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const player = await getCurrentPlayer();
  if (!player) {
    return Response.json({ error: "Silakan registrasi terlebih dahulu" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = redeemRewardSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Pilihan hadiah tidak valid" }, { status: 400 });
  }

  const db = getDB();
  const reward = await db
    .prepare(
      "SELECT id, name, point_cost, stock, reward_type, is_active FROM rewards WHERE id = ? AND is_active = 1"
    )
    .bind(parsed.data.rewardId)
    .first<{
      id: string;
      name: string;
      point_cost: number;
      stock: number;
      reward_type: string;
      is_active: number;
    }>();

  if (!reward || (reward.reward_type !== "redeem" && reward.reward_type !== "both")) {
    return Response.json({ error: "Hadiah tidak tersedia untuk penukaran poin" }, { status: 404 });
  }
  if (reward.stock <= 0) {
    return Response.json({ error: "Maaf, stok hadiah ini sudah habis!" }, { status: 409 });
  }
  if (player.total_points < reward.point_cost) {
    return Response.json(
      { error: `Poin belum cukup! Butuh ${reward.point_cost} poin.` },
      { status: 400 }
    );
  }

  const claimId = crypto.randomUUID();
  const claimCode = generateClaimCode("RDM");
  const claimCodeHash = await sha256Hex(claimCode);
  const idemKey = parsed.data.idempotencyKey || `redeem-${claimId}`;

  // Atomic deduction of points & stock via conditional UPDATEs
  const deductPoints = await db
    .prepare(
      "UPDATE players SET total_points = total_points - ? WHERE id = ? AND total_points >= ?"
    )
    .bind(reward.point_cost, player.id, reward.point_cost)
    .run();

  if ((deductPoints.meta?.changes ?? 0) === 0) {
    return Response.json({ error: "Saldo poin tidak mencukupi" }, { status: 400 });
  }

  const deductStock = await db
    .prepare("UPDATE rewards SET stock = stock - 1 WHERE id = ? AND stock > 0")
    .bind(reward.id)
    .run();

  if ((deductStock.meta?.changes ?? 0) === 0) {
    // Refund points if stock ran out concurrently
    await db
      .prepare("UPDATE players SET total_points = total_points + ? WHERE id = ?")
      .bind(reward.point_cost, player.id)
      .run();
    return Response.json({ error: "Stok hadiah baru saja habis" }, { status: 409 });
  }

  await db.batch([
    db
      .prepare(
        `INSERT INTO point_transactions (id, player_id, transaction_type, xp_amount, point_amount, reference_id, idempotency_key)
         VALUES (?, ?, 'redeem', 0, ?, ?, ?)`
      )
      .bind(crypto.randomUUID(), player.id, -reward.point_cost, claimId, idemKey),
    db
      .prepare(
        `INSERT INTO reward_claims (id, player_id, reward_id, source_type, claim_code, claim_code_hash, status)
         VALUES (?, ?, ?, 'redeem', ?, ?, 'pending')`
      )
      .bind(claimId, player.id, reward.id, claimCode, claimCodeHash),
  ]);

  await writeAuditLog(db, {
    actorId: player.id,
    actorRole: "PLAYER",
    action: "REWARD_REDEEMED",
    entityType: "reward_claim",
    entityId: claimId,
    metadata: { rewardId: reward.id, rewardName: reward.name, pointCost: reward.point_cost },
  });

  logEvent("info", "reward_redeemed", { playerId: player.id, rewardId: reward.id, claimCode });

  return Response.json(
    {
      ok: true,
      claim: {
        id: claimId,
        reward_id: reward.id,
        reward_name: reward.name,
        claim_code: claimCode,
        status: "pending",
      },
      remainingPoints: player.total_points - reward.point_cost,
    },
    { status: 201 }
  );
}
