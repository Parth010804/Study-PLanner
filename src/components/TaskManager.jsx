import { useState, useRef, useEffect } from 'react';
import { Plus, X, Check, ListChecks, GripVertical, ChevronDown, Flag, Tag, Filter } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const CATEGORIES = [
  { id: 'general', label: 'General',  color: '#94a3b8', emoji: '📋' },
  { id: 'math',    label: 'Math',     color: '#f59e0b', emoji: '📐' },
  { id: 'science', label: 'Science',  color: '#10b981', emoji: '🔬' },
  { id: 'cs',      label: 'CS',       color: '#6366f1', emoji: '💻' },
  { id: 'english', label: 'English',  color: '#ec4899', emoji: '📝' },
  { id: 'history', label: 'History',  color: '#f97316', emoji: '📖' },
];

const PRIORITIES = [
  { id: 'low',  label: 'Low',    color: '#3b82f6', emoji: '🔵' },
  { id: 'med',  label: 'Medium', color: '#f59e0b', emoji: '🟡' },
  { id: 'high', label: 'High',   color: '#ef4444', emoji: '🔴' },
];

/* ── Reusable custom dropdown ─────────────────────────────────────────────── */
function Dropdown({ value, options, onChange, renderTrigger, renderOption, className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const selected = options.find(o => o.id === value);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/10
                   bg-white/5 hover:bg-white/10 transition-all duration-200 text-sm w-full"
      >
        {renderTrigger(selected)}
        <ChevronDown
          size={12}
          className="ml-auto text-white/30 transition-transform duration-200 flex-shrink-0"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      {/* Menu */}
      {open && (
        <div
          className="absolute z-50 mt-1 w-full min-w-[140px] rounded-xl border border-white/15
                     shadow-2xl overflow-hidden"
          style={{ background: 'rgba(10,10,20,0.95)', backdropFilter: 'blur(20px)' }}
        >
          {options.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => { onChange(opt.id); setOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm
                         transition-colors duration-150 text-left"
              style={{
                background: opt.id === value ? 'rgba(255,255,255,0.08)' : 'transparent',
                color: opt.id === value ? '#fff' : 'rgba(255,255,255,0.6)',
              }}
              onMouseEnter={e => { if (opt.id !== value) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { if (opt.id !== value) e.currentTarget.style.background = 'transparent'; }}
            >
              {renderOption(opt)}
              {opt.id === value && (
                <Check size={12} className="ml-auto text-white/50 flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main component ───────────────────────────────────────────────────────── */
export default function TaskManager({ tasks, setTasks, themeColors }) {
  const inputRef = useRef(null);
  const [taskInput, setTaskInput]           = useState('');
  const [inputShake, setInputShake]         = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [selectedPriority, setSelectedPriority] = useState('low');
  const [filterCategory, setFilterCategory] = useState('all');
  const [removingId, setRemovingId]         = useState(null);
  const [newTaskId, setNewTaskId]           = useState(null);
  const [completingId, setCompletingId]     = useState(null);

  const done = tasks.filter(t => t.done).length;

  const addTask = () => {
    const text = taskInput.trim();
    if (!text) {
      setInputShake(true);
      setTimeout(() => setInputShake(false), 350);
      return;
    }
    const newTask = {
      id: Date.now().toString(),
      text,
      done: false,
      category: selectedCategory,
      priority: selectedPriority,
    };
    setTasks(prev => [newTask, ...prev]);
    setNewTaskId(newTask.id);
    setTaskInput('');
    inputRef.current?.focus();
    setTimeout(() => setNewTaskId(null), 400);
  };

  const toggleTask  = id => {
    setCompletingId(id);
    setTimeout(() => setCompletingId(null), 400);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = id => {
    setRemovingId(id);
    setTimeout(() => { setTasks(prev => prev.filter(t => t.id !== id)); setRemovingId(null); }, 300);
  };

  const handleKeyDown = e => { if (e.key === 'Enter') addTask(); };

  const handleDragEnd = result => {
    if (!result.destination || filterCategory !== 'all') return;
    const items = Array.from(tasks);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    setTasks(items);
  };

  const visibleTasks = filterCategory === 'all'
    ? tasks
    : tasks.filter(t => (t.category || 'general') === filterCategory);

  // Only show categories that have tasks
  const usedCategoryIds = [...new Set(tasks.map(t => t.category || 'general'))];
  const filterOptions = [
    { id: 'all', label: 'All tasks', color: '#94a3b8', emoji: '📋' },
    ...CATEGORIES.filter(c => usedCategoryIds.includes(c.id)),
  ];

  // Derived for display
  const selectedCat  = CATEGORIES.find(c => c.id === selectedCategory);
  const selectedPrio = PRIORITIES.find(p => p.id === selectedPriority);
  const filterCat    = filterOptions.find(f => f.id === filterCategory);

  return (
    <div
      className="glass-card flex flex-col h-full p-4 gap-3 animate-[fadeSlideUp_0.5s_ease_forwards]"
      style={{ overflow: 'hidden' }}
    >
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <ListChecks size={18} className="text-white/60" />
          <h2 className="font-sans text-base font-semibold text-white">Today's Tasks</h2>
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/60 tabular-nums font-mono">
          {done}/{tasks.length}
        </span>
      </div>

      {/* ── Add task row ────────────────────────────────────────────── */}
      <div className={`flex flex-col gap-2 flex-shrink-0 ${inputShake ? 'animate-shake' : ''}`}>
        {/* Text input + add button */}
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            value={taskInput}
            onChange={e => setTaskInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a new task…"
            className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-xl px-3 py-2
                       text-white placeholder-white/25 outline-none focus:border-white/30
                       focus:ring-1 focus:ring-white/10 transition-all text-sm font-sans"
          />
          <button
            onClick={addTask}
            className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/15
                       text-white/60 hover:text-white transition-all active:scale-95
                       flex items-center justify-center flex-shrink-0"
            style={{ width: 36, height: 36 }}
          >
            <Plus size={17} />
          </button>
        </div>

        {/* Category + Priority dropdowns in one row */}
        <div className="flex gap-2">
          {/* Category dropdown */}
          <Dropdown
            value={selectedCategory}
            options={CATEGORIES}
            onChange={setSelectedCategory}
            className="flex-1"
            renderTrigger={(opt) => (
              <>
                <span className="text-sm">{opt?.emoji}</span>
                <span className="text-xs text-white/70 font-medium truncate">{opt?.label}</span>
              </>
            )}
            renderOption={(opt) => (
              <>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: opt.color }}
                />
                <span className="text-sm">{opt.emoji}</span>
                <span>{opt.label}</span>
              </>
            )}
          />

          {/* Priority dropdown */}
          <Dropdown
            value={selectedPriority}
            options={PRIORITIES}
            onChange={setSelectedPriority}
            className="flex-1"
            renderTrigger={(opt) => (
              <>
                <Flag size={12} style={{ color: opt?.color, flexShrink: 0 }} />
                <span className="text-xs font-medium truncate" style={{ color: opt?.color }}>
                  {opt?.label}
                </span>
              </>
            )}
            renderOption={(opt) => (
              <>
                <Flag size={12} style={{ color: opt.color }} />
                <span>{opt.label}</span>
              </>
            )}
          />
        </div>
      </div>

      {/* ── Filter dropdown (only when multiple categories exist) ────── */}
      {usedCategoryIds.length > 1 && (
        <div className="flex items-center gap-2 flex-shrink-0">
          <Filter size={12} className="text-white/30 flex-shrink-0" />
          <Dropdown
            value={filterCategory}
            options={filterOptions}
            onChange={setFilterCategory}
            className="flex-1"
            renderTrigger={(opt) => (
              <>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: opt?.id === 'all' ? 'rgba(255,255,255,0.4)' : opt?.color }}
                />
                <span className="text-xs text-white/60">
                  {opt?.id === 'all' ? 'All tasks' : opt?.label}
                </span>
                {filterCategory !== 'all' && (
                  <span
                    className="ml-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                    style={{ background: `${opt?.color}25`, color: opt?.color }}
                  >
                    {tasks.filter(t => (t.category || 'general') === filterCategory).length}
                  </span>
                )}
              </>
            )}
            renderOption={(opt) => (
              <>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: opt.id === 'all' ? 'rgba(255,255,255,0.4)' : opt.color }}
                />
                <span>{opt.label}</span>
                <span className="ml-auto text-[10px] text-white/30">
                  {opt.id === 'all'
                    ? tasks.length
                    : tasks.filter(t => (t.category || 'general') === opt.id).length}
                </span>
              </>
            )}
          />
        </div>
      )}

      {/* ── Task list ────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-0.5">
        {visibleTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <div className="text-3xl opacity-20">✓</div>
            <p className="text-white/25 text-xs text-center font-sans">
              {filterCategory === 'all' ? 'No tasks yet. Add one above.' : `No ${filterCat?.label} tasks.`}
            </p>
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="tasks-list" isDropDisabled={filterCategory !== 'all'}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-1.5 pb-4">
                  {visibleTasks.map((task, index) => {
                    const cat  = CATEGORIES.find(c => c.id === (task.category || 'general')) || CATEGORIES[0];
                    const prio = PRIORITIES.find(p => p.id === (task.priority || 'low')) || PRIORITIES[0];
                    const isRemoving   = task.id === removingId;
                    const isNew        = task.id === newTaskId;
                    const isCompleting = task.id === completingId;
                    const draggableId  = String(task.id);

                    let animation = 'none';
                    if (isRemoving)   animation = 'taskSlideOut 0.3s ease forwards';
                    else if (isNew)   animation = 'taskSlideIn 0.35s ease forwards';
                    else if (isCompleting) animation = 'taskComplete 0.35s ease';

                    return (
                      <Draggable key={draggableId} draggableId={draggableId} index={index}
                                 isDragDisabled={filterCategory !== 'all'}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`group flex items-center gap-2.5 p-2.5 rounded-xl border
                                        transition-all duration-200 cursor-pointer
                                        ${snapshot.isDragging
                                          ? 'bg-white/10 border-white/25 scale-[1.02] shadow-xl'
                                          : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/[0.05] hover:border-white/10'}`}
                            style={{
                              borderLeft: `3px solid ${cat.color}45`,
                              animation,
                              overflow: isRemoving ? 'hidden' : undefined,
                              ...provided.draggableProps.style,
                            }}
                            onMouseEnter={e => !snapshot.isDragging && (e.currentTarget.style.borderLeftColor = cat.color)}
                            onMouseLeave={e => !snapshot.isDragging && (e.currentTarget.style.borderLeftColor = `${cat.color}45`)}
                            onClick={() => toggleTask(task.id)}
                          >
                            {/* Drag handle */}
                            {filterCategory === 'all' && (
                              <div {...provided.dragHandleProps}
                                   className="text-white/15 hover:text-white/40 cursor-grab"
                                   onClick={e => e.stopPropagation()}>
                                <GripVertical size={14} />
                              </div>
                            )}

                            {/* Checkbox */}
                            <div
                              className="w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center
                                         transition-all duration-200 shrink-0"
                              style={task.done
                                ? { background: `linear-gradient(135deg, ${themeColors[0]}, ${themeColors[1]})`, borderColor: 'transparent', width: 18, height: 18 }
                                : { borderColor: 'rgba(255,255,255,0.25)', width: 18, height: 18 }}
                            >
                              {task.done && <Check size={10} className="text-white" />}
                            </div>

                            {/* Task text */}
                            <span
                              className={`flex-1 text-sm font-sans leading-snug transition-all duration-200
                                          ${task.done ? 'line-through text-white/25' : 'text-white/80'}`}
                            >
                              {task.text}
                            </span>

                            {/* Priority flag (only med/high) */}
                            {prio.id !== 'low' && (
                              <Flag size={11} style={{ color: prio.color, opacity: 0.8, flexShrink: 0 }} />
                            )}

                            {/* Category pill (only non-general) */}
                            {cat.id !== 'general' && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0 font-medium"
                                style={{ background: `${cat.color}20`, color: cat.color }}
                              >
                                {cat.emoji}
                              </span>
                            )}

                            {/* Delete */}
                            <button
                              onClick={e => { e.stopPropagation(); deleteTask(task.id); }}
                              className="task-delete-btn opacity-0 group-hover:opacity-100 transition-opacity
                                         text-white/30 hover:text-red-400 flex items-center justify-center
                                         shrink-0 w-6 h-6 rounded-full hover:bg-red-400/10"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>
    </div>
  );
}
