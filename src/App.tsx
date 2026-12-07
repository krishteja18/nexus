import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Navigation } from './components/Navigation';
import { TodoList } from './components/TodoList';
import { DailyRoutines } from './components/DailyRoutines';
import { SummaryDashboard } from './components/SummaryDashboard';
import { StreaksAndAnalytics } from './components/StreaksAndAnalytics';
import { CustomTopicLists } from './components/CustomTopicLists';
import { MemberManager } from './components/MemberManager';
import { AddMemberModal } from './components/AddMemberModal';
import { CurrentRoutineBanner } from './components/CurrentRoutineBanner';

const MainLayout: React.FC = () => {
  const { activeTab, activeUser } = useApp();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden pb-20 md:pb-0 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar onOpenNewMemberModal={() => setIsAddMemberOpen(true)} />

      {/* Primary Navigation Bar */}
      <Navigation />

      {/* Main Container */}
      <main className="flex-1 min-w-0 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
        <CurrentRoutineBanner />
        {activeTab === 'todos' && <TodoList />}
        {activeTab === 'routines' && <DailyRoutines />}
        {activeTab === 'summary' && <SummaryDashboard />}
        {activeTab === 'streaks' && <StreaksAndAnalytics />}
        {activeTab === 'topics' && <CustomTopicLists />}
        {activeTab === 'members' && (
          <MemberManager onOpenAddModal={() => setIsAddMemberOpen(true)} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 bg-white/50 dark:bg-slate-900/50 mt-auto text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Workspace Active: <strong>{activeUser?.name}</strong> ({activeUser?.role})</span>
          </div>

          <div className="text-center sm:text-right">
            NexusProductivity Suite • Offline-first with auto-save & streak tracking
          </div>
        </div>
      </footer>

      {/* Add Member Modal */}
      <AddMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
};

export default App;
