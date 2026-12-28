/**
 * LAYER 3: Original Indian underground gambling dealer ("The Dealer") rendered as a
 * multi-layered chiaroscuro SVG rig with soft contact shadow, ambient occlusion,
 * natural breathing, blinking, gaze tracking, and game-state emotional expressions.
 */
export function renderDealerRigMarkup(): string {
  return `
    <div class="dealer-rig" data-mood="idle" data-gaze="player" data-blink="open">
      <div class="dealer-rim-light" aria-hidden="true"></div>
      <div class="dealer-contact-ao" aria-hidden="true"></div>
      <svg viewBox="0 0 280 265" class="dealer-svg" role="img" aria-label="The Dealer sitting across the gambling table">
        <defs>
          <!-- Warm overhead tungsten key light on weathered skin -->
          <radialGradient id="dl-skin" cx="50%" cy="25%" r="66%">
            <stop offset="0%" stop-color="#d49e72"/>
            <stop offset="44%" stop-color="#925f3f"/>
            <stop offset="80%" stop-color="#4e2e1e"/>
            <stop offset="100%" stop-color="#20110b"/>
          </radialGradient>
          <radialGradient id="dl-skin-shadow" cx="50%" cy="62%" r="58%">
            <stop offset="0%" stop-color="#5d3824"/>
            <stop offset="100%" stop-color="#170d08"/>
          </radialGradient>
          <!-- Dark charcoal bandhgala coat & woven crimson-brown shawl -->
          <linearGradient id="dl-coat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#302721"/>
            <stop offset="42%" stop-color="#191412"/>
            <stop offset="100%" stop-color="#090706"/>
          </linearGradient>
          <linearGradient id="dl-shawl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#56281e"/>
            <stop offset="54%" stop-color="#2d130e"/>
            <stop offset="100%" stop-color="#120806"/>
          </linearGradient>
          <linearGradient id="dl-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#dfc07d"/>
            <stop offset="100%" stop-color="#5d421c"/>
          </linearGradient>
          <linearGradient id="dl-hair" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2b2521"/>
            <stop offset="60%" stop-color="#120f0e"/>
            <stop offset="100%" stop-color="#070605"/>
          </linearGradient>
          <linearGradient id="dl-shoulder-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e5b072" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="#e5b072" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <!-- Back silhouette & shoulders with warm top key-light rim -->
        <g class="dealer-torso">
          <path d="M28 265 C32 204 62 178 106 170 L174 170 C218 178 248 204 252 265 Z"
                fill="url(#dl-coat)" stroke="#3e3128" stroke-width="1.4"/>
          <path d="M52 202 C68 182 90 174 108 171 L172 171 C190 174 212 182 228 202"
                fill="none" stroke="url(#dl-shoulder-rim)" stroke-width="2.2" stroke-linecap="round"/>

          <!-- Draped haveli shawl over left shoulder -->
          <path d="M52 265 C58 214 78 184 114 172 L134 175 C114 205 104 235 98 265 Z" fill="url(#dl-shawl)" opacity="0.94"/>
          <path d="M68 265 C74 222 90 192 118 176" fill="none" stroke="#997340" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.52"/>

          <!-- Bandhgala collar with antique brass buttons -->
          <path d="M111 168 Q140 183 169 168 L174 190 Q140 206 106 190 Z" fill="#1b1512" stroke="#5b462f" stroke-width="1.4"/>
          <line x1="140" y1="196" x2="140" y2="262" stroke="#2d231c" stroke-width="2"/>
          <circle cx="140" cy="206" r="3.4" fill="url(#dl-brass)" stroke="#1b1208" stroke-width="0.8"/>
          <circle cx="140" cy="224" r="3.4" fill="url(#dl-brass)" stroke="#1b1208" stroke-width="0.8"/>
          <circle cx="140" cy="242" r="3.4" fill="url(#dl-brass)" stroke="#1b1208" stroke-width="0.8"/>

          <!-- Neck & deep collar ambient occlusion -->
          <path d="M118 145 H162 L166 176 Q140 190 114 176 Z" fill="url(#dl-skin-shadow)"/>
          <path d="M120 150 Q140 167 160 150 L157 170 Q140 179 123 170 Z" fill="#090504" opacity="0.7"/>
        </g>

        <!-- Independently articulated head -->
        <g class="dealer-head">
          <path d="M88 94 C79 94 78 118 89 122 Z" fill="#6b422b" stroke="#29160d" stroke-width="1.2"/>
          <path d="M192 94 C201 94 202 118 191 122 Z" fill="#5b3622" stroke="#29160d" stroke-width="1.2"/>

          <!-- Cranium & angular weathered jaw -->
          <path d="M90 88 C90 42 114 26 140 26 C166 26 190 42 190 88 C190 124 176 154 140 162 C104 154 90 124 90 88 Z"
                fill="url(#dl-skin)" stroke="#23140d" stroke-width="1.6"/>

          <!-- Swept-back salt-and-pepper hair with subtle top rim -->
          <path d="M87 90 C84 52 103 20 140 19 C177 20 196 52 193 90 C189 69 178 52 162 47 C150 43 130 43 118 47 C102 52 91 69 87 90 Z"
                fill="url(#dl-hair)"/>
          <path d="M104 34 C122 24 158 24 176 34" fill="none" stroke="#99836a" stroke-width="1.4" opacity="0.38"/>
          <path d="M104 42 C118 32 134 30 148 33" fill="none" stroke="#756b62" stroke-width="1.5" opacity="0.45"/>

          <!-- Forehead creases & subtle tilak mark -->
          <path d="M115 64 Q140 60 165 64" fill="none" stroke="#472818" stroke-width="1.2" opacity="0.55"/>
          <path d="M122 71 Q140 68 158 71" fill="none" stroke="#472818" stroke-width="1" opacity="0.45"/>
          <path d="M140 61 L142.2 73 L140 75 L137.8 73 Z" fill="#812218" opacity="0.72"/>

          <!-- Deep sunken orbital shadows -->
          <ellipse cx="117" cy="95" rx="19" ry="11" fill="#160b07" opacity="0.72"/>
          <ellipse cx="163" cy="95" rx="19" ry="11" fill="#160b07" opacity="0.72"/>

          <!-- Eyes + tracking pupils + blinking eyelids -->
          <g class="dealer-eyes">
            <path d="M104 95 Q117 88 130 95 Q117 101 104 95 Z" fill="#dbd0be"/>
            <g class="dealer-pupils">
              <circle cx="117" cy="95" r="4.6" fill="#21140d"/>
              <circle cx="117" cy="95" r="2.2" fill="#070504"/>
              <circle cx="115.5" cy="93.5" r="1.3" fill="#f7e4c4" opacity="0.9"/>
            </g>
            <path d="M150 95 Q163 88 176 95 Q163 101 150 95 Z" fill="#dbd0be"/>
            <g class="dealer-pupils">
              <circle cx="163" cy="95" r="4.6" fill="#21140d"/>
              <circle cx="163" cy="95" r="2.2" fill="#070504"/>
              <circle cx="161.5" cy="93.5" r="1.3" fill="#f7e4c4" opacity="0.9"/>
            </g>

            <path class="dealer-eyelid eyelid-left" d="M102 95 Q117 85 132 95 L132 84 L102 84 Z" fill="#5e3924"/>
            <path class="dealer-eyelid eyelid-right" d="M148 95 Q163 85 178 95 L178 84 L148 84 Z" fill="#5e3924"/>
          </g>

          <!-- Expressive eyebrows -->
          <g class="dealer-brows">
            <path class="brow brow-left" d="M101 84 Q116 78 132 83" fill="none" stroke="#181210" stroke-width="3.6" stroke-linecap="round"/>
            <path class="brow brow-right" d="M148 83 Q164 78 179 84" fill="none" stroke="#181210" stroke-width="3.6" stroke-linecap="round"/>
          </g>

          <!-- Nose bridge & shadow -->
          <path d="M140 86 L136 113 Q140 118 145 113 L142 86" fill="#633c26" opacity="0.56"/>
          <path d="M133 114 Q140 120 147 114" fill="none" stroke="#2c170d" stroke-width="1.8" stroke-linecap="round"/>

          <!-- Cheekbones -->
          <path d="M101 108 Q106 122 117 132" fill="none" stroke="#361e12" stroke-width="1.3" opacity="0.52"/>
          <path d="M179 108 Q174 122 163 132" fill="none" stroke="#361e12" stroke-width="1.3" opacity="0.52"/>

          <!-- Trimmed dark beard & moustache -->
          <path d="M97 120 C100 148 118 164 140 165 C162 164 180 148 183 120 C176 136 160 149 140 150 C120 149 104 136 97 120 Z"
                fill="#171210" opacity="0.84"/>
          <path d="M112 128 C122 120 134 121 140 125 C146 121 158 120 168 128 C159 131 148 129 140 129 C132 129 121 131 112 128 Z"
                fill="#130f0d"/>
          <path d="M122 153 Q140 157 158 153" fill="none" stroke="#635a53" stroke-width="1" opacity="0.42"/>

          <!-- Expression-driven mouth -->
          <g class="dealer-mouth">
            <path class="mouth-neutral" d="M126 135 Q140 137 154 135" fill="none" stroke="#381d14" stroke-width="2.2" stroke-linecap="round"/>
            <path class="mouth-smile" d="M123 134 Q140 144 157 132" fill="none" stroke="#d5c6ac" stroke-width="2" stroke-linecap="round"/>
            <path class="mouth-scowl" d="M125 138 Q140 130 155 138" fill="none" stroke="#2c140e" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse class="mouth-shock" cx="140" cy="137" rx="8" ry="6" fill="#180907" stroke="#52261a" stroke-width="1.5"/>
          </g>
        </g>

        <!-- Foreground resting hands with antique brass ring -->
        <g class="dealer-hands">
          <g class="dealer-hand-left">
            <path d="M48 250 C48 234 62 228 74 234 L82 252 C74 260 54 260 48 250 Z" fill="url(#dl-skin-shadow)" stroke="#1b0f0a" stroke-width="1.3"/>
            <circle cx="67" cy="242" r="2.8" fill="url(#dl-brass)"/>
          </g>
          <g class="dealer-hand-right">
            <path d="M232 250 C232 234 218 228 206 234 L198 252 C206 260 226 260 232 250 Z" fill="url(#dl-skin-shadow)" stroke="#1b0f0a" stroke-width="1.3"/>
          </g>
        </g>
      </svg>
      <div class="dealer-mood-tag" data-el="dealer-mood-tag">THE GAMBLER • WATCHING YOU</div>
      <div class="dealer-speech" data-el="dealer-speech">
        <p class="dealer-dialogue" data-el="dealer-dialogue"></p>
        <p class="dealer-bluff hidden" data-el="dealer-bluff"></p>
      </div>
    </div>
  `;
}
