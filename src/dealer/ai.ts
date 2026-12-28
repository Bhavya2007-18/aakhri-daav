import type { Actor, DealerAction, GameState, ItemId, Shell } from '../types';
import { PERSONALITIES } from '../game/personalities';

// OWNER: Person 2 (Dealer AI, Personality Tactics & Pacing)

interface ChamberIntel {
  dangerCount: number; // live + double + poison
  safeCount: number;   // blank + delayed
  knownShell: Shell | null;
}

const ITEM_PRIORITY: readonly ItemId[] = [
  'cigarette',
  'shield',
  'xray',
  'magnifying_glass',
  'jammer',
  'adrenaline',
  'beer',
  'decoder',
  'reversal',
];

function isDangerousShell(shell: Shell | null): boolean {
  return shell === 'live' || shell === 'double' || shell === 'poison';
}

const ITEM_RULES: Record<ItemId, (state: GameState, intel: ChamberIntel) => boolean> = {
  cigarette: (state, intel) =>
    state.dealerHp < state.maxHp && !(isDangerousShell(intel.knownShell) && state.playerHp <= 1),
  shield: (state, intel) =>
    state.dealerStatus.shields === 0 &&
    (state.dealerHp <= 2 || PERSONALITIES[state.personality].defensiveBias > 0.2) &&
    intel.dangerCount > 0,
  xray: (_state, intel) => intel.knownShell === null,
  magnifying_glass: (_state, intel) => intel.knownShell === null,
  jammer: (state) => state.skipNextTurn === null && state.chamber.length > 1,
  adrenaline: (state, intel) =>
    !state.extraTurn && (isDangerousShell(intel.knownShell) || intel.dangerCount >= intel.safeCount),
  beer: (state, intel) =>
    intel.knownShell === null &&
    (intel.dangerCount === intel.safeCount ||
      (state.dealerHp === 1 && intel.dangerCount < intel.safeCount)),
  decoder: (state) => !state.decoderActive && state.playerItems.length > 0 && Math.random() < 0.45,
  reversal: (state, intel) =>
    intel.knownShell === null &&
    state.dealerHp === 1 &&
    intel.dangerCount >= intel.safeCount &&
    PERSONALITIES[state.personality].defensiveBias > 0,
};

function analyzeChamber(state: GameState): ChamberIntel {
  let dangerCount = 0;
  let safeCount = 0;
  for (const shell of state.chamber) {
    if (isDangerousShell(shell)) dangerCount += 1;
    else if (shell === 'blank' || shell === 'delayed') safeCount += 1;
  }

  const knownShell =
    (state.knownShellBy === 'dealer' ? state.knownCurrentShell : null) ??
    (dangerCount === 0 && safeCount === state.chamber.length
      ? 'blank'
      : safeCount === 0 && dangerCount === state.chamber.length
        ? 'live'
        : null);

  return { dangerCount, safeCount, knownShell };
}

function chooseShotTarget(state: GameState, intel: ChamberIntel): Actor {
  if (isDangerousShell(intel.knownShell)) return 'player';
  if (intel.knownShell === 'blank' || intel.knownShell === 'delayed') return 'dealer';

  const profile = PERSONALITIES[state.personality];
  const total = state.chamber.length || 1;
  const dangerRatio = intel.dangerCount / total + profile.riskBias;

  if (state.personality === 'psychopath' && Math.random() < 0.35) {
    return Math.random() < 0.5 ? 'player' : 'dealer';
  }

  if (Math.abs(dangerRatio - 0.5) < 0.08) {
    if (state.playerHp <= 1) return 'player';
    return Math.random() < 0.5 ? 'player' : 'dealer';
  }

  return dangerRatio > 0.5 ? 'player' : 'dealer';
}

/** Returns the delay (ms) before the Dealer executes its next action. */
export function getDealerDelayMs(state: GameState): number {
  return state.knownShellBy === 'dealer' && state.knownCurrentShell !== null ? 780 : 1020;
}

/** Decides what the Dealer does on its turn (personality-weighted items first, then shot target). */
export function chooseDealerAction(state: GameState): DealerAction {
  if (state.chamber.length === 0) {
    return { type: 'shoot', target: 'player' };
  }

  const intel = analyzeChamber(state);
  const profile = PERSONALITIES[state.personality];

  // Coward uses defensive items eagerly; Psychopath sometimes skips items for pure chaos
  const itemPassChance = state.personality === 'psychopath' ? 0.65 : 1;
  if (Math.random() <= itemPassChance) {
    const ordered =
      profile.defensiveBias > 0.3
        ? (['shield', 'cigarette', 'jammer', 'beer', ...ITEM_PRIORITY] as const)
        : ITEM_PRIORITY;

    for (const itemId of ordered) {
      if (state.disabledItem === itemId) continue;
      const itemIndex = state.dealerItems.indexOf(itemId);
      if (itemIndex !== -1 && ITEM_RULES[itemId](state, intel)) {
        return { type: 'item', itemIndex };
      }
    }
  }

  return { type: 'shoot', target: chooseShotTarget(state, intel) };
}
