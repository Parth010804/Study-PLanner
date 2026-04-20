import { useState, useRef, useCallback, useEffect } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Pencil, Minus, Plus } from 'lucide-react';
import { QUOTES } from '../utils/constants';

export default function PomodoroTimer({ timerMode, setTimerMode, timeLeft, setTimeLeft, timerRunning, setTimerRunning, themeColors, durations, setDurations, sessionsToday, onFocusComplete }) {
  const cycleRef = useRef(0);
  const endTimeRef = useRef(null);
  const rafRef = useRef(null);
  const inputRef = useRef(null);
  const [celebrating, setCelebrating] = useState(false);

  const CONFETTI_COLORS = ['#a78bfa', '#06b6d4', '#f59e0b', '#10b981', '#ec4899', '#ffffff'];

  const totalDuration = durations[timerMode] * 60;
  const RING_SIZE = 320;
  const RING_CENTER = 160;
  const RING_RADIUS = 138;
  const RING_STROKE = 10;
  const circumference = 2 * Math.PI * RING_RADIUS;
  const progress = 1 - timeLeft / totalDuration;

  const [isEditingDuration, setIsEditingDuration] = useState(false);
  const [editValue, setEditValue] = useState(durations[timerMode]);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);

  // Auto-focus & select text when edit mode opens
  useEffect(() => {
    if (isEditingDuration) {
      setTimeout(() => { inputRef.current?.focus(); inputRef.current?.select(); }, 30);
    }
  }, [isEditingDuration]);

  const modes = [
    { key: 'focus', label: 'Focus' },
    { key: 'short', label: 'Short Break' },
    { key: 'long', label: 'Long Break' },
  ];

  const switchMode = useCallback((mode) => {
    setTimerRunning(false);
    endTimeRef.current = null;
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    setTimerMode(mode);
    setIsEditingDuration(false);
  }, [setTimerMode, setTimerRunning]);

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

    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('FocusFlow', {
          body: timerMode === 'focus'
            ? '🎯 Focus session complete! Time for a break.'
            : '☕ Break over. Ready to focus?',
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

  const tick = useCallback(() => {
    if (!endTimeRef.current) return;
    const remaining = Math.round((endTimeRef.current - Date.now()) / 1000);
    if (remaining <= 0) {
      setTimeLeft(0);
      setTimerRunning(false);
      endTimeRef.current = null;
      rafRef.current = null;
      handleTimerComplete();
      return;
    }
    setTimeLeft(remaining);
    rafRef.current = requestAnimationFrame(tick);
  }, [handleTimerComplete, setTimeLeft, setTimerRunning]);

  useEffect(() => {
    if (timerRunning) {
      endTimeRef.current = Date.now() + timeLeft * 1000;
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    }
    return () => {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    };
  }, [timerRunning]);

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
    endTimeRef.current = null;
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    setTimeLeft(durations[timerMode] * 60);
  };

  const confirmDuration = () => {
    const clamped = Math.max(1, Math.min(90, editValue));
    const newDurations = { ...durations, [timerMode]: clamped };
    setDurations(newDurations);
    setTimerRunning(false);
    endTimeRef.current = null;
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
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
      <div className="flex flex-col items-center gap-3">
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

      {/* ── Ring + overlay ── */}
      <div className="relative w-full flex justify-center items-center">
        <svg
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="w-full max-w-[260px] md:max-w-[320px] h-auto"
        >
          <defs>
            {/*
              Heat-up gradient: ice blue → violet → amber → fire red
              Reads L→R which maps to empty→full on the ring.
              Always legible on dark, feels increasingly urgent.
            */}
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%"   stopColor="#38bdf8" />  {/* ice blue  — calm start   */}
              <stop offset="35%"  stopColor="#a855f7" />  {/* violet    — building     */}
              <stop offset="70%"  stopColor="#f59e0b" />  {/* amber     — heating up   */}
              <stop offset="100%" stopColor="#ff3d00" />  {/* fire red  — full energy  */}
            </linearGradient>

            {/* Glow — tinted with fire-red so the tip 'burns' */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feFlood floodColor="#f59e0b" floodOpacity="0.4" result="color" />
              <feComposite in="color" in2="blur" operator="in" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Track ring */}
          <circle
            cx={RING_CENTER} cy={RING_CENTER} r={RING_RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={RING_STROKE}
          />

          {/* Wide dim shimmer ring for depth */}
          <circle
            cx={RING_CENTER} cy={RING_CENTER} r={RING_RADIUS}
            fill="none"
            stroke="rgba(56,189,248,0.07)"
            strokeWidth={RING_STROKE + 10}
          />

          {/* Active progress ring */}
          <circle
            cx={RING_CENTER} cy={RING_CENTER} r={RING_RADIUS}
            fill="none" stroke="url(#ringGradient)" strokeWidth={RING_STROKE - 1}
            strokeLinecap="round" strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}
            style={{
              transition: 'stroke-dashoffset 0.8s ease',
              animation: celebrating
                ? 'ringFlash 0.6s ease 3'
                : timerRunning
                  ? 'ringPulse 2s ease-in-out infinite'
                  : 'none',
            }}
            filter="url(#glow)"
          />
        </svg>

        {/* Absolute overlay — always fits inside the ring */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {isEditingDuration ? (
            /* ── Edit mode: compact vertical layout, always inside the ring ── */
            <div className="flex flex-col items-center gap-3">
              {/* Big editable value */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setEditValue(v => Math.max(1, v - 1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 active:scale-90"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
                >
                  <Minus size={18} strokeWidth={2.5} />
                </button>

                <div className="flex flex-col items-center leading-none">
                  <input
                    ref={inputRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={editValue}
                    onChange={e => {
                      const raw = e.target.value.replace(/\D/g, '');
                      const num = parseInt(raw, 10);
                      if (raw === '') setEditValue('');
                      else if (!isNaN(num)) setEditValue(Math.min(90, num));
                    }}
                    onBlur={() => {
                      const num = parseInt(editValue, 10);
                      setEditValue(isNaN(num) ? durations[timerMode] : Math.max(1, Math.min(90, num)));
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter')  { e.preventDefault(); confirmDuration(); }
                      if (e.key === 'Escape') setIsEditingDuration(false);
                    }}
                    className="font-mono font-bold text-white tabular-nums text-center bg-transparent outline-none border-none"
                    style={{
                      fontSize: 'clamp(44px, 12vw, 62px)',
                      width: '2.2ch',
                      caretColor: '#a78bfa',
                      lineHeight: 1,
                    }}
                  />
                  <span className="text-white/35 text-[10px] uppercase tracking-[0.2em] font-semibold mt-1">min</span>
                </div>

                <button
                  onClick={() => setEditValue(v => Math.min(90, v + 1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 active:scale-90"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
                >
                  <Plus size={18} strokeWidth={2.5} />
                </button>
              </div>

              {/* Set button */}
              <button
                onClick={confirmDuration}
                className="px-8 py-2 rounded-2xl text-sm font-bold text-white transition-all hover:brightness-110 hover:scale-105 active:scale-95 shadow-xl"
                style={{ background: 'linear-gradient(135deg, #a78bfa, #06b6d4)' }}
              >
                ✓ Set
              </button>

              {/* Cancel */}
              <button
                onClick={() => setIsEditingDuration(false)}
                className="text-white/25 text-xs hover:text-white/50 transition-colors"
              >
                cancel
              </button>
            </div>
          ) : (
            /* ── Normal mode: time is a big clickable button ── */
            <div className="flex flex-col items-center gap-2">
              {/* Celebration overlay */}
              {celebrating && (
                <span className="absolute font-semibold text-base text-white" style={{ top: '42%', transform: 'translateY(-50%)' }}>
                  🎯 Session complete!
                </span>
              )}

              {/* Clickable time — opens edit mode */}
              <button
                onClick={() => { if (!timerRunning) { setEditValue(durations[timerMode]); setIsEditingDuration(true); } }}
                title={timerRunning ? undefined : 'Click to change duration'}
                className="group flex flex-col items-center leading-none"
                style={{ opacity: celebrating ? 0 : 1, transition: 'opacity 0.3s ease', cursor: timerRunning ? 'default' : 'pointer' }}
              >
                <span
                  className="font-mono font-bold text-white tabular-nums tracking-tighter transition-all duration-200"
                  style={{ fontSize: 'clamp(52px, 14vw, 72px)' }}
                >
                  {mins}:{secs}
                </span>
                {!timerRunning && (
                  <span className="text-white/0 group-hover:text-white/30 text-[10px] uppercase tracking-[0.2em] font-semibold transition-all duration-300 mt-0.5">
                    tap to edit
                  </span>
                )}
              </button>

              {/* Mode label with pencil */}
              <button
                onClick={() => { setEditValue(durations[timerMode]); setIsEditingDuration(true); }}
                className="flex items-center gap-1.5 group px-3 py-1 rounded-full transition-all duration-200 hover:bg-white/8"
                style={{ opacity: celebrating ? 0 : 1, transition: 'opacity 0.3s ease' }}
              >
                <span className="text-white/40 text-[10px] tracking-[0.2em] uppercase font-semibold font-sans">{modeLabel}</span>
                <Pencil size={10} className="text-white/20 group-hover:text-white/60 transition-colors" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-5">
          <button onClick={resetTimer} className="p-3 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer text-white/60 hover:text-white" style={{ minWidth: 44, minHeight: 44, background: 'rgba(255,255,255,0.08)' }}>
            <RotateCcw size={20} />
          </button>
          <button onClick={() => setTimerRunning(r => !r)} className="p-5 rounded-full text-white transition-all hover:scale-110 active:scale-95 shadow-lg" style={{ background: `linear-gradient(135deg, ${themeColors[0]}, ${themeColors[1]})` }}>
            {timerRunning ? <Pause size={28} /> : <Play size={28} className="ml-0.5" />}
          </button>
          <button onClick={() => { const order = ['focus', 'short', 'long']; const nextIdx = (order.indexOf(timerMode) + 1) % order.length; switchMode(order[nextIdx]); }} className="p-3 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer text-white/60 hover:text-white" style={{ minWidth: 44, minHeight: 44, background: 'rgba(255,255,255,0.08)' }}>
            <SkipForward size={20} />
          </button>
        </div>

        {!timerRunning && (
          <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Space to start · R to reset · 1 / 2 / 3 for modes
          </p>
        )}
      </div>

      <div className="w-full relative" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <span className="absolute top-3 left-2 text-3xl select-none" style={{ opacity: 0.15, color: 'white', lineHeight: 1 }}>&ldquo;</span>
        <div className="py-4 px-6">
          <p className="font-sans text-sm italic text-center mx-auto" style={{ color: 'rgba(255,255,255,0.45)', letterSpacing: '0.01em', maxWidth: '480px', opacity: quoteVisible ? 1 : 0, transition: 'opacity 0.5s ease' }}>
            {QUOTES[quoteIndex]}
          </p>
        </div>
      </div>
    </div>
  );
}
