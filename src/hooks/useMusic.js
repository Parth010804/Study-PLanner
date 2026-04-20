/**
 * useMusic.js
 * Custom hook — all audio playback logic.
 *
 * KEY FIX:  Each Audio instance gets a `live` flag.
 *   When cleanup runs (track switch), we set `live = false` FIRST,
 *   then pause the audio. This prevents stale 'error'/'ended' listeners
 *   from calling setIsPlaying(false) / setError() on behalf of dead instances.
 *
 * WHY IT MATTERS:
 *   `audio.src = ''` (or `audio.pause()`) can trigger browser error/abort events.
 *   If the old listener fires setIsPlaying(false) AFTER the new track already
 *   called setIsPlaying(true), autoplay silently dies.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { MUSIC_LIBRARY, getThemeForTrack } from '../data/musicLibrary';
import { storage, KEYS } from '../utils/storage';

const STORAGE_KEY = KEYS.PREFS;

export function useMusic() {
  // ── Persisted state ─────────────────────────────────────────────────
  const [trackIndex, setTrackIndex] = useState(() => {
    const prefs = storage.get(STORAGE_KEY);
    const idx = prefs?.trackIndex ?? 0;
    return Math.min(idx, MUSIC_LIBRARY.length - 1);
  });

  const [volume, setVolumeState] = useState(() => {
    const prefs = storage.get(STORAGE_KEY);
    return prefs?.volume ?? 75;
  });

  // ── Playback state ───────────────────────────────────────────────────
  const [isPlaying, setIsPlaying]   = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration]     = useState(0);
  const [isLooping, setIsLooping]   = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [error, setError]           = useState(null);

  // ── Refs ─────────────────────────────────────────────────────────────
  const audioRef        = useRef(null);
  // autoplayRef: when a track is selected from the library we want autoplay.
  // We store the intent here so the [trackIndex] effect can honour it even
  // though React may batch the state updates.
  const autoplayRef     = useRef(false);

  // ── Persist prefs ────────────────────────────────────────────────────
  useEffect(() => {
    storage.update(STORAGE_KEY, (p) => ({ ...p, trackIndex, volume }));
  }, [trackIndex, volume]);

  // ── Build / tear down Audio element on track change ──────────────────
  useEffect(() => {
    const track = MUSIC_LIBRARY[trackIndex];
    if (!track) return;

    // ── 1. Neutralise the previous instance BEFORE touching state ──────
    const prev = audioRef.current;
    if (prev) {
      prev.__live = false;   // prevents stale listeners from touching state
      prev.pause();
      // Do NOT set prev.src = '' here: it triggers error/abort events in
      // some browsers which, even with the flag, can queue micro-tasks.
    }

    // ── 2. Reset UI state ──────────────────────────────────────────────
    setError(null);
    setCurrentTime(0);
    setDuration(0);
    setIsLoading(true);

    // ── 3. Create new Audio ────────────────────────────────────────────
    const audio = new Audio(track.file);
    audio.__live  = true;    // This instance is "alive"
    audio.preload = 'none';
    audio.loop    = isLooping;
    audio.volume  = volume / 100;

    audio.addEventListener('loadedmetadata', () => {
      if (!audio.__live) return;
      setDuration(audio.duration);
      setIsLoading(false);
    });

    audio.addEventListener('timeupdate', () => {
      if (!audio.__live) return;
      setCurrentTime(audio.currentTime);
    });

    audio.addEventListener('ended', () => {
      if (!audio.__live) return;
      if (!audio.loop) {
        setTrackIndex((i) => (i + 1) % MUSIC_LIBRARY.length);
        autoplayRef.current = true;          // keep playing on auto-advance
      }
    });

    audio.addEventListener('error', () => {
      if (!audio.__live) return;
      setIsLoading(false);
      setError('Failed to load audio file.');
      setIsPlaying(false);
    });

    audioRef.current = audio;

    // ── 4. Honour autoplay intent ──────────────────────────────────────
    // autoplayRef is set by selectTrack / next / prev before changing index.
    // isPlaying may also already be true (e.g. user was listening and hit next).
    const shouldPlay = autoplayRef.current || isPlaying;
    autoplayRef.current = false;

    if (shouldPlay) {
      const p = audio.play();
      if (p !== undefined) {
        p.catch(() => {
          // Browser blocked autoplay — show the control, don't crash
          if (audio.__live) setIsPlaying(false);
        });
      }
      // Keep React state in sync (might already be true, that's fine)
      setIsPlaying(true);
    }

    // ── Cleanup ────────────────────────────────────────────────────────
    return () => {
      audio.__live = false;
      audio.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIndex]);

  // ── Sync play / pause (user-initiated, NOT on track change) ──────────
  // This effect only handles changes to isPlaying when the track is stable.
  // Track-switch autoplay is handled directly inside the [trackIndex] effect.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audio.__live) return;

    if (isPlaying) {
      const p = audio.play();
      if (p !== undefined) {
        p.catch(() => {
          if (audio.__live) setIsPlaying(false);
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying]); // ← only isPlaying, NOT trackIndex (track switch handled above)

  // ── Sync volume ──────────────────────────────────────────────────────
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  // ── Sync loop ────────────────────────────────────────────────────────
  useEffect(() => {
    if (audioRef.current) audioRef.current.loop = isLooping;
  }, [isLooping]);

  // ── Controls ─────────────────────────────────────────────────────────
  const play       = useCallback(() => setIsPlaying(true), []);
  const pause      = useCallback(() => setIsPlaying(false), []);
  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);

  const next = useCallback(() => {
    autoplayRef.current = true;
    setTrackIndex((i) => (i + 1) % MUSIC_LIBRARY.length);
  }, []);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      // restart current track
      audio.currentTime = 0;
      if (!isPlaying) setIsPlaying(true);
    } else {
      autoplayRef.current = true;
      setTrackIndex((i) => (i - 1 + MUSIC_LIBRARY.length) % MUSIC_LIBRARY.length);
    }
  }, [isPlaying]);

  const seekTo = useCallback((seconds) => {
    if (audioRef.current) audioRef.current.currentTime = seconds;
  }, []);

  const setVolume = useCallback((v) => {
    setVolumeState(Math.max(0, Math.min(100, v)));
  }, []);

  const toggleLoop = useCallback(() => setIsLooping((l) => !l), []);

  /**
   * selectTrack — called when user clicks a row in the playlist.
   * Sets autoplayRef BEFORE changing trackIndex so the [trackIndex] effect
   * sees it and starts playback immediately, without a second render cycle.
   */
  const selectTrack = useCallback((index) => {
    autoplayRef.current = true;
    setTrackIndex(index);
    // Do NOT call setIsPlaying(true) here — the [trackIndex] effect does it,
    // which avoids the race where the old cleanup fires setIsPlaying(false)
    // AFTER we set it to true.
  }, []);

  // ── Derived ──────────────────────────────────────────────────────────
  const track    = MUSIC_LIBRARY[trackIndex];
  const theme    = getThemeForTrack(track);
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return {
    track, trackIndex, tracks: MUSIC_LIBRARY, theme,
    isPlaying, isLooping, isLoading, error,
    currentTime, duration, progress,
    play, pause, togglePlay, next, prev, seekTo, selectTrack,
    volume, setVolume,
    toggleLoop,
  };
}
