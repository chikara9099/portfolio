import { useState } from 'react';
import { Monitor, Sun, Moon } from 'lucide-react';
import { getMode, applyMode, nextMode } from '../utils/theme';
import type { ColorMode } from '../utils/theme';
import { playBlip } from '../utils/sound';
import { useRespectfulMotion } from '../motion';
import './ThemeSwitcher.css';

const MODE_META: Record<ColorMode, { label: string; Icon: typeof Sun }> = {
  auto: { label: 'Appearance: system', Icon: Monitor },
  light: { label: 'Appearance: light', Icon: Sun },
  dark: { label: 'Appearance: dark', Icon: Moon },
};

/** One button that cycles system → light → dark. */
export const ThemeSwitcher = () => {
  const [mode, setMode] = useState<ColorMode>(getMode());
  const { reduced } = useRespectfulMotion();
  const { label, Icon } = MODE_META[mode];

  const cycle = () => {
    const next = nextMode();
    if (!reduced) {
      document.documentElement.classList.add('theme-fade');
      window.setTimeout(() => document.documentElement.classList.remove('theme-fade'), 300);
    }
    applyMode(next);
    setMode(next);
    playBlip(1300);
  };

  return (
    <button className="theme-toggle" onClick={cycle} aria-label={label} title={label}>
      <Icon size={16} strokeWidth={1.5} />
    </button>
  );
};
