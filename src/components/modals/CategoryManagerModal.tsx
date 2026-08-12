import React, { useState } from 'react';
import { X, Tag, Plus, Edit2, Trash2, Check } from 'lucide-react';
import { Category, ActivityColor } from '../../types';
import { useApp } from '../../context/AppContext';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const COLOR_OPTIONS: { name: ActivityColor; label: string; bgClass: string; hex: string }[] = [
  { name: 'cyan', label: 'Cyan', bgClass: 'bg-cyan-500', hex: '#06b6d4' },
  { name: 'emerald', label: 'Emerald', bgClass: 'bg-emerald-500', hex: '#10b981' },
  { name: 'orange', label: 'Orange', bgClass: 'bg-orange-500', hex: '#f97316' },
  { name: 'violet', label: 'Violet', bgClass: 'bg-violet-500', hex: '#8b5cf6' },
  { name: 'rose', label: 'Rose', bgClass: 'bg-rose-500', hex: '#f43f5e' },
  { name: 'amber', label: 'Amber', bgClass: 'bg-amber-500', hex: '#f59e0b' },
  { name: 'blue', label: 'Blue', bgClass: 'bg-blue-500', hex: '#3b82f6' },
  { name: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-500', hex: '#6366f1' },
  { name: 'fuchsia', label: 'Fuchsia', bgClass: 'bg-fuchsia-500', hex: '#d946ef' }
];

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({ isOpen, onClose }) => {
  const { categories, activities, addCategory, updateCategory, deleteCategory } = useApp();

  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<ActivityColor>('cyan');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState<ActivityColor>('cyan');

  if (!isOpen) return null;

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    addCategory({
      name: newName.trim(),
      color: newColor
    });

    setNewName('');
    setNewColor('cyan');
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditColor(cat.color);
  };

  const saveEdit = (id: string) => {
    if (!editName.trim()) return;
    updateCategory(id, { name: editName.trim(), color: editColor });
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="glass-modal w-full max-w-lg rounded-3xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
              <Tag className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
              Organization & Groups
            </span>
          </div>
          <h2 className="text-2xl font-black font-heading text-white">Manage Categories</h2>
          <p className="text-xs text-slate-400 mt-1">
            Group your activities by work, fitness, education, or custom habits.
          </p>
        </div>

        {/* Create New Category Form */}
        <form onSubmit={handleAddCategory} className="mb-6 p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Add New Category
          </h4>
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Side Hustle, Music, Coding..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Add Group</span>
            </button>
          </div>

          {/* Color picker for new category */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11px] text-slate-400 font-semibold">Color:</span>
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setNewColor(c.name)}
                  className={`w-6 h-6 rounded-full ${c.bgClass} transition-transform ${
                    newColor === c.name ? 'scale-125 ring-2 ring-white' : 'opacity-60 hover:opacity-100'
                  }`}
                  title={c.label}
                />
              ))}
            </div>
          </div>
        </form>

        {/* Existing Categories List */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Active Categories ({categories.length})
          </h4>

          {categories.map((cat) => {
            const count = activities.filter((a) => a.categoryId === cat.id).length;
            const isEditing = editingId === cat.id;

            if (isEditing) {
              return (
                <div key={cat.id} className="p-3 rounded-xl bg-slate-900 border border-cyan-500/50 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      onClick={() => saveEdit(cat.id)}
                      className="p-2 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-2 rounded-lg bg-slate-800 text-slate-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        type="button"
                        key={c.name}
                        onClick={() => setEditColor(c.name)}
                        className={`w-5 h-5 rounded-full ${c.bgClass} ${
                          editColor === c.name ? 'scale-125 ring-2 ring-white' : 'opacity-50'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={cat.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor:
                        cat.color === 'cyan' ? '#06b6d4' :
                        cat.color === 'emerald' ? '#10b981' :
                        cat.color === 'orange' ? '#f97316' :
                        cat.color === 'violet' ? '#8b5cf6' :
                        cat.color === 'rose' ? '#f43f5e' : '#f59e0b'
                    }}
                  />
                  <span className="font-bold text-xs text-white">{cat.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    ({count} {count === 1 ? 'activity' : 'activities'})
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startEdit(cat)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Edit Category"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {categories.length > 1 && (
                    <button
                      onClick={() => {
                        if (confirm(`Delete category "${cat.name}"? Activities will be moved to another group.`)) {
                          deleteCategory(cat.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-5 mt-6 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
