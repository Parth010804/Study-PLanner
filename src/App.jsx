import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus, X, Check, Play, Pause, SkipBack, SkipForward,
  RotateCcw, Volume2, ListChecks, Headphones, Pencil, Minus
} from 'lucide-react';

/* ━━━━━━━ PLAYLIST DATA ━━━━━━━ */
const PLAYLIST = [
  {
    id: 1, title: "Neon Drift", artist: "Synthwave Radio",
    coverUrl: "https://picsum.photos/id/1081/300/300",
    themeColors: ["#0f0c29", "#302b63", "#24243e"]
  },
  {
    id: 2, title: "Forest Rain", artist: "Ambient Collective",
    coverUrl: "https://picsum.photos/id/15/300/300",
    themeColors: ["#134e5e", "#1a3a2a", "#0d2b1a"]
  },
  {
    id: 3, title: "Golden Hour", artist: "Lo-fi Café",
    coverUrl: "https://picsum.photos/id/429/300/300",
    themeColors: ["#3d1c00", "#8b4513", "#5c2a00"]
  },
  {
    id: 4, title: "Arctic Pulse", artist: "Cryo Beats",
    coverUrl: "https://picsum.photos/id/392/300/300",
    themeColors: ["#001f3f", "#003366", "#0a1628"]
  }
];

const DEFAULT_DURATIONS = { focus: 25, short: 5, long: 15 };

const QUOTES = [
  "Deep work is the superpower of the 21st century.",
  "You don't have to be extreme, just consistent.",
  "One focused hour beats three distracted ones.",
  "The expert was once a beginner who refused to quit.",
  "Small progress is still progress.",
  "Discipline is choosing between what you want now and what you want most.",
  "Your future self is watching you right now through memories.",
  "Energy flows where attention goes.",
  "Done is better than perfect. Start anyway.",
  "Protect your focus like it\u2019s your most valuable asset \u2014 because it is.",
  "The pain of discipline weighs ounces. The pain of regret weighs tons.",
  "Every session counts. Every minute matters.",
  "Distraction is the enemy of greatness.",
  "Show up. Do the work. Trust the process.",
  "You are one focused session away from a breakthrough.",
];

/* ━━━━━━━ CATEGORIES DATA ━━━━━━━ */
const CATEGORIES = [
  { id: 'general', label: 'General', color: '#94a3b8' },
  { id: 'math',    label: 'Math',    color: '#f59e0b' },
  { id: 'science', label: 'Science', color: '#10b981' },
  { id: 'cs',      label: 'CS',      color: '#6366f1' },
  { id: 'english', label: 'English', color: '#ec4899' },
  { id: 'history', label: 'History', color: '#f97316' },
];

/* ══════════════════════════════════════════
   COMPONENT — TaskManager (Left Column)
   ══════════════════════════════════════════ */
function TaskManager({ tasks, setTasks, taskInput, setTaskInput, inputShake, setInputShake, themeColors }) {
  const inputRef = useRef(null);
  const done = tasks.filter(t => t.done).length;

  const [selectedCategory, setSelectedCategory] = useState('general');
  const [filterCategory, setFilterCategory] = useState('all');
  const [removingId, setRemovingId] = useState(null);
  const [newTaskId, setNewTaskId] = useState(null);
  const [completingId, setCompletingId] = useState(null);

  const addTask = () => {
    const text = taskInput.trim();
    if (!text) {
      setInputShake(true);
      setTimeout(() => setInputShake(false), 350);
      return;
    }
    const newTask = { id: Date.now(), text, done: false, category: selectedCategory };
    setTasks(prev => [newTask, ...prev]);
    setNewTaskId(newTask.id);
    setTaskInput('');
    inputRef.current?.focus();
    setTimeout(() => setNewTaskId(null), 400);
  };

  const toggleTask = id => {
    setCompletingId(id);
    setTimeout(() => setCompletingId(null), 400);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = id => {
    setRemovingId(id);
    setTimeout(() => {
      setTasks(prev => prev.filter(t => t.id !== id));
      setRemovingId(null);
    }, 300);
  };

  const handleKeyDown = e => { if (e.key === 'Enter') addTask(); };

  /* Filter tasks */
  const visibleTasks = filterCategory === 'all'
    ? tasks
    : tasks.filter(t => (t.category || 'general') === filterCategory);

  /* Categories that have at least 1 task */
  const usedCategories = CATEGORIES.filter(c =>
    tasks.some(t => (t.category || 'general') === c.id)
  );

  const selectedCat = CATEGORIES.find(c => c.id === selectedCategory);

  return (
    <div className="glass-card flex flex-col lg:h-full p-5 lg:p-6 gap-3 animate-[fadeSlideUp_0.5s_ease_forwards]">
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

      {/* Input row: [input] [category dot] [+ button] */}
      <div className={`flex items-center gap-2 mb-1 ${inputShake ? 'animate-shake' : ''}`}>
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
        {/* Category cycling dot */}
        <div className="relative group">
          <button
            type="button"
            onClick={() => {
              const idx = CATEGORIES.findIndex(c => c.id === selectedCategory);
              setSelectedCategory(CATEGORIES[(idx + 1) % CATEGORIES.length].id);
            }}
            className="w-8 h-8 rounded-full flex-shrink-0
                       border-2 border-white/20 cursor-pointer
                       transition-all hover:scale-110 active:scale-95"
            style={{ background: selectedCat?.color, minWidth: 32, minHeight: 32 }}
            aria-label={`Category: ${selectedCat?.label}`}
          />
          {/* Tooltip */}
          <span
            className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2
                       px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap
                       opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{ background: 'rgba(15,12,41,0.9)', color: selectedCat?.color, border: `1px solid ${selectedCat?.color}40` }}
          >
            {selectedCat?.label}
          </span>
        </div>
        <button
          onClick={addTask}
          className="p-2.5 rounded-xl border border-white/10 bg-white/5
                     hover:bg-white/10 text-white/60 hover:text-white
                     transition-all duration-200 active:scale-95"
          style={{ minWidth: 44, minHeight: 44 }}
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Category filter bar */}
      {usedCategories.length > 0 && (
        <div className="flex gap-1.5 flex-wrap mb-1">
          <button
            onClick={() => setFilterCategory('all')}
            className="px-3 py-1 rounded-full text-xs cursor-pointer transition-all duration-200 border"
            style={filterCategory === 'all'
              ? { background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.3)', color: 'rgba(255,255,255,0.8)' }
              : { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
            }
          >
            All
          </button>
          {usedCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(filterCategory === cat.id ? 'all' : cat.id)}
              className="px-3 py-1 rounded-full text-xs cursor-pointer transition-all duration-200 border flex items-center gap-1.5"
              style={filterCategory === cat.id
                ? { background: `${cat.color}20`, borderColor: cat.color, color: cat.color }
                : { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
              }
            >
              <span className="w-2 h-2 rounded-full" style={{ background: cat.color }} />
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Task list */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0 max-h-[400px] lg:max-h-none">
        {visibleTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3"
               style={{ animation: 'taskSlideIn 0.4s ease forwards' }}>
            <div className="text-4xl opacity-20">✓</div>
            <p className="text-white/30 text-sm text-center font-sans">
              {filterCategory === 'all'
                ? 'No tasks yet. Add one above.'
                : `No ${filterCategory} tasks.`}
            </p>
          </div>
        ) : (
          visibleTasks.map(task => {
            const cat = CATEGORIES.find(c => c.id === (task.category || 'general')) || CATEGORIES[0];
            const isRemoving = task.id === removingId;
            const isNew = task.id === newTaskId;
            const isCompleting = task.id === completingId;

            let animation = 'none';
            if (isRemoving) animation = 'taskSlideOut 0.3s ease forwards';
            else if (isNew) animation = 'taskSlideIn 0.35s ease forwards';
            else if (isCompleting) animation = 'taskComplete 0.35s ease';

            return (
              <div
                key={task.id}
                className="group flex items-center gap-3 p-3 rounded-xl
                           bg-white/[0.03] hover:bg-white/[0.07]
                           border border-white/[0.05] hover:border-white/10
                           transition-all duration-200 cursor-pointer"
                style={{
                  borderLeft: `3px solid ${cat.color}40`,
                  animation,
                  overflow: isRemoving ? 'hidden' : undefined
                }}
                onMouseEnter={e => e.currentTarget.style.borderLeftColor = cat.color}
                onMouseLeave={e => e.currentTarget.style.borderLeftColor = `${cat.color}40`}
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

                {/* Category label pill */}
                {cat.id !== 'general' && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full flex-shrink-0 opacity-60"
                    style={{ background: `${cat.color}20`, color: cat.color, fontSize: '10px' }}
                  >
                    {cat.label}
                  </span>
                )}

                {/* Delete */}
                <button
                  onClick={e => { e.stopPropagation(); deleteTask(task.id); }}
                  className="task-delete-btn opacity-0 group-hover:opacity-100 transition-opacity
                             duration-200 text-white/40 hover:text-red-400 p-1"
                  style={{ minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   COMPONENT — PomodoroTimer (Center Column)
   ══════════════════════════════════════════ */
function PomodoroTimer({ timerMode, setTimerMode, timeLeft, setTimeLeft, timerRunning, setTimerRunning, themeColors, durations, setDurations, sessionsToday, onFocusComplete }) {
  const cycleRef = useRef(0);
  const [celebrating, setCelebrating] = useState(false);

  const CONFETTI_COLORS = ['#a78bfa','#06b6d4','#f59e0b','#10b981','#ec4899','#ffffff'];

  const totalDuration = durations[timerMode] * 60;
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const progress = 1 - timeLeft / totalDuration;

  /* Duration editor state */
  const [isEditingDuration, setIsEditingDuration] = useState(false);
  const [editValue, setEditValue] = useState(durations[timerMode]);

  /* Quote ticker state */
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);

  const modes = [
    { key: 'focus', label: 'Focus' },
    { key: 'short', label: 'Short Break' },
    { key: 'long', label: 'Long Break' },
  ];

  const switchMode = useCallback((mode) => {
    setTimerMode(mode);
    setTimerRunning(false);
    setIsEditingDuration(false);
  }, [setTimerMode, setTimerRunning]);

  /* When mode changes, reset timeLeft to that mode's duration */
  useEffect(() => {
    setTimeLeft(durations[timerMode] * 60);
  }, [timerMode, durations, setTimeLeft]);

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

  const handleTimerComplete = useCallback(() => {
    playChime();

    // Browser notification
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('FocusFlow', {
          body: timerMode === 'focus'
            ? '\uD83C\uDFAF Focus session complete! Time for a break.'
            : '\u2615 Break over. Ready to focus?',
          icon: '/vite.svg'
        });
      }
    } catch { /* ignore */ }

    if (timerMode === 'focus') {
      setCelebrating(true);
      setTimeout(() => setCelebrating(false), 2500);
      onFocusComplete();
      cycleRef.current += 1;
      const nextMode = cycleRef.current % 4 === 0 ? 'long' : 'short';
      setTimeout(() => setTimerMode(nextMode), 500);
    } else {
      setTimeout(() => setTimerMode('focus'), 500);
    }
  }, [timerMode, playChime, onFocusComplete, setTimerMode]);

  /* FIX 1: Proper timer effect with cleanup — only timerRunning as dependency */
  useEffect(() => {
    if (!timerRunning) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimerRunning(false);
          handleTimerComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerRunning]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Quote rotation */
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteVisible(false);
      setTimeout(() => {
        setQuoteIndex(prev => (prev + 1) % QUOTES.length);
        setQuoteVisible(true);
      }, 500);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const resetTimer = () => {
    setTimerRunning(false);
    setTimeLeft(durations[timerMode] * 60);
  };

  const confirmDuration = () => {
    const clamped = Math.max(1, Math.min(90, editValue));
    const newDurations = { ...durations, [timerMode]: clamped };
    setDurations(newDurations);
    setTimerRunning(false);
    setTimeLeft(clamped * 60);
    setIsEditingDuration(false);
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  const modeLabel = timerMode === 'focus' ? 'Focus Session' : timerMode === 'short' ? 'Short Break' : 'Long Break';

  return (
    <div className="glass-card flex flex-col items-center justify-between lg:h-full p-5 lg:p-8 gap-6 lg:gap-0
                    animate-[fadeSlideUp_0.5s_0.1s_ease_forwards] opacity-0 relative overflow-hidden"
         style={{ animationFillMode: 'forwards' }}
    >
      {/* Confetti burst */}
      {celebrating && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl z-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                left: `${20 + Math.random() * 60}%`,
                top: '40%',
                width: `${4 + Math.random() * 6}px`,
                height: `${4 + Math.random() * 6}px`,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                background: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
                animation: `confettiFall ${0.8 + Math.random() * 1.2}s ease-out ${Math.random() * 0.4}s forwards`
              }}
            />
          ))}
        </div>
      )}
      {/* Top section */}
      <div className="flex flex-col items-center gap-3">
        {/* Mode tabs */}
        <div className="flex gap-1 p-1 rounded-2xl bg-white/5 border border-white/10">
          {modes.map(m => (
            <button
              key={m.key}
              onClick={() => switchMode(m.key)}
              className={`px-3 py-2 rounded-xl text-xs md:text-sm font-sans font-medium transition-all duration-200
                ${timerMode === m.key
                  ? 'bg-white/15 text-white shadow-lg'
                  : 'text-white/40 hover:text-white/70'}`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Session counter badge */}
        <div
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs transition-opacity duration-300"
          style={{
            background: 'rgba(255,255,255,0.07)',
            color: 'rgba(255,255,255,0.5)',
            opacity: sessionsToday === 0 ? 0 : 1
          }}
        >
          🔥 {sessionsToday} session{sessionsToday !== 1 ? 's' : ''} today
        </div>
      </div>

      {/* Center: SVG ring + digits */}
      <div className="relative" style={{ maxWidth: 280 }}>
        <svg width="100%" height="100%" viewBox="0 0 280 280" className="max-w-[240px] md:max-w-[280px] mx-auto">
          <defs>
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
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
            stroke="url(#ringGradient)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform="rotate(-90 140 140)"
            style={{
              transition: 'stroke-dashoffset 0.8s ease',
              animation: celebrating
                ? 'ringFlash 0.6s ease 3'
                : timerRunning ? 'ringPulse 2s ease-in-out infinite' : 'none'
            }}
            filter="url(#glow)"
          />
        </svg>

        {/* Timer digits */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono font-bold text-white tabular-nums tracking-tight" style={{ fontSize: 'clamp(3.5rem, 15vw, 5rem)' }}>
            {mins}:{secs}
          </span>

          {/* Mode label OR duration editor */}
          {isEditingDuration ? (
            <div
              className="flex items-center gap-3 mt-3"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '9999px',
                padding: '8px 16px'
              }}
            >
              <button
                onClick={() => setEditValue(v => Math.max(1, v - 1))}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-lg
                           transition-all flex items-center justify-center active:scale-90"
              >
                <Minus size={16} />
              </button>
              <span className="font-mono text-white font-bold text-xl w-8 text-center tabular-nums">
                {editValue}
              </span>
              <button
                onClick={() => setEditValue(v => Math.min(90, v + 1))}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-lg
                           transition-all flex items-center justify-center active:scale-90"
              >
                <Plus size={16} />
              </button>
              <span className="text-white/40 text-sm">min</span>
              <button
                onClick={confirmDuration}
                className="px-4 py-1.5 rounded-full text-sm font-semibold text-white transition-all
                           hover:brightness-115 hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #a78bfa, #06b6d4)' }}
              >
                ✓ Set
              </button>
            </div>
          ) : (
            <div className="relative mt-2">
              {/* Celebration message */}
              <div style={{
                opacity: celebrating ? 1 : 0,
                transition: 'all 0.3s ease',
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: celebrating ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.8)',
                whiteSpace: 'nowrap'
              }}>
                <span className="text-white font-semibold text-base">
                  🎯 Session complete!
                </span>
              </div>
              {/* Normal mode label */}
              <button
                onClick={() => { setEditValue(durations[timerMode]); setIsEditingDuration(true); }}
                className="flex items-center gap-1.5 group cursor-pointer"
                style={{ opacity: celebrating ? 0 : 1, transition: 'opacity 0.3s ease' }}
              >
                <span className="text-white/40 text-sm tracking-widest uppercase font-sans">
                  {modeLabel}
                </span>
                <Pencil size={12} className="text-white/20 group-hover:text-white/50 transition-colors" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-5">
          <button
            onClick={resetTimer}
            className="p-3 rounded-full transition-all duration-200
                       hover:scale-110 active:scale-95 cursor-pointer
                       text-white/60 hover:text-white"
            style={{ minWidth: 44, minHeight: 44, background: 'rgba(255,255,255,0.08)' }}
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
          <button
            onClick={() => {
              const order = ['focus', 'short', 'long'];
              const nextIdx = (order.indexOf(timerMode) + 1) % order.length;
              switchMode(order[nextIdx]);
            }}
            className="p-3 rounded-full transition-all duration-200
                       hover:scale-110 active:scale-95 cursor-pointer
                       text-white/60 hover:text-white"
            style={{ minWidth: 44, minHeight: 44, background: 'rgba(255,255,255,0.08)' }}
          >
            <SkipForward size={20} />
          </button>
        </div>

        {/* Keyboard hints — only when paused */}
        {!timerRunning && (
          <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Space to start · R to reset · 1 / 2 / 3 for modes
          </p>
        )}
      </div>

      {/* Quote ticker */}
      <div className="w-full relative" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <span className="absolute top-3 left-2 text-3xl select-none" style={{ opacity: 0.15, color: 'white', lineHeight: 1 }}>&ldquo;</span>
        <div className="py-4 px-6">
          <p
            className="font-sans text-sm italic text-center mx-auto"
            style={{
              color: 'rgba(255,255,255,0.45)',
              letterSpacing: '0.01em',
              maxWidth: '480px',
              opacity: quoteVisible ? 1 : 0,
              transition: 'opacity 0.5s ease'
            }}
          >
            {QUOTES[quoteIndex]}
          </p>
        </div>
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
    <div className="glass-card flex flex-col lg:h-full p-5 lg:p-6 gap-5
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
        className="relative mx-auto w-36 h-36 md:w-44 md:h-44 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0"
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
      <div className="text-center mt-4">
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
              background: 'linear-gradient(90deg, #a78bfa, #06b6d4)'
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
          style={{ minWidth: 44, minHeight: 44 }}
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
          style={{ minWidth: 44, minHeight: 44 }}
          className="p-2.5 rounded-full text-white/60
                     hover:text-white hover:bg-white/10
                     transition-all hover:scale-110 active:scale-95"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 mt-4">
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

  /* ── Custom durations (in minutes) ── */
  const [durations, setDurationsRaw] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('focusflow_durations'));
      if (saved && saved.focus) return saved;
    } catch { /* ignore */ }
    return { ...DEFAULT_DURATIONS };
  });
  const setDurations = (d) => {
    setDurationsRaw(d);
    localStorage.setItem('focusflow_durations', JSON.stringify(d));
  };

  /* ── Timer state ── */
  const [timerMode, setTimerMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('focusflow_durations'));
      if (saved && saved.focus) return saved.focus * 60;
    } catch { /* ignore */ }
    return DEFAULT_DURATIONS.focus * 60;
  });
  const [timerRunning, setTimerRunning] = useState(false);

  /* ── Session counter ── */
  const [sessionsToday, setSessionsToday] = useState(() => {
    try {
      const saved = localStorage.getItem('focusflow_sessions');
      const data = saved ? JSON.parse(saved) : null;
      const today = new Date().toDateString();
      return data?.date === today ? data.count : 0;
    } catch { return 0; }
  });

  const handleFocusComplete = useCallback(() => {
    setSessionsToday(prev => {
      const next = prev + 1;
      localStorage.setItem('focusflow_sessions', JSON.stringify({
        date: new Date().toDateString(),
        count: next
      }));
      return next;
    });
  }, []);

  /* ── Persist tasks ── */
  useEffect(() => {
    localStorage.setItem('focusflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  /* ── 4A: Dynamic browser tab title ── */
  useEffect(() => {
    if (timerRunning) {
      const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
      const ss = String(timeLeft % 60).padStart(2, '0');
      const label = timerMode === 'focus' ? '\uD83C\uDFAF Focus' : timerMode === 'short' ? '\u2615 Break' : '\uD83C\uDF3F Long Break';
      document.title = `${mm}:${ss} \u2014 ${label} | FocusFlow`;
    } else {
      document.title = 'FocusFlow \u2014 Study Planner';
    }
  }, [timeLeft, timerRunning, timerMode]);

  /* ── 4C: Keyboard shortcuts ── */
  useEffect(() => {
    const handler = (e) => {
      // Don't fire if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setTimerRunning(r => !r);
      } else if (e.key === 'r' || e.key === 'R') {
        setTimerRunning(false);
        setTimeLeft(durations[timerMode] * 60);
      } else if (e.key === '1') {
        setTimerMode('focus');
        setTimerRunning(false);
      } else if (e.key === '2') {
        setTimerMode('short');
        setTimerRunning(false);
      } else if (e.key === '3') {
        setTimerMode('long');
        setTimerRunning(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [timerMode, durations]);

  /* ── 4D: Request notification permission on mount ── */
  useEffect(() => {
    try {
      if (typeof Notification !== 'undefined' && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    } catch { /* ignore */ }
  }, []);

  /* ── PWA install prompt ── */
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setTimeout(() => setShowInstallPrompt(true), 5000);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setShowInstallPrompt(false);
    setDeferredPrompt(null);
  };

  const activeTrack = PLAYLIST[trackIndex];
  const colors = activeTrack.themeColors;

  const timerProps = {
    timerMode, setTimerMode,
    timeLeft, setTimeLeft,
    timerRunning, setTimerRunning,
    themeColors: colors,
    durations, setDurations,
    sessionsToday,
    onFocusComplete: handleFocusComplete
  };

  const musicPlayerEl = (
    <MusicPlayer
      trackIndex={trackIndex} setTrackIndex={setTrackIndex}
      isPlaying={isPlaying} setIsPlaying={setIsPlaying}
      fakeProgress={fakeProgress} setFakeProgress={setFakeProgress}
      volume={volume} setVolume={setVolume}
      themeColors={colors}
    />
  );

  const taskManagerEl = (
    <TaskManager
      tasks={tasks} setTasks={setTasks}
      taskInput={taskInput} setTaskInput={setTaskInput}
      inputShake={inputShake} setInputShake={setInputShake}
      themeColors={colors}
    />
  );

  return (
    <div
      className="min-h-screen w-full noise-overlay relative"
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
      {/* ── Desktop: 3 columns ── */}
      <div className="hidden lg:grid grid-cols-[300px_1fr_320px] gap-4 p-4 h-screen max-w-[1600px] mx-auto">
        {taskManagerEl}
        <PomodoroTimer {...timerProps} />
        {musicPlayerEl}
      </div>

      {/* ── Tablet (md–lg): 2 columns ── */}
      <div className="hidden md:grid lg:hidden grid-cols-[280px_1fr] gap-4 p-4 min-h-screen">
        {taskManagerEl}
        <div className="flex flex-col gap-4">
          <PomodoroTimer {...timerProps} />
          {musicPlayerEl}
        </div>
      </div>

      {/* ── Mobile (<md): single column stacked ── */}
      <div className="md:hidden flex flex-col gap-4 p-4 min-h-screen pb-8">
        <PomodoroTimer {...timerProps} />
        {musicPlayerEl}
        {taskManagerEl}
      </div>

      {/* ── PWA Install Banner ── */}
      {showInstallPrompt && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50
                        flex items-center gap-3 px-5 py-3 rounded-2xl
                        border border-white/15 shadow-2xl"
          style={{ background: 'rgba(15,12,41,0.92)', backdropFilter: 'blur(20px)' }}
        >
          <span className="text-2xl">📲</span>
          <div>
            <p className="text-white text-sm font-semibold">Install FocusFlow</p>
            <p className="text-white/50 text-xs">Add to home screen for best experience</p>
          </div>
          <button onClick={handleInstall}
            className="px-4 py-1.5 rounded-xl text-sm font-semibold text-white
                       hover:brightness-110 active:scale-95 transition-all"
            style={{ background: 'linear-gradient(135deg, #a78bfa, #06b6d4)' }}
          >
            Install
          </button>
          <button onClick={() => setShowInstallPrompt(false)}
            className="text-white/30 hover:text-white/60 text-lg ml-1 transition-colors"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
