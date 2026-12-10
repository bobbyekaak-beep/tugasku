/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { KEYS, readJSON, writeJSON } from '../lib/storage';
import { defaultSettings, type Settings } from '../lib/types';

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => ({
    ...defaultSettings,
    ...readJSON<Partial<Settings>>(KEYS.settings, {}),
  }));

  useEffect(() => {
    writeJSON(KEYS.settings, settings);
    const root = document.documentElement;
    root.dataset.motion = settings.ambientMotion ? 'on' : 'off';
    root.dataset.glow = settings.glow;

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark =
        settings.theme === 'gelap' || (settings.theme === 'sistem' && !!mq?.matches);
      root.dataset.theme = settings.theme === 'putih' ? 'white' : dark ? 'dark' : 'light';
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content',
          dark ? '#0b1030' : settings.theme === 'putih' ? '#ffffff' : '#e8eeff',
        );
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [settings]);

  const update = useCallback<Ctx['update']>(
    (patch) => setSettings((s) => ({ ...s, ...patch })),
    [],
  );
  const value = useMemo<Ctx>(() => ({ settings, update }), [settings, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const c = useContext(SettingsContext);
  if (!c) throw new Error('useSettings harus di dalam SettingsProvider');
  return c;
}
