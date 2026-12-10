"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Award, Crown, Info, Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AvatarChip } from "@/components/ui/AvatarChip";
import { adventureRepo } from "@/lib/storage/repository";
import type { DemoLeaderboardPlayer } from "@/types/foundation";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<DemoLeaderboardPlayer[]>([]);

  useEffect(() => {
    setEntries(adventureRepo.getLeaderboard());
  }, []);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);
  const myIndex = entries.findIndex((e) => e.isCurrentUser);

  return (
    <AppShell>
      <div className="flex flex-col gap-5">
        <header>
          <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
            Hall of Fame
          </p>
          <h1 className="text-2xl font-black text-white flex items-center gap-2 mt-0.5">
            <Trophy className="w-6 h-6 text-amber-400" />
            Leaderboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Peringkat petualang berdasarkan perolehan Total XP tertinggi.
          </p>
        </header>

        {/* Demo Mode Notice */}
        <div className="rounded-2xl bg-blue-500/10 border border-blue-400/35 px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-blue-200">
          <Info className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
          <span>
            Menggunakan <strong>data demo lokal</strong>. Progresmu akan otomatis masuk ke papan
            peringkat ini setelah registrasi dan menyelesaikan game.
          </span>
        </div>

        {myIndex >= 0 ? (
          <div className="rounded-2xl bg-cyan-500/15 border border-cyan-400/45 px-4 py-3 flex items-center justify-between text-xs font-bold">
            <span className="text-cyan-200">Posisi Kamu Saat Ini</span>
            <span className="text-lg font-black text-cyan-300">#{myIndex + 1}</span>
          </div>
        ) : (
          <Link
            href="/register"
            className="rounded-2xl bg-cyan-500/15 border border-cyan-400/45 px-4 py-3 text-center text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/25 transition"
          >
            Belum terdaftar? Buat Nickname untuk masuk Leaderboard →
          </Link>
        )}

        {/* Empty State when no players yet */}
        {entries.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center flex flex-col items-center gap-3">
            <Trophy className="w-10 h-10 text-slate-600" />
            <p className="text-sm font-black text-white">Papan Peringkat Masih Kosong</p>
            <p className="text-xs text-slate-400">
              Jadilah petualang pertama yang menaklukkan 3 Pulau Jurusan SMKNUS hari ini!
            </p>
            <Link
              href="/register"
              className="game-btn-gold mt-1 px-6 py-3 rounded-2xl text-slate-950 font-black text-xs"
            >
              MULAI PETUALANGAN
            </Link>
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            {top3.length > 0 && (
              <section className="grid grid-cols-3 gap-2.5 items-end pt-3">
                {[top3[1], top3[0], top3[2]].map((entry, colIdx) => {
                  if (!entry) return <div key={colIdx} />;
                  const rank = colIdx === 1 ? 1 : colIdx === 0 ? 2 : 3;
                  const badgeLabel = rank === 1 ? "🥇 #1" : rank === 2 ? "🥈 #2" : "🥉 #3";
                  const cardStyle =
                    rank === 1
                      ? "border-amber-400/70 bg-amber-500/15 -translate-y-2 shadow-[0_0_24px_rgba(245,158,11,0.22)]"
                      : rank === 2
                        ? "border-slate-300/60 bg-slate-400/10"
                        : "border-orange-400/60 bg-orange-500/10";

                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-2xl p-3 border text-center flex flex-col items-center gap-1.5 ${cardStyle}`}
                    >
                      {rank === 1 && <Crown className="w-5 h-5 text-amber-400" />}
                      <span className="text-[11px] font-black text-white">{badgeLabel}</span>
                      <AvatarChip avatarId={entry.avatarId} size="sm" />
                      <p className="text-xs font-extrabold text-white truncate w-full">
                        {entry.nickname}
                      </p>
                      <p className="text-[11px] font-black text-cyan-300">{entry.totalXp} XP</p>
                      <span className="text-[10px] text-slate-400">Lvl {entry.level}</span>
                    </motion.div>
                  );
                })}
              </section>
            )}

            {/* Remaining Rankings */}
            {rest.length > 0 && (
              <section className="glass-card rounded-3xl divide-y divide-slate-800/80 overflow-hidden">
                {rest.map((entry, i) => {
                  const rank = i + 4;
                  return (
                    <div
                      key={entry.id}
                      className={`px-4 py-3 flex items-center gap-3 ${
                        entry.isCurrentUser ? "bg-cyan-500/15" : ""
                      }`}
                    >
                      <span className="w-7 text-center text-xs font-black text-slate-400">#{rank}</span>
                      <AvatarChip avatarId={entry.avatarId} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">
                          {entry.nickname}{" "}
                          {entry.isCurrentUser && <span className="text-cyan-300">(Kamu)</span>}
                        </p>
                        <p className="text-[10px] text-slate-400 flex items-center gap-2">
                          <span>Level {entry.level}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5">
                            <Award className="w-3 h-3 text-emerald-400" />
                            {entry.badgeCount} Badge
                          </span>
                        </p>
                      </div>
                      <span className="text-xs font-black text-cyan-300">{entry.totalXp} XP</span>
                    </div>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
