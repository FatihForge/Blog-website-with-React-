import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { categoryApi } from '../../api/categoryApi';
import { useToast } from '../../hooks/useToast';
import ConfirmModal from '../../components/ConfirmModal';
import ErrorMessage from '../../components/ErrorMessage';

export default function AdminCategoriesTab() {
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Create form
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete state
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await categoryApi.getCategories(signal);
      setCategories(res?.data?.categories || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError({ message: err.message, status: err.status });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCategories(controller.signal);
    return () => controller.abort();
  }, [loadCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (newName.trim().length < 2) {
      toast.error('Category name must be at least 2 characters.');
      return;
    }
    setCreating(true);
    try {
      await categoryApi.createCategory({ name: newName, description: newDesc });
      toast.success('Category created!');
      setNewName('');
      setNewDesc('');
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Could not create category.');
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setEditName(cat.name);
    setEditDesc(cat.description || '');
  };

  const handleSaveEdit = async (id) => {
    if (editName.trim().length < 2) {
      toast.error('Category name must be at least 2 characters.');
      return;
    }
    setSavingEdit(true);
    try {
      await categoryApi.updateCategory(id, {
        name: editName.trim(),
        description: editDesc.trim(),
      });
      toast.success('Category updated!');
      setEditingId(null);
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Could not update category.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await categoryApi.deleteCategory(deleteId);
      toast.success('Category deleted.');
      setDeleteId(null);
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Could not delete category.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Create New Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            minLength={2}
            maxLength={60}
            placeholder="Category Name *"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            maxLength={250}
            placeholder="Short description (optional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="sm:col-span-2 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold rounded-xl"
        >
          <Plus className="w-4 h-4" />
          {creating ? 'Creating...' : 'Add Category'}
        </button>
      </form>

      {error && (
        <ErrorMessage
          message={error.message}
          status={error.status}
          onRetry={() => loadCategories()}
        />
      )}

      {!error && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          {loading ? (
            <div className="p-6 text-sm text-slate-500">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No categories found. Add one above.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  {editingId === cat._id ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        minLength={2}
                        maxLength={60}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="px-3 py-1.5 text-sm border border-indigo-300 rounded-lg"
                      />
                      <input
                        type="text"
                        maxLength={250}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="sm:col-span-2 px-3 py-1.5 text-sm border border-indigo-300 rounded-lg"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{cat.name}</span>
                        <span className="text-[11px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          {cat.slug}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {cat.description || 'No description'}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    {editingId === cat._id ? (
                      <>
                        <button
                          type="button"
                          disabled={savingEdit}
                          onClick={() => handleSaveEdit(cat._id)}
                          className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          title="Edit"
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(cat._id)}
                          title="Delete"
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteId)}
        title="Delete Category"
        message="Deleting this category will set linked blogs' category to Uncategorized."
        confirmLabel="Delete Category"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
