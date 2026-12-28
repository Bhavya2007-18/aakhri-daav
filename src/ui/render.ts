import type {
  Actor,
  GameMode,
  GameState,
  ItemId,
  MatchConfig,
  PersonalityId,
  TableSkinId,
  WeaponSkinId,
} from '../types';
import { renderShellSvg } from '../assets/manifest';
import { deriveSceneEvent } from '../game/events';
import {
  loadProfile,
  recordMatchOutcome,
  saveProfile,
  type PlayerProfile,
} from '../game/progression';
import { soundEngine } from '../audio/soundEngine';
import { AtmosphereCanvas } from '../scene/AtmosphereCanvas';
import { renderEnvironmentMarkup } from '../scene/Environment';
import { renderDealerRigMarkup } from '../scene/DealerRig';
import { renderTableAndPropsMarkup } from '../scene/TableAndProps';
import { DealerStateMachine } from '../animation/dealerStateMachine';
import { SceneDirector } from '../animation/sceneDirector';
import { ParallaxController } from '../animation/parallaxController';
import { renderHudMarkup, syncAudioControlUi, updateHud } from './hud';
import {
  renderInventoryTrayMarkup,
  setInspectorCustom,
  setInspectorItem,
  updateDealerStash,
  updatePlayerInventory,
} from './inventory';
import { renderControlsMarkup, updateControls } from './controls';
import { pushToast, renderMenuMarkup, updateMenuContent, type MenuTab } from './menu';

interface Callbacks {
  onShoot: (target: Actor) => void;
  onUseItem: (itemIndex: number) => void;
  onRestart: () => void;
  onStartMode?: (config: MatchConfig) => void;
}

class GameSceneController {
  private root: HTMLDivElement;
  private callbacks: Callbacks;
  private prevState: GameState | null = null;
  private selectedItemIndex: number | null = null;
  private profile: PlayerProfile = loadProfile();
  private menuOpen = false;
  private activeMenuTab: MenuTab = 'modes';
  private selectedPersonality: PersonalityId | 'random' = 'random';
  private atmosphere: AtmosphereCanvas;
  private dealerMachine: DealerStateMachine;
  private director: SceneDirector;
  private parallax: ParallaxController;
  private keydownHandler: (e: KeyboardEvent) => void;

  constructor(root: HTMLDivElement, callbacks: Callbacks) {
    this.root = root;
    this.callbacks = callbacks;

    this.root.innerHTML = `
      <main class="game-viewport" data-el="viewport" data-focus="none" data-turn="player">
        <div class="screen-flash" data-el="screen-flash" data-flash="" aria-hidden="true"></div>

        <div class="camera-rig" data-el="camera-rig" data-camera="rest">
          <div class="diorama-3d" data-el="diorama-3d">
            ${renderEnvironmentMarkup()}

            <section class="scene-stage" aria-label="Gambling room arena">
              <div class="dealer-stage" data-el="dealer-stage">
                ${renderDealerRigMarkup()}
              </div>

              ${renderTableAndPropsMarkup()}
            </section>
          </div>
        </div>

        <div class="ui-overlay">
          ${renderHudMarkup()}
          ${renderControlsMarkup()}
          ${renderInventoryTrayMarkup()}
          ${renderMenuMarkup()}
        </div>
      </main>
    `;

    const cameraEl = this.mustQuery<HTMLElement>('[data-el="camera-rig"]');
    this.parallax = new ParallaxController({
      dioramaEl: this.root.querySelector<HTMLElement>('[data-el="diorama-3d"]'),
      bgEl: this.root.querySelector<HTMLElement>('.plane-bg'),
      archEl: this.root.querySelector<HTMLElement>('.plane-arch'),
      nicheEl: this.root.querySelector<HTMLElement>('.plane-niche'),
      dealerEl: this.root.querySelector<HTMLElement>('[data-el="dealer-stage"]'),
      tableEl: this.root.querySelector<HTMLElement>('[data-el="table-stage"]'),
    });

    const canvas = this.mustQuery<HTMLCanvasElement>('[data-el="atmosphere-canvas"]');
    this.atmosphere = new AtmosphereCanvas(canvas);

    const dealerRig = this.mustQuery<HTMLElement>('.dealer-rig');
    this.dealerMachine = new DealerStateMachine(dealerRig);

    this.director = new SceneDirector(
      {
        viewportEl: this.mustQuery<HTMLElement>('[data-el="viewport"]'),
        cameraEl,
        flashEl: this.mustQuery<HTMLElement>('[data-el="screen-flash"]'),
        weaponEl: this.mustQuery<HTMLElement>('[data-el="weapon-anchor"]'),
        tableEl: this.mustQuery<HTMLElement>('[data-el="gambling-table"]'),
        shellRackEl: this.mustQuery<HTMLElement>('[data-el="shell-rack"]'),
        ejectedLayerEl: this.mustQuery<HTMLElement>('[data-el="ejected-shell-layer"]'),
        playerHudEl: this.mustQuery<HTMLElement>('[data-el="hud-player"]'),
        dealerHudEl: this.mustQuery<HTMLElement>('[data-el="hud-dealer"]'),
        dealerStageEl: this.mustQuery<HTMLElement>('[data-el="dealer-stage"]'),
      },
      this.atmosphere,
    );

    this.applySkins();
    this.bindInteractions();

    this.keydownHandler = (e: KeyboardEvent) => this.handleKeydown(e);
    window.addEventListener('keydown', this.keydownHandler);
  }

  public setCallbacks(callbacks: Callbacks): void {
    this.callbacks = callbacks;
  }

  public sync(state: GameState): void {
    const event = deriveSceneEvent(this.prevState, state);
    this.selectedItemIndex = null;

    // Record persistent XP / Achievements / Missions / Endings once on game_over transition
    if (this.prevState && this.prevState.phase !== 'game_over' && state.phase === 'game_over') {
      const delta = recordMatchOutcome(this.profile, state);
      pushToast(this.root, `+${delta.xpGained} XP EARNED`, `Total: ${this.profile.xp} XP`);
      if (delta.newRank) {
        pushToast(this.root, `RANK PROMOTION`, `You reached ${delta.newRank} tier!`);
      }
      for (const m of delta.completedMissions) {
        pushToast(this.root, `MISSION COMPLETE`, `${m.label} (+${m.xpReward} XP)`);
      }
      for (const ach of delta.newlyUnlockedAchievements) {
        pushToast(
          this.root,
          ach.secret ? `SECRET ACHIEVEMENT` : `ACHIEVEMENT UNLOCKED`,
          `${ach.title} (+${ach.xpReward} XP)`,
        );
      }
      if (delta.newEnding) {
        pushToast(this.root, `SECRET ENDING`, delta.newEnding);
      }
    }

    const viewport = this.mustQuery<HTMLElement>('[data-el="viewport"]');
    viewport.dataset.turn = state.phase === 'game_over' ? 'gameover' : state.turn;
    viewport.dataset.roomEvent = state.roomEvent;
    viewport.classList.toggle('player-critical', state.phase === 'playing' && state.playerHp <= 1);
    this.applySkins();

    updateHud(this.root, state, this.profile);
    updateControls(this.root, state);
    updatePlayerInventory(this.root, state, this.selectedItemIndex);
    updateDealerStash(this.root, state);
    this.updateShellRack(state);
    this.updateVerdictSeal(state);
    setInspectorItem(this.root, null);

    if (this.menuOpen) {
      updateMenuContent(this.root, this.activeMenuTab, state, this.profile, this.selectedPersonality);
    }

    this.dealerMachine.onStateChange(state, event);
    this.director.playEvent(state, event);
    this.playAudioForEvent(state, event);
    soundEngine.syncTension(
      state.pressure,
      state.playerHp,
      state.dealerHp,
      state.phase === 'playing',
    );

    this.prevState = state;
  }

  private applySkins(): void {
    const viewport = this.mustQuery<HTMLElement>('[data-el="viewport"]');
    viewport.dataset.weaponSkin = this.profile.equippedWeaponSkin;
    viewport.dataset.tableSkin = this.profile.equippedTableSkin;
  }

  private toggleMenu(open?: boolean): void {
    this.menuOpen = open ?? !this.menuOpen;
    const backdrop = this.mustQuery<HTMLElement>('[data-el="menu-backdrop"]');
    backdrop.classList.toggle('hidden', !this.menuOpen);
    if (this.menuOpen && this.prevState) {
      updateMenuContent(this.root, this.activeMenuTab, this.prevState, this.profile, this.selectedPersonality);
    }
  }

  private updateShellRack(state: GameState): void {
    const rackEl = this.mustQuery<HTMLElement>('[data-el="shell-rack"]');
    const miniCountEl = this.mustQuery<HTMLElement>('[data-el="ammo-count-mini"]');
    const shellsLeft = state.chamber.length;
    const maxSlots = Math.max(6, shellsLeft);

    miniCountEl.textContent = String(shellsLeft);
    rackEl.setAttribute('aria-label', `${shellsLeft} ${shellsLeft === 1 ? 'shell' : 'shells'} remaining in chamber`);

    const canSeePeek =
      state.knownCurrentShell !== null &&
      (state.knownShellBy === 'player' || (state.isMultiplayer && state.knownShellBy === state.turn));

    const rackKey = `${shellsLeft}|${canSeePeek ? state.knownCurrentShell : ''}`;
    if (rackEl.dataset.cacheKey === rackKey) return;
    rackEl.dataset.cacheKey = rackKey;

    const loadedMarkup = Array.from({ length: shellsLeft }, (_, index) => {
      const revealNext = index === 0 && canSeePeek;
      const shellKind = revealNext && state.knownCurrentShell ? state.knownCurrentShell : 'unknown';
      return `<span class="rack-slot loaded ${revealNext ? `is-known-${shellKind}` : ''}">${renderShellSvg(shellKind)}</span>`;
    }).join('');

    const emptyMarkup = Array.from(
      { length: Math.max(0, maxSlots - shellsLeft) },
      () => `<span class="rack-slot empty" aria-hidden="true"></span>`,
    ).join('');

    rackEl.innerHTML = loadedMarkup + emptyMarkup;
  }

  private updateVerdictSeal(state: GameState): void {
    const sealEl = this.mustQuery<HTMLElement>('[data-el="verdict-seal"]');
    const valueEl = this.mustQuery<HTMLElement>('[data-el="verdict-value"]');
    const showVerdict =
      state.knownCurrentShell !== null &&
      (state.knownShellBy === 'player' || (state.isMultiplayer && state.knownShellBy === state.turn));

    sealEl.classList.toggle('hidden', !showVerdict);
    if (showVerdict && state.knownCurrentShell) {
      sealEl.dataset.shell = state.knownCurrentShell;
      const labels: Record<typeof state.knownCurrentShell, string> = {
        live: 'LIVE',
        blank: 'BLANK',
        double: '2× LIVE',
        poison: 'POISON',
        delayed: 'DELAYED',
        mystery: 'MYSTERY',
      };
      valueEl.textContent = labels[state.knownCurrentShell];
    }
  }

  private playAudioForEvent(state: GameState, event: ReturnType<typeof deriveSceneEvent>): void {
    switch (event.kind) {
      case 'shot_live': {
        const variant =
          event.shell === 'double' || event.heavyHit
            ? 'double'
            : event.shell === 'poison'
              ? 'poison'
              : 'live';
        soundEngine.playShotLive(variant);
        if (event.reloaded) {
          window.setTimeout(() => soundEngine.playReload(state.chamber.length), 560);
        }
        break;
      }
      case 'shot_shield_block':
        soundEngine.playShieldBlock();
        break;
      case 'game_over':
        soundEngine.playShotLive(event.heavyHit ? 'double' : 'live');
        window.setTimeout(() => soundEngine.playGameOver(state.winner === 'player'), 460);
        break;
      case 'shot_blank_self':
      case 'shot_blank_other':
        soundEngine.playShotBlank(false);
        if (event.reloaded) {
          window.setTimeout(() => soundEngine.playReload(state.chamber.length), 420);
        }
        break;
      case 'shot_delayed':
        soundEngine.playShotBlank(true);
        break;
      case 'item_peek':
        soundEngine.playPeek(event.actor === 'player' ? event.shell !== 'blank' : null);
        break;
      case 'item_heal':
        soundEngine.playCigarette();
        break;
      case 'item_eject':
        soundEngine.playEject();
        if (event.reloaded) {
          window.setTimeout(() => soundEngine.playReload(state.chamber.length), 440);
        }
        break;
      case 'item_tactical':
        soundEngine.playTacticalItem();
        break;
      case 'reload':
        soundEngine.playReload(state.chamber.length);
        break;
      default:
        break;
    }
  }

  private resolveTarget(buttonRole: 'self' | 'opponent'): Actor {
    if (this.prevState?.isMultiplayer) {
      const active = this.prevState.turn;
      return buttonRole === 'self' ? active : active === 'player' ? 'dealer' : 'player';
    }
    return buttonRole === 'self' ? 'player' : 'dealer';
  }

  private bindInteractions(): void {
    const unlockOnce = () => {
      soundEngine.unlock();
      syncAudioControlUi(this.root, soundEngine.isMuted(), soundEngine.getVolume());
    };

    this.root.addEventListener('pointerdown', unlockOnce, { passive: true });

    const selfBtn = this.mustQuery<HTMLButtonElement>('[data-el="shoot-self-btn"]');
    const dealerBtn = this.mustQuery<HTMLButtonElement>('[data-el="shoot-dealer-btn"]');
    const restartBtn = this.mustQuery<HTMLButtonElement>('[data-el="restart-btn"]');

    selfBtn.addEventListener('click', () => {
      unlockOnce();
      soundEngine.playUiClick(360);
      this.callbacks.onShoot(this.resolveTarget('self'));
    });
    dealerBtn.addEventListener('click', () => {
      unlockOnce();
      soundEngine.playUiClick(480);
      this.callbacks.onShoot(this.resolveTarget('opponent'));
    });
    restartBtn.addEventListener('click', () => {
      unlockOnce();
      soundEngine.playReload(4);
      this.callbacks.onRestart();
    });

    selfBtn.addEventListener('pointerenter', () => this.director.setHoverFocus('self'));
    selfBtn.addEventListener('pointerleave', () => this.director.setHoverFocus('none'));
    dealerBtn.addEventListener('pointerenter', () => this.director.setHoverFocus('dealer'));
    dealerBtn.addEventListener('pointerleave', () => this.director.setHoverFocus('none'));

    // Menu open / close / tab & card delegation
    this.mustQuery<HTMLButtonElement>('[data-el="menu-open-btn"]').addEventListener('click', () => {
      unlockOnce();
      soundEngine.playUiClick(440);
      this.toggleMenu(true);
    });
    this.mustQuery<HTMLButtonElement>('[data-el="menu-close-btn"]').addEventListener('click', () => {
      soundEngine.playUiClick(320);
      this.toggleMenu(false);
    });
    const backdrop = this.mustQuery<HTMLElement>('[data-el="menu-backdrop"]');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        this.toggleMenu(false);
        return;
      }
      const tabBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-menu-tab]');
      if (tabBtn?.dataset.menuTab && this.prevState) {
        this.activeMenuTab = tabBtn.dataset.menuTab as MenuTab;
        soundEngine.playUiClick(400);
        updateMenuContent(this.root, this.activeMenuTab, this.prevState, this.profile, this.selectedPersonality);
        return;
      }

      const oppBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-select-opp]');
      if (oppBtn?.dataset.selectOpp && !oppBtn.disabled && this.prevState) {
        this.selectedPersonality = oppBtn.dataset.selectOpp as PersonalityId | 'random';
        soundEngine.playUiClick(450);
        updateMenuContent(this.root, this.activeMenuTab, this.prevState, this.profile, this.selectedPersonality);
        return;
      }

      const modeBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-select-mode]');
      if (modeBtn?.dataset.selectMode) {
        const mode = modeBtn.dataset.selectMode as GameMode;
        soundEngine.playReload(4);
        this.toggleMenu(false);
        this.callbacks.onStartMode?.({
          mode,
          personality: this.selectedPersonality === 'random' ? undefined : this.selectedPersonality,
        });
        return;
      }

      const weaponBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-weapon-skin-pick]');
      if (weaponBtn?.dataset.weaponSkinPick && !weaponBtn.disabled && this.prevState) {
        this.profile.equippedWeaponSkin = weaponBtn.dataset.weaponSkinPick as WeaponSkinId;
        saveProfile(this.profile);
        this.applySkins();
        soundEngine.playUiClick(540);
        updateMenuContent(this.root, this.activeMenuTab, this.prevState, this.profile, this.selectedPersonality);
        return;
      }

      const tableBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-table-skin-pick]');
      if (tableBtn?.dataset.tableSkinPick && !tableBtn.disabled && this.prevState) {
        this.profile.equippedTableSkin = tableBtn.dataset.tableSkinPick as TableSkinId;
        saveProfile(this.profile);
        this.applySkins();
        soundEngine.playUiClick(540);
        updateMenuContent(this.root, this.activeMenuTab, this.prevState, this.profile, this.selectedPersonality);
      }
    });

    // Interactive shotgun inspection
    const weaponEl = this.mustQuery<HTMLElement>('[data-el="weapon-anchor"]');
    const showWeaponInspection = () => {
      if (!this.prevState) return;
      const count = this.prevState.chamber.length;
      const shellWord = count === 1 ? 'shell' : 'shells';
      setInspectorCustom(
        this.root,
        '12-GAUGE SHOTGUN',
        `${count} ${shellWord} currently chambered. Choose a target or use an item first.`,
      );
    };
    weaponEl.addEventListener('pointerenter', showWeaponInspection);
    weaponEl.addEventListener('pointerleave', () => setInspectorItem(this.root, null));
    weaponEl.addEventListener('click', () => {
      unlockOnce();
      soundEngine.playUiClick(300);
      showWeaponInspection();
    });

    // Inventory delegation
    const playerItemsEl = this.mustQuery<HTMLElement>('[data-el="player-items"]');
    playerItemsEl.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-item-index]');
      if (!btn || btn.disabled) return;
      unlockOnce();
      const idx = Number(btn.dataset.itemIndex);
      if (Number.isNaN(idx)) return;
      this.selectedItemIndex = idx;
      soundEngine.playUiClick(520);
      this.callbacks.onUseItem(idx);
    });

    const handleItemInspect = (target: EventTarget | null, withSound: boolean) => {
      const btn = (target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-item-id]');
      if (!btn) return;
      const itemId = btn.dataset.itemId as ItemId | undefined;
      if (itemId) {
        setInspectorItem(this.root, itemId);
        this.director.setHoverFocus('item');
        if (withSound && !btn.disabled) soundEngine.playHover();
      }
    };
    playerItemsEl.addEventListener('pointerover', (event) => handleItemInspect(event.target, true));
    playerItemsEl.addEventListener('pointerleave', () => {
      setInspectorItem(this.root, null);
      this.director.setHoverFocus('none');
    });
    playerItemsEl.addEventListener('focusin', (event) => handleItemInspect(event.target, false));
    playerItemsEl.addEventListener('focusout', () => {
      setInspectorItem(this.root, null);
      this.director.setHoverFocus('none');
    });

    // Audio mute & volume controls
    const muteBtn = this.mustQuery<HTMLButtonElement>('[data-el="audio-mute-btn"]');
    const volumeSlider = this.mustQuery<HTMLInputElement>('[data-el="audio-volume-slider"]');
    muteBtn.addEventListener('click', () => {
      unlockOnce();
      const muted = soundEngine.toggleMute();
      syncAudioControlUi(this.root, muted, soundEngine.getVolume());
    });
    volumeSlider.addEventListener('input', () => {
      unlockOnce();
      soundEngine.setVolume(Number(volumeSlider.value) / 100);
      syncAudioControlUi(this.root, soundEngine.isMuted(), soundEngine.getVolume());
    });
  }

  private handleKeydown(event: KeyboardEvent): void {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();

    if (key === 'escape') {
      this.toggleMenu();
      return;
    }

    if (this.menuOpen) return;

    if (key === 'm') {
      soundEngine.unlock();
      const muted = soundEngine.toggleMute();
      syncAudioControlUi(this.root, muted, soundEngine.getVolume());
      return;
    }

    if (!this.prevState) return;
    if (this.prevState.phase === 'game_over' && key === 'r') {
      soundEngine.unlock();
      soundEngine.playReload(4);
      this.callbacks.onRestart();
      return;
    }

    const canAct =
      this.prevState.phase === 'playing' &&
      (this.prevState.turn === 'player' || this.prevState.isMultiplayer);
    if (!canAct) return;

    if (key === '1') {
      soundEngine.unlock();
      soundEngine.playUiClick(360);
      this.callbacks.onShoot(this.resolveTarget('self'));
    } else if (key === '2') {
      soundEngine.unlock();
      soundEngine.playUiClick(480);
      this.callbacks.onShoot(this.resolveTarget('opponent'));
    }
  }

  private mustQuery<T extends Element>(selector: string): T {
    const el = this.root.querySelector<T>(selector);
    if (!el) throw new Error(`Missing required game scene element: ${selector}`);
    return el;
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.keydownHandler);
    this.parallax.dispose();
    this.atmosphere.dispose();
    this.dealerMachine.dispose();
    this.director.dispose();
  }
}

let activeController: GameSceneController | null = null;
let mountedRoot: HTMLDivElement | null = null;

export function renderGame(
  state: GameState,
  onShoot: (target: Actor) => void,
  onUseItem: (itemIndex: number) => void,
  onRestart: () => void,
  onStartMode?: (config: MatchConfig) => void,
): void {
  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) return;

  if (!activeController || mountedRoot !== app) {
    activeController?.dispose();
    mountedRoot = app;
    activeController = new GameSceneController(app, { onShoot, onUseItem, onRestart, onStartMode });
  } else {
    activeController.setCallbacks({ onShoot, onUseItem, onRestart, onStartMode });
  }

  activeController.sync(state);
}
