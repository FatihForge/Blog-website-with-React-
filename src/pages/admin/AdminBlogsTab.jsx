import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Trash2, Pencil } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { blogApi } from '../../api/blogApi';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate } from '../../utils/blogHelpers';
import Badge from '../../components/Badge';
import Pagination from '../../components/Pagination';
import ConfirmModal from '../../components/ConfirmModal';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import ErrorMessage from '../../components/ErrorMessage';

export default function AdminBlogsTab() {
  const toast = useToast();

  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const debouncedQ = useDebounce(searchInput, 400);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBlogs = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await adminApi.getAllBlogsAdmin(
          {
            page,
            limit: 10,
            status: statusFilter || undefined,
            q: debouncedQ || undefined,
          },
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
    [page, statusFilter, debouncedQ]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadBlogs(controller.signal);
    return () => controller.abort();
  }, [loadBlogs]);

  const handleToggleFeature = async (blog) => {
    const nextFeatured = !blog.isFeatured;
    try {
      await adminApi.toggleFeatureBlog(blog._id, nextFeatured);
      setBlogs((prev) =>
        prev.map((b) => (b._id === blog._id ? { ...b, isFeatured: nextFeatured } : b))
      );
      toast.success(nextFeatured ? 'Marked as featured!' : 'Removed from featured.');
    } catch (err) {
      toast.error(err.message || 'Could not update feature status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await blogApi.deleteBlog(deleteId);
      toast.success('Blog deleted.');
      setDeleteId(null);
      loadBlogs();
    } catch (err) {
      toast.error(err.message || 'Failed to delete blog.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search all blogs..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading && <TableSkeleton rows={5} cols={5} />}

      {!loading && error && (
        <ErrorMessage message={error.message} status={error.status} onRetry={() => loadBlogs()} />
      )}

      {!loading && !error && (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-5">Title</th>
                    <th className="py-3.5 px-4">Author</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Featured</th>
                    <th className="py-3.5 px-4">Created</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {blogs.map((blog) => (
                    <tr key={blog._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5 max-w-xs">
                        <Link
                          to={`/blogs/${blog.slug || blog._id}`}
                          className="font-bold text-slate-900 hover:text-indigo-600 line-clamp-1"
                        >
                          {blog.title}
                        </Link>
                        <span className="text-xs text-slate-400">
                          {blog.category?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        <p className="font-semibold">{blog.author?.name || 'Unknown'}</p>
                        <p className="text-slate-400">{blog.author?.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={blog.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleFeature(blog)}
                          aria-pressed={blog.isFeatured}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                            blog.isFeatured
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              blog.isFeatured ? 'fill-amber-500 text-amber-500' : ''
                            }`}
                          />
                          {blog.isFeatured ? 'Featured' : 'Standard'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(blog.createdAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/blogs/${blog._id}/edit`}
                            title="Edit blog"
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteId(blog._id)}
                            title="Delete blog"
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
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
        title="Delete Blog Post"
        message="Are you sure you want to delete this article and all associated comments?"
        confirmLabel="Delete Blog"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
