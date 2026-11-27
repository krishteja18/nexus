import React from 'react';
import {
  CheckSquare,
  Repeat,
  BarChart3,
  Flame,
  FolderKanban,
  Users,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navigation: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    todaySummary,
    overdueTodos,
    missedPastRoutines,
    userTopicLists,
    members,
    routineStreaks
  } = useApp();

  const totalOverdueCount = overdueTodos.length;
  const highestStreak = Math.max(0, ...routineStreaks.map(s => s.currentStreak));

  const navItems = [
    {
      id: 'todos' as const,
      label: 'To-Do Tasks',
      icon: CheckSquare,
      badge: todaySummary.pendingTodosToday.length > 0 ? `${todaySummary.pendingTodosToday.length} today` : undefined,
      badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
    },
    {
      id: 'routines' as const,
      label: 'Daily Routines',
      icon: Repeat,
      badge: todaySummary.pendingRoutinesToday.length > 0 ? `${todaySummary.pendingRoutinesToday.length} pending` : undefined,
      badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
    },
    {
      id: 'summary' as const,
      label: 'Summary & Overdue',
      icon: BarChart3,
      alertBadge: totalOverdueCount > 0 ? `${totalOverdueCount} overdue` : undefined,
      badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-bold animate-pulse'
    },
    {
      id: 'streaks' as const,
      label: 'Streaks & Analytics',
      icon: Flame,
      badge: highestStreak > 0 ? `🔥 ${highestStreak}d` : undefined,
      badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
    },
    {
      id: 'topics' as const,
      label: 'Custom Topic Lists',
      icon: FolderKanban,
      badge: userTopicLists.length > 0 ? `${userTopicLists.length}` : undefined,
      badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
    },
    {
      id: 'members' as const,
      label: 'Members',
      icon: Users,
      badge: `${members.length}`,
      badgeColor: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
    }
  ];

  return (
    <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4">
      <div className="max-w-7xl mx-auto flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>

              {item.alertBadge && (
                <span className={`inline-flex items-center gap-0.5 text-[10px] px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-white text-rose-700' : item.badgeColor
                }`}>
                  <AlertTriangle className="w-2.5 h-2.5" />
                  {item.alertBadge}
                </span>
              )}

              {item.badge && !item.alertBadge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-white/20 text-white' : item.badgeColor
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
