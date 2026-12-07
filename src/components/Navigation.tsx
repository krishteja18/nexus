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
      shortLabel: 'Tasks',
      icon: CheckSquare,
      badge: todaySummary.pendingTodosToday.length > 0 ? `${todaySummary.pendingTodosToday.length} today` : undefined,
      shortBadge: todaySummary.pendingTodosToday.length > 0 ? `${todaySummary.pendingTodosToday.length}` : undefined,
      shortBadgeColor: 'bg-emerald-500 text-white',
      badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
    },
    {
      id: 'routines' as const,
      label: 'Daily Routines',
      shortLabel: 'Routines',
      icon: Repeat,
      badge: todaySummary.pendingRoutinesToday.length > 0 ? `${todaySummary.pendingRoutinesToday.length} pending` : undefined,
      shortBadge: todaySummary.pendingRoutinesToday.length > 0 ? `${todaySummary.pendingRoutinesToday.length}` : undefined,
      shortBadgeColor: 'bg-blue-500 text-white',
      badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
    },
    {
      id: 'summary' as const,
      label: 'Summary & Overdue',
      shortLabel: 'Summary',
      icon: BarChart3,
      alertBadge: totalOverdueCount > 0 ? `${totalOverdueCount} overdue` : undefined,
      shortBadge: totalOverdueCount > 0 ? `${totalOverdueCount}` : undefined,
      shortBadgeColor: 'bg-rose-500 text-white',
      badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-bold animate-pulse'
    },
    {
      id: 'streaks' as const,
      label: 'Streaks & Analytics',
      shortLabel: 'Streaks',
      icon: Flame,
      badge: highestStreak > 0 ? `🔥 ${highestStreak}d` : undefined,
      shortBadge: highestStreak > 0 ? `${highestStreak}d` : undefined,
      shortBadgeColor: 'bg-amber-500 text-slate-950',
      badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
    },
    {
      id: 'topics' as const,
      label: 'Custom Topic Lists',
      shortLabel: 'Lists',
      icon: FolderKanban,
      badge: userTopicLists.length > 0 ? `${userTopicLists.length}` : undefined,
      shortBadge: userTopicLists.length > 0 ? `${userTopicLists.length}` : undefined,
      shortBadgeColor: 'bg-purple-500 text-white',
      badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
    },
    {
      id: 'members' as const,
      label: 'Members',
      shortLabel: 'Team',
      icon: Users,
      badge: `${members.length}`,
      shortBadge: undefined,
      shortBadgeColor: 'bg-slate-500 text-white',
      badgeColor: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
    }
  ];

  return (
    <>
      {/* Desktop Top Tab Bar */}
      <nav className="hidden md:block bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4">
        <div className="max-w-7xl mx-auto flex items-center space-x-2 overflow-x-auto py-2 scrollbar-none">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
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

      {/* Mobile Native-Style Fixed Bottom Navigation Bar (All 6 tabs visible at once, zero scroll) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-6 gap-0.5 px-1 py-1.5">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl transition-all ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/50'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                  {item.shortBadge && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center leading-none shadow-sm ${item.shortBadgeColor}`}
                    >
                      {item.shortBadge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] mt-1 truncate max-w-full ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
