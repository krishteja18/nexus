import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Trash2,
  Edit2,
  Tag,
  Check
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Priority, TodoItem } from '../types';
import {
  getTodayStr,
  getRelativeDateStr,
  formatReadableDate,
  formatDateStr,
  parseDateStr,
  getDaysOverdue
} from '../utils/dateUtils';

export const TodoList: React.FC = () => {
  const {
    userTodos,
    selectedDate,
    setSelectedDate,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    rescheduleTodo
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [viewScope, setViewScope] = useState<'day' | 'all'>('day');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Add task state
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newTaskDate, setNewTaskDate] = useState(selectedDate);
  const [newCategory, setNewCategory] = useState('General');

  // Keep new task date synced with selectedDate when form is closed
  useEffect(() => {
    if (!isAdding) {
      setNewTaskDate(selectedDate);
    }
  }, [selectedDate, isAdding]);

  // Edit task state
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);

  const todayStr = getTodayStr();
  const tomorrowStr = getRelativeDateStr(1);

  // Date navigation helpers
  const handlePrevDay = () => {
    const d = parseDateStr(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(formatDateStr(d));
    setViewScope('day');
  };

  const handleNextDay = () => {
    const d = parseDateStr(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(formatDateStr(d));
    setViewScope('day');
  };

  const handleJumpToToday = () => {
    setSelectedDate(todayStr);
    setViewScope('day');
  };

  // Tasks for the selected day (for progress bar)
  const todosForSelectedDate = userTodos.filter(todo => todo.dueDate === selectedDate);
  const completedForSelectedDate = todosForSelectedDate.filter(t => t.completed).length;
  const totalForSelectedDate = todosForSelectedDate.length;
  const percentDoneForSelectedDate =
    totalForSelectedDate > 0 ? Math.round((completedForSelectedDate / totalForSelectedDate) * 100) : 0;

  // Filter tasks
  const filteredTodos = userTodos.filter(todo => {
    // Day-wise filter (unless viewing All Days or Overdue tab)
    if (viewScope === 'day' && statusFilter !== 'overdue') {
      if (todo.dueDate !== selectedDate) return false;
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        todo.title.toLowerCase().includes(q) ||
        (todo.description && todo.description.toLowerCase().includes(q)) ||
        (todo.category && todo.category.toLowerCase().includes(q));
      if (!match) return false;
    }

    // Status filter
    if (statusFilter === 'pending' && todo.completed) return false;
    if (statusFilter === 'completed' && !todo.completed) return false;
    if (statusFilter === 'overdue') {
      if (todo.completed) return false;
      const days = getDaysOverdue(todo.dueDate, todayStr);
      if (days <= 0) return false;
    }

    // Priority filter
    if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;

    return true;
  });

  // Sort: pending before completed, then priority/date
  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const aOverdue = getDaysOverdue(a.dueDate, todayStr);
    const bOverdue = getDaysOverdue(b.dueDate, todayStr);
    if (!a.completed && !b.completed) {
      if (aOverdue > 0 && bOverdue <= 0) return -1;
      if (bOverdue > 0 && aOverdue <= 0) return 1;
    }
    return a.dueDate.localeCompare(b.dueDate);
  });

  const handleCreateTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTodo({
      title: newTitle,
      description: newDescription,
      priority: newPriority,
      dueDate: newTaskDate || selectedDate,
      category: newCategory
    });
    setNewTitle('');
    setNewDescription('');
    setNewTaskDate(selectedDate);
    setIsAdding(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTodo) return;
    updateTodo(editingTodo.id, {
      title: editingTodo.title,
      description: editingTodo.description,
      priority: editingTodo.priority,
      dueDate: editingTodo.dueDate,
      category: editingTodo.category
    });
    setEditingTodo(null);
  };

  const getPriorityBadge = (priority: Priority) => {
    switch (priority) {
      case 'high':
        return (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-900">
            High Priority
          </span>
        );
      case 'medium':
        return (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-900">
            Medium
          </span>
        );
      case 'low':
        return (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
            Low
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            To-Do Tasks
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Organize your tasks day-wise, assign tasks to any date, and track daily completion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Day / All Days Switcher */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              onClick={() => {
                setViewScope('day');
                if (statusFilter === 'overdue') setStatusFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${viewScope === 'day' && statusFilter !== 'overdue'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
            >
              Day View
            </button>
            <button
              onClick={() => setViewScope('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${viewScope === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
            >
              All Days
            </button>
          </div>

          <button
            onClick={() => {
              if (!isAdding) {
                setNewTaskDate(selectedDate);
              }
              setIsAdding(!isAdding);
            }}
            className="inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-emerald-600/20 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{isAdding ? 'Cancel' : 'New Task'}</span>
          </button>
        </div>
      </div>

      {/* Date Navigation Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrevDay}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Previous Day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center px-3">
            <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatReadableDate(selectedDate)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {parseDateStr(selectedDate).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
          </div>

          <button
            onClick={handleNextDay}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Next Day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {selectedDate !== todayStr && (
            <button
              onClick={handleJumpToToday}
              className="ml-2 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-200 transition"
            >
              Back to Today
            </button>
          )}
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="text-right hidden md:block">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {completedForSelectedDate} of {totalForSelectedDate} completed ({percentDoneForSelectedDate}%)
            </span>
            <div className="w-28 h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${percentDoneForSelectedDate}%` }}
              />
            </div>
          </div>

          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={e => {
                if (e.target.value) {
                  setSelectedDate(e.target.value);
                  setViewScope('day');
                  if (statusFilter === 'overdue') setStatusFilter('all');
                }
              }}
              className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              aria-label="Select date to view tasks"
            />
          </div>
        </div>
      </div>

      {/* Add Task Form Collapsible */}
      {isAdding && (
        <form
          onSubmit={handleCreateTodo}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/50 shadow-xl space-y-4 animate-in fade-in slide-in-from-top-4 duration-200"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-500" />
              Add New Task
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Task Title *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Prepare client presentation or Refactor auth service"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description / Sub-notes</label>
              <textarea
                rows={2}
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                placeholder="Key context, links, or deliverables..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Assign to Day *</label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNewTaskDate(todayStr)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition ${newTaskDate === todayStr
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewTaskDate(tomorrowStr)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition ${newTaskDate === tomorrowStr
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                  >
                    Tomorrow
                  </button>
                </div>
              </div>
              <input
                type="date"
                required
                value={newTaskDate}
                onChange={e => setNewTaskDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Priority</label>
              <select
                value={newPriority}
                onChange={e => setNewPriority(e.target.value as Priority)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category Tag</label>
              <input
                type="text"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
                placeholder="e.g. Work, Finance, Health, Personal"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">

        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks by title, note, or tag..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'completed', label: 'Completed' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${statusFilter === tab.id
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Priority Filter */}
        <select
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {sortedTodos.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <CheckCircle2 className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
              {viewScope === 'day' && statusFilter !== 'overdue'
                ? `No tasks for ${formatReadableDate(selectedDate)}`
                : 'No tasks found'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {searchQuery
                ? 'Try adjusting your search or filters.'
                : viewScope === 'day' && statusFilter !== 'overdue'
                  ? `Click "New Task" to assign a task to ${formatReadableDate(selectedDate)}.`
                  : 'You are all caught up! Click "New Task" to add one.'}
            </p>
          </div>
        ) : (
          sortedTodos.map(todo => {
            const daysOverdue = getDaysOverdue(todo.dueDate, todayStr);
            const isOverdue = !todo.completed && daysOverdue > 0;

            return (
              <div
                key={todo.id}
                className={`group p-4 rounded-2xl border transition-all duration-150 ${todo.completed
                    ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-70'
                    : isOverdue
                      ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                  }`}
              >
                <div className="flex items-start justify-between gap-3">

                  {/* Left: Checkbox & Content */}
                  <div className="flex items-start space-x-3 flex-1 min-w-0">
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex-shrink-0"
                    >
                      {todo.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950/40" />
                      ) : (
                        <Circle className="w-5 h-5 hover:scale-110 transition" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-sm font-semibold tracking-tight transition ${todo.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                            }`}
                        >
                          {todo.title}
                        </span>

                        {getPriorityBadge(todo.priority)}

                        {todo.category && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 flex items-center gap-1">
                            <Tag className="w-2.5 h-2.5" />
                            {todo.category}
                          </span>
                        )}

                        {/* Overdue Alert Badge */}
                        {isOverdue && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white flex items-center gap-1 animate-pulse">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            Overdue by {daysOverdue} {daysOverdue === 1 ? 'day' : 'days'}
                          </span>
                        )}
                      </div>

                      {todo.description && (
                        <p className={`text-xs mt-1 ${todo.completed ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'}`}>
                          {todo.description}
                        </p>
                      )}

                      {/* Meta info */}
                      {(viewScope === 'all' || statusFilter === 'overdue' || todo.completedAt) && (
                        <div className="flex flex-wrap items-center gap-3 mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {(viewScope === 'all' || statusFilter === 'overdue') && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatReadableDate(todo.dueDate)}
                            </span>
                          )}

                          {todo.completedAt && (
                            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              Completed on {new Date(todo.completedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center space-x-1 flex-shrink-0">

                    {/* If overdue, offer 1-click Push to Today */}
                    {isOverdue && (
                      <button
                        onClick={() => rescheduleTodo(todo.id, todayStr)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300 transition"
                        title="Reschedule to Today"
                      >
                        Push to Today
                      </button>
                    )}

                    {/* Edit */}
                    <button
                      onClick={() => setEditingTodo(todo)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Edit Task"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => {
                        if (confirm(`Delete "${todo.title}"?`)) {
                          deleteTodo(todo.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      title="Delete Task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Edit Task Modal */}
      {editingTodo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Edit Task</h3>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Title</label>
                <input
                  type="text"
                  required
                  value={editingTodo.title}
                  onChange={e => setEditingTodo({ ...editingTodo, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={2}
                  value={editingTodo.description || ''}
                  onChange={e => setEditingTodo({ ...editingTodo, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Assigned Day</label>
                <input
                  type="date"
                  required
                  value={editingTodo.dueDate}
                  onChange={e => setEditingTodo({ ...editingTodo, dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Priority</label>
                  <select
                    value={editingTodo.priority}
                    onChange={e => setEditingTodo({ ...editingTodo, priority: e.target.value as Priority })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
                  <input
                    type="text"
                    value={editingTodo.category || ''}
                    onChange={e => setEditingTodo({ ...editingTodo, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingTodo(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition"
                >
                  Update Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
