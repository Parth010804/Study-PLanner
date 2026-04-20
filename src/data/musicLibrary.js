/**
 * musicLibrary.js
 * Single source of truth for all music tracks.
 * Each track carries its own unique theme — no shared category palette.
 */

export const CATEGORIES = {
  LOFI: 'lofi',
  NATURE: 'nature',
  AMBIENT: 'ambient',
};

/**
 * @typedef {Object} TrackTheme
 * @property {string[]} colors  - [nebula1, nebula2, nebula3] for bg gradient
 * @property {string}   accent  - Accent / highlight color
 * @property {string}   label   - Category display label
 * @property {string}   emoji   - Category emoji
 */

/**
 * @typedef {Object} Track
 * @property {number}     id
 * @property {string}     name
 * @property {string}     artist
 * @property {string}     file       - Public URL path  e.g. "/music/lofi/..."
 * @property {string}     category   - One of CATEGORIES values
 * @property {TrackTheme} theme      - Unique per-track visual theme
 */

/** @type {Track[]} */
export const MUSIC_LIBRARY = [

  // ── Lo-Fi ────────────────────────────────────────────────────────────────
  {
    id: 1,
    name: 'A Fond Memory',
    artist: 'Sunset Flower Ray',
    file: '/music/lofi/a-fond-memory.mp3',
    category: CATEGORIES.LOFI,
    theme: {
      colors:  ['#7c2d12', '#9a3412', '#431407'],
      accent:  '#fb923c',
      label:   'Lo-Fi',
      emoji:   '🍂',
    },
  },
  {
    id: 2,
    name: 'Nostalgic Memories',
    artist: 'Clavier Music',
    file: '/music/lofi/nostalgic-memories.mp3',
    category: CATEGORIES.LOFI,
    theme: {
      colors:  ['#713f12', '#854d0e', '#3d1f00'],
      accent:  '#fbbf24',
      label:   'Lo-Fi',
      emoji:   '☕',
    },
  },

  // ── Nature ───────────────────────────────────────────────────────────────
  {
    id: 3,
    name: 'Meditation Forest Rain',
    artist: 'Farshad Hamzavi',
    file: '/music/nature/meditation-forest-rain.mp3',
    category: CATEGORIES.NATURE,
    theme: {
      colors:  ['#064e3b', '#065f46', '#022c22'],
      accent:  '#34d399',
      label:   'Nature',
      emoji:   '🌧️',
    },
  },
  {
    id: 4,
    name: 'Nature Walk',
    artist: 'Folk Acoustic',
    file: '/music/nature/nature-walk.mp3',
    category: CATEGORIES.NATURE,
    theme: {
      colors:  ['#14532d', '#166534', '#052e16'],
      accent:  '#4ade80',
      label:   'Nature',
      emoji:   '🌲',
    },
  },
  {
    id: 5,
    name: 'Healing Forest Ambience',
    artist: 'FreeMusicLab',
    file: '/music/nature/healing-forest-ambience.mp3',
    category: CATEGORIES.NATURE,
    theme: {
      colors:  ['#0f4c3a', '#1a5c47', '#082b20'],
      accent:  '#6ee7b7',
      label:   'Nature',
      emoji:   '🌿',
    },
  },
  {
    id: 6,
    name: 'Nature Cinematic',
    artist: 'Leberch',
    file: '/music/nature/nature-cinematic.mp3',
    category: CATEGORIES.NATURE,
    theme: {
      colors:  ['#0c4a6e', '#075985', '#082f49'],
      accent:  '#38bdf8',
      label:   'Nature',
      emoji:   '🏔️',
    },
  },
  {
    id: 7,
    name: 'Forest Nature Walk',
    artist: 'Shwarzborg',
    file: '/music/nature/forest-nature-walk.mp3',
    category: CATEGORIES.NATURE,
    theme: {
      colors:  ['#1e3a2f', '#1a4a35', '#0d2318'],
      accent:  '#86efac',
      label:   'Nature',
      emoji:   '🍃',
    },
  },

  // ── Ambient ──────────────────────────────────────────────────────────────
  {
    id: 8,
    name: 'Zen Calm Deep Meditation',
    artist: 'Royalty Free',
    file: '/music/ambient/zen-calm-deep-meditation.mp3',
    category: CATEGORIES.AMBIENT,
    theme: {
      colors:  ['#1e1b4b', '#312e81', '#0d0b2e'],
      accent:  '#818cf8',
      label:   'Ambient',
      emoji:   '🧘',
    },
  },
  {
    id: 9,
    name: 'Krishna Flute Deep Sleep',
    artist: 'Alamin Hossain',
    file: '/music/ambient/krishna-flute-deep-sleep.mp3',
    category: CATEGORIES.AMBIENT,
    theme: {
      colors:  ['#2e1065', '#3b0764', '#1a0040'],
      accent:  '#c084fc',
      label:   'Ambient',
      emoji:   '🪈',
    },
  },
  {
    id: 10,
    name: 'Emotional Cello & Piano',
    artist: 'Alan Frijns',
    file: '/music/ambient/emotional-cello-and-piano.mp3',
    category: CATEGORIES.AMBIENT,
    theme: {
      colors:  ['#4c0519', '#881337', '#2d0010'],
      accent:  '#fb7185',
      label:   'Ambient',
      emoji:   '🎻',
    },
  },
  {
    id: 11,
    name: 'Indian Bansuri Tabla Fusion',
    artist: 'KalStockMedia',
    file: '/music/ambient/indian-bansuri-tabla-fusion.mp3',
    category: CATEGORIES.AMBIENT,
    theme: {
      colors:  ['#451a03', '#78350f', '#1c0900'],
      accent:  '#fdba74',
      label:   'Ambient',
      emoji:   '🎶',
    },
  },
  {
    id: 12,
    name: 'Krishna Flute Hindu',
    artist: 'Krasnoshchok',
    file: '/music/ambient/krishna-flute-hindu.mp3',
    category: CATEGORIES.AMBIENT,
    theme: {
      colors:  ['#0c4a6e', '#164e63', '#042030'],
      accent:  '#67e8f9',
      label:   'Ambient',
      emoji:   '🕉️',
    },
  },
  {
    id: 13,
    name: 'Hare Krishna Relaxing',
    artist: 'Soul Music',
    file: '/music/ambient/hare-krishna-relaxing.mp3',
    category: CATEGORIES.AMBIENT,
    theme: {
      colors:  ['#3b0764', '#4c1d95', '#1a0030'],
      accent:  '#a78bfa',
      label:   'Ambient',
      emoji:   '🔮',
    },
  },
];

/** Helper: get all tracks for a given category */
export const getTracksByCategory = (category) =>
  MUSIC_LIBRARY.filter((t) => t.category === category);

/**
 * Helper: get theme for a given track.
 * Always reads track.theme — each track has its own unique palette.
 */
export const getThemeForTrack = (track) =>
  track?.theme ?? MUSIC_LIBRARY[0].theme;

/** Fallback accent per category (used for category pills) */
export const CATEGORY_ACCENT = {
  [CATEGORIES.LOFI]:    '#fb923c',
  [CATEGORIES.NATURE]:  '#4ade80',
  [CATEGORIES.AMBIENT]: '#a78bfa',
};
