/**
 * True 2.5D Dimensional Gambling Table (Layer 4) & Grounded Interactive Props (Layer 5).
 * Features carved wooden legs, thick front apron, raised outer bevel rail, recessed playing well,
 * directional contact shadows, and 2.5D foreshortened pump-action shotgun.
 */
export function renderTableAndPropsMarkup(): string {
  return `
    <div class="table-stage" data-el="table-stage">
      <!-- Deep cast shadow under the heavy teak table -->
      <div class="table-floor-shadow" aria-hidden="true"></div>

      <!-- Carved heavy wooden table legs receding into floor darkness -->
      <div class="table-legs" aria-hidden="true">
        <span class="table-leg leg-fl"></span>
        <span class="table-leg leg-fr"></span>
      </div>

      <!-- Solid dimensional front slab & carved brass-trimmed apron -->
      <div class="table-front-apron" aria-hidden="true">
        <span class="apron-top-highlight"></span>
        <span class="apron-brass-trim"></span>
        <span class="apron-panel left"></span>
        <span class="apron-panel center"></span>
        <span class="apron-panel right"></span>
      </div>

      <!-- Perspective aged rosewood tabletop surface -->
      <div class="gambling-table" data-el="gambling-table">
        <!-- Raised outer wooden cushion rail & antique brass corner mounts -->
        <div class="table-outer-bevel" aria-hidden="true"></div>
        <div class="table-brass-corners" aria-hidden="true">
          <span class="corner tl"></span>
          <span class="corner tr"></span>
          <span class="corner bl"></span>
          <span class="corner br"></span>
        </div>

        <!-- Recessed playing well with inlaid brass lines & central wager ring -->
        <div class="table-surface-inlay" aria-hidden="true">
          <div class="table-inner-frame"></div>
          <div class="table-center-ring"></div>
        </div>

        <!-- Overhead tungsten light pool & edge ambient occlusion -->
        <div class="table-light-pool" aria-hidden="true"></div>
        <div class="table-edge-ao" aria-hidden="true"></div>

        <!-- Dealer's hands gripping shadows on the far rim of the table (connects Layer 3 to Layer 4!) -->
        <div class="dealer-table-shadow" aria-hidden="true"></div>

        <!-- LAYER 5: Physical tabletop objects grounded with directional shadows -->
        <aside class="table-dealer-tray" aria-label="Dealer's stash">
          <div class="tray-plate-header">
            <span class="tray-plate-title">DEALER'S STASH</span>
          </div>
          <div class="dealer-item-slots" data-el="dealer-items"></div>
        </aside>

        <div class="ammo-rack-wrap">
          <div class="ammo-rack-label">CHAMBER <span data-el="ammo-count-mini">0</span></div>
          <div class="shell-rack" data-el="shell-rack" aria-label="Shells in chamber"></div>
        </div>

        <div class="ejected-shell-layer" data-el="ejected-shell-layer" aria-hidden="true"></div>

        <!-- Hero 2.5D Multi-Layer Pump-Action Shotgun -->
        <div
          class="weapon-anchor"
          data-el="weapon-anchor"
          data-anim="rest"
          role="button"
          tabindex="0"
          aria-label="Inspect pump-action shotgun on the table"
        >
          <div class="weapon-cast-shadow" aria-hidden="true"></div>
          <div class="weapon-contact-shadow" aria-hidden="true"></div>
          <div class="weapon-muzzle-flash" data-el="muzzle-flash" aria-hidden="true"></div>
          <svg viewBox="0 0 520 120" class="shotgun-svg" aria-hidden="true">
            <defs>
              <linearGradient id="sg-wood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#96613a"/>
                <stop offset="32%" stop-color="#5a341d"/>
                <stop offset="76%" stop-color="#2e180d"/>
                <stop offset="100%" stop-color="#150a05"/>
              </linearGradient>
              <linearGradient id="sg-steel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#8b9294"/>
                <stop offset="16%" stop-color="#484d50"/>
                <stop offset="56%" stop-color="#1d1f21"/>
                <stop offset="100%" stop-color="#0a0b0c"/>
              </linearGradient>
              <linearGradient id="sg-receiver" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#5b6063"/>
                <stop offset="48%" stop-color="#27292c"/>
                <stop offset="100%" stop-color="#0f1012"/>
              </linearGradient>
              <linearGradient id="sg-brass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ebd093"/>
                <stop offset="100%" stop-color="#6b4e23"/>
              </linearGradient>
            </defs>

            <!-- Buttstock & walnut grip -->
            <path d="M16 44 L118 39 L156 54 L145 78 L98 72 L24 94 C15 92 12 60 16 44 Z"
                  fill="url(#sg-wood)" stroke="#140b06" stroke-width="2.2"/>
            <path d="M12 45 C15 44 19 44 21 45 L26 93 C21 95 16 94 14 90 C10 76 10 58 12 45 Z"
                  fill="#181513" stroke="#0c0a09" stroke-width="1.6"/>
            <path d="M28 56 Q72 52 118 53 M26 70 Q76 62 122 63" fill="none" stroke="#b58054" stroke-width="1.2" opacity="0.36"/>

            <!-- Receiver, ejection port & trigger guard -->
            <path d="M150 38 H248 L254 58 L244 74 H158 L148 56 Z"
                  fill="url(#sg-receiver)" stroke="#0d0e10" stroke-width="2"/>
            <line x1="154" y1="40.5" x2="245" y2="40.5" stroke="#bcc2c4" stroke-width="1.1" opacity="0.34"/>
            <rect x="184" y="42" width="44" height="11" rx="2" fill="#0b0c0d" stroke="#646a6d" stroke-width="1"/>
            <rect x="192" y="45" width="22" height="5" rx="1" fill="url(#sg-brass)" opacity="0.75"/>
            <path d="M156 72 C158 92 186 92 192 73" fill="none" stroke="#303234" stroke-width="3.2"/>
            <path d="M174 72 C173 79 170 83 166 84" fill="none" stroke="url(#sg-brass)" stroke-width="2.4" stroke-linecap="round"/>

            <!-- Blued steel barrel & brass bead sight -->
            <rect x="248" y="37" width="256" height="14" rx="2" fill="url(#sg-steel)" stroke="#0b0c0d" stroke-width="1.8"/>
            <line x1="252" y1="40" x2="498" y2="40" stroke="#d0d6d8" stroke-width="1.2" opacity="0.4"/>
            <circle cx="497" cy="34.5" r="2.8" fill="url(#sg-brass)" stroke="#24190a" stroke-width="0.8"/>

            <!-- Under-barrel magazine tube -->
            <rect x="248" y="53" width="206" height="11" rx="2" fill="url(#sg-steel)" stroke="#0b0c0d" stroke-width="1.6"/>
            <rect x="446" y="51" width="12" height="15" rx="2" fill="url(#sg-brass)" stroke="#1b140a" stroke-width="1"/>

            <!-- Ribbed wooden pump forend -->
            <g class="shotgun-pump-group" data-el="shotgun-pump">
              <rect x="292" y="51" width="118" height="22" rx="5" fill="url(#sg-wood)" stroke="#140b06" stroke-width="2"/>
              <path d="M306 53 V71 M316 53 V71 M326 53 V71 M336 53 V71 M346 53 V71 M356 53 V71 M366 53 V71 M376 53 V71 M386 53 V71 M396 53 V71"
                    stroke="#241309" stroke-width="2.2" opacity="0.72"/>
              <line x1="298" y1="54" x2="404" y2="54" stroke="#bc875b" stroke-width="1.2" opacity="0.35"/>
            </g>

            <circle cx="166" cy="54" r="2.2" fill="url(#sg-brass)"/>
            <circle cx="234" cy="62" r="2.2" fill="url(#sg-brass)"/>
          </svg>
        </div>

        <!-- Magnifying Glass / X-Ray Verdict Seal -->
        <div class="verdict-seal hidden" data-el="verdict-seal" role="status" aria-live="polite">
          <span class="verdict-ring"></span>
          <span class="verdict-kicker">NEXT SHELL</span>
          <strong class="verdict-value" data-el="verdict-value">LIVE</strong>
        </div>

        <!-- Right tabletop storytelling props grounded with directional shadows -->
        <div class="table-props-right" aria-hidden="true">
          <div class="token-cluster">
            <span class="gambling-token brass t1"></span>
            <span class="gambling-token ivory t2"></span>
            <span class="gambling-token crimson t3"></span>
          </div>

          <div class="vintage-matchbox">
            <span class="matchbox-strip"></span>
            <span class="matchbox-mark">◆</span>
          </div>

          <div class="brass-ashtray">
            <span class="ashtray-bowl"></span>
            <span class="ashtray-cig">
              <i class="ashtray-ember"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  `;
}
