import React, { useState } from 'react';
import {
  Users,
  Plus,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface NavbarProps {
  onOpenNewMemberModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenNewMemberModal }) => {
  const {
    members,
    activeUserId,
    activeUser,
    setActiveUserId,
    darkMode,
    setDarkMode,
    soundEnabled,
    setSoundEnabled,
    resetToDefaultData,
    exportDataJSON,
    importDataJSON,
    triggerCelebration,
    backendSyncStatus,
    databasePath
  } = useApp();

  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);

  const handleExport = () => {
    const jsonStr = exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-productivity-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowSettingsDropdown(false);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDataJSON(content);
        if (success) {
          triggerCelebration();
          alert('Data imported successfully!');
        } else {
          alert('Failed to import data. Please check JSON file format.');
        }
      }
    };
    reader.readAsText(file);
    setShowSettingsDropdown(false);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all data to default demo data? Your current changes will be overwritten.')) {
      resetToDefaultData();
      setShowSettingsDropdown(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-14 sm:h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 flex-shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1 sm:space-x-2 truncate">
                <span className="font-bold text-base sm:text-lg tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                  Nexus
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 text-base sm:text-lg truncate">Productivity</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                Multi-User Tasks, Daily Routines & Habit Streaks
              </p>
            </div>
          </div>

          {/* Member Switcher & Controls */}
          <div className="flex items-center space-x-1 sm:space-x-3 flex-shrink-0">
            
            {/* Live DB sync status pill */}
            <div
              className="hidden lg:flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium border bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shadow-sm"
              title={`Data persistence: ${databasePath} on local disk`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  backendSyncStatus === 'synced'
                    ? 'bg-emerald-500'
                    : backendSyncStatus === 'saving'
                    ? 'bg-amber-500 animate-ping'
                    : 'bg-slate-400'
                }`}
              />
              <span className="text-[11px]">
                {backendSyncStatus === 'synced'
                  ? 'Disk DB: Synced'
                  : backendSyncStatus === 'saving'
                  ? 'Saving to Disk...'
                  : 'Local Storage'}
              </span>
            </div>

            {/* Active User Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowMemberDropdown(!showMemberDropdown);
                  setShowSettingsDropdown(false);
                }}
                className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-sm"
                title="Switch Member"
              >
                <div className={`w-7 h-7 rounded-full ${activeUser?.avatarColor || 'bg-emerald-500'} flex items-center justify-center text-white text-xs font-bold uppercase shadow-inner`}>
                  {activeUser?.name?.slice(0, 2) || 'US'}
                </div>
                <div className="text-left hidden md:block">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                    {activeUser?.name}
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {activeUser?.role}
                  </div>
                </div>
              </button>

              {/* Member Switcher Dropdown */}
              {showMemberDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch Workspace Member</p>
                  </div>
                  <div className="max-h-60 overflow-y-auto py-1">
                    {members.map(member => (
                      <button
                        key={member.id}
                        onClick={() => {
                          setActiveUserId(member.id);
                          setShowMemberDropdown(false);
                        }}
                        className={`w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition ${
                          member.id === activeUserId ? 'bg-emerald-50/60 dark:bg-emerald-950/30' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className={`w-8 h-8 rounded-full ${member.avatarColor} flex items-center justify-center text-white text-xs font-bold uppercase shadow-sm`}>
                            {member.name.slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">{member.name}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">{member.role}</p>
                          </div>
                        </div>
                        {member.id === activeUserId && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="p-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => {
                        setShowMemberDropdown(false);
                        onOpenNewMemberModal();
                      }}
                      className="w-full flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-lg text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add New Member</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sound Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700" />}
            </button>

            {/* Backup & Settings Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowSettingsDropdown(!showSettingsDropdown);
                  setShowMemberDropdown(false);
                }}
                className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="Backup & Data Options"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {showSettingsDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50">
                  <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Data & Backup</p>
                  </div>
                  <button
                    onClick={handleExport}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4 text-emerald-600" />
                    <span>Export Data (JSON)</span>
                  </button>
                  <label className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center space-x-2 cursor-pointer">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>Import Data (JSON)</span>
                    <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                  </label>
                  <button
                    onClick={handleReset}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center space-x-2"
                  >
                    <RotateCcw className="w-4 h-4 text-rose-500" />
                    <span>Reset to Demo Data</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};
