import type {
  Actor,
  ActorStatuses,
  BossAbilityId,
  GameMode,
  GameState,
  ItemId,
  MatchConfig,
  PersonalityId,
  RoomEventId,
  Shell,
} from '../types';
import { PERSONALITIES, pickRandomPersonality } from '../game/personalities';
import { createSeededRng, getDailyDateKey } from '../game/rng';

// OWNER: Game Engine (6 Modes, Boss Abilities, Special Shells, 9 Items, Events & Endings)

const ALL_ITEMS: readonly ItemId[] = [
  'magnifying_glass',
  'cigarette',
  'beer',
  'xray',
  'jammer',
  'adrenaline',
  'shield',
  'decoder',
  'reversal',
];

const ROOM_EVENTS: readonly RoomEventId[] = [
  'lights_out',
  'table_shake',
  'item_disabled',
  'double_damage',
  'shell_reorder',
];

interface BossDef {
  name: string;
  personality: PersonalityId;
  hp: number;
  ability: BossAbilityId;
  abilityDesc: string;
}

const BOSS_ROSTER: readonly BossDef[] = [
  {
    name: 'THE MAHARAJA',
    personality: 'veteran',
    hp: 4,
    ability: 'iron_nerves',
    abilityDesc: 'Starts every reload with a Brass Shield.',
  },
  {
    name: 'THE PHANTOM',
    personality: 'manipulator',
    hp: 4,
    ability: 'shadow_swap',
    abilityDesc: 'Masks his stash and shifts the chamber on reload.',
  },
  {
    name: 'THE BUTCHER',
    personality: 'psychopath',
    hp: 5,
    ability: 'loaded_dice',
    abilityDesc: 'Loads extra double-damage shells into the breech.',
  },
];

let activeRng: () => number = () => Math.random();

function rand(): number {
  return activeRng();
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createChamber(
  totalShells: number,
  round: number,
  mode: GameMode,
  bossAbility: BossAbilityId,
): Shell[] {
  const liveCount = Math.max(1, Math.floor(rand() * (totalShells - 1)) + 1);
  const blankCount = totalShells - liveCount;
  const shells: Shell[] = [];
  const specialChance = mode === 'chaos' ? 0.72 : round === 1 ? 0.3 : 0.45;
  const specialPool: Shell[] =
    round === 1 && mode !== 'chaos'
      ? ['double', 'mystery']
      : ['double', 'poison', 'delayed', 'mystery'];

  for (let i = 0; i < liveCount; i++) {
    if (bossAbility === 'loaded_dice' && i === 0) {
      shells.push('double');
    } else if ((i > 0 || mode === 'chaos') && rand() < specialChance) {
      shells.push(specialPool[Math.floor(rand() * specialPool.length)]);
    } else if (round >= 2 && i === 0 && rand() < 0.25) {
      shells.push('double');
    } else {
      shells.push('live');
    }
  }

  for (let i = 0; i < blankCount; i++) {
    if ((round >= 2 || mode === 'chaos') && i === 0 && rand() < 0.3) {
      shells.push('delayed');
    } else {
      shells.push('blank');
    }
  }

  return shuffle(shells);
}

function describeChamber(chamber: Shell[]): string {
  const counts: Record<Shell, number> = {
    live: 0,
    blank: 0,
    double: 0,
    poison: 0,
    delayed: 0,
    mystery: 0,
  };
  for (const s of chamber) counts[s] += 1;

  const parts: string[] = [];
  const push = (n: number, singular: string, plural: string) => {
    if (n > 0) parts.push(n === 1 ? `1 ${singular}` : `${n} ${plural}`);
  };
  push(counts.live, 'live shell', 'live shells');
  push(counts.double, 'double-damage shell', 'double-damage shells');
  push(counts.poison, 'poison shell', 'poison shells');
  push(counts.delayed, 'delayed shell', 'delayed shells');
  push(counts.mystery, 'mystery shell', 'mystery shells');
  push(counts.blank, 'blank shell', 'blank shells');

  if (parts.length <= 1) return `${parts[0] ?? '0 shells'} loaded`;
  const last = parts.pop();
  return `${parts.join(', ')} and ${last} loaded`;
}

function createRandomItems(count = 3): ItemId[] {
  return Array.from({ length: count }, () => ALL_ITEMS[Math.floor(rand() * ALL_ITEMS.length)]);
}

function createEmptyStatus(): ActorStatuses {
  return { shields: 0, poisonTurns: 0, delayedFuse: 0 };
}

function rollRoomEvent(round: number, mode: GameMode): {
  roomEvent: RoomEventId;
  disabledItem: ItemId | null;
  note: string;
} {
  const shouldRoll = mode === 'chaos' ? true : round >= 2 && rand() <= 0.55;
  if (!shouldRoll) {
    return { roomEvent: 'none', disabledItem: null, note: '' };
  }
  const event = ROOM_EVENTS[Math.floor(rand() * ROOM_EVENTS.length)];
  if (event === 'item_disabled') {
    const disabledItem = ALL_ITEMS[Math.floor(rand() * ALL_ITEMS.length)];
    return {
      roomEvent: event,
      disabledItem,
      note: `Room Event: ${disabledItem.replace('_', ' ')} is jammed this round!`,
    };
  }
  const notes: Record<RoomEventId, string> = {
    none: '',
    lights_out: 'Room Event: Lights flicker out — low visibility.',
    table_shake: 'Room Event: The table trembles beneath you.',
    item_disabled: '',
    double_damage: 'Room Event: High stakes — all hits deal DOUBLE damage!',
    shell_reorder: 'Room Event: The Dealer mysteriously reorders the chamber.',
  };
  return { roomEvent: event, disabledItem: null, note: notes[event] };
}

function buildFakeStash(
  personality: PersonalityId,
  realItems: ItemId[],
  bossAbility: BossAbilityId,
  isMultiplayer: boolean,
): ItemId[] | null {
  if (isMultiplayer || realItems.length === 0) return null;
  if (
    bossAbility !== 'shadow_swap' &&
    personality !== 'manipulator' &&
    !(personality === 'psychopath' && rand() < 0.4)
  ) {
    return null;
  }
  return realItems.map((item, idx) =>
    idx === 0 || rand() < 0.5 ? ALL_ITEMS[Math.floor(rand() * ALL_ITEMS.length)] : item,
  );
}

function maybeRollBluff(personality: PersonalityId, isMultiplayer: boolean): string | null {
  if (isMultiplayer) return null;
  const profile = PERSONALITIES[personality];
  if (rand() > profile.bluffChance) return null;
  const lines = profile.lines.bluffLines;
  return lines[Math.floor(rand() * lines.length)];
}

function evaluateEnding(state: GameState, winner: Actor): string | null {
  if (state.isMultiplayer) return null;
  if (winner !== 'player') return null;
  if (state.stats.damageTaken === 0) return 'UNTOUCHED GHOST';
  if (state.stats.itemsUsed === 0) return 'IRON PURIST';
  if (state.playerHp === 1 && state.stats.selfBlanks >= 2) return 'CHOSEN BY FATE';
  if (state.mode === 'boss') return 'FALL OF THE HOUSE';
  if (state.mode === 'chaos') return 'LORD OF DISORDER';
  return null;
}

/** Starts a fresh match in any of the 6 supported Game Modes. */
export function createInitialState(config?: MatchConfig): GameState {
  const mode: GameMode = config?.mode ?? 'classic';
  const endlessStage = config?.endlessStage ?? 1;
  const isMultiplayer = mode === 'multiplayer';
  const dailySeed = mode === 'daily' ? getDailyDateKey() : null;

  activeRng = dailySeed ? createSeededRng(`aakhri-daav-${dailySeed}`) : () => Math.random();

  let bossName: string | null = null;
  let bossAbility: BossAbilityId = 'none';
  let personality: PersonalityId = config?.personality ?? pickRandomPersonality();
  let dealerMaxHp = 3;
  const playerMaxHp = mode === 'boss' ? 4 : 3;

  if (mode === 'boss') {
    const boss = BOSS_ROSTER[Math.floor(rand() * BOSS_ROSTER.length)];
    bossName = boss.name;
    bossAbility = boss.ability;
    personality = boss.personality;
    dealerMaxHp = boss.hp;
  } else if (mode === 'endless') {
    dealerMaxHp = Math.min(6, 2 + endlessStage);
    if (endlessStage >= 3) {
      const boss = BOSS_ROSTER[(endlessStage - 3) % BOSS_ROSTER.length];
      bossName = `${boss.name} (STAGE ${endlessStage})`;
      bossAbility = boss.ability;
      personality = boss.personality;
    }
  } else if (mode === 'daily') {
    const ids: PersonalityId[] = ['gambler', 'detective', 'psychopath', 'manipulator', 'veteran', 'coward'];
    personality = ids[Math.floor(rand() * ids.length)];
  }

  const maxHp = Math.max(playerMaxHp, dealerMaxHp);
  const itemCount = mode === 'chaos' ? 4 : 3;
  const chamber = createChamber(4, 1, mode, bossAbility);
  const dealerItems = createRandomItems(itemCount);
  const rolled = rollRoomEvent(1, mode);
  const dealerStatus = createEmptyStatus();
  if (bossAbility === 'iron_nerves') dealerStatus.shields = 1;

  const profile = PERSONALITIES[personality];
  const introEvent =
    mode === 'boss' && bossName
      ? `Boss Encounter: ${bossName} — ${describeChamber(chamber)}.`
      : mode === 'daily' && dailySeed
        ? `Daily Challenge (${dailySeed}) — ${describeChamber(chamber)}.`
        : mode === 'endless'
          ? `Endless Stage ${endlessStage} — ${describeChamber(chamber)}.`
          : mode === 'multiplayer'
            ? `Pass & Play Round 1 — ${describeChamber(chamber)}.`
            : `Round 1 begins — ${describeChamber(chamber)}.${rolled.note ? ` ${rolled.note}` : ''}`;

  return {
    round: 1,
    playerHp: playerMaxHp,
    dealerHp: dealerMaxHp,
    maxHp,
    chamber,
    turn: 'player',
    phase: 'playing',
    winner: null,
    playerItems: createRandomItems(itemCount),
    dealerItems,
    knownCurrentShell: null,
    knownShellBy: null,
    lastEvent: introEvent,
    roomEvent: rolled.roomEvent,
    disabledItem: rolled.disabledItem,
    skipNextTurn: null,
    extraTurn: false,
    turnOrderReversed: false,
    playerStatus: createEmptyStatus(),
    dealerStatus,
    personality,
    pressure: mode === 'chaos' || mode === 'boss' ? 32 : 18,
    dealerDialogue: isMultiplayer ? 'Pass the controls on turn change.' : profile.lines.intro,
    dealerBluff: maybeRollBluff(personality, isMultiplayer),
    fakeDealerItems: buildFakeStash(personality, dealerItems, bossAbility, isMultiplayer),
    decoderActive: false,
    mode,
    endlessStage,
    bossName,
    bossAbility,
    dailySeed,
    isMultiplayer,
    endingTag: null,
    stats: { shotsFired: 0, selfBlanks: 0, itemsUsed: 0, damageTaken: 0 },
  };
}

/** Fires the next shell at `target` and returns the updated GameState. */
export function fireShot(state: GameState, target: Actor): GameState {
  if (state.phase === 'game_over' || state.chamber.length === 0) {
    return state;
  }

  const profile = PERSONALITIES[state.personality];
  const shooter = state.turn;
  const [rawShell, ...remainingChamber] = state.chamber;
  const p1Label = state.isMultiplayer ? 'Player 1' : 'You';
  const p2Label = state.isMultiplayer ? 'Player 2' : state.bossName ?? 'The Dealer';
  const shooterName = shooter === 'player' ? p1Label : p2Label;
  const targetName = target === 'player' ? (state.isMultiplayer ? 'Player 1' : 'you') : p2Label;
  const selfName = shooter === 'player' ? (state.isMultiplayer ? 'themselves' : 'yourself') : 'himself';
  const hitTarget = target === shooter ? selfName : targetName;

  const shell: Shell =
    rawShell === 'mystery'
      ? rand() < 0.45
        ? 'live'
        : rand() < 0.65
          ? 'blank'
          : 'double'
      : rawShell;

  let playerHp = state.playerHp;
  let dealerHp = state.dealerHp;
  const playerStatus = { ...state.playerStatus };
  const dealerStatus = { ...state.dealerStatus };
  const stats = { ...state.stats };
  if (shooter === 'player') stats.shotsFired += 1;

  let pressure = state.pressure;
  let dealerDialogue = state.dealerDialogue;

  const targetStatus = target === 'player' ? playerStatus : dealerStatus;
  let damage = shell === 'double' ? 2 : shell === 'live' || shell === 'poison' ? 1 : 0;
  if (damage > 0 && state.roomEvent === 'double_damage') {
    damage *= 2;
  }

  let eventText = rawShell === 'mystery' ? `Mystery shell resolved as ${shell.toUpperCase()}! ` : '';
  let blockedByShield = false;
  if (damage > 0 && targetStatus.shields > 0) {
    targetStatus.shields -= 1;
    damage = 0;
    blockedByShield = true;
  }

  if (shell === 'blank') {
    eventText += `💨 CLICK! ${shooterName} shot ${hitTarget} with a blank.`;
    pressure = Math.max(5, pressure - 5);
    if (shooter === 'player' && target === 'player') stats.selfBlanks += 1;
    if (!state.isMultiplayer && shooter === 'player' && target === 'dealer') {
      dealerDialogue = profile.lines.laugh;
    }
  } else if (shell === 'delayed') {
    targetStatus.delayedFuse += 1;
    eventText += `⏳ CLICK! Delayed fuse latched onto ${hitTarget} (1 DMG next turn).`;
    pressure = Math.min(100, pressure + 12);
  } else if (blockedByShield) {
    eventText += `🛡️ BANG! ${shooterName} fired at ${hitTarget}, but the Brass Shield absorbed the hit!`;
    pressure = Math.min(100, pressure + 8);
  } else {
    if (target === 'player') {
      playerHp -= damage;
      stats.damageTaken += damage;
    } else {
      dealerHp -= damage;
    }

    if (shell === 'poison') {
      targetStatus.poisonTurns += 2;
      eventText += `☠️ BANG! ${shooterName} hit ${hitTarget} with a poison shell (${damage} DMG + poison)!`;
    } else if (shell === 'double' || state.roomEvent === 'double_damage') {
      eventText += `💥 BANG! ${shooterName} blasted ${hitTarget} for ${damage} heavy damage!`;
    } else {
      eventText += `💥 BANG! ${shooterName} shot ${hitTarget} with a live shell.`;
    }

    pressure = Math.min(100, pressure + (damage >= 2 ? 22 : 14));
    if (!state.isMultiplayer) {
      dealerDialogue = target === 'player' ? profile.lines.dealerHitPlayer : profile.lines.playerHitDealer;
    }
  }

  let nextTurn: Actor = shooter === 'player' ? 'dealer' : 'player';
  const extraTurn = false;
  if (state.extraTurn) {
    nextTurn = shooter;
    eventText += ' (Adrenaline extra turn!)';
  } else if (shell === 'blank' && target === shooter) {
    nextTurn = shooter;
    eventText = eventText.replace(/\.$/, ' — extra turn.');
  }

  let skipNextTurn = state.skipNextTurn;
  if (skipNextTurn && nextTurn === skipNextTurn) {
    eventText += ` ${nextTurn === 'player' ? p1Label : p2Label}'s turn is jammed!`;
    nextTurn = nextTurn === 'player' ? 'dealer' : 'player';
    skipNextTurn = null;
  }

  const nextStatus = nextTurn === 'player' ? playerStatus : dealerStatus;
  if (playerHp > 0 && dealerHp > 0) {
    if (nextStatus.delayedFuse > 0) {
      if (nextStatus.shields > 0) {
        nextStatus.shields -= 1;
        eventText += ` 🛡️ Delayed fuse blocked by shield!`;
      } else {
        if (nextTurn === 'player') {
          playerHp -= nextStatus.delayedFuse;
          stats.damageTaken += nextStatus.delayedFuse;
        } else {
          dealerHp -= nextStatus.delayedFuse;
        }
        eventText += ` 💥 Delayed fuse detonated on ${nextTurn === 'player' ? p1Label : p2Label}!`;
      }
      nextStatus.delayedFuse = 0;
    }

    if (nextStatus.poisonTurns > 0 && playerHp > 0 && dealerHp > 0) {
      if (nextTurn === 'player') {
        playerHp -= 1;
        stats.damageTaken += 1;
      } else {
        dealerHp -= 1;
      }
      nextStatus.poisonTurns -= 1;
      eventText += ` ☠️ Poison dealt 1 DMG to ${nextTurn === 'player' ? p1Label : p2Label}.`;
    }
  }

  // Endless mode: defeating the Dealer escalates to the next stage automatically!
  if (state.mode === 'endless' && dealerHp <= 0 && playerHp > 0) {
    const nextStage = state.endlessStage + 1;
    const escalated = createInitialState({ mode: 'endless', endlessStage: nextStage });
    return {
      ...escalated,
      playerHp: Math.min(escalated.maxHp, playerHp + 1),
      stats,
      lastEvent: `${eventText} Stage ${state.endlessStage} cleared! Entering Endless Stage ${nextStage} (+1 HP) — ${describeChamber(escalated.chamber)}.`,
    };
  }

  if (playerHp <= 0 || dealerHp <= 0) {
    const winner: Actor = playerHp > 0 ? 'player' : 'dealer';
    const finalState: GameState = {
      ...state,
      playerHp: Math.max(0, playerHp),
      dealerHp: Math.max(0, dealerHp),
      chamber: remainingChamber,
      phase: 'game_over',
      winner,
      knownCurrentShell: null,
      knownShellBy: null,
      extraTurn: false,
      skipNextTurn: null,
      playerStatus,
      dealerStatus,
      pressure: 100,
      dealerDialogue: state.isMultiplayer
        ? `${winner === 'player' ? 'Player 1' : 'Player 2'} claims the table.`
        : winner === 'dealer'
          ? profile.lines.win
          : profile.lines.lose,
      dealerBluff: null,
      stats,
      lastEvent: `${eventText} ${winner === 'player' ? `${p1Label} wins!` : `${p2Label} wins!`}`,
    };
    finalState.endingTag = evaluateEnding(finalState, winner);
    return finalState;
  }

  // Reload if chamber is empty
  let chamber = remainingChamber;
  let round = state.round;
  let playerItems = state.playerItems;
  let dealerItems = state.dealerItems;
  let roomEvent = state.roomEvent;
  let disabledItem = state.disabledItem;
  let fakeDealerItems = state.fakeDealerItems;
  let decoderActive = state.decoderActive;

  if (chamber.length === 0) {
    round += 1;
    chamber = createChamber(Math.min(6, 3 + round), round, state.mode, state.bossAbility);
    nextTurn = state.turnOrderReversed ? 'dealer' : 'player';
    const itemCount = state.mode === 'chaos' ? 4 : 3;
    playerItems = createRandomItems(itemCount);
    dealerItems = createRandomItems(itemCount);
    const rolled = rollRoomEvent(round, state.mode);
    roomEvent = rolled.roomEvent;
    disabledItem = rolled.disabledItem;
    if (roomEvent === 'shell_reorder' || state.bossAbility === 'shadow_swap') {
      chamber = shuffle(chamber);
    }
    if (state.bossAbility === 'iron_nerves') {
      dealerStatus.shields = Math.max(1, dealerStatus.shields);
    }
    decoderActive = false;
    fakeDealerItems = buildFakeStash(state.personality, dealerItems, state.bossAbility, state.isMultiplayer);
    eventText += ` 🔄 Reloading (${describeChamber(chamber)}).${rolled.note ? ` ${rolled.note}` : ''}`;
  }

  return {
    ...state,
    round,
    playerHp,
    dealerHp,
    chamber,
    turn: nextTurn,
    knownCurrentShell: null,
    knownShellBy: null,
    extraTurn,
    skipNextTurn,
    playerStatus,
    dealerStatus,
    playerItems,
    dealerItems,
    roomEvent,
    disabledItem,
    pressure,
    dealerDialogue,
    dealerBluff: nextTurn === 'player' ? maybeRollBluff(state.personality, state.isMultiplayer) : null,
    fakeDealerItems,
    decoderActive,
    stats,
    lastEvent: eventText,
  };
}

/** Executes any of the 9 tactical items for `actor`. */
export function useItem(state: GameState, actor: Actor, itemIndex: number): GameState {
  if (state.phase !== 'playing' || state.turn !== actor) return state;

  const items = actor === 'player' ? state.playerItems : state.dealerItems;
  const item = items[itemIndex];
  if (!item || state.disabledItem === item) return state;

  const remainingItems = items.filter((_, index) => index !== itemIndex);
  const stats = { ...state.stats };
  if (actor === 'player') stats.itemsUsed += 1;

  const baseState: GameState = {
    ...state,
    stats,
    ...(actor === 'player' ? { playerItems: remainingItems } : { dealerItems: remainingItems }),
  };

  const p1Label = state.isMultiplayer ? 'Player 1' : 'You';
  const p2Label = state.isMultiplayer ? 'Player 2' : state.bossName ?? 'The Dealer';
  const actorName = actor === 'player' ? p1Label : p2Label;
  const opponent: Actor = actor === 'player' ? 'dealer' : 'player';
  const profile = PERSONALITIES[state.personality];

  switch (item) {
    case 'magnifying_glass':
    case 'xray': {
      if (state.chamber.length === 0) return state;
      const currentShell = state.chamber[0];
      const verb = item === 'xray' ? 'X-rayed' : 'inspected';
      const revealToViewer = actor === 'player' || state.isMultiplayer;
      return {
        ...baseState,
        knownCurrentShell: currentShell,
        knownShellBy: actor,
        lastEvent: revealToViewer
          ? `🔍 ${actorName} ${verb} the next shell: ${currentShell.toUpperCase()}.`
          : `🔍 ${actorName} ${verb} the next shell.`,
      };
    }

    case 'cigarette': {
      const hpKey = actor === 'player' ? 'playerHp' : 'dealerHp';
      const hp = state[hpKey];
      if (hp >= state.maxHp) {
        return { ...baseState, lastEvent: `🚬 ${actorName} already at full health.` };
      }
      const newHp = hp + 1;
      return {
        ...baseState,
        [hpKey]: newHp,
        pressure: Math.max(0, state.pressure - 8),
        lastEvent: `🚬 ${actorName} smoked a cigarette and recovered 1 HP (${newHp}/${state.maxHp}).`,
      };
    }

    case 'beer': {
      if (state.chamber.length === 0) return state;
      const discardedShell = state.chamber[0];
      let chamber = state.chamber.slice(1);
      let round = state.round;
      let nextTurn = state.turn;
      let playerItems = baseState.playerItems;
      let dealerItems = baseState.dealerItems;
      let roomEvent = state.roomEvent;
      let disabledItem = state.disabledItem;
      let decoderActive = state.decoderActive;
      let fakeDealerItems = state.fakeDealerItems;
      let eventText = `🍺 ${actorName} racked the shotgun and ejected a ${discardedShell} shell.`;

      if (chamber.length === 0) {
        round += 1;
        chamber = createChamber(Math.min(6, 3 + round), round, state.mode, state.bossAbility);
        nextTurn = state.turnOrderReversed ? 'dealer' : 'player';
        const itemCount = state.mode === 'chaos' ? 4 : 3;
        playerItems = createRandomItems(itemCount);
        dealerItems = createRandomItems(itemCount);
        const rolled = rollRoomEvent(round, state.mode);
        roomEvent = rolled.roomEvent;
        disabledItem = rolled.disabledItem;
        decoderActive = false;
        fakeDealerItems = buildFakeStash(state.personality, dealerItems, state.bossAbility, state.isMultiplayer);
        eventText += ` 🔄 Reloading (${describeChamber(chamber)}).${rolled.note ? ` ${rolled.note}` : ''}`;
      }

      return {
        ...baseState,
        round,
        chamber,
        turn: nextTurn,
        knownCurrentShell: null,
        knownShellBy: null,
        playerItems,
        dealerItems,
        roomEvent,
        disabledItem,
        decoderActive,
        fakeDealerItems,
        lastEvent: eventText,
      };
    }

    case 'jammer':
      return {
        ...baseState,
        skipNextTurn: opponent,
        pressure: Math.min(100, state.pressure + 10),
        lastEvent: `📡 ${actorName} activated a Signal Jammer — opponent's next turn is skipped!`,
      };

    case 'adrenaline':
      return {
        ...baseState,
        extraTurn: true,
        pressure: Math.min(100, state.pressure + 12),
        lastEvent: `💉 ${actorName} injected Adrenaline — extra turn after the next shot!`,
      };

    case 'shield': {
      const playerStatus = { ...state.playerStatus };
      const dealerStatus = { ...state.dealerStatus };
      if (actor === 'player') playerStatus.shields += 1;
      else dealerStatus.shields += 1;
      return {
        ...baseState,
        playerStatus,
        dealerStatus,
        lastEvent: `🛡️ ${actorName} equipped a Brass Shield to block the next hit.`,
      };
    }

    case 'decoder':
      return {
        ...baseState,
        decoderActive: true,
        fakeDealerItems: null,
        dealerDialogue: !state.isMultiplayer && actor === 'player' ? profile.lines.angry : state.dealerDialogue,
        lastEvent: `🔓 ${actorName} used the Ledger Decoder — real stash exposed!`,
      };

    case 'reversal':
      return {
        ...baseState,
        turnOrderReversed: !state.turnOrderReversed,
        turn: opponent,
        lastEvent: `🔁 ${actorName} triggered Turn Reversal — turn passed!`,
      };
  }
}
