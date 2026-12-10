"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  Coins,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ConfettiBurst } from "@/components/gaming/GameAtmosphere";
import { DpibBuilderGame } from "@/components/gaming/DpibBuilderGame";
import { DpibFloorplanGame } from "@/components/gaming/DpibFloorplanGame";
import { TitlCircuitGame } from "@/components/gaming/TitlCircuitGame";
import { TitlWireGame } from "@/components/gaming/TitlWireGame";
import { TpGearGame } from "@/components/gaming/TpGearGame";
import { TpCaliperGame } from "@/components/gaming/TpCaliperGame";
import { DEMO_BADGES, DEMO_GAMES, DEMO_WORLDS } from "@/data/mockData";
import { adventureRepo } from "@/lib/storage/repository";
import { gameSfx } from "@/lib/audio/sfx";

export default function PlayDemoGamePage() {
  const params = useParams<{ slug: string; gameId: string }>();
  const router = useRouter();

  const world = DEMO_WORLDS.find((w) => w.slug === params?.slug);
  const game = DEMO_GAMES.find((g) => g.id === params?.gameId && g.worldSlug === params?.slug);

  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [summary, setSummary] = useState<{
    correct: number;
    total: number;
    score: number;
    xpEarned: number;
    pointsEarned: number;
    alreadyCompleted: boolean;
    newlyUnlockedBadgeIds: string[];
  } | null>(null);

  useEffect(() => {
    const p = adventureRepo.getPlayer();
    if (!p) {
      router.replace("/register");
      return;
    }
    setReady(true);
    gameSfx.start(false);
  }, [router]);

  if (!world || !game) {
    return (
      <AppShell showBottomNav={false}>
        <div className="glass-card rounded-3xl p-6 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-bold text-rose-300">Mini game tidak ditemukan.</p>
          <Link
            href="/worlds"
            className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs"
          >
            Kembali ke Peta Pulau
          </Link>
        </div>
      </AppShell>
    );
  }

  if (!ready) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm font-bold">
        Menyiapkan arena game...
      </main>
    );
  }

  function handleGameFinish(correct: number, total: number) {
    if (!game) return;
    const score = Math.round((correct / Math.max(1, total)) * 100);
    const res = adventureRepo.completeGame(game.id, correct, total);
    setSummary({
      correct,
      total,
      score,
      xpEarned: res.xpEarned,
      pointsEarned: res.pointsEarned,
      alreadyCompleted: res.alreadyCompleted,
      newlyUnlockedBadgeIds: res.newlyUnlockedBadgeIds,
    });
  }

  if (summary) {
    const unlockedBadges = DEMO_BADGES.filter((b) => summary.newlyUnlockedBadgeIds.includes(b.id));
    return (
      <AppShell showBottomNav={false}>
        <motion.section
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card neon-border-cyan rounded-3xl p-6 text-center flex flex-col items-center gap-4 mt-4 relative overflow-hidden"
        >
          <ConfettiBurst />
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 via-pink-500 to-violet-600 flex items-center justify-center shadow-lg">
            <Trophy className="w-9 h-9 text-white" />
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
              STAGE CLEAR!
            </p>
            <h1 className="text-3xl font-black text-white mt-1">Skor {summary.score}%</h1>
            <p className="text-xs text-slate-300 mt-1">{game.title}</p>
          </div>

          <div className="w-full grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-950/80 border border-cyan-500/35 p-3">
              <p className="text-lg font-black text-cyan-300 flex items-center justify-center gap-1">
                <Sparkles className="w-4 h-4" />+{summary.xpEarned} XP
              </p>
              <p className="text-[10px] text-slate-400">Pengalaman</p>
            </div>
            <div className="rounded-2xl bg-slate-950/80 border border-amber-500/35 p-3">
              <p className="text-lg font-black text-amber-300 flex items-center justify-center gap-1">
                <Coins className="w-4 h-4" />+{summary.pointsEarned}
              </p>
              <p className="text-[10px] text-slate-400">Reward Points</p>
            </div>
          </div>

          {summary.alreadyCompleted && (
            <p className="text-[11px] text-slate-300 bg-slate-900/90 px-3 py-2 rounded-xl border border-slate-800">
              Mode latihan ulang: XP &amp; poin hanya diberikan pada penyelesaian pertama game ini.
            </p>
          )}

          {unlockedBadges.length > 0 && (
            <div className="w-full rounded-2xl bg-emerald-500/15 border border-emerald-400/50 p-3.5 text-left">
              <p className="text-xs font-black text-emerald-300 flex items-center gap-1.5 mb-1.5">
                <Award className="w-4 h-4" />
                Badge Baru Terbuka!
              </p>
              <div className="flex flex-wrap gap-1.5">
                {unlockedBadges.map((b) => (
                  <span
                    key={b.id}
                    className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-100"
                  >
                    {b.emoji} {b.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="w-full flex flex-col gap-2.5 pt-2">
            <Link
              href={`/worlds/${world.slug}`}
              className="game-btn-gold w-full py-3.5 rounded-2xl text-slate-950 font-black text-sm text-center"
            >
              Kembali ke Pulau {world.code}
            </Link>
            <Link
              href="/dashboard"
              className="game-btn-violet w-full py-3 rounded-2xl text-white font-black text-xs text-center"
            >
              Lihat Peta &amp; Klaim Misi
            </Link>
          </div>
        </motion.section>
      </AppShell>
    );
  }

  return (
    <AppShell showBottomNav={false}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Link
            href={`/worlds/${world.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-cyan-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Keluar
          </Link>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="glass-card px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-200 flex items-center gap-1.5"
            aria-label="Toggle sound"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-300" />}
            {muted ? "SFX Off" : "SFX On"}
          </button>
        </div>

        {game.gameplayMode === "dpib_builder" && (
          <DpibBuilderGame muted={muted} onComplete={handleGameFinish} />
        )}
        {game.gameplayMode === "dpib_floorplan" && (
          <DpibFloorplanGame muted={muted} onComplete={handleGameFinish} />
        )}
        {game.gameplayMode === "titl_circuit" && (
          <TitlCircuitGame muted={muted} onComplete={handleGameFinish} />
        )}
        {game.gameplayMode === "titl_wiring" && (
          <TitlWireGame muted={muted} onComplete={handleGameFinish} />
        )}
        {game.gameplayMode === "tp_gears" && (
          <TpGearGame muted={muted} onComplete={handleGameFinish} />
        )}
        {game.gameplayMode === "tp_caliper" && (
          <TpCaliperGame muted={muted} onComplete={handleGameFinish} />
        )}
      </div>
    </AppShell>
  );
}
