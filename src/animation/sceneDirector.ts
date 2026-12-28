import type { GameState, Shell } from '../types';
import type { SceneEvent } from '../game/events';
import { renderShellSvg } from '../assets/manifest';
import type { AtmosphereCanvas } from '../scene/AtmosphereCanvas';

export interface SceneDirectorRefs {
  viewportEl: HTMLElement;
  cameraEl: HTMLElement;
  flashEl: HTMLElement;
  weaponEl: HTMLElement;
  tableEl: HTMLElement;
  shellRackEl: HTMLElement;
  ejectedLayerEl: HTMLElement;
  playerHudEl: HTMLElement;
  dealerHudEl: HTMLElement;
  dealerStageEl: HTMLElement;
}

/**
 * Zero-reflow 60 FPS animation choreographer powered by the Web Animations API (WAAPI).
 * Runs camera push-ins, weapon recoil/rack/inspect, muzzle flashes, shell ejection,
 * and impact pulses directly on the GPU compositor thread — zero `offsetWidth` sync
 * layouts, zero CSS transition conflicts, and clean auto-return to rest pose.
 */
export class SceneDirector {
  private refs: SceneDirectorRefs;
  private atmosphere: AtmosphereCanvas;
  private activeAnims = new Map<HTMLElement, Animation>();
  private cleanupTimers: number[] = [];
  private reducedMotion: boolean;
  private isBusy = false;

  constructor(refs: SceneDirectorRefs, atmosphere: AtmosphereCanvas) {
    this.refs = refs;
    this.atmosphere = atmosphere;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  public playEvent(_state: GameState, event: SceneEvent): void {
    if (event.kind === 'idle') return;

    this.isBusy = true;
    this.refs.viewportEl.dataset.focus = 'none';

    switch (event.kind) {
      case 'shot_live':
      case 'game_over': {
        const hitPlayer = event.target === 'player';
        this.animateFlash('live');
        this.animateWeapon(hitPlayer ? 'recoil-player' : 'recoil-dealer');
        this.animateCamera(
          event.kind === 'game_over'
            ? 'outcome'
            : event.heavyHit
              ? 'impact-heavy'
              : hitPlayer
                ? 'impact-player'
                : 'impact-dealer',
        );
        this.spawnEjectedShell(event.shell ?? 'live');
        this.atmosphere.emitSmokeBurst(0.5, 0.54, event.heavyHit ? 8 : 5);
        this.animateHudPulse(hitPlayer ? this.refs.playerHudEl : this.refs.dealerHudEl, true);
        if (!hitPlayer) {
          this.animateDealerHit();
        }
        break;
      }

      case 'shot_shield_block': {
        this.animateFlash('blank');
        this.animateWeapon(event.target === 'player' ? 'recoil-player' : 'recoil-dealer');
        this.animateCamera('push-weapon');
        this.spawnEjectedShell('live');
        this.animateHudPulse(event.target === 'player' ? this.refs.playerHudEl : this.refs.dealerHudEl, false);
        break;
      }

      case 'shot_blank_self':
      case 'shot_blank_other':
      case 'shot_delayed': {
        const aimedPlayer = event.target === 'player';
        this.animateFlash('blank');
        this.animateWeapon(aimedPlayer ? 'click-player' : 'click-dealer');
        this.animateCamera('push-weapon');
        this.spawnEjectedShell(event.kind === 'shot_delayed' ? 'delayed' : 'blank');
        break;
      }

      case 'item_peek': {
        this.animateWeapon('inspect');
        this.animateCamera(event.actor === 'dealer' ? 'push-dealer' : 'push-table');
        break;
      }

      case 'item_heal': {
        this.animateCamera(event.actor === 'dealer' ? 'push-dealer' : 'push-table');
        this.animateHudPulse(event.actor === 'player' ? this.refs.playerHudEl : this.refs.dealerHudEl, false);
        this.atmosphere.emitSmokeBurst(event.actor === 'dealer' ? 0.5 : 0.68, event.actor === 'dealer' ? 0.34 : 0.7, 5);
        break;
      }

      case 'item_eject': {
        this.animateWeapon('rack-eject');
        this.animateCamera('push-weapon');
        this.runAnim(
          this.refs.shellRackEl,
          [
            { transform: 'translate3d(0,0,0)' },
            { transform: 'translate3d(6px,0,0)', offset: 0.3 },
            { transform: 'translate3d(-3px,0,0)', offset: 0.65 },
            { transform: 'translate3d(0,0,0)' },
          ],
          360,
        );
        this.spawnEjectedShell(event.shell ?? 'spent');
        break;
      }

      case 'item_tactical': {
        this.animateCamera('push-table');
        break;
      }

      case 'round_start':
      case 'reload': {
        this.animateWeapon('reload');
        this.animateCamera('push-table');
        break;
      }

      default:
        break;
    }

    const id = window.setTimeout(() => {
      this.isBusy = false;
    }, 520);
    this.cleanupTimers.push(id);
  }

  public setHoverFocus(focus: 'none' | 'dealer' | 'self' | 'item'): void {
    if (this.isBusy || this.reducedMotion) return;
    this.refs.viewportEl.dataset.focus = focus;
  }

  private runAnim(
    el: HTMLElement,
    keyframes: Keyframe[],
    duration: number,
    easing = 'cubic-bezier(0.22, 0.85, 0.3, 1)',
  ): void {
    if (this.reducedMotion || typeof el.animate !== 'function') return;
    const prev = this.activeAnims.get(el);
    if (prev) prev.cancel();
    const anim = el.animate(keyframes, { duration, easing, fill: 'none' });
    this.activeAnims.set(el, anim);
    anim.onfinish = () => {
      if (this.activeAnims.get(el) === anim) {
        this.activeAnims.delete(el);
      }
    };
  }

  private animateCamera(pose: string): void {
    const sequences: Record<string, { frames: Keyframe[]; ms: number }> = {
      'push-dealer': {
        ms: 560,
        frames: [
          { transform: 'scale(1) translate3d(0,0,0)' },
          { transform: 'scale(1.045) translate3d(0,1.6%,0)', offset: 0.4 },
          { transform: 'scale(1) translate3d(0,0,0)' },
        ],
      },
      'push-weapon': {
        ms: 420,
        frames: [
          { transform: 'scale(1) translate3d(0,0,0)' },
          { transform: 'scale(1.038) translate3d(0,-0.8%,0)', offset: 0.38 },
          { transform: 'scale(1) translate3d(0,0,0)' },
        ],
      },
      'push-table': {
        ms: 520,
        frames: [
          { transform: 'scale(1) translate3d(0,0,0)' },
          { transform: 'scale(1.035) translate3d(0,-1.2%,0)', offset: 0.42 },
          { transform: 'scale(1) translate3d(0,0,0)' },
        ],
      },
      'impact-player': {
        ms: 520,
        frames: [
          { transform: 'scale(1) translate3d(0,0,0)' },
          { transform: 'scale(1.07) translate3d(-5px,-1.8%,0) rotate(-0.5deg)', offset: 0.18 },
          { transform: 'scale(1.03) translate3d(3px,-0.6%,0) rotate(0.25deg)', offset: 0.52 },
          { transform: 'scale(1) translate3d(0,0,0)' },
        ],
      },
      'impact-dealer': {
        ms: 520,
        frames: [
          { transform: 'scale(1) translate3d(0,0,0)' },
          { transform: 'scale(1.055) translate3d(4px,1.8%,0) rotate(0.4deg)', offset: 0.2 },
          { transform: 'scale(1) translate3d(0,0,0)' },
        ],
      },
      'impact-heavy': {
        ms: 580,
        frames: [
          { transform: 'scale(1) translate3d(0,0,0)' },
          { transform: 'scale(1.09) translate3d(-8px,4px,0) rotate(-0.9deg)', offset: 0.15 },
          { transform: 'scale(1.08) translate3d(7px,-3px,0) rotate(0.7deg)', offset: 0.34 },
          { transform: 'scale(1.04) translate3d(-4px,2px,0) rotate(-0.3deg)', offset: 0.58 },
          { transform: 'scale(1) translate3d(0,0,0)' },
        ],
      },
      outcome: {
        ms: 900,
        frames: [
          { transform: 'scale(1) translate3d(0,0,0)' },
          { transform: 'scale(1.05) translate3d(0,0.8%,0)', offset: 0.35 },
          { transform: 'scale(1) translate3d(0,0,0)' },
        ],
      },
    };
    const spec = sequences[pose];
    if (spec) this.runAnim(this.refs.cameraEl, spec.frames, spec.ms);
  }

  private animateWeapon(anim: string): void {
    const rest = 'translate3d(-50%, -50%, 0) rotate(-5deg)';
    const sequences: Record<string, { frames: Keyframe[]; ms: number }> = {
      'recoil-dealer': {
        ms: 540,
        frames: [
          { transform: rest },
          { transform: 'translate3d(-50%, -62%, 0) rotate(-28deg) scale(1.05)', offset: 0.2 },
          { transform: 'translate3d(-53%, -48%, 0) rotate(-20deg) scale(1.01)', offset: 0.46 },
          { transform: rest },
        ],
      },
      'recoil-player': {
        ms: 540,
        frames: [
          { transform: rest },
          { transform: 'translate3d(-50%, -38%, 0) rotate(20deg) scale(1.07)', offset: 0.2 },
          { transform: 'translate3d(-48%, -44%, 0) rotate(12deg) scale(1.02)', offset: 0.46 },
          { transform: rest },
        ],
      },
      'click-dealer': {
        ms: 420,
        frames: [
          { transform: rest },
          { transform: 'translate3d(-50%, -56%, 0) rotate(-17deg) scale(1.02)', offset: 0.3 },
          { transform: rest },
        ],
      },
      'click-player': {
        ms: 420,
        frames: [
          { transform: rest },
          { transform: 'translate3d(-50%, -44%, 0) rotate(14deg) scale(1.02)', offset: 0.3 },
          { transform: rest },
        ],
      },
      'rack-eject': {
        ms: 480,
        frames: [
          { transform: rest },
          { transform: 'translate3d(-52%, -52%, 0) rotate(-9deg) scale(1.03)', offset: 0.35 },
          { transform: rest },
        ],
      },
      inspect: {
        ms: 520,
        frames: [
          { transform: rest },
          { transform: 'translate3d(-50%, -56%, 0) rotate(3deg) scale(1.045)', offset: 0.42 },
          { transform: rest },
        ],
      },
      reload: {
        ms: 520,
        frames: [
          { transform: rest },
          { transform: 'translate3d(-50%, -46%, 0) rotate(-10deg) scale(1.02)', offset: 0.4 },
          { transform: rest },
        ],
      },
    };
    const spec = sequences[anim];
    if (spec) this.runAnim(this.refs.weaponEl, spec.frames, spec.ms);

    if (anim === 'recoil-dealer' || anim === 'recoil-player') {
      const muzzle = this.refs.weaponEl.querySelector<HTMLElement>('[data-el="muzzle-flash"]');
      if (muzzle) {
        this.runAnim(
          muzzle,
          [
            { opacity: 0, transform: 'scale(0.45)' },
            { opacity: 1, transform: 'scale(1.2)', offset: 0.24 },
            { opacity: 0, transform: 'scale(1.5)' },
          ],
          230,
          'ease-out',
        );
      }
    }

    if (anim === 'rack-eject' || anim === 'reload') {
      const pump = this.refs.weaponEl.querySelector<HTMLElement>('[data-el="shotgun-pump"]');
      if (pump) {
        this.runAnim(
          pump,
          [
            { transform: 'translateX(0)' },
            { transform: 'translateX(-32px)', offset: 0.45 },
            { transform: 'translateX(0)' },
          ],
          380,
          'ease-in-out',
        );
      }
    }
  }

  private animateFlash(kind: 'live' | 'blank'): void {
    this.refs.flashEl.dataset.flash = kind;
    this.runAnim(
      this.refs.flashEl,
      [
        { opacity: 0 },
        { opacity: kind === 'live' ? 0.92 : 0.65, offset: 0.16 },
        { opacity: 0 },
      ],
      kind === 'live' ? 360 : 220,
      'ease-out',
    );
  }

  private animateDealerHit(): void {
    const svg = this.refs.dealerStageEl.querySelector<HTMLElement>('.dealer-svg');
    if (!svg) return;
    this.runAnim(
      svg,
      [
        { transform: 'translate3d(0,0,0) rotate(0deg)' },
        { transform: 'translate3d(0,-9px,0) rotate(-3deg)', offset: 0.22 },
        { transform: 'translate3d(3px,3px,0) rotate(1.5deg)', offset: 0.55 },
        { transform: 'translate3d(0,0,0) rotate(0deg)' },
      ],
      460,
    );
  }

  private animateHudPulse(el: HTMLElement, isDamage: boolean): void {
    this.runAnim(
      el,
      isDamage
        ? [
            { transform: 'translate3d(0,0,0)' },
            { transform: 'translate3d(-4px,0,0)', offset: 0.22 },
            { transform: 'translate3d(4px,0,0)', offset: 0.5 },
            { transform: 'translate3d(0,0,0)' },
          ]
        : [
            { transform: 'scale(1)' },
            { transform: 'scale(1.03)', offset: 0.35 },
            { transform: 'scale(1)' },
          ],
      340,
      'ease-out',
    );
  }

  private spawnEjectedShell(kind: Shell | 'spent'): void {
    if (this.reducedMotion) return;
    const node = document.createElement('div');
    node.className = 'ejected-shell-projectile';
    node.innerHTML = renderShellSvg(kind);
    this.refs.ejectedLayerEl.appendChild(node);
    const anim = node.animate(
      [
        { opacity: 1, transform: 'translate3d(0,0,0) rotate(0deg) scale(1)' },
        { opacity: 1, transform: 'translate3d(46px,-62px,0) rotate(145deg) scale(0.95)', offset: 0.45 },
        { opacity: 0, transform: 'translate3d(112px,16px,0) rotate(320deg) scale(0.75)' },
      ],
      { duration: 640, easing: 'cubic-bezier(0.22, 0.65, 0.45, 1)', fill: 'forwards' },
    );
    anim.onfinish = () => node.remove();
  }

  public dispose(): void {
    for (const id of this.cleanupTimers) clearTimeout(id);
    this.cleanupTimers = [];
    for (const anim of this.activeAnims.values()) anim.cancel();
    this.activeAnims.clear();
  }
}
