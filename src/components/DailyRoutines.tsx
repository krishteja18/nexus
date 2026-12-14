import React, { useState } from 'react';
import {
  Plus,
  Repeat,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Edit3,
  Trash2,
  AlertCircle,
  Sparkles,
  Flame,
  Check,
  List,
  CalendarDays
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Routine, RoutineCategory } from '../types';
import {
  getTodayStr,
  formatReadableDate,
  parseDateStr,
  formatDateStr,
  formatTime12h,
  DAY_NAMES,
  FULL_DAY_NAMES
} from '../utils/dateUtils';
import { RoutineTimeline } from './RoutineTimeline';

export const DailyRoutines: React.FC = () => {
  const {
    userRoutines,
    selectedDate,
    setSelectedDate,
    getRoutineForDate,
    toggleRoutineForDate,
    rescheduleRoutineForDate,
    resetRoutineOverrideForDate,
    addRoutine,
    updateRoutine,
    deleteRoutine,
    routineStreaks
  } = useApp();

  const todayStr = getTodayStr();

  // View mode: 'timeline' | 'list'
  const [viewMode, setViewMode] = useState<'timeline' | 'list'>('timeline');

  // Add routine / one-time event modal
  const [isAdding, setIsAdding] = useState(false);
  const [newScheduleType, setNewScheduleType] = useState<'recurring' | 'one_time'>('recurring');
  const [newOneTimeDate, setNewOneTimeDate] = useState(selectedDate);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<RoutineCategory>('health');
  const [newDays, setNewDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]); // Default daily
  const [newTime, setNewTime] = useState('08:00');
  const [newDuration, setNewDuration] = useState(30);

  // Day-Specific Reschedule Modal State (Crucial user feature!)
  const [reschedulingRoutine, setReschedulingRoutine] = useState<{
    routine: Routine;
    currentTime: string;
    isOverridden: boolean;
  } | null>(null);
  const [rescheduledTimeInput, setRescheduledTimeInput] = useState('');
  const [rescheduleNotes, setRescheduleNotes] = useState('');

  // Unified Edit Routine Modal (Single Day Only vs Entire Recurring Routine)
  const [editingRecurringRoutine, setEditingRecurringRoutine] = useState<Routine | null>(null);
  const [editDays, setEditDays] = useState<number[]>([]);
  const [editModalTab, setEditModalTab] = useState<'single_day' | 'recurring'>('single_day');
  const [singleDayTime, setSingleDayTime] = useState('');
  const [singleDayNotes, setSingleDayNotes] = useState('');

  // Date Navigation Helpers
  const handlePrevDay = () => {
    const d = parseDateStr(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(formatDateStr(d));
  };

  const handleNextDay = () => {
    const d = parseDateStr(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(formatDateStr(d));
  };

  const handleJumpToToday = () => {
    setSelectedDate(todayStr);
  };

  const handleQuickAddAtTime = (time: string) => {
    setNewTime(time);
    setNewOneTimeDate(selectedDate);
    setNewScheduleType('one_time');
    setIsAdding(true);
  };

  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addRoutine({
      title: newTitle,
      description: newDescription,
      category: newCategory,
      daysOfWeek: newDays.length === 0 ? [0, 1, 2, 3, 4, 5, 6] : newDays,
      oneTimeDate: newScheduleType === 'one_time' ? (newOneTimeDate || selectedDate) : undefined,
      defaultTime: newTime,
      targetDurationMinutes: Number(newDuration)
    });

    setNewTitle('');
    setNewDescription('');
    setIsAdding(false);
  };

  const openRescheduleModal = (routine: Routine, effectiveTime: string, isOverridden: boolean) => {
    setReschedulingRoutine({
      routine,
      currentTime: effectiveTime,
      isOverridden
    });
    setRescheduledTimeInput(effectiveTime);
    setRescheduleNotes('');
  };

  const handleConfirmDayReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedulingRoutine || !rescheduledTimeInput) return;

    rescheduleRoutineForDate(
      reschedulingRoutine.routine.id,
      selectedDate,
      rescheduledTimeInput,
      rescheduleNotes
    );
    setReschedulingRoutine(null);
  };

  const openEditRecurringModal = (routine: Routine, initialTab: 'single_day' | 'recurring' = 'single_day') => {
    const dayState = getRoutineForDate(routine, selectedDate);
    setEditingRecurringRoutine(routine);
    setEditDays(routine.daysOfWeek);
    setSingleDayTime(dayState.effectiveTime);
    setSingleDayNotes(dayState.log?.notes || '');
    setEditModalTab(initialTab);
  };

  const handleSaveSingleDayFromEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecurringRoutine || !singleDayTime) return;
    rescheduleRoutineForDate(
      editingRecurringRoutine.id,
      selectedDate,
      singleDayTime,
      singleDayNotes
    );
    setEditingRecurringRoutine(null);
  };

  const handleSaveRecurringEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecurringRoutine) return;

    updateRoutine(editingRecurringRoutine.id, {
      title: editingRecurringRoutine.title,
      description: editingRecurringRoutine.description,
      category: editingRecurringRoutine.category,
      defaultTime: editingRecurringRoutine.defaultTime,
      targetDurationMinutes: Number(editingRecurringRoutine.targetDurationMinutes),
      daysOfWeek: editDays.length === 0 ? [0, 1, 2, 3, 4, 5, 6] : editDays
    });

    setEditingRecurringRoutine(null);
  };

  const toggleDaySelection = (dayIndex: number, currentList: number[], setList: (days: number[]) => void) => {
    if (currentList.includes(dayIndex)) {
      setList(currentList.filter(d => d !== dayIndex));
    } else {
      setList([...currentList, dayIndex].sort());
    }
  };

  const selectAllDays = (setList: (days: number[]) => void) => {
    setList([0, 1, 2, 3, 4, 5, 6]);
  };

  const selectWeekdays = (setList: (days: number[]) => void) => {
    setList([1, 2, 3, 4, 5]);
  };

  // Selected date's routines sorted chronologically (morning -> night), then alphabetically
  const routinesForSelectedDate = userRoutines
    .filter(routine => {
      const { isScheduled } = getRoutineForDate(routine, selectedDate);
      return isScheduled;
    })
    .sort((a, b) => {
      const timeA = getRoutineForDate(a, selectedDate).effectiveTime || '00:00';
      const timeB = getRoutineForDate(b, selectedDate).effectiveTime || '00:00';
      const timeDiff = timeA.localeCompare(timeB);
      if (timeDiff !== 0) return timeDiff;
      return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
    });

  const completedCount = routinesForSelectedDate.filter(r => getRoutineForDate(r, selectedDate).isCompleted).length;
  const totalScheduled = routinesForSelectedDate.length;
  const percentDone = totalScheduled > 0 ? Math.round((completedCount / totalScheduled) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Daily Routines & Habits
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Build consistency with recurring daily rituals. Reschedule single days on the fly without affecting upcoming days.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Switcher */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              onClick={() => setViewMode('timeline')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-emerald-500" />
              <span>Timeline (Drag & Drop)</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
          </div>

          <button
            onClick={() => {
              setNewOneTimeDate(selectedDate);
              setIsAdding(true);
            }}
            className="inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-emerald-600/20 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>New Routine / Event</span>
          </button>
        </div>
      </div>

      {/* Date Navigation Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Navigation Arrows & Current Date */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrevDay}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Previous Day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center px-3">
            <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatReadableDate(selectedDate)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {parseDateStr(selectedDate).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
          </div>

          <button
            onClick={handleNextDay}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Next Day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {selectedDate !== todayStr && (
            <button
              onClick={handleJumpToToday}
              className="ml-2 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-200 transition"
            >
              Back to Today
            </button>
          )}
        </div>

        {/* Date Picker Input & Day Progress */}
        <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="text-right hidden md:block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {completedCount} of {totalScheduled} completed ({percentDone}%)
            </span>
            <div className="w-28 h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${percentDone}%` }}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

      </div>

      {/* Main View: Timeline (Drag & Drop) or Card List */}
      {viewMode === 'timeline' ? (
        <RoutineTimeline
          onOpenEditRoutine={openEditRecurringModal}
          onQuickAddAtTime={handleQuickAddAtTime}
        />
      ) : (
        <div className="space-y-3">
        {routinesForSelectedDate.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <Repeat className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No routines scheduled for this day</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              This day is a rest day based on your active days schedule, or you haven't added routines yet.
            </p>
            <button
              onClick={() => setIsAdding(true)}
              className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Routine</span>
            </button>
          </div>
        ) : (
          routinesForSelectedDate.map(routine => {
            const { isCompleted, isRescheduled, effectiveTime, log } = getRoutineForDate(routine, selectedDate);
            const streakData = routineStreaks.find(s => s.routineId === routine.id);

            return (
              <div
                key={routine.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all duration-150 ${
                  isCompleted
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 shadow-sm'
                    : isRescheduled
                    ? 'bg-amber-50/30 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  
                  {/* Left: Checkbox & Routine Information */}
                  <div className="flex items-start space-x-3.5 flex-1 min-w-0">
                    <button
                      onClick={() => toggleRoutineForDate(routine.id, selectedDate)}
                      className="mt-1 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex-shrink-0"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-500 fill-emerald-100 dark:fill-emerald-950/40" />
                      ) : (
                        <Circle className="w-6 h-6 hover:scale-110 transition text-slate-300 dark:text-slate-600" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-base font-semibold tracking-tight transition ${
                            isCompleted
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {routine.title}
                        </span>

                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          {routine.category}
                        </span>

                        {streakData && streakData.currentStreak > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center gap-1">
                            <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {streakData.currentStreak} day streak
                          </span>
                        )}
                      </div>

                      {routine.description && (
                        <p className={`text-xs ${isCompleted ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'}`}>
                          {routine.description}
                        </p>
                      )}

                      {/* Schedule info & Rescheduled indicator */}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-xs">
                        
                        {/* Time indicator */}
                        <div className="flex items-center space-x-1.5 font-medium">
                          <Clock className={`w-3.5 h-3.5 ${isRescheduled ? 'text-amber-500' : 'text-slate-400'}`} />
                          <span className={isRescheduled ? 'text-amber-700 dark:text-amber-400 font-semibold' : 'text-slate-700 dark:text-slate-300'}>
                            {formatTime12h(effectiveTime)}
                          </span>

                          {/* Specific Day Reschedule Notice */}
                          {isRescheduled && (
                            <span className="text-[11px] text-amber-600 dark:text-amber-400/90 font-normal">
                              (Rescheduled for {selectedDate === todayStr ? 'today' : 'this day'} only • Normal: {formatTime12h(routine.defaultTime)})
                            </span>
                          )}
                        </div>

                        {routine.targetDurationMinutes && (
                          <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                            • {routine.targetDurationMinutes} mins
                          </span>
                        )}

                        {log?.completedAt && (
                          <span className="text-emerald-600 dark:text-emerald-400 text-[11px] flex items-center gap-1 font-medium">
                            <Check className="w-3 h-3" />
                            Done at {log.completedAt}
                          </span>
                        )}
                      </div>

                      {/* Recurrence schedule badge */}
                      <div className="mt-2 text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Repeat className="w-3 h-3" />
                        <span>Recurring on: </span>
                        {routine.daysOfWeek.length === 7 ? (
                          <span className="font-semibold text-slate-600 dark:text-slate-400">Everyday</span>
                        ) : (
                          <span className="font-semibold text-slate-600 dark:text-slate-400">
                            {routine.daysOfWeek.map(d => DAY_NAMES[d]).join(', ')}
                          </span>
                        )}
                      </div>

                    </div>
                  </div>

                  {/* Right Actions: Reschedule single day, Edit Recurring, Delete */}
                  <div className="flex items-center space-x-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800 flex-shrink-0">
                    
                    {/* RESCHEDULE THIS DAY ONLY BUTTON */}
                    <button
                      onClick={() => openRescheduleModal(routine, effectiveTime, isRescheduled)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:hover:bg-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-900 transition flex items-center space-x-1.5 shadow-sm"
                      title="Reschedule only for this specific day"
                    >
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>{isRescheduled ? 'Change Reschedule' : 'Reschedule'}</span>
                    </button>

                    {/* Reset reschedule override if active */}
                    {isRescheduled && (
                      <button
                        onClick={() => resetRoutineOverrideForDate(routine.id, selectedDate)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800 transition"
                        title="Reset this day back to default schedule time"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Edit Recurring Routine (All subsequent occurrences) */}
                    <button
                      onClick={() => openEditRecurringModal(routine)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Edit recurring routine schedule (Subsequent routines)"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete Routine */}
                    <button
                      onClick={() => {
                        if (confirm(`Delete routine "${routine.title}" permanently?`)) {
                          deleteRoutine(routine.id);
                        }
                      }}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      title="Delete Routine"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                  </div>

                </div>
              </div>
            );
          })
        )}
        </div>
      )}

      {/* ---------------- RESCHEDULE SINGLE DAY MODAL ---------------- */}
      {reschedulingRoutine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Reschedule Routine for {selectedDate === todayStr ? 'Today' : selectedDate}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  "{reschedulingRoutine.routine.title}"
                </p>
              </div>
            </div>

            {/* Crucial Note to assure user */}
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Single-Day Reschedule Guarantee
              </div>
              <p className="text-[11px] leading-relaxed">
                This reschedule applies <strong>only to {formatReadableDate(selectedDate)}</strong>. All subsequent and other days will retain the original schedule ({formatTime12h(reschedulingRoutine.routine.defaultTime)}).
              </p>
            </div>

            <form onSubmit={handleConfirmDayReschedule} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  New Time for this day *
                </label>
                <input
                  type="time"
                  required
                  value={rescheduledTimeInput}
                  onChange={e => setRescheduledTimeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Reason / Note (Optional)
                </label>
                <input
                  type="text"
                  value={rescheduleNotes}
                  onChange={e => setRescheduleNotes(e.target.value)}
                  placeholder="e.g. Delayed due to doctor appointment"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setReschedulingRoutine(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-md transition"
                >
                  Confirm Single-Day Reschedule
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ---------------- UNIFIED EDIT ROUTINE MODAL (SINGLE DAY OR RECURRING) ---------------- */}
      {editingRecurringRoutine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 space-y-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Edit "{editingRecurringRoutine.title}"
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose whether to adjust only {formatReadableDate(selectedDate)} or the entire recurring routine.
                </p>
              </div>

              {/* 2-Tab Switcher: This Day Only vs Entire Recurring Routine */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setEditModalTab('single_day')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition ${
                    editModalTab === 'single_day'
                      ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  This Day Only ({formatReadableDate(selectedDate)})
                </button>
                <button
                  type="button"
                  onClick={() => setEditModalTab('recurring')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition ${
                    editModalTab === 'recurring'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  All Recurring Days
                </button>
              </div>
            </div>

            {editModalTab === 'single_day' ? (() => {
              const dayState = getRoutineForDate(editingRecurringRoutine, selectedDate);
              return (
                <form onSubmit={handleSaveSingleDayFromEdit} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                    <div className="font-semibold flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      Single-Day Edit Guarantee
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      Changes here apply <strong>only to {formatReadableDate(selectedDate)}</strong>. All other days keep the default time ({formatTime12h(editingRecurringRoutine.defaultTime)}).
                    </p>
                  </div>

                  {/* Quick Completion Status Toggle for this day */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Status for {formatReadableDate(selectedDate)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {dayState.isCompleted ? 'Marked as completed' : 'Currently pending'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleRoutineForDate(editingRecurringRoutine.id, selectedDate)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        dayState.isCompleted
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {dayState.isCompleted ? 'Completed ✓ (Undo)' : 'Mark Done'}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Time for {formatReadableDate(selectedDate)} *
                    </label>
                    <input
                      type="time"
                      required
                      value={singleDayTime}
                      onChange={e => setSingleDayTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Note for this day (Optional)
                    </label>
                    <input
                      type="text"
                      value={singleDayNotes}
                      onChange={e => setSingleDayNotes(e.target.value)}
                      placeholder="e.g. Moved due to morning call"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete "${editingRecurringRoutine.title}" permanently?`)) {
                            deleteRoutine(editingRecurringRoutine.id);
                            setEditingRecurringRoutine(null);
                          }
                        }}
                        className="px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>

                      {dayState.isRescheduled && (
                        <button
                          type="button"
                          onClick={() => {
                            resetRoutineOverrideForDate(editingRecurringRoutine.id, selectedDate);
                            setEditingRecurringRoutine(null);
                          }}
                          className="px-2.5 py-2 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center gap-1 transition"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setEditingRecurringRoutine(null)}
                        className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md transition"
                      >
                        Save This Day Only
                      </button>
                    </div>
                  </div>
                </form>
              );
            })() : (
              <form onSubmit={handleSaveRecurringEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Routine Title *</label>
                <input
                  type="text"
                  required
                  value={editingRecurringRoutine.title}
                  onChange={e => setEditingRecurringRoutine({ ...editingRecurringRoutine, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={2}
                  value={editingRecurringRoutine.description || ''}
                  onChange={e => setEditingRecurringRoutine({ ...editingRecurringRoutine, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Active Days Selection */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Active Days (Select which days this routine recurs)
                  </label>
                  <div className="space-x-1">
                    <button
                      type="button"
                      onClick={() => selectAllDays(setEditDays)}
                      className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Daily
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => selectWeekdays(setEditDays)}
                      className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Weekdays
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {DAY_NAMES.map((name, idx) => {
                    const isSelected = editDays.includes(idx);
                    return (
                      <button
                        type="button"
                        key={name}
                        onClick={() => toggleDaySelection(idx, editDays, setEditDays)}
                        className={`py-2 text-xs font-semibold rounded-xl border transition ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Recurring Default Time
                  </label>
                  <input
                    type="time"
                    required
                    value={editingRecurringRoutine.defaultTime}
                    onChange={e => setEditingRecurringRoutine({ ...editingRecurringRoutine, defaultTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Duration (mins)</label>
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={editingRecurringRoutine.targetDurationMinutes || 30}
                    onChange={e => setEditingRecurringRoutine({ ...editingRecurringRoutine, targetDurationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
                <select
                  value={editingRecurringRoutine.category}
                  onChange={e => setEditingRecurringRoutine({ ...editingRecurringRoutine, category: e.target.value as RoutineCategory })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                >
                  <option value="health">Health & Fitness</option>
                  <option value="work">Work & Career</option>
                  <option value="learning">Learning & Reading</option>
                  <option value="mindset">Mindset & Mindfulness</option>
                  <option value="personal">Personal Life</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Delete recurring routine "${editingRecurringRoutine.title}" permanently?`)) {
                      deleteRoutine(editingRecurringRoutine.id);
                      setEditingRecurringRoutine(null);
                    }
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Routine</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingRecurringRoutine(null)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition"
                  >
                    Save Recurring Changes
                  </button>
                </div>
              </div>

            </form>
            )}

          </div>
        </div>
      )}

      {/* ---------------- NEW ROUTINE / ONE-TIME EVENT MODAL ---------------- */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 space-y-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {newScheduleType === 'one_time' ? 'Add One-Time Event' : 'Create New Daily Routine'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {newScheduleType === 'one_time'
                    ? 'Schedule a one-time event on a specific day and time.'
                    : 'Set active days (daily or select days) and default scheduled time.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setNewScheduleType('recurring')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition ${
                    newScheduleType === 'recurring'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Recurring Routine
                </button>
                <button
                  type="button"
                  onClick={() => setNewScheduleType('one_time')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition ${
                    newScheduleType === 'one_time'
                      ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  One-Time Event
                </button>
              </div>
            </div>

            <form onSubmit={handleAddRoutine} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {newScheduleType === 'one_time' ? 'Event Title *' : 'Routine Title *'}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder={
                    newScheduleType === 'one_time'
                      ? 'e.g. Dentist Appointment, Team Lunch, Flight Check-in'
                      : 'e.g. Morning 5km Run, Daily Standup, Deep Reading'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                  placeholder="Optional notes or details..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {newScheduleType === 'one_time' ? (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newOneTimeDate}
                    onChange={e => setNewOneTimeDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              ) : (
              /* Active Days Selection */
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Active Days (Select which days this routine recurs)
                  </label>
                  <div className="space-x-1">
                    <button
                      type="button"
                      onClick={() => selectAllDays(setNewDays)}
                      className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Daily
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => selectWeekdays(setNewDays)}
                      className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Weekdays
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {DAY_NAMES.map((name, idx) => {
                    const isSelected = newDays.includes(idx);
                    return (
                      <button
                        type="button"
                        key={name}
                        onClick={() => toggleDaySelection(idx, newDays, setNewDays)}
                        className={`py-2 text-xs font-semibold rounded-xl border transition ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Scheduled Time</label>
                  <input
                    type="time"
                    required
                    value={newTime}
                    onChange={e => setNewTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Duration (mins)</label>
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={newDuration}
                    onChange={e => setNewDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as RoutineCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                >
                  <option value="health">Health & Fitness</option>
                  <option value="work">Work & Career</option>
                  <option value="learning">Learning & Reading</option>
                  <option value="mindset">Mindset & Mindfulness</option>
                  <option value="personal">Personal Life</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition"
                >
                  Create Routine
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
