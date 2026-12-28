import type { Actor, GameState, ItemId, Shell } from '../types';

export type SceneEventKind =
  | 'round_start'
  | 'shot_live'
  | 'shot_shield_block'
  | 'shot_blank_self'
  | 'shot_blank_other'
  | 'shot_delayed'
  | 'item_peek'
  | 'item_heal'
  | 'item_eject'
  | 'item_tactical'
  | 'reload'
  | 'game_over'
  | 'idle';

export interface SceneEvent {
  kind: SceneEventKind;
  actor: Actor | null;
  target: Actor | null;
  shell: Shell | null;
  item: ItemId | null;
  reloaded: boolean;
  winner: Actor | null;
  heavyHit: boolean;
}

export function getChamberSummary(state: GameState): {
  total: number;
  live: number;
  blank: number;
} {
  let live = 0;
  for (const shell of state.chamber) {
    if (shell === 'live' || shell === 'double' || shell === 'poison') live += 1;
  }
  return {
    total: state.chamber.length,
    live,
    blank: state.chamber.length - live,
  };
}

export function deriveSceneEvent(prev: GameState | null, next: GameState): SceneEvent {
  const reloaded = prev !== null && (next.round > prev.round || next.endlessStage > prev.endlessStage);

  if (
    !prev ||
    next.mode !== prev.mode ||
    (next.round === 1 && prev.round > 1) ||
    (prev.phase === 'game_over' && next.phase === 'playing')
  ) {
    return {
      kind: 'round_start',
      actor: null,
      target: null,
      shell: null,
      item: null,
      reloaded: true,
      winner: null,
      heavyHit: false,
    };
  }

  const actor: Actor = prev.turn;
  const prevItems = actor === 'player' ? prev.playerItems : prev.dealerItems;
  const nextItems = actor === 'player' ? next.playerItems : next.dealerItems;
  const usedItem =
    (!reloaded && nextItems.length === prevItems.length - 1) ||
    /^[🔍🚬🍺📡💉🛡️🔓🔁]/u.test(next.lastEvent);

  if (usedItem && !next.lastEvent.includes('BANG')) {
    if (next.lastEvent.startsWith('🔍')) {
      return { kind: 'item_peek', actor, target: actor, shell: next.knownCurrentShell, item: 'magnifying_glass', reloaded: false, winner: null, heavyHit: false };
    }
    if (next.lastEvent.startsWith('🚬')) {
      return { kind: 'item_heal', actor, target: actor, shell: null, item: 'cigarette', reloaded: false, winner: null, heavyHit: false };
    }
    if (next.lastEvent.startsWith('🍺')) {
      const lower = next.lastEvent.toLowerCase();
      const ejected: Shell = lower.includes('double')
        ? 'double'
        : lower.includes('poison')
          ? 'poison'
          : lower.includes('delayed')
            ? 'delayed'
            : lower.includes('mystery')
              ? 'mystery'
              : lower.includes('blank')
                ? 'blank'
                : 'live';
      return { kind: 'item_eject', actor, target: null, shell: ejected, item: 'beer', reloaded, winner: null, heavyHit: false };
    }
    return { kind: 'item_tactical', actor, target: actor, shell: null, item: null, reloaded: false, winner: null, heavyHit: false };
  }

  if (next.lastEvent.includes('Brass Shield absorbed')) {
    return { kind: 'shot_shield_block', actor, target: actor === 'player' ? 'dealer' : 'player', shell: 'live', item: null, reloaded, winner: null, heavyHit: false };
  }

  if (next.lastEvent.includes('Delayed fuse latched')) {
    return { kind: 'shot_delayed', actor, target: actor === 'player' ? 'dealer' : 'player', shell: 'delayed', item: null, reloaded, winner: null, heavyHit: false };
  }

  const playerDamaged = next.playerHp < prev.playerHp;
  const dealerDamaged = next.dealerHp < prev.dealerHp;
  const dmgAmount = Math.max(prev.playerHp - next.playerHp, prev.dealerHp - next.dealerHp);

  if (playerDamaged || dealerDamaged || next.lastEvent.includes('BANG') || next.lastEvent.includes('☠️')) {
    const target: Actor = playerDamaged
      ? 'player'
      : dealerDamaged
        ? 'dealer'
        : next.lastEvent.includes('shot you')
          ? 'player'
          : 'dealer';
    const shellType: Shell = next.lastEvent.includes('poison shell')
      ? 'poison'
      : dmgAmount >= 2 || next.lastEvent.includes('heavy damage')
        ? 'double'
        : 'live';

    return {
      kind: next.phase === 'game_over' ? 'game_over' : 'shot_live',
      actor,
      target,
      shell: shellType,
      item: null,
      reloaded,
      winner: next.winner,
      heavyHit: dmgAmount >= 2 || shellType === 'double',
    };
  }

  if (next.lastEvent.includes('CLICK')) {
    const shotSelf = next.lastEvent.includes('yourself') || next.lastEvent.includes('himself') || next.lastEvent.includes('themselves');
    const target: Actor = shotSelf ? actor : actor === 'player' ? 'dealer' : 'player';
    return { kind: shotSelf ? 'shot_blank_self' : 'shot_blank_other', actor, target, shell: 'blank', item: null, reloaded, winner: null, heavyHit: false };
  }

  if (reloaded) {
    return { kind: 'reload', actor: null, target: null, shell: null, item: null, reloaded: true, winner: null, heavyHit: false };
  }

  return { kind: 'idle', actor: null, target: null, shell: null, item: null, reloaded: false, winner: next.winner, heavyHit: false };
}
