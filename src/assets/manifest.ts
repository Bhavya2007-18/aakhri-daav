import type { ItemId, Shell } from '../types';

export interface ItemAssetEntry {
  id: ItemId;
  name: string;
  hindiName: string;
  description: string;
  svg: string;
}

/**
 * Centralized asset manifest for AAKHRI DAAV (आख़िरी दाँव).
 * Covers all 9 gameplay items, 6 shell types, and antique brass UI icons.
 */
export const ITEM_MANIFEST: Record<ItemId, ItemAssetEntry> = {
  magnifying_glass: {
    id: 'magnifying_glass',
    name: 'Magnifying Glass',
    hindiName: 'आवर्धक लेंस',
    description: 'Inspect the next chambered shell before pulling the trigger.',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <defs>
          <radialGradient id="mg-lens" cx="38%" cy="34%" r="62%">
            <stop offset="0%" stop-color="#e9dec7" stop-opacity="0.52"/>
            <stop offset="55%" stop-color="#6c8085" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#1b2022" stop-opacity="0.72"/>
          </radialGradient>
          <linearGradient id="mg-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#d7b476"/>
            <stop offset="48%" stop-color="#8b6838"/>
            <stop offset="100%" stop-color="#443018"/>
          </linearGradient>
          <linearGradient id="mg-wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#694228"/>
            <stop offset="100%" stop-color="#1d100a"/>
          </linearGradient>
        </defs>
        <ellipse cx="34" cy="56" rx="19" ry="4" fill="#000" opacity="0.45"/>
        <path d="M39 38 L55 54 C57 56 54 59 51 57 L35 41 Z" fill="url(#mg-wood)" stroke="#1b0f08" stroke-width="1.5"/>
        <path d="M36 35 L42 41 L39 44 L33 38 Z" fill="url(#mg-brass)"/>
        <circle cx="26" cy="25" r="16.5" fill="url(#mg-lens)" stroke="url(#mg-brass)" stroke-width="4.2"/>
        <path d="M18 19 C21 15 27 14 31 16" fill="none" stroke="#f2e6cf" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      </svg>
    `,
  },
  cigarette: {
    id: 'cigarette',
    name: 'Cigarette',
    hindiName: 'सिगरेट',
    description: 'Steady your nerves and restore 1 health (up to max health).',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <defs>
          <linearGradient id="cig-paper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e5dac5"/>
            <stop offset="100%" stop-color="#877862"/>
          </linearGradient>
          <radialGradient id="cig-ember" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffd089"/>
            <stop offset="55%" stop-color="#c93e1e"/>
            <stop offset="100%" stop-color="#3c150e"/>
          </radialGradient>
        </defs>
        <ellipse cx="32" cy="54" rx="22" ry="4" fill="#000" opacity="0.45"/>
        <path d="M47 26 C49 20 44 16 48 10 C51 6 55 7 53 3" fill="none" stroke="#d5ccc0" stroke-width="2" stroke-linecap="round" opacity="0.38"/>
        <g transform="rotate(-22 32 36)">
          <rect x="10" y="31" width="13" height="8" rx="1.2" fill="#9c6230" stroke="#3c2310" stroke-width="1"/>
          <rect x="23" y="31" width="27" height="8" fill="url(#cig-paper)" stroke="#5b4e3d" stroke-width="1"/>
          <rect x="49" y="31" width="5" height="8" rx="1" fill="url(#cig-ember)"/>
        </g>
      </svg>
    `,
  },
  beer: {
    id: 'beer',
    name: 'Country Liquor',
    hindiName: 'शराब',
    description: 'Rack the shotgun and eject the current shell without firing.',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <defs>
          <linearGradient id="beer-glass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#2b170c"/>
            <stop offset="40%" stop-color="#7c471f"/>
            <stop offset="100%" stop-color="#190d07"/>
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="57" rx="14" ry="4" fill="#000" opacity="0.5"/>
        <path d="M28 9 H36 L36.5 19 C36.5 23 43 26 43 32 V52 C43 55 40 56 32 56 C24 56 21 55 21 52 V32 C21 26 27.5 23 27.5 19 Z"
              fill="url(#beer-glass)" stroke="#1a0f08" stroke-width="1.6"/>
        <rect x="27" y="7" width="10" height="4" rx="1" fill="#c29b59" stroke="#2f2110" stroke-width="1"/>
        <rect x="23" y="33" width="18" height="14" rx="1" fill="#cbb994" stroke="#5c4932" stroke-width="1"/>
        <line x1="25.5" y1="38" x2="38.5" y2="38" stroke="#6c2a1e" stroke-width="2"/>
        <line x1="27" y1="43" x2="37" y2="43" stroke="#3c2f24" stroke-width="1.2"/>
      </svg>
    `,
  },
  xray: {
    id: 'xray',
    name: 'X-Ray Plate',
    hindiName: 'एक्स-रे',
    description: 'Scan the breech to reveal the exact type of the next shell.',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <rect x="12" y="10" width="40" height="44" rx="3" fill="#131e21" stroke="#769ba1" stroke-width="2"/>
        <rect x="16" y="14" width="32" height="36" fill="#0a1114" stroke="#426168" stroke-width="1"/>
        <rect x="27" y="20" width="10" height="22" rx="2" fill="#82b8c2" opacity="0.72"/>
        <rect x="26" y="38" width="12" height="6" rx="1" fill="#d4b372"/>
        <line x1="16" y1="31" x2="48" y2="31" stroke="#a6dce6" stroke-width="1.4" stroke-dasharray="3 2" opacity="0.65"/>
      </svg>
    `,
  },
  jammer: {
    id: 'jammer',
    name: 'Signal Jammer',
    hindiName: 'जैमर',
    description: 'Force your opponent to skip their next turn.',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <line x1="24" y1="8" x2="24" y2="24" stroke="#a8a196" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="24" cy="8" r="2.5" fill="#cf4234"/>
        <rect x="16" y="22" width="32" height="32" rx="3" fill="#232426" stroke="#7b6036" stroke-width="2"/>
        <rect x="21" y="28" width="22" height="10" rx="1" fill="#121314" stroke="#474a4d"/>
        <circle cx="26" cy="45" r="2.5" fill="#cf4234"/>
        <circle cx="38" cy="45" r="2.5" fill="#cca866"/>
      </svg>
    `,
  },
  adrenaline: {
    id: 'adrenaline',
    name: 'Adrenaline',
    hindiName: 'एड्रेनालिन',
    description: 'Take an immediate extra turn after your next shot.',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <g transform="rotate(-35 32 32)">
          <rect x="27" y="10" width="10" height="6" rx="1" fill="#b89858"/>
          <line x1="32" y1="16" x2="32" y2="22" stroke="#9ea4a6" stroke-width="3"/>
          <rect x="25" y="22" width="14" height="24" rx="2" fill="#232b2d" stroke="#859ea3" stroke-width="1.6"/>
          <rect x="27" y="28" width="10" height="16" fill="#c94032" opacity="0.85"/>
          <line x1="32" y1="46" x2="32" y2="57" stroke="#c8cdd0" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </svg>
    `,
  },
  shield: {
    id: 'shield',
    name: 'Brass Shield',
    hindiName: 'कवच',
    description: 'Absorb the next incoming damaging hit.',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <defs>
          <linearGradient id="shd-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#dfbf7e"/>
            <stop offset="55%" stop-color="#7c5d2f"/>
            <stop offset="100%" stop-color="#382811"/>
          </linearGradient>
        </defs>
        <path d="M32 8 L50 16 V32 C50 44 41 52 32 56 C23 52 14 44 14 32 V16 Z"
              fill="#1d1814" stroke="url(#shd-brass)" stroke-width="3"/>
        <path d="M32 14 L44 20 V31 C44 40 37.5 46 32 49 C26.5 46 20 40 20 31 V20 Z"
              fill="none" stroke="#cca866" stroke-width="1.2" opacity="0.55"/>
        <circle cx="32" cy="31" r="4.5" fill="url(#shd-brass)"/>
      </svg>
    `,
  },
  decoder: {
    id: 'decoder',
    name: 'Ledger Decoder',
    hindiName: 'डिकोडर',
    description: "Expose the Dealer's real stash and pierce any fake items.",
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="20" fill="#181411" stroke="#cca866" stroke-width="2.6"/>
        <circle cx="32" cy="32" r="14" fill="none" stroke="#7b6036" stroke-width="1.4" stroke-dasharray="4 3"/>
        <circle cx="32" cy="32" r="7" fill="#2c2217" stroke="#cca866" stroke-width="1.4"/>
        <line x1="32" y1="12" x2="32" y2="20" stroke="#e0be7c" stroke-width="2"/>
        <line x1="32" y1="44" x2="32" y2="52" stroke="#e0be7c" stroke-width="2"/>
      </svg>
    `,
  },
  reversal: {
    id: 'reversal',
    name: 'Turn Reversal',
    hindiName: 'पलटवार',
    description: 'Reverse turn order and pass the active turn immediately.',
    svg: `
      <svg viewBox="0 0 64 64" class="asset-svg item-svg" aria-hidden="true">
        <path d="M18 24 H44 L37 17 M44 24 L37 31" fill="none" stroke="#cca866" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M46 40 H20 L27 33 M20 40 L27 47" fill="none" stroke="#cf4234" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `,
  },
};

/** High-detail shotgun shell SVG templates for all 6 shell types + unknown/spent. */
export function renderShellSvg(kind: Shell | 'unknown' | 'spent'): string {
  const hullColors: Record<Shell | 'unknown' | 'spent', [string, string, string]> = {
    live: ['#4c1210', '#a92a22', '#310b09'],
    blank: ['#1e333a', '#577a84', '#162429'],
    double: ['#59100a', '#df4f26', '#380906'],
    poison: ['#1a3619', '#4f8f46', '#10210f'],
    delayed: ['#473411', '#c79434', '#291c08'],
    mystery: ['#2d2038', '#70518a', '#191120'],
    unknown: ['#3a2f22', '#7a664b', '#231b13'],
    spent: ['#2b2621', '#51473d', '#191613'],
  };
  const [c1, c2, c3] = hullColors[kind];
  const gradId = `sh-${kind}`;
  return `
    <svg viewBox="0 0 22 58" class="shell-svg shell-${kind}" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="44%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <linearGradient id="sh-brass-${kind}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#694d23"/>
          <stop offset="42%" stop-color="#d9bc7a"/>
          <stop offset="100%" stop-color="#4e3717"/>
        </linearGradient>
      </defs>
      <rect x="3" y="4" width="16" height="38" rx="3" fill="url(#${gradId})" stroke="#17120e" stroke-width="1.2"/>
      <line x1="7" y1="8" x2="7" y2="39" stroke="#fff" stroke-opacity="0.18" stroke-width="1.4"/>
      <rect x="2.5" y="40" width="17" height="12" rx="1" fill="url(#sh-brass-${kind})" stroke="#1d140a" stroke-width="1.1"/>
      <rect x="1.5" y="51" width="19" height="4" rx="1.2" fill="url(#sh-brass-${kind})" stroke="#1d140a" stroke-width="1"/>
      <line x1="3.5" y1="45" x2="18.5" y2="45" stroke="#453014" stroke-width="0.9"/>
    </svg>
  `;
}

/** Custom antique brass UI icons (no system emojis). */
export const UI_ICONS = {
  vitalityFilled: `
    <svg viewBox="0 0 24 24" class="ui-icon vitality-icon filled" aria-hidden="true">
      <path d="M12 20.5 C12 20.5 4 15.2 4 9.2 C4 6.1 6.4 4 9.1 4 C10.7 4 11.7 4.9 12 5.9 C12.3 4.9 13.3 4 14.9 4 C17.6 4 20 6.1 20 9.2 C20 15.2 12 20.5 12 20.5 Z"
            fill="currentColor" stroke="#24120f" stroke-width="1.4"/>
      <path d="M7.5 8.2 C7.8 6.8 9.1 6.2 10.2 6.6" fill="none" stroke="#f6d6c3" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
    </svg>
  `,
  vitalityEmpty: `
    <svg viewBox="0 0 24 24" class="ui-icon vitality-icon empty" aria-hidden="true">
      <path d="M12 20.5 C12 20.5 4 15.2 4 9.2 C4 6.1 6.4 4 9.1 4 C10.7 4 11.7 4.9 12 5.9 C12.3 4.9 13.3 4 14.9 4 C17.6 4 20 6.1 20 9.2 C20 15.2 12 20.5 12 20.5 Z"
            fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.5 1.8" opacity="0.45"/>
    </svg>
  `,
  aimDealer: `
    <svg viewBox="0 0 28 28" class="ui-icon" aria-hidden="true">
      <circle cx="14" cy="14" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="14" cy="14" r="3" fill="currentColor"/>
      <path d="M14 2 V7 M14 21 V26 M2 14 H7 M21 14 H26" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `,
  aimSelf: `
    <svg viewBox="0 0 28 28" class="ui-icon" aria-hidden="true">
      <circle cx="14" cy="14" r="9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 2.5"/>
      <path d="M14 8 V17 M10.5 13.5 L14 17.5 L17.5 13.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="9" y1="21" x2="19" y2="21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `,
  soundOn: `
    <svg viewBox="0 0 24 24" class="ui-icon" aria-hidden="true">
      <path d="M4 9.5 H8.5 L14 5 V19 L8.5 14.5 H4 Z" fill="currentColor"/>
      <path d="M17 8.5 C18.8 10.3 18.8 13.7 17 15.5 M19.5 6 C22.4 9.2 22.4 14.8 19.5 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    </svg>
  `,
  soundOff: `
    <svg viewBox="0 0 24 24" class="ui-icon" aria-hidden="true">
      <path d="M4 9.5 H8.5 L14 5 V19 L8.5 14.5 H4 Z" fill="currentColor" opacity="0.6"/>
      <path d="M17 9 L22 15 M22 9 L17 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `,
  playerCrest: `
    <svg viewBox="0 0 24 24" class="ui-icon" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.6" fill="currentColor"/>
      <path d="M5.5 20 C6.2 15.6 8.8 13.5 12 13.5 C15.2 13.5 17.8 15.6 18.5 20" fill="currentColor"/>
    </svg>
  `,
  dealerCrest: `
    <svg viewBox="0 0 24 24" class="ui-icon" aria-hidden="true">
      <path d="M6 10 C6 6 9 4 12 4 C15 4 18 6 18 10 C18 14.5 15.5 18.5 12 20 C8.5 18.5 6 14.5 6 10 Z" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <path d="M8.5 10.5 L10.8 11.2 M15.5 10.5 L13.2 11.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M9.5 15 C11 14 13 14 14.5 15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `,
};

export const SHELL_ICONS: Record<Shell, string> = {
  live: 'LIVE',
  blank: 'BLANK',
  double: 'DOUBLE',
  poison: 'POISON',
  delayed: 'DELAYED',
  mystery: 'MYSTERY',
};

export const ITEM_LABELS: Record<ItemId, { icon: string; name: string }> = {
  magnifying_glass: { icon: ITEM_MANIFEST.magnifying_glass.svg, name: ITEM_MANIFEST.magnifying_glass.name },
  cigarette: { icon: ITEM_MANIFEST.cigarette.svg, name: ITEM_MANIFEST.cigarette.name },
  beer: { icon: ITEM_MANIFEST.beer.svg, name: ITEM_MANIFEST.beer.name },
  xray: { icon: ITEM_MANIFEST.xray.svg, name: ITEM_MANIFEST.xray.name },
  jammer: { icon: ITEM_MANIFEST.jammer.svg, name: ITEM_MANIFEST.jammer.name },
  adrenaline: { icon: ITEM_MANIFEST.adrenaline.svg, name: ITEM_MANIFEST.adrenaline.name },
  shield: { icon: ITEM_MANIFEST.shield.svg, name: ITEM_MANIFEST.shield.name },
  decoder: { icon: ITEM_MANIFEST.decoder.svg, name: ITEM_MANIFEST.decoder.name },
  reversal: { icon: ITEM_MANIFEST.reversal.svg, name: ITEM_MANIFEST.reversal.name },
};
