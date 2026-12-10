"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Coins,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { TechnicalDiagram } from "@/components/gaming/VisualAssets";
import type { GameType, PublicQuestion } from "@/types";

interface StartGameResponse {
  sessionId: string;
  game: {
    id: string;
    title: string;
    game_type: GameType;
    dept_code: string;
    dept_slug: string;
    world_name: string;
    accent_color: string;
  };
  questions: PublicQuestion[];
  alreadyCompletedBefore: boolean;
}

interface CompleteResponse {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  xpEarned: number;
  pointsEarned: number;
  alreadyAwardedBefore: boolean;
  newlyUnlockedBadges: Array<{ id: string; code: string; name: string }>;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function GameRunnerPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [session, setSession] = useState<StartGameResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(null);
  const [result, setResult] = useState<CompleteResponse | null>(null);

  // Puzzle state
  const [puzzlePool, setPuzzlePool] = useState<string[]>([]);
  const [puzzleOrder, setPuzzleOrder] = useState<string[]>([]);

  // Matching state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchPairs, setMatchPairs] = useState<Record<string, string>>({});
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/v1/games/${params.id}/start`, { method: "POST" })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/register");
          return;
        }
        const json = (await res.json()) as StartGameResponse & { error?: string };
        if (!res.ok) {
          setError(json.error || "Gagal memulai permainan");
          return;
        }
        setSession(json);
      })
      .catch(() => setError("Koneksi gagal. Periksa internet Anda."))
      .finally(() => setLoading(false));
  }, [params?.id, router]);

  const currentQuestion = session?.questions[currentIndex] ?? null;

  // Initialize puzzle / matching state whenever question changes
  useEffect(() => {
    if (!session || !currentQuestion) return;
    setFeedback(null);
    if (session.game.game_type === "puzzle" && Array.isArray(currentQuestion.options)) {
      const items = currentQuestion.options.map(String);
      setPuzzlePool(shuffleArray(items));
      setPuzzleOrder([]);
    }
    if (
      session.game.game_type === "matching" &&
      currentQuestion.options &&
      typeof currentQuestion.options === "object" &&
      !Array.isArray(currentQuestion.options)
    ) {
      const opt = currentQuestion.options as { left?: string[]; right?: string[] };
      setShuffledRight(shuffleArray(opt.right ?? []));
      setMatchPairs({});
      setSelectedLeft(null);
    }
  }, [session, currentQuestion]);

  const matchLeftItems = useMemo(() => {
    if (
      session?.game.game_type === "matching" &&
      currentQuestion?.options &&
      typeof currentQuestion.options === "object" &&
      !Array.isArray(currentQuestion.options)
    ) {
      return ((currentQuestion.options as { left?: string[] }).left ?? []);
    }
    return [];
  }, [session, currentQuestion]);

  async function submitAnswer(answer: string | string[] | Record<string, string>) {
    if (!session || !currentQuestion || submitting || feedback) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/sessions/${session.sessionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          answer,
          idempotencyKey: `${session.sessionId}-${currentQuestion.id}`,
        }),
      });
      const data = (await res.json()) as {
        isCorrect: boolean;
        explanation: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Gagal mengirim jawaban");
      } else {
        setFeedback({ isCorrect: data.isCorrect, explanation: data.explanation });
      }
    } catch {
      setError("Koneksi terputus saat mengirim jawaban.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNext() {
    if (!session) return;
    if (currentIndex + 1 < session.questions.length) {
      setCurrentIndex((i) => i + 1);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/sessions/${session.sessionId}/complete`, {
        method: "POST",
      });
      const data = (await res.json()) as CompleteResponse;
      setResult(data);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm font-semibold">
        Menyiapkan tantangan...
      </main>
    );
  }

  if (error || !session) {
    return (
      <main className="min-h-dvh mx-auto max-w-md px-4 flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm text-rose-300 font-semibold">{error || "Game tidak tersedia"}</p>
        <Link
          href="/adventure"
          className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs"
        >
          Kembali ke Markas
        </Link>
      </main>
    );
  }

  // Victory / Completion Screen
  if (result) {
    return (
      <main className="min-h-dvh mx-auto max-w-md px-4 py-8 flex flex-col justify-center gap-5">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card neon-border-cyan rounded-3xl p-6 text-center flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <Trophy className="w-9 h-9 text-slate-950" />
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
              Tantangan Selesai!
            </p>
            <h1 className="text-3xl font-black text-white mt-1">Skor {result.score}%</h1>
            <p className="text-xs text-slate-400 mt-1">
              Benar {result.correctAnswers} dari {result.totalQuestions} soal
            </p>
          </div>

          <div className="w-full grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-950/80 border border-cyan-500/30 p-3">
              <div className="flex items-center justify-center gap-1 text-cyan-300 font-black text-lg">
                <Sparkles className="w-4 h-4" />+{result.xpEarned} XP
              </div>
              <p className="text-[10px] text-slate-400">Pengalaman</p>
            </div>
            <div className="rounded-2xl bg-slate-950/80 border border-amber-500/30 p-3">
              <div className="flex items-center justify-center gap-1 text-amber-300 font-black text-lg">
                <Coins className="w-4 h-4" />+{result.pointsEarned}
              </div>
              <p className="text-[10px] text-slate-400">Poin Hadiah</p>
            </div>
          </div>

          {result.alreadyAwardedBefore && (
            <p className="text-[11px] text-slate-400 bg-slate-900/90 px-3 py-2 rounded-xl border border-slate-800">
              Mode latihan ulang: XP &amp; poin hanya diberikan pada penyelesaian pertama setiap game.
            </p>
          )}

          {result.newlyUnlockedBadges.length > 0 && (
            <div className="w-full rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-3.5 text-left">
              <p className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5 mb-1.5">
                <Award className="w-4 h-4" />
                Badge Baru Terbuka!
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.newlyUnlockedBadges.map((b) => (
                  <span
                    key={b.id}
                    className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-100"
                  >
                    🏅 {b.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="w-full flex flex-col gap-2.5 pt-2">
            <Link
              href={`/departments/${session.game.dept_slug}`}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-black text-sm text-center"
            >
              Lanjut Jelajahi {session.game.dept_code}
            </Link>
            <Link
              href="/missions"
              className="w-full py-3 rounded-2xl bg-slate-900 border border-slate-700 text-slate-200 font-bold text-xs text-center"
            >
              Cek Misi &amp; Klaim Tiket Spin
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  if (!currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + 1) / session.questions.length) * 100);

  return (
    <main className="min-h-dvh mx-auto max-w-md px-4 pt-5 pb-10 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          href={`/departments/${session.game.dept_slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-cyan-300"
        >
          <ArrowLeft className="w-4 h-4" />
          Keluar
        </Link>
        <span className="text-xs font-black text-cyan-300">
          Soal {currentIndex + 1} / {session.questions.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <motion.section
        key={currentQuestion.id}
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card rounded-3xl p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
            {session.game.dept_code} • {session.game.title}
          </span>
        </div>

        {currentQuestion.image_url?.startsWith("svg:") && (
          <TechnicalDiagram code={currentQuestion.image_url} />
        )}

        <h2 className="text-base font-extrabold text-white leading-snug">
          {currentQuestion.question_text}
        </h2>

        {/* QUIZ & PICTURE GUESS */}
        {(session.game.game_type === "quiz" || session.game.game_type === "picture_guess") &&
          Array.isArray(currentQuestion.options) && (
            <div className="flex flex-col gap-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const text = String(opt);
                return (
                  <button
                    key={text}
                    type="button"
                    disabled={submitting || Boolean(feedback)}
                    onClick={() => submitAnswer(text)}
                    className="w-full text-left p-3.5 rounded-2xl bg-slate-950/80 border border-slate-700 hover:border-cyan-400 active:scale-[0.99] transition text-sm font-semibold text-slate-100 flex items-center gap-3 disabled:opacity-70"
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-800 text-cyan-300 text-xs font-black flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{text}</span>
                  </button>
                );
              })}
            </div>
          )}

        {/* PUZZLE (Tap-to-Order Mobile Friendly) */}
        {session.game.game_type === "puzzle" && (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl bg-slate-950/90 border border-cyan-500/30 p-3 min-h-[110px]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-300 uppercase">
                  Urutan Jawabanmu ({puzzleOrder.length}/{puzzleOrder.length + puzzlePool.length})
                </span>
                {puzzleOrder.length > 0 && !feedback && (
                  <button
                    type="button"
                    onClick={() => {
                      setPuzzlePool(shuffleArray([...puzzlePool, ...puzzleOrder]));
                      setPuzzleOrder([]);
                    }}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
              {puzzleOrder.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4 text-center">
                  Ketuk kotak di bawah secara berurutan dari langkah ke-1...
                </p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {puzzleOrder.map((item, idx) => (
                    <button
                      key={item}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => {
                        setPuzzleOrder((prev) => prev.filter((x) => x !== item));
                        setPuzzlePool((prev) => [...prev, item]);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-xs font-bold text-cyan-100 flex items-center gap-2"
                    >
                      <span className="w-5 h-5 rounded-md bg-cyan-400 text-slate-950 text-[11px] font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {puzzlePool.length > 0 && !feedback && (
              <div className="grid grid-cols-2 gap-2">
                {puzzlePool.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setPuzzlePool((prev) => prev.filter((x) => x !== item));
                      setPuzzleOrder((prev) => [...prev, item]);
                    }}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-700 hover:border-purple-400 text-xs font-bold text-slate-200 text-center"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}

            {puzzlePool.length === 0 && !feedback && (
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitAnswer(puzzleOrder)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-black text-sm"
              >
                Kirim Urutan Puzzle
              </button>
            )}
          </div>
        )}

        {/* MATCHING (Tap-to-Pair Mobile Friendly) */}
        {session.game.game_type === "matching" && (
          <div className="flex flex-col gap-3">
            <p className="text-[11px] text-slate-400">
              1. Ketuk komponen di kiri, lalu ketuk fungsinya yang sesuai di bawah.
            </p>
            <div className="flex flex-col gap-2">
              {matchLeftItems.map((left) => {
                const paired = matchPairs[left];
                const active = selectedLeft === left;
                return (
                  <button
                    key={left}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setSelectedLeft(left)}
                    className={`w-full text-left p-3 rounded-xl border transition ${
                      active
                        ? "bg-amber-500/20 border-amber-400"
                        : paired
                          ? "bg-emerald-500/15 border-emerald-400/50"
                          : "bg-slate-950/80 border-slate-700"
                    }`}
                  >
                    <p className="text-xs font-black text-white">{left}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {paired ? `➔ ${paired}` : "Belum dipasangkan"}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedLeft && !feedback && (
              <div className="rounded-2xl bg-slate-950/90 border border-amber-400/40 p-3 flex flex-col gap-2">
                <p className="text-[11px] font-bold text-amber-300">
                  Pilih fungsi untuk &ldquo;{selectedLeft}&rdquo;:
                </p>
                {shuffledRight.map((right) => (
                  <button
                    key={right}
                    type="button"
                    onClick={() => {
                      setMatchPairs((prev) => ({ ...prev, [selectedLeft]: right }));
                      setSelectedLeft(null);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400 text-xs text-slate-200"
                  >
                    {right}
                  </button>
                ))}
              </div>
            )}

            {Object.keys(matchPairs).length === matchLeftItems.length &&
              matchLeftItems.length > 0 &&
              !feedback && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitAnswer(matchPairs)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-purple-600 text-slate-950 font-black text-sm"
                >
                  Periksa Semua Pasangan
                </button>
              )}
          </div>
        )}

        {/* Instant Server Feedback */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-4 border ${
              feedback.isCorrect
                ? "bg-emerald-500/15 border-emerald-400/50"
                : "bg-rose-500/15 border-rose-400/50"
            }`}
          >
            <div className="flex items-center gap-2 font-black text-sm mb-1">
              {feedback.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-300">Jawaban Tepat!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-400" />
                  <span className="text-rose-300">Kurang Tepat</span>
                </>
              )}
            </div>
            {feedback.explanation && (
              <p className="text-xs text-slate-200 leading-relaxed mb-3">{feedback.explanation}</p>
            )}
            <button
              type="button"
              disabled={submitting}
              onClick={handleNext}
              className="w-full py-3 rounded-xl bg-white text-slate-950 font-black text-xs"
            >
              {currentIndex + 1 < session.questions.length
                ? "Soal Berikutnya ➔"
                : "Lihat Hasil & Hadiah!"}
            </button>
          </motion.div>
        )}
      </motion.section>
    </main>
  );
}
