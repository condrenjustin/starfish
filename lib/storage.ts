/**
 * Type-safe localStorage wrapper.
 * All data is client-side only — no PII, COPPA compliant.
 */

const PREFIX = 'starfish_';

export function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(PREFIX + key);
    if (item === null) return fallback;
    return JSON.parse(item) as T;
  } catch {
    return fallback;
  }
}

export function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — fail silently
  }
}

export function removeItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Fail silently
  }
}

export function clearAll(): void {
  if (typeof window === 'undefined') return;
  try {
    const keys = Object.keys(localStorage).filter((k) =>
      k.startsWith(PREFIX)
    );
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Fail silently
  }
}
