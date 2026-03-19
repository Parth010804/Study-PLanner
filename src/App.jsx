import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus, X, Check, Play, Pause, SkipBack, SkipForward,
  RotateCcw, Volume2, ListChecks, Headphones
} from 'lucide-react';

/* ━━━━━━━ PLAYLIST DATA ━━━━━━━ */
const PLAYLIST = [
  {
    id: 1, title: "Neon Drift", artist: "Synthwave Radio",
    coverUrl: "https://picsum.photos/seed/neon/300/300",
    themeColors: ["#0f0c29", "#302b63", "#24243e"]
  },
  {
    id: 2, title: "Forest Rain", artist: "Ambient Collective",
    coverUrl: "https://picsum.photos/seed/forest/300/300",
    themeColors: ["#134e5e", "#1a3a2a", "#0d2b1a"]
  },
  {
    id: 3, title: "Golden Hour", artist: "Lo-fi Café",
    coverUrl: "https://picsum.photos/seed/golden/300/300",
    themeColors: ["#3d1c00", "#8b4513", "#5c2a00"]
  },
  {
    id: 4, title: "Arctic Pulse", artist: "Cryo Beats",
    coverUrl: "https://picsum.photos/seed/arctic/300/300",
    themeColors: ["#001f3f", "#003366", "#0a1628"]
  }
];

const TIMER_DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };

/* ══════════════════════════════════════════
   COMPONENT — TaskManager (Left Column)
   ══════════════════════════════════════════ */
function TaskManager({ tasks, setTasks, taskInput, setTaskInput, inputShake, setInputShake, themeColors }) {
  const inputRef = useRef(null);
  const done = tasks.filter(t => t.done).length;

  const addTask = () => {
    const text = taskInput.trim();
    if (!text) {
      setInputShake(true);
      setTimeout(() => setInputShake(false), 350);
      return;
    }
    setTasks(prev => [{ id: Date.now(), text, done: false }, ...prev]);
    setTaskInput('');
    inputRef.current?.focus();
  };

  const toggleTask = id => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = id => setTasks(prev => prev.filter(t => t.id !== id));

  const handleKeyDown = e => { if (e.key === 'Enter') addTask(); };

  return (
    <div className="glass-card flex flex-col h-full p-6 gap-4 animate-[fadeSlideUp_0.5s_ease_forwards]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListChecks size={20} className="text-white/60" />
          <h2 className="font-sans text-xl font-semibold text-white">Today's Tasks</h2>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-0.5 text-sm text-white/70 tabular-nums">
          {done}/{tasks.length}
        </span>
      </div>

      {/* Input */}
      <div className={`flex gap-2 ${inputShake ? 'animate-shake' : ''}`}>
        <input
          ref={inputRef}
          value={taskInput}
          onChange={e => setTaskInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a new task…"
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5
                     text-white placeholder-white/30 outline-none focus:border-white/30
                     focus:ring-2 focus:ring-white/10 transition-all duration-200 font-sans text-sm"
        />
        <button
          onClick={addTask}
          className="p-2.5 rounded-xl border border-white/10 bg-white/5
                     hover:bg-white/10 text-white/60 hover:text-white
                     transition-all duration-200 active:scale-95"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-white/20">
            <ListChecks size={40} strokeWidth={1} />
            <p className="text-sm font-sans">Add your first task above</p>
          </div>
        ) : (
          tasks.map(task => (
            <div
              key={task.id}
              className="group flex items-center gap-3 p-3 rounded-xl
                         bg-white/[0.03] hover:bg-white/[0.07]
                         border border-white/[0.05] hover:border-white/10
                         transition-all duration-200 cursor-pointer"
              onClick={() => toggleTask(task.id)}
            >
              {/* Checkbox */}
              <div
                className="w-5 h-5 rounded-full border-2 flex items-center justify-center
                           transition-all duration-200 shrink-0"
                style={task.done
                  ? { background: `linear-gradient(135deg, ${themeColors[0]}, ${themeColors[1]})`, borderColor: 'transparent' }
                  : { borderColor: 'rgba(255,255,255,0.3)' }
                }
              >
                {task.done && <Check size={12} className="text-white" />}
              </div>

              {/* Text */}
              <span className={`flex-1 text-sm font-sans transition-all duration-200
                ${task.done ? 'line-through text-white/30' : 'text-white/80'}`}>
                {task.text}
              </span>

              {/* Delete */}
              <button
                onClick={e => { e.stopPropagation(); deleteTask(task.id); }}
                className="opacity-0 group-hover:opacity-100 transition-opacity
                           duration-200 text-white/40 hover:text-red-400 p-1"
              >
                <X size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   COMPONENT — PomodoroTimer (Center Column)
   ══════════════════════════════════════════ */
function PomodoroTimer({ timerMode, setTimerMode, timeLeft, setTimeLeft, timerRunning, setTimerRunning, themeColors }) {
  const intervalRef = useRef(null);
  const cycleRef = useRef(0);

  const totalDuration = TIMER_DURATIONS[timerMode];
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const progress = 1 - timeLeft / totalDuration;

  const modes = [
    { key: 'focus', label: 'Focus' },
    { key: 'short', label: 'Short Break' },
    { key: 'long', label: 'Long Break' },
  ];

  const switchMode = mode => {
    setTimerMode(mode);
    setTimeLeft(TIMER_DURATIONS[mode]);
    setTimerRunning(false);
  };

  const playChime = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 528;
      gain.gain.value = 0.3;
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.stop(ctx.currentTime + 1.5);
    } catch { /* ignore audio errors */ }
  }, []);

  useEffect(() => {
    if (!timerRunning || timeLeft <= 0) {
      clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setTimerRunning(false);
          playChime();

          // Auto-advance mode
          if (timerMode === 'focus') {
            cycleRef.current += 1;
            const nextMode = cycleRef.current % 4 === 0 ? 'long' : 'short';
            setTimeout(() => {
              setTimerMode(nextMode);
              setTimeLeft(TIMER_DURATIONS[nextMode]);
            }, 500);
          } else {
            setTimeout(() => {
              setTimerMode('focus');
              setTimeLeft(TIMER_DURATIONS.focus);
            }, 500);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [timerRunning, timerMode, playChime, setTimeLeft, setTimerMode, setTimerRunning]);

  const resetTimer = () => {
    setTimerRunning(false);
    setTimeLeft(TIMER_DURATIONS[timerMode]);
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  const modeLabel = timerMode === 'focus' ? 'Focus Session' : timerMode === 'short' ? 'Short Break' : 'Long Break';

  return (
    <div className="glass-card flex flex-col items-center justify-center h-full p-8 gap-8
                    animate-[fadeSlideUp_0.5s_0.1s_ease_forwards] opacity-0"
         style={{ animationFillMode: 'forwards' }}
    >
      {/* Mode tabs */}
      <div className="flex gap-1 p-1 rounded-2xl bg-white/5 border border-white/10">
        {modes.map(m => (
          <button
            key={m.key}
            onClick={() => switchMode(m.key)}
            className={`px-4 py-2 rounded-xl text-sm font-sans font-medium transition-all duration-200
              ${timerMode === m.key
                ? 'bg-white/15 text-white shadow-lg'
                : 'text-white/40 hover:text-white/70'}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* SVG ring */}
      <div className="relative">
        <svg width="280" height="280" viewBox="0 0 280 280">
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={themeColors[0]} />
              <stop offset="100%" stopColor={themeColors[1]} />
            </linearGradient>
            {timerRunning && (
              <filter id="glow">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            )}
          </defs>

          {/* Background ring */}
          <circle
            cx="140" cy="140" r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />

          {/* Progress ring */}
          <circle
            cx="140" cy="140" r={radius}
            fill="none"
            stroke="url(#ringGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform="rotate(-90 140 140)"
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            filter={timerRunning ? 'url(#glow)' : undefined}
          />
        </svg>

        {/* Timer digits */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-7xl font-bold text-white tabular-nums tracking-tight">
            {mins}:{secs}
          </span>
          <span className="text-white/40 text-sm tracking-widest uppercase font-sans mt-2">
            {modeLabel}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-5">
        <button
          onClick={resetTimer}
          className="p-3 rounded-full bg-white/5 hover:bg-white/10
                     text-white/60 hover:text-white transition-all
                     hover:scale-110 active:scale-95"
        >
          <RotateCcw size={20} />
        </button>
        <button
          onClick={() => setTimerRunning(r => !r)}
          className="p-5 rounded-full text-white transition-all
                     hover:scale-110 active:scale-95 shadow-lg"
          style={{ background: `linear-gradient(135deg, ${themeColors[0]}, ${themeColors[1]})` }}
        >
          {timerRunning ? <Pause size={28} /> : <Play size={28} className="ml-0.5" />}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   COMPONENT — MusicPlayer (Right Column)
   ══════════════════════════════════════════ */
function MusicPlayer({ trackIndex, setTrackIndex, isPlaying, setIsPlaying, fakeProgress, setFakeProgress, volume, setVolume, themeColors }) {
  const track = PLAYLIST[trackIndex];
  const [artTransition, setArtTransition] = useState(false);

  const changeTrack = idx => {
    setArtTransition(true);
    setTimeout(() => setArtTransition(false), 300);
    setTrackIndex(idx);
    setFakeProgress(0);
  };

  const prev = () => changeTrack((trackIndex - 1 + PLAYLIST.length) % PLAYLIST.length);
  const next = () => changeTrack((trackIndex + 1) % PLAYLIST.length);

  // Simulated playback
  useEffect(() => {
    if (!isPlaying) return;
    const iv = setInterval(() => {
      setFakeProgress(p => {
        if (p >= 100) {
          next();
          return 0;
        }
        return p + 0.238;
      });
    }, 300);
    return () => clearInterval(iv);
  }, [isPlaying, trackIndex]);

  const currentSec = Math.floor(fakeProgress * 2.1);
  const currentTime = `${Math.floor(currentSec / 60)}:${String(currentSec % 60).padStart(2, '0')}`;

  return (
    <div className="glass-card flex flex-col h-full p-6 gap-5
                    animate-[fadeSlideUp_0.5s_0.2s_ease_forwards] opacity-0"
         style={{ animationFillMode: 'forwards' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Headphones size={18} className="text-white/60" />
          <h2 className="font-sans text-lg font-semibold text-white">Ambient Sounds</h2>
        </div>
        {isPlaying && (
          <div className="flex items-end h-4 text-white/50">
            <span className="eq-bar" />
            <span className="eq-bar" />
            <span className="eq-bar" />
          </div>
        )}
      </div>

      {/* Album art */}
      <div
        className="relative mx-auto w-48 h-48 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0"
        style={{ boxShadow: `0 12px 40px ${themeColors[0]}66` }}
      >
        <img
          src={track.coverUrl}
          alt={track.title}
          className={`w-full h-full object-cover transition-all duration-300
            ${isPlaying ? 'animate-spin-slow' : ''}
            ${artTransition ? 'scale-95 opacity-60' : 'scale-100 opacity-100'}`}
          style={{ borderRadius: isPlaying ? '50%' : '0' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Track info */}
      <div className="text-center">
        <p className="text-white font-semibold text-lg font-sans truncate">{track.title}</p>
        <p className="text-white/50 text-sm font-sans">{track.artist}</p>
      </div>

      {/* Track selector dots */}
      <div className="flex justify-center gap-2">
        {PLAYLIST.map((_, i) => (
          <button
            key={i}
            onClick={() => changeTrack(i)}
            className={`h-1.5 rounded-full transition-all duration-300
              ${i === trackIndex
                ? 'w-6'
                : 'w-1.5 bg-white/20 hover:bg-white/40'}`}
            style={i === trackIndex
              ? { background: `linear-gradient(90deg, ${themeColors[0]}, ${themeColors[1]})` }
              : undefined}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div
          className="w-full h-1 bg-white/10 rounded-full cursor-pointer overflow-hidden"
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            setFakeProgress(((e.clientX - rect.left) / rect.width) * 100);
          }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(fakeProgress, 100)}%`,
              background: `linear-gradient(90deg, ${themeColors[0]}, ${themeColors[1]})`
            }}
          />
        </div>
        <div className="flex justify-between text-white/40 text-xs tabular-nums font-mono">
          <span>{currentTime}</span>
          <span>3:30</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={prev}
          className="p-2.5 rounded-full text-white/60
                     hover:text-white hover:bg-white/10
                     transition-all hover:scale-110 active:scale-95"
        >
          <SkipBack size={18} />
        </button>
        <button
          onClick={() => setIsPlaying(p => !p)}
          className="p-4 rounded-full text-white transition-all
                     hover:scale-110 active:scale-95 shadow-lg"
          style={{ background: `linear-gradient(135deg, ${themeColors[0]}, ${themeColors[1]})` }}
        >
          {isPlaying ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
        </button>
        <button
          onClick={next}
          className="p-2.5 rounded-full text-white/60
                     hover:text-white hover:bg-white/10
                     transition-all hover:scale-110 active:scale-95"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 mt-auto">
        <Volume2 size={16} className="text-white/40 shrink-0" />
        <input
          type="range"
          min="0" max="100"
          value={volume}
          onChange={e => setVolume(Number(e.target.value))}
        />
        <span className="text-white/30 text-xs w-6 text-right tabular-nums font-mono">{volume}</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   ROOT — App
   ══════════════════════════════════════════ */
export default function App() {
  /* ── Music state ── */
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fakeProgress, setFakeProgress] = useState(0);
  const [volume, setVolume] = useState(75);

  /* ── Task state ── */
  const [tasks, setTasks] = useState(() =>
    JSON.parse(localStorage.getItem('focusflow_tasks') || '[]')
  );
  const [taskInput, setTaskInput] = useState('');
  const [inputShake, setInputShake] = useState(false);

  /* ── Timer state ── */
  const [timerMode, setTimerMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATIONS.focus);
  const [timerRunning, setTimerRunning] = useState(false);

  /* ── Persist tasks ── */
  useEffect(() => {
    localStorage.setItem('focusflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const activeTrack = PLAYLIST[trackIndex];
  const colors = activeTrack.themeColors;

  return (
    <div
      className="min-h-screen w-full overflow-hidden noise-overlay relative"
      style={{
        background: `
          radial-gradient(ellipse at 15% 50%, ${colors[0]}99 0%, transparent 55%),
          radial-gradient(ellipse at 85% 20%, ${colors[1]}99 0%, transparent 55%),
          radial-gradient(ellipse at 60% 85%, ${colors[2]}88 0%, transparent 50%),
          #06060f
        `,
        backgroundSize: '200% 200%',
        transition: 'background 1.5s ease',
      }}
    >
      {/* Main grid — 3 columns on lg+, single column below */}
      <div className="hidden lg:grid grid-cols-[300px_1fr_320px] gap-4 p-4 h-screen max-w-[1600px] mx-auto">
        <TaskManager
          tasks={tasks} setTasks={setTasks}
          taskInput={taskInput} setTaskInput={setTaskInput}
          inputShake={inputShake} setInputShake={setInputShake}
          themeColors={colors}
        />
        <PomodoroTimer
          timerMode={timerMode} setTimerMode={setTimerMode}
          timeLeft={timeLeft} setTimeLeft={setTimeLeft}
          timerRunning={timerRunning} setTimerRunning={setTimerRunning}
          themeColors={colors}
        />
        <MusicPlayer
          trackIndex={trackIndex} setTrackIndex={setTrackIndex}
          isPlaying={isPlaying} setIsPlaying={setIsPlaying}
          fakeProgress={fakeProgress} setFakeProgress={setFakeProgress}
          volume={volume} setVolume={setVolume}
          themeColors={colors}
        />
      </div>

      {/* Mobile / small screens — stacked */}
      <div className="lg:hidden flex flex-col gap-4 p-4 h-screen overflow-y-auto">
        <TaskManager
          tasks={tasks} setTasks={setTasks}
          taskInput={taskInput} setTaskInput={setTaskInput}
          inputShake={inputShake} setInputShake={setInputShake}
          themeColors={colors}
        />
        <PomodoroTimer
          timerMode={timerMode} setTimerMode={setTimerMode}
          timeLeft={timeLeft} setTimeLeft={setTimeLeft}
          timerRunning={timerRunning} setTimerRunning={setTimerRunning}
          themeColors={colors}
        />
        <MusicPlayer
          trackIndex={trackIndex} setTrackIndex={setTrackIndex}
          isPlaying={isPlaying} setIsPlaying={setIsPlaying}
          fakeProgress={fakeProgress} setFakeProgress={setFakeProgress}
          volume={volume} setVolume={setVolume}
          themeColors={colors}
        />
      </div>
    </div>
  );
}
