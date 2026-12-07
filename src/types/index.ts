export type Priority = 'low' | 'medium' | 'high';

export interface UserMember {
  id: string;
  name: string;
  email?: string;
  role: string;
  avatarColor: string;
  createdAt: string;
}

export interface TodoItem {
  id: string;
  userId: string;
  title: string;
  description?: string;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM (24h)
  category?: string;
  completed: boolean;
  completedAt?: string | null;
  createdAt: string;
}

export type RoutineCategory = 'health' | 'work' | 'learning' | 'mindset' | 'personal';

export interface Routine {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: RoutineCategory;
  /**
   * Days of week active: 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday, 4=Thursday, 5=Friday, 6=Saturday.
   * If empty or contains [0,1,2,3,4,5,6], it means daily.
   */
  daysOfWeek: number[];
  oneTimeDate?: string; // YYYY-MM-DD — if set, occurs only once on this specific date
  defaultTime: string; // HH:MM (24h format, e.g. "07:30")
  targetDurationMinutes?: number;
  color?: string;
  createdAt: string;
}

export interface RoutineLog {
  id: string;
  userId: string;
  routineId: string;
  date: string; // YYYY-MM-DD
  status: 'completed' | 'rescheduled' | 'skipped' | 'pending';
  scheduledTimeOverride?: string; // Specific time rescheduled only for this single day
  completedAt?: string;
  rescheduledAt?: string;
  notes?: string;
}

export interface TopicListItem {
  id: string;
  text: string;
  completed: boolean;
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface CustomTopicList {
  id: string;
  userId: string;
  title: string;
  icon: string;
  color: string;
  description?: string;
  items: TopicListItem[];
  createdAt: string;
}

export interface RoutineStreakStats {
  routineId: string;
  routineTitle: string;
  category: RoutineCategory;
  defaultTime: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  scheduledPastCount: number;
  completionRate: number; // 0 to 100
  recentHistory: {
    date: string;
    dayName: string;
    isScheduled: boolean;
    isCompleted: boolean;
    isRescheduled: boolean;
    time: string;
  }[];
}
