"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Shield } from "lucide-react";

export function StaffLoginForm({
  title,
  subtitle,
  onSuccess,
}: {
  title: string;
  subtitle: string;
  onSuccess: () => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Login gagal");
        setLoading(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Gagal terhubung ke server");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-dvh mx-auto max-w-md px-4 flex flex-col justify-center gap-4">
      <div className="glass-card neon-border-violet rounded-3xl p-6">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center">
            <Shield className="w-5 h-5 text-purple-300" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">{title}</h1>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin / operator"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-3 text-sm text-white focus:border-purple-400 focus:outline-none"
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
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-3 text-sm text-white focus:border-purple-400 focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-bold text-rose-300 bg-rose-500/15 border border-rose-500/40 rounded-xl p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-black text-sm flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Memverifikasi..." : "Masuk"}
          </button>

          <p className="text-[11px] text-slate-500 text-center">
            Akun default dev: <code className="text-slate-300">operator / operator123</code> atau{" "}
            <code className="text-slate-300">admin / admin123</code>
          </p>
        </form>
      </div>
      <Link href="/" className="text-center text-xs text-slate-400 hover:text-cyan-300">
        ← Kembali ke Halaman Utama
      </Link>
    </main>
  );
}
