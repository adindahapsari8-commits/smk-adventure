"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Cable, Flame, Heart, ShieldCheck, Zap } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";

const WIRES = [
  { id: "fasa", leftLabel: "Kabel Merah/Coklat", rightLabel: "Terminal FASA (L)", color: "#ef4444", bg: "bg-red-500" },
  { id: "netral", leftLabel: "Kabel Biru", rightLabel: "Terminal NETRAL (N)", color: "#3b82f6", bg: "bg-blue-500" },
  { id: "ground", leftLabel: "Kabel Kuning-Hijau", rightLabel: "Terminal GROUND (PE)", color: "#eab308", bg: "bg-yellow-400" },
  { id: "lampu", leftLabel: "Kabel Oranye", rightLabel: "Jalur LAMPU LED", color: "#f97316", bg: "bg-orange-500" },
];

const RIGHT_ORDER = ["ground", "lampu", "fasa", "netral"];

export function TitlWireGame({
  muted,
  onComplete,
}: {
  muted: boolean;
  onComplete: (correct: number, total: number) => void;
}) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [connected, setConnected] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState("⚡ Ketuk kabel berwarna di KIRI lalu sambungkan ke terminal KANAN sesuai standar PUIL!");

  function handleRightClick(targetId: string) {
    if (!selectedLeft || connected.includes(targetId)) return;

    if (selectedLeft === targetId) {
      gameSfx.correct(muted);
      const next = [...connected, targetId];
      setConnected(next);
      setSelectedLeft(null);
      setCombo((c) => c + 1);

      if (next.length >= WIRES.length) {
        setMsg("🎉 100% TERSAMBUNG! Semua kabel standar PUIL terpasang rapi & aman!");
        gameSfx.win(muted);
        setTimeout(() => {
          onComplete(Math.max(1, WIRES.length - mistakes), WIRES.length);
        }, 1250);
      } else {
        setMsg(`✅ Jalur tersambung! Sisa ${WIRES.length - next.length} kabel lagi.`);
      }
    } else {
      gameSfx.wrong(muted);
      setShake(true);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setSelectedLeft(null);
      setMsg("🚨 Korsleting dicegah! Warna kabel PUIL tidak cocok dengan terminal tersebut. Coba lagi!");
      setTimeout(() => setShake(false), 450);
    }
  }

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
        <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
          <Cable className="w-4 h-4" />
          SAMBUNG KABEL {connected.length}/4
        </span>
        <span className="text-xs font-black text-cyan-300 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-400" />x{combo}
        </span>
      </div>

      {/* Among-Us Style Junction Box Wiring Board */}
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        className="glass-card neon-border-amber rounded-3xl p-4"
      >
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" />
            KOTAK TERMINAL LISTRIK (PUIL)
          </span>
          <span className="text-[10px] font-black text-emerald-300">
            {Math.round((connected.length / WIRES.length) * 100)}% OK
          </span>
        </div>

        <div className="relative bg-[#091124] rounded-2xl border-2 border-slate-700 p-3 grid grid-cols-2 gap-6">
          {/* SVG Connected Wires Overlay */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            {connected.map((id) => {
              const lIdx = WIRES.findIndex((w) => w.id === id);
              const rIdx = RIGHT_ORDER.findIndex((rid) => rid === id);
              const wire = WIRES[lIdx];
              const y1 = 28 + lIdx * 54;
              const y2 = 28 + rIdx * 54;
              return (
                <path
                  key={id}
                  d={`M 86 ${y1} C 102 ${y1}, 98 ${y2}, 114 ${y2}`}
                  fill="none"
                  stroke={wire.color}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Left Colored Cables */}
          <div className="relative z-10 flex flex-col gap-3">
            {WIRES.map((w) => {
              const isDone = connected.includes(w.id);
              const isSelected = selectedLeft === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={isDone}
                  onClick={() => {
                    gameSfx.click(muted);
                    setSelectedLeft(w.id);
                  }}
                  className={`rounded-xl px-2.5 py-3 border-2 text-left flex items-center gap-2 transition ${
                    isDone
                      ? "bg-emerald-950/50 border-emerald-500/60 opacity-60"
                      : isSelected
                        ? "bg-slate-800 border-amber-300 scale-105 shadow-[0_0_16px_rgba(251,191,36,0.45)]"
                        : "bg-slate-900 border-slate-700 hover:border-slate-500"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full shrink-0 border border-white/60 ${w.bg}`}
                  />
                  <span className="text-[11px] font-black text-white leading-tight">
                    {w.leftLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Terminals */}
          <div className="relative z-10 flex flex-col gap-3">
            {RIGHT_ORDER.map((rid) => {
              const w = WIRES.find((x) => x.id === rid)!;
              const isDone = connected.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={isDone || !selectedLeft}
                  onClick={() => handleRightClick(w.id)}
                  className={`rounded-xl px-2.5 py-3 border-2 text-right flex items-center justify-end gap-2 transition ${
                    isDone
                      ? "bg-emerald-950/60 border-emerald-400 text-emerald-200"
                      : selectedLeft
                        ? "bg-slate-900 border-cyan-400/70 hover:bg-cyan-500/20 text-white"
                        : "bg-slate-950 border-slate-800 text-slate-400"
                  }`}
                >
                  <span className="text-[11px] font-black leading-tight">{w.rightLabel}</span>
                  <span
                    className={`w-3.5 h-3.5 rounded-sm shrink-0 border ${
                      isDone ? "bg-emerald-400 border-white" : "bg-slate-800 border-slate-500"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 rounded-2xl bg-slate-950/90 border border-amber-400/40 px-3.5 py-2.5 text-xs font-extrabold text-amber-100 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <span>{msg}</span>
        </div>
      </motion.div>
    </div>
  );
}
