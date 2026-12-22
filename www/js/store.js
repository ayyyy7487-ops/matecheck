const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const HISTORY_KEY = 'matecheck_history_v1';
const MAX_HISTORY = 15;

export const store = {
  analyzerFen: START_FEN,
  analyzerCustomEdited: false,
  pendingPgn: null,
  lastAnalysis: null,
  activeSection: 'analyzer',
  puzzleStats: { solved: 0, attempts: 0 }
};

export function getHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function addHistoryItem(item) {
  const list = getHistory().filter((x) => x.fen !== item.fen);
  list.unshift({
    ...item,
    timestamp: Date.now()
  });
  const trimmed = list.slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota issues
  }
  return trimmed;
}

export function clearHistoryItems() {
  localStorage.removeItem(HISTORY_KEY);
}

export function showToast(msg, duration = 2600) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => {
    el.classList.add('hidden');
  }, duration);
}

export { START_FEN };
