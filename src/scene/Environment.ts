/**
 * True 1-point perspective 2.5D Indian Haveli underground room diorama.
 * Uses converging ceiling beams, angled left/right walls, recessed stone floor,
 * central Dealer archway, and zero-cost pre-rendered SVG lighting pools for locked 60 FPS.
 */
export function renderEnvironmentMarkup(): string {
  return `
    <div class="env-layer" aria-hidden="true">
      <!-- LAYER 0: Deep back wall & recessed floor plane -->
      <div class="depth-plane plane-bg">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="haveli-architecture-svg">
          <defs>
            <radialGradient id="d25-back-glow" cx="50%" cy="38%" r="54%">
              <stop offset="0%" stop-color="#3a2719"/>
              <stop offset="48%" stop-color="#19120e"/>
              <stop offset="100%" stop-color="#070606"/>
            </radialGradient>
            <linearGradient id="d25-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0e0a08"/>
              <stop offset="45%" stop-color="#150f0c"/>
              <stop offset="100%" stop-color="#050404"/>
            </linearGradient>
            <linearGradient id="d25-ceiling" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#060504"/>
              <stop offset="100%" stop-color="#17100b"/>
            </linearGradient>
          </defs>

          <!-- Back wall plane (inset in 1-point perspective) -->
          <rect width="1600" height="900" fill="url(#d25-back-glow)"/>

          <!-- Perspective ceiling trapezoid converging to back wall -->
          <polygon points="0,0 1600,0 1260,145 340,145" fill="url(#d25-ceiling)"/>
          <!-- Converging dark teak ceiling rafters -->
          <line x1="220" y1="0" x2="470" y2="145" stroke="#2c1e14" stroke-width="14"/>
          <line x1="560" y1="0" x2="660" y2="145" stroke="#2c1e14" stroke-width="10"/>
          <line x1="1040" y1="0" x2="940" y2="145" stroke="#2c1e14" stroke-width="10"/>
          <line x1="1380" y1="0" x2="1130" y2="145" stroke="#2c1e14" stroke-width="14"/>
          <line x1="340" y1="145" x2="1260" y2="145" stroke="#453220" stroke-width="4"/>

          <!-- Perspective stone haveli floor receding toward back wall -->
          <polygon points="0,900 340,565 1260,565 1600,900" fill="url(#d25-floor)"/>
          <!-- Converging floor perspective grid joints -->
          <g stroke="#2a1f17" stroke-width="1.4" opacity="0.55">
            <line x1="340" y1="565" x2="1260" y2="565"/>
            <line x1="230" y1="670" x2="1370" y2="670"/>
            <line x1="100" y1="800" x2="1500" y2="800"/>
            <line x1="520" y1="565" x2="340" y2="900"/>
            <line x1="800" y1="565" x2="800" y2="900"/>
            <line x1="1080" y1="565" x2="1260" y2="900"/>
          </g>
        </svg>
      </div>

      <!-- LAYER 1: Angled receding side walls, perspective arches, pillars, lanterns & fan -->
      <div class="depth-plane plane-arch">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="haveli-architecture-svg">
          <defs>
            <linearGradient id="d25-wall-left" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#090706"/>
              <stop offset="55%" stop-color="#1c140e"/>
              <stop offset="100%" stop-color="#120d09"/>
            </linearGradient>
            <linearGradient id="d25-wall-right" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#090706"/>
              <stop offset="55%" stop-color="#1c140e"/>
              <stop offset="100%" stop-color="#120d09"/>
            </linearGradient>
            <linearGradient id="d25-pillar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#090605"/>
              <stop offset="38%" stop-color="#2e2015"/>
              <stop offset="72%" stop-color="#1a110b"/>
              <stop offset="100%" stop-color="#080605"/>
            </linearGradient>
            <pattern id="d25-jaali" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M12 2 L22 12 L12 22 L2 12 Z" fill="none" stroke="#4f3a26" stroke-width="1.1" opacity="0.5"/>
            </pattern>
          </defs>

          <!-- Left receding wall plane -->
          <polygon points="0,0 340,145 340,565 0,900" fill="url(#d25-wall-left)"/>
          <!-- Perspective cusped arch recessed into left wall -->
          <polygon points="75,780 75,260 155,215 245,265 245,640" fill="#0b0807" stroke="#493522" stroke-width="3.5"/>
          <polygon points="92,750 92,276 155,238 228,280 228,632" fill="none" stroke="#755736" stroke-width="1.2" opacity="0.45"/>

          <!-- Right receding wall plane -->
          <polygon points="1600,0 1260,145 1260,565 1600,900" fill="url(#d25-wall-right)"/>
          <!-- Perspective cusped arch + jaali lattice recessed into right wall -->
          <polygon points="1525,780 1525,260 1445,215 1355,265 1355,640" fill="#0b0807" stroke="#493522" stroke-width="3.5"/>
          <polygon points="1505,690 1505,290 1445,252 1375,292 1375,610" fill="url(#d25-jaali)" opacity="0.6"/>
          <polygon points="1508,750 1508,276 1445,238 1372,280 1372,632" fill="none" stroke="#755736" stroke-width="1.2" opacity="0.45"/>

          <!-- Corner carved teak columns anchoring wall intersections -->
          <rect x="322" y="138" width="38" height="438" fill="url(#d25-pillar)"/>
          <line x1="360" y1="138" x2="360" y2="576" stroke="#6d5031" stroke-width="1.2" opacity="0.42"/>
          <rect x="1240" y="138" width="38" height="438" fill="url(#d25-pillar)"/>
          <line x1="1240" y1="138" x2="1240" y2="576" stroke="#6d5031" stroke-width="1.2" opacity="0.42"/>

          <!-- Foreground framing pillars for strong parallax occlusion -->
          <rect x="0" y="0" width="54" height="900" fill="url(#d25-pillar)"/>
          <rect x="1546" y="0" width="54" height="900" fill="url(#d25-pillar)"/>
        </svg>

        <!-- Perspective-angled vintage Hindi wall poster on left receding wall -->
        <div class="wall-poster">
          <span class="poster-pin left"></span>
          <span class="poster-pin right"></span>
          <div class="poster-frame">
            <strong class="poster-title">किस्मत का खेल</strong>
            <span class="poster-rule"></span>
            <span class="poster-ornament">◆</span>
          </div>
        </div>

        <!-- Flanking antique oxidized brass wall lanterns mounted in perspective -->
        <div class="brass-lantern lantern-left">
          <span class="lantern-bracket"></span>
          <span class="lantern-cage"><i class="lantern-flame"></i></span>
          <span class="lantern-glow"></span>
        </div>
        <div class="brass-lantern lantern-right">
          <span class="lantern-bracket"></span>
          <span class="lantern-cage"><i class="lantern-flame"></i></span>
          <span class="lantern-glow"></span>
        </div>

        <!-- Slowly rotating antique brass ceiling fan -->
        <div class="ceiling-fan-assembly">
          <div class="fan-rod"></div>
          <div class="fan-rotator">
            <span class="fan-blade b1"></span>
            <span class="fan-blade b2"></span>
            <span class="fan-blade b3"></span>
            <span class="fan-hub"></span>
          </div>
        </div>
      </div>

      <!-- LAYER 2: Central Dealer arched niche & overhead tungsten spotlight -->
      <div class="depth-plane plane-niche">
        <div class="dealer-arch-niche">
          <svg viewBox="0 0 600 640" preserveAspectRatio="none" class="dealer-niche-svg">
            <path d="M24 640 V206 C24 134 92 96 156 72 C210 52 258 24 300 8 C342 24 390 52 444 72 C508 96 576 134 576 206 V640 Z"
                  fill="#0a0706" fill-opacity="0.78" stroke="#533c25" stroke-width="4"/>
            <path d="M46 640 V214 C46 152 108 118 168 95 C218 76 262 50 300 36 C338 50 382 76 432 95 C492 118 554 152 554 214 V640 Z"
                  fill="none" stroke="#8f6c40" stroke-width="1.3" opacity="0.45"/>
          </svg>
          <div class="dealer-niche-halo"></div>
        </div>

        <div class="overhead-lamp">
          <div class="lamp-cord"></div>
          <div class="lamp-shade"></div>
          <div class="lamp-bulb"></div>
          <div class="tungsten-cone"></div>
        </div>
      </div>

      <div class="room-ambient-red"></div>
      <div class="room-vignette"></div>

      <!-- Low-overhead 30 FPS half-res Canvas2D dust & cigarette smoke -->
      <canvas class="atmosphere-canvas" data-el="atmosphere-canvas"></canvas>
    </div>
  `;
}
