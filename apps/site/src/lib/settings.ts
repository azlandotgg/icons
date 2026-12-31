import { useCallback, useMemo, useSyncExternalStore } from 'react';

export type Mode = 'both' | 'outline' | 'filled';
export type Format = 'react' | 'vue';
export type Background = 'light' | 'dark';

export interface Settings {
  mode: Mode;
  showNames: boolean;
  showTooltips: boolean;
  size: number;
  strokeWidth: number;
  /** Hex color, or `null` for the library default. */
  color: string | null;
  accent: string | null;
  dim: number;
  format: Format;
}

export const DIM_RANGE = { min: 0, max: 0.6, step: 0.05 } as const;

export const DEFAULTS: Settings = {
  mode: 'outline',
  showNames: false,
  showTooltips: true,
  size: 20,
  strokeWidth: 1.5,
  color: null,
  accent: null,
  dim: 0.35,
  format: 'react',
};

const KEY = 'azlan-icons:settings';
const MODES: readonly Mode[] = ['both', 'outline', 'filled'];
const FORMATS: readonly Format[] = ['react', 'vue'];

const listeners = new Set<() => void>();
/** Keeps settings for the session when storage is unavailable (private mode, blocked cookies). */
let memory: string | null = null;

function read(): string | null {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;

const inRange = (value: unknown, min: number, max: number, fallback: number): number =>
  typeof value === 'number' && value >= min && value <= max ? value : fallback;

const hexOrNull = (value: unknown): string | null =>
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : null;

/** Anything missing or invalid falls back to the default, so a stale or edited value can't break the page. */
function parse(raw: string | null): Settings {
  if (!raw) return DEFAULTS;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    return {
      showNames: typeof value.showNames === 'boolean' ? value.showNames : DEFAULTS.showNames,
      showTooltips: typeof value.showTooltips === 'boolean' ? value.showTooltips : DEFAULTS.showTooltips,
      mode: oneOf(value.mode, MODES, DEFAULTS.mode),
      size: inRange(value.size, 16, 40, DEFAULTS.size),
      strokeWidth: inRange(value.strokeWidth, 1, 2, DEFAULTS.strokeWidth),
      color: hexOrNull(value.color),
      accent: hexOrNull(value.accent),
      dim: Math.min(DIM_RANGE.max, inRange(value.dim, DIM_RANGE.min, 1, DEFAULTS.dim)),
      format: oneOf(value.format, FORMATS, DEFAULTS.format),
    };
  } catch {
    return DEFAULTS;
  }
}

/**
 * Settings that survive a reload. The server and the first client render always see the defaults, so hydration
 * never mismatches; the saved values are applied right after, by the store itself, with no effect or flag.
 */
export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const settings = useMemo(() => parse(raw), [raw]);

  const update = useCallback((patch: Partial<Settings>) => {
    const json = JSON.stringify({ ...parse(read()), ...patch });
    memory = json;
    try {
      localStorage.setItem(KEY, json);
    } catch {
      // Storage is full or blocked; the in-memory copy keeps the session working.
    }
    for (const listener of listeners) listener();
  }, []);

  return [settings, update];
}
