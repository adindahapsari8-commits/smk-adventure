"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  Flame,
  Gamepad2,
  Gift,
  Lock,
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserPlus,
} from "lucide-react";
import { LiveActivityTicker } from "@/components/gaming/GameAtmosphere";
import { HowToPlayButton } from "@/components/gaming/HowToPlayGuide";
import { DEMO_WORLDS, SCHOOL_INFO } from "@/data/mockData";
import { adventureRepo, getEffectiveSchoolInfo } from "@/lib/storage/repository";
import type { DemoPlayer } from "@/types/foundation";

const HOW_TO_PLAY = [
  {
    step: "1",
    title: "Pilih Avatar",
    desc: "Buat nickname kerenmu dalam 5 detik!",
    icon: UserPlus,
    bg: "from-cyan-500/25 to-blue-600/15 border-cyan-400/40",
  },
  {
    step: "2",
    title: "Taklukkan 3 Pulau",
    desc: "Main game di Pulau DPIB, TITL, & TP!",
    icon: Gamepad2,
    bg: "from-violet-500/25 to-fuchsia-600/15 border-violet-400/40",
  },
  {
    step: "3",
    title: "Klaim & Spin",
    desc: "Buka Badge, naik Rank & putar Spin Wheel!",
    icon: Gift,
    bg: "from-amber-500/25 to-orange-600/15 border-amber-400/40",
  },
];

export default function LandingPage() {
  const [existingPlayer, setExistingPlayer] = useState<DemoPlayer | null>(null);
  const [schoolInfo, setSchoolInfo] = useState(SCHOOL_INFO);

  useEffect(() => {
    setExistingPlayer(adventureRepo.getPlayer());
    setSchoolInfo(getEffectiveSchoolInfo());
  }, []);

  return (
    <div className="min-h-dvh flex flex-col">
      <main className="mx-auto w-full max-w-2xl px-4 pt-5 pb-14 flex flex-col gap-6">
        {/* Top Game Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/spmb-smknus-icon.jpg"
              alt="Icon Game SPMB SMKNUS"
              className="w-10 h-10 rounded-2xl object-cover border-2 border-cyan-400/60 shadow-lg shadow-cyan-500/30"
            />
            <div>
              <p className="text-sm font-black tracking-tight text-white">SMK ADVENTURE</p>
              <p className="text-[11px] font-bold text-cyan-300">{schoolInfo.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/leaderboard"
              className="glass-card neon-border-amber px-3 py-2 rounded-xl text-xs font-extrabold text-amber-200 hover:scale-105 transition flex items-center gap-1.5"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden xs:inline sm:inline">Ranking</span>
            </Link>
            <Link
              href="/admin"
              className="glass-card neon-border-violet px-3 py-2 rounded-xl text-xs font-extrabold text-violet-200 hover:scale-105 transition flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-violet-300" />
              <span>Admin</span>
            </Link>
          </div>
        </header>

        {/* Live Ticker */}
        <LiveActivityTicker />

        {/* Game Lobby Hero */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card neon-border-cyan rounded-3xl overflow-hidden relative"
        >
          {/* Vibrant Hero Mascot Banner */}
          <div className="relative h-56 sm:h-64 w-full bg-slate-950 overflow-hidden">
            <motion.img
              src="/images/game/hero-mascot.svg"
              alt="Maskot SMK Adventure"
              animate={{ scale: [1.02, 1.06, 1.02] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1126] via-[#0b1126]/40 to-transparent" />

            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-cyan-400/50 text-cyan-300 text-[10px] font-black tracking-widest uppercase">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              GAME PETUALANGAN SMK
            </div>
          </div>

          {/* Hero Content */}
          <div className="px-5 pb-6 -mt-8 relative z-10 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-extrabold tracking-widest uppercase mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              {SCHOOL_INFO.tagline}
            </div>

            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none mb-3">
              <span className="text-gradient-neon">SMK ADVENTURE</span>
            </h1>

            <p className="text-sm text-slate-200 leading-relaxed max-w-md mx-auto mb-5">
              Jelajahi <strong className="text-cyan-300">3 Pulau Jurusan</strong> futuristik,
              taklukkan mini game seru, koleksi <strong className="text-amber-300">Badge</strong>,
              dan jadilah juara di Leaderboard!
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={existingPlayer ? "/dashboard" : "/register"}
                className="game-btn-gold animate-neon-pulse w-full sm:w-auto inline-flex items-center justify-center gap-2.5 py-4 px-8 rounded-2xl text-slate-950 font-black text-base tracking-wide"
              >
                <Play className="w-5 h-5 fill-current" />
                {existingPlayer
                  ? `LANJUT MAIN (${existingPlayer.nickname})`
                  : "MULAI PETUALANGAN!"}
              </Link>

              <Link
                href="/leaderboard"
                className="game-btn-violet w-full sm:w-auto inline-flex items-center justify-center gap-2 py-4 px-6 rounded-2xl text-white font-black text-sm"
              >
                <Trophy className="w-4 h-4 text-amber-300" />
                LIHAT LEADERBOARD
              </Link>
            </div>

            <div className="mt-4 flex flex-col items-center gap-2.5">
              <HowToPlayButton />
              <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Gratis • Tanpa data sensitif • Langsung main di HP!
              </p>
            </div>
          </div>
        </motion.section>

        {/* Preview 3 Pulau Jurusan */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              3 Pulau Jurusan Menunggumu!
            </h2>
            <Link href="/worlds" className="text-xs font-extrabold text-cyan-300 hover:underline">
              Buka Peta →
            </Link>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            {DEMO_WORLDS.map((w, idx) => (
              <motion.div
                key={w.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx }}
              >
                <Link
                  href={`/worlds/${w.slug}`}
                  className={`group block h-full glass-card rounded-3xl overflow-hidden border-2 ${w.borderClass} hover:scale-[1.02] transition`}
                >
                  <div className="relative h-32 w-full bg-slate-950 overflow-hidden">
                    <img
                      src={w.imagePath}
                      alt={w.worldTitle}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                    <span
                      className={`absolute top-2.5 left-2.5 text-[10px] font-black px-2.5 py-0.5 rounded-full border backdrop-blur-md ${w.badgeClass}`}
                    >
                      {w.code}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h3 className="text-sm font-black text-white">{w.worldTitle}</h3>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      {w.shortDesc}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Cara Bermain */}
        <section className="glass-card rounded-3xl p-5 flex flex-col gap-3.5">
          <h2 className="text-sm font-black uppercase tracking-wider text-white">
            Cara Main Super Gampang
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {HOW_TO_PLAY.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className={`rounded-2xl bg-gradient-to-b ${item.bg} border p-3 text-center flex flex-col items-center gap-1.5`}
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-950/75 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xs font-black text-white">{item.title}</h3>
                  <p className="text-[10px] text-slate-200 leading-snug">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer className="glass-card rounded-2xl p-4 text-center flex flex-col items-center gap-1.5">
          <p className="text-xs font-black text-white">{schoolInfo.name}</p>
          <p className="text-[11px] text-slate-300 flex items-center justify-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            {schoolInfo.address}
          </p>
          <p className="text-[11px] font-bold text-amber-300">{schoolInfo.ppdbHighlight}</p>
          <p className="text-[10px] text-slate-400 pt-1">{schoolInfo.instagram}</p>
        </footer>
      </main>
    </div>
  );
}
