"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const PARTICLES = [
  { id: 1, left: "8%", top: "12%", size: 6, color: "#22d3ee", dur: 7 },
  { id: 2, left: "24%", top: "32%", size: 4, color: "#fbbf24", dur: 9 },
  { id: 3, left: "78%", top: "18%", size: 7, color: "#f472b6", dur: 6.5 },
  { id: 4, left: "88%", top: "48%", size: 5, color: "#a855f7", dur: 8 },
  { id: 5, left: "14%", top: "68%", size: 6, color: "#34d399", dur: 7.5 },
  { id: 6, left: "62%", top: "76%", size: 5, color: "#38bdf8", dur: 8.5 },
  { id: 7, left: "46%", top: "22%", size: 4, color: "#fde047", dur: 10 },
  { id: 8, left: "92%", top: "82%", size: 6, color: "#c084fc", dur: 7.2 },
];

export function FloatingParticles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: 0, opacity: 0.25, scale: 0.9 }}
          animate={{
            y: [-16, 16, -16],
            x: [-8, 8, -8],
            opacity: [0.25, 0.8, 0.25],
            scale: [0.9, 1.35, 0.9],
          }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute rounded-full blur-[0.5px]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            boxShadow: `0 0 14px ${p.color}`,
          }}
        />
      ))}
    </div>
  );
}

const TICKER_MESSAGES = [
  "🎮 Selamat datang di SMK ADVENTURE • SPMB SMKNUS!",
  "🏗️ Rakit Rumah 2 Lantai di Pulau DPIB untuk raih Badge Young Architect!",
  "⚡ Nyalakan Panel K3 & Sambung Kabel PUIL di Pulau TITL!",
  "⚙️ Jalankan Mesin CNC & Ukur Jangka Sorong di Pulau TP!",
  "🎁 Selesaikan Misi Harian untuk dapat Tiket Spin Wheel!",
];

export function LiveActivityTicker() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % TICKER_MESSAGES.length);
    }, 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="rounded-full bg-slate-900/90 border border-cyan-400/35 px-3.5 py-1.5 text-[11px] font-bold text-cyan-200 flex items-center justify-center gap-2 shadow-inner overflow-hidden">
      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
      <motion.span
        key={idx}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="truncate"
      >
        {TICKER_MESSAGES[idx]}
      </motion.span>
    </div>
  );
}

export function ConfettiBurst() {
  const pieces = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    angle: (i / 24) * 360,
    dist: 70 + (i % 4) * 28,
    color: ["#22d3ee", "#fbbf24", "#f472b6", "#a855f7", "#34d399"][i % 5],
  }));

  return (
    <div aria-hidden="true" className="pointer-events-none relative w-0 h-0 mx-auto">
      {pieces.map((p) => {
        const rad = (p.angle * Math.PI) / 180;
        return (
          <motion.span
            key={p.id}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
            animate={{
              x: Math.cos(rad) * p.dist,
              y: Math.sin(rad) * p.dist - 20,
              opacity: 0,
              scale: 0.4,
              rotate: 220,
            }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            className="absolute w-2.5 h-2.5 rounded-sm"
            style={{ backgroundColor: p.color }}
          />
        );
      })}
    </div>
  );
}
