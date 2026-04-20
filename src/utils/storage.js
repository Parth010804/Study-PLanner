const PREFIX = 'focusflow_';

export const KEYS = {
  TASKS: `${PREFIX}tasks`,
  SESSIONS: `${PREFIX}sessions`,
  STREAK: `${PREFIX}streak`,
  PREFS: `${PREFIX}prefs`,
  DURATIONS: `${PREFIX}durations`,
};

// Default values for missing keys
export const DEFAULTS = {
  [KEYS.TASKS]: [],
  [KEYS.SESSIONS]: {}, // Format: { "2023-10-01": 120 }
  [KEYS.STREAK]: { count: 0, lastActiveDate: null },
  [KEYS.PREFS]: { trackIndex: 0, volume: 75 },
  [KEYS.DURATIONS]: { focus: 25, short: 5, long: 15 },
};

export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        return JSON.parse(item);
      }
    } catch (e) {
      console.warn(`Error reading localStorage key "${key}":`, e);
    }
    return DEFAULTS[key];
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error saving localStorage key "${key}":`, e);
    }
  },

  update: (key, updaterFn) => {
    const current = storage.get(key);
    const updated = updaterFn(current);
    storage.set(key, updated);
    return updated;
  },

  // Import/Export
  exportData: () => {
    const data = {
      version: 1,
      createdAt: new Date().toISOString(),
      payload: {},
    };
    Object.values(KEYS).forEach((key) => {
      data.payload[key] = storage.get(key);
    });
    return JSON.stringify(data, null, 2);
  },

  importData: (jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.payload) {
        Object.entries(data.payload).forEach(([key, value]) => {
          if (Object.values(KEYS).includes(key)) {
            storage.set(key, value);
          }
        });
        return true;
      }
    } catch (e) {
      console.error('Failed to import data:', e);
    }
    return false;
  },
};

// Utilities for date string (YYYY-MM-DD local time)
export const getTodayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Streak Logic Handler
export const updateStreakOnSessionComplete = () => {
  const today = getTodayString();
  const streak = storage.get(KEYS.STREAK);

  if (streak.lastActiveDate === today) {
    // Already did a session today, streak is maintained. No changes needed.
    return streak;
  }

  // Calculate if yesterday
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  if (streak.lastActiveDate === yesterday) {
    // Continuous streak!
    const updated = { count: streak.count + 1, lastActiveDate: today };
    storage.set(KEYS.STREAK, updated);
    return updated;
  }

  // Otherwise, missed a day (or first time)
  const updated = { count: 1, lastActiveDate: today };
  storage.set(KEYS.STREAK, updated);
  return updated;
};

// Return total focus time in minutes today
export const getTodayFocusTime = () => {
  const sessions = storage.get(KEYS.SESSIONS);
  return sessions[getTodayString()] || 0;
};

// Return total focus time in last 7 days
export const getWeeklyFocusTime = () => {
  const sessions = storage.get(KEYS.SESSIONS);
  let total = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    total += (sessions[dateStr] || 0);
  }
  return total;
};
