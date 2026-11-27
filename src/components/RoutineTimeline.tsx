import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  Circle,
  GripVertical,
  RotateCcw,
  Sparkles,
  AlertCircle,
  Check,
  Flame,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Routine } from '../types';
import {
  getTodayStr,
  formatTime12h,
  formatReadableDate
} from '../utils/dateUtils';

interface RoutineTimelineProps {
  onOpenEditRoutine: (routine: Routine) => void;
}

// Generate 30-minute interval slots from 05:00 to 23:30
const GENERATE_TIME_SLOTS = () => {
  const slots: string[] = [];
  for (let hour = 5; hour <= 23; hour++) {
    const hh = String(hour).padStart(2, '0');
    slots.push(`${hh}:00`);
    slots.push(`${hh}:30`);
  }
  return slots;
};

const TIME_SLOTS = GENERATE_TIME_SLOTS();

export const RoutineTimeline: React.FC<RoutineTimelineProps> = ({ onOpenEditRoutine }) => {
  const {
    userRoutines,
    selectedDate,
    getRoutineForDate,
    toggleRoutineForDate,
    rescheduleRoutineForDate,
    resetRoutineOverrideForDate,
    routineStreaks
  } = useApp();

  const todayStr = getTodayStr();
  const isViewingToday = selectedDate === todayStr;

  // Drag and drop state
  const [draggedRoutineId, setDraggedRoutineId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [rescheduleToast, setRescheduleToast] = useState<{
    routineTitle: string;
    newTime: string;
    originalTime: string;
  } | null>(null);

  // Current time position indicator
  const [currentTimeStr, setCurrentTimeStr] = useState<string>(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTimeStr(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Filter routines scheduled for selected date
  const scheduledRoutines = userRoutines.filter(r => getRoutineForDate(r, selectedDate).isScheduled);

  // Group routines by their effective time slot (snap to closest 30-minute slot or display exactly)
  const getSlotForTime = (timeStr: string) => {
    if (!timeStr) return '08:00';
    const [h, m] = timeStr.split(':').map(Number);
    const roundedM = m >= 30 ? '30' : '00';
    return `${String(h).padStart(2, '0')}:${roundedM}`;
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, routineId: string) => {
    e.dataTransfer.setData('text/plain', routineId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedRoutineId(routineId);
  };

  const handleDragEnd = () => {
    setDraggedRoutineId(null);
    setDragOverSlot(null);
  };

  const handleDragOver = (e: React.DragEvent, slot: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSlot !== slot) {
      setDragOverSlot(slot);
    }
  };

  const handleDragLeave = (slot: string) => {
    if (dragOverSlot === slot) {
      setDragOverSlot(null);
    }
  };

  const handleDrop = (e: React.DragEvent, slotTime: string) => {
    e.preventDefault();
    const routineId = e.dataTransfer.getData('text/plain') || draggedRoutineId;
    if (!routineId) return;

    const routine = userRoutines.find(r => r.id === routineId);
    if (!routine) return;

    const { effectiveTime } = getRoutineForDate(routine, selectedDate);
    const originalDefault = routine.defaultTime;

    // Reschedule specifically for this selected day!
    rescheduleRoutineForDate(
      routine.id,
      selectedDate,
      slotTime,
      `Dragged on timeline to ${slotTime}`
    );

    setDraggedRoutineId(null);
    setDragOverSlot(null);

    // Show confirmation toast
    setRescheduleToast({
      routineTitle: routine.title,
      newTime: slotTime,
      originalTime: originalDefault
    });

    setTimeout(() => {
      setRescheduleToast(null);
    }, 4500);
  };

  return (
    <div className="space-y-4">
      
      {/* Instructions & Help Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 border border-emerald-200 dark:border-emerald-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-md">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <span>Interactive Drag-and-Drop Timeline</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold uppercase">
                Single-Day Safe
              </span>
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Drag any routine card to a new time slot below. Reschedules <strong>only for {formatReadableDate(selectedDate)}</strong> without altering upcoming days!
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-500 flex-shrink-0">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Completed
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Rescheduled
          </span>
        </div>
      </div>

      {/* Confirmation Toast */}
      {rescheduleToast && (
        <div className="p-3.5 rounded-2xl bg-amber-500 text-slate-950 shadow-xl flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center space-x-2 text-xs font-semibold">
            <Check className="w-4 h-4" />
            <span>
              Rescheduled "<strong>{rescheduleToast.routineTitle}</strong>" to{' '}
              <strong>{formatTime12h(rescheduleToast.newTime)}</strong> for {formatReadableDate(selectedDate)} only! (Original schedule {formatTime12h(rescheduleToast.originalTime)} preserved)
            </span>
          </div>
          <button
            onClick={() => setRescheduleToast(null)}
            className="text-xs font-bold px-2 py-0.5 rounded hover:bg-black/10"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Timeline Board */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold uppercase tracking-wider">
            {formatReadableDate(selectedDate)} Timeline Schedule
          </span>
          <span>{scheduledRoutines.length} routines scheduled</span>
        </div>

        {/* Timeline hour rows */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 relative">
          
          {/* Current Time Indicator Line (if viewing today) */}
          {isViewingToday && (() => {
            const [ch, cm] = currentTimeStr.split(':').map(Number);
            // Current hour between 5 and 23
            if (ch >= 5 && ch <= 23) {
              const totalMinutesFrom5 = (ch - 5) * 60 + cm;
              const totalTimelineMinutes = 19 * 60; // 5:00 to 24:00
              const percentage = Math.min(100, Math.max(0, (totalMinutesFrom5 / totalTimelineMinutes) * 100));

              return (
                <div
                  className="absolute left-0 right-0 z-20 pointer-events-none flex items-center -translate-y-1/2"
                  style={{ top: `${percentage}%` }}
                >
                  <div className="w-[70px] sm:w-[88px] flex-shrink-0 flex justify-end pr-1.5 sm:pr-2">
                    <span className="inline-flex items-center whitespace-nowrap bg-rose-500 text-white text-[9px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full shadow-sm leading-none">
                      {formatTime12h(currentTimeStr)}
                    </span>
                  </div>
                  <div className="flex-1 h-0.5 bg-rose-500 relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute -top-1 -left-1 ring-4 ring-rose-500/20 animate-pulse" />
                  </div>
                </div>
              );
            }
            return null;
          })()}

          {/* Slots */}
          {TIME_SLOTS.map(slot => {
            const isHourMarker = slot.endsWith(':00');
            const isDragTarget = dragOverSlot === slot;

            // Find routines positioned in this slot
            const routinesInSlot = scheduledRoutines.filter(r => {
              const { effectiveTime } = getRoutineForDate(r, selectedDate);
              return getSlotForTime(effectiveTime) === slot;
            });

            return (
              <div
                key={slot}
                onDragOver={e => handleDragOver(e, slot)}
                onDragLeave={() => handleDragLeave(slot)}
                onDrop={e => handleDrop(e, slot)}
                className={`min-h-[72px] p-2 sm:p-2.5 flex items-start gap-2 sm:gap-4 transition-colors relative ${
                  isDragTarget
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-emerald-500 ring-inset'
                    : isHourMarker
                    ? 'bg-slate-50/40 dark:bg-slate-900/40'
                    : 'bg-white dark:bg-slate-900'
                }`}
              >
                {/* Time Column */}
                <div className="w-14 sm:w-16 flex-shrink-0 text-right pt-1">
                  <span
                    className={`text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
                      isHourMarker
                        ? 'text-slate-800 dark:text-slate-200 font-bold'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {formatTime12h(slot)}
                  </span>
                </div>

                {/* Drop Slot / Routines Column */}
                <div className="flex-1 min-w-0 flex flex-col gap-2 min-h-[50px] border-l border-dashed border-slate-200 dark:border-slate-800 pl-2.5 sm:pl-4">
                  
                  {/* Empty drop zone preview indicator */}
                  {isDragTarget && routinesInSlot.length === 0 && (
                    <div className="border-2 border-dashed border-emerald-500 bg-emerald-500/10 rounded-2xl p-3 flex items-center justify-center text-xs font-bold text-emerald-700 dark:text-emerald-300 animate-pulse">
                      Drop here to reschedule for {formatTime12h(slot)}
                    </div>
                  )}

                  {routinesInSlot.map(routine => {
                    const { isCompleted, isRescheduled, effectiveTime, log } = getRoutineForDate(
                      routine,
                      selectedDate
                    );
                    const streakData = routineStreaks.find(s => s.routineId === routine.id);
                    const isBeingDragged = draggedRoutineId === routine.id;

                    return (
                      <div
                        key={routine.id}
                        draggable
                        onDragStart={e => handleDragStart(e, routine.id)}
                        onDragEnd={handleDragEnd}
                        className={`p-3.5 rounded-2xl border transition-all cursor-grab active:cursor-grabbing select-none ${
                          isBeingDragged ? 'opacity-40 scale-95' : 'opacity-100 hover:shadow-md'
                        } ${
                          isCompleted
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                            : isRescheduled
                            ? 'bg-amber-50/60 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 shadow-sm'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          
                          {/* Left: Drag Handle, Checkbox & Info */}
                          <div className="flex items-center space-x-3 flex-1 min-w-0">
                            {/* Grip Icon */}
                            <div
                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-grab flex-shrink-0"
                              title="Drag to change time on timeline"
                            >
                              <GripVertical className="w-4 h-4" />
                            </div>

                            {/* Checkbox */}
                            <button
                              type="button"
                              onClick={() => toggleRoutineForDate(routine.id, selectedDate)}
                              className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex-shrink-0"
                            >
                              {isCompleted ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                              ) : (
                                <Circle className="w-5 h-5 hover:scale-110" />
                              )}
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-xs sm:text-sm font-bold truncate ${
                                    isCompleted
                                      ? 'line-through text-slate-400 dark:text-slate-500'
                                      : 'text-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  {routine.title}
                                </span>

                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 uppercase">
                                  {routine.category}
                                </span>

                                {isRescheduled && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 flex items-center gap-1 shadow-sm">
                                    <Clock className="w-3 h-3" />
                                    Rescheduled to {formatTime12h(effectiveTime)}
                                  </span>
                                )}

                                {streakData && streakData.currentStreak > 0 && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center gap-1">
                                    <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                                    {streakData.currentStreak}d streak
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center space-x-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                <span>{formatTime12h(effectiveTime)}</span>
                                {routine.targetDurationMinutes && (
                                  <span>• {routine.targetDurationMinutes} mins</span>
                                )}
                                {isRescheduled && (
                                  <span className="text-amber-600 dark:text-amber-400">
                                    (Original: {formatTime12h(routine.defaultTime)})
                                  </span>
                                )}
                                {log?.completedAt && (
                                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                    • Completed at {log.completedAt}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Quick actions (Reset override, Edit Recurring) */}
                          <div className="flex items-center space-x-1.5 flex-shrink-0">
                            {isRescheduled && (
                              <button
                                type="button"
                                onClick={() => resetRoutineOverrideForDate(routine.id, selectedDate)}
                                className="px-2 py-1 rounded-lg text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 dark:bg-amber-950 dark:hover:bg-amber-900 dark:text-amber-300 flex items-center gap-1 transition"
                                title="Reset to original recurring time"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span className="hidden sm:inline">Reset Time</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onOpenEditRoutine(routine)}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                              title="Edit Recurring Routine (Subsequent Days)"
                            >
                              Edit
                            </button>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })}

        </div>

      </div>

    </div>
  );
};
