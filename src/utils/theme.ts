// ============================================
// THEME — light / dark / system color mode.
// The accent is fixed (brass) and lives in index.css tokens.
// ============================================

export type ColorMode = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'portfolio_color_mode';

function isLightMode(mode: ColorMode): boolean {
  if (mode === 'light') return true;
  if (mode === 'auto') {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: light)').matches
    );
  }
  return false;
}

export function getMode(): ColorMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'auto') return saved;
  } catch {
    /* storage unavailable — fall through to system */
  }
  return 'auto';
}

/** Sets the mode and pushes it onto <html> as `data-mode`. */
export function applyMode(mode: ColorMode): ColorMode {
  document.documentElement.dataset.mode = isLightMode(mode) ? 'light' : 'dark';
  try {
    localStorage.setItem(STORAGE_KEY, mode);
    // Clean up the retired accent picker's saved choice
    localStorage.removeItem('portfolio_accent_theme');
  } catch {
    /* ignore */
  }
  return mode;
}

export function nextMode(): ColorMode {
  const order: ColorMode[] = ['auto', 'light', 'dark'];
  return order[(order.indexOf(getMode()) + 1) % order.length];
}

/** Re-evaluate `data-mode` when the system scheme changes while in auto. */
export function initMode(): void {
  applyMode(getMode());
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
      if (getMode() === 'auto') applyMode('auto');
    });
  }
}
