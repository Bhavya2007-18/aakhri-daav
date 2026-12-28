<<<<<<< HEAD
export { ITEM_LABELS, ITEM_MANIFEST, SHELL_ICONS, UI_ICONS, renderShellSvg } from './assets/manifest';
=======
import type { ItemId, Shell } from './types';

// Placeholder visuals — swap these with your own drawings/image paths later!

export const SHELL_ICONS: Record<Shell, string> = {
  live: '🟥',
  blank: '🟦',
};

export const ITEM_LABELS: Record<ItemId, { icon: string; name: string }> = {
  magnifying_glass: { icon: '🔍', name: 'Magnifying Glass' },
  cigarette: { icon: '🚬', name: 'Cigarette' },
  beer: { icon: '🍺', name: 'Beer' },
};
>>>>>>> e71907cea840a63d8360498c546306b8e8ecd0ae
