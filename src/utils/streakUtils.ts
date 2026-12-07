import { Routine, RoutineLog, RoutineStreakStats } from '../types';
import { getTodayStr, parseDateStr, formatDateStr, isRoutineScheduledForDate, DAY_NAMES } from './dateUtils';

/**
 * Calculates current streak, longest streak, and stats for a given routine.
 * Note: Only days when the routine was actually SCHEDULED count toward or against the streak!
 */
export function calculateRoutineStreak(
  routine: Routine,
  logs: RoutineLog[],
  todayStr: string = getTodayStr(),
  historyDaysCount: number = 14
): RoutineStreakStats {
  const routineLogs = logs.filter(l => l.routineId === routine.id);
  const logMap = new Map<string, RoutineLog>();
  routineLogs.forEach(l => {
    logMap.set(l.date, l);
  });

  // Start from creation date or up to 60 days in the past
  const createdDate = routine.createdAt ? routine.createdAt.slice(0, 10) : todayStr;
  const today = parseDateStr(todayStr);

  // Build a timeline of all scheduled dates from past 60 days up to today
  const lookbackDays = 60;
  const scheduledDates: { date: string; isCompleted: boolean; isRescheduled: boolean; timeOverride?: string }[] = [];

  for (let i = lookbackDays; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDateStr(d);

    // Skip if before creation date
    if (dateStr < createdDate) continue;

    if (isRoutineScheduledForDate(routine.daysOfWeek, dateStr, routine.oneTimeDate)) {
      const log = logMap.get(dateStr);
      const isCompleted = log?.status === 'completed';
      const isRescheduled = Boolean(log?.scheduledTimeOverride);

      scheduledDates.push({
        date: dateStr,
        isCompleted,
        isRescheduled,
        timeOverride: log?.scheduledTimeOverride
      });
    }
  }

  // Calculate current streak:
  // Step backward from today or yesterday
  let currentStreak = 0;
  let scheduledPastCount = 0;
  let totalCompletions = 0;

  // scheduledDates is chronological (oldest to newest, ending at today)
  const reversed = [...scheduledDates].reverse();

  // If today is scheduled:
  // - If completed today, start counting from today.
  // - If not yet completed today, check if yesterday was completed; today is still in progress, so don't break streak yet if not overdue!
  let startIndex = 0;
  if (reversed.length > 0 && reversed[0].date === todayStr) {
    if (reversed[0].isCompleted) {
      currentStreak++;
      startIndex = 1;
    } else {
      // today is not completed yet. It's pending today, so start counting from the previous scheduled day
      startIndex = 1;
    }
  }

  for (let i = startIndex; i < reversed.length; i++) {
    if (reversed[i].isCompleted) {
      currentStreak++;
    } else {
      // Encountered a missed scheduled day in the past -> streak broken
      break;
    }
  }

  // Calculate longest streak and overall completion count
  let longestStreak = 0;
  let tempStreak = 0;

  for (const item of scheduledDates) {
    scheduledPastCount++;
    if (item.isCompleted) {
      totalCompletions++;
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
    }
  }

  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  const completionRate = scheduledPastCount > 0 ? Math.round((totalCompletions / scheduledPastCount) * 100) : 0;

  // Build recent history (e.g. last 14 days calendar days for UI chips/dots)
  const recentHistory = [];
  for (let i = historyDaysCount - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDateStr(d);
    const isScheduled = isRoutineScheduledForDate(routine.daysOfWeek, dateStr, routine.oneTimeDate);
    const log = logMap.get(dateStr);
    const isCompleted = log?.status === 'completed';
    const isRescheduled = Boolean(log?.scheduledTimeOverride);
    const time = log?.scheduledTimeOverride || routine.defaultTime;

    recentHistory.push({
      date: dateStr,
      dayName: DAY_NAMES[d.getDay()],
      isScheduled,
      isCompleted,
      isRescheduled,
      time
    });
  }

  return {
    routineId: routine.id,
    routineTitle: routine.title,
    category: routine.category,
    defaultTime: routine.defaultTime,
    currentStreak,
    longestStreak,
    totalCompletions,
    scheduledPastCount,
    completionRate,
    recentHistory
  };
}
