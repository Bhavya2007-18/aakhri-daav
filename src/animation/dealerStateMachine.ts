import type { GameState } from '../types';
import type { SceneEvent } from '../game/events';
import { PERSONALITIES } from '../game/personalities';

export type DealerMood =
  | 'idle'
  | 'thinking'
  | 'nervous'
  | 'smiling'
  | 'angry'
  | 'shocked'
  | 'winning'
  | 'losing';

export type DealerGaze = 'player' | 'table' | 'left' | 'right';

const MOOD_LABELS: Record<DealerMood, string> = {
  idle: 'WATCHING YOU',
  thinking: 'CALCULATING',
  nervous: 'ON EDGE',
  smiling: 'AMUSED',
  angry: 'RUTHLESS',
  shocked: 'SHAKEN',
  winning: 'VICTORIOUS',
  losing: 'DEFEATED',
};

/**
 * Character state machine for the Dealer rig.
 * Drives personality title, dialogue, bluffs, natural blinking, and subtle gaze shifts.
 */
export class DealerStateMachine {
  private rigEl: HTMLElement;
  private moodTagEl: HTMLElement | null;
  private dialogueEl: HTMLElement | null;
  private bluffEl: HTMLElement | null;
  private mood: DealerMood = 'idle';
  private reactionTimer: number | null = null;
  private blinkTimer: number | null = null;
  private blinkCloseTimer: number | null = null;
  private gazeTimer: number | null = null;
  private reducedMotion: boolean;
  private lastPersonalityName = 'THE DEALER';

  constructor(rigEl: HTMLElement) {
    this.rigEl = rigEl;
    this.moodTagEl = rigEl.querySelector<HTMLElement>('[data-el="dealer-mood-tag"]');
    this.dialogueEl = rigEl.querySelector<HTMLElement>('[data-el="dealer-dialogue"]');
    this.bluffEl = rigEl.querySelector<HTMLElement>('[data-el="dealer-bluff"]');
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scheduleNextBlink();
    this.scheduleNextGaze();
  }

  private getBaseline(state: GameState): { mood: DealerMood; gaze: DealerGaze } {
    if (state.phase === 'game_over') {
      return state.winner === 'dealer'
        ? { mood: 'winning', gaze: 'player' }
        : { mood: 'losing', gaze: 'table' };
    }

    if (state.turn === 'dealer') {
      if (state.knownShellBy === 'dealer' && state.knownCurrentShell && state.knownCurrentShell !== 'blank') {
        return { mood: 'smiling', gaze: 'player' };
      }
      return { mood: 'thinking', gaze: 'table' };
    }

    if (state.dealerHp <= 1 || state.pressure >= 75) {
      return { mood: 'nervous', gaze: 'player' };
    }

    if (state.playerHp <= 1 && state.dealerHp > 1) {
      return { mood: 'smiling', gaze: 'player' };
    }

    return { mood: 'idle', gaze: 'player' };
  }

  public onStateChange(state: GameState, event: SceneEvent): void {
    this.clearReactionTimer();
    this.lastPersonalityName = PERSONALITIES[state.personality].name;

    if (this.dialogueEl) {
      this.dialogueEl.textContent = `“${state.dealerDialogue}”`;
    }
    if (this.bluffEl) {
      if (state.dealerBluff && state.phase === 'playing') {
        this.bluffEl.textContent = `“${state.dealerBluff}”`;
        this.bluffEl.classList.remove('hidden');
      } else {
        this.bluffEl.classList.add('hidden');
      }
    }

    this.rigEl.classList.toggle('is-tense', state.dealerHp <= 1 || state.pressure >= 65);

    if (state.phase === 'game_over') {
      this.apply(state.winner === 'dealer' ? 'winning' : 'losing', state.winner === 'dealer' ? 'player' : 'table');
      return;
    }

    let reactionMood: DealerMood | null = null;
    let reactionGaze: DealerGaze = 'player';
    let durationMs = 1150;

    switch (event.kind) {
      case 'shot_live':
        reactionMood = event.target === 'dealer' ? (state.dealerHp <= 1 ? 'shocked' : 'angry') : 'smiling';
        reactionGaze = 'player';
        durationMs = 1350;
        break;
      case 'shot_blank_self':
        reactionMood = event.actor === 'dealer' ? 'smiling' : 'nervous';
        reactionGaze = event.actor === 'dealer' ? 'player' : 'table';
        durationMs = 950;
        break;
      case 'shot_blank_other':
        reactionMood = event.actor === 'player' ? 'smiling' : 'angry';
        reactionGaze = 'player';
        durationMs = 950;
        break;
      case 'item_peek':
        reactionMood = event.actor === 'dealer' ? (event.shell === 'live' ? 'smiling' : 'thinking') : 'nervous';
        reactionGaze = 'table';
        durationMs = 900;
        break;
      case 'item_heal':
        reactionMood = event.actor === 'dealer' ? 'smiling' : 'angry';
        reactionGaze = 'player';
        durationMs = 950;
        break;
      case 'item_eject':
      case 'item_tactical':
        reactionMood = 'thinking';
        reactionGaze = 'table';
        durationMs = 850;
        break;
      case 'round_start':
      case 'reload':
        reactionMood = 'idle';
        reactionGaze = 'table';
        durationMs = 750;
        break;
      default:
        break;
    }

    if (reactionMood) {
      this.apply(reactionMood, reactionGaze);
      this.reactionTimer = window.setTimeout(() => {
        const baseline = this.getBaseline(state);
        this.apply(baseline.mood, baseline.gaze);
      }, durationMs);
    } else {
      const baseline = this.getBaseline(state);
      this.apply(baseline.mood, baseline.gaze);
    }
  }

  private apply(mood: DealerMood, gaze: DealerGaze): void {
    this.mood = mood;
    this.rigEl.dataset.mood = mood;
    this.rigEl.dataset.gaze = gaze;
    if (this.moodTagEl) {
      this.moodTagEl.textContent = `${this.lastPersonalityName} • ${MOOD_LABELS[mood]}`;
    }
  }

  private scheduleNextBlink(): void {
    if (this.reducedMotion) return;
    const delay = 2500 + Math.random() * 3200;
    this.blinkTimer = window.setTimeout(() => {
      if (this.mood !== 'shocked' && this.mood !== 'losing') {
        this.rigEl.dataset.blink = 'closed';
        this.blinkCloseTimer = window.setTimeout(() => {
          this.rigEl.dataset.blink = 'open';
          this.scheduleNextBlink();
        }, 135);
      } else {
        this.scheduleNextBlink();
      }
    }, delay);
  }

  private scheduleNextGaze(): void {
    if (this.reducedMotion) return;
    const gazes: readonly DealerGaze[] = ['player', 'table', 'left', 'right'];
    this.gazeTimer = window.setTimeout(() => {
      if (this.mood === 'idle' || this.mood === 'nervous') {
        this.rigEl.dataset.gaze = gazes[Math.floor(Math.random() * gazes.length)];
      }
      this.scheduleNextGaze();
    }, 3200 + Math.random() * 2600);
  }

  private clearReactionTimer(): void {
    if (this.reactionTimer !== null) {
      clearTimeout(this.reactionTimer);
      this.reactionTimer = null;
    }
  }

  public dispose(): void {
    this.clearReactionTimer();
    if (this.blinkTimer !== null) clearTimeout(this.blinkTimer);
    if (this.blinkCloseTimer !== null) clearTimeout(this.blinkCloseTimer);
    if (this.gazeTimer !== null) clearTimeout(this.gazeTimer);
  }
}
