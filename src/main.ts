import './style.css';
import { chooseDealerAction, getDealerDelayMs } from './dealer/ai';
import { createInitialState, fireShot, useItem } from './engine/game';
import type { Actor, GameState, MatchConfig } from './types';
import { renderGame } from './ui/render';

let currentConfig: MatchConfig = { mode: 'classic' };
let state: GameState = createInitialState(currentConfig);
let dealerTimer: number | undefined;

function update(): void {
  renderGame(state, handlePlayerShoot, handlePlayerItem, handleRestart, handleStartMode);

  // Skip CPU AI timer during Local Pass-and-Play Multiplayer
  if (!state.isMultiplayer && state.phase === 'playing' && state.turn === 'dealer') {
    clearTimeout(dealerTimer);
    dealerTimer = window.setTimeout(executeDealerTurn, getDealerDelayMs(state));
  }
}

function executeDealerTurn(): void {
  if (state.isMultiplayer || state.phase !== 'playing' || state.turn !== 'dealer') return;

  const action = chooseDealerAction(state);
  if (action.type === 'shoot') {
    state = fireShot(state, action.target);
  } else {
    const nextState = useItem(state, 'dealer', action.itemIndex);
    if (nextState !== state) {
      state = nextState;
    } else {
      const fallback = chooseDealerAction({ ...state, dealerItems: [] });
      if (fallback.type === 'shoot') {
        state = fireShot(state, fallback.target);
      }
    }
  }

  update();
}

function handlePlayerShoot(target: Actor): void {
  if (state.phase !== 'playing') return;
  if (!state.isMultiplayer && state.turn !== 'player') return;
  state = fireShot(state, target);
  update();
}

function handlePlayerItem(itemIndex: number): void {
  if (state.phase !== 'playing') return;
  if (!state.isMultiplayer && state.turn !== 'player') return;
  state = useItem(state, state.turn, itemIndex);
  update();
}

function handleStartMode(config: MatchConfig): void {
  clearTimeout(dealerTimer);
  currentConfig = config;
  state = createInitialState(currentConfig);
  update();
}

function handleRestart(): void {
  clearTimeout(dealerTimer);
  state = createInitialState(currentConfig);
  update();
}

update();
