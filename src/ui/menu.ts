import type {
  GameMode,
  GameState,
  PersonalityId,
  TableSkinId,
  WeaponSkinId,
} from '../types';
import { PERSONALITIES } from '../game/personalities';
import {
  ACHIEVEMENTS,
  PERSONALITY_UNLOCK_XP,
  TABLE_SKINS,
  WEAPON_SKINS,
  getRankInfo,
  isPersonalityUnlocked,
  type PlayerProfile,
} from '../game/progression';
import { getDailyDateKey } from '../game/rng';

export type MenuTab = 'modes' | 'progression' | 'armory';

const MODE_CARDS: readonly {
  id: GameMode;
  title: string;
  desc: string;
  tag: string;
}[] = [
  { id: 'classic', title: 'Classic Mode', desc: 'Standard 1v1 psychological survival.', tag: '1v1' },
  { id: 'endless', title: 'Endless Mode', desc: 'Defeat escalating foes & bosses until you fall.', tag: 'SURVIVAL' },
  { id: 'boss', title: 'Boss Mode', desc: 'Face high-HP Bosses with unique passive abilities.', tag: 'BOSS' },
  { id: 'chaos', title: 'Chaos Mode', desc: 'Room events every round, extra items & wild shells.', tag: 'WILD' },
  { id: 'daily', title: 'Daily Challenge', desc: 'Date-seeded match — same setup for everyone today.', tag: 'SEEDED' },
  { id: 'multiplayer', title: 'Pass & Play', desc: 'Local 2-player duel on one screen.', tag: '2 PLAYERS' },
];

const PERSONALITY_LIST: readonly PersonalityId[] = [
  'gambler',
  'detective',
  'coward',
  'veteran',
  'manipulator',
  'psychopath',
];

export function renderMenuMarkup(): string {
  return `
    <div class="menu-backdrop hidden" data-el="menu-backdrop" role="dialog" aria-modal="true" aria-label="Game Menu">
      <div class="menu-panel">
        <header class="menu-header">
          <div>
            <span class="menu-eyebrow">आख़िरी दाँव</span>
            <h2 class="menu-title">TABLE LEDGER</h2>
          </div>
          <nav class="menu-tabs" role="tablist">
            <button type="button" class="menu-tab is-active" data-menu-tab="modes">MODES</button>
            <button type="button" class="menu-tab" data-menu-tab="progression">PROGRESSION</button>
            <button type="button" class="menu-tab" data-menu-tab="armory">ARMORY</button>
          </nav>
          <button type="button" class="menu-close-btn" data-el="menu-close-btn" aria-label="Close menu">✕</button>
        </header>

        <div class="menu-body" data-el="menu-body"></div>
      </div>
    </div>

    <div class="toast-stack" data-el="toast-stack" aria-live="polite"></div>
  `;
}

export function updateMenuContent(
  root: HTMLElement,
  activeTab: MenuTab,
  state: GameState,
  profile: PlayerProfile,
  selectedPersonality: PersonalityId | 'random',
): void {
  const bodyEl = root.querySelector<HTMLElement>('[data-el="menu-body"]');
  if (!bodyEl) return;

  root.querySelectorAll<HTMLButtonElement>('[data-menu-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.menuTab === activeTab);
  });

  if (activeTab === 'modes') {
    const today = getDailyDateKey();
    const dailyDone = profile.dailyCompletedDate === today;

    const modeGrid = MODE_CARDS.map((card) => {
      const isCurrent = state.mode === card.id;
      const badge = card.id === 'daily' && dailyDone ? 'CLEARED TODAY' : card.tag;
      return `
        <button type="button" class="mode-card ${isCurrent ? 'is-current' : ''}" data-select-mode="${card.id}">
          <span class="mode-tag">${badge}</span>
          <strong>${card.title}</strong>
          <small>${card.desc}</small>
        </button>
      `;
    }).join('');

    const oppCards = [
      `<button type="button" class="opp-chip ${selectedPersonality === 'random' ? 'is-active' : ''}" data-select-opp="random">RANDOM OPPONENT</button>`,
      ...PERSONALITY_LIST.map((id) => {
        const unlocked = isPersonalityUnlocked(profile, id);
        const p = PERSONALITIES[id];
        const req = PERSONALITY_UNLOCK_XP[id];
        return `
          <button
            type="button"
            class="opp-chip ${selectedPersonality === id ? 'is-active' : ''} ${unlocked ? '' : 'is-locked'}"
            data-select-opp="${id}"
            ${unlocked ? '' : 'disabled'}
            title="${unlocked ? p.tagline : `Unlock at ${req} XP`}"
          >
            ${p.name}${unlocked ? '' : ` (${req} XP)`}
          </button>
        `;
      }),
    ].join('');

    bodyEl.innerHTML = `
      <section class="menu-section">
        <h3 class="menu-section-title">SELECT GAME MODE</h3>
        <div class="mode-grid">${modeGrid}</div>
      </section>
      <section class="menu-section">
        <h3 class="menu-section-title">OPPONENT PERSONALITY (CLASSIC / CHAOS)</h3>
        <div class="opp-row">${oppCards}</div>
      </section>
    `;
    return;
  }

  if (activeTab === 'progression') {
    const rank = getRankInfo(profile.xp);

    const missionsHtml = profile.missions
      .map(
        (m) => `
          <div class="mission-row ${m.completed ? 'is-done' : ''}">
            <div class="mission-info">
              <strong>${m.label}</strong>
              <span>+${m.xpReward} XP</span>
            </div>
            <div class="mission-progress">
              <span>${m.progress}/${m.target}</span>
              <div class="mini-bar"><i style="transform:scaleX(${m.progress / m.target})"></i></div>
            </div>
          </div>
        `,
      )
      .join('');

    const achievementsHtml = ACHIEVEMENTS.map((ach) => {
      const unlocked = profile.unlockedAchievements.includes(ach.id);
      const hiddenSecret = ach.secret && !unlocked;
      return `
        <div class="ach-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
          <span class="ach-badge">${unlocked ? 'UNLOCKED' : ach.secret ? 'SECRET' : 'LOCKED'}</span>
          <strong>${hiddenSecret ? '???' : ach.title}</strong>
          <small>${hiddenSecret ? 'Hidden condition — discover through play.' : ach.description}</small>
        </div>
      `;
    }).join('');

    const endingsHtml =
      profile.unlockedEndings.length > 0
        ? profile.unlockedEndings.map((e) => `<span class="ending-chip">${e}</span>`).join('')
        : `<span class="muted-note">No secret endings uncovered yet.</span>`;

    bodyEl.innerHTML = `
      <div class="rank-banner">
        <div class="rank-meta">
          <span class="rank-tier tier-${rank.tier.toLowerCase()}">${rank.tier.toUpperCase()}</span>
          <strong>${profile.xp} XP</strong>
          <small>${rank.nextTier ? `${rank.nextThreshold! - profile.xp} XP to ${rank.nextTier}` : 'Maximum Rank Achieved'}</small>
        </div>
        <div class="rank-stats">
          <span>WINS <strong>${profile.wins}</strong></span>
          <span>STREAK <strong>${profile.currentStreak}</strong> (Best ${profile.bestStreak})</span>
          <span>ENDLESS <strong>Stage ${profile.endlessBestStage}</strong></span>
        </div>
        <div class="mini-bar large"><i style="transform:scaleX(${rank.progressPct / 100})"></i></div>
      </div>

      <section class="menu-section">
        <h3 class="menu-section-title">DAILY MISSIONS (${profile.missionDate})</h3>
        <div class="missions-list">${missionsHtml}</div>
      </section>

      <section class="menu-section">
        <h3 class="menu-section-title">HIDDEN ENDINGS DISCOVERED</h3>
        <div class="endings-row">${endingsHtml}</div>
      </section>

      <section class="menu-section">
        <h3 class="menu-section-title">ACHIEVEMENTS (${profile.unlockedAchievements.length}/${ACHIEVEMENTS.length})</h3>
        <div class="ach-grid">${achievementsHtml}</div>
      </section>
    `;
    return;
  }

  // Armory tab (Weapon & Table Skins)
  const weaponCards = WEAPON_SKINS.map((skin) => {
    const unlocked = skin.isUnlocked(profile);
    const equipped = profile.equippedWeaponSkin === skin.id;
    return `
      <button
        type="button"
        class="skin-card ${equipped ? 'is-equipped' : ''} ${unlocked ? '' : 'is-locked'}"
        data-weapon-skin-pick="${skin.id as WeaponSkinId}"
        ${unlocked ? '' : 'disabled'}
      >
        <span class="skin-swatch weapon-swatch-${skin.id}"></span>
        <strong>${skin.name}</strong>
        <small>${equipped ? 'EQUIPPED' : unlocked ? 'Click to equip' : skin.requirementLabel}</small>
      </button>
    `;
  }).join('');

  const tableCards = TABLE_SKINS.map((skin) => {
    const unlocked = skin.isUnlocked(profile);
    const equipped = profile.equippedTableSkin === skin.id;
    return `
      <button
        type="button"
        class="skin-card ${equipped ? 'is-equipped' : ''} ${unlocked ? '' : 'is-locked'}"
        data-table-skin-pick="${skin.id as TableSkinId}"
        ${unlocked ? '' : 'disabled'}
      >
        <span class="skin-swatch table-swatch-${skin.id}"></span>
        <strong>${skin.name}</strong>
        <small>${equipped ? 'EQUIPPED' : unlocked ? 'Click to equip' : skin.requirementLabel}</small>
      </button>
    `;
  }).join('');

  bodyEl.innerHTML = `
    <section class="menu-section">
      <h3 class="menu-section-title">SHOTGUN SKINS</h3>
      <div class="skin-grid">${weaponCards}</div>
    </section>
    <section class="menu-section">
      <h3 class="menu-section-title">GAMBLING TABLE SKINS</h3>
      <div class="skin-grid">${tableCards}</div>
    </section>
  `;
}

export function pushToast(root: HTMLElement, title: string, detail: string): void {
  const stack = root.querySelector<HTMLElement>('[data-el="toast-stack"]');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.innerHTML = `<strong>${title}</strong><span>${detail}</span>`;
  stack.appendChild(el);
  window.setTimeout(() => {
    el.classList.add('is-leaving');
    window.setTimeout(() => el.remove(), 320);
  }, 4200);
}
