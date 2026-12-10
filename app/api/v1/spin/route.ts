import { getDB, logEvent, writeAuditLog } from "@/lib/db/cloudflare";
import { getCurrentPlayer } from "@/lib/auth/session";
import { generateClaimCode, sha256Hex } from "@/lib/auth/crypto";

export async function POST() {
  const player = await getCurrentPlayer();
  if (!player) {
    return Response.json({ error: "Silakan registrasi terlebih dahulu" }, { status: 401 });
  }

  if (player.spin_tickets <= 0) {
    return Response.json(
      { error: "Kamu belum punya tiket Spin! Selesaikan & klaim misi untuk mendapatkan tiket Spin." },
      { status: 400 }
    );
  }

  const db = getDB();

  // Only pick from active spin rewards with stock > 0
  const eligible = await db
    .prepare(
      `SELECT id, name, description, spin_weight, stock
       FROM rewards
       WHERE is_active = 1 AND stock > 0 AND spin_weight > 0 AND reward_type IN ('spin', 'both')`
    )
    .all<{ id: string; name: string; description: string; spin_weight: number; stock: number }>();

  if (eligible.results.length === 0) {
    return Response.json(
      { error: "Semua stok hadiah Spin Wheel sedang habis. Hubungi petugas stand!" },
      { status: 409 }
    );
  }

  // Atomic decrement spin ticket first
  const ticketRes = await db
    .prepare("UPDATE players SET spin_tickets = spin_tickets - 1 WHERE id = ? AND spin_tickets > 0")
    .bind(player.id)
    .run();

  if ((ticketRes.meta?.changes ?? 0) === 0) {
    return Response.json({ error: "Tiket Spin tidak tersedia" }, { status: 400 });
  }

  // Server-side cryptographically secure weighted selection
  const totalWeight = eligible.results.reduce((acc, r) => acc + r.spin_weight, 0);
  const randBuf = new Uint32Array(1);
  crypto.getRandomValues(randBuf);
  let target = (randBuf[0] / (0xffffffff + 1)) * totalWeight;
  let chosen = eligible.results[eligible.results.length - 1];
  for (const item of eligible.results) {
    target -= item.spin_weight;
    if (target <= 0) {
      chosen = item;
      break;
    }
  }

  // Atomic stock decrement
  const stockRes = await db
    .prepare("UPDATE rewards SET stock = stock - 1 WHERE id = ? AND stock > 0")
    .bind(chosen.id)
    .run();

  if ((stockRes.meta?.changes ?? 0) === 0) {
    // Refund ticket if race condition depleted stock
    await db
      .prepare("UPDATE players SET spin_tickets = spin_tickets + 1 WHERE id = ?")
      .bind(player.id)
      .run();
    return Response.json({ error: "Stok hadiah baru saja habis, silakan coba spin lagi!" }, { status: 409 });
  }

  const spinId = crypto.randomUUID();
  const claimId = crypto.randomUUID();
  const resultCode = generateClaimCode("SPN");
  const codeHash = await sha256Hex(resultCode);

  await db.batch([
    db
      .prepare(
        `INSERT INTO spin_records (id, player_id, reward_id, result_code, status)
         VALUES (?, ?, ?, ?, 'pending')`
      )
      .bind(spinId, player.id, chosen.id, resultCode),
    db
      .prepare(
        `INSERT INTO reward_claims (id, player_id, reward_id, source_type, claim_code, claim_code_hash, status)
         VALUES (?, ?, ?, 'spin', ?, ?, 'pending')`
      )
      .bind(claimId, player.id, chosen.id, resultCode, codeHash),
  ]);

  await writeAuditLog(db, {
    actorId: player.id,
    actorRole: "PLAYER",
    action: "SPIN_WHEEL_EXECUTED",
    entityType: "spin_record",
    entityId: spinId,
    metadata: { rewardId: chosen.id, rewardName: chosen.name, resultCode },
  });

  logEvent("info", "spin_wheel_won", { playerId: player.id, rewardId: chosen.id, resultCode });

  return Response.json({
    ok: true,
    spinId,
    reward: {
      id: chosen.id,
      name: chosen.name,
      description: chosen.description,
    },
    claimCode: resultCode,
    remainingTickets: player.spin_tickets - 1,
  });
}
