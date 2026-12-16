// Versioned localStorage access. Every read and write tolerates blocked or full storage.
const PREFIX = 'cc-v1-';

export const STORAGE_KEYS = ['profile', 'caregiver', 'security', 'entries', 'reminders', 'favorites', 'appearance', 'mealdb'] as const;
export type StorageKey = (typeof STORAGE_KEYS)[number];

export function load<T>(key: StorageKey): T | null {
  try { const raw = localStorage.getItem(PREFIX + key); return raw ? (JSON.parse(raw) as T) : null; } catch { return null; }
}

/** Returns false when the browser refused the write (quota, private mode). */
export function save(key: StorageKey, value: unknown): boolean {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
}

export function clearAll() {
  try { STORAGE_KEYS.forEach(k => localStorage.removeItem(PREFIX + k)); } catch { /* storage unavailable */ }
}
