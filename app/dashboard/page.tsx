"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Coins,
  Compass,
  Gift,
  Sparkles,
  Target,
  Ticket,
  Trophy,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AvatarChip } from "@/components/ui/AvatarChip";
import { AdventureMap } from "@/components/gaming/AdventureMap";
import { LiveActivityTicker } from "@/components/gaming/GameAtmosphere";
import { DEMO_BADGES, DEMO_MISSIONS } from "@/data/mockData";
import { adventureRepo } from "@/lib/storage/repository";
import { getLevelProgress, type DemoPlayer } from "@/types/foundation";

export default function DashboardPage() {
  const router = useRouter();
  const [player, setPlayer] = useState<DemoPlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const p = adventureRepo.getPlayer();
    if (!p) {
      router.replace("/register");
      return;
    }
    setPlayer(p);
    setReady(true);
  }, [router]);

  function handleClaimMission(missionId: string) {
    const res = adventureRepo.claimMission(missionId);
    setPlayer(res.player);
    setToast(res.message);
  }

  if (!ready || !player) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm font-bold">
        Memuat markas petualangan...
      </main>
    );
  }

  const lvl = getLevelProgress(player.totalXp);

  return (
    <AppShell>
      <div className="flex flex-col gap-5">
        <LiveActivityTicker />

        {/* Game Lobby Player HUD */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card neon-border-cyan rounded-3xl p-5"
        >
          <div className="flex items-center gap-3.5 mb-4">
            <AvatarChip avatarId={player.avatarId} size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black text-cyan-300 uppercase tracking-widest">
                Petualang Aktif
              </p>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-white truncate">{player.nickname}</h1>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 text-white shrink-0 shadow">
                  LVL {lvl.level}
                </span>
              </div>
            </div>
          </div>

          {/* Vibrant XP Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-black text-cyan-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {player.totalXp} XP
              </span>
              <span className="text-[11px] font-semibold text-slate-300">
                {lvl.currentInLevel}/{lvl.neededForNext} XP ke Level {lvl.level + 1}
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-950 border border-slate-700 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-400 transition-all duration-500"
                style={{ width: `${Math.max(8, lvl.percent)}%` }}
              />
            </div>
          </div>

          {/* Stats Pills */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-amber-500/12 border border-amber-400/35 p-2.5 text-center">
              <p className="text-base font-black text-amber-300 flex items-center justify-center gap-1">
                <Coins className="w-4 h-4" />
                {player.rewardPoints}
              </p>
              <p className="text-[10px] font-bold text-amber-200/80">Poin</p>
            </div>
            <div className="rounded-2xl bg-violet-500/15 border border-violet-400/35 p-2.5 text-center">
              <p className="text-base font-black text-violet-200 flex items-center justify-center gap-1">
                <Ticket className="w-4 h-4 text-fuchsia-300" />
                {player.spinTickets}
              </p>
              <p className="text-[10px] font-bold text-violet-200/80">Tiket Spin</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/12 border border-emerald-400/35 p-2.5 text-center">
              <p className="text-base font-black text-emerald-300 flex items-center justify-center gap-1">
                <Award className="w-4 h-4" />
                {player.earnedBadgeIds.length}/{DEMO_BADGES.length}
              </p>
              <p className="text-[10px] font-bold text-emerald-200/80">Badge</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <Link
              href="/leaderboard"
              className="game-btn-cyan py-2.5 px-3 rounded-xl text-xs font-black text-slate-950 flex items-center justify-center gap-1.5"
            >
              <Trophy className="w-4 h-4" />
              LEADERBOARD
            </Link>
            <Link
              href="/rewards"
              className="game-btn-gold py-2.5 px-3 rounded-xl text-xs font-black text-slate-950 flex items-center justify-center gap-1.5"
            >
              <Gift className="w-4 h-4" />
              SPIN &amp; HADIAH
            </Link>
          </div>
        </motion.section>

        {toast && (
          <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/50 px-4 py-3 text-xs font-black text-emerald-200">
            🎉 {toast}
          </div>
        )}

        {/* Interactive 3-Island Adventure Map */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              Peta 3 Pulau Jurusan
            </h2>
            <span className="text-[11px] font-bold text-cyan-300">Pilih Pulau!</span>
          </div>
          <AdventureMap player={player} />
        </section>

        {/* Misi Harian */}
        <section className="glass-card rounded-3xl p-4 flex flex-col gap-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-fuchsia-400" />
            Misi Harian &amp; Bonus Spin
          </h2>
          <div className="flex flex-col gap-2.5">
            {DEMO_MISSIONS.map((m) => {
              const progress = adventureRepo.getMissionProgress(player, m);
              const isClaimed = player.claimedMissionIds.includes(m.id);
              const canClaim = progress >= m.targetCount && !isClaimed;
              const pct = Math.min(100, Math.round((progress / m.targetCount) * 100));

              return (
                <div
                  key={m.id}
                  className={`rounded-2xl p-3.5 border ${
                    canClaim
                      ? "bg-amber-500/15 border-amber-400/60"
                      : "bg-slate-950/75 border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <p className="text-xs font-black text-white">{m.title}</p>
                      <p className="text-[11px] text-slate-300">{m.description}</p>
                    </div>
                    {isClaimed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </div>

                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-black text-slate-300">
                      {progress}/{m.targetCount}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-extrabold text-cyan-300">
                      +{m.xpReward} XP • +{m.pointReward} Poin{m.grantsSpin ? " • 🎟️ +1 Spin" : ""}
                    </span>
                    {canClaim ? (
                      <button
                        type="button"
                        onClick={() => handleClaimMission(m.id)}
                        className="game-btn-gold px-3.5 py-1.5 rounded-xl text-slate-950 font-black text-[11px]"
                      >
                        KLAIM!
                      </button>
                    ) : isClaimed ? (
                      <span className="text-emerald-400 font-black">✓ Selesai</span>
                    ) : (
                      <span className="text-slate-500 font-bold">Berlangsung</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Badges */}
        <section className="glass-card rounded-3xl p-4 flex flex-col gap-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            Koleksi Badge ({player.earnedBadgeIds.length}/{DEMO_BADGES.length})
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {DEMO_BADGES.map((badge) => {
              const unlocked = player.earnedBadgeIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-3 border transition ${
                    unlocked
                      ? "bg-gradient-to-br from-emerald-500/20 to-cyan-500/15 border-emerald-400/55 shadow-md"
                      : "bg-slate-950/65 border-slate-800/80 opacity-60"
                  }`}
                >
                  <p className="text-xs font-black text-white">
                    {unlocked ? badge.emoji : "🔒"} {badge.name}
                  </p>
                  <p className="text-[10px] text-slate-300 mt-1">{badge.conditionLabel}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
