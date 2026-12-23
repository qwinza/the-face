import { ENDING_IDS } from '../data/storyData';

const STORAGE_KEY = 'tfyt_unlocked_endings_v1';

/**
 * Read unlocked ending IDs from localStorage safely.
 * @returns {string[]}
 */
export function getUnlockedEndings() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => ENDING_IDS.includes(id));
  } catch {
    return [];
  }
}

/**
 * Persist an unlocked ending ID into localStorage and return the updated list.
 * @param {string} endingId
 * @returns {{ endings: string[], isNewlyUnlocked: boolean }}
 */
export function unlockEnding(endingId) {
  if (!ENDING_IDS.includes(endingId)) {
    return { endings: getUnlockedEndings(), isNewlyUnlocked: false };
  }

  const current = getUnlockedEndings();
  if (current.includes(endingId)) {
    return { endings: current, isNewlyUnlocked: false };
  }

  const updated = [...current, endingId];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / private mode failures
  }
  return { endings: updated, isNewlyUnlocked: true };
}

/**
 * Reset unlocked ending progress.
 */
export function resetUnlockedEndings() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

