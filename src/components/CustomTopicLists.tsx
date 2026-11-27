import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Edit2,
  Copy,
  Check,
  BookOpen,
  Sparkles,
  ShoppingBag,
  Layers,
  Bookmark,
  Lightbulb,
  ListTodo,
  Tag
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomTopicList, TopicListItem } from '../types';

const ICON_MAP: Record<string, React.ElementType> = {
  BookOpen,
  Sparkles,
  ShoppingBag,
  Layers,
  Bookmark,
  Lightbulb,
  ListTodo,
  FolderKanban
};

const COLOR_CLASSES: Record<string, { bg: string; text: string; border: string; ring: string }> = {
  indigo: {
    bg: 'bg-indigo-50 dark:bg-indigo-950/40',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-200 dark:border-indigo-900',
    ring: 'focus:ring-indigo-500'
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-900',
    ring: 'focus:ring-emerald-500'
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-900',
    ring: 'focus:ring-amber-500'
  },
  violet: {
    bg: 'bg-violet-50 dark:bg-violet-950/40',
    text: 'text-violet-600 dark:text-violet-400',
    border: 'border-violet-200 dark:border-violet-900',
    ring: 'focus:ring-violet-500'
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-200 dark:border-rose-900',
    ring: 'focus:ring-rose-500'
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-900',
    ring: 'focus:ring-blue-500'
  }
};

export const CustomTopicLists: React.FC = () => {
  const {
    userTopicLists,
    createTopicList,
    updateTopicList,
    deleteTopicList,
    addListItem,
    toggleListItem,
    editListItem,
    deleteListItem
  } = useApp();

  const [selectedListId, setSelectedListId] = useState<string>(() => {
    return userTopicLists[0]?.id || '';
  });

  // Create list modal
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newIcon, setNewIcon] = useState('BookOpen');
  const [newColor, setNewColor] = useState('indigo');

  // New item input
  const [newItemText, setNewItemText] = useState('');
  const [newItemNote, setNewItemNote] = useState('');
  const [showItemNoteInput, setShowItemNoteInput] = useState(false);

  // Edit item state
  const [editingItem, setEditingItem] = useState<{ id: string; text: string; notes?: string } | null>(null);

  // Copy success notification
  const [copied, setCopied] = useState(false);

  // Status filter for items inside active list
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'completed'>('all');

  const currentList = userTopicLists.find(l => l.id === selectedListId) || userTopicLists[0];

  const handleCreateNewList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const id = createTopicList({
      title: newTitle,
      description: newDescription,
      icon: newIcon,
      color: newColor
    });

    setNewTitle('');
    setNewDescription('');
    setIsCreatingList(false);
    setSelectedListId(id);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim() || !currentList) return;

    addListItem(currentList.id, newItemText, newItemNote);
    setNewItemText('');
    setNewItemNote('');
    setShowItemNoteInput(false);
  };

  const handleSaveItemEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !currentList) return;

    editListItem(currentList.id, editingItem.id, editingItem.text, editingItem.notes);
    setEditingItem(null);
  };

  const handleExportList = () => {
    if (!currentList) return;
    let md = `# ${currentList.title}\n`;
    if (currentList.description) md += `*${currentList.description}*\n\n`;
    currentList.items.forEach(item => {
      md += `- [${item.completed ? 'x' : ' '}] ${item.text}`;
      if (item.notes) md += ` (${item.notes})`;
      md += '\n';
    });

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredItems = (currentList?.items || []).filter(item => {
    if (filterMode === 'active') return !item.completed;
    if (filterMode === 'completed') return item.completed;
    return true;
  });

  const completedCount = currentList?.items.filter(i => i.completed).length || 0;
  const totalItems = currentList?.items.length || 0;
  const percentComplete = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Custom Topic & Project Lists
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Create dedicated topic-based lists for reading, brainstorms, groceries, trip prep, or custom workflows.
          </p>
        </div>

        <button
          onClick={() => setIsCreatingList(true)}
          className="inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-emerald-600/20 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Topic List</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: List Selector Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2">
            Your Lists ({userTopicLists.length})
          </p>

          <div className="space-y-1">
            {userTopicLists.map(list => {
              const Icon = ICON_MAP[list.icon] || FolderKanban;
              const isSelected = list.id === (currentList?.id || selectedListId);
              const colorInfo = COLOR_CLASSES[list.color] || COLOR_CLASSES.indigo;

              return (
                <button
                  key={list.id}
                  onClick={() => setSelectedListId(list.id)}
                  className={`w-full p-3 rounded-2xl flex items-center justify-between text-left transition ${
                    isSelected
                      ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-900/60 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <div className={`w-8 h-8 rounded-xl ${colorInfo.bg} ${colorInfo.text} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <p className={`text-xs font-semibold truncate ${isSelected ? 'text-slate-900 dark:text-slate-100' : ''}`}>
                        {list.title}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {list.items.length} items
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-semibold text-slate-400">
                    {list.items.filter(i => i.completed).length}/{list.items.length}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setIsCreatingList(true)}
            className="w-full mt-2 py-2.5 px-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-500 hover:text-emerald-600 hover:border-emerald-500 flex items-center justify-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Another Topic</span>
          </button>
        </div>

        {/* Right Column: Active List Canvas */}
        <div className="lg:col-span-3">
          {currentList ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
              
              {/* List Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="flex items-start space-x-3.5">
                  {(() => {
                    const Icon = ICON_MAP[currentList.icon] || FolderKanban;
                    const colorInfo = COLOR_CLASSES[currentList.color] || COLOR_CLASSES.indigo;
                    return (
                      <div className={`w-12 h-12 rounded-2xl ${colorInfo.bg} ${colorInfo.text} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                        <Icon className="w-6 h-6" />
                      </div>
                    );
                  })()}

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {currentList.title}
                    </h3>
                    {currentList.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {currentList.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-3 mt-2 text-xs text-slate-500">
                      <span>{completedCount} of {totalItems} completed ({percentComplete}%)</span>
                    </div>
                  </div>
                </div>

                {/* Top Action Buttons */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleExportList}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 transition"
                    title="Copy as Markdown Checklist"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy List'}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Delete entire list "${currentList.title}"?`)) {
                        deleteTopicList(currentList.id);
                      }
                    }}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    title="Delete Topic List"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Add Item Form */}
              <form onSubmit={handleAddItem} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newItemText}
                    onChange={e => setNewItemText(e.target.value)}
                    placeholder="Write an item and press Enter..."
                    className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-md transition"
                  >
                    Add Item
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs px-1">
                  <button
                    type="button"
                    onClick={() => setShowItemNoteInput(!showItemNoteInput)}
                    className="text-slate-400 hover:text-slate-600 text-[11px]"
                  >
                    {showItemNoteInput ? '- Hide note field' : '+ Add extra note/details'}
                  </button>
                </div>

                {showItemNoteInput && (
                  <input
                    type="text"
                    value={newItemNote}
                    onChange={e => setNewItemNote(e.target.value)}
                    placeholder="Optional details, links, or notes..."
                    className="w-full px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                )}
              </form>

              {/* Filter Tabs */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex space-x-1">
                  {(['all', 'active', 'completed'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setFilterMode(tab)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition ${
                        filterMode === tab
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                          : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                {filteredItems.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-xs">
                    No items in this filter. Add one above!
                  </div>
                ) : (
                  filteredItems.map(item => (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border transition flex items-start justify-between gap-3 ${
                        item.completed
                          ? 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800/80 opacity-70'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start space-x-3 flex-1 min-w-0">
                        <button
                          onClick={() => toggleListItem(currentList.id, item.id)}
                          className="mt-0.5 text-slate-400 hover:text-emerald-500 transition flex-shrink-0"
                        >
                          {item.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                          ) : (
                            <Circle className="w-5 h-5 hover:scale-110" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              item.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {item.text}
                          </p>
                          {item.notes && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {item.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 flex-shrink-0">
                        <button
                          onClick={() => setEditingItem({ id: item.id, text: item.text, notes: item.notes })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteListItem(currentList.id, item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
              <FolderKanban className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No topic lists yet</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Create a customized list for reading, travel packing, or grocery ideas.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Create Topic List Modal */}
      {isCreatingList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Create New Topic List
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dedicated list for any specific subject or use case.
              </p>
            </div>

            <form onSubmit={handleCreateNewList} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">List Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Books to Read, Grocery List, Project Ideas"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                  placeholder="What is this list used for?"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Icon Selector */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Choose Icon</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.keys(ICON_MAP).map(iconName => {
                    const Icon = ICON_MAP[iconName];
                    const isSelected = newIcon === iconName;
                    return (
                      <button
                        type="button"
                        key={iconName}
                        onClick={() => setNewIcon(iconName)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center transition ${
                          isSelected
                            ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-600'
                            : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-[9px] mt-1 capitalize truncate w-full text-center">
                          {iconName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Selector */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Color Theme</label>
                <div className="flex gap-2">
                  {['indigo', 'emerald', 'amber', 'violet', 'rose', 'blue'].map(color => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setNewColor(color)}
                      className={`w-7 h-7 rounded-full transition ${
                        color === 'indigo'
                          ? 'bg-indigo-500'
                          : color === 'emerald'
                          ? 'bg-emerald-500'
                          : color === 'amber'
                          ? 'bg-amber-500'
                          : color === 'violet'
                          ? 'bg-violet-500'
                          : color === 'rose'
                          ? 'bg-rose-500'
                          : 'bg-blue-500'
                      } ${newColor === color ? 'ring-4 ring-slate-300 dark:ring-slate-600' : ''}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreatingList(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition"
                >
                  Create List
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Edit List Item</h3>

            <form onSubmit={handleSaveItemEdit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Item Text</label>
                <input
                  type="text"
                  required
                  value={editingItem.text}
                  onChange={e => setEditingItem({ ...editingItem, text: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Notes / Details</label>
                <input
                  type="text"
                  value={editingItem.notes || ''}
                  onChange={e => setEditingItem({ ...editingItem, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
