import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PenSquare,
  Plus,
  Eye,
  Heart,
  MessageSquare,
  Pencil,
  Trash2,
  Send,
  Archive,
  FileText,
} from 'lucide-react';
import { blogApi } from '../api/blogApi';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/blogHelpers';
import Badge from '../components/Badge';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import { TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';

const STATUS_TABS = [
  { value: '', label: 'All Blogs' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
  { value: 'archived', label: 'Archived' },
];

export default function WriterDashboardPage() {
  const toast = useToast();

  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMyBlogs = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await blogApi.getMyBlogs(
          { page, limit: 10, status: statusFilter || undefined },
          signal
        );
        setBlogs(res?.data?.blogs || []);
        setMeta(res?.meta || null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError({ message: err.message, status: err.status });
      } finally {
        setLoading(false);
      }
    },
    [page, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadMyBlogs(controller.signal);
    return () => controller.abort();
  }, [loadMyBlogs]);

  const handleStatusChange = async (blogId, newStatus) => {
    try {
      await blogApi.updateBlogStatus(blogId, newStatus);
      toast.success(`Blog status updated to ${newStatus}`);
      loadMyBlogs();
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await blogApi.deleteBlog(deleteId);
      toast.success('Blog deleted successfully.');
      setDeleteId(null);
      loadMyBlogs();
    } catch (err) {
      toast.error(err.message || 'Failed to delete blog.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <PenSquare className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Writer Studio</h1>
            <p className="text-sm text-slate-500">
              Manage your drafts, published articles, and archives
            </p>
          </div>
        </div>

        <Link
          to="/blogs/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Article
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6" role="tablist">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.label}
            role="tab"
            aria-selected={statusFilter === tab.value}
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors ${
              statusFilter === tab.value
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && <TableSkeleton rows={5} cols={5} />}

      {!loading && error && (
        <ErrorMessage
          message={error.message}
          status={error.status}
          onRetry={() => loadMyBlogs()}
        />
      )}

      {!loading && !error && blogs.length === 0 && (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-300">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-4">
            <FileText className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 mb-1">No articles here yet</h2>
          <p className="text-sm text-slate-500 mb-6">
            Start writing your first post or switch status filter tabs.
          </p>
          <Link
            to="/blogs/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl"
          >
            <Plus className="w-4 h-4" />
            Create Your First Blog
          </Link>
        </div>
      )}

      {!loading && !error && blogs.length > 0 && (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-5">Article</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Engagement</th>
                    <th className="py-3.5 px-4">Updated</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {blogs.map((blog) => (
                    <tr key={blog._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5 max-w-xs">
                        <Link
                          to={`/blogs/${blog.slug || blog._id}`}
                          className="font-bold text-slate-900 hover:text-indigo-600 line-clamp-1"
                        >
                          {blog.title}
                        </Link>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {blog.summary}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                        {blog.category?.name || '—'}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <Badge variant={blog.status} />
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1" title="Views">
                            <Eye className="w-3.5 h-3.5" /> {blog.views ?? 0}
                          </span>
                          <span className="inline-flex items-center gap-1" title="Likes">
                            <Heart className="w-3.5 h-3.5" /> {blog.likesCount ?? 0}
                          </span>
                          <span className="inline-flex items-center gap-1" title="Comments">
                            <MessageSquare className="w-3.5 h-3.5" /> {blog.commentsCount ?? 0}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(blog.updatedAt)}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {blog.status !== 'published' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(blog._id, 'published')}
                              title="Publish"
                              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          {blog.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(blog._id, 'archived')}
                              title="Archive"
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          )}
                          <Link
                            to={`/blogs/${blog._id}/edit`}
                            title="Edit"
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteId(blog._id)}
                            title="Delete"
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteId)}
        title="Delete Article"
        message="This will permanently delete the blog post along with all its comments and remove it from user bookmarks."
        confirmLabel="Delete Permanently"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
