"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Flame, Heart, Ruler, ShieldCheck } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";

const PARTS = [
  { id: "bolt", name: "Baut Baja M18", targetMm: 18, emoji: "🔩" },
  { id: "shaft", name: "Poros Transmisi", targetMm: 32, emoji: "⚙️" },
  { id: "bearing", name: "Bearing Roda CNC", targetMm: 45, emoji: "⭕" },
];

export function TpCaliperGame({
  muted,
  onComplete,
}: {
  muted: boolean;
  onComplete: (correct: number, total: number) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [jawMm, setJawMm] = useState(60);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState("📏 Geser rahang Jangka Sorong hingga menjepit pas benda kerja, lalu tekan UKUR!");

  const part = PARTS[roundIdx];

  function handleMeasure() {
    const diff = Math.abs(jawMm - part.targetMm);
    if (diff <= 1) {
      gameSfx.correct(muted);
      setCombo((c) => c + 1);
      if (roundIdx + 1 >= PARTS.length) {
        setMsg(`🏆 PRESISI! Semua 3 komponen manufaktur berhasil diukur dengan Jangka Sorong!`);
        gameSfx.win(muted);
        setTimeout(() => {
          onComplete(Math.max(1, PARTS.length - mistakes), PARTS.length);
        }, 1250);
      } else {
        const nextIdx = roundIdx + 1;
        setRoundIdx(nextIdx);
        setJawMm(65);
        setMsg(`✅ Tepat ${part.targetMm}.0 mm! Lanjut ukur: ${PARTS[nextIdx].name}`);
      }
    } else {
      gameSfx.wrong(muted);
      setShake(true);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setMsg(
        jawMm > part.targetMm
          ? `⚠️ Rahang masih terlalu longgar (${jawMm} mm)! Geser lebih rapat ke benda kerja.`
          : `⚠️ Rahang terlalu sempit (${jawMm} mm)! Buka sedikit agar pas menjepit.`
      );
      setTimeout(() => setShake(false), 450);
    }
  }

  // Visual mapping: 0..70 mm -> px
  const partWidthPx = part.targetMm * 3.1;
  const jawPosPx = 42 + jawMm * 3.1;

  return (
    <div className="flex flex-col gap-3.5">
      {/* HUD */}
      <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < hearts ? "text-rose-400 fill-rose-400" : "text-slate-700"}`}
            />
          ))}
        </div>
        <span className="text-xs font-black text-violet-200 flex items-center gap-1.5">
          <Ruler className="w-4 h-4 text-cyan-400" />
          RONDE {roundIdx + 1}/{PARTS.length}
        </span>
        <span className="text-xs font-black text-amber-300 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-400" />x{combo}
        </span>
      </div>

      {/* Interactive Vernier Caliper Visual */}
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        className="glass-card neon-border-violet rounded-3xl p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-black text-white">
            {part.emoji} Benda Kerja: {part.name}
          </span>
          <span className="font-mono text-sm font-black text-cyan-300 bg-slate-950 px-2.5 py-0.5 rounded-lg border border-cyan-400/40">
            {jawMm}.0 mm
          </span>
        </div>

        <svg viewBox="0 0 340 185" className="w-full h-48 rounded-2xl bg-[#0c0a1d] border border-violet-400/35">
          {/* Main Caliper Beam */}
          <rect x="24" y="48" width="292" height="24" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
          {/* Millimeter ticks */}
          {Array.from({ length: 15 }, (_, i) => (
            <line
              key={i}
              x1={42 + i * 18}
              y1="48"
              x2={42 + i * 18}
              y2={i % 2 === 0 ? "62" : "56"}
              stroke="#e2e8f0"
              strokeWidth="1.5"
            />
          ))}

          {/* Fixed Left Jaw */}
          <path d="M 24 72 L 42 72 L 42 152 L 24 134 Z" fill="#94a3b8" stroke="#f8fafc" strokeWidth="2" />

          {/* Metal Workpiece placed against fixed jaw */}
          <rect
            x="43"
            y="88"
            width={partWidthPx}
            height="56"
            rx="6"
            fill="#f59e0b"
            stroke="#fde047"
            strokeWidth="2.5"
          />
          <text
            x={43 + partWidthPx / 2}
            y="120"
            textAnchor="middle"
            fill="#0f172a"
            fontSize="11"
            fontWeight="900"
          >
            {part.emoji} ? mm
          </text>

          {/* Movable Sliding Jaw */}
          <g transform={`translate(${jawPosPx}, 0)`}>
            <rect x="0" y="42" width="46" height="36" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="23" y="64" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontWeight="900" fontFamily="monospace">
              {jawMm}
            </text>
            <path d="M 0 72 L 16 72 L 16 134 L 0 152 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          </g>
        </svg>

        {/* Touch Slider to move Caliper Jaw */}
        <div className="mt-4 flex flex-col gap-2">
          <div className="flex justify-between text-[11px] font-bold text-slate-300">
            <span>Geser Rahang Jangka Sorong</span>
            <span className="text-cyan-300">{jawMm} mm</span>
          </div>
          <input
            type="range"
            min={5}
            max={70}
            step={1}
            value={jawMm}
            onChange={(e) => setJawMm(Number(e.target.value))}
            className="w-full h-3 accent-cyan-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={handleMeasure}
          className="game-btn-gold mt-4 w-full py-3.5 rounded-2xl text-slate-950 font-black text-sm flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5" />
          KUNCI &amp; UKUR ({jawMm}.0 mm)
        </button>

        <div className="mt-3 rounded-2xl bg-slate-950/90 border border-violet-400/40 px-3.5 py-2.5 text-xs font-extrabold text-violet-100 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
          <span>{msg}</span>
        </div>
      </motion.div>
    </div>
  );
}
