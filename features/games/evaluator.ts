import type { GameType } from "@/types";

export function evaluateAnswer(
  gameType: GameType,
  submitted: string | string[] | Record<string, string>,
  correctAnswerRaw: string
): boolean {
  if (gameType === "quiz" || gameType === "picture_guess") {
    if (typeof submitted !== "string") return false;
    return submitted.trim().toLowerCase() === correctAnswerRaw.trim().toLowerCase();
  }

  if (gameType === "puzzle") {
    if (!Array.isArray(submitted)) return false;
    try {
      const expected = JSON.parse(correctAnswerRaw) as string[];
      if (expected.length !== submitted.length) return false;
      return expected.every(
        (item, idx) => item.trim().toLowerCase() === String(submitted[idx]).trim().toLowerCase()
      );
    } catch {
      return false;
    }
  }

  if (gameType === "matching") {
    if (typeof submitted !== "object" || Array.isArray(submitted) || submitted === null) {
      return false;
    }
    try {
      const expected = JSON.parse(correctAnswerRaw) as Record<string, string>;
      const keys = Object.keys(expected);
      if (keys.length === 0) return false;
      return keys.every(
        (k) =>
          typeof submitted[k] === "string" &&
          submitted[k].trim().toLowerCase() === expected[k].trim().toLowerCase()
      );
    } catch {
      return false;
    }
  }

  return false;
}
