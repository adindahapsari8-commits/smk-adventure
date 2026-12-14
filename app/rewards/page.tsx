"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertTriangle, Coins, Gift, Sparkles, Ticket } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ConfettiBurst } from "@/components/gaming/GameAtmosphere";
import { DEMO_REWARDS } from "@/data/mockData";
import {
  adventureRepo,
  DEFAULT_SPIN_CONFIG,
  getEffectiveRewards,
  getEffectiveSpinConfig,
} from "@/lib/storage/repository";
import { gameSfx } from "@/lib/audio/sfx";
import type { DemoPlayer, DemoRewardItem, SpinWheelConfig } from "@/types/foundation";

const SLICE_PALETTE = ["#0284c7", "#7c3aed", "#059669", "#d97706", "#e11d48", "#0891b2", "#9333ea"];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function shortWheelLabel(name: string): string {
  const clean = name.replace(/Hadiah Utama:\s*/i, "").trim();
  const firstWord = clean.split(" ")[0] || clean;
  return firstWord.length > 9 ? `${firstWord.slice(0, 8)}…` : firstWord;
}

export default function RewardsPage() {
  const router = useRouter();
  const [player, setPlayer] = useState<DemoPlayer | null>(null);
  const [rewardsList, setRewardsList] = useState<DemoRewardItem[]>(DEMO_REWARDS);
  const [spinConfig, setSpinConfig] = useState<SpinWheelConfig>(DEFAULT_SPIN_CONFIG);
  const [ready, setReady] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinPrize, setSpinPrize] = useState<{ name: string; code: string } | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function refreshData() {
    const p = adventureRepo.getPlayer();
    if (p) setPlayer(p);
    setRewardsList(getEffectiveRewards());
    setSpinConfig(getEffectiveSpinConfig());
  }

  useEffect(() => {
    const p = adventureRepo.getPlayer();
    if (!p) {
      router.replace("/register");
      return;
    }
    setPlayer(p);
    setRewardsList(getEffectiveRewards());
    setSpinConfig(getEffectiveSpinConfig());
    setReady(true);
  }, [router]);

  const wheelSegments = useMemo(() => {
    const active = rewardsList.filter((r) => r.isActive !== false);
    const source = active.length > 0 ? active : rewardsList;
    return source.map((r, i) => ({
      id: r.id,
      label: shortWheelLabel(r.name),
      emoji: r.emoji,
      stock: r.stock,
      color: r.stock > 0 ? SLICE_PALETTE[i % SLICE_PALETTE.length] : "#334155",
    }));
  }, [rewardsList]);

  const availableSpinRewards = useMemo(
    () => rewardsList.filter((r) => r.isActive !== false && r.stock > 0),
    [rewardsList]
  );

  const canSpinWithTicket = (player?.spinTickets ?? 0) > 0;
  const canSpinWithPoints = (player?.rewardPoints ?? 0) >= spinConfig.pointCostPerSpin;
  const wheelReady =
    spinConfig.enabled &&
    spinConfig.spinQuota > 0 &&
    availableSpinRewards.length > 0 &&
    (canSpinWithTicket || canSpinWithPoints);

  function handleSpin() {
    if (!player || spinning || !wheelReady) return;
    gameSfx.click(false);
    setSpinning(true);
    setNotice(null);
    setSpinPrize(null);

    const result = adventureRepo.spinDemoWheel();
    if (result.error || !result.reward || !result.claim) {
      setNotice({ type: "err", text: result.error || "Spin demo gagal." });
      setSpinning(false);
      refreshData();
      return;
    }

    const segIndex = Math.max(
      0,
      wheelSegments.findIndex((s) => s.id === result.reward!.id)
    );
    const sliceAngle = 360 / Math.max(1, wheelSegments.length);
    const centerOfSlice = segIndex * sliceAngle + sliceAngle / 2;
    const targetMod = (360 - centerOfSlice) % 360;
    const currentMod = wheelAngle % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    setWheelAngle((prev) => prev + 1440 + delta);

    setTimeout(() => {
      gameSfx.win(false);
      setPlayer(result.player);
      setRewardsList(getEffectiveRewards());
      setSpinConfig(getEffectiveSpinConfig());
      setSpinPrize({ name: result.reward!.name, code: result.claim!.demoCode });
      setSpinning(false);
    }, 2400);
  }

  function handleRedeem(rewardId: string) {
    setNotice(null);
    const res = adventureRepo.redeemReward(rewardId);
    setPlayer(res.player);
    setRewardsList(getEffectiveRewards());
    if (res.error) {
      gameSfx.wrong(false);
      setNotice({ type: "err", text: res.error });
    } else if (res.claim) {
      gameSfx.correct(false);
      setNotice({
        type: "ok",
        text: `Simulasi penukaran "${res.claim.rewardName}" berhasil! Kode demo: ${res.claim.demoCode}`,
      });
    }
  }

  if (!ready || !player) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm font-bold">
        Membuka Reward Center...
      </main>
    );
  }

  const sliceAngle = 360 / Math.max(1, wheelSegments.length);

  let spinBtnText = "SPIN WHEEL TIDAK TERSEDIA";
  if (spinning) {
    spinBtnText = "Memutar Roda...";
  } else if (!spinConfig.enabled) {
    spinBtnText = "Spin Wheel Dinonaktifkan Admin";
  } else if (spinConfig.spinQuota <= 0) {
    spinBtnText = "Kuota Putaran Roda Habis — Hubungi Admin";
  } else if (availableSpinRewards.length === 0) {
    spinBtnText = "Semua Stok Hadiah Habis — Hubungi Admin";
  } else if (canSpinWithTicket) {
    spinBtnText = `PUTAR SPIN WHEEL (${player.spinTickets} Tiket)`;
  } else if (spinConfig.pointCostPerSpin === 0) {
    spinBtnText = "PUTAR SPIN GRATIS!";
  } else if (canSpinWithPoints) {
    spinBtnText = `PUTAR SPIN (${spinConfig.pointCostPerSpin} Poin)`;
  } else {
    spinBtnText = `Butuh 1 Tiket atau ${spinConfig.pointCostPerSpin} Poin`;
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-5">
        <header className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-violet-300">
              Reward Center
            </p>
            <h1 className="text-2xl font-black text-white flex items-center gap-2 mt-0.5">
              <Gift className="w-6 h-6 text-amber-400" />
              Hadiah &amp; Spin
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-black flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              {player.rewardPoints}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-violet-500/20 border border-violet-400/50 text-violet-100 text-xs font-black flex items-center gap-1">
              <Ticket className="w-3.5 h-3.5 text-fuchsia-300" />
              {player.spinTickets}
            </span>
          </div>
        </header>

        {/* Mandatory Simulation Disclaimer */}
        <div className="rounded-2xl bg-amber-500/15 border border-amber-400/50 p-3.5 flex items-start gap-2.5 text-xs text-amber-100 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <span>
            <strong>Mode Simulasi Demo:</strong> Penukaran poin dan Spin Wheel pada versi ini masih
            bersifat simulasi lokal dan <strong>belum menjadi klaim hadiah sungguhan</strong> di
            stand.
          </span>
        </div>

        {notice && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-extrabold border ${
              notice.type === "ok"
                ? "bg-emerald-500/20 border-emerald-400 text-emerald-100"
                : "bg-rose-500/20 border-rose-400 text-rose-100"
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* High-Contrast Labeled SVG Spin Wheel */}
        <section className="glass-card neon-border-violet rounded-3xl p-5 text-center flex flex-col items-center gap-4 relative overflow-hidden">
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-widest text-cyan-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              Spin Wheel (Simulasi)
            </span>
            <span
              className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${
                spinConfig.enabled && spinConfig.spinQuota > 0 && availableSpinRewards.length > 0
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                  : "bg-rose-500/20 border-rose-400/50 text-rose-200"
              }`}
            >
              {spinConfig.enabled && spinConfig.spinQuota > 0 && availableSpinRewards.length > 0
                ? `AKTIF • Sisa Kuota ${spinConfig.spinQuota}`
                : "STOK / KUOTA HABIS"}
            </span>
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Pointer Arrow */}
            <div className="absolute -top-2.5 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]" />

            <motion.svg
              viewBox="0 0 260 260"
              animate={{ rotate: wheelAngle }}
              transition={{ duration: 2.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-60 h-60 drop-shadow-[0_0_24px_rgba(34,211,238,0.4)]"
            >
              <circle cx="130" cy="130" r="126" fill="#0f172a" stroke="#38bdf8" strokeWidth="6" />
              {wheelSegments.length === 1 ? (
                <g>
                  <circle cx="130" cy="130" r="121" fill={wheelSegments[0].color} />
                  <text x="130" y="74" textAnchor="middle" fontSize="22">
                    {wheelSegments[0].emoji}
                  </text>
                  <text
                    x="130"
                    y="94"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="13"
                    fontWeight="900"
                  >
                    {wheelSegments[0].label}
                  </text>
                </g>
              ) : (
                wheelSegments.map((seg, i) => {
                  const start = i * sliceAngle;
                  const end = start + sliceAngle;
                  const mid = start + sliceAngle / 2;
                  const labelPos = polarToCartesian(130, 130, 82, mid);
                  return (
                    <g key={seg.id}>
                      <path
                        d={slicePath(130, 130, 121, start, end)}
                        fill={seg.color}
                        stroke="#0f172a"
                        strokeWidth="2.5"
                      />
                      <g transform={`translate(${labelPos.x}, ${labelPos.y}) rotate(${mid})`}>
                        <text
                          x="0"
                          y="-6"
                          textAnchor="middle"
                          fontSize="18"
                          className="select-none"
                        >
                          {seg.emoji}
                        </text>
                        <text
                          x="0"
                          y="12"
                          textAnchor="middle"
                          fill={seg.stock > 0 ? "#ffffff" : "#cbd5e1"}
                          fontSize="11.5"
                          fontWeight="900"
                          stroke="#020617"
                          strokeWidth="2.5"
                          paintOrder="stroke"
                          className="select-none"
                        >
                          {seg.stock > 0 ? seg.label : "Habis"}
                        </text>
                      </g>
                    </g>
                  );
                })
              )}
            </motion.svg>

            {/* Center Hub */}
            <div className="absolute w-14 h-14 rounded-full bg-slate-950 border-[3px] border-amber-300 flex items-center justify-center font-black text-xs text-white shadow-xl z-10">
              SPIN
            </div>
          </div>

          {spinPrize && (
            <div className="w-full rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 p-4 relative">
              <ConfettiBurst />
              <p className="text-xs font-extrabold text-emerald-200">Hasil Simulasi Spin:</p>
              <p className="text-base font-black text-white mt-0.5">{spinPrize.name}</p>
              <p className="text-xs font-mono font-black text-amber-200 mt-1.5 bg-slate-950/80 py-1.5 px-3 rounded-xl inline-block border border-amber-400/40">
                {spinPrize.code}
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={spinning || !wheelReady}
            onClick={handleSpin}
            className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm tracking-wide transition ${
              wheelReady
                ? "game-btn-gold text-slate-950"
                : "bg-slate-800 border-2 border-slate-600 text-slate-200 cursor-not-allowed"
            }`}
          >
            {spinBtnText}
          </button>

          {!canSpinWithTicket && spinConfig.pointCostPerSpin > 0 && (
            <p className="text-[11px] text-slate-300">
              Tiket spin kosong? Bisa langsung putar dengan{" "}
              <strong className="text-amber-300">{spinConfig.pointCostPerSpin} Poin</strong> atau
              klaim Misi Harian di Dashboard!
            </p>
          )}
        </section>

        {/* Demo Rewards Catalog */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-white px-1">
            Daftar Hadiah Demo
          </h2>
          {rewardsList.map((item) => {
            const isActive = item.isActive !== false;
            const hasStock = item.stock > 0;
            const canAfford = player.rewardPoints >= item.pointCost;
            const canRedeem = isActive && hasStock && canAfford;

            return (
              <div
                key={item.id}
                className={`glass-card rounded-2xl p-4 flex items-center justify-between gap-3 ${
                  !isActive || !hasStock ? "opacity-70" : ""
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-slate-950 border border-slate-700 flex items-center justify-center text-2xl shrink-0">
                    {item.emoji}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-white">{item.name}</h3>
                    <p className="text-[11px] text-slate-300 mt-0.5">{item.description}</p>
                    <p className="text-[11px] font-black mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="text-amber-300">{item.pointCost} Poin</span>
                      <span className="text-slate-500">•</span>
                      <span className={hasStock && isActive ? "text-emerald-300" : "text-rose-300"}>
                        {!isActive ? "Nonaktif" : hasStock ? `Stok: ${item.stock}` : "Stok Habis"}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-cyan-300">Spin {item.spinChanceLabel}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canRedeem}
                  onClick={() => handleRedeem(item.id)}
                  className={`px-3.5 py-2.5 rounded-xl font-black text-xs shrink-0 transition ${
                    canRedeem
                      ? "game-btn-cyan text-slate-950"
                      : "bg-slate-800 border border-slate-600 text-slate-300 opacity-75 cursor-not-allowed"
                  }`}
                >
                  {!isActive ? "Nonaktif" : !hasStock ? "Habis" : "Tukarkan"}
                </button>
              </div>
            );
          })}
        </section>

        {/* Demo Claim History */}
        {player.redeemedRewards.length > 0 && (
          <section className="flex flex-col gap-2.5">
            <h2 className="text-sm font-black uppercase tracking-wider text-white px-1">
              Riwayat Simulasi Klaim ({player.redeemedRewards.length})
            </h2>
            {player.redeemedRewards.map((c) => (
              <div
                key={c.id}
                className="glass-card rounded-2xl p-3.5 flex items-center justify-between gap-2 border border-slate-700"
              >
                <div className="min-w-0">
                  <p className="text-xs font-black text-white truncate">{c.rewardName}</p>
                  <p className="text-xs font-mono font-bold text-cyan-300">{c.demoCode}</p>
                </div>
                <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40 shrink-0">
                  Simulasi
                </span>
              </div>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}
