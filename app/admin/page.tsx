"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Download,
  Gamepad2,
  Gift,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Power,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Ticket,
  Trash2,
} from "lucide-react";
import { DEMO_GAMES, DEMO_REWARDS, DEMO_WORLDS, SCHOOL_INFO } from "@/data/mockData";
import {
  adventureRepo,
  DEFAULT_SPIN_CONFIG,
  getAdminOverrides,
  getEffectiveGames,
  getEffectiveRewards,
  getEffectiveSchoolInfo,
  getEffectiveSpinConfig,
  resetAdminOverrides,
  saveAdminOverrides,
  saveSpinConfig,
} from "@/lib/storage/repository";
import type { DemoGame, DemoRewardItem, SpinWheelConfig } from "@/types/foundation";

const ADMIN_SESSION_KEY = "smk_adventure_admin_logged_in";

type AdminTab = "dashboard" | "games" | "rewards" | "school" | "qr";

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "games", label: "Edit Permainan", icon: Gamepad2 },
  { id: "rewards", label: "Spin & Hadiah", icon: Gift },
  { id: "school", label: "Info Sekolah", icon: GraduationCap },
  { id: "qr", label: "QR Code Stand", icon: QrCode },
];

const containerVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" as const, staggerChildren: 0.06 },
  },
  exit: { opacity: 0, y: -12, transition: { duration: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
};

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [authTransition, setAuthTransition] = useState<"login" | "logout" | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [tabProgress, setTabProgress] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const [games, setGames] = useState<DemoGame[]>(DEMO_GAMES);
  const [rewards, setRewards] = useState<DemoRewardItem[]>(DEMO_REWARDS);
  const [spinConfig, setSpinConfig] = useState<SpinWheelConfig>(DEFAULT_SPIN_CONFIG);
  const [school, setSchool] = useState(SCHOOL_INFO);
  const [hasActivePlayer, setHasActivePlayer] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [qrUrl, setQrUrl] = useState("https://smk-adventure.adindahapsari8.workers.dev");
  const [qrImage, setQrImage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setAuthed(window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1");
      setGames(getEffectiveGames());
      setRewards(getEffectiveRewards());
      setSpinConfig(getEffectiveSpinConfig());
      setSchool(getEffectiveSchoolInfo());
      setHasActivePlayer(Boolean(adventureRepo.getPlayer()));
      setQrUrl(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!qrUrl) return;
    QRCode.toDataURL(qrUrl, { width: 320, margin: 2 }).then(setQrImage).catch(() => {});
  }, [qrUrl]);

  function switchTab(next: AdminTab) {
    if (next === tab) return;
    setTabProgress(true);
    setTab(next);
    setTimeout(() => setTabProgress(false), 320);
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const p = password.trim();
    if (u === "admin" && (p === "smknus2026" || p === "admin123")) {
      setLoginErr(null);
      setAuthTransition("login");
      setTimeout(() => {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
        setAuthed(true);
        setAuthTransition(null);
      }, 650);
    } else {
      setLoginErr("Username atau password salah. Silakan periksa kembali.");
    }
  }

  function handleLogout() {
    setAuthTransition("logout");
    setTimeout(() => {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      setAuthed(false);
      setPassword("");
      setAuthTransition(null);
    }, 550);
  }

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  function runWithFeedback(actionKey: string, work: () => void, successMsg: string) {
    setBusyAction(actionKey);
    setTabProgress(true);
    setTimeout(() => {
      work();
      setBusyAction(null);
      setTabProgress(false);
      flash(successMsg);
    }, 280);
  }

  function handleSaveGames() {
    runWithFeedback(
      "save-games",
      () => {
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
      },
      "Pengaturan permainan berhasil disimpan!"
    );
  }

  function handleSaveRewards(nextList = rewards, msg = "Daftar hadiah & stok berhasil diperbarui!") {
    runWithFeedback(
      "save-rewards",
      () => {
        const ov = getAdminOverrides();
        saveAdminOverrides({ ...ov, rewards: nextList });
      },
      msg
    );
  }

  function handleRestockReward(id: string, addAmount = 10) {
    const next = rewards.map((r) =>
      r.id === id ? { ...r, stock: Math.max(0, r.stock) + addAmount, isActive: true } : r
    );
    setRewards(next);
    handleSaveRewards(next, `Stok hadiah ditambah +${addAmount} dan diaktifkan kembali!`);
  }

  function handleToggleRewardActive(id: string) {
    const next = rewards.map((r) =>
      r.id === id ? { ...r, isActive: r.isActive === false } : r
    );
    setRewards(next);
    const toggled = next.find((r) => r.id === id);
    handleSaveRewards(
      next,
      `Hadiah "${toggled?.name}" ${toggled?.isActive !== false ? "diaktifkan" : "dinonaktifkan"}!`
    );
  }

  function handleRestockAllOutOfStock() {
    const next = rewards.map((r) => ({
      ...r,
      stock: r.stock <= 0 ? 20 : r.stock,
      isActive: true,
    }));
    const nextSpin: SpinWheelConfig = {
      ...spinConfig,
      enabled: true,
      spinQuota: spinConfig.spinQuota <= 0 ? 50 : spinConfig.spinQuota,
    };
    setRewards(next);
    setSpinConfig(nextSpin);
    runWithFeedback(
      "restock-all",
      () => {
        const ov = getAdminOverrides();
        saveAdminOverrides({ ...ov, rewards: next, spinConfig: nextSpin });
      },
      "Spin Wheel & seluruh hadiah yang stoknya habis berhasil diaktifkan kembali!"
    );
  }

  function handleSaveSpinConfig(nextCfg = spinConfig, msg = "Pengaturan Spin Wheel berhasil disimpan!") {
    runWithFeedback(
      "save-spin",
      () => {
        saveSpinConfig(nextCfg);
      },
      msg
    );
  }

  function handleReactivateSpin() {
    const nextCfg: SpinWheelConfig = {
      ...spinConfig,
      enabled: true,
      spinQuota: spinConfig.spinQuota <= 0 ? 50 : spinConfig.spinQuota + 50,
    };
    setSpinConfig(nextCfg);
    handleSaveSpinConfig(
      nextCfg,
      `Spin Wheel aktif kembali! Kuota putaran sekarang: ${nextCfg.spinQuota}.`
    );
  }

  function handleGrantTicketToCurrentPlayer() {
    runWithFeedback(
      "grant-ticket",
      () => {
        adventureRepo.grantSpinTicket(1);
      },
      "+1 Tiket Spin berhasil dikirim ke pemain aktif di perangkat ini!"
    );
  }

  function handleDeleteReward(id: string) {
    runWithFeedback(
      `del-${id}`,
      () => {
        const next = rewards.filter((r) => r.id !== id);
        setRewards(next);
        const ov = getAdminOverrides();
        saveAdminOverrides({ ...ov, rewards: next });
      },
      "Hadiah berhasil dihapus!"
    );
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
        isActive: true,
      },
    ]);
  }

  function handleSaveSchool(e: React.FormEvent) {
    e.preventDefault();
    runWithFeedback(
      "save-school",
      () => {
        const ov = getAdminOverrides();
        saveAdminOverrides({ ...ov, schoolInfo: school });
      },
      "Profil sekolah & info SPMB berhasil disimpan!"
    );
  }

  function handleResetAll() {
    runWithFeedback(
      "reset",
      () => {
        resetAdminOverrides();
        setGames(DEMO_GAMES);
        setRewards(DEMO_REWARDS);
        setSpinConfig(DEFAULT_SPIN_CONFIG);
        setSchool(SCHOOL_INFO);
      },
      "Semua pengaturan dikembalikan ke setelan awal."
    );
  }

  const outOfStockCount = rewards.filter((r) => r.stock <= 0 || r.isActive === false).length;
  const spinActive =
    spinConfig.enabled &&
    spinConfig.spinQuota > 0 &&
    rewards.some((r) => r.isActive !== false && r.stock > 0);

  // Center fullscreen loader ONLY for Login & Logout
  if (authTransition) {
    return (
      <main className="min-h-dvh flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
        <p className="text-sm font-black text-white">
          {authTransition === "login" ? "Masuk ke Panel Admin..." : "Keluar dari Panel Admin..."}
        </p>
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="min-h-dvh mx-auto max-w-md px-4 flex flex-col justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/90 hover:border-cyan-400/60 text-xs font-extrabold text-slate-100 hover:text-cyan-300 w-fit transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          Kembali ke Beranda
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card neon-border-violet rounded-3xl p-6 sm:p-7"
        >
          <div className="flex items-center gap-3 mb-5">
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
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username admin"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-3 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password admin"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-3 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            {loginErr && (
              <p className="text-xs font-bold text-rose-200 bg-rose-500/20 border border-rose-400/50 rounded-xl p-3">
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
          </form>
        </motion.div>

        <Link href="/" className="text-center text-xs font-bold text-slate-400 hover:text-cyan-300">
          ← Kembali ke Halaman Utama
        </Link>
      </main>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top Progress Bar for Menu Switching & Background CRUD */}
      <AnimatePresence>
        {tabProgress && (
          <motion.div
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ transformOrigin: "0% 50%" }}
            className="fixed top-0 inset-x-0 z-[130] h-[3px] bg-gradient-to-r from-cyan-400 via-violet-400 to-amber-400 shadow-[0_0_12px_#22d3ee]"
          />
        )}
      </AnimatePresence>

      {/* Responsive Desktop/iPad/Mobile Admin Shell */}
      <div className="mx-auto w-full max-w-6xl px-4 py-5 flex-1 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 items-start">
        {/* Sidebar (Desktop & iPad) + Compact Top Nav (Mobile) */}
        <aside className="glass-card neon-border-violet rounded-3xl p-4 md:sticky md:top-5 flex flex-col gap-4">
          <div className="flex items-center justify-between md:justify-start gap-2.5">
            <div className="flex items-center gap-2.5">
              <img
                src="/icons/spmb-smknus-icon.jpg"
                alt="SMK Adventure"
                className="w-9 h-9 rounded-xl object-cover border border-violet-400/50"
              />
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-violet-300">
                  Admin Panel
                </p>
                <p className="text-xs font-black text-white">SMK ADVENTURE</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 md:hidden">
              <Link
                href="/"
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-cyan-200 flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Beranda
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200 flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          </div>

          <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`shrink-0 px-3.5 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2.5 transition-all ${
                    active
                      ? "bg-gradient-to-r from-violet-600/80 to-cyan-600/70 text-white shadow-lg shadow-violet-500/20"
                      : "text-slate-300 hover:bg-slate-900/80 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex flex-col gap-2 pt-3 border-t border-slate-800">
            <Link
              href="/"
              className="w-full py-2.5 px-3 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-xs font-bold text-cyan-200 text-center"
            >
              Lihat Halaman Game ↗
            </Link>
            <button
              type="button"
              onClick={handleResetAll}
              disabled={busyAction === "reset"}
              className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 flex items-center justify-center gap-1.5"
            >
              {busyAction === "reset" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
              Reset Default
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 px-3 rounded-xl bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200 flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar Admin
            </button>
          </div>
        </aside>

        {/* Main Content Area with Smooth Stagger Slide-Up + Fade-In-Out */}
        <section className="flex flex-col gap-4 min-w-0">
          {tab !== "dashboard" && (
            <button
              type="button"
              onClick={() => switchTab("dashboard")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/90 hover:border-cyan-400/60 text-xs font-extrabold text-slate-100 hover:text-cyan-300 w-fit transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
              Kembali ke Dashboard Admin
            </button>
          )}

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-2xl bg-emerald-500/20 border border-emerald-400 px-4 py-3 text-xs font-black text-emerald-100 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {/* TAB: DASHBOARD WITH PREMIUM WELCOME BANNER */}
            {tab === "dashboard" && (
              <motion.div
                key="dashboard"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col gap-5"
              >
                {/* Premium Welcome Hero Banner */}
                <motion.div
                  variants={itemVariants}
                  className="relative overflow-hidden rounded-3xl p-6 sm:p-7 border-2 border-cyan-400/50 bg-gradient-to-br from-indigo-950 via-violet-950/90 to-slate-950 shadow-[0_12px_40px_rgba(34,211,238,0.18)]"
                >
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black uppercase tracking-widest mb-2.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        Selamat Datang, Admin SPMB SMKNUS
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                        Pusat Kendali <span className="text-gradient-neon">SMK ADVENTURE</span>
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl leading-relaxed">
                        Kelola 6 mini-game interaktif, kontrol aktifkan Spin Wheel &amp; stok
                        hadiah, profil sekolah SPMB, hingga cetak QR Code stand promosi.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchTab("qr")}
                      className="game-btn-gold shrink-0 px-5 py-3 rounded-2xl text-slate-950 font-black text-xs flex items-center justify-center gap-2"
                    >
                      <QrCode className="w-4 h-4" />
                      Cetak QR Stand
                    </button>
                  </div>
                </motion.div>

                {/* Alert if Spin Wheel or any reward is out of stock */}
                {(!spinActive || outOfStockCount > 0) && (
                  <motion.div
                    variants={itemVariants}
                    className="rounded-2xl bg-amber-500/15 border border-amber-400/60 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-black text-amber-200">
                        Perhatian: Ada Spin Wheel / Hadiah yang Stoknya Habis atau Nonaktif
                      </p>
                      <p className="text-[11px] text-amber-100/80 mt-0.5">
                        Klik tombol di kanan untuk langsung mengisi ulang stok &amp; mengaktifkan
                        kembali.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRestockAllOutOfStock}
                      className="game-btn-gold px-4 py-2 rounded-xl text-slate-950 font-black text-xs flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Aktifkan &amp; Isi Stok Semua
                    </button>
                  </motion.div>
                )}

                {/* Responsive Stat Cards */}
                <motion.div
                  variants={itemVariants}
                  className="grid grid-cols-2 lg:grid-cols-4 gap-3"
                >
                  {[
                    { label: "Pulau Jurusan", val: DEMO_WORLDS.length, icon: Compass, color: "text-cyan-300" },
                    { label: "Mini-Game Aktif", val: games.length, icon: Gamepad2, color: "text-violet-300" },
                    { label: "Kuota Spin Roda", val: spinConfig.spinQuota, icon: Sparkles, color: "text-amber-300" },
                    {
                      label: "Status Spin Wheel",
                      val: spinActive ? "AKTIF" : "HABIS",
                      icon: CheckCircle2,
                      color: spinActive ? "text-emerald-300" : "text-rose-300",
                    },
                  ].map((s) => {
                    const Icon = s.icon;
                    return (
                      <div key={s.label} className="glass-card rounded-2xl p-4 flex flex-col gap-1.5">
                        <Icon className={`w-5 h-5 ${s.color}`} />
                        <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
                        <p className="text-[11px] font-bold text-slate-400">{s.label}</p>
                      </div>
                    );
                  })}
                </motion.div>

                {/* Quick Action Cards */}
                <motion.div variants={itemVariants} className="grid sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => switchTab("games")}
                    className="glass-card neon-border-cyan rounded-2xl p-4 text-left hover:scale-[1.01] transition"
                  >
                    <Gamepad2 className="w-5 h-5 text-cyan-300 mb-2" />
                    <p className="text-sm font-black text-white">Edit 6 Mini-Game</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Ubah judul, deskripsi, XP, dan Poin per jurusan.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("rewards")}
                    className="glass-card neon-border-amber rounded-2xl p-4 text-left hover:scale-[1.01] transition"
                  >
                    <Gift className="w-5 h-5 text-amber-300 mb-2" />
                    <p className="text-sm font-black text-white">Spin Wheel &amp; Stok Hadiah</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Aktifkan lagi Spin Wheel, isi ulang stok habis, &amp; kelola hadiah.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("school")}
                    className="glass-card neon-border-violet rounded-2xl p-4 text-left hover:scale-[1.01] transition"
                  >
                    <GraduationCap className="w-5 h-5 text-violet-300 mb-2" />
                    <p className="text-sm font-black text-white">Profil &amp; Info SPMB</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Sesuaikan nama sekolah, alamat, dan kontak resmi.
                    </p>
                  </button>
                </motion.div>
              </motion.div>
            )}

            {/* TAB: EDIT GAMES */}
            {tab === "games" && (
              <motion.div
                key="games"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col gap-3.5"
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  {games.map((g, idx) => (
                    <motion.div
                      key={g.id}
                      variants={itemVariants}
                      className="glass-card rounded-2xl p-4 flex flex-col gap-2.5 text-xs"
                    >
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
                    </motion.div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={busyAction === "save-games"}
                  onClick={handleSaveGames}
                  className="game-btn-cyan py-3.5 rounded-2xl text-slate-950 font-black text-sm flex items-center justify-center gap-2"
                >
                  {busyAction === "save-games" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {busyAction === "save-games" ? "Menyimpan..." : "SIMPAN PERUBAHAN PERMAINAN"}
                </button>
              </motion.div>
            )}

            {/* TAB: SPIN WHEEL & REWARDS */}
            {tab === "rewards" && (
              <motion.div
                key="rewards"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col gap-4"
              >
                {/* Spin Wheel Activation & Quota Control Card */}
                <motion.div
                  variants={itemVariants}
                  className="glass-card neon-border-cyan rounded-3xl p-5 flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-cyan-300">
                        Kontrol Spin Wheel
                      </span>
                      <h2 className="text-base font-black text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        Aktifkan Roda &amp; Atur Kuota Putaran
                      </h2>
                    </div>
                    <span
                      className={`text-[11px] font-black px-3 py-1 rounded-full border ${
                        spinActive
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                          : "bg-rose-500/20 border-rose-400 text-rose-200"
                      }`}
                    >
                      {spinActive ? "SPIN AKTIF" : "SPIN HABIS / NONAKTIF"}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3 text-xs">
                    <label className="flex flex-col gap-1 text-slate-300 font-bold">
                      Stok Kuota Putaran Roda
                      <input
                        type="number"
                        min={0}
                        value={spinConfig.spinQuota}
                        onChange={(e) =>
                          setSpinConfig({ ...spinConfig, spinQuota: Math.max(0, Number(e.target.value)) })
                        }
                        className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-cyan-300 font-black"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-slate-300 font-bold">
                      Biaya Poin Spin (Jika Tiket 0)
                      <input
                        type="number"
                        min={0}
                        value={spinConfig.pointCostPerSpin}
                        onChange={(e) =>
                          setSpinConfig({
                            ...spinConfig,
                            pointCostPerSpin: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-amber-300 font-black"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-slate-300 font-bold">
                      Tiket Gratis Pemain Baru
                      <input
                        type="number"
                        min={0}
                        value={spinConfig.starterSpinTickets}
                        onChange={(e) =>
                          setSpinConfig({
                            ...spinConfig,
                            starterSpinTickets: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-violet-300 font-black"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const nextCfg = { ...spinConfig, enabled: !spinConfig.enabled };
                        setSpinConfig(nextCfg);
                        handleSaveSpinConfig(
                          nextCfg,
                          nextCfg.enabled
                            ? "Spin Wheel berhasil diaktifkan!"
                            : "Spin Wheel dinonaktifkan sementara."
                        );
                      }}
                      className={`px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 border ${
                        spinConfig.enabled
                          ? "bg-rose-500/20 border-rose-400/50 text-rose-200"
                          : "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                      }`}
                    >
                      <Power className="w-4 h-4" />
                      {spinConfig.enabled ? "Nonaktifkan Spin" : "Aktifkan Spin Wheel"}
                    </button>

                    <button
                      type="button"
                      onClick={handleReactivateSpin}
                      className="game-btn-gold px-4 py-2.5 rounded-xl text-slate-950 font-black text-xs flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Aktifkan &amp; +50 Kuota Spin
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveSpinConfig(spinConfig)}
                      className="game-btn-cyan px-4 py-2.5 rounded-xl text-slate-950 font-black text-xs flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      Simpan Setelan Spin
                    </button>

                    {hasActivePlayer && (
                      <button
                        type="button"
                        onClick={handleGrantTicketToCurrentPlayer}
                        className="px-4 py-2.5 rounded-xl bg-violet-500/20 border border-violet-400/50 text-violet-100 font-black text-xs flex items-center gap-1.5"
                      >
                        <Ticket className="w-4 h-4" />
                        +1 Tiket ke Pemain Aktif
                      </button>
                    )}
                  </div>
                </motion.div>

                {/* Restock All Banner if any reward is out of stock or inactive */}
                {outOfStockCount > 0 && (
                  <motion.div
                    variants={itemVariants}
                    className="rounded-2xl bg-amber-500/15 border border-amber-400/60 p-3.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-xs font-black text-amber-200">
                      Ada {outOfStockCount} hadiah yang stoknya habis atau nonaktif.
                    </span>
                    <button
                      type="button"
                      onClick={handleRestockAllOutOfStock}
                      className="game-btn-gold px-3.5 py-2 rounded-xl text-slate-950 font-black text-xs flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Isi Stok (+20) &amp; Aktifkan Semua
                    </button>
                  </motion.div>
                )}

                {/* Reward Cards */}
                <div className="grid sm:grid-cols-2 gap-3">
                  {rewards.map((r, idx) => {
                    const isActive = r.isActive !== false;
                    const outOfStock = r.stock <= 0;
                    return (
                      <motion.div
                        key={r.id}
                        variants={itemVariants}
                        className={`glass-card rounded-2xl p-4 flex flex-col gap-2.5 text-xs border ${
                          !isActive || outOfStock ? "border-rose-400/45" : "border-slate-700/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                              !isActive
                                ? "bg-slate-800 border-slate-600 text-slate-300"
                                : outOfStock
                                  ? "bg-rose-500/20 border-rose-400 text-rose-200"
                                  : "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                            }`}
                          >
                            {!isActive ? "NONAKTIF" : outOfStock ? "STOK HABIS" : `AKTIF • Stok ${r.stock}`}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleRewardActive(r.id)}
                              className={`px-2.5 py-1 rounded-lg font-black text-[10px] border ${
                                isActive
                                  ? "bg-slate-900 border-slate-600 text-slate-200"
                                  : "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                              }`}
                            >
                              {isActive ? "Nonaktifkan" : "Aktifkan"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRestockReward(r.id, 10)}
                              className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px]"
                            >
                              +10 Stok &amp; Aktifkan
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            value={r.emoji}
                            onChange={(e) => {
                              const next = [...rewards];
                              next[idx] = { ...r, emoji: e.target.value };
                              setRewards(next);
                            }}
                            className="w-12 rounded-xl bg-slate-950 border border-slate-700 px-2 py-2 text-center text-lg shrink-0"
                          />
                          <input
                            value={r.name}
                            onChange={(e) => {
                              const next = [...rewards];
                              next[idx] = { ...r, name: e.target.value };
                              setRewards(next);
                            }}
                            className="flex-1 min-w-0 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-white font-bold"
                          />
                          <button
                            type="button"
                            disabled={busyAction === `del-${r.id}`}
                            onClick={() => handleDeleteReward(r.id)}
                            aria-label="Hapus hadiah"
                            className="p-2 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-300 hover:bg-rose-500/25 shrink-0"
                          >
                            {busyAction === `del-${r.id}` ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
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

                        <div className="grid grid-cols-3 gap-2">
                          <label className="flex flex-col gap-1 text-slate-400 font-bold">
                            Harga Poin
                            <input
                              type="number"
                              min={0}
                              value={r.pointCost}
                              onChange={(e) => {
                                const next = [...rewards];
                                next[idx] = { ...r, pointCost: Math.max(0, Number(e.target.value)) };
                                setRewards(next);
                              }}
                              className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-2 text-amber-300 font-black"
                            />
                          </label>
                          <label className="flex flex-col gap-1 text-slate-400 font-bold">
                            Stok
                            <input
                              type="number"
                              min={0}
                              value={r.stock}
                              onChange={(e) => {
                                const next = [...rewards];
                                next[idx] = { ...r, stock: Math.max(0, Number(e.target.value)) };
                                setRewards(next);
                              }}
                              className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-2 text-emerald-300 font-black"
                            />
                          </label>
                          <label className="flex flex-col gap-1 text-slate-400 font-bold">
                            Peluang Spin
                            <input
                              type="text"
                              value={r.spinChanceLabel}
                              onChange={(e) => {
                                const next = [...rewards];
                                next[idx] = { ...r, spinChanceLabel: e.target.value };
                                setRewards(next);
                              }}
                              className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-2 text-cyan-300 font-black"
                            />
                          </label>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddReward}
                    className="py-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-white font-black text-xs flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Hadiah Baru
                  </button>
                  <button
                    type="button"
                    disabled={busyAction === "save-rewards"}
                    onClick={() => handleSaveRewards()}
                    className="game-btn-gold py-3.5 rounded-2xl text-slate-950 font-black text-xs flex items-center justify-center gap-1.5"
                  >
                    {busyAction === "save-rewards" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {busyAction === "save-rewards" ? "Menyimpan..." : "Simpan Daftar Hadiah"}
                  </button>
                </div>
              </motion.div>
            )}

            {/* TAB: SCHOOL INFO */}
            {tab === "school" && (
              <motion.form
                key="school"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                onSubmit={handleSaveSchool}
                className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col gap-3.5 text-xs"
              >
                <h2 className="text-base font-black text-white">Identitas Sekolah &amp; Info SPMB</h2>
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
                  disabled={busyAction === "save-school"}
                  className="game-btn-cyan mt-2 py-3.5 rounded-2xl text-slate-950 font-black text-sm flex items-center justify-center gap-2"
                >
                  {busyAction === "save-school" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {busyAction === "save-school" ? "Menyimpan..." : "SIMPAN INFO SEKOLAH"}
                </button>
              </motion.form>
            )}

            {/* TAB: QR CODE */}
            {tab === "qr" && (
              <motion.section
                key="qr"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="glass-card rounded-3xl p-6 flex flex-col items-center gap-4 text-center"
              >
                <h2 className="text-base font-black text-white">QR Code Stand SPMB SMKNUS</h2>
                <p className="text-xs text-slate-300 max-w-md">
                  Cetak QR Code ini untuk dipasang di stand promosi agar siswa SMP langsung membuka
                  SMK Adventure di HP mereka!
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
              </motion.section>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
