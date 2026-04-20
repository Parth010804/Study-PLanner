import { useState, useCallback, useEffect } from 'react';
import TaskManager from './components/TaskManager';
import PomodoroTimer from './components/PomodoroTimer';
import MusicPlayer from './components/MusicPlayer';
import StatsSidebar from './components/StatsSidebar';
import { storage, KEYS, updateStreakOnSessionComplete, getTodayString } from './utils/storage';
import { useMusic } from './hooks/useMusic';
import { BarChart3, X } from 'lucide-react';

export default function App() {
  const [renderTrigger, setRenderTrigger] = useState(0);
  const [showStats, setShowStats] = useState(false);

  /* ── Music (delegated to useMusic hook) ── */
  const music = useMusic();

  /* ── Task state ── */
  const [tasks, setTasks] = useState(() => storage.get(KEYS.TASKS));
  useEffect(() => {
    storage.set(KEYS.TASKS, tasks);
  }, [tasks]);

  /* ── Timer durations ── */
  const [durations, setDurations] = useState(() => storage.get(KEYS.DURATIONS));
  useEffect(() => {
    storage.set(KEYS.DURATIONS, durations);
  }, [durations]);

  /* ── Timer state ── */
  const [timerMode, setTimerMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(durations.focus * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  /* ── Sessions ── */
  const [sessionsToday, setSessionsToday] = useState(0); // Visual counter

  const handleFocusComplete = useCallback(() => {
    setSessionsToday(prev => prev + 1);
    
    // Add time to storage
    const today = getTodayString();
    storage.update(KEYS.SESSIONS, (sessions) => {
      const updated = { ...sessions };
      updated[today] = (updated[today] || 0) + durations.focus;
      return updated;
    });

    updateStreakOnSessionComplete();
    setRenderTrigger(prev => prev + 1); // Refresh Stats
  }, [durations.focus]);

  /* ── Shortcuts & Tab Title ── */
  useEffect(() => {
    if (timerRunning) {
      const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
      const ss = String(timeLeft % 60).padStart(2, '0');
      const label = timerMode === 'focus' ? '🎯 Focus' : timerMode === 'short' ? '☕ Break' : '🌿 Long Break';
      document.title = `${mm}:${ss} — ${label} | FocusFlow`;
    } else {
      document.title = 'FocusFlow — Study Planner';
    }
  }, [timeLeft, timerRunning, timerMode]);

  useEffect(() => {
    const handler = (e) => {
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

  /* ── PWA ── */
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

  const colors = music.theme?.colors ?? ['#0f0c29', '#302b63', '#24243e'];

  return (
    <div
      className="h-screen w-full noise-overlay relative overflow-hidden"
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
      {/* ── Top-right Floating Button to toggle Stats ── */}
      <button
        onClick={() => setShowStats(true)}
        className="fixed top-4 right-4 z-40 p-3 rounded-full bg-white/10 hover:bg-white/20 
                   border border-white/15 text-white/80 hover:text-white shadow-xl
                   transition-all flex items-center justify-center active:scale-95"
      >
        <BarChart3 size={20} />
      </button>

      {/* ── Stats Drawer (Slides in from right) ── */}
      <div 
        className={`fixed inset-y-0 right-0 w-80 max-w-full sm:w-[360px] 
                    bg-black/40 backdrop-blur-3xl border-l border-white/10 
                    p-6 z-50 transform transition-transform duration-300 shadow-2xl
                    ${showStats ? 'translate-x-0' : 'translate-x-[105%]'}`}
      >
        <button 
          onClick={() => setShowStats(false)} 
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/5 hover:bg-white/15 
                     text-white/50 hover:text-white transition-all active:scale-90"
        >
          <X size={20} />
        </button>
        <div className="h-full pt-10">
          <StatsSidebar streak={storage.get(KEYS.STREAK)} triggerRender={renderTrigger} />
        </div>
      </div>

      {/* ── Desktop (lg+): 3 columns, nothing scrolls ── */}
      <div className="hidden lg:grid grid-cols-[300px_1fr_320px] gap-4 p-4 h-full max-w-[1600px] mx-auto overflow-hidden">
        <TaskManager tasks={tasks} setTasks={setTasks} themeColors={colors} />
        <PomodoroTimer
          timerMode={timerMode} setTimerMode={setTimerMode}
          timeLeft={timeLeft} setTimeLeft={setTimeLeft}
          timerRunning={timerRunning} setTimerRunning={setTimerRunning}
          themeColors={colors} durations={durations} setDurations={setDurations}
          sessionsToday={sessionsToday} onFocusComplete={handleFocusComplete}
        />
        <MusicPlayer {...music} />
      </div>

      {/*
        ── Tablet (md → lg): 2 columns ──
        Left  : Timer — full height, never scrolls, fixed in place.
        Right : scrollable column — TaskManager then MusicPlayer stacked.
                One panel fills the screen, scroll down to reveal the next.
      */}
      <div className="hidden md:flex lg:hidden gap-4 p-4 h-full overflow-hidden">

        {/* LEFT — Timer: fixed width, full height, no scroll */}
        <div className="w-[300px] flex-shrink-0 h-full">
          <PomodoroTimer
            timerMode={timerMode} setTimerMode={setTimerMode}
            timeLeft={timeLeft} setTimeLeft={setTimeLeft}
            timerRunning={timerRunning} setTimerRunning={setTimerRunning}
            themeColors={colors} durations={durations} setDurations={setDurations}
            sessionsToday={sessionsToday} onFocusComplete={handleFocusComplete}
          />
        </div>

        {/* RIGHT — scrollable column: panels snap one at a time */}
        <div className="flex-1 overflow-y-auto scroll-smooth relative"
             style={{ scrollSnapType: 'y mandatory' }}>
          {/* Panel 1: Tasks */}
          <div className="h-full pb-4 relative" style={{ scrollSnapAlign: 'start' }}>
            <TaskManager tasks={tasks} setTasks={setTasks} themeColors={colors} />
            {/* Swipe hint */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none">
              <span className="text-white/25 text-[10px] font-medium tracking-widest uppercase">Music</span>
              <svg className="swipe-hint w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          {/* Panel 2: Music */}
          <div className="h-full pb-4" style={{ scrollSnapAlign: 'start' }}>
            <MusicPlayer {...music} />
          </div>
        </div>
      </div>

      {/*
        ── Mobile (<md): single column, one panel per viewport ──
        Timer → Music → Tasks. Each fills full screen. Scroll to switch.
      */}
      <div className="md:hidden h-full overflow-y-auto"
           style={{ scrollSnapType: 'y mandatory' }}>
        {/* Snap 1: Timer */}
        <div className="h-full p-3 relative" style={{ scrollSnapAlign: 'start' }}>
          <PomodoroTimer
            timerMode={timerMode} setTimerMode={setTimerMode}
            timeLeft={timeLeft} setTimeLeft={setTimeLeft}
            timerRunning={timerRunning} setTimerRunning={setTimerRunning}
            themeColors={colors} durations={durations} setDurations={setDurations}
            sessionsToday={sessionsToday} onFocusComplete={handleFocusComplete}
          />
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 pointer-events-none">
            <span className="text-white/25 text-[9px] font-medium tracking-widest uppercase">Music below</span>
            <svg className="swipe-hint w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {/* Snap 2: Music */}
        <div className="h-full p-3" style={{ scrollSnapAlign: 'start' }}>
          <MusicPlayer {...music} />
        </div>
        {/* Snap 3: Tasks */}
        <div className="h-full p-3" style={{ scrollSnapAlign: 'start' }}>
          <TaskManager tasks={tasks} setTasks={setTasks} themeColors={colors} />
        </div>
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
