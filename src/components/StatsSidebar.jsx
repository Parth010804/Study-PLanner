import { Download, Upload, Activity, Flame, Clock } from 'lucide-react';
import { getTodayFocusTime, getWeeklyFocusTime, storage, KEYS } from '../utils/storage';

export default function StatsSidebar({ streak, triggerRender }) {
  const todayMins = getTodayFocusTime();
  const weekMins = getWeeklyFocusTime();

  const handleExport = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const success = storage.importData(ev.target.result);
      if (success) {
        alert('Data imported successfully! The app will now reload.');
        window.location.reload();
      } else {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <Activity size={20} className="text-white/60" />
        <h2 className="font-sans text-xl font-semibold text-white">Your Stats</h2>
      </div>

      {/* Streak */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400">
            <Flame size={20} />
          </div>
          <div>
            <p className="text-white font-semibold">{streak.count} Day{streak.count !== 1 ? 's' : ''}</p>
            <p className="text-white/40 text-xs">Current Streak</p>
          </div>
        </div>
      </div>

      {/* Today */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-white font-semibold font-mono tabular-nums">{todayMins}m</p>
            <p className="text-white/40 text-xs">Today's Focus</p>
          </div>
        </div>
      </div>

      {/* Week */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
            <Activity size={20} />
          </div>
          <div>
            <p className="text-white font-semibold font-mono tabular-nums">{weekMins}m</p>
            <p className="text-white/40 text-xs">Past 7 Days</p>
          </div>
        </div>
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-white/10">
        <p className="text-white/30 text-xs text-center font-sans tracking-wide uppercase mb-1">Data & Privacy</p>
        
        <button onClick={handleExport} className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white/5 hover:bg-white/15 transition-all text-white/80 hover:text-white border border-white/10 text-sm">
          <Download size={16} />
          Export Backup
        </button>
        
        <label className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white/5 hover:bg-white/15 transition-all text-white/80 hover:text-white border border-white/10 cursor-pointer text-sm">
          <Upload size={16} />
          Import Backup
          <input type="file" accept=".json" className="hidden" onChange={handleImport} />
        </label>
        <p className="text-white/30 text-[10px] text-center mt-2 leading-relaxed">
          All data is stored purely locally on your device.<br/>No servers are used.
        </p>
      </div>
    </div>
  );
}
