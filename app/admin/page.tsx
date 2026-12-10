"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Download,
  Gamepad2,
  Gift,
  GraduationCap,
  Lock,
  LogOut,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Shield,
} from "lucide-react";
import { DEMO_GAMES, DEMO_REWARDS, SCHOOL_INFO } from "@/data/mockData";
import {
  getAdminOverrides,
  getEffectiveGames,
  getEffectiveRewards,
  getEffectiveSchoolInfo,
  resetAdminOverrides,
  saveAdminOverrides,
} from "@/lib/storage/repository";
import type { DemoGame, DemoRewardItem } from "@/types/foundation";

const ADMIN_SESSION_KEY = "smk_adventure_admin_logged_in";

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState<string | null>(null);

  const [tab, setTab] = useState<"games" | "rewards" | "school" | "qr">("games");
  const [games, setGames] = useState<DemoGame[]>(DEMO_GAMES);
  const [rewards, setRewards] = useState<DemoRewardItem[]>(DEMO_REWARDS);
  const [school, setSchool] = useState(SCHOOL_INFO);
  const [toast, setToast] = useState<string | null>(null);

  const [qrUrl, setQrUrl] = useState("https://smk-adventure.adindahapsari8.workers.dev");
  const [qrImage, setQrImage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setAuthed(window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1");
      setGames(getEffectiveGames());
      setRewards(getEffectiveRewards());
      setSchool(getEffectiveSchoolInfo());
      setQrUrl(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!qrUrl) return;
    QRCode.toDataURL(qrUrl, { width: 320, margin: 2 }).then(setQrImage).catch(() => {});
  }, [qrUrl]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const p = password.trim();
    if (u === "admin" && (p === "smknus2026" || p === "admin123")) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      setAuthed(true);
      setLoginErr(null);
    } else {
      setLoginErr("Username atau password salah. Coba lagi.");
    }
  }

  function handleLogout() {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAuthed(false);
    setPassword("");
  }

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  function handleSaveGames() {
    const ov = getAdminOverrides();
    const map: NonNullable<typeof ov.games> = {};
    for (const g of games) {
      map[g.id] = {
        title: g.title,
        description: g.description,
        xpReward: Number(g.xpReward) || 20,
        pointReward: Number(g.pointReward) || 15,
      };
    }
    saveAdminOverrides({ ...ov, games: map });
    flash("✅ Pengaturan permainan berhasil disimpan!");
  }

  function handleSaveRewards() {
    const ov = getAdminOverrides();
    saveAdminOverrides({ ...ov, rewards });
    flash("✅ Daftar hadiah & poin berhasil disimpan!");
  }

  function handleAddReward() {
    setRewards((prev) => [
      ...prev,
      {
        id: `rew-custom-${Date.now()}`,
        name: "Hadiah Baru Stand",
        description: "Souvenir spesial SPMB SMKNUS.",
        emoji: "🎁",
        pointCost: 50,
        stock: 20,
        spinChanceLabel: "10%",
      },
    ]);
  }

  function handleSaveSchool(e: React.FormEvent) {
    e.preventDefault();
    const ov = getAdminOverrides();
    saveAdminOverrides({ ...ov, schoolInfo: school });
    flash("✅ Profil sekolah & info SPMB berhasil disimpan!");
  }

  function handleResetAll() {
    resetAdminOverrides();
    setGames(DEMO_GAMES);
    setRewards(DEMO_REWARDS);
    setSchool(SCHOOL_INFO);
    flash("🔄 Semua pengaturan dikembalikan ke default awal.");
  }

  if (!authed) {
    return (
      <main className="min-h-dvh mx-auto max-w-md px-4 flex flex-col justify-center gap-4">
        <div className="glass-card neon-border-violet rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-violet-500/20 border border-violet-400/50 flex items-center justify-center">
              <Shield className="w-6 h-6 text-violet-300" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-violet-300">
                SPMB SMKNUS
              </p>
              <h1 className="text-xl font-black text-white">Login Admin</h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-3 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-3 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            {loginErr && (
              <p className="text-xs font-bold text-rose-200 bg-rose-500/20 border border-rose-400/50 rounded-xl p-2.5">
                {loginErr}
              </p>
            )}

            <button
              type="submit"
              className="game-btn-violet w-full py-3.5 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              MASUK PANEL ADMIN
            </button>

            <p className="text-[11px] text-slate-400 text-center">
              Login default: <code className="text-cyan-300 font-bold">admin</code> /{" "}
              <code className="text-cyan-300 font-bold">smknus2026</code>
            </p>
          </form>
        </div>

        <Link href="/" className="text-center text-xs font-bold text-slate-400 hover:text-cyan-300">
          ← Kembali ke Halaman Utama
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-dvh mx-auto max-w-3xl px-4 py-6 flex flex-col gap-5">
      <header className="glass-card neon-border-violet rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-violet-300">
            Admin Control Panel • SPMB SMKNUS
          </span>
          <h1 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-violet-400" />
            Kelola SMK Adventure
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-xs font-bold text-cyan-200"
          >
            Lihat Web
          </Link>
          <button
            type="button"
            onClick={handleResetAll}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200 flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="flex flex-wrap gap-2">
        {[
          { id: "games", label: "Edit Permainan", icon: Gamepad2 },
          { id: "rewards", label: "Edit Hadiah", icon: Gift },
          { id: "school", label: "Info Sekolah", icon: GraduationCap },
          { id: "qr", label: "QR Code Stand", icon: QrCode },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 border transition ${
                tab === t.id
                  ? "bg-violet-500/30 border-violet-400 text-white"
                  : "bg-slate-950/75 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </nav>

      {toast && (
        <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400 px-4 py-3 text-xs font-black text-emerald-100">
          {toast}
        </div>
      )}

      {/* TAB: EDIT GAMES */}
      {tab === "games" && (
        <section className="flex flex-col gap-3">
          {games.map((g, idx) => (
            <div key={g.id} className="glass-card rounded-2xl p-4 flex flex-col gap-2.5 text-xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                {g.worldSlug.toUpperCase()} • {g.category}
              </span>
              <input
                value={g.title}
                onChange={(e) => {
                  const next = [...games];
                  next[idx] = { ...g, title: e.target.value };
                  setGames(next);
                }}
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white font-bold"
              />
              <textarea
                rows={2}
                value={g.description}
                onChange={(e) => {
                  const next = [...games];
                  next[idx] = { ...g, description: e.target.value };
                  setGames(next);
                }}
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-slate-200"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-slate-400 font-bold">
                  Bonus XP
                  <input
                    type="number"
                    value={g.xpReward}
                    onChange={(e) => {
                      const next = [...games];
                      next[idx] = { ...g, xpReward: Number(e.target.value) };
                      setGames(next);
                    }}
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-cyan-300 font-black"
                  />
                </label>
                <label className="flex flex-col gap-1 text-slate-400 font-bold">
                  Bonus Poin
                  <input
                    type="number"
                    value={g.pointReward}
                    onChange={(e) => {
                      const next = [...games];
                      next[idx] = { ...g, pointReward: Number(e.target.value) };
                      setGames(next);
                    }}
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-amber-300 font-black"
                  />
                </label>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={handleSaveGames}
            className="game-btn-cyan py-3.5 rounded-2xl text-slate-950 font-black text-sm flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            SIMPAN PERUBAHAN PERMAINAN
          </button>
        </section>
      )}

      {/* TAB: EDIT REWARDS */}
      {tab === "rewards" && (
        <section className="flex flex-col gap-3">
          {rewards.map((r, idx) => (
            <div key={r.id} className="glass-card rounded-2xl p-4 flex flex-col gap-2.5 text-xs">
              <div className="grid grid-cols-4 gap-2">
                <input
                  value={r.emoji}
                  onChange={(e) => {
                    const next = [...rewards];
                    next[idx] = { ...r, emoji: e.target.value };
                    setRewards(next);
                  }}
                  className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-center text-lg"
                />
                <input
                  value={r.name}
                  onChange={(e) => {
                    const next = [...rewards];
                    next[idx] = { ...r, name: e.target.value };
                    setRewards(next);
                  }}
                  className="col-span-3 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white font-bold"
                />
              </div>
              <input
                value={r.description}
                onChange={(e) => {
                  const next = [...rewards];
                  next[idx] = { ...r, description: e.target.value };
                  setRewards(next);
                }}
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-slate-300"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-slate-400 font-bold">
                  Harga Poin
                  <input
                    type="number"
                    value={r.pointCost}
                    onChange={(e) => {
                      const next = [...rewards];
                      next[idx] = { ...r, pointCost: Number(e.target.value) };
                      setRewards(next);
                    }}
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-amber-300 font-black"
                  />
                </label>
                <label className="flex flex-col gap-1 text-slate-400 font-bold">
                  Stok
                  <input
                    type="number"
                    value={r.stock}
                    onChange={(e) => {
                      const next = [...rewards];
                      next[idx] = { ...r, stock: Number(e.target.value) };
                      setRewards(next);
                    }}
                    className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-emerald-300 font-black"
                  />
                </label>
              </div>
            </div>
          ))}

          <div className="grid sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleAddReward}
              className="py-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-white font-black text-xs flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Tambah Hadiah
            </button>
            <button
              type="button"
              onClick={handleSaveRewards}
              className="game-btn-gold py-3.5 rounded-2xl text-slate-950 font-black text-xs flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Simpan Hadiah
            </button>
          </div>
        </section>
      )}

      {/* TAB: SCHOOL INFO */}
      {tab === "school" && (
        <form onSubmit={handleSaveSchool} className="glass-card rounded-2xl p-5 flex flex-col gap-3 text-xs">
          <label className="flex flex-col gap-1 text-slate-300 font-bold">
            Nama Sekolah / Event
            <input
              value={school.name}
              onChange={(e) => setSchool({ ...school, name: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-slate-300 font-bold">
            Alamat / Lokasi Stand
            <input
              value={school.address}
              onChange={(e) => setSchool({ ...school, address: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-slate-300 font-bold">
            Info Promosi SPMB / PPDB
            <input
              value={school.ppdbHighlight}
              onChange={(e) => setSchool({ ...school, ppdbHighlight: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-slate-300 font-bold">
            Instagram / Kontak
            <input
              value={school.instagram}
              onChange={(e) => setSchool({ ...school, instagram: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-white"
            />
          </label>
          <button
            type="submit"
            className="game-btn-cyan mt-2 py-3.5 rounded-2xl text-slate-950 font-black text-sm flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            SIMPAN INFO SEKOLAH
          </button>
        </form>
      )}

      {/* TAB: QR CODE */}
      {tab === "qr" && (
        <section className="glass-card rounded-2xl p-6 flex flex-col items-center gap-4 text-center">
          <h2 className="text-base font-black text-white">QR Code Stand SPMB SMKNUS</h2>
          <p className="text-xs text-slate-300">
            Cetak QR Code ini untuk dipasang di stand promosi agar siswa SMP langsung membuka game!
          </p>
          <input
            type="url"
            value={qrUrl}
            onChange={(e) => setQrUrl(e.target.value)}
            className="w-full max-w-md rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-cyan-300 text-center"
          />
          {qrImage && (
            <div className="p-4 bg-white rounded-2xl shadow-xl">
              <img src={qrImage} alt="QR Code SMK Adventure" className="w-60 h-60" />
            </div>
          )}
          {qrImage && (
            <a
              href={qrImage}
              download="qr-smk-adventure-spmb-smknus.png"
              className="game-btn-gold px-6 py-3 rounded-2xl text-slate-950 font-black text-xs flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download QR Code (PNG)
            </a>
          )}
        </section>
      )}
    </main>
  );
}
