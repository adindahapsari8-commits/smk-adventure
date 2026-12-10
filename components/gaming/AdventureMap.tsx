"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Gift, Sparkles, Star } from "lucide-react";
import { DEMO_GAMES, DEMO_WORLDS } from "@/data/mockData";
import type { DemoPlayer } from "@/types/foundation";

export function AdventureMap({ player }: { player: DemoPlayer | null }) {
  return (
    <section className="relative py-2">
      {/* Winding Glowing Path behind the 3 islands */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 680"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <defs>
          <linearGradient id="mapPathGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="80%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>
        <path
          d="M 110 85 C 260 150, 260 220, 210 285 C 120 350, 60 400, 115 475 C 165 540, 210 580, 160 640"
          fill="none"
          stroke="url(#mapPathGrad)"
          strokeWidth="6"
          strokeDasharray="10 10"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 flex flex-col gap-6">
        {DEMO_WORLDS.map((world, idx) => {
          const worldGames = DEMO_GAMES.filter((g) => g.worldSlug === world.slug);
          const doneCount = player
            ? worldGames.filter((g) => player.completedGameIds.includes(g.id)).length
            : 0;
          const allDone = doneCount === worldGames.length && worldGames.length > 0;
          const alignRight = idx === 1;
          const btnClass =
            world.code === "DPIB"
              ? "game-btn-cyan text-slate-950"
              : world.code === "TITL"
                ? "game-btn-gold text-slate-950"
                : "game-btn-violet text-white";

          return (
            <motion.div
              key={world.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`flex ${alignRight ? "justify-end" : "justify-start"}`}
            >
              <Link
                href={`/worlds/${world.slug}`}
                className={`group w-[92%] sm:w-[88%] glass-card rounded-3xl overflow-hidden border-2 ${world.borderClass} hover:scale-[1.015] active:scale-[0.99] transition`}
              >
                {/* Floating Island Visual Header */}
                <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-slate-950">
                  <motion.img
                    src={world.imagePath}
                    alt={`Pulau ${world.worldTitle}`}
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 3.8 + idx * 0.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                  {/* Stage Pill */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border backdrop-blur-md ${world.badgeClass}`}
                    >
                      PULAU {idx + 1} • {world.code}
                    </span>
                    {allDone && (
                      <span className="text-[10px] font-black px-2 py-1 rounded-full bg-emerald-500 text-slate-950 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> CLEAR
                      </span>
                    )}
                  </div>

                  {/* Star Rating */}
                  <div className="absolute top-3 right-3 flex items-center gap-0.5 bg-slate-950/75 backdrop-blur-md px-2 py-1 rounded-full border border-slate-700">
                    {worldGames.map((g) => {
                      const earned = player?.completedGameIds.includes(g.id);
                      return (
                        <Star
                          key={g.id}
                          className={`w-3.5 h-3.5 ${
                            earned
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-600"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="absolute bottom-2.5 left-4 right-4">
                    <h3 className="text-lg font-black text-white tracking-tight drop-shadow">
                      {world.worldTitle}
                    </h3>
                    <p className="text-[11px] font-bold text-slate-200/90 truncate">
                      {world.fullName}
                    </p>
                  </div>
                </div>

                {/* Description & 3D Game CTA */}
                <div className="p-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                    {world.shortDesc}
                  </p>
                  <span
                    className={`${btnClass} shrink-0 px-3.5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wide inline-flex items-center gap-1`}
                  >
                    EXPLORE
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}

        {/* Final Treasure Chest Node */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.35 }}
          className="flex justify-center pt-1"
        >
          <Link
            href="/rewards"
            className="w-[90%] glass-card neon-border-amber rounded-3xl p-4 bg-gradient-to-r from-amber-500/20 via-pink-500/15 to-violet-500/20 flex items-center justify-between gap-3 hover:scale-[1.015] transition"
          >
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [-4, 4, -4] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0"
              >
                <Gift className="w-6 h-6 text-slate-950" />
              </motion.div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  ARENA HADIAH &amp; SPIN
                </p>
                <p className="text-sm font-black text-white">Buka Peti &amp; Putar Spin Wheel!</p>
              </div>
            </div>
            <span className="game-btn-gold px-3.5 py-2 rounded-xl text-[11px] font-black text-slate-950 shrink-0">
              BUKA
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
