import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  Circle,
  Flame,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Routine } from '../types';
import { getTodayStr, formatTime12h } from '../utils/dateUtils';

interface RoutineWithWindow {
  routine: Routine;
  effectiveTime: string;
  startMinutes: number;
  endMinutes: number;
  duration: number;
  isCompleted: boolean;
  isRescheduled: boolean;
  currentStreak: number;
}

function timeToMinutes(timeStr: string): number {
  const [h, m] = (timeStr || '08:00').split(':').map(Number);
  return (isNaN(h) ? 8 : h) * 60 + (isNaN(m) ? 0 : m);
}

function minutesToTime24(totalMinutes: number): string {
  const clamped = Math.min(23 * 60 + 59, Math.max(0, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const CurrentRoutineBanner: React.FC = () => {
  const {
    userRoutines,
    getRoutineForDate,
    toggleRoutineForDate,
    rescheduleRoutineForDate,
    routineStreaks,
    setActiveTab,
    setSelectedDate
  } = useApp();

  const [now, setNow] = useState<Date>(() => new Date());
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Refresh current clock every 30 seconds so active routines update automatically
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const todayStr = getTodayStr();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowTimeDisplay = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  const activeNow = useMemo(() => {
    const active: RoutineWithWindow[] = [];

    userRoutines.forEach(routine => {
      const state = getRoutineForDate(routine, todayStr);
      if (!state.isScheduled || state.isCompleted) return;

      const duration = routine.targetDurationMinutes || 30;
      const startMinutes = timeToMinutes(state.effectiveTime);
      const endMinutes = startMinutes + duration;

      if (nowMinutes >= startMinutes && nowMinutes <= endMinutes) {
        const streak = routineStreaks.find(s => s.routineId === routine.id)?.currentStreak || 0;
        active.push({
          routine,
          effectiveTime: state.effectiveTime,
          startMinutes,
          endMinutes,
          duration,
          isCompleted: state.isCompleted,
          isRescheduled: state.isRescheduled,
          currentStreak: streak
        });
      }
    });

    return active.sort((a, b) => a.startMinutes - b.startMinutes);
  }, [userRoutines, getRoutineForDate, routineStreaks, todayStr, nowMinutes]);

  // If there is no current routine happening right now, don't show anything
  if (activeNow.length === 0) {
    return null;
  }

  const handleQuickPostpone = (item: RoutineWithWindow, addMinutes: number) => {
    const newStart = minutesToTime24(Math.max(nowMinutes, item.startMinutes) + addMinutes);
    rescheduleRoutineForDate(
      item.routine.id,
      todayStr,
      newStart,
      `Postponed +${addMinutes}m from home screen`
    );
  };

  const openTimelineToday = () => {
    setSelectedDate(todayStr);
    setActiveTab('routines');
  };

  return (
    <section
      aria-label="Current Routine Status"
      className="mb-6 rounded-3xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-cyan-500/10 border border-emerald-300 dark:border-emerald-800 p-4 sm:p-5 shadow-sm transition-all"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center space-x-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-sm flex-shrink-0">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping flex-shrink-0" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                Happening Now ({activeNow.length} {activeNow.length === 1 ? 'Routine' : 'Routines'})
              </h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 whitespace-nowrap">
                {nowTimeDisplay}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
              Scheduled for your current time window. Mark done or postpone for today.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={openTimelineToday}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition"
          >
            <span>Timeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-xl text-slate-500 hover:bg-white/60 dark:hover:bg-slate-800/60 transition"
            title={isCollapsed ? 'Expand' : 'Minimize'}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Active Routine Cards */}
      {!isCollapsed && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeNow.map(item => {
            const elapsed = Math.max(0, Math.min(item.duration, nowMinutes - item.startMinutes));
            const windowProgress = Math.round((elapsed / item.duration) * 100);

            return (
              <div
                key={item.routine.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start space-x-3 min-w-0">
                    <button
                      onClick={() => toggleRoutineForDate(item.routine.id, todayStr)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex-shrink-0"
                      title="Mark routine done for today"
                    >
                      {item.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 hover:scale-110 transition" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                          {item.routine.title}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                          {item.routine.category}
                        </span>
                        {item.currentStreak > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center gap-0.5">
                            <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {item.currentStreak}d
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {formatTime12h(item.effectiveTime)} – {formatTime12h(minutesToTime24(item.endMinutes))}
                        </span>
                        <span>({item.duration}m)</span>
                        {item.isRescheduled && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                            • Rescheduled today
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live window progress bar */}
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${windowProgress}%` }}
                  />
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleQuickPostpone(item, 30)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:hover:bg-amber-900 dark:text-amber-300 transition"
                      title="Postpone 30 minutes for today only"
                    >
                      +30m today
                    </button>
                    <button
                      onClick={() => handleQuickPostpone(item, 60)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:hover:bg-amber-900 dark:text-amber-300 transition"
                      title="Postpone 1 hour for today only"
                    >
                      +1h today
                    </button>
                  </div>

                  <button
                    onClick={() => toggleRoutineForDate(item.routine.id, todayStr)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition"
                  >
                    Mark Done
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
