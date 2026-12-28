import type { ActorStatuses, GameState, RoomEventId } from '../types';
import { UI_ICONS } from '../assets/manifest';
import { getChamberSummary } from '../game/events';
import { PERSONALITIES } from '../game/personalities';
import { getRankInfo, type PlayerProfile } from '../game/progression';

const ROOM_EVENT_LABELS: Record<RoomEventId, string> = {
  none: '',
  lights_out: 'LIGHTS OUT',
  table_shake: 'TABLE TREMOR',
  item_disabled: 'ITEM JAMMED',
  double_damage: '2× DAMAGE',
  shell_reorder: 'CHAMBER SHIFTED',
};

export function renderHudMarkup(): string {
  return `
    <header class="game-hud" aria-label="Game status">
      <div class="hud-top-row">
        <div class="hud-brand">
          <span class="brand-hi">आख़िरी दाँव</span>
          <h1 class="brand-en">AAKHRI <em>DAAV</em></h1>
        </div>

        <div class="hud-vitals-bar">
          <section class="combatant-panel player-panel" data-el="hud-player" aria-label="Player health">
            <div class="panel-top">
              <span class="panel-crest">${UI_ICONS.playerCrest}</span>
              <span class="panel-label" data-el="player-panel-name">YOU</span>
              <span class="panel-statuses" data-el="player-statuses"></span>
              <span class="panel-numeric" data-el="player-hp-num">3/3</span>
            </div>
            <div class="panel-pips" data-el="player-hp-pips"></div>
            <div class="panel-bar-track">
              <span class="panel-bar-fill" data-el="player-hp-fill"></span>
            </div>
          </section>

          <div class="hud-center-plate">
            <div class="round-medallion">
              <span class="medallion-label" data-el="mode-pill-label">ROUND</span>
              <strong class="medallion-value" data-el="round-num">1</strong>
            </div>
            <div class="ammo-readout">
              <span class="ammo-label">CHAMBER</span>
              <strong class="ammo-value" data-el="hud-ammo">4 SHELLS</strong>
            </div>
          </div>

          <section class="combatant-panel dealer-panel" data-el="hud-dealer" aria-label="Dealer health">
            <div class="panel-top">
              <span class="panel-numeric" data-el="dealer-hp-num">3/3</span>
              <span class="panel-statuses" data-el="dealer-statuses"></span>
              <span class="panel-label" data-el="dealer-panel-name">THE DEALER</span>
              <span class="panel-crest">${UI_ICONS.dealerCrest}</span>
            </div>
            <div class="panel-pips" data-el="dealer-hp-pips"></div>
            <div class="panel-bar-track">
              <span class="panel-bar-fill" data-el="dealer-hp-fill"></span>
            </div>
          </section>
        </div>

        <div class="hud-right-cluster">
          <button
            type="button"
            class="hud-menu-btn"
            data-el="menu-open-btn"
            title="Modes, Progression & Skins (Esc)"
          >
            <span class="hud-rank-dot" data-el="hud-rank-label">BRONZE</span>
            <strong>MODES</strong>
          </button>

          <div class="hud-audio-controls">
            <button
              type="button"
              class="audio-mute-btn"
              data-el="audio-mute-btn"
              aria-label="Toggle sound"
              title="Mute / Unmute (M)"
            >
              ${UI_ICONS.soundOn}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value="65"
              class="audio-volume-slider"
              data-el="audio-volume-slider"
              aria-label="Master volume"
            />
          </div>
        </div>
      </div>

      <div class="turn-ticker" data-el="turn-ticker" data-tone="neutral">
        <div class="turn-pill">
          <span class="turn-hi" data-el="turn-hi">अब तेरी बारी</span>
          <span class="turn-en" data-el="turn-en">YOUR TURN</span>
        </div>
        <p class="event-readout" data-el="event-readout" role="status" aria-live="polite"></p>
        <div class="hud-meta-pills">
          <span class="mode-badge-pill" data-el="mode-badge-pill">CLASSIC</span>
          <span class="room-event-pill hidden" data-el="room-event-pill"></span>
          <span class="pressure-pill" data-el="pressure-pill" title="Psychological pressure">
            PRESSURE <strong data-el="pressure-val">18%</strong>
          </span>
        </div>
      </div>
    </header>
  `;
}

function renderVitalityPips(hp: number, maxHp: number): string {
  return Array.from({ length: maxHp }, (_, i) =>
    i < hp ? UI_ICONS.vitalityFilled : UI_ICONS.vitalityEmpty,
  ).join('');
}

function renderStatusTags(status: ActorStatuses, extraTurn: boolean, jammed: boolean): string {
  const tags: string[] = [];
  if (status.shields > 0) tags.push(`<span class="status-tag shield">SHIELD×${status.shields}</span>`);
  if (status.poisonTurns > 0) tags.push(`<span class="status-tag poison">POISON ${status.poisonTurns}</span>`);
  if (status.delayedFuse > 0) tags.push(`<span class="status-tag fuse">FUSE</span>`);
  if (extraTurn) tags.push(`<span class="status-tag adrenaline">2× TURN</span>`);
  if (jammed) tags.push(`<span class="status-tag jammed">JAMMED</span>`);
  return tags.join('');
}

function setCachedHtml(el: HTMLElement | null, key: string, buildHtml: () => string): void {
  if (!el || el.dataset.cacheKey === key) return;
  el.dataset.cacheKey = key;
  el.innerHTML = buildHtml();
}

export function updateHud(root: HTMLElement, state: GameState, profile: PlayerProfile): void {
  const { total } = getChamberSummary(state);

  const roundEl = root.querySelector<HTMLElement>('[data-el="round-num"]');
  if (roundEl) roundEl.textContent = String(state.round);

  const ammoEl = root.querySelector<HTMLElement>('[data-el="hud-ammo"]');
  if (ammoEl) ammoEl.textContent = `${total} ${total === 1 ? 'SHELL' : 'SHELLS'}`;

  const rankLabelEl = root.querySelector<HTMLElement>('[data-el="hud-rank-label"]');
  if (rankLabelEl) {
    rankLabelEl.textContent = getRankInfo(profile.xp).tier.toUpperCase();
  }

  const modeBadge = root.querySelector<HTMLElement>('[data-el="mode-badge-pill"]');
  if (modeBadge) {
    modeBadge.textContent =
      state.mode === 'endless'
        ? `ENDLESS S${state.endlessStage}`
        : state.mode === 'multiplayer'
          ? '2P PASS & PLAY'
          : state.mode.toUpperCase();
  }

  const playerNameEl = root.querySelector<HTMLElement>('[data-el="player-panel-name"]');
  if (playerNameEl) playerNameEl.textContent = state.isMultiplayer ? 'PLAYER 1' : 'YOU';

  const playerPanel = root.querySelector<HTMLElement>('[data-el="hud-player"]');
  const playerNum = root.querySelector<HTMLElement>('[data-el="player-hp-num"]');
  const playerPips = root.querySelector<HTMLElement>('[data-el="player-hp-pips"]');
  const playerFill = root.querySelector<HTMLElement>('[data-el="player-hp-fill"]');
  const playerStatuses = root.querySelector<HTMLElement>('[data-el="player-statuses"]');
  const playerRatio = Math.max(0, Math.min(1, state.playerHp / state.maxHp));
  if (playerPanel) {
    playerPanel.classList.toggle('is-active', state.phase === 'playing' && state.turn === 'player');
    playerPanel.classList.toggle('is-critical', state.playerHp === 1 && state.phase === 'playing');
  }
  if (playerNum) playerNum.textContent = `${state.playerHp}/${state.maxHp}`;
  setCachedHtml(playerPips, `${state.playerHp}/${state.maxHp}`, () =>
    renderVitalityPips(state.playerHp, state.maxHp),
  );
  if (playerFill) playerFill.style.transform = `scaleX(${playerRatio})`;
  const pStatusKey = `${state.playerStatus.shields}-${state.playerStatus.poisonTurns}-${state.playerStatus.delayedFuse}-${state.extraTurn && state.turn === 'player'}-${state.skipNextTurn === 'player'}`;
  setCachedHtml(playerStatuses, pStatusKey, () =>
    renderStatusTags(
      state.playerStatus,
      state.extraTurn && state.turn === 'player',
      state.skipNextTurn === 'player',
    ),
  );

  const dealerPanel = root.querySelector<HTMLElement>('[data-el="hud-dealer"]');
  const dealerNum = root.querySelector<HTMLElement>('[data-el="dealer-hp-num"]');
  const dealerPips = root.querySelector<HTMLElement>('[data-el="dealer-hp-pips"]');
  const dealerFill = root.querySelector<HTMLElement>('[data-el="dealer-hp-fill"]');
  const dealerStatuses = root.querySelector<HTMLElement>('[data-el="dealer-statuses"]');
  const dealerNameEl = root.querySelector<HTMLElement>('[data-el="dealer-panel-name"]');
  const dealerRatio = Math.max(0, Math.min(1, state.dealerHp / state.maxHp));
  if (dealerPanel) {
    dealerPanel.classList.toggle('is-active', state.phase === 'playing' && state.turn === 'dealer');
    dealerPanel.classList.toggle('is-critical', state.dealerHp === 1 && state.phase === 'playing');
  }
  if (dealerNameEl) {
    dealerNameEl.textContent = state.isMultiplayer
      ? 'PLAYER 2'
      : state.bossName ?? PERSONALITIES[state.personality].name;
  }
  if (dealerNum) dealerNum.textContent = `${state.dealerHp}/${state.maxHp}`;
  setCachedHtml(dealerPips, `${state.dealerHp}/${state.maxHp}`, () =>
    renderVitalityPips(state.dealerHp, state.maxHp),
  );
  if (dealerFill) dealerFill.style.transform = `scaleX(${dealerRatio})`;
  const dStatusKey = `${state.dealerStatus.shields}-${state.dealerStatus.poisonTurns}-${state.dealerStatus.delayedFuse}-${state.extraTurn && state.turn === 'dealer'}-${state.skipNextTurn === 'dealer'}`;
  setCachedHtml(dealerStatuses, dStatusKey, () =>
    renderStatusTags(
      state.dealerStatus,
      state.extraTurn && state.turn === 'dealer',
      state.skipNextTurn === 'dealer',
    ),
  );

  const tickerEl = root.querySelector<HTMLElement>('[data-el="turn-ticker"]');
  const turnHiEl = root.querySelector<HTMLElement>('[data-el="turn-hi"]');
  const turnEnEl = root.querySelector<HTMLElement>('[data-el="turn-en"]');
  const eventEl = root.querySelector<HTMLElement>('[data-el="event-readout"]');

  if (state.phase === 'game_over') {
    turnHiEl?.classList.add('hidden');
    if (turnEnEl) {
      turnEnEl.textContent = state.isMultiplayer
        ? state.winner === 'player'
          ? 'PLAYER 1 WINS'
          : 'PLAYER 2 WINS'
        : state.winner === 'player'
          ? 'YOU SURVIVED'
          : 'YOU DIED';
    }
  } else if (state.turn === 'player') {
    if (turnHiEl) {
      turnHiEl.textContent = 'अब तेरी बारी';
      turnHiEl.classList.remove('hidden');
    }
    if (turnEnEl) turnEnEl.textContent = state.isMultiplayer ? 'PLAYER 1 TURN' : 'YOUR TURN';
  } else {
    turnHiEl?.classList.add('hidden');
    if (turnEnEl) turnEnEl.textContent = state.isMultiplayer ? 'PLAYER 2 TURN' : 'DEALER TURN';
  }

  if (tickerEl) {
    const tone = state.phase === 'game_over'
      ? 'gameover'
      : state.lastEvent.includes('BANG')
        ? 'live'
        : state.lastEvent.includes('CLICK')
          ? 'blank'
          : 'neutral';
    tickerEl.dataset.tone = tone;
  }

  if (eventEl) {
    eventEl.textContent = state.lastEvent.replace(/[💥💨🔍🚬🍺🔄⏳🛡️☠️📡💉🔓🔁]+\s*/gu, '');
  }

  const roomEventEl = root.querySelector<HTMLElement>('[data-el="room-event-pill"]');
  if (roomEventEl) {
    const label = ROOM_EVENT_LABELS[state.roomEvent];
    roomEventEl.classList.toggle('hidden', !label);
    if (label) {
      roomEventEl.textContent =
        state.roomEvent === 'item_disabled' && state.disabledItem
          ? `LOCKED: ${state.disabledItem.replace('_', ' ').toUpperCase()}`
          : label;
    }
  }

  const pressurePill = root.querySelector<HTMLElement>('[data-el="pressure-pill"]');
  const pressureVal = root.querySelector<HTMLElement>('[data-el="pressure-val"]');
  if (pressureVal) pressureVal.textContent = `${state.pressure}%`;
  if (pressurePill) pressurePill.classList.toggle('is-high', state.pressure >= 65);
}

export function syncAudioControlUi(root: HTMLElement, muted: boolean, volume: number): void {
  const btn = root.querySelector<HTMLButtonElement>('[data-el="audio-mute-btn"]');
  const slider = root.querySelector<HTMLInputElement>('[data-el="audio-volume-slider"]');
  if (btn) {
    btn.innerHTML = muted || volume === 0 ? UI_ICONS.soundOff : UI_ICONS.soundOn;
    btn.classList.toggle('is-muted', muted || volume === 0);
  }
  if (slider) {
    slider.value = String(Math.round((muted ? 0 : volume) * 100));
  }
}
