import type {
  GameState,
  PersonalityId,
  RankTier,
  TableSkinId,
  WeaponSkinId,
} from '../types';
import { getDailyDateKey } from './rng';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  secret?: boolean;
  xpReward: number;
}

export interface DailyMissionState {
  id: string;
  label: string;
  target: number;
  progress: number;
  xpReward: number;
  completed: boolean;
}

export interface SkinDef<T extends string> {
  id: T;
  name: string;
  requirementLabel: string;
  isUnlocked: (profile: PlayerProfile) => boolean;
}

export interface PlayerProfile {
  xp: number;
  wins: number;
  matchesPlayed: number;
  currentStreak: number;
  bestStreak: number;
  endlessBestStage: number;
  dailyCompletedDate: string | null;
  unlockedAchievements: string[];
  unlockedEndings: string[];
  equippedWeaponSkin: WeaponSkinId;
  equippedTableSkin: TableSkinId;
  missionDate: string;
  missions: DailyMissionState[];
}

export interface MatchProgressionDelta {
  xpGained: number;
  newRank: RankTier | null;
  newlyUnlockedAchievements: AchievementDef[];
  completedMissions: DailyMissionState[];
  newEnding: string | null;
}

const STORAGE_KEY = 'aakhri_daav_profile_v1';

export const RANK_THRESHOLDS: readonly { tier: RankTier; minXp: number }[] = [
  { tier: 'Bronze', minXp: 0 },
  { tier: 'Silver', minXp: 300 },
  { tier: 'Gold', minXp: 900 },
  { tier: 'Elite', minXp: 2000 },
];

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'first_blood', title: 'First Wager Won', description: 'Win your first match at the table.', xpReward: 60 },
  { id: 'survivor_r4', title: 'Long Night', description: 'Survive into Round 4 or beyond.', xpReward: 80 },
  { id: 'tactician', title: 'Calculated Hand', description: 'Use at least 4 items in a single match.', xpReward: 70 },
  { id: 'boss_slayer', title: 'House Breaker', description: 'Defeat a Boss opponent in Boss Mode.', xpReward: 150 },
  { id: 'streak_3', title: 'Cold Streak', description: 'Achieve a 3-match win streak.', xpReward: 120 },
  { id: 'daily_victor', title: 'Daily Reckoning', description: 'Win today’s Daily Challenge.', xpReward: 130 },
  // Secret achievements (criteria hidden until unlocked)
  { id: 'secret_untouched', title: 'Untouched Ghost', description: 'Win a match without taking any damage.', secret: true, xpReward: 180 },
  { id: 'secret_purist', title: 'No Crutches', description: 'Win a match without using a single item.', secret: true, xpReward: 160 },
  { id: 'secret_daredevil', title: 'Iron Nerve', description: 'Survive 3 self-blanks in a single match.', secret: true, xpReward: 140 },
  { id: 'secret_chaos', title: 'Lord of Disorder', description: 'Win a Chaos Mode match.', secret: true, xpReward: 150 },
];

export const WEAPON_SKINS: readonly SkinDef<WeaponSkinId>[] = [
  { id: 'walnut_steel', name: 'Aged Walnut & Blued Steel', requirementLabel: 'Default', isUnlocked: () => true },
  { id: 'royal_brass', name: 'Royal Haveli Brass', requirementLabel: '300 XP (Silver)', isUnlocked: (p) => p.xp >= 300 },
  { id: 'blood_damascus', name: 'Crimson Damascus', requirementLabel: '3 Win Streak or 600 XP', isUnlocked: (p) => p.bestStreak >= 3 || p.xp >= 600 },
  { id: 'obsidian_ivory', name: 'Obsidian & Ivory', requirementLabel: '900 XP (Gold)', isUnlocked: (p) => p.xp >= 900 },
];

export const TABLE_SKINS: readonly SkinDef<TableSkinId>[] = [
  { id: 'haveli_teak', name: 'Antique Haveli Teak', requirementLabel: 'Default', isUnlocked: () => true },
  { id: 'velvet_baize', name: 'Crimson Baize Felt', requirementLabel: '200 XP', isUnlocked: (p) => p.xp >= 200 },
  { id: 'charred_mahogany', name: 'Charred Mahogany', requirementLabel: '500 XP', isUnlocked: (p) => p.xp >= 500 },
  { id: 'gilded_marble', name: 'Gilded Black Marble', requirementLabel: '1200 XP', isUnlocked: (p) => p.xp >= 1200 },
];

export const PERSONALITY_UNLOCK_XP: Record<PersonalityId, number> = {
  gambler: 0,
  detective: 0,
  coward: 0,
  veteran: 150,
  manipulator: 400,
  psychopath: 750,
};

function createDailyMissions(): DailyMissionState[] {
  return [
    { id: 'm_shots', label: 'Fire 6 shots across matches', target: 6, progress: 0, xpReward: 60, completed: false },
    { id: 'm_items', label: 'Use 4 tactical items', target: 4, progress: 0, xpReward: 75, completed: false },
    { id: 'm_win', label: 'Win 1 match today', target: 1, progress: 0, xpReward: 120, completed: false },
  ];
}

export function getRankInfo(xp: number): {
  tier: RankTier;
  nextTier: RankTier | null;
  progressPct: number;
  nextThreshold: number | null;
} {
  let current = RANK_THRESHOLDS[0];
  let next: { tier: RankTier; minXp: number } | null = null;
  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (xp >= RANK_THRESHOLDS[i].minXp) {
      current = RANK_THRESHOLDS[i];
      next = RANK_THRESHOLDS[i + 1] ?? null;
    }
  }
  if (!next) {
    return { tier: current.tier, nextTier: null, progressPct: 100, nextThreshold: null };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
  return { tier: current.tier, nextTier: next.tier, progressPct, nextThreshold: next.minXp };
}

export function isPersonalityUnlocked(profile: PlayerProfile, id: PersonalityId): boolean {
  return profile.xp >= PERSONALITY_UNLOCK_XP[id];
}

export function loadProfile(): PlayerProfile {
  const today = getDailyDateKey();
  const fallback: PlayerProfile = {
    xp: 0,
    wins: 0,
    matchesPlayed: 0,
    currentStreak: 0,
    bestStreak: 0,
    endlessBestStage: 1,
    dailyCompletedDate: null,
    unlockedAchievements: [],
    unlockedEndings: [],
    equippedWeaponSkin: 'walnut_steel',
    equippedTableSkin: 'haveli_teak',
    missionDate: today,
    missions: createDailyMissions(),
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const merged: PlayerProfile = {
      ...fallback,
      ...parsed,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
      unlockedEndings: Array.isArray(parsed.unlockedEndings) ? parsed.unlockedEndings : [],
    };
    if (merged.missionDate !== today || !Array.isArray(merged.missions) || merged.missions.length === 0) {
      merged.missionDate = today;
      merged.missions = createDailyMissions();
    }
    return merged;
  } catch {
    return fallback;
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota / private mode failures cleanly
  }
}

/** Records a completed match (or Endless defeat) into the persistent profile. */
export function recordMatchOutcome(profile: PlayerProfile, state: GameState): MatchProgressionDelta {
  const prevRank = getRankInfo(profile.xp).tier;
  const playerWon = state.winner === 'player';

  profile.matchesPlayed += 1;
  if (state.mode === 'endless') {
    profile.endlessBestStage = Math.max(profile.endlessBestStage, state.endlessStage);
  }

  let xpGained = 35 + state.round * 12;
  if (state.mode === 'endless') {
    xpGained += (state.endlessStage - 1) * 55;
  }

  if (!state.isMultiplayer) {
    if (playerWon) {
      profile.wins += 1;
      profile.currentStreak += 1;
      profile.bestStreak = Math.max(profile.bestStreak, profile.currentStreak);
      xpGained += 85 + Math.min(80, profile.currentStreak * 15);
      if (state.mode === 'boss') xpGained += 70;
      if (state.mode === 'daily') {
        profile.dailyCompletedDate = state.dailySeed ?? getDailyDateKey();
        xpGained += 65;
      }
    } else {
      profile.currentStreak = 0;
    }
  }

  // Update daily missions
  const completedMissions: DailyMissionState[] = [];
  for (const m of profile.missions) {
    if (m.completed) continue;
    if (m.id === 'm_shots') m.progress = Math.min(m.target, m.progress + state.stats.shotsFired);
    if (m.id === 'm_items') m.progress = Math.min(m.target, m.progress + state.stats.itemsUsed);
    if (m.id === 'm_win' && playerWon && !state.isMultiplayer) m.progress = Math.min(m.target, m.progress + 1);
    if (m.progress >= m.target) {
      m.completed = true;
      xpGained += m.xpReward;
      completedMissions.push(m);
    }
  }

  // Evaluate normal & secret achievements
  const checks: Record<string, boolean> = {
    first_blood: !state.isMultiplayer && playerWon,
    survivor_r4: state.round >= 4,
    tactician: state.stats.itemsUsed >= 4,
    boss_slayer: state.mode === 'boss' && playerWon,
    streak_3: profile.bestStreak >= 3,
    daily_victor: state.mode === 'daily' && playerWon,
    secret_untouched: !state.isMultiplayer && playerWon && state.stats.damageTaken === 0,
    secret_purist: !state.isMultiplayer && playerWon && state.stats.itemsUsed === 0,
    secret_daredevil: state.stats.selfBlanks >= 3,
    secret_chaos: state.mode === 'chaos' && playerWon,
  };

  const newlyUnlockedAchievements: AchievementDef[] = [];
  for (const def of ACHIEVEMENTS) {
    if (!profile.unlockedAchievements.includes(def.id) && checks[def.id]) {
      profile.unlockedAchievements.push(def.id);
      xpGained += def.xpReward;
      newlyUnlockedAchievements.push(def);
    }
  }

  let newEnding: string | null = null;
  if (state.endingTag && !profile.unlockedEndings.includes(state.endingTag)) {
    profile.unlockedEndings.push(state.endingTag);
    newEnding = state.endingTag;
  }

  profile.xp += xpGained;
  const nextRank = getRankInfo(profile.xp).tier;
  saveProfile(profile);

  return {
    xpGained,
    newRank: nextRank !== prevRank ? nextRank : null,
    newlyUnlockedAchievements,
    completedMissions,
    newEnding,
  };
}
