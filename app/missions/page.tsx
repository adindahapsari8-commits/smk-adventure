"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Coins, Sparkles, Target, Ticket } from "lucide-react";
import { BottomNav } from "@/components/layout/BottomNav";
import type { MissionWithProgress } from "@/types";

export default function MissionsPage() {
  const router = useRouter();
  const [missions, setMissions] = useState<MissionWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function loadMissions() {
    const res = await fetch("/api/v1/players/me");
    if (res.status === 401) {
      router.replace("/register");
      return;
    }
    const data = (await res.json()) as { missions: MissionWithProgress[] };
    setMissions(data.missions ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadMissions();
  }, []);

  async function claimMission(id: string) {
    setClaimingId(id);
    setToast(null);
    try {
      const res = await fetch(`/api/v1/players/me/missions/${id}/claim`, { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        xpEarned?: number;
        pointsEarned?: number;
        spinTicketGranted?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setToast(data.error || "Gagal klaim misi");
      } else {
        setToast(
          `Berhasil! +${data.xpEarned} XP, +${data.pointsEarned} Poin${
            data.spinTicketGranted ? " + 1 Tiket Spin!" : ""
          }`
        );
        await loadMissions();
      }
    } finally {
      setClaimingId(null);
    }
  }

  return (
    <div className="min-h-dvh pb-24">
      <main className="mx-auto max-w-md px-4 pt-5 flex flex-col gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/90 hover:border-cyan-400/60 text-xs font-extrabold text-slate-100 hover:text-cyan-300 w-fit transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          Kembali ke Dashboard
        </Link>

        <header>
          <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
            Event Missions
          </p>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-purple-400" />
            Pusat Misi
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Selesaikan misi untuk mengumpulkan bonus XP, Poin, dan Tiket Spin Wheel!
          </p>
        </header>

        {toast && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/50 px-4 py-3 text-xs font-bold text-emerald-200">
            {toast}
          </div>
        )}

        {loading ? (
          <p className="text-center text-xs text-slate-400 py-10">Memuat daftar misi...</p>
        ) : (
          <div className="flex flex-col gap-3">
            {missions.map((m, i) => {
              const pct = Math.min(100, Math.round((m.progress / m.target_value) * 100));
              const canClaim = Boolean(m.completed_at) && !m.claimed_at;
              const isClaimed = Boolean(m.claimed_at);

              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`glass-card rounded-2xl p-4 border ${
                    canClaim
                      ? "border-amber-400/60 shadow-[0_0_20px_rgba(245,158,11,0.18)]"
                      : isClaimed
                        ? "border-emerald-500/30 opacity-80"
                        : "border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h2 className="text-sm font-extrabold text-white">{m.title}</h2>
                      <p className="text-xs text-slate-400 mt-0.5">{m.description}</p>
                    </div>
                    {isClaimed && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-300">
                      {m.progress}/{m.target_value}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-2.5 text-[11px] font-bold">
                      <span className="text-cyan-300 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />+{m.xp_reward} XP
                      </span>
                      <span className="text-amber-300 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />+{m.point_reward}
                      </span>
                      {m.grants_spin === 1 && (
                        <span className="text-purple-300 flex items-center gap-1">
                          <Ticket className="w-3.5 h-3.5" />+1 Spin
                        </span>
                      )}
                    </div>

                    {canClaim ? (
                      <button
                        type="button"
                        disabled={claimingId === m.id}
                        onClick={() => claimMission(m.id)}
                        className="px-4 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs hover:brightness-110 active:scale-95 transition"
                      >
                        {claimingId === m.id ? "Mengklaim..." : "Klaim Hadiah"}
                      </button>
                    ) : isClaimed ? (
                      <span className="text-[11px] font-bold text-emerald-400">Sudah Diklaim</span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500">Berlangsung</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
