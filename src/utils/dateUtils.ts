/**
 * Utilities for dates, time formatting, and days calculations
 */

export function getTodayStr(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRelativeDateStr(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateStr(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0); // midday to avoid daylight saving issues
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = parseDateStr(dateStr);
  const today = getTodayStr();
  
  if (dateStr === today) return 'Today';
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === formatDateStr(yesterday)) return 'Yesterday';

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dateStr === formatDateStr(tomorrow)) return 'Tomorrow';

  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
  });
}

export function formatTime12h(time24: string): string {
  if (!time24) return '';
  const [h, m] = time24.split(':').map(Number);
  if (isNaN(h)) return time24;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  const minute = String(m ?? 0).padStart(2, '0');
  return `${hour12}:${minute} ${ampm}`;
}

/**
 * Returns how many days overdue an item is.
 * Positive number: days overdue (dueDate is in the past).
 * 0: due today.
 * Negative number: days until due (future).
 */
export function getDaysOverdue(dueDateStr: string, referenceDateStr: string = getTodayStr()): number {
  if (!dueDateStr) return 0;
  const due = parseDateStr(dueDateStr);
  const ref = parseDateStr(referenceDateStr);
  
  const diffTime = ref.getTime() - due.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const FULL_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function isRoutineScheduledForDate(
  daysOfWeek: number[],
  dateStr: string,
  oneTimeDate?: string
): boolean {
  if (oneTimeDate) {
    return dateStr === oneTimeDate;
  }
  if (!daysOfWeek || daysOfWeek.length === 0 || daysOfWeek.length === 7) {
    return true; // daily
  }
  const d = parseDateStr(dateStr);
  const dayIndex = d.getDay(); // 0 is Sunday
  return daysOfWeek.includes(dayIndex);
}

export function getDaysInMonth(year: number, month: number): Date[] {
  // month: 0-indexed (0=Jan, 11=Dec)
  const date = new Date(year, month, 1);
  const days: Date[] = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export function getPastNDays(n: number, referenceDateStr: string = getTodayStr()): string[] {
  const dates: string[] = [];
  const ref = parseDateStr(referenceDateStr);
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(ref);
    d.setDate(d.getDate() - i);
    dates.push(formatDateStr(d));
  }
  return dates;
}

export function getWeekDays(referenceDateStr: string = getTodayStr()): { date: string; dayName: string; isToday: boolean }[] {
  const ref = parseDateStr(referenceDateStr);
  const currentDay = ref.getDay(); // 0 is Sun
  // Let week start on Monday (1) or Sunday (0). Let's start on Monday for standard productivity
  const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(ref);
  monday.setDate(ref.getDate() + distanceToMonday);

  const days: { date: string; dayName: string; isToday: boolean }[] = [];
  const todayStr = getTodayStr();

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = formatDateStr(d);
    days.push({
      date: dateStr,
      dayName: DAY_NAMES[d.getDay()],
      isToday: dateStr === todayStr
    });
  }
  return days;
}
