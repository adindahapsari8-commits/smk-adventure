"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, LogOut, QrCode, RefreshCw, Search, ShieldCheck, Users } from "lucide-react";
import { StaffLoginForm } from "@/components/admin/StaffLoginForm";
import type { Player, Reward } from "@/types";

interface OperatorClaim {
  id: string;
  claim_code: string;
  source_type: string;
  status: string;
  created_at: string;
  claimed_at: string | null;
  player_nickname: string;
  reward_name: string;
}

interface OperatorData {
  staff: { fullName: string; role: string };
  claims: OperatorClaim[];
  players: Player[];
  rewards: Reward[];
}

export default function OperatorDashboardPage() {
  const [data, setData] = useState<OperatorData | null>(null);
  const [unauth, setUnauth] = useState(false);
  const [claimCode, setClaimCode] = useState("");
  const [search, setSearch] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [alert, setAlert] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadData(query = search) {
    const res = await fetch(`/api/v1/claims?q=${encodeURIComponent(query)}`);
    if (res.status === 401 || res.status === 403) {
      setUnauth(true);
      return;
    }
    setUnauth(false);
    setData((await res.json()) as OperatorData);
  }

  useEffect(() => {
    loadData("");
  }, []);

  async function handleVerify(codeToVerify = claimCode) {
    if (!codeToVerify.trim()) return;
    setVerifying(true);
    setAlert(null);
    try {
      const res = await fetch("/api/v1/claims/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimCode: codeToVerify.trim() }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setAlert({ type: "err", text: json.error || "Verifikasi gagal" });
      } else {
        setAlert({ type: "ok", text: json.message || "Hadiah berhasil diverifikasi!" });
        setClaimCode("");
        await loadData();
      }
    } finally {
      setVerifying(false);
    }
  }

  async function logout() {
    await fetch("/api/v1/staff/login", { method: "DELETE" });
    setData(null);
    setUnauth(true);
  }

  if (unauth) {
    return (
      <StaffLoginForm
        title="Operator Stand"
        subtitle="Verifikasi kode hadiah & monitoring pemain"
        onSuccess={() => loadData("")}
      />
    );
  }

  if (!data) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm">
        Memuat Portal Operator...
      </main>
    );
  }

  const pendingClaims = data.claims.filter((c) => c.status === "pending");

  return (
    <main className="min-h-dvh mx-auto max-w-4xl px-4 py-6 flex flex-col gap-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/90 hover:border-cyan-400/60 text-xs font-extrabold text-slate-100 hover:text-cyan-300 w-fit transition"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
        Kembali ke Beranda
      </Link>

      <header className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">
            Operator Stand • {data.staff.role}
          </span>
          <h1 className="text-xl font-black text-white">{data.staff.fullName}</h1>
        </div>
        <div className="flex items-center gap-2">
          {data.staff.role === "ADMIN" && (
            <Link
              href="/admin"
              className="px-3 py-2 rounded-xl bg-purple-500/20 border border-purple-400/40 text-xs font-bold text-purple-200"
            >
              Ke Admin Panel
            </Link>
          )}
          <button
            type="button"
            onClick={() => loadData()}
            className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </header>

      {/* Verify Claim Code Box */}
      <section className="glass-card neon-border-cyan rounded-2xl p-5">
        <h2 className="text-sm font-black uppercase tracking-wider text-cyan-300 flex items-center gap-2 mb-3">
          <QrCode className="w-5 h-5" />
          Verifikasi &amp; Serahkan Hadiah
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerify();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={claimCode}
            onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
            placeholder="Masukkan kode klaim (contoh: RDM-XXXX-XXXX / SPN-XXXX-XXXX)"
            className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 font-mono text-sm font-bold text-white uppercase focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={verifying || !claimCode.trim()}
            className="px-6 py-3 rounded-xl bg-emerald-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            {verifying ? "Memproses..." : "Verifikasi Klaim"}
          </button>
        </form>

        {alert && (
          <div
            className={`mt-3 rounded-xl px-4 py-3 text-xs font-bold border ${
              alert.type === "ok"
                ? "bg-emerald-500/15 border-emerald-400/50 text-emerald-200"
                : "bg-rose-500/15 border-rose-500/50 text-rose-200"
            }`}
          >
            {alert.text}
          </div>
        )}
      </section>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Pending Claims */}
        <section className="glass-card rounded-2xl p-4 flex flex-col gap-3">
          <h2 className="text-sm font-black text-white">
            Antrean Klaim Pending ({pendingClaims.length})
          </h2>
          {pendingClaims.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              Tidak ada klaim pending saat ini.
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
              {pendingClaims.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-slate-950/80 border border-amber-400/30 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate">
                      {c.player_nickname} — {c.reward_name}
                    </p>
                    <p className="font-mono text-xs text-cyan-300 font-bold">{c.claim_code}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleVerify(c.claim_code)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-black text-[11px] shrink-0"
                  >
                    Serahkan
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Search Players & Stock */}
        <section className="glass-card rounded-2xl p-4 flex flex-col gap-3">
          <h2 className="text-sm font-black text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            Cari Pemain
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama panggilan..."
              className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => loadData(search)}
              className="px-3 py-2 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5" />
              Cari
            </button>
          </div>
          <div className="divide-y divide-slate-800 max-h-72 overflow-y-auto">
            {data.players.map((p) => (
              <div key={p.id} className="py-2 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-white">{p.nickname}</p>
                  <p className="text-[11px] text-slate-400">
                    Lvl {p.level} • {p.total_xp} XP
                  </p>
                </div>
                <span className="font-bold text-amber-300">{p.total_points} Poin</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Claim History */}
      <section className="glass-card rounded-2xl p-4">
        <h2 className="text-sm font-black text-white mb-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Riwayat Penyerahan Terbaru
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pr-3">Kode</th>
                <th className="py-2 pr-3">Pemain</th>
                <th className="py-2 pr-3">Hadiah</th>
                <th className="py-2 pr-3">Sumber</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.claims.slice(0, 20).map((c) => (
                <tr key={c.id}>
                  <td className="py-2 pr-3 font-mono font-bold text-cyan-300">{c.claim_code}</td>
                  <td className="py-2 pr-3 text-white font-semibold">{c.player_nickname}</td>
                  <td className="py-2 pr-3 text-slate-300">{c.reward_name}</td>
                  <td className="py-2 pr-3 uppercase text-[10px] text-slate-400">{c.source_type}</td>
                  <td className="py-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        c.status === "claimed"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
