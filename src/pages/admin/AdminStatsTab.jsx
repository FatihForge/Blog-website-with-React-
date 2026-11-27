import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  MessageSquare,
  FolderOpen,
  UserCheck,
  TrendingUp,
  Eye,
  Heart,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import ErrorMessage from '../../components/ErrorMessage';

export default function AdminStatsTab({ onJumpToRequests }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getDashboardStats(signal);
      setStats(res?.data || null);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError({ message: err.message, status: err.status });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200" />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <ErrorMessage
        message={error?.message}
        status={error?.status}
        onRetry={() => loadStats()}
      />
    );
  }

  const totalUsers = (stats.usersByRole || []).reduce((acc, r) => acc + r.count, 0);
  const totalBlogs = (stats.blogsByStatus || []).reduce((acc, b) => acc + b.count, 0);

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>Total Users</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{totalUsers}</p>
          <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-slate-500">
            {(stats.usersByRole || []).map((r) => (
              <span key={r._id} className="capitalize">
                {r._id}: <strong>{r.count}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>Total Blogs</span>
            <FileText className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{totalBlogs}</p>
          <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-slate-500">
            {(stats.blogsByStatus || []).map((b) => (
              <span key={b._id} className="capitalize">
                {b._id}: <strong>{b.count}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>Comments</span>
            <MessageSquare className="w-4 h-4 text-cyan-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{stats.totalComments ?? 0}</p>
          <p className="text-[11px] text-slate-500 mt-2">Across all articles</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>Categories</span>
            <FolderOpen className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{stats.totalCategories ?? 0}</p>
          <p className="text-[11px] text-slate-500 mt-2">Active topics</p>
        </div>

        <button
          type="button"
          onClick={onJumpToRequests}
          className="text-left bg-amber-50/70 hover:bg-amber-50 rounded-2xl border border-amber-200 p-5 shadow-2xs transition-colors"
        >
          <div className="flex items-center justify-between text-amber-800 text-xs font-semibold mb-2">
            <span>Writer Requests</span>
            <UserCheck className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-amber-900">
            {stats.pendingWriterRequests ?? 0}
          </p>
          <p className="text-[11px] text-amber-700 font-medium mt-2">
            Pending review →
          </p>
        </button>
      </div>

      {/* Top Performing Published Blogs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">Top Viewed Articles</h2>
        </div>

        {!stats.topBlogs || stats.topBlogs.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No published blogs yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {stats.topBlogs.map((blog, idx) => (
              <div
                key={blog._id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <Link
                      to={`/blogs/${blog.slug || blog._id}`}
                      className="text-sm font-bold text-slate-900 hover:text-indigo-600 truncate block"
                    >
                      {blog.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      by {blog.author?.name || 'Unknown'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Eye className="w-3.5 h-3.5 text-slate-400" /> {blog.views ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Heart className="w-3.5 h-3.5 text-slate-400" /> {blog.likesCount ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />{' '}
                    {blog.commentsCount ?? 0}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
