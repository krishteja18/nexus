import React, { useState } from 'react';
import {
  Flame,
  Trophy,
  Calendar as CalendarIcon,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  BarChart2,
  Sparkles,
  Layers
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getTodayStr,
  parseDateStr,
  formatDateStr,
  formatReadableDate,
  formatTime12h,
  isRoutineScheduledForDate,
  DAY_NAMES,
  getDaysInMonth
} from '../utils/dateUtils';

export const StreaksAndAnalytics: React.FC = () => {
  const {
    userRoutines,
    routineLogs,
    routineStreaks,
    activeUser,
    setSelectedDate,
    setActiveTab
  } = useApp();

  const todayStr = getTodayStr();

  // View mode: 'streaks' | 'weekly' | 'monthly'
  const [activeSubTab, setActiveSubTab] = useState<'streaks' | 'weekly' | 'monthly'>('streaks');

  // Weekly view navigation (offset in weeks: 0 = current week, -1 = last week)
  const [weekOffset, setWeekOffset] = useState(0);

  // Monthly view navigation (year & month)
  const todayDate = parseDateStr(todayStr);
  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth()); // 0-indexed

  // ---------------- WEEK DATES COMPUTATION ----------------
  const getWeekDates = (offset: number) => {
    const ref = new Date(todayDate);
    ref.setDate(ref.getDate() + offset * 7);
    const day = ref.getDay(); // 0 is Sun
    const distToMon = day === 0 ? -6 : 1 - day;
    const monday = new Date(ref);
    monday.setDate(ref.getDate() + distToMon);

    const week: { dateStr: string; dayName: string; isToday: boolean; dayNum: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const str = formatDateStr(d);
      week.push({
        dateStr: str,
        dayName: DAY_NAMES[d.getDay()],
        isToday: str === todayStr,
        dayNum: d.getDate()
      });
    }
    return week;
  };

  const currentWeekDates = getWeekDates(weekOffset);

  const weekRangeLabel = `${parseDateStr(currentWeekDates[0].dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })} – ${parseDateStr(currentWeekDates[6].dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })}`;

  const renderWeekNavigator = () => (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setWeekOffset(weekOffset - 1)}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Previous Week"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="px-2">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {weekRangeLabel}
          </span>
          <span className="ml-2 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {weekOffset === 0
              ? 'Current Week'
              : weekOffset === -1
              ? 'Last Week'
              : weekOffset > 0
              ? `${weekOffset}w ahead`
              : `${Math.abs(weekOffset)}w ago`}
          </span>
        </div>
        <button
          onClick={() => setWeekOffset(weekOffset + 1)}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Next Week"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {weekOffset !== 0 && (
        <button
          onClick={() => setWeekOffset(0)}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-200 transition"
        >
          Back to Current Week
        </button>
      )}
    </div>
  );

  // ---------------- MONTH DATES COMPUTATION ----------------
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const monthDays = getDaysInMonth(viewYear, viewMonth);
  const firstDayOfWeek = monthDays[0].getDay(); // 0=Sun
  const paddingBefore = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // start week on Mon

  const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Flame className="w-6 h-6 text-amber-500 fill-amber-500" />
            Routines, Streaks & Consistency Analytics
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Track consecutive streaks, week-by-week completion matrices, and monthly habit calendars.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center space-x-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            onClick={() => setActiveSubTab('streaks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === 'streaks'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Overall Streaks
          </button>
          <button
            onClick={() => setActiveSubTab('weekly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === 'weekly'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Weekly Breakdown
          </button>
          <button
            onClick={() => setActiveSubTab('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === 'monthly'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Monthly View
          </button>
        </div>
      </div>

      {/* ================= SUB-TAB 1: OVERALL STREAKS LIST ================= */}
      {activeSubTab === 'streaks' && (
        <div className="space-y-4">
          {renderWeekNavigator()}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routineStreaks.map(streak => {
              const routine = userRoutines.find(r => r.id === streak.routineId);
              const weekCells = currentWeekDates.map(day => {
                const isScheduled = routine
                  ? isRoutineScheduledForDate(routine.daysOfWeek, day.dateStr, routine.oneTimeDate)
                  : false;
                const log = routineLogs.find(
                  l =>
                    l.routineId === streak.routineId &&
                    l.date === day.dateStr &&
                    l.userId === activeUser?.id
                );
                const isCompleted = log?.status === 'completed';
                const isRescheduled = Boolean(log?.scheduledTimeOverride);
                const isFuture = day.dateStr > todayStr;
                return {
                  ...day,
                  isScheduled,
                  isCompleted,
                  isRescheduled,
                  isFuture
                };
              });

              const weekScheduledCount = weekCells.filter(c => c.isScheduled).length;
              const weekCompletedCount = weekCells.filter(c => c.isScheduled && c.isCompleted).length;

              return (
                <div
                  key={streak.routineId}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {streak.routineTitle}
                      </h4>
                      <div className="flex items-center space-x-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="uppercase text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                          {streak.category}
                        </span>
                        <span>• Scheduled: {formatTime12h(streak.defaultTime)}</span>
                      </div>
                    </div>

                    {/* Streak badge */}
                    <div className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400">
                      <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                      <span className="text-sm font-extrabold">{streak.currentStreak}</span>
                      <span className="text-[10px] font-medium uppercase">days</span>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100 dark:border-slate-800 text-center">
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-slate-400">Current Streak</p>
                      <p className="text-base font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                        {streak.currentStreak} {streak.currentStreak === 1 ? 'day' : 'days'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-slate-400">Longest Record</p>
                      <p className="text-base font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                        {streak.longestStreak} days
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-slate-400">Consistency</p>
                      <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {streak.completionRate}%
                      </p>
                    </div>
                  </div>

                  {/* Selected Week Horizontal Strip */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {weekOffset === 0 ? 'This Week' : 'Selected Week'}:{' '}
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {weekCompletedCount}/{weekScheduledCount} done
                        </span>
                      </span>
                      <div className="flex items-center space-x-2.5 text-[10px]">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Done
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Rescheduled
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Missed
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1.5 pt-1">
                      {weekCells.map(cell => (
                        <button
                          key={cell.dateStr}
                          type="button"
                          onClick={() => {
                            setSelectedDate(cell.dateStr);
                            setActiveTab('routines');
                          }}
                          className={`flex flex-col items-center p-1.5 rounded-xl border transition hover:scale-105 ${
                            cell.isToday
                              ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20'
                              : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                          title={`${cell.dateStr} (${cell.dayName}): ${
                            !cell.isScheduled
                              ? 'Rest day'
                              : cell.isCompleted
                              ? cell.isRescheduled
                                ? 'Done (Rescheduled)'
                                : 'Done'
                              : cell.isFuture
                              ? 'Upcoming'
                              : 'Missed'
                          }`}
                        >
                          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            {cell.dayName}
                          </span>
                          <div
                            className={`w-7 h-7 my-1 rounded-lg flex items-center justify-center text-xs font-bold ${
                              !cell.isScheduled
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                : cell.isCompleted
                                ? cell.isRescheduled
                                  ? 'bg-amber-500 text-slate-900 shadow-sm'
                                  : 'bg-emerald-500 text-white shadow-sm'
                                : cell.isFuture
                                ? 'border border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                            }`}
                          >
                            {!cell.isScheduled
                              ? '—'
                              : cell.isCompleted
                              ? cell.isRescheduled
                                ? '🕒'
                                : '✓'
                              : cell.isFuture
                              ? '○'
                              : '✕'}
                          </div>
                          <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                            {cell.dayNum}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= SUB-TAB 2: WEEKLY BREAKDOWN VIEW ================= */}
      {activeSubTab === 'weekly' && (
        <div className="space-y-4">
          {renderWeekNavigator()}

          {/* Weekly Matrix Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <th className="p-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider w-1/4">
                    Routine
                  </th>
                  {currentWeekDates.map(day => (
                    <th
                      key={day.dateStr}
                      className={`p-3.5 text-center text-xs font-bold uppercase tracking-wider ${
                        day.isToday
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-500'
                      }`}
                    >
                      <div>{day.dayName}</div>
                      <div className="text-[10px] font-normal">{day.dayNum}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {userRoutines.map(routine => (
                  <tr key={routine.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20">
                    <td className="p-3.5 font-semibold text-slate-900 dark:text-slate-100">
                      <div>{routine.title}</div>
                      <div className="text-[10px] text-slate-400 font-normal">
                        {formatTime12h(routine.defaultTime)}
                      </div>
                    </td>

                    {currentWeekDates.map(day => {
                      const isScheduled = isRoutineScheduledForDate(routine.daysOfWeek, day.dateStr, routine.oneTimeDate);
                      const log = routineLogs.find(
                        l => l.routineId === routine.id && l.date === day.dateStr && l.userId === activeUser?.id
                      );
                      const isDone = log?.status === 'completed';
                      const isRescheduled = Boolean(log?.scheduledTimeOverride);

                      return (
                        <td
                          key={day.dateStr}
                          className={`p-3.5 text-center cursor-pointer transition ${
                            day.isToday ? 'bg-emerald-50/20 dark:bg-emerald-950/10' : ''
                          }`}
                          onClick={() => {
                            setSelectedDate(day.dateStr);
                            setActiveTab('routines');
                          }}
                          title={`Click to open ${day.dateStr}`}
                        >
                          {isScheduled ? (
                            isDone ? (
                              <div className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-emerald-500 text-white shadow-sm font-bold">
                                {isRescheduled ? '🕒' : '✓'}
                              </div>
                            ) : day.dateStr <= todayStr ? (
                              <div className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-bold">
                                ✕
                              </div>
                            ) : (
                              <div className="inline-flex items-center justify-center w-7 h-7 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400">
                                ○
                              </div>
                            )
                          ) : (
                            <span className="text-slate-300 dark:text-slate-600 font-bold">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ================= SUB-TAB 3: MONTHLY VIEW / HEATMAP ================= */}
      {activeSubTab === 'monthly' && (
        <div className="space-y-4">
          
          {/* Month Navigator */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                {monthName}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center space-x-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> 100% Done
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-emerald-300 dark:bg-emerald-800 inline-block" /> Partial
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-rose-200 dark:bg-rose-950 inline-block" /> Missed
              </span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            
            {/* Weekday headers (Mon-Sun) */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase py-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(name => (
                <div key={name}>{name}</div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-2 mt-2">
              {/* Empty leading padding */}
              {Array.from({ length: paddingBefore }).map((_, i) => (
                <div key={`pad-${i}`} className="h-20 rounded-xl bg-slate-50/40 dark:bg-slate-900/40" />
              ))}

              {/* Month days */}
              {monthDays.map(date => {
                const dateStr = formatDateStr(date);
                const isToday = dateStr === todayStr;
                const isFuture = dateStr > todayStr;

                // Compute routines scheduled and done on this date
                const scheduledRoutines = userRoutines.filter(r => isRoutineScheduledForDate(r.daysOfWeek, dateStr, r.oneTimeDate));
                const completedRoutines = scheduledRoutines.filter(r => {
                  const log = routineLogs.find(
                    l => l.routineId === r.id && l.date === dateStr && l.userId === activeUser?.id
                  );
                  return log?.status === 'completed';
                });

                const totalScheduled = scheduledRoutines.length;
                const totalDone = completedRoutines.length;

                let cardBg = 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800';
                if (!isFuture && totalScheduled > 0) {
                  if (totalDone === totalScheduled) {
                    cardBg = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900';
                  } else if (totalDone > 0) {
                    cardBg = 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900';
                  } else {
                    cardBg = 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900';
                  }
                }

                return (
                  <div
                    key={dateStr}
                    onClick={() => {
                      setSelectedDate(dateStr);
                      setActiveTab('routines');
                    }}
                    className={`h-20 p-2 rounded-xl border flex flex-col justify-between cursor-pointer transition hover:scale-[1.02] hover:shadow-md ${cardBg} ${
                      isToday ? 'ring-2 ring-emerald-500 font-bold' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs ${isToday ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-700 dark:text-slate-300'}`}>
                        {date.getDate()}
                      </span>
                      {isToday && (
                        <span className="text-[9px] px-1 rounded bg-emerald-500 text-white">Today</span>
                      )}
                    </div>

                    <div className="text-right">
                      {totalScheduled > 0 ? (
                        <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                          {totalDone}/{totalScheduled} done
                        </span>
                      ) : (
                        <span className="text-[9px] text-slate-300 dark:text-slate-600">Rest</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
