import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  PlatformUiSettings,
  PlatformFontFamily,
  PlatformSoundStyle,
  PlatformReadingTheme,
} from '../types';

export const DEFAULT_PLATFORM_UI_SETTINGS: PlatformUiSettings = {
  fontFamily: 'Cairo',
  fontSizePx: 16.5,
  lineHeight: 1.65,
  clickSoundEnabled: false,
  navigationSoundEnabled: false,
  soundStyle: 'chime',
  soundVolume: 0.45,
  readingTheme: 'warm',
  showIslamicPattern: true,
  animationsEnabled: true,
  smoothScroll: true,
  justifyText: true,
  highlightShariaTexts: true,
  paragraphSpacing: 'balanced',
  defaultAudioSpeed: 1,
};

const FONT_STACKS: Record<PlatformFontFamily, string> = {
  Cairo: "'Cairo', 'Readex Pro', system-ui, -apple-system, sans-serif",
  Amiri: "'Amiri', 'Noto Naskh Arabic', Georgia, serif",
  Tajawal: "'Tajawal', 'Cairo', system-ui, sans-serif",
  'Readex Pro': "'Readex Pro', 'Cairo', system-ui, sans-serif",
  'Noto Naskh Arabic': "'Noto Naskh Arabic', 'Amiri', Georgia, serif",
};

const READING_THEME_BG: Record<PlatformReadingTheme, string> = {
  warm: '#faf8f5',
  parchment: '#f4ecd8',
  crisp: '#ffffff',
};

interface PlatformSettingsContextType {
  settings: PlatformUiSettings;
  updateSettings: (partial: Partial<PlatformUiSettings>) => void;
  resetSettings: () => void;
  playClickSound: () => void;
  playNavigationSound: () => void;
  testSound: (style?: PlatformSoundStyle) => void;
}

const PlatformSettingsContext = createContext<PlatformSettingsContextType | undefined>(undefined);

interface PlatformSettingsProviderProps {
  children: React.ReactNode;
  userId?: string | null;
  platformDefaults?: Partial<PlatformUiSettings>;
}

export const PlatformSettingsProvider: React.FC<PlatformSettingsProviderProps> = ({
  children,
  userId,
  platformDefaults,
}) => {
  const storageKey = `sdi_ui_settings_${userId || 'guest'}`;

  const defaultsSignature = JSON.stringify(platformDefaults || {});

  const computeMergedDefaults = useCallback((): PlatformUiSettings => {
    return {
      ...DEFAULT_PLATFORM_UI_SETTINGS,
      ...(platformDefaults || {}),
    };
  }, [defaultsSignature]);

  const [settings, setSettings] = useState<PlatformUiSettings>(() => {
    const base = {
      ...DEFAULT_PLATFORM_UI_SETTINGS,
      ...(platformDefaults || {}),
    };
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...base, ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return base;
  });

  // Sync when active user changes OR when admin saves updated platformDefaults
  useEffect(() => {
    const base = computeMergedDefaults();
    try {
      const prevDefaultsSig = localStorage.getItem('sdi_last_platform_defaults');
      if (defaultsSignature !== '{}' && prevDefaultsSig !== defaultsSignature) {
        localStorage.setItem('sdi_last_platform_defaults', defaultsSignature);
        // Apply updated platform defaults directly so global changes take immediate effect
        localStorage.setItem(storageKey, JSON.stringify(base));
        setSettings(base);
        return;
      }

      const raw = localStorage.getItem(storageKey);
      if (raw) {
        setSettings({ ...base, ...JSON.parse(raw) });
        return;
      }
    } catch {
      // ignore
    }
    setSettings(base);
  }, [storageKey, defaultsSignature, computeMergedDefaults]);

  // Apply CSS variables & HTML data attributes dynamically
  useEffect(() => {
    const root = document.documentElement;
    const clampedSize = Math.min(22, Math.max(13, Number(settings.fontSizePx) || 16.5));
    const clampedLine = Math.min(2.2, Math.max(1.4, Number(settings.lineHeight) || 1.65));
    const pSpacingMap: Record<string, string> = {
      compact: '0.7rem',
      balanced: '1.15rem',
      wide: '1.8rem',
    };
    const pSpacing = pSpacingMap[settings.paragraphSpacing || 'balanced'] || '1.15rem';

    root.style.fontSize = `${clampedSize}px`;
    root.style.setProperty('--app-font-family', FONT_STACKS[settings.fontFamily] || FONT_STACKS.Cairo);
    root.style.setProperty('--app-line-height', String(clampedLine));
    root.style.setProperty('--app-paragraph-spacing', pSpacing);
    root.style.setProperty('--app-bg-color', READING_THEME_BG[settings.readingTheme] || '#faf8f5');
    root.setAttribute('data-smooth-scroll', settings.smoothScroll ? 'true' : 'false');
    root.setAttribute('data-animations', settings.animationsEnabled ? 'true' : 'false');
    root.setAttribute('data-pattern', settings.showIslamicPattern ? 'true' : 'false');
    root.setAttribute('data-justify-text', settings.justifyText !== false ? 'true' : 'false');
    root.setAttribute('data-highlight-sharia', settings.highlightShariaTexts !== false ? 'true' : 'false');
  }, [settings]);

  // Web Audio API synthesizer (works online & offline without external sound files)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastSoundTsRef = useRef<number>(0);

  const getAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const synthesizeTone = useCallback(
    (kind: 'click' | 'nav', overrideStyle?: PlatformSoundStyle) => {
      const ctx = getAudioContext();
      if (!ctx) return;

      const style = overrideStyle || settings.soundStyle || 'chime';
      const vol = Math.min(1, Math.max(0.05, Number(settings.soundVolume) || 0.45));
      const now = ctx.currentTime;

      try {
        const gain = ctx.createGain();
        gain.connect(ctx.destination);

        if (kind === 'nav') {
          // Gentle two-note browsing sound
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          osc1.type = style === 'wood' ? 'triangle' : 'sine';
          osc2.type = 'sine';

          const f1 = style === 'wood' ? 390 : style === 'pop' ? 480 : 523.25;
          const f2 = style === 'wood' ? 520 : style === 'pop' ? 660 : 659.25;

          osc1.frequency.setValueAtTime(f1, now);
          osc2.frequency.setValueAtTime(f2, now + 0.055);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(vol * 0.14, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

          osc1.connect(gain);
          osc2.connect(gain);
          osc1.start(now);
          osc1.stop(now + 0.08);
          osc2.start(now + 0.05);
          osc2.stop(now + 0.2);
          return;
        }

        const osc = ctx.createOscillator();
        if (style === 'wood') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(640, now);
          osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
          gain.gain.setValueAtTime(vol * 0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.06);
        } else if (style === 'pop') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(760, now + 0.035);
          gain.gain.setValueAtTime(vol * 0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.055);
        } else {
          // Chime (soft crystalline tap)
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.exponentialRampToValueAtTime(1180, now + 0.04);
          gain.gain.setValueAtTime(vol * 0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.085);
        }
      } catch {
        // Ignore audio context errors on restricted browsers
      }
    },
    [getAudioContext, settings.soundStyle, settings.soundVolume]
  );

  const playClickSound = useCallback(() => {
    if (!settings.clickSoundEnabled) return;
    const nowMs = Date.now();
    if (nowMs - lastSoundTsRef.current < 45) return;
    lastSoundTsRef.current = nowMs;
    synthesizeTone('click');
  }, [settings.clickSoundEnabled, synthesizeTone]);

  const playNavigationSound = useCallback(() => {
    if (!settings.navigationSoundEnabled) return;
    const nowMs = Date.now();
    if (nowMs - lastSoundTsRef.current < 65) return;
    lastSoundTsRef.current = nowMs;
    synthesizeTone('nav');
  }, [settings.navigationSoundEnabled, synthesizeTone]);

  const testSound = useCallback(
    (style?: PlatformSoundStyle) => {
      synthesizeTone('click', style);
    },
    [synthesizeTone]
  );

  // Global debounced click sound listener across interactive controls
  useEffect(() => {
    if (!settings.clickSoundEnabled) return;

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, a, select, summary, [role="button"], input[type="checkbox"], input[type="radio"], input[type="range"], .cursor-pointer'
      ) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.hasAttribute('disabled') || interactive.getAttribute('aria-disabled') === 'true') {
        return;
      }
      playClickSound();
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, [settings.clickSoundEnabled, playClickSound]);

  const updateSettings = useCallback((partial: Partial<PlatformUiSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, [storageKey]);

  const resetSettings = useCallback(() => {
    const base = computeMergedDefaults();
    setSettings(base);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [computeMergedDefaults, storageKey]);

  return (
    <PlatformSettingsContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        playClickSound,
        playNavigationSound,
        testSound,
      }}
    >
      {children}
    </PlatformSettingsContext.Provider>
  );
};

export function usePlatformSettings(): PlatformSettingsContextType {
  const ctx = useContext(PlatformSettingsContext);
  if (!ctx) {
    throw new Error('usePlatformSettings must be used within PlatformSettingsProvider');
  }
  return ctx;
}
