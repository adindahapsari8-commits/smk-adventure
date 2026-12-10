"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Cog,
  Coins,
  Gamepad2,
  Play,
  Sparkles,
  Target,
  Wrench,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { DEMO_GAMES, DEMO_WORLDS } from "@/data/mockData";
import { adventureRepo, getEffectiveGames } from "@/lib/storage/repository";
import type { DemoGame, DemoPlayer } from "@/types/foundation";

export default function WorldDetailPage() {
  const params = useParams<{ slug: string }>();
  const [player, setPlayer] = useState<DemoPlayer | null>(null);
  const [allGames, setAllGames] = useState<DemoGame[]>(DEMO_GAMES);

  useEffect(() => {
    setPlayer(adventureRepo.getPlayer());
    setAllGames(getEffectiveGames());
  }, []);

  const world = DEMO_WORLDS.find((w) => w.slug === params?.slug);

  if (!world) {
    return (
      <AppShell>
        <div className="glass-card rounded-3xl p-6 text-center flex flex-col items-center gap-4">
          <h1 className="text-lg font-black text-white">Dunia Jurusan Tidak Ditemukan</h1>
          <p className="text-xs text-slate-400">
            Silakan pilih salah satu dari tiga dunia jurusan yang tersedia.
          </p>
          <Link
            href="/worlds"
            className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs"
          >
            Kembali ke Daftar Dunia
          </Link>
        </div>
      </AppShell>
    );
  }

  const games = allGames.filter((g) => g.worldSlug === world.slug);
  const completedInWorld = player
    ? games.filter((g) => player.completedGameIds.includes(g.id)).length
    : 0;

  return (
    <AppShell>
      <div className="flex flex-col gap-5">
        <Link
          href="/worlds"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-cyan-300 w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Semua Dunia Jurusan
        </Link>

        {/* Hero Banner with 3D Floating Island Art */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`glass-card rounded-3xl overflow-hidden border-2 ${world.borderClass}`}
        >
          <div className="relative h-44 sm:h-52 w-full bg-slate-950 overflow-hidden">
            <motion.img
              src={world.imagePath}
              alt={`Pulau ${world.worldTitle}`}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full object-cover scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1126] via-[#0b1126]/45 to-transparent" />
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className={`text-[11px] font-black px-3 py-1 rounded-full border backdrop-blur-md ${world.badgeClass}`}>
                PULAU {world.code}
              </span>
            </div>
            <div className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-slate-950/80 border border-slate-700 flex items-center justify-center backdrop-blur-md">
              {world.code === "DPIB" ? (
                <Building2 className="w-5 h-5 text-cyan-300" />
              ) : world.code === "TITL" ? (
                <Zap className="w-5 h-5 text-blue-300" />
              ) : (
                <Cog className="w-5 h-5 text-violet-300" />
              )}
            </div>
            <div className="absolute bottom-3 left-5 right-5">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow">
                {world.worldTitle}
              </h1>
              <p className="text-xs font-bold text-cyan-200">{world.fullName}</p>
            </div>
          </div>

          <div className="p-5 pt-3">
            <p className="text-xs text-slate-200 leading-relaxed">{world.longDesc}</p>
          </div>
        </motion.section>

        {/* Misi Khusus Jurusan */}
        <section className="glass-card rounded-2xl p-4 border border-cyan-500/30 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-cyan-300" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-black uppercase tracking-wider text-cyan-300">
                {world.worldMission.title}
              </h2>
              {completedInWorld > 0 && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  Selesai
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-1">{world.worldMission.description}</p>
            <p className="text-[11px] font-bold text-amber-300 mt-1.5">
              Bonus: +{world.worldMission.xpReward} XP • +{world.worldMission.pointReward} Poin
            </p>
          </div>
        </section>

        {/* Daftar Game */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-2 px-1">
            <Gamepad2 className="w-4 h-4 text-cyan-400" />
            Daftar Mini Games ({games.length})
          </h2>

          {games.map((game) => {
            const done = player?.completedGameIds.includes(game.id) ?? false;
            return (
              <div
                key={game.id}
                className="glass-card rounded-2xl p-4 flex flex-col gap-3 border border-slate-800"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-400 mb-1">
                      <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-cyan-300">
                        {game.category}
                      </span>
                      <span>{game.difficulty}</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {game.durationLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-white">{game.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {game.description}
                    </p>
                  </div>
                  {done && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/80">
                  <div className="flex items-center gap-3 text-[11px] font-bold">
                    <span className="text-cyan-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />+{game.xpReward} XP
                    </span>
                    <span className="text-amber-300 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />+{game.pointReward} Poin
                    </span>
                  </div>

                  <Link
                    href={`/worlds/${world.slug}/play/${game.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-slate-950 hover:brightness-110 active:scale-95 transition"
                    style={{ backgroundColor: world.accentHex }}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {done ? "Main Lagi" : "Mulai Game"}
                  </Link>
                </div>
              </div>
            );
          })}
        </section>

        {/* Peluang Keterampilan & Bidang Kerja */}
        <section className="grid sm:grid-cols-2 gap-3">
          <div className="glass-card rounded-2xl p-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 mb-2.5">
              <Wrench className="w-4 h-4" />
              Keterampilan yang Dipelajari
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {world.skills.map((skill) => (
                <li key={skill} className="flex items-start gap-2">
                  <span className="text-cyan-400 font-black">•</span>
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-violet-300 flex items-center gap-1.5 mb-2.5">
              <Briefcase className="w-4 h-4" />
              Peluang Bidang Kerja
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {world.careers.map((career) => (
                <li key={career} className="flex items-start gap-2">
                  <span className="text-violet-400 font-black">•</span>
                  <span>{career}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
