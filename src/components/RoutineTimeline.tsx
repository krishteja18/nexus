import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  Circle,
  GripVertical,
  RotateCcw,
  Check,
  Flame,
  Trash2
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
  onQuickAddAtTime?: (time: string) => void;
}

const START_HOUR = 5;  // 05:00 AM
const END_HOUR = 24;   // 12:00 AM (midnight)
const PX_PER_MINUTE = 2; // 30 mins = 60px, 1 hour = 120px
const MIN_CARD_HEIGHT = 44; // Minimum readable height for short 5-15m routines
const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;
const TOTAL_HEIGHT = TOTAL_MINUTES * PX_PER_MINUTE;

// Generate 15-minute drop slots from 05:00 to 23:45
const DROP_SLOTS = (() => {
  const slots: { time: string; minutes: number; isHour: boolean; isHalfHour: boolean }[] = [];
  for (let h = START_HOUR; h < END_HOUR; h++) {
    for (const m of [0, 15, 30, 45]) {
      const hh = String(h).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      slots.push({
        time: `${hh}:${mm}`,
        minutes: h * 60 + m,
        isHour: m === 0,
        isHalfHour: m === 30
      });
    }
  }
  return slots;
})();

function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 8 * 60;
  const [h, m] = timeStr.split(':').map(Number);
  return (isNaN(h) ? 8 : h) * 60 + (isNaN(m) ? 0 : m);
}

interface PositionedRoutine {
  routine: Routine;
  effectiveTime: string;
  isCompleted: boolean;
  isRescheduled: boolean;
  logCompletedAt?: string;
  currentStreak: number;
  topPx: number;
  heightPx: number;
  visualEndPx: number;
  col: number;
  totalCols: number;
}

/**
 * Microsoft Teams / Google Calendar style overlap layout:
 * Places overlapping or near-time cards side-by-side in equal-width columns
 * without ever stretching the time grid rows.
 */
function layoutTeamsEvents(
  items: Omit<PositionedRoutine, 'col' | 'totalCols'>[]
): PositionedRoutine[] {
  if (items.length === 0) return [];

  const sorted = [...items].sort((a, b) => {
    if (a.topPx !== b.topPx) return a.topPx - b.topPx;
    return b.visualEndPx - a.visualEndPx;
  });

  // Group into connected overlapping clusters
  const clusters: Omit<PositionedRoutine, 'col' | 'totalCols'>[][] = [];
  let currentCluster: Omit<PositionedRoutine, 'col' | 'totalCols'>[] = [];
  let clusterEnd = -1;

  for (const item of sorted) {
    if (currentCluster.length === 0 || item.topPx < clusterEnd) {
      currentCluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.visualEndPx);
    } else {
      clusters.push(currentCluster);
      currentCluster = [item];
      clusterEnd = item.visualEndPx;
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  // Assign columns inside each cluster
  const result: PositionedRoutine[] = [];

  for (const cluster of clusters) {
    const colEnds: number[] = [];
    const placed: { item: Omit<PositionedRoutine, 'col' | 'totalCols'>; col: number }[] = [];

    for (const item of cluster) {
      let assignedCol = colEnds.findIndex(endPx => endPx <= item.topPx);
      if (assignedCol === -1) {
        assignedCol = colEnds.length;
        colEnds.push(item.visualEndPx);
      } else {
        colEnds[assignedCol] = item.visualEndPx;
      }
      placed.push({ item, col: assignedCol });
    }

    const totalCols = colEnds.length;
    for (const p of placed) {
      result.push({
        ...p.item,
        col: p.col,
        totalCols
      });
    }
  }

  return result;
}

export const RoutineTimeline: React.FC<RoutineTimelineProps> = ({
  onOpenEditRoutine,
  onQuickAddAtTime
}) => {
  const {
    userRoutines,
    selectedDate,
    getRoutineForDate,
    toggleRoutineForDate,
    rescheduleRoutineForDate,
    resetRoutineOverrideForDate,
    deleteRoutine,
    routineStreaks
  } = useApp();

  const todayStr = getTodayStr();
  const isViewingToday = selectedDate === todayStr;

  const [draggedRoutineId, setDraggedRoutineId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [rescheduleToast, setRescheduleToast] = useState<{
    routineTitle: string;
    newTime: string;
    originalTime: string;
  } | null>(null);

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
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const scheduledRoutines = useMemo(
    () => userRoutines.filter(r => getRoutineForDate(r, selectedDate).isScheduled),
    [userRoutines, getRoutineForDate, selectedDate]
  );

  const positionedRoutines = useMemo(() => {
    const raw = scheduledRoutines.map(routine => {
      const { isCompleted, isRescheduled, effectiveTime, log } = getRoutineForDate(
        routine,
        selectedDate
      );
      const streak = routineStreaks.find(s => s.routineId === routine.id)?.currentStreak || 0;
      const startMin = Math.max(START_HOUR * 60, Math.min((END_HOUR - 0.25) * 60, timeToMinutes(effectiveTime)));
      const duration = routine.targetDurationMinutes || 30;
      const topPx = (startMin - START_HOUR * 60) * PX_PER_MINUTE;
      const heightPx = Math.max(MIN_CARD_HEIGHT, duration * PX_PER_MINUTE);

      return {
        routine,
        effectiveTime,
        isCompleted,
        isRescheduled,
        logCompletedAt: log?.completedAt,
        currentStreak: streak,
        topPx,
        heightPx,
        visualEndPx: topPx + heightPx
      };
    });

    return layoutTeamsEvents(raw);
  }, [scheduledRoutines, getRoutineForDate, routineStreaks, selectedDate]);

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

  const handleDragOver = (e: React.DragEvent, slotTime: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSlot !== slotTime) {
      setDragOverSlot(slotTime);
    }
  };

  const handleDrop = (e: React.DragEvent, slotTime: string) => {
    e.preventDefault();
    const routineId = e.dataTransfer.getData('text/plain') || draggedRoutineId;
    if (!routineId) return;

    const routine = userRoutines.find(r => r.id === routineId);
    if (!routine) return;

    const originalDefault = routine.defaultTime;

    rescheduleRoutineForDate(
      routine.id,
      selectedDate,
      slotTime,
      `Dragged on timeline to ${slotTime}`
    );

    setDraggedRoutineId(null);
    setDragOverSlot(null);

    setRescheduleToast({
      routineTitle: routine.title,
      newTime: slotTime,
      originalTime: originalDefault
    });

    setTimeout(() => {
      setRescheduleToast(null);
    }, 4500);
  };

  const nowMinutes = timeToMinutes(currentTimeStr);
  const showNowLine = isViewingToday && nowMinutes >= START_HOUR * 60 && nowMinutes <= END_HOUR * 60;
  const nowTopPx = (nowMinutes - START_HOUR * 60) * PX_PER_MINUTE;

  return (
    <div className="space-y-4">
      {/* Instructions Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 border border-emerald-200 dark:border-emerald-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-md">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-1.5">
              <span>Teams-Style Calendar Timeline</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold uppercase">
                Single-Day Safe
              </span>
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Near-time routines appear side-by-side without stretching rows. Drag any card to a 15-min slot to reschedule <strong>only {formatReadableDate(selectedDate)}</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs text-slate-500 flex-shrink-0">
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
            <Check className="w-4 h-4 flex-shrink-0" />
            <span>
              Rescheduled "<strong>{rescheduleToast.routineTitle}</strong>" to{' '}
              <strong>{formatTime12h(rescheduleToast.newTime)}</strong> for {formatReadableDate(selectedDate)} only! (Original {formatTime12h(rescheduleToast.originalTime)} preserved)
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

      {/* Teams-Style Calendar Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold uppercase tracking-wider">
            {formatReadableDate(selectedDate)} Schedule
          </span>
          <span>{scheduledRoutines.length} routines scheduled</span>
        </div>

        {/* Scrollable Proportional Grid */}
        <div className="max-h-[72vh] overflow-y-auto relative">
          <div className="flex relative" style={{ height: `${TOTAL_HEIGHT}px` }}>
            
            {/* Left Time Gutter */}
            <div className="w-14 sm:w-20 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 relative select-none">
              {DROP_SLOTS.filter(s => s.isHour || s.isHalfHour).map(slot => {
                const topPx = (slot.minutes - START_HOUR * 60) * PX_PER_MINUTE;
                return (
                  <div
                    key={slot.time}
                    className="absolute left-0 right-0 pr-1.5 sm:pr-2.5 text-right -translate-y-1/2"
                    style={{ top: `${topPx === 0 ? 10 : topPx}px` }}
                  >
                    <span
                      className={`whitespace-nowrap ${
                        slot.isHour
                          ? 'text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300'
                          : 'text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {formatTime12h(slot.time)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Right Calendar Grid & Event Layer */}
            <div className="flex-1 min-w-0 relative">
              
              {/* Background 15-min Drop Zones */}
              {DROP_SLOTS.map(slot => {
                const topPx = (slot.minutes - START_HOUR * 60) * PX_PER_MINUTE;
                const slotHeight = 15 * PX_PER_MINUTE; // 30px per 15-min slot
                const isDragTarget = dragOverSlot === slot.time;

                return (
                  <div
                    key={slot.time}
                    onClick={() => onQuickAddAtTime?.(slot.time)}
                    onDragOver={e => handleDragOver(e, slot.time)}
                    onDragLeave={() => {
                      if (dragOverSlot === slot.time) setDragOverSlot(null);
                    }}
                    onDrop={e => handleDrop(e, slot.time)}
                    style={{ top: `${topPx}px`, height: `${slotHeight}px` }}
                    title={onQuickAddAtTime ? `Click to add routine or event at ${formatTime12h(slot.time)}` : undefined}
                    className={`absolute left-0 right-0 transition-colors ${
                      onQuickAddAtTime ? 'cursor-pointer hover:bg-emerald-500/5' : ''
                    } ${
                      slot.isHour
                        ? 'border-t border-slate-200 dark:border-slate-800'
                        : slot.isHalfHour
                        ? 'border-t border-dashed border-slate-200/70 dark:border-slate-800/70'
                        : ''
                    } ${
                      isDragTarget
                        ? 'bg-emerald-500/15 ring-2 ring-emerald-500 ring-inset z-30'
                        : ''
                    }`}
                  >
                    {isDragTarget && (
                      <span className="absolute right-2 top-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full shadow-sm">
                        Drop at {formatTime12h(slot.time)}
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Positioned Routine Cards (Teams Side-by-Side Layout) */}
              {positionedRoutines.map(item => {
                const {
                  routine,
                  effectiveTime,
                  isCompleted,
                  isRescheduled,
                  currentStreak,
                  topPx,
                  heightPx,
                  col,
                  totalCols
                } = item;

                const isBeingDragged = draggedRoutineId === routine.id;
                const isCompact = heightPx < 56;
                const widthPct = 100 / totalCols;
                const leftPct = col * widthPct;

                return (
                  <div
                    key={routine.id}
                    draggable
                    onDragStart={e => handleDragStart(e, routine.id)}
                    onDragEnd={handleDragEnd}
                    style={{
                      top: `${topPx + 1}px`,
                      height: `${heightPx - 2}px`,
                      left: `calc(${leftPct}% + 4px)`,
                      width: `calc(${widthPct}% - 8px)`
                    }}
                    className={`absolute z-10 rounded-xl border border-l-4 px-2.5 py-1.5 transition-shadow cursor-grab active:cursor-grabbing select-none overflow-hidden flex flex-col justify-center ${
                      isBeingDragged ? 'opacity-40 scale-[0.98]' : 'hover:shadow-md hover:z-20'
                    } ${
                      isCompleted
                        ? 'bg-emerald-50/95 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800 border-l-emerald-500'
                        : isRescheduled
                        ? 'bg-amber-50/95 dark:bg-amber-950/80 border-amber-200 dark:border-amber-800 border-l-amber-500'
                        : routine.oneTimeDate
                        ? 'bg-violet-50/95 dark:bg-violet-950/60 border-violet-200 dark:border-violet-800 border-l-violet-500'
                        : 'bg-sky-50/90 dark:bg-slate-800/95 border-sky-200 dark:border-slate-700 border-l-emerald-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 min-w-0">
                      <div className="flex items-center space-x-1.5 min-w-0 flex-1">
                        <GripVertical className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 hidden sm:block" />

                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            toggleRoutineForDate(routine.id, selectedDate);
                          }}
                          className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex-shrink-0"
                          title="Mark done / undone"
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                          ) : (
                            <Circle className="w-4 h-4 hover:scale-110" />
                          )}
                        </button>

                        <span
                          className={`text-xs font-bold truncate ${
                            isCompleted
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                          title={routine.title}
                        >
                          {routine.title}
                        </span>

                        {routine.oneTimeDate && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 uppercase flex-shrink-0">
                            Event
                          </span>
                        )}

                        {!isCompact && !routine.oneTimeDate && (
                          <span className="hidden md:inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded bg-white/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 uppercase flex-shrink-0">
                            {routine.category}
                          </span>
                        )}

                        {currentStreak > 0 && totalCols <= 2 && (
                          <span className="hidden sm:inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex-shrink-0">
                            <Flame className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                            {currentStreak}d
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-1 flex-shrink-0">
                        {isRescheduled && (
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              resetRoutineOverrideForDate(routine.id, selectedDate);
                            }}
                            className="p-1 rounded text-amber-700 dark:text-amber-300 hover:bg-amber-200/60 dark:hover:bg-amber-900/60 transition"
                            title="Reset to default time"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onOpenEditRoutine(routine);
                          }}
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-700 transition"
                          title="Edit this day or recurring routine"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            if (confirm(`Delete "${routine.title}" permanently?`)) {
                              deleteRoutine(routine.id);
                            }
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition"
                          title="Delete routine / event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Second line: Time & Duration */}
                    <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 dark:text-slate-400 pl-5 sm:pl-6 truncate">
                      <span className={isRescheduled ? 'text-amber-700 dark:text-amber-400 font-semibold' : ''}>
                        {formatTime12h(effectiveTime)}
                      </span>
                      <span>• {routine.targetDurationMinutes || 30}m</span>
                      {isRescheduled && !isCompact && (
                        <span className="text-amber-600 dark:text-amber-400 hidden sm:inline">
                          (Normal: {formatTime12h(routine.defaultTime)})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Live Current Time Indicator Line */}
              {showNowLine && (
                <div
                  className="absolute left-0 right-0 z-30 pointer-events-none flex items-center -translate-y-1/2"
                  style={{ top: `${nowTopPx}px` }}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 -ml-1.5 ring-4 ring-rose-500/20 animate-pulse flex-shrink-0" />
                  <div className="flex-1 h-0.5 bg-rose-500" />
                  <span className="mr-2 inline-flex items-center whitespace-nowrap bg-rose-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm leading-none">
                    NOW {formatTime12h(currentTimeStr)}
                  </span>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
