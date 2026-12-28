interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

/**
 * Low-overhead ambient atmosphere renderer (dust motes + ashtray cigarette smoke).
 * Optimizations:
 * - Half-resolution backing buffer (cuts pixel fill cost by ~4x-9x with identical softness)
 * - Pre-baked offscreen smoke sprite (zero per-frame radial gradient allocations)
 * - 30 FPS ambient frame pacing + auto-pause when hidden or reduced-motion
 */
export class AtmosphereCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private smokeSprite: HTMLCanvasElement;
  private dust: DustMote[] = [];
  private smoke: SmokePuff[] = [];
  private rafId: number | null = null;
  private lastDrawTime = 0;
  private smokeAccumulator = 0;
  private width = 0;
  private height = 0;
  private reducedMotion = false;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.smokeSprite = this.createSmokeSprite();
    this.handleResize();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(canvas);
    }

    this.seedDust(14);
    if (!this.reducedMotion) {
      this.start();
    } else {
      this.renderFrame(0);
    }
  }

  private createSmokeSprite(): HTMLCanvasElement {
    const off = document.createElement('canvas');
    off.width = 64;
    off.height = 64;
    const octx = off.getContext('2d');
    if (octx) {
      const grad = octx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(218, 206, 188, 1)');
      grad.addColorStop(0.55, 'rgba(218, 206, 188, 0.35)');
      grad.addColorStop(1, 'rgba(218, 206, 188, 0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, 64, 64);
    }
    return off;
  }

  private handleResize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const scale = 0.5;
    this.width = Math.max(240, Math.floor(rect.width * scale));
    this.height = Math.max(160, Math.floor(rect.height * scale));
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  private seedDust(count: number): void {
    this.dust = Array.from({ length: count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 4,
      vy: -2 - Math.random() * 3,
      radius: 0.7 + Math.random() * 1.1,
      alpha: 0.1 + Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  public emitSmokeBurst(originNormX = 0.71, originNormY = 0.66, count = 6): void {
    if (this.reducedMotion) return;
    const capped = Math.min(count, 8);
    for (let i = 0; i < capped && this.smoke.length < 18; i++) {
      this.smoke.push({
        x: this.width * originNormX + (Math.random() - 0.5) * 14,
        y: this.height * originNormY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.35) * 9,
        vy: -10 - Math.random() * 9,
        radius: 6 + Math.random() * 8,
        alpha: 0.13 + Math.random() * 0.07,
        life: 0,
        maxLife: 2.2 + Math.random() * 1.2,
      });
    }
  }

  private start(): void {
    if (this.rafId !== null) return;
    this.lastDrawTime = performance.now();
    const tick = (now: number) => {
      this.rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;
      const elapsedMs = now - this.lastDrawTime;
      if (elapsedMs < 33) return; // Cap soft ambient particles to ~30 FPS
      this.lastDrawTime = now;
      const dt = Math.min(0.08, elapsedMs / 1000);
      this.update(dt, now * 0.001);
      this.renderFrame(now * 0.001);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private update(dt: number, elapsed: number): void {
    for (const mote of this.dust) {
      mote.x += (mote.vx + Math.sin(elapsed * 0.6 + mote.phase) * 2) * dt;
      mote.y += mote.vy * dt;
      if (mote.y < -6) {
        mote.y = this.height + 4;
        mote.x = Math.random() * this.width;
      }
      if (mote.x < -6) mote.x = this.width + 4;
      if (mote.x > this.width + 6) mote.x = -4;
    }

    this.smokeAccumulator += dt;
    if (this.smokeAccumulator >= 0.65 && this.smoke.length < 12) {
      this.smokeAccumulator = 0;
      this.smoke.push({
        x: this.width * 0.72 + (Math.random() - 0.5) * 3,
        y: this.height * 0.65,
        vx: 2 + (Math.random() - 0.5) * 3.5,
        vy: -7 - Math.random() * 5,
        radius: 5 + Math.random() * 4,
        alpha: 0.1,
        life: 0,
        maxLife: 3 + Math.random() * 1.2,
      });
    }

    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const puff = this.smoke[i];
      puff.life += dt;
      if (puff.life >= puff.maxLife) {
        this.smoke.splice(i, 1);
        continue;
      }
      puff.x += (puff.vx + Math.sin(elapsed * 0.9 + i) * 3) * dt;
      puff.y += puff.vy * dt;
      puff.radius += 6 * dt;
    }
  }

  private renderFrame(elapsed: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const puff of this.smoke) {
      const progress = puff.life / puff.maxLife;
      const fade = Math.sin(progress * Math.PI) * puff.alpha;
      if (fade <= 0.004) continue;
      const size = puff.radius * 2;
      ctx.globalAlpha = fade;
      ctx.drawImage(this.smokeSprite, puff.x - puff.radius, puff.y - puff.radius, size, size);
    }

    const centerX = this.width * 0.5;
    const coneHalfWidth = this.width * 0.34;
    ctx.fillStyle = '#eec68a';
    for (const mote of this.dust) {
      const distFromCone = Math.abs(mote.x - centerX);
      const coneBoost = Math.max(0.2, 1 - distFromCone / coneHalfWidth);
      const twinkle = 0.74 + 0.26 * Math.sin(elapsed * 1.6 + mote.phase);
      ctx.globalAlpha = mote.alpha * coneBoost * twinkle;
      ctx.fillRect(mote.x, mote.y, mote.radius * 1.6, mote.radius * 1.6);
    }
    ctx.globalAlpha = 1;
  }

  public dispose(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }
}
