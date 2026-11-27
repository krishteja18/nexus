import React, { useState } from 'react';
import {
  Users,
  Plus,
  CheckCircle2,
  Trash2,
  Edit2,
  Calendar,
  CheckSquare,
  Repeat,
  ArrowRight,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserMember } from '../types';

const AVATAR_COLORS = [
  'bg-gradient-to-tr from-emerald-500 to-teal-600',
  'bg-gradient-to-tr from-violet-500 to-indigo-600',
  'bg-gradient-to-tr from-rose-500 to-pink-600',
  'bg-gradient-to-tr from-amber-500 to-orange-600',
  'bg-gradient-to-tr from-cyan-500 to-blue-600',
  'bg-gradient-to-tr from-fuchsia-500 to-purple-600'
];

interface MemberManagerProps {
  onOpenAddModal: () => void;
}

export const MemberManager: React.FC<MemberManagerProps> = ({ onOpenAddModal }) => {
  const {
    members,
    activeUserId,
    setActiveUserId,
    todos,
    routines,
    topicLists,
    updateMember,
    deleteMember,
    setActiveTab
  } = useApp();

  const [editingMember, setEditingMember] = useState<UserMember | null>(null);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    updateMember(editingMember.id, {
      name: editingMember.name,
      role: editingMember.role,
      avatarColor: editingMember.avatarColor,
      email: editingMember.email
    });
    setEditingMember(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            Workspace Members & Collaborators
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Add team members or separate profile personas. Each member has their own dedicated tasks, routines, and custom lists.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-emerald-600/20 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Member</span>
        </button>
      </div>

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {members.map(member => {
          const isActive = member.id === activeUserId;
          const memberTodos = todos.filter(t => t.userId === member.id);
          const memberRoutines = routines.filter(r => r.userId === member.id);
          const memberLists = topicLists.filter(l => l.userId === member.id);

          const pendingTodosCount = memberTodos.filter(t => !t.completed).length;
          const completedTodosCount = memberTodos.filter(t => t.completed).length;

          return (
            <div
              key={member.id}
              className={`p-6 rounded-3xl border transition-all duration-200 relative overflow-hidden bg-white dark:bg-slate-900 ${
                isActive
                  ? 'border-emerald-500 dark:border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
              }`}
            >
              {isActive && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow-sm flex items-center gap-1">
                  <UserCheck className="w-3 h-3" />
                  Active User
                </div>
              )}

              {/* Member Profile */}
              <div className="flex items-center space-x-3.5 mb-5">
                <div className={`w-14 h-14 rounded-2xl ${member.avatarColor} flex items-center justify-center text-white text-lg font-extrabold uppercase shadow-md flex-shrink-0`}>
                  {member.name.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                    {member.name}
                  </h3>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {member.role}
                  </p>
                  {member.email && (
                    <p className="text-[11px] text-slate-400 truncate">
                      {member.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center mb-5 border border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-[10px] font-semibold uppercase text-slate-400 flex items-center justify-center gap-1">
                    <CheckSquare className="w-3 h-3" /> Tasks
                  </div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {pendingTodosCount} <span className="text-[10px] font-normal text-slate-400">pend</span>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase text-slate-400 flex items-center justify-center gap-1">
                    <Repeat className="w-3 h-3" /> Routines
                  </div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {memberRoutines.length}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase text-slate-400">Lists</div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {memberLists.length}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {isActive ? (
                  <button
                    onClick={() => setActiveTab('todos')}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1 hover:bg-emerald-100 transition"
                  >
                    <span>View Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveUserId(member.id)}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold flex items-center justify-center gap-1 hover:opacity-90 transition"
                  >
                    <span>Switch to Member</span>
                  </button>
                )}

                <button
                  onClick={() => setEditingMember(member)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Edit Member"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {members.length > 1 && (
                  <button
                    onClick={() => {
                      if (confirm(`Remove member "${member.name}" and all their associated tasks, routines, and lists?`)) {
                        deleteMember(member.id);
                      }
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    title="Delete Member"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Edit Member Details</h3>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Member Name</label>
                <input
                  type="text"
                  required
                  value={editingMember.name}
                  onChange={e => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Role / Designation</label>
                <input
                  type="text"
                  required
                  value={editingMember.role}
                  onChange={e => setEditingMember({ ...editingMember, role: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email (Optional)</label>
                <input
                  type="email"
                  value={editingMember.email || ''}
                  onChange={e => setEditingMember({ ...editingMember, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Avatar Color</label>
                <div className="flex gap-2">
                  {AVATAR_COLORS.map(colorClass => (
                    <button
                      type="button"
                      key={colorClass}
                      onClick={() => setEditingMember({ ...editingMember, avatarColor: colorClass })}
                      className={`w-8 h-8 rounded-xl ${colorClass} transition ${
                        editingMember.avatarColor === colorClass ? 'ring-4 ring-slate-300 dark:ring-slate-600 scale-110' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
