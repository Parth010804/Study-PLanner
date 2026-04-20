/**
 * MusicPlayer.jsx
 * Layout rules:
 *  - Outer card fills all available height (flex col, overflow hidden)
 *  - Only the playlist div scrolls (flex-1 overflow-y-auto min-h-0)
 *  - Everything above the playlist is fixed-height (no growth)
 */

import { useRef } from 'react';
import {
  Play, Pause, SkipBack, SkipForward,
  Volume2, VolumeX, Headphones, Repeat, Loader2,
} from 'lucide-react';
import { MUSIC_LIBRARY, CATEGORIES, CATEGORY_ACCENT, getThemeForTrack } from '../data/musicLibrary';

/** Format seconds → "m:ss" */
const fmt = (s) => {
  if (!isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

/** Category filter pill */
function CategoryPill({ label, emoji, active, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={active ? { background: color, color: '#fff', borderColor: color } : {}}
      className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all duration-200
        ${active
          ? 'shadow-lg scale-105'
          : 'border-white/15 text-white/50 hover:text-white hover:border-white/30 bg-white/5'
        }`}
    >
      {emoji} {label}
    </button>
  );
}

/** Single track row in the playlist */
function TrackRow({ track, isActive, isPlaying, onSelect }) {
  const theme = getThemeForTrack(track);
  return (
    <button
      onClick={() => onSelect(track)}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left
        transition-all duration-200
        ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`}
    >
      {/* Playing indicator or index */}
      <div
        className="flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
        style={{
          background: isActive ? theme.accent + '33' : 'rgba(255,255,255,0.05)',
          color: isActive ? theme.accent : 'rgba(255,255,255,0.3)',
        }}
      >
        {isActive && isPlaying ? (
          <span className="eq-bar-mini" />
        ) : (
          <span>{MUSIC_LIBRARY.indexOf(track) + 1}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className="text-xs font-semibold truncate leading-tight"
          style={{ color: isActive ? theme.accent : 'rgba(255,255,255,0.85)' }}
        >
          {track.name}
        </p>
        <p className="text-[10px] text-white/35 truncate">{track.artist}</p>
      </div>
      {/* Track emoji badge */}
      <span className="text-sm flex-shrink-0 opacity-60">{theme.emoji}</span>
    </button>
  );
}

export default function MusicPlayer({
  track, trackIndex, tracks, theme,
  isPlaying, isLooping, isLoading, error,
  currentTime, duration, progress,
  togglePlay, next, prev, seekTo, selectTrack,
  volume, setVolume, toggleLoop,
}) {
  const progressBarRef = useRef(null);

  const allCategories = Object.values(CATEGORIES);

  const handleSeek = (e) => {
    const bar = progressBarRef.current;
    if (!bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(ratio * duration);
  };

  const accentColor = theme?.accent ?? '#a78bfa';

  return (
    /*
     * KEY LAYOUT RULE:
     * - Desktop (lg): h-full so card fills the column, overflow-hidden so only playlist scrolls.
     * - Mobile/Tablet: h-auto — card sizes to content, page itself scrolls (body overflow-auto).
     */
    <div
      className="glass-card flex flex-col overflow-hidden h-full
                 animate-[fadeSlideUp_0.5s_0.2s_ease_forwards] opacity-0"
      style={{ animationFillMode: 'forwards' }}
    >
      {/* ── FIXED SECTION (never scrolls) ─────────────────────────── */}
      <div className="flex flex-col gap-3 p-4 flex-shrink-0">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Headphones size={15} className="text-white/60" />
            <h2 className="font-sans text-sm font-semibold text-white">Ambient Sounds</h2>
          </div>
          {isPlaying && (
            <div className="flex items-end h-4 gap-[2px]">
              <span className="eq-bar" style={{ '--clr': accentColor }} />
              <span className="eq-bar" style={{ '--clr': accentColor }} />
              <span className="eq-bar" style={{ '--clr': accentColor }} />
            </div>
          )}
        </div>

        {/* Now Playing card */}
        <div
          className="rounded-2xl p-3 flex flex-col gap-2"
          style={{
            background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}08)`,
            border: `1px solid ${accentColor}30`,
          }}
        >
          {/* Badge + Track info */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <span
                className="inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full mb-1"
                style={{ background: accentColor + '28', color: accentColor }}
              >
                {theme?.emoji} {theme?.label}
              </span>
              <p className="text-white font-bold text-sm leading-tight truncate">
                {isLoading
                  ? <span className="flex items-center gap-1.5 text-white/50"><Loader2 size={12} className="animate-spin" /> Loading…</span>
                  : (track?.name ?? '—')}
              </p>
              <p className="text-white/45 text-[11px] mt-0.5 truncate">{track?.artist}</p>
            </div>
          </div>

          {error && <p className="text-red-400 text-[10px]">{error}</p>}

          {/* Progress bar */}
          <div className="space-y-1">
            <div
              ref={progressBarRef}
              className="w-full h-1.5 bg-white/10 rounded-full cursor-pointer group relative"
              onClick={handleSeek}
            >
              <div
                className="h-full rounded-full transition-[width] duration-150"
                style={{ width: `${Math.min(progress, 100)}%`, background: `linear-gradient(90deg, ${accentColor}, ${accentColor}88)` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                style={{ left: `calc(${Math.min(progress, 100)}% - 6px)` }}
              />
            </div>
            <div className="flex justify-between text-white/30 text-[10px] tabular-nums font-mono">
              <span>{fmt(currentTime)}</span>
              <span>{fmt(duration)}</span>
            </div>
          </div>

          {/* Controls row */}
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={toggleLoop}
              className="p-1.5 rounded-full transition-all active:scale-90"
              style={{ color: isLooping ? accentColor : 'rgba(255,255,255,0.3)', background: isLooping ? accentColor + '22' : 'transparent' }}
              title="Toggle loop"
            >
              <Repeat size={13} />
            </button>

            <button
              onClick={prev}
              className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-all hover:scale-110 active:scale-95"
            >
              <SkipBack size={15} />
            </button>

            <button
              onClick={togglePlay}
              disabled={isLoading}
              className="p-3 rounded-full text-white transition-all hover:scale-110 active:scale-95 shadow-lg disabled:opacity-50"
              style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}88)` }}
            >
              {isLoading
                ? <Loader2 size={18} className="animate-spin" />
                : isPlaying
                  ? <Pause size={18} />
                  : <Play size={18} className="ml-0.5" />}
            </button>

            <button
              onClick={next}
              className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-all hover:scale-110 active:scale-95"
            >
              <SkipForward size={15} />
            </button>

            <button
              onClick={() => setVolume(volume === 0 ? 75 : 0)}
              className="p-1.5 rounded-full transition-all active:scale-90"
              style={{ color: volume === 0 ? 'rgba(255,255,255,0.3)' : accentColor, background: volume === 0 ? 'transparent' : accentColor + '22' }}
            >
              {volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>

          {/* Volume slider */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 h-4 flex items-center">
              <div className="absolute inset-x-0 h-1 rounded-full bg-white/10" />
              <div
                className="absolute h-1 rounded-full"
                style={{ width: `${volume}%`, background: `linear-gradient(90deg, ${accentColor}, ${accentColor}77)`, transition: 'width 0.1s' }}
              />
              <input
                type="range" min="0" max="100" value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer h-4 m-0"
              />
              <div
                className="absolute w-3 h-3 rounded-full bg-white shadow pointer-events-none"
                style={{ left: `calc(${volume}% - 6px)`, boxShadow: `0 0 6px ${accentColor}88`, transition: 'left 0.1s' }}
              />
            </div>
            <span className="text-white/30 text-[10px] font-mono w-5 text-right">{volume}</span>
          </div>
        </div>

        {/* Category filter pills */}
        <div className="flex gap-1.5 flex-wrap">
          {allCategories.map((cat) => (
            <CategoryPill
              key={cat}
              label={cat.charAt(0).toUpperCase() + cat.slice(1)}
              emoji={cat === CATEGORIES.LOFI ? '🎵' : cat === CATEGORIES.NATURE ? '🌿' : '🔮'}
              active={track?.category === cat}
              color={CATEGORY_ACCENT[cat]}
              onClick={() => {
                const first = tracks.find((tr) => tr.category === cat);
                if (first) selectTrack(tracks.indexOf(first));
              }}
            />
          ))}
        </div>

        {/* Library header */}
        <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest px-1">
          Library · {tracks.length} tracks
        </p>
      </div>

      {/* ── SCROLLABLE PLAYLIST ──────────────────────────────────────── */}
      {/* flex-1 + min-h-0: fills remaining card height on desktop/tablet.    */}
      {/* On mobile the card auto-sizes; the outer page container scrolls.    */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 space-y-0.5 music-scrollbar">
        {tracks.map((tr) => (
          <TrackRow
            key={tr.id}
            track={tr}
            isActive={track?.id === tr.id}
            isPlaying={isPlaying}
            onSelect={(t) => selectTrack(tracks.indexOf(t))}
          />
        ))}
      </div>
    </div>
  );
}
