// Shared types used by everyone (Engine, Dealer AI, Progression, and UI).

export type Shell = 'live' | 'blank' | 'double' | 'poison' | 'delayed' | 'mystery';
export type Actor = 'player' | 'dealer';

export type ItemId =
  | 'magnifying_glass'
  | 'cigarette'
  | 'beer'
  | 'xray'
  | 'jammer'
  | 'adrenaline'
  | 'shield'
  | 'decoder'
  | 'reversal';

export type RoomEventId =
  | 'none'
  | 'lights_out'
  | 'table_shake'
  | 'item_disabled'
  | 'double_damage'
  | 'shell_reorder';

export type PersonalityId =
  | 'gambler'
  | 'detective'
  | 'psychopath'
  | 'manipulator'
  | 'veteran'
  | 'coward';

export type GameMode =
  | 'classic'
  | 'endless'
  | 'boss'
  | 'chaos'
  | 'daily'
  | 'multiplayer';

export type BossAbilityId = 'none' | 'iron_nerves' | 'shadow_swap' | 'loaded_dice';

export type RankTier = 'Bronze' | 'Silver' | 'Gold' | 'Elite';

export type WeaponSkinId =
  | 'walnut_steel'
  | 'royal_brass'
  | 'blood_damascus'
  | 'obsidian_ivory';

export type TableSkinId =
  | 'haveli_teak'
  | 'velvet_baize'
  | 'charred_mahogany'
  | 'gilded_marble';

export interface ActorStatuses {
  shields: number;
  poisonTurns: number;
  delayedFuse: number;
}

export interface MatchStats {
  shotsFired: number;
  selfBlanks: number;
  itemsUsed: number;
  damageTaken: number;
}

export interface GameState {
  round: number;
  playerHp: number;
  dealerHp: number;
  maxHp: number;
  chamber: Shell[]; // chamber[0] is the next shell to fire
  turn: Actor;
  phase: 'playing' | 'animating' | 'game_over';
  winner: Actor | null;
  playerItems: ItemId[];
  dealerItems: ItemId[];
  knownCurrentShell: Shell | null;
  knownShellBy: Actor | null;
  lastEvent: string;

  // Phase 1: Special rules, environmental events & mind games
  roomEvent: RoomEventId;
  disabledItem: ItemId | null;
  skipNextTurn: Actor | null;
  extraTurn: boolean;
  turnOrderReversed: boolean;
  playerStatus: ActorStatuses;
  dealerStatus: ActorStatuses;

  // Opponent personality & psychological pressure
  personality: PersonalityId;
  pressure: number; // 0..100
  dealerDialogue: string;
  dealerBluff: string | null;
  fakeDealerItems: ItemId[] | null;
  decoderActive: boolean;

  // Phase 2 & 3: Modes, Bosses, Daily Seed, Pass-and-Play & Endings
  mode: GameMode;
  endlessStage: number;
  bossName: string | null;
  bossAbility: BossAbilityId;
  dailySeed: string | null;
  isMultiplayer: boolean;
  endingTag: string | null;
  stats: MatchStats;
}

export type DealerAction =
  | { type: 'shoot'; target: Actor }
  | { type: 'item'; itemIndex: number };

export interface MatchConfig {
  mode: GameMode;
  personality?: PersonalityId;
  endlessStage?: number;
}
