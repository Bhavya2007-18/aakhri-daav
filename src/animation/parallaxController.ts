export interface ParallaxLayers {
  dioramaEl: HTMLElement | null;
  bgEl: HTMLElement | null;
  archEl: HTMLElement | null;
  nicheEl: HTMLElement | null;
  dealerEl: HTMLElement | null;
  tableEl: HTMLElement | null;
}

/**
 * 60 FPS GPU-composited 2.5D diorama parallax controller.
 * Combines subtle 3D camera yaw/pitch (`rotateY` / `rotateX`) on the diorama stage
 * with staggered `translate3d` shifts across 5 depth planes (back wall -> side walls ->
 * dealer niche -> dealer character -> foreground table). Sleeps automatically when idle.
 */
export class ParallaxController {
  private layers: ParallaxLayers;
  private targetX = 0;
  private targetY = 0;
  private currentX = 0;
  private currentY = 0;
  private rafId: number | null = null;
  private enabled: boolean;
  private onPointerMove: (event: PointerEvent) => void;
  private onPointerLeave: () => void;

  constructor(layers: ParallaxLayers) {
    this.layers = layers;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    this.enabled = !reducedMotion && !coarsePointer;

    this.onPointerMove = (event: PointerEvent) => {
      if (!this.enabled || document.hidden) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      this.targetX = Math.max(-1, Math.min(1, (event.clientX / w - 0.5) * 2));
      this.targetY = Math.max(-1, Math.min(1, (event.clientY / h - 0.5) * 2));
      this.ensureRunning();
    };

    this.onPointerLeave = () => {
      if (!this.enabled) return;
      this.targetX = 0;
      this.targetY = 0;
      this.ensureRunning();
    };

    if (this.enabled) {
      window.addEventListener('pointermove', this.onPointerMove, { passive: true });
      document.addEventListener('mouseleave', this.onPointerLeave, { passive: true });
    }
  }

  private applyTransforms(): void {
    const x = this.currentX;
    const y = this.currentY;
    const { dioramaEl, bgEl, archEl, nicheEl, dealerEl, tableEl } = this.layers;

    if (dioramaEl) {
      dioramaEl.style.transform = `perspective(1200px) rotateY(${(x * 1.9).toFixed(2)}deg) rotateX(${(-y * 1.1).toFixed(2)}deg)`;
    }
    if (bgEl) {
      bgEl.style.transform = `translate3d(${(-x * 4).toFixed(2)}px, ${(-y * 2.5).toFixed(2)}px, 0) scale(1.04)`;
    }
    if (archEl) {
      archEl.style.transform = `translate3d(${(-x * 10).toFixed(2)}px, ${(-y * 4.5).toFixed(2)}px, 0) scale(1.045)`;
    }
    if (nicheEl) {
      nicheEl.style.transform = `translate3d(${(-x * 14).toFixed(2)}px, ${(-y * 6).toFixed(2)}px, 0)`;
    }
    if (dealerEl) {
      dealerEl.style.transform = `translate3d(calc(-50% + ${(-x * 17).toFixed(2)}px), ${(-y * 7).toFixed(2)}px, 0)`;
    }
    if (tableEl) {
      tableEl.style.transform = `translate3d(calc(-50% + ${(x * 13).toFixed(2)}px), ${(y * 6).toFixed(2)}px, 0)`;
    }
  }

  private ensureRunning(): void {
    if (this.rafId !== null) return;
    const step = () => {
      if (document.hidden) {
        this.rafId = null;
        return;
      }

      const damping = 0.085;
      this.currentX += (this.targetX - this.currentX) * damping;
      this.currentY += (this.targetY - this.currentY) * damping;

      const settled =
        Math.abs(this.targetX - this.currentX) < 0.001 &&
        Math.abs(this.targetY - this.currentY) < 0.001;

      if (settled) {
        this.currentX = this.targetX;
        this.currentY = this.targetY;
      }

      this.applyTransforms();

      if (settled) {
        this.rafId = null;
      } else {
        this.rafId = window.requestAnimationFrame(step);
      }
    };
    this.rafId = window.requestAnimationFrame(step);
  }

  public dispose(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('pointermove', this.onPointerMove);
    document.removeEventListener('mouseleave', this.onPointerLeave);
  }
}
