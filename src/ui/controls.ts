import type { GameState } from '../types';
import { UI_ICONS } from '../assets/manifest';

export function renderControlsMarkup(): string {
  return `
    <div class="action-bar" data-el="action-bar">
      <button
        type="button"
        id="shoot-self-btn"
        class="mech-btn btn-self"
        data-el="shoot-self-btn"
        data-target="player"
      >
        <span class="btn-rivet tl" aria-hidden="true"></span>
        <span class="btn-rivet br" aria-hidden="true"></span>
        <span class="mech-btn-icon">${UI_ICONS.aimSelf}</span>
        <span class="mech-btn-label" data-el="btn-self-label">SHOOT YOURSELF</span>
        <kbd class="mech-key" aria-hidden="true">1</kbd>
      </button>

      <button
        type="button"
        id="shoot-dealer-btn"
        class="mech-btn btn-dealer"
        data-el="shoot-dealer-btn"
        data-target="dealer"
      >
        <span class="btn-rivet tl" aria-hidden="true"></span>
        <span class="btn-rivet br" aria-hidden="true"></span>
        <span class="mech-btn-icon">${UI_ICONS.aimDealer}</span>
        <span class="mech-btn-label" data-el="btn-opp-label">SHOOT THE DEALER</span>
        <kbd class="mech-key" aria-hidden="true">2</kbd>
      </button>
    </div>

    <div class="gameover-plaque hidden" data-el="gameover-plaque" role="dialog" aria-live="assertive">
      <span class="gameover-kicker" data-el="gameover-kicker">MATCH CONCLUDED</span>
      <h2 class="gameover-title" data-el="gameover-title">YOU SURVIVED</h2>
      <div class="gameover-ending hidden" data-el="gameover-ending"></div>
      <p class="gameover-sub" data-el="gameover-sub"></p>
      <div class="gameover-actions">
        <button type="button" id="restart-btn" class="mech-btn btn-restart" data-el="restart-btn">
          <span class="mech-btn-label">PLAY AGAIN</span>
          <kbd class="mech-key" aria-hidden="true">R</kbd>
        </button>
      </div>
    </div>
  `;
}

export function updateControls(root: HTMLElement, state: GameState): void {
  const actionBar = root.querySelector<HTMLElement>('[data-el="action-bar"]');
  const shootSelfBtn = root.querySelector<HTMLButtonElement>('[data-el="shoot-self-btn"]');
  const shootDealerBtn = root.querySelector<HTMLButtonElement>('[data-el="shoot-dealer-btn"]');
  const selfLabel = root.querySelector<HTMLElement>('[data-el="btn-self-label"]');
  const oppLabel = root.querySelector<HTMLElement>('[data-el="btn-opp-label"]');

  const gameOverPlaque = root.querySelector<HTMLElement>('[data-el="gameover-plaque"]');
  const gameOverTitle = root.querySelector<HTMLElement>('[data-el="gameover-title"]');
  const gameOverSub = root.querySelector<HTMLElement>('[data-el="gameover-sub"]');
  const gameOverEnding = root.querySelector<HTMLElement>('[data-el="gameover-ending"]');

  const isGameOver = state.phase === 'game_over';
  const canAct = state.phase === 'playing' && (state.turn === 'player' || state.isMultiplayer);

  if (actionBar) actionBar.classList.toggle('hidden', isGameOver);
  if (shootSelfBtn) shootSelfBtn.disabled = !canAct;
  if (shootDealerBtn) shootDealerBtn.disabled = !canAct;

  if (selfLabel && oppLabel) {
    if (state.isMultiplayer) {
      selfLabel.textContent = 'SHOOT YOURSELF';
      oppLabel.textContent = state.turn === 'player' ? 'SHOOT PLAYER 2' : 'SHOOT PLAYER 1';
    } else {
      selfLabel.textContent = 'SHOOT YOURSELF';
      oppLabel.textContent = 'SHOOT THE DEALER';
    }
  }

  if (gameOverPlaque) {
    gameOverPlaque.classList.toggle('hidden', !isGameOver);
    gameOverPlaque.dataset.outcome = state.winner === 'player' ? 'win' : 'loss';
  }

  if (isGameOver) {
    const playerWon = state.winner === 'player';
    if (gameOverTitle) {
      gameOverTitle.textContent = state.isMultiplayer
        ? playerWon
          ? 'PLAYER 1 WINS'
          : 'PLAYER 2 WINS'
        : playerWon
          ? 'YOU SURVIVED'
          : 'YOU DIED';
    }
    if (gameOverEnding) {
      if (state.endingTag) {
        gameOverEnding.textContent = `SECRET ENDING UNLOCKED: ${state.endingTag}`;
        gameOverEnding.classList.remove('hidden');
      } else {
        gameOverEnding.classList.add('hidden');
      }
    }
    if (gameOverSub) {
      if (state.mode === 'endless') {
        gameOverSub.textContent = `Reached Endless Stage ${state.endlessStage} (Round ${state.round}).`;
      } else {
        const roundWord = state.round === 1 ? 'round' : 'rounds';
        gameOverSub.textContent = playerWon
          ? `Claimed the table across ${state.round} ${roundWord}.`
          : `Fell in Round ${state.round}. Ready for another wager?`;
      }
    }
  }
}
