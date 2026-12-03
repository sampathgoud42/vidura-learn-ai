import { useEffect, useState, useSyncExternalStore } from 'react';

const KEY = 'vla-progress-v1';
let state = load();
const listeners = new Set();

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { done: {}, quiz: {}, practice: {}, last: null };
  } catch {
    return { done: {}, quiz: {}, practice: {}, last: null };
  }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export const progress = {
  get: () => state,
  subscribe: (fn) => (listeners.add(fn), () => listeners.delete(fn)),
  markDone(id, done = true) {
    state = { ...state, done: { ...state.done, [id]: done } };
    if (!done) delete state.done[id];
    save();
  },
  setQuiz(id, correct) {
    state = { ...state, quiz: { ...state.quiz, [id]: correct } };
    save();
  },
  setLast(id) {
    if (state.last === id) return;
    state = { ...state, last: id };
    save();
  },
  setPractice(trackId, score) {
    const best = Math.max(score, state.practice[trackId] || 0);
    state = { ...state, practice: { ...state.practice, [trackId]: best } };
    save();
  },
  reset() {
    state = { done: {}, quiz: {}, practice: {}, last: null };
    save();
  },
};

export function useProgress() {
  return useSyncExternalStore(progress.subscribe, progress.get);
}

export function useRoute() {
  const read = () => (window.location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const on = () => {
      setParts(read());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return parts;
}

export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('vla-theme') || 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('vla-theme', theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

// Lesson playback preferences. Both default to on for a first visit; once the
// learner changes either, that choice is remembered for every later lesson.
const PREFS_KEY = 'vla-play-prefs-v1';
const PREF_DEFAULTS = { guided: true, sound: true };
function readPrefs() {
  try {
    return { ...PREF_DEFAULTS, ...(JSON.parse(localStorage.getItem(PREFS_KEY)) || {}) };
  } catch {
    return { ...PREF_DEFAULTS };
  }
}
export function getPlayPrefs() {
  return readPrefs();
}
export function savePlayPref(name, value) {
  const next = { ...readPrefs(), [name]: value };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep the choice for this page only */
  }
  return next;
}
