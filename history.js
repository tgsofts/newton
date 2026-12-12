/**
 * history.js
 * Saves and manages the last 10 solved physics problems in localStorage.
 */

const HISTORY_KEY = 'newton_solved_history_v1';
const MAX_ITEMS = 10;

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveToHistory(solutionData) {
  const list = getHistory();
  const entry = {
    id: Date.now(),
    date: new Date().toLocaleDateString('he-IL', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }),
    topic: solutionData.detectedTopic,
    data: solutionData
  };
  const updated = [entry, ...list].slice(0, MAX_ITEMS);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}
