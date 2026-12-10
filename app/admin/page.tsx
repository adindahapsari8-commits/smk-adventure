"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  BarChart3,
  Download,
  Gift,
  Lock,
  LogOut,
  PlusCircle,
  QrCode,
  RefreshCw,
  Settings,
  Shield,
  Unlock,
  Users,
} from "lucide-react";
import { StaffLoginForm } from "@/components/admin/StaffLoginForm";
import type { GameConfig, Player, Reward } from "@/types";

interface AdminDashboardData {
  staff: { fullName: string; role: string };
  kpi: {
    total_players: number;
    active_players: number;
    total_completed_games: number;
    total_claimed_rewards: number;
    pending_claims: number;
    total_spins: number;
  };
  popularGames: Array<{
    id: string;
    title: string;
    dept_code: string;
    play_count: number;
    avg_score: number | null;
  }>;
  popularDepts: Array<{ code: string; name: string; world_name: string; play_count: number }>;
  rewards: Reward[];
  games: Array<{ id: string; title: string; dept_code: string; game_type: string; question_count: number }>;
  players: Player[];
  auditLogs: Array<{ id: string; actor_role: string; action: string; entity_type: string; created_at: string }>;
  gameConfig: GameConfig;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [unauth, setUnauth] = useState(false);
  const [tab, setTab] = useState<"overview" | "rewards" | "questions" | "settings" | "qr">(
    "overview"
  );
  const [toast, setToast] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [qrImage, setQrImage] = useState<string | null>(null);

  // Add reward form
  const [newReward, setNewReward] = useState({
    name: "",
    description: "",
    point_cost: 30,
    stock: 20,
    spin_weight: 15,
  });

  // Add question form
  const [newQ, setNewQ] = useState({
    game_id: "game-dpib-quiz",
    question_text: "",
    optA: "",
    optB: "",
    optC: "",
    optD: "",
    correct_answer: "",
    explanation: "",
  });

  async function loadDashboard() {
    const res = await fetch("/api/v1/admin/dashboard");
    if (res.status === 401 || res.status === 403) {
      setUnauth(true);
      return;
    }
    setUnauth(false);
    setData((await res.json()) as AdminDashboardData);
  }

  useEffect(() => {
    loadDashboard();
    if (typeof window !== "undefined") {
      setQrUrl(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!qrUrl) return;
    QRCode.toDataURL(qrUrl, { width: 320, margin: 2 }).then(setQrImage).catch(() => {});
  }, [qrUrl]);

  async function saveReward(rew: Partial<Reward> & { name: string; description: string; point_cost: number; stock: number; spin_weight: number }) {
    setToast(null);
    const res = await fetch("/api/v1/admin/rewards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: rew.id,
        name: rew.name,
        description: rew.description,
        point_cost: Number(rew.point_cost),
        stock: Number(rew.stock),
        spin_weight: Number(rew.spin_weight),
        reward_type: rew.reward_type || "both",
        is_active: rew.is_active ?? 1,
      }),
    });
    if (res.ok) {
      setToast("Data hadiah berhasil disimpan!");
      setNewReward({ name: "", description: "", point_cost: 30, stock: 20, spin_weight: 15 });
      await loadDashboard();
    }
  }

  async function saveConfig(nextCfg: GameConfig) {
    setToast(null);
    const res = await fetch("/api/v1/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameConfig: nextCfg }),
    });
    if (res.ok) {
      setToast("Pengaturan event berhasil diperbarui!");
      await loadDashboard();
    }
  }

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    setToast(null);
    const options = [newQ.optA, newQ.optB, newQ.optC, newQ.optD].filter(Boolean);
    const res = await fetch("/api/v1/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        game_id: newQ.game_id,
        question_text: newQ.question_text,
        options,
        correct_answer: newQ.correct_answer || options[0],
        explanation: newQ.explanation,
        difficulty: "normal",
      }),
    });
    if (res.ok) {
      setToast("Soal baru berhasil ditambahkan ke database D1!");
      setNewQ({
        ...newQ,
        question_text: "",
        optA: "",
        optB: "",
        optC: "",
        optD: "",
        correct_answer: "",
        explanation: "",
      });
      await loadDashboard();
    }
  }

  async function logout() {
    await fetch("/api/v1/staff/login", { method: "DELETE" });
    setData(null);
    setUnauth(true);
  }

  if (unauth) {
    return (
      <StaffLoginForm
        title="Admin SMK Adventure"
        subtitle="Kelola game, hadiah, leaderboard, dan laporan event"
        onSuccess={loadDashboard}
      />
    );
  }

  if (!data) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm">
        Memuat Admin Control Panel...
      </main>
    );
  }

  return (
    <main className="min-h-dvh mx-auto max-w-5xl px-4 py-6 flex flex-col gap-5">
      {/* Header */}
      <header className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">
            Admin Control Panel • Cloudflare D1
          </span>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-400" />
            SMK ADVENTURE — {data.gameConfig.eventTitle}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/operator"
            className="px-3 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-xs font-bold text-cyan-200"
          >
            Portal Operator
          </Link>
          <a
            href="/api/v1/admin/reports/export"
            className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-bold text-emerald-200 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={loadDashboard}
            className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="flex flex-wrap gap-2">
        {[
          { id: "overview", label: "Statistik & Audit", icon: BarChart3 },
          { id: "rewards", label: "Hadiah & Stok", icon: Gift },
          { id: "questions", label: "Tambah Soal", icon: PlusCircle },
          { id: "settings", label: "Poin & Kompetisi", icon: Settings },
          { id: "qr", label: "QR Code Event", icon: QrCode },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition ${
                tab === t.id
                  ? "bg-purple-500/25 border-purple-400 text-white"
                  : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </nav>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/50 px-4 py-3 text-xs font-bold text-emerald-200">
          {toast}
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="flex flex-col gap-5">
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Total Pemain", val: data.kpi.total_players, color: "text-cyan-300" },
              { label: "Pemain Aktif", val: data.kpi.active_players, color: "text-emerald-300" },
              { label: "Game Selesai", val: data.kpi.total_completed_games, color: "text-purple-300" },
              { label: "Total Spin", val: data.kpi.total_spins, color: "text-pink-300" },
              { label: "Hadiah Diklaim", val: data.kpi.total_claimed_rewards, color: "text-amber-300" },
              { label: "Klaim Pending", val: data.kpi.pending_claims, color: "text-orange-300" },
            ].map((k) => (
              <div key={k.label} className="glass-card rounded-2xl p-3.5 text-center">
                <p className={`text-2xl font-black ${k.color}`}>{k.val}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{k.label}</p>
              </div>
            ))}
          </section>

          <div className="grid md:grid-cols-2 gap-5">
            <section className="glass-card rounded-2xl p-4">
              <h2 className="text-sm font-black text-white mb-3">Popularitas Jurusan</h2>
              <div className="space-y-2.5">
                {data.popularDepts.map((d) => (
                  <div key={d.code} className="flex items-center justify-between text-xs bg-slate-950/70 p-3 rounded-xl">
                    <div>
                      <span className="font-black text-cyan-300">{d.code}</span> —{" "}
                      <span className="text-white font-semibold">{d.world_name}</span>
                    </div>
                    <span className="font-black text-amber-300">{d.play_count} sesi</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card rounded-2xl p-4">
              <h2 className="text-sm font-black text-white mb-3">Audit Log Terbaru</h2>
              <div className="space-y-1.5 max-h-56 overflow-y-auto text-[11px]">
                {data.auditLogs.length === 0 ? (
                  <p className="text-slate-500">Belum ada aktivitas audit.</p>
                ) : (
                  data.auditLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between py-1.5 border-b border-slate-800/70">
                      <span className="font-bold text-slate-200">
                        [{log.actor_role}] {log.action}
                      </span>
                      <span className="text-slate-500">{log.created_at}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          <section className="glass-card rounded-2xl p-4">
            <h2 className="text-sm font-black text-white mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Daftar Pemain Teratas ({data.players.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">Nickname</th>
                    <th className="py-2 pr-3">Level</th>
                    <th className="py-2 pr-3">Total XP</th>
                    <th className="py-2 pr-3">Poin</th>
                    <th className="py-2">Registrasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.players.slice(0, 20).map((p, idx) => (
                    <tr key={p.id}>
                      <td className="py-2 pr-3 font-bold text-slate-400">{idx + 1}</td>
                      <td className="py-2 pr-3 font-bold text-white">{p.nickname}</td>
                      <td className="py-2 pr-3 text-cyan-300">Lvl {p.level}</td>
                      <td className="py-2 pr-3 font-bold text-purple-300">{p.total_xp} XP</td>
                      <td className="py-2 pr-3 font-bold text-amber-300">{p.total_points}</td>
                      <td className="py-2 text-slate-400">{p.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB: REWARDS */}
      {tab === "rewards" && (
        <div className="grid md:grid-cols-2 gap-5">
          <section className="glass-card rounded-2xl p-4 flex flex-col gap-3">
            <h2 className="text-sm font-black text-white">Stok &amp; Bobot Spin Hadiah</h2>
            {data.rewards.map((r) => (
              <div key={r.id} className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-white">{r.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {r.point_cost} Poin • Stok: <strong className="text-emerald-300">{r.stock}</strong> • Bobot Spin: {r.spin_weight}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => saveReward({ ...r, stock: r.stock + 5 })}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-black"
                  >
                    +5 Stok
                  </button>
                  <button
                    type="button"
                    onClick={() => saveReward({ ...r, stock: Math.max(0, r.stock - 1) })}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-[11px] font-black"
                  >
                    -1
                  </button>
                </div>
              </div>
            ))}
          </section>

          <section className="glass-card rounded-2xl p-4">
            <h2 className="text-sm font-black text-white mb-3">Tambah Hadiah Baru</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveReward(newReward);
              }}
              className="flex flex-col gap-3 text-xs"
            >
              <input
                required
                placeholder="Nama hadiah"
                value={newReward.name}
                onChange={(e) => setNewReward({ ...newReward, name: e.target.value })}
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
              />
              <input
                required
                placeholder="Deskripsi singkat"
                value={newReward.description}
                onChange={(e) => setNewReward({ ...newReward, description: e.target.value })}
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
              />
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1 text-slate-400">
                  Poin
                  <input
                    type="number"
                    value={newReward.point_cost}
                    onChange={(e) => setNewReward({ ...newReward, point_cost: Number(e.target.value) })}
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white"
                  />
                </label>
                <label className="flex flex-col gap-1 text-slate-400">
                  Stok
                  <input
                    type="number"
                    value={newReward.stock}
                    onChange={(e) => setNewReward({ ...newReward, stock: Number(e.target.value) })}
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white"
                  />
                </label>
                <label className="flex flex-col gap-1 text-slate-400">
                  Bobot Spin
                  <input
                    type="number"
                    value={newReward.spin_weight}
                    onChange={(e) => setNewReward({ ...newReward, spin_weight: Number(e.target.value) })}
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="py-3 rounded-xl bg-amber-400 text-slate-950 font-black text-xs"
              >
                Simpan Hadiah Baru
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB: QUESTIONS */}
      {tab === "questions" && (
        <section className="glass-card rounded-2xl p-5 max-w-xl">
          <h2 className="text-sm font-black text-white mb-3">Tambah Soal Kuis Baru</h2>
          <form onSubmit={addQuestion} className="flex flex-col gap-3 text-xs">
            <select
              value={newQ.game_id}
              onChange={(e) => setNewQ({ ...newQ, game_id: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
            >
              {data.games
                .filter((g) => g.game_type === "quiz" || g.game_type === "picture_guess")
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    [{g.dept_code}] {g.title} ({g.question_count} soal)
                  </option>
                ))}
            </select>
            <textarea
              required
              rows={2}
              placeholder="Tulis pertanyaan..."
              value={newQ.question_text}
              onChange={(e) => setNewQ({ ...newQ, question_text: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Opsi A" value={newQ.optA} onChange={(e) => setNewQ({ ...newQ, optA: e.target.value })} className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white" />
              <input required placeholder="Opsi B" value={newQ.optB} onChange={(e) => setNewQ({ ...newQ, optB: e.target.value })} className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white" />
              <input placeholder="Opsi C" value={newQ.optC} onChange={(e) => setNewQ({ ...newQ, optC: e.target.value })} className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white" />
              <input placeholder="Opsi D" value={newQ.optD} onChange={(e) => setNewQ({ ...newQ, optD: e.target.value })} className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white" />
            </div>
            <input
              required
              placeholder="Jawaban Benar (harus sama persis dengan salah satu opsi di atas)"
              value={newQ.correct_answer}
              onChange={(e) => setNewQ({ ...newQ, correct_answer: e.target.value })}
              className="rounded-xl bg-slate-950 border border-emerald-500/50 px-3 py-2.5 text-white"
            />
            <input
              placeholder="Pembahasan singkat (opsional)"
              value={newQ.explanation}
              onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
            />
            <button type="submit" className="py-3 rounded-xl bg-cyan-400 text-slate-950 font-black">
              Simpan Soal ke Database
            </button>
          </form>
        </section>
      )}

      {/* TAB: SETTINGS */}
      {tab === "settings" && (
        <section className="glass-card rounded-2xl p-5 max-w-xl flex flex-col gap-4">
          <h2 className="text-sm font-black text-white">Pengaturan XP, Poin &amp; Status Kompetisi</h2>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <div>
              <p className="text-xs font-extrabold text-white">Status Kompetisi Leaderboard</p>
              <p className="text-[11px] text-slate-400">
                {data.gameConfig.leaderboardLocked
                  ? "Kompetisi DITUTUP (skor dikunci)."
                  : "Kompetisi AKTIF (pemain bisa menambah XP & poin)."}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                saveConfig({
                  ...data.gameConfig,
                  leaderboardLocked: !data.gameConfig.leaderboardLocked,
                })
              }
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                data.gameConfig.leaderboardLocked
                  ? "bg-emerald-400 text-slate-950"
                  : "bg-rose-500 text-white"
              }`}
            >
              {data.gameConfig.leaderboardLocked ? (
                <>
                  <Unlock className="w-4 h-4" /> Buka Kembali
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Tutup Kompetisi
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="flex flex-col gap-1 text-slate-300 font-bold">
              XP per Jawaban Benar
              <input
                type="number"
                defaultValue={data.gameConfig.xpPerCorrect}
                onBlur={(e) =>
                  saveConfig({ ...data.gameConfig, xpPerCorrect: Number(e.target.value) || 10 })
                }
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-bold">
              Poin per Jawaban Benar
              <input
                type="number"
                defaultValue={data.gameConfig.pointsPerCorrect}
                onBlur={(e) =>
                  saveConfig({
                    ...data.gameConfig,
                    pointsPerCorrect: Number(e.target.value) || 10,
                  })
                }
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
              />
            </label>
          </div>
        </section>
      )}

      {/* TAB: QR CODE */}
      {tab === "qr" && (
        <section className="glass-card rounded-2xl p-6 max-w-md flex flex-col items-center gap-4 text-center">
          <h2 className="text-base font-black text-white">QR Code Stand Promosi</h2>
          <p className="text-xs text-slate-400">
            Cetak QR Code ini untuk stand PPDB &amp; Expo agar siswa SMP langsung membuka SMK
            ADVENTURE.
          </p>
          <input
            type="url"
            value={qrUrl}
            onChange={(e) => setQrUrl(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-cyan-300 text-center"
          />
          {qrImage && (
            <div className="p-4 bg-white rounded-2xl shadow-xl">
              <img src={qrImage} alt="QR Code SMK Adventure" className="w-60 h-60" />
            </div>
          )}
          {qrImage && (
            <a
              href={qrImage}
              download="smk-adventure-qr.png"
              className="w-full py-3 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download QR Code (PNG)
            </a>
          )}
        </section>
      )}
    </main>
  );
}
