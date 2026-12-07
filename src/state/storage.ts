import type { MarqueeState, PersistableState } from '../types/marquee';
import { DEFAULT_STATE, STORAGE_KEY } from './store';

export function saveStateToStorage(state: MarqueeState): void {
  try {
    const { paused: _paused, ...persistable }: { paused: boolean } & PersistableState = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadStateFromStorage(baseState: MarqueeState = { ...DEFAULT_STATE }): MarqueeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return baseState;
    const saved: unknown = JSON.parse(raw);
    if (saved && typeof saved === 'object') {
      return {
        ...baseState,
        ...(saved as Partial<PersistableState>),
        paused: false
      };
    }
  } catch {
    // Ignore malformed storage data
  }
  return baseState;
}

export function clearStoredState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
