import { getDB } from "@/lib/db/cloudflare";
import { requireStaff } from "@/lib/auth/session";

function csvEscape(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET() {
  const staff = await requireStaff(["ADMIN"]);
  if (!staff) return Response.json({ error: "Akses khusus Admin" }, { status: 403 });

  const db = getDB();
  const players = await db
    .prepare(
      `SELECT p.id, p.nickname, p.avatar, p.level, p.total_xp, p.total_points, p.created_at,
              (SELECT COUNT(DISTINCT game_id) FROM game_sessions gs WHERE gs.player_id = p.id AND gs.status = 'completed') as games_completed,
              (SELECT COUNT(*) FROM player_achievements pa WHERE pa.player_id = p.id) as badges_earned,
              (SELECT COUNT(*) FROM reward_claims rc WHERE rc.player_id = p.id AND rc.status = 'claimed') as rewards_claimed
       FROM players p
       ORDER BY p.total_xp DESC, p.created_at ASC`
    )
    .all<Record<string, unknown>>();

  const headers = [
    "Rank",
    "Nickname",
    "Avatar",
    "Level",
    "Total XP",
    "Saldo Poin",
    "Game Selesai",
    "Badge",
    "Hadiah Diklaim",
    "Waktu Registrasi",
  ];

  const lines = [headers.join(",")];
  players.results.forEach((p, idx) => {
    lines.push(
      [
        idx + 1,
        p.nickname,
        p.avatar,
        p.level,
        p.total_xp,
        p.total_points,
        p.games_completed,
        p.badges_earned,
        p.rewards_claimed,
        p.created_at,
      ]
        .map(csvEscape)
        .join(",")
    );
  });

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="smk-adventure-report.csv"',
    },
  });
}
