import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import {
  UserMember,
  TodoItem,
  Routine,
  RoutineLog,
  CustomTopicList,
  Priority,
  RoutineCategory,
  RoutineStreakStats
} from '../types';
import { getInitialSeedData } from '../data/initialData';
import {
  getTodayStr,
  getDaysOverdue,
  isRoutineScheduledForDate,
  formatDateStr,
  parseDateStr,
  DAY_NAMES
} from '../utils/dateUtils';
import { calculateRoutineStreak } from '../utils/streakUtils';

interface OverdueTodoSummary {
  todo: TodoItem;
  daysOverdue: number;
}

interface MissedRoutineSummary {
  routine: Routine;
  date: string;
  daysAgo: number;
  scheduledTime: string;
}

interface AppContextType {
  // Members
  members: UserMember[];
  activeUserId: string;
  activeUser: UserMember | undefined;
  setActiveUserId: (id: string) => void;
  addMember: (data: Omit<UserMember, 'id' | 'createdAt'>) => string;
  updateMember: (id: string, data: Partial<UserMember>) => void;
  deleteMember: (id: string) => void;

  // Selected date for viewing / routines
  selectedDate: string;
  setSelectedDate: (date: string) => void;

  // Navigation tab
  activeTab: 'todos' | 'routines' | 'summary' | 'streaks' | 'topics' | 'members';
  setActiveTab: (tab: 'todos' | 'routines' | 'summary' | 'streaks' | 'topics' | 'members') => void;

  // Todos
  todos: TodoItem[];
  userTodos: TodoItem[];
  addTodo: (data: {
    title: string;
    description?: string;
    priority: Priority;
    dueDate: string;
    dueTime?: string;
    category?: string;
  }) => void;
  updateTodo: (id: string, data: Partial<TodoItem>) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  rescheduleTodo: (id: string, newDueDate: string, newDueTime?: string) => void;

  // Routines
  routines: Routine[];
  userRoutines: Routine[];
  routineLogs: RoutineLog[];
  addRoutine: (data: {
    title: string;
    description?: string;
    category: RoutineCategory;
    daysOfWeek: number[];
    oneTimeDate?: string;
    defaultTime: string;
    targetDurationMinutes?: number;
    color?: string;
  }) => void;
  updateRoutine: (id: string, data: Partial<Routine>) => void;
  deleteRoutine: (id: string) => void;

  // Routine Instances & Reschedule (For Specific Date Only)
  getRoutineForDate: (routine: Routine, date: string) => {
    isScheduled: boolean;
    isCompleted: boolean;
    isRescheduled: boolean;
    effectiveTime: string;
    log?: RoutineLog;
  };
  toggleRoutineForDate: (routineId: string, date: string) => void;
  rescheduleRoutineForDate: (routineId: string, date: string, newTime: string, notes?: string) => void;
  resetRoutineOverrideForDate: (routineId: string, date: string) => void;

  // Custom Topic Lists
  topicLists: CustomTopicList[];
  userTopicLists: CustomTopicList[];
  createTopicList: (data: { title: string; icon: string; color: string; description?: string }) => string;
  updateTopicList: (id: string, data: Partial<CustomTopicList>) => void;
  deleteTopicList: (id: string) => void;
  addListItem: (listId: string, text: string, notes?: string) => void;
  toggleListItem: (listId: string, itemId: string) => void;
  editListItem: (listId: string, itemId: string, text: string, notes?: string) => void;
  deleteListItem: (listId: string, itemId: string) => void;

  // Summaries & Streaks
  todaySummary: {
    completedTodosToday: TodoItem[];
    pendingTodosToday: TodoItem[];
    completedRoutinesToday: { routine: Routine; log?: RoutineLog; time: string }[];
    pendingRoutinesToday: { routine: Routine; log?: RoutineLog; time: string }[];
    totalScheduledToday: number;
    totalDoneToday: number;
    completionPercentage: number;
  };
  overdueTodos: OverdueTodoSummary[];
  missedPastRoutines: MissedRoutineSummary[];
  routineStreaks: RoutineStreakStats[];

  // App Settings
  darkMode: boolean;
  setDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  triggerCelebration: () => void;
  resetToDefaultData: () => void;
  exportDataJSON: () => string;
  importDataJSON: (jsonString: string) => boolean;

  // Backend & Persistence Status
  backendSyncStatus: 'synced' | 'saving' | 'offline';
  databasePath: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'nexus_productivity_state_v1';
const DARK_MODE_KEY = 'nexus_productivity_dark_mode';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial data from localStorage or seed
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load from storage:', e);
    }
    return getInitialSeedData();
  });

  const [activeUserId, setActiveUserId] = useState<string>(() => {
    return data.members?.[0]?.id || 'user-pavan';
  });

  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr());
  const [activeTab, setActiveTab] = useState<'todos' | 'routines' | 'summary' | 'streaks' | 'topics' | 'members'>('todos');

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(DARK_MODE_KEY);
      if (saved !== null) return JSON.parse(saved);
    } catch (_) { }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [backendSyncStatus, setBackendSyncStatus] = useState<'synced' | 'saving' | 'offline'>('offline');
  const [databasePath, setDatabasePath] = useState<string>('data/database.json');

  // Synchronize darkMode class on document element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(DARK_MODE_KEY, JSON.stringify(darkMode));
  }, [darkMode]);

  // Initial load from backend disk database
  useEffect(() => {
    let isMounted = true;
    async function initBackendDB() {
      try {
        const res = await fetch('/api/data');
        if (res.ok) {
          const serverData = await res.json();
          if (isMounted && serverData && serverData.members) {
            setData(serverData);
            setBackendSyncStatus('synced');
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverData));
          }
        } else if (res.status === 404) {
          // Initialize database on server disk with seed data
          await fetch('/api/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          if (isMounted) setBackendSyncStatus('synced');
        }
      } catch (err) {
        // Fallback gracefully to offline localStorage
        if (isMounted) setBackendSyncStatus('offline');
      }
    }
    initBackendDB();
    return () => {
      isMounted = false;
    };
  }, []);

  // Persist state to localStorage and sync to backend disk database
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving state to localStorage:', e);
    }

    const timer = setTimeout(async () => {
      try {
        setBackendSyncStatus('saving');
        const res = await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (res.ok) {
          setBackendSyncStatus('synced');
        } else {
          setBackendSyncStatus('offline');
        }
      } catch (_) {
        setBackendSyncStatus('offline');
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [data]);

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899']
      });
    } catch (_) { }
  };

  const playSuccessSound = () => {
    if (!soundEnabled) return;
    try {
      // Audio synth feedback using Web Audio API (no external sound file needed!)
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (_) { }
  };

  // Active user object
  const activeUser = useMemo(() => {
    return data.members.find((m: UserMember) => m.id === activeUserId) || data.members[0];
  }, [data.members, activeUserId]);

  // Filtered collections for active user
  const userTodos = useMemo(() => {
    return data.todos.filter((t: TodoItem) => t.userId === activeUserId);
  }, [data.todos, activeUserId]);

  const userRoutines = useMemo(() => {
    return data.routines.filter((r: Routine) => r.userId === activeUserId);
  }, [data.routines, activeUserId]);

  const userTopicLists = useMemo(() => {
    return data.topicLists.filter((l: CustomTopicList) => l.userId === activeUserId);
  }, [data.topicLists, activeUserId]);

  // ---------------- MEMBERS MANAGEMENT ----------------
  const addMember = (newMemberData: Omit<UserMember, 'id' | 'createdAt'>): string => {
    const id = `user-${Date.now()}`;
    const newMember: UserMember = {
      ...newMemberData,
      id,
      createdAt: getTodayStr()
    };
    setData((prev: typeof data) => ({
      ...prev,
      members: [...prev.members, newMember]
    }));
    setActiveUserId(id);
    return id;
  };

  const updateMember = (id: string, updates: Partial<UserMember>) => {
    setData((prev: typeof data) => ({
      ...prev,
      members: prev.members.map((m: UserMember) => (m.id === id ? { ...m, ...updates } : m))
    }));
  };

  const deleteMember = (id: string) => {
    if (data.members.length <= 1) {
      alert('You must have at least one member.');
      return;
    }
    const remainingMembers = data.members.filter((m: UserMember) => m.id !== id);
    setData((prev: typeof data) => ({
      ...prev,
      members: remainingMembers,
      todos: prev.todos.filter((t: TodoItem) => t.userId !== id),
      routines: prev.routines.filter((r: Routine) => r.userId !== id),
      routineLogs: prev.routineLogs.filter((l: RoutineLog) => l.userId !== id),
      topicLists: prev.topicLists.filter((l: CustomTopicList) => l.userId !== id)
    }));
    if (activeUserId === id) {
      setActiveUserId(remainingMembers[0].id);
    }
  };

  // ---------------- TODOS MANAGEMENT ----------------
  const addTodo = (todoData: {
    title: string;
    description?: string;
    priority: Priority;
    dueDate: string;
    dueTime?: string;
    category?: string;
  }) => {
    const newTodo: TodoItem = {
      id: `todo-${Date.now()}`,
      userId: activeUserId,
      title: todoData.title.trim(),
      description: todoData.description?.trim(),
      priority: todoData.priority,
      dueDate: todoData.dueDate || getTodayStr(),
      dueTime: todoData.dueTime,
      category: todoData.category || 'General',
      completed: false,
      createdAt: getTodayStr()
    };
    setData((prev: typeof data) => ({
      ...prev,
      todos: [newTodo, ...prev.todos]
    }));
  };

  const updateTodo = (id: string, updates: Partial<TodoItem>) => {
    setData((prev: typeof data) => ({
      ...prev,
      todos: prev.todos.map((t: TodoItem) => (t.id === id ? { ...t, ...updates } : t))
    }));
  };

  const toggleTodo = (id: string) => {
    setData((prev: typeof data) => {
      let nowCompleted = false;
      const updated = prev.todos.map((t: TodoItem) => {
        if (t.id === id) {
          const next = !t.completed;
          nowCompleted = next;
          return {
            ...t,
            completed: next,
            completedAt: next ? new Date().toISOString() : null
          };
        }
        return t;
      });
      if (nowCompleted) {
        playSuccessSound();
      }
      return { ...prev, todos: updated };
    });
  };

  const deleteTodo = (id: string) => {
    setData((prev: typeof data) => ({
      ...prev,
      todos: prev.todos.filter((t: TodoItem) => t.id !== id)
    }));
  };

  const rescheduleTodo = (id: string, newDueDate: string, newDueTime?: string) => {
    setData((prev: typeof data) => ({
      ...prev,
      todos: prev.todos.map((t: TodoItem) =>
        t.id === id
          ? {
            ...t,
            dueDate: newDueDate,
            dueTime: newDueTime !== undefined ? newDueTime : t.dueTime
          }
          : t
      )
    }));
  };

  // ---------------- ROUTINES MANAGEMENT ----------------
  const addRoutine = (routineData: {
    title: string;
    description?: string;
    category: RoutineCategory;
    daysOfWeek: number[];
    oneTimeDate?: string;
    defaultTime: string;
    targetDurationMinutes?: number;
    color?: string;
  }) => {
    const newRoutine: Routine = {
      id: `routine-${Date.now()}`,
      userId: activeUserId,
      title: routineData.title.trim(),
      description: routineData.description?.trim(),
      category: routineData.category,
      daysOfWeek: routineData.oneTimeDate
        ? []
        : routineData.daysOfWeek.length === 0
        ? [0, 1, 2, 3, 4, 5, 6]
        : routineData.daysOfWeek,
      oneTimeDate: routineData.oneTimeDate || undefined,
      defaultTime: routineData.defaultTime || '08:00',
      targetDurationMinutes: routineData.targetDurationMinutes || 30,
      color: routineData.color || 'emerald',
      createdAt: getTodayStr()
    };
    setData((prev: typeof data) => ({
      ...prev,
      routines: [...prev.routines, newRoutine]
    }));
  };

  /**
   * Edit the original recurring routine definition.
   * This changes the routine's default time, days, or title for all subsequent routines,
   * matching user's requirement: "i can edit the routine time for subsequent routines original routine /event time, day and can delete"
   */
  const updateRoutine = (id: string, updates: Partial<Routine>) => {
    setData((prev: typeof data) => ({
      ...prev,
      routines: prev.routines.map((r: Routine) => (r.id === id ? { ...r, ...updates } : r))
    }));
  };

  const deleteRoutine = (id: string) => {
    setData((prev: typeof data) => ({
      ...prev,
      routines: prev.routines.filter((r: Routine) => r.id !== id),
      routineLogs: prev.routineLogs.filter((l: RoutineLog) => l.routineId !== id)
    }));
  };

  /**
   * Helper to inspect the routine state on a given date:
   * Returns whether it is scheduled, completed, has a day-specific reschedule override, etc.
   */
  const getRoutineForDate = (routine: Routine, date: string) => {
    const isScheduled = isRoutineScheduledForDate(routine.daysOfWeek, date, routine.oneTimeDate);
    const log = data.routineLogs.find(
      (l: RoutineLog) => l.routineId === routine.id && l.date === date && l.userId === activeUserId
    );
    const isCompleted = log?.status === 'completed';
    const isRescheduled = Boolean(log?.scheduledTimeOverride);
    const effectiveTime = log?.scheduledTimeOverride || routine.defaultTime;

    return {
      isScheduled,
      isCompleted,
      isRescheduled,
      effectiveTime,
      log
    };
  };

  /**
   * Toggle completion of a routine for a specific date.
   */
  const toggleRoutineForDate = (routineId: string, date: string) => {
    setData((prev: typeof data) => {
      const existingIndex = prev.routineLogs.findIndex(
        (l: RoutineLog) => l.routineId === routineId && l.date === date && l.userId === activeUserId
      );

      let updatedLogs = [...prev.routineLogs];
      let wasJustCompleted = false;

      if (existingIndex >= 0) {
        const existing = updatedLogs[existingIndex];
        const nextStatus = existing.status === 'completed' ? 'pending' : 'completed';
        wasJustCompleted = nextStatus === 'completed';
        updatedLogs[existingIndex] = {
          ...existing,
          status: nextStatus,
          completedAt: nextStatus === 'completed' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined
        };
      } else {
        // Create new log entry
        wasJustCompleted = true;
        const newLog: RoutineLog = {
          id: `log-${Date.now()}`,
          userId: activeUserId,
          routineId,
          date,
          status: 'completed',
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        updatedLogs.push(newLog);
      }

      if (wasJustCompleted) {
        playSuccessSound();
      }

      return {
        ...prev,
        routineLogs: updatedLogs
      };
    });
  };

  /**
   * Reschedule ONLY this specific day's routine instance without altering the recurring schedule!
   * Requirement: "reschedule after some time if i am not able to complete that only that particular days routine, others will have the same time as per initial schedule"
   */
  const rescheduleRoutineForDate = (routineId: string, date: string, newTime: string, notes?: string) => {
    setData((prev: typeof data) => {
      const existingIndex = prev.routineLogs.findIndex(
        (l: RoutineLog) => l.routineId === routineId && l.date === date && l.userId === activeUserId
      );

      let updatedLogs = [...prev.routineLogs];

      if (existingIndex >= 0) {
        const existing = updatedLogs[existingIndex];
        updatedLogs[existingIndex] = {
          ...existing,
          scheduledTimeOverride: newTime,
          rescheduledAt: new Date().toISOString(),
          notes: notes !== undefined ? notes : existing.notes
        };
      } else {
        const newLog: RoutineLog = {
          id: `log-${Date.now()}`,
          userId: activeUserId,
          routineId,
          date,
          status: 'pending',
          scheduledTimeOverride: newTime,
          rescheduledAt: new Date().toISOString(),
          notes
        };
        updatedLogs.push(newLog);
      }

      return {
        ...prev,
        routineLogs: updatedLogs
      };
    });
  };

  /**
   * Reset the reschedule override for that single date back to the routine's default time.
   */
  const resetRoutineOverrideForDate = (routineId: string, date: string) => {
    setData((prev: typeof data) => {
      const existingIndex = prev.routineLogs.findIndex(
        (l: RoutineLog) => l.routineId === routineId && l.date === date && l.userId === activeUserId
      );
      if (existingIndex < 0) return prev;

      let updatedLogs = [...prev.routineLogs];
      const existing = updatedLogs[existingIndex];
      // remove scheduledTimeOverride
      const { scheduledTimeOverride: _, ...rest } = existing;
      updatedLogs[existingIndex] = rest as RoutineLog;

      return {
        ...prev,
        routineLogs: updatedLogs
      };
    });
  };

  // ---------------- CUSTOM TOPIC LISTS MANAGEMENT ----------------
  const createTopicList = (listData: { title: string; icon: string; color: string; description?: string }): string => {
    const id = `list-${Date.now()}`;
    const newList: CustomTopicList = {
      id,
      userId: activeUserId,
      title: listData.title.trim(),
      icon: listData.icon || 'Bookmark',
      color: listData.color || 'indigo',
      description: listData.description?.trim(),
      items: [],
      createdAt: getTodayStr()
    };
    setData((prev: typeof data) => ({
      ...prev,
      topicLists: [...prev.topicLists, newList]
    }));
    return id;
  };

  const updateTopicList = (id: string, updates: Partial<CustomTopicList>) => {
    setData((prev: typeof data) => ({
      ...prev,
      topicLists: prev.topicLists.map((l: CustomTopicList) => (l.id === id ? { ...l, ...updates } : l))
    }));
  };

  const deleteTopicList = (id: string) => {
    setData((prev: typeof data) => ({
      ...prev,
      topicLists: prev.topicLists.filter((l: CustomTopicList) => l.id !== id)
    }));
  };

  const addListItem = (listId: string, text: string, notes?: string) => {
    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      text: text.trim(),
      completed: false,
      notes: notes?.trim(),
      createdAt: getTodayStr()
    };
    setData((prev: typeof data) => ({
      ...prev,
      topicLists: prev.topicLists.map((l: CustomTopicList) =>
        l.id === listId
          ? {
            ...l,
            items: [...l.items, newItem]
          }
          : l
      )
    }));
  };

  const toggleListItem = (listId: string, itemId: string) => {
    setData((prev: typeof data) => {
      let nowCompleted = false;
      const updatedLists = prev.topicLists.map((l: CustomTopicList) => {
        if (l.id !== listId) return l;
        return {
          ...l,
          items: l.items.map(item => {
            if (item.id === itemId) {
              const next = !item.completed;
              nowCompleted = next;
              return {
                ...item,
                completed: next,
                completedAt: next ? new Date().toISOString() : undefined
              };
            }
            return item;
          })
        };
      });
      if (nowCompleted) {
        playSuccessSound();
      }
      return { ...prev, topicLists: updatedLists };
    });
  };

  const editListItem = (listId: string, itemId: string, text: string, notes?: string) => {
    setData((prev: typeof data) => ({
      ...prev,
      topicLists: prev.topicLists.map((l: CustomTopicList) => {
        if (l.id !== listId) return l;
        return {
          ...l,
          items: l.items.map(item =>
            item.id === itemId
              ? { ...item, text: text.trim(), notes: notes !== undefined ? notes?.trim() : item.notes }
              : item
          )
        };
      })
    }));
  };

  const deleteListItem = (listId: string, itemId: string) => {
    setData((prev: typeof data) => ({
      ...prev,
      topicLists: prev.topicLists.map((l: CustomTopicList) => {
        if (l.id !== listId) return l;
        return {
          ...l,
          items: l.items.filter(item => item.id !== itemId)
        };
      })
    }));
  };

  // ---------------- SUMMARIES & OVERDUE COMPUTATIONS ----------------
  const todayStr = getTodayStr();

  // 1. Today's Summary
  const todaySummary = useMemo(() => {
    // Todos due today or completed today
    const completedTodosToday = userTodos.filter(
      t => t.completed && (t.dueDate === todayStr || (t.completedAt && t.completedAt.startsWith(todayStr)))
    );
    const pendingTodosToday = userTodos.filter(t => !t.completed && t.dueDate === todayStr);

    // Routines scheduled for today
    const scheduledRoutines = userRoutines.filter(r => isRoutineScheduledForDate(r.daysOfWeek, todayStr, r.oneTimeDate));

    const completedRoutinesToday: { routine: Routine; log?: RoutineLog; time: string }[] = [];
    const pendingRoutinesToday: { routine: Routine; log?: RoutineLog; time: string }[] = [];

    scheduledRoutines.forEach(r => {
      const log = data.routineLogs.find(
        (l: RoutineLog) => l.routineId === r.id && l.date === todayStr && l.userId === activeUserId
      );
      const isDone = log?.status === 'completed';
      const time = log?.scheduledTimeOverride || r.defaultTime;

      if (isDone) {
        completedRoutinesToday.push({ routine: r, log, time });
      } else {
        pendingRoutinesToday.push({ routine: r, log, time });
      }
    });

    const totalScheduledToday = scheduledRoutines.length + pendingTodosToday.length + completedTodosToday.length;
    const totalDoneToday = completedRoutinesToday.length + completedTodosToday.length;
    const completionPercentage = totalScheduledToday > 0 ? Math.round((totalDoneToday / totalScheduledToday) * 100) : 0;

    return {
      completedTodosToday,
      pendingTodosToday,
      completedRoutinesToday,
      pendingRoutinesToday,
      totalScheduledToday,
      totalDoneToday,
      completionPercentage
    };
  }, [userTodos, userRoutines, data.routineLogs, todayStr, activeUserId]);

  // 2. Overdue Pending Tasks from previous days + exact days calculation
  const overdueTodos = useMemo<OverdueTodoSummary[]>(() => {
    return userTodos
      .filter(t => !t.completed && t.dueDate && t.dueDate < todayStr)
      .map(todo => ({
        todo,
        daysOverdue: getDaysOverdue(todo.dueDate, todayStr)
      }))
      .sort((a, b) => b.daysOverdue - a.daysOverdue); // most overdue first
  }, [userTodos, todayStr]);

  // 3. Daily Routines missed on past scheduled days (up to 30 days)
  const missedPastRoutines = useMemo<MissedRoutineSummary[]>(() => {
    const list: MissedRoutineSummary[] = [];
    const today = parseDateStr(todayStr);

    // Look back over past 14 days
    for (let i = 1; i <= 14; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = formatDateStr(d);

      userRoutines.forEach(routine => {
        // Skip if date is prior to routine creation
        if (routine.createdAt && dateStr < routine.createdAt.slice(0, 10)) return;

        if (isRoutineScheduledForDate(routine.daysOfWeek, dateStr, routine.oneTimeDate)) {
          const log = data.routineLogs.find(
            (l: RoutineLog) => l.routineId === routine.id && l.date === dateStr && l.userId === activeUserId
          );
          if (!log || log.status !== 'completed') {
            list.push({
              routine,
              date: dateStr,
              daysAgo: i,
              scheduledTime: log?.scheduledTimeOverride || routine.defaultTime
            });
          }
        }
      });
    }
    return list;
  }, [userRoutines, data.routineLogs, todayStr, activeUserId]);

  // 4. Streaks and habit analytics for each recurring routine
  const routineStreaks = useMemo<RoutineStreakStats[]>(() => {
    return userRoutines
      .filter(r => !r.oneTimeDate)
      .map(r => calculateRoutineStreak(r, data.routineLogs, todayStr, 14));
  }, [userRoutines, data.routineLogs, todayStr]);

  // ---------------- BACKUP & RESTORE ----------------
  const resetToDefaultData = () => {
    const initial = getInitialSeedData();
    setData(initial);
    setActiveUserId(initial.members[0].id);
  };

  const exportDataJSON = () => {
    return JSON.stringify(data, null, 2);
  };

  const importDataJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.members && parsed.todos && parsed.routines) {
        setData(parsed);
        if (parsed.members[0]) {
          setActiveUserId(parsed.members[0].id);
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error('Invalid JSON import:', e);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        members: data.members,
        activeUserId,
        activeUser,
        setActiveUserId,
        addMember,
        updateMember,
        deleteMember,
        selectedDate,
        setSelectedDate,
        activeTab,
        setActiveTab,
        todos: data.todos,
        userTodos,
        addTodo,
        updateTodo,
        toggleTodo,
        deleteTodo,
        rescheduleTodo,
        routines: data.routines,
        userRoutines,
        routineLogs: data.routineLogs,
        addRoutine,
        updateRoutine,
        deleteRoutine,
        getRoutineForDate,
        toggleRoutineForDate,
        rescheduleRoutineForDate,
        resetRoutineOverrideForDate,
        topicLists: data.topicLists,
        userTopicLists,
        createTopicList,
        updateTopicList,
        deleteTopicList,
        addListItem,
        toggleListItem,
        editListItem,
        deleteListItem,
        todaySummary,
        overdueTodos,
        missedPastRoutines,
        routineStreaks,
        darkMode,
        setDarkMode,
        soundEnabled,
        setSoundEnabled,
        triggerCelebration,
        resetToDefaultData,
        exportDataJSON,
        importDataJSON,
        backendSyncStatus,
        databasePath
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
