import { useMemo, useSyncExternalStore } from 'react';

const key = 'azlan-icons:recent';
const changed = 'azlan-icons:recent-change';
let fallback: string | undefined;

function read() {
  if (fallback !== undefined) return fallback;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function names(raw: string | null) {
  try {
    const values: unknown = JSON.parse(raw ?? '[]');
    if (Array.isArray(values)) return values.filter((name): name is string => typeof name === 'string').slice(0, 24);
  } catch {
    // Ignore malformed history.
  }
  return [];
}

function save(items: string[]) {
  const value = JSON.stringify(items);
  try {
    localStorage.setItem(key, value);
    fallback = undefined;
  } catch {
    fallback = value;
  }
  window.dispatchEvent(new Event(changed));
}

export function clearRecent() {
  save([]);
}

export function rememberIcon(name: string) {
  save([name, ...names(read()).filter((item) => item !== name)].slice(0, 24));
}

function subscribe(refresh: () => void) {
  window.addEventListener('storage', refresh);
  window.addEventListener(changed, refresh);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener(changed, refresh);
  };
}

export function useRecent() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => names(raw), [raw]);
}
