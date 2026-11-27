import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Check,
  Calendar,
  ArrowRight,
  TrendingUp,
  Tag,
  Repeat,
  RotateCcw
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayStr, formatReadableDate, formatTime12h } from '../utils/dateUtils';

export const SummaryDashboard: React.FC = () => {
  const {
    todaySummary,
    overdueTodos,
    missedPastRoutines,
    routineStreaks,
    toggleTodo,
    rescheduleTodo,
    toggleRoutineForDate,
    setActiveTab,
    setSelectedDate
  } = useApp();

  const todayStr = getTodayStr();

  return (
    <div className="space-y-8">

      {/* Top Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Productivity & Accountability Summary
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Real-time summary of today's achievements, overdue tasks with days counter, and missed routine logs.
        </p>
      </div>

      {/* 3 Metric Cards for Today */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* Completed Today */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-950/60 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Completed Today
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {todaySummary.totalDoneToday}
            </span>
            <span className="text-xs text-slate-500">items</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {todaySummary.completedTodosToday.length} tasks + {todaySummary.completedRoutinesToday.length} routines
          </p>
        </div>

        {/* Pending Today */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-blue-100 dark:border-blue-950/60 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Pending Today
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/80 flex items-center justify-center text-blue-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {todaySummary.pendingTodosToday.length + todaySummary.pendingRoutinesToday.length}
            </span>
            <span className="text-xs text-slate-500">remaining</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {todaySummary.pendingTodosToday.length} tasks + {todaySummary.pendingRoutinesToday.length} routines
          </p>
        </div>

        {/* Overdue Alert Count */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-950/60 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Overdue from Past Days
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/80 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">
              {overdueTodos.length}
            </span>
            <span className="text-xs text-slate-500">delayed tasks</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Requires immediate attention
          </p>
        </div>

      </div>

      {/* Today's Progress Bar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
          <span className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            Today's Overall Completion Score
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
            {todaySummary.completionPercentage}% Complete
          </span>
        </div>
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
            style={{ width: `${todaySummary.completionPercentage}%` }}
          />
        </div>
      </div>

      {/* ================= SECTION 1: OVERDUE TASKS FROM PREVIOUS DAYS ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Pending Tasks From Previous Days ({overdueTodos.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tasks not completed on their scheduled due date, with exact days overdue counter.
              </p>
            </div>
          </div>
        </div>

        {overdueTodos.length === 0 ? (
          <div className="p-6 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              Zero Overdue Tasks!
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
              You are completely up-to-date with no lagging deliverables from prior days.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {overdueTodos.map(({ todo, daysOverdue }) => (
              <div
                key={todo.id}
                className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start space-x-3 flex-1 min-w-0">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                    title="Mark Done"
                  >
                    <CheckCircle2 className="w-5 h-5 hover:scale-110" />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {todo.title}
                      </span>

                      {/* Prominent Overdue Counter */}
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500 text-white flex items-center gap-1 shadow-sm">
                        <AlertTriangle className="w-3 h-3" />
                        Not done for {daysOverdue} {daysOverdue === 1 ? 'day' : 'days'}
                      </span>

                      {todo.category && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {todo.category}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span>Was due on: {formatReadableDate(todo.dueDate)}</span>
                      {todo.dueTime && <span>at {formatTime12h(todo.dueTime)}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => rescheduleTodo(todo.id, todayStr)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300 transition"
                  >
                    Push to Today
                  </button>
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition"
                  >
                    Mark Done
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= SECTION 2: TODAY'S DONE & PENDING BREAKDOWN ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Done Today List */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Completed Today ({todaySummary.totalDoneToday})
            </h3>
          </div>

          <div className="space-y-2">
            {todaySummary.totalDoneToday === 0 ? (
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 py-8">
                No items completed yet today. Let's get started!
              </div>
            ) : (
              <>
                {/* Completed Routines */}
                {todaySummary.completedRoutinesToday.map(({ routine, log, time }) => (
                  <div
                    key={`done-r-${routine.id}`}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-950/40 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-through text-slate-400">
                          {routine.title}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Routine • Completed at {log?.completedAt || formatTime12h(time)}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600">
                      Done
                    </span>
                  </div>
                ))}

                {/* Completed Tasks */}
                {todaySummary.completedTodosToday.map(todo => (
                  <div
                    key={`done-t-${todo.id}`}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-950/40 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-through text-slate-400">
                          {todo.title}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Task • {todo.category || 'General'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600">
                      Done
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Pending Today List */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-blue-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Pending Today ({todaySummary.pendingTodosToday.length + todaySummary.pendingRoutinesToday.length})
            </h3>
          </div>

          <div className="space-y-2">
            {todaySummary.pendingTodosToday.length + todaySummary.pendingRoutinesToday.length === 0 ? (
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-center text-xs text-emerald-700 dark:text-emerald-300 py-8">
                All scheduled items for today have been completed! 🎉
              </div>
            ) : (
              <>
                {/* Pending Routines */}
                {todaySummary.pendingRoutinesToday.map(({ routine, log, time }) => {
                  const isRescheduled = Boolean(log?.scheduledTimeOverride);
                  return (
                    <div
                      key={`pend-r-${routine.id}`}
                      className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-2.5">
                        <button
                          onClick={() => toggleRoutineForDate(routine.id, todayStr)}
                          className="text-slate-400 hover:text-emerald-500 transition"
                          title="Mark Done"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {routine.title}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            Routine • {formatTime12h(time)} {isRescheduled && '(Rescheduled for today)'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleRoutineForDate(routine.id, todayStr)}
                        className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition"
                      >
                        Complete
                      </button>
                    </div>
                  );
                })}

                {/* Pending Tasks */}
                {todaySummary.pendingTodosToday.map(todo => (
                  <div
                    key={`pend-t-${todo.id}`}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2.5">
                      <button
                        onClick={() => toggleTodo(todo.id)}
                        className="text-slate-400 hover:text-emerald-500 transition"
                        title="Mark Done"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {todo.title}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Task • {todo.category || 'General'}{todo.dueTime ? ` • ${formatTime12h(todo.dueTime)}` : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition"
                    >
                      Complete
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

      </div>

      {/* ================= SECTION 3: DAILY ROUTINES MISSED ON PAST DAYS ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <RotateCcw className="w-4 h-4 text-amber-500" />
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Daily Routines Missed on Past Days ({missedPastRoutines.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Scheduled routine occurrences from previous days that were not checked off.
              </p>
            </div>
          </div>
        </div>

        {missedPastRoutines.length === 0 ? (
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
            No missed routines recorded across past active days! Stellar consistency.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {missedPastRoutines.slice(0, 8).map((item, idx) => (
              <div
                key={`missed-${idx}`}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {item.routine.title}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Missed on {formatReadableDate(item.date)} ({item.daysAgo} {item.daysAgo === 1 ? 'day' : 'days'} ago) • Scheduled: {formatTime12h(item.scheduledTime)}
                  </p>
                </div>
                <button
                  onClick={() => toggleRoutineForDate(item.routine.id, item.date)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-600 transition"
                  title="Mark as completed retroactively"
                >
                  Mark Done
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= SECTION 4: ROUTINE STREAKS HIGHLIGHT ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Routine Streaks & Consistency
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active consecutive streak for each routine across scheduled days.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('streaks')}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            <span>Full Streak Analytics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {routineStreaks.map(streak => (
            <div
              key={streak.routineId}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2"
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate flex-1 pr-2">
                  {streak.routineTitle}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center gap-1 flex-shrink-0">
                  <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                  {streak.currentStreak}d
                </span>
              </div>

              <div className="flex items-baseline justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Best: {streak.longestStreak} days</span>
                <span>{streak.completionRate}% rate</span>
              </div>

              {/* Mini 7-day dot trail */}
              <div className="flex items-center justify-between pt-1 gap-1">
                {streak.recentHistory.slice(-7).map((dot, dIdx) => (
                  <div
                    key={dIdx}
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${dot.isCompleted
                        ? 'bg-emerald-500 text-white'
                        : dot.isScheduled
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    title={`${dot.date} (${dot.dayName}): ${dot.isCompleted ? 'Done' : dot.isScheduled ? 'Missed' : 'Rest day'
                      }`}
                  >
                    {dot.isCompleted ? '✓' : dot.isScheduled ? '✕' : '-'}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
