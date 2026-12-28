import type { GameState, ItemId } from '../types';
import { ITEM_MANIFEST } from '../assets/manifest';

export function renderInventoryTrayMarkup(): string {
  return `
    <section class="inventory-dock" data-el="inventory-dock" aria-label="Your tray">
      <div class="inventory-frame">
        <div class="inventory-plaque">
          <span class="plaque-hi">सामान</span>
          <strong class="plaque-en" data-el="tray-owner-label">YOUR TRAY</strong>
          <span class="plaque-count" data-el="player-item-count">0 ITEMS</span>
        </div>

        <div class="inventory-compartments" data-el="player-items"></div>

        <div class="inventory-inspector" data-el="item-inspector" aria-live="polite">
          <span class="inspector-name" data-el="inspector-name">SELECT AN ITEM</span>
          <span class="inspector-desc" data-el="inspector-desc">Use an item before firing to gain an advantage.</span>
        </div>
      </div>
    </section>
  `;
}

export function updatePlayerInventory(
  root: HTMLElement,
  state: GameState,
  selectedIndex: number | null,
): void {
  const dockEl = root.querySelector<HTMLElement>('[data-el="inventory-dock"]');
  const slotsEl = root.querySelector<HTMLElement>('[data-el="player-items"]');
  const countEl = root.querySelector<HTMLElement>('[data-el="player-item-count"]');
  const ownerEl = root.querySelector<HTMLElement>('[data-el="tray-owner-label"]');
  if (!slotsEl) return;

  // In Pass & Play, show the active local player's items in the interactive tray
  const showingDealerAsP2 = state.isMultiplayer && state.turn === 'dealer';
  const activeItems = showingDealerAsP2 ? state.dealerItems : state.playerItems;
  const activeHp = showingDealerAsP2 ? state.dealerHp : state.playerHp;
  const canAct = state.phase === 'playing' && (state.turn === 'player' || state.isMultiplayer);

  if (ownerEl) {
    ownerEl.textContent = state.isMultiplayer
      ? showingDealerAsP2
        ? 'PLAYER 2 TRAY'
        : 'PLAYER 1 TRAY'
      : 'YOUR TRAY';
  }

  if (dockEl) {
    dockEl.classList.toggle('is-hidden', state.phase === 'game_over');
    dockEl.classList.toggle('is-interactive', canAct);
  }
  if (countEl) {
    const n = activeItems.length;
    countEl.textContent = `${n} ${n === 1 ? 'ITEM' : 'ITEMS'}`;
  }

  const cacheKey = `${activeItems.join(',')}|${canAct}|${activeHp >= state.maxHp}|${state.disabledItem ?? ''}|${selectedIndex ?? -1}`;
  if (slotsEl.dataset.cacheKey === cacheKey) return;
  slotsEl.dataset.cacheKey = cacheKey;

  if (activeItems.length === 0) {
    slotsEl.innerHTML = `<div class="tray-empty-state">No items remaining — fresh items arrive on reload.</div>`;
    return;
  }

  slotsEl.innerHTML = activeItems
    .map((itemId, index) => {
      const asset = ITEM_MANIFEST[itemId];
      const fullHealthBlock = itemId === 'cigarette' && activeHp >= state.maxHp;
      const roomLocked = state.disabledItem === itemId;
      const disabled = !canAct || fullHealthBlock || roomLocked;
      const isSelected = selectedIndex === index;
      const statusHint = roomLocked
        ? 'LOCKED'
        : fullHealthBlock
          ? 'FULL HP'
          : canAct
            ? 'READY'
            : 'WAIT';

      return `
        <button
          type="button"
          class="item-compartment ${isSelected ? 'is-selected' : ''} ${fullHealthBlock || roomLocked ? 'is-blocked' : ''}"
          data-item-index="${index}"
          data-item-id="${itemId}"
          ${disabled ? 'disabled' : ''}
          aria-label="${asset.name}: ${asset.description}"
        >
          <span class="compartment-status">${statusHint}</span>
          <span class="compartment-artwork">${asset.svg}</span>
          <span class="compartment-label">
            <strong>${asset.name}</strong>
          </span>
        </button>
      `;
    })
    .join('');
}

export function setInspectorItem(root: HTMLElement, itemId: ItemId | null): void {
  const nameEl = root.querySelector<HTMLElement>('[data-el="inspector-name"]');
  const descEl = root.querySelector<HTMLElement>('[data-el="inspector-desc"]');
  if (!nameEl || !descEl) return;

  if (!itemId) {
    nameEl.textContent = 'SELECT AN ITEM';
    descEl.textContent = 'Use an item before firing to gain an advantage.';
    return;
  }

  const asset = ITEM_MANIFEST[itemId];
  nameEl.textContent = asset.name.toUpperCase();
  descEl.textContent = asset.description;
}

export function setInspectorCustom(root: HTMLElement, heading: string, description: string): void {
  const nameEl = root.querySelector<HTMLElement>('[data-el="inspector-name"]');
  const descEl = root.querySelector<HTMLElement>('[data-el="inspector-desc"]');
  if (!nameEl || !descEl) return;
  nameEl.textContent = heading;
  descEl.textContent = description;
}

export function updateDealerStash(root: HTMLElement, state: GameState): void {
  const container = root.querySelector<HTMLElement>('[data-el="dealer-items"]');
  if (!container) return;

  const visibleItems =
    !state.decoderActive && state.fakeDealerItems ? state.fakeDealerItems : state.dealerItems;

  const cacheKey = visibleItems.join(',');
  if (container.dataset.cacheKey === cacheKey) return;
  container.dataset.cacheKey = cacheKey;

  if (visibleItems.length === 0) {
    container.innerHTML = `<span class="dealer-stash-empty">EMPTY</span>`;
    return;
  }

  container.innerHTML = visibleItems
    .map((itemId) => {
      const asset = ITEM_MANIFEST[itemId];
      return `
        <div class="dealer-stash-slot" title="${asset.name}" aria-label="Dealer item: ${asset.name}">
          ${asset.svg}
          <small>${asset.name}</small>
        </div>
      `;
    })
    .join('');
}
