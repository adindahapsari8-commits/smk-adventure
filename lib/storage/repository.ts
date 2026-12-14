import {
  DEMO_GAMES,
  DEMO_LEADERBOARD_SEED,
  DEMO_MISSIONS,
  DEMO_REWARDS,
  SCHOOL_INFO,
} from "@/data/mockData";
import {
  getLevelFromXp,
  type DemoClaimRecord,
  type DemoGame,
  type DemoLeaderboardPlayer,
  type DemoMission,
  type DemoPlayer,
  type DemoRewardItem,
  type SpinWheelConfig,
} from "@/types/foundation";

const STORAGE_KEY = "smk_adventure_foundation_player_v1";
const ADMIN_OVERRIDES_KEY = "smk_adventure_admin_overrides_v1";

export const DEFAULT_SPIN_CONFIG: SpinWheelConfig = {
  enabled: true,
  spinQuota: 100,
  pointCostPerSpin: 20,
  starterSpinTickets: 1,
};

export interface AdminOverrides {
  schoolInfo?: typeof SCHOOL_INFO;
  games?: Record<string, { title: string; description: string; xpReward: number; pointReward: number }>;
  rewards?: DemoRewardItem[];
  spinConfig?: SpinWheelConfig;
}

export function getAdminOverrides(): AdminOverrides {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ADMIN_OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as AdminOverrides) : {};
  } catch {
    return {};
  }
}

export function saveAdminOverrides(next: AdminOverrides): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ADMIN_OVERRIDES_KEY, JSON.stringify(next));
  }
}

export function resetAdminOverrides(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(ADMIN_OVERRIDES_KEY);
  }
}

export function getEffectiveSchoolInfo() {
  const ov = getAdminOverrides();
  return ov.schoolInfo ? { ...SCHOOL_INFO, ...ov.schoolInfo } : SCHOOL_INFO;
}

export function getEffectiveGames(): DemoGame[] {
  const ov = getAdminOverrides().games ?? {};
  return DEMO_GAMES.map((g) => (ov[g.id] ? { ...g, ...ov[g.id] } : g));
}

export function getEffectiveRewards(): DemoRewardItem[] {
  const ov = getAdminOverrides();
  const base = ov.rewards && ov.rewards.length > 0 ? ov.rewards : DEMO_REWARDS;
  return base.map((r) => ({ ...r, isActive: r.isActive !== false }));
}

export function getEffectiveSpinConfig(): SpinWheelConfig {
  const ov = getAdminOverrides();
  return ov.spinConfig ? { ...DEFAULT_SPIN_CONFIG, ...ov.spinConfig } : { ...DEFAULT_SPIN_CONFIG };
}

export function saveSpinConfig(config: SpinWheelConfig): void {
  const ov = getAdminOverrides();
  saveAdminOverrides({ ...ov, spinConfig: config });
}

/**
 * Abstraction interface for Player & Progress storage.
 * Currently backed by localStorage + local mock data for Foundation V1.
 * Can be swapped cleanly to a Cloudflare D1 / Supabase repository in the next phase
 * without rewriting UI components.
 */
export interface AdventureRepository {
  getPlayer(): DemoPlayer | null;
  registerPlayer(nickname: string, avatarId: string): DemoPlayer;
  grantSpinTicket(count?: number): DemoPlayer | null;
  clearPlayer(): void;
  completeGame(gameId: string, correctCount: number, totalQuestions: number): {
    player: DemoPlayer;
    xpEarned: number;
    pointsEarned: number;
    alreadyCompleted: boolean;
    newlyUnlockedBadgeIds: string[];
  };
  claimMission(missionId: string): {
    player: DemoPlayer;
    claimed: boolean;
    message: string;
  };
  redeemReward(rewardId: string): {
    player: DemoPlayer;
    claim?: DemoClaimRecord;
    error?: string;
  };
  spinDemoWheel(): {
    player: DemoPlayer;
    reward?: DemoRewardItem;
    claim?: DemoClaimRecord;
    usedMode?: "ticket" | "points";
    error?: string;
  };
  getLeaderboard(): DemoLeaderboardPlayer[];
  getMissionProgress(player: DemoPlayer, mission: DemoMission): number;
}

function makeDemoCode(prefix: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-DEMO-${out}`;
}

function evaluateBadges(player: DemoPlayer): string[] {
  const completedSet = new Set(player.completedGameIds);
  const worldsDone = new Set(
    DEMO_GAMES.filter((g) => completedSet.has(g.id)).map((g) => g.worldSlug)
  );
  const earned = new Set(player.earnedBadgeIds);

  if (completedSet.size >= 1) earned.add("badge-first");
  if (worldsDone.has("dpib")) earned.add("badge-dpib");
  if (worldsDone.has("titl")) earned.add("badge-titl");
  if (worldsDone.has("tp")) earned.add("badge-tp");
  if (worldsDone.size >= 3) earned.add("badge-master");
  if (player.totalXp >= 250) earned.add("badge-grand");

  return Array.from(earned);
}

function parseWeight(label: string): number {
  const num = parseInt(label.replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(num) && num > 0 ? num : 10;
}

class LocalStorageAdventureRepository implements AdventureRepository {
  private save(player: DemoPlayer): DemoPlayer {
    const synced: DemoPlayer = {
      ...player,
      level: getLevelFromXp(player.totalXp),
      earnedBadgeIds: evaluateBadges(player),
    };
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(synced));
    }
    return synced;
  }

  getPlayer(): DemoPlayer | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as DemoPlayer;
    } catch {
      return null;
    }
  }

  registerPlayer(nickname: string, avatarId: string): DemoPlayer {
    const clean = nickname.trim();
    const spinCfg = getEffectiveSpinConfig();
    const player: DemoPlayer = {
      id: `local-${Date.now()}`,
      nickname: clean,
      avatarId,
      totalXp: 0,
      rewardPoints: 0,
      level: 1,
      spinTickets: Math.max(0, spinCfg.starterSpinTickets),
      completedGameIds: [],
      claimedMissionIds: [],
      earnedBadgeIds: [],
      redeemedRewards: [],
      createdAt: new Date().toISOString(),
    };
    return this.save(player);
  }

  grantSpinTicket(count = 1): DemoPlayer | null {
    const current = this.getPlayer();
    if (!current) return null;
    return this.save({
      ...current,
      spinTickets: Math.max(0, current.spinTickets + count),
    });
  }

  clearPlayer(): void {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }

  getMissionProgress(player: DemoPlayer, mission: DemoMission): number {
    const completedSet = new Set(player.completedGameIds);
    const doneGames = DEMO_GAMES.filter((g) => completedSet.has(g.id));
    if (mission.targetType === "games_any") return Math.min(doneGames.length, mission.targetCount);
    if (mission.targetType === "world_dpib")
      return doneGames.some((g) => g.worldSlug === "dpib") ? 1 : 0;
    if (mission.targetType === "world_titl")
      return doneGames.some((g) => g.worldSlug === "titl") ? 1 : 0;
    if (mission.targetType === "world_tp")
      return doneGames.some((g) => g.worldSlug === "tp") ? 1 : 0;
    if (mission.targetType === "all_worlds") {
      const worlds = new Set(doneGames.map((g) => g.worldSlug));
      return Math.min(worlds.size, mission.targetCount);
    }
    return 0;
  }

  completeGame(gameId: string, correctCount: number, totalQuestions: number) {
    const current = this.getPlayer();
    if (!current) {
      throw new Error("Pemain belum terdaftar");
    }
    const game = getEffectiveGames().find((g) => g.id === gameId);
    if (!game) {
      throw new Error("Game tidak ditemukan");
    }

    const alreadyCompleted = current.completedGameIds.includes(gameId);
    const prevBadges = new Set(current.earnedBadgeIds);

    const ratio = totalQuestions > 0 ? correctCount / totalQuestions : 0;
    const xpEarned = alreadyCompleted ? 0 : Math.round(game.xpReward * (0.5 + 0.5 * ratio));
    const pointsEarned = alreadyCompleted ? 0 : Math.round(game.pointReward * (0.5 + 0.5 * ratio));

    const updated = this.save({
      ...current,
      totalXp: current.totalXp + xpEarned,
      rewardPoints: current.rewardPoints + pointsEarned,
      completedGameIds: alreadyCompleted
        ? current.completedGameIds
        : [...current.completedGameIds, gameId],
    });

    const newlyUnlockedBadgeIds = updated.earnedBadgeIds.filter((b) => !prevBadges.has(b));

    return {
      player: updated,
      xpEarned,
      pointsEarned,
      alreadyCompleted,
      newlyUnlockedBadgeIds,
    };
  }

  claimMission(missionId: string) {
    const current = this.getPlayer();
    if (!current) throw new Error("Pemain belum terdaftar");

    const mission = DEMO_MISSIONS.find((m) => m.id === missionId);
    if (!mission) {
      return { player: current, claimed: false, message: "Misi tidak ditemukan." };
    }
    if (current.claimedMissionIds.includes(missionId)) {
      return { player: current, claimed: false, message: "Misi sudah diklaim." };
    }
    const prog = this.getMissionProgress(current, mission);
    if (prog < mission.targetCount) {
      return { player: current, claimed: false, message: "Misi belum selesai." };
    }

    const updated = this.save({
      ...current,
      totalXp: current.totalXp + mission.xpReward,
      rewardPoints: current.rewardPoints + mission.pointReward,
      spinTickets: current.spinTickets + (mission.grantsSpin ? 1 : 0),
      claimedMissionIds: [...current.claimedMissionIds, missionId],
    });

    return {
      player: updated,
      claimed: true,
      message: `Klaim berhasil! +${mission.xpReward} XP, +${mission.pointReward} Poin${
        mission.grantsSpin ? " & +1 Tiket Spin!" : "."
      }`,
    };
  }

  redeemReward(rewardId: string) {
    const current = this.getPlayer();
    if (!current) throw new Error("Pemain belum terdaftar");

    const allRewards = getEffectiveRewards();
    const rewardIdx = allRewards.findIndex((r) => r.id === rewardId);
    const reward = rewardIdx >= 0 ? allRewards[rewardIdx] : null;

    if (!reward) return { player: current, error: "Hadiah tidak ditemukan." };
    if (reward.isActive === false) {
      return { player: current, error: `Hadiah "${reward.name}" sedang dinonaktifkan Admin.` };
    }
    if (reward.stock <= 0) {
      return { player: current, error: `Maaf, stok "${reward.name}" sudah habis!` };
    }
    if (current.rewardPoints < reward.pointCost) {
      return {
        player: current,
        error: `Poin belum cukup! Kamu butuh ${reward.pointCost} poin.`,
      };
    }

    // Deduct reward stock and persist
    const updatedRewards = allRewards.map((r, i) =>
      i === rewardIdx ? { ...r, stock: Math.max(0, r.stock - 1) } : r
    );
    const ov = getAdminOverrides();
    saveAdminOverrides({ ...ov, rewards: updatedRewards });

    const claim: DemoClaimRecord = {
      id: `claim-${Date.now()}`,
      rewardId: reward.id,
      rewardName: reward.name,
      source: "redeem",
      demoCode: makeDemoCode("RDM"),
      createdAt: new Date().toISOString(),
    };

    const updated = this.save({
      ...current,
      rewardPoints: current.rewardPoints - reward.pointCost,
      redeemedRewards: [claim, ...current.redeemedRewards],
    });

    return { player: updated, claim };
  }

  spinDemoWheel() {
    const current = this.getPlayer();
    if (!current) throw new Error("Pemain belum terdaftar");

    const spinCfg = getEffectiveSpinConfig();
    if (!spinCfg.enabled) {
      return {
        player: current,
        error: "Spin Wheel sedang dinonaktifkan sementara oleh Admin.",
      };
    }
    if (spinCfg.spinQuota <= 0) {
      return {
        player: current,
        error: "Kuota putaran Spin Wheel sudah habis! Admin dapat mengaktifkan ulang di Panel Admin.",
      };
    }

    const allRewards = getEffectiveRewards();
    const eligible = allRewards.filter((r) => r.isActive !== false && r.stock > 0);
    if (eligible.length === 0) {
      return {
        player: current,
        error: "Semua stok hadiah Spin Wheel habis! Admin dapat mengisi ulang stok di Panel Admin.",
      };
    }

    // Use ticket first, otherwise use points if allowed
    let usedMode: "ticket" | "points" = "ticket";
    let nextTickets = current.spinTickets;
    let nextPoints = current.rewardPoints;

    if (current.spinTickets > 0) {
      usedMode = "ticket";
      nextTickets = current.spinTickets - 1;
    } else if (current.rewardPoints >= spinCfg.pointCostPerSpin) {
      usedMode = "points";
      nextPoints = current.rewardPoints - spinCfg.pointCostPerSpin;
    } else {
      return {
        player: current,
        error: `Tiket Spin habis! Kumpulkan ${spinCfg.pointCostPerSpin} Poin atau klaim Misi Harian untuk memutar roda.`,
      };
    }

    const weights = eligible.map((r) => parseWeight(r.spinChanceLabel));
    const total = weights.reduce((a, b) => a + b, 0);
    let roll = Math.random() * total;
    let chosen = eligible[eligible.length - 1];
    for (let i = 0; i < eligible.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        chosen = eligible[i];
        break;
      }
    }

    // Decrement chosen reward stock & global spin quota
    const updatedRewards = allRewards.map((r) =>
      r.id === chosen.id ? { ...r, stock: Math.max(0, r.stock - 1) } : r
    );
    const ov = getAdminOverrides();
    saveAdminOverrides({
      ...ov,
      rewards: updatedRewards,
      spinConfig: {
        ...spinCfg,
        spinQuota: Math.max(0, spinCfg.spinQuota - 1),
      },
    });

    const claim: DemoClaimRecord = {
      id: `spin-${Date.now()}`,
      rewardId: chosen.id,
      rewardName: chosen.name,
      source: "spin",
      demoCode: makeDemoCode("SPN"),
      createdAt: new Date().toISOString(),
    };

    const updated = this.save({
      ...current,
      spinTickets: nextTickets,
      rewardPoints: nextPoints,
      redeemedRewards: [claim, ...current.redeemedRewards],
    });

    return { player: updated, reward: chosen, claim, usedMode };
  }

  getLeaderboard(): DemoLeaderboardPlayer[] {
    const current = this.getPlayer();
    const list: DemoLeaderboardPlayer[] = [...DEMO_LEADERBOARD_SEED];
    if (current) {
      list.push({
        id: current.id,
        nickname: current.nickname,
        avatarId: current.avatarId,
        totalXp: current.totalXp,
        level: current.level,
        badgeCount: current.earnedBadgeIds.length,
        isCurrentUser: true,
      });
    }
    return list.sort((a, b) => b.totalXp - a.totalXp);
  }
}

export const adventureRepo: AdventureRepository = new LocalStorageAdventureRepository();
