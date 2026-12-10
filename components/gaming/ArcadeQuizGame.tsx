"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, Flame, Heart, XCircle } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";
import type { DemoQuestion } from "@/types/foundation";

const TILE_STYLES = [
  { bg: "from-rose-500 to-red-600 border-red-900", shape: "▲" },
  { bg: "from-sky-500 to-blue-600 border-blue-900", shape: "◆" },
  { bg: "from-amber-400 to-orange-500 border-orange-800 text-slate-950", shape: "●" },
  { bg: "from-emerald-400 to-green-600 border-emerald-900 text-slate-950", shape: "■" },
];

export function ArcadeQuizGame({
  questions,
  worldTitle,
  muted,
  onComplete,
}: {
  questions: DemoQuestion[];
  worldTitle: string;
  muted: boolean;
  onComplete: (correct: number, total: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const q = questions[index];

  useEffect(() => {
    if (selectedIdx !== null) return;
    if (timeLeft <= 0) {
      gameSfx.wrong(muted);
      setSelectedIdx(-1);
      setCombo(0);
      setHearts((h) => Math.max(1, h - 1));
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, selectedIdx, muted]);

  function handlePick(optIdx: number) {
    if (selectedIdx !== null) return;
    setSelectedIdx(optIdx);
    if (optIdx === q.correctIndex) {
      gameSfx.correct(muted);
      setCorrectCount((c) => c + 1);
      setCombo((c) => c + 1);
    } else {
      gameSfx.wrong(muted);
      setCombo(0);
      setHearts((h) => Math.max(1, h - 1));
    }
  }

  function handleNext() {
    gameSfx.click(muted);
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedIdx(null);
      setTimeLeft(15);
    } else {
      gameSfx.win(muted);
      onComplete(correctCount, questions.length);
    }
  }

  const timerPct = Math.round((timeLeft / 15) * 100);
  const isRight = selectedIdx === q.correctIndex;

  return (
    <div className="flex flex-col gap-4">
      {/* Arcade HUD */}
      <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < hearts ? "text-rose-400 fill-rose-400" : "text-slate-700"}`}
            />
          ))}
        </div>

        <span
          className={`text-xs font-black flex items-center gap-1 px-2.5 py-0.5 rounded-full ${
            timeLeft <= 5 ? "bg-rose-500/25 text-rose-300 animate-pulse" : "bg-cyan-500/20 text-cyan-200"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          {timeLeft}d
        </span>

        <span className="text-xs font-black text-amber-300 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-400" />
          x{combo}
        </span>
      </div>

      {/* Timer Bar */}
      <div className="h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            timeLeft <= 5
              ? "bg-gradient-to-r from-rose-500 to-orange-500"
              : "bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-400"
          }`}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      {/* Question Card */}
      <motion.section
        key={q.id}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card neon-border-violet rounded-3xl p-5 text-center"
      >
        <p className="text-[10px] font-black uppercase tracking-widest text-cyan-300 mb-2">
          {worldTitle} • RONDE {index + 1}/{questions.length}
        </p>
        <h2 className="text-base sm:text-lg font-black text-white leading-snug">{q.prompt}</h2>
      </motion.section>

      {/* Kahoot-style 2x2 Colorful 3D Arcade Tiles */}
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt, idx) => {
          const style = TILE_STYLES[idx % TILE_STYLES.length];
          const chosen = selectedIdx === idx;
          const correct = idx === q.correctIndex;
          const dim = selectedIdx !== null && !correct && !chosen;

          return (
            <button
              key={opt}
              type="button"
              disabled={selectedIdx !== null}
              onClick={() => handlePick(idx)}
              className={`rounded-2xl p-4 min-h-[108px] border-b-4 bg-gradient-to-b ${style.bg} font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-2 text-center shadow-lg active:translate-y-1 transition ${
                dim ? "opacity-30 grayscale" : ""
              } ${
                selectedIdx !== null && correct ? "ring-4 ring-white scale-[1.02]" : ""
              }`}
            >
              <span className="text-lg opacity-90">{style.shape}</span>
              <span className="leading-snug">{opt}</span>
            </button>
          );
        })}
      </div>

      {/* Instant Feedback */}
      {selectedIdx !== null && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-4 border ${
            isRight
              ? "bg-emerald-500/20 border-emerald-400"
              : "bg-rose-500/20 border-rose-400"
          }`}
        >
          <div className="flex items-center gap-2 font-black text-sm mb-1">
            {isRight ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                <span className="text-emerald-200">BOOM! Jawaban Benar! 🔥</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-rose-300" />
                <span className="text-rose-200">
                  {selectedIdx === -1 ? "Waktu Habis!" : "Hampir Tepat!"}
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-100 leading-relaxed mb-3">{q.explanation}</p>
          <button
            type="button"
            onClick={handleNext}
            className="game-btn-gold w-full py-3 rounded-xl text-slate-950 font-black text-xs"
          >
            {index + 1 < questions.length ? "LANJUT RONDE BERIKUTNYA →" : "LIHAT SKOR & HADIAH!"}
          </button>
        </motion.div>
      )}
    </div>
  );
}
