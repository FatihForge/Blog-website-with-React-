import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ArrowRight } from 'lucide-react';
import { userApi } from '../api/userApi';
import { blogApi } from '../api/blogApi';
import { useToast } from '../hooks/useToast';
import BlogCard from '../components/BlogCard';
import { BlogListSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';

export default function BookmarksPage() {
  const toast = useToast();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadBookmarks = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await userApi.getMyBookmarks(signal);
      setBookmarks(res?.data?.bookmarks || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError({ message: err.message, status: err.status });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadBookmarks(controller.signal);
    return () => controller.abort();
  }, [loadBookmarks]);

  const handleRemoveBookmark = async (blogId) => {
    const previous = bookmarks;
    setBookmarks((prev) => prev.filter((b) => b._id !== blogId));
    try {
      await blogApi.toggleBookmark(blogId);
      toast.success('Removed from bookmarks');
    } catch (err) {
      setBookmarks(previous);
      toast.error(err.message || 'Could not remove bookmark.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Bookmark className="w-5 h-5 fill-indigo-600" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Saved Bookmarks</h1>
            <p className="text-sm text-slate-500">
              Articles you saved to read later ({bookmarks.length})
            </p>
          </div>
        </div>
      </div>

      {loading && <BlogListSkeleton count={3} />}

      {!loading && error && (
        <ErrorMessage
          message={error.message}
          status={error.status}
          onRetry={() => loadBookmarks()}
        />
      )}

      {!loading && !error && bookmarks.length === 0 && (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-300 max-w-xl mx-auto">
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 mx-auto mb-4">
            <Bookmark className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-1">No saved articles yet</h2>
          <p className="text-sm text-slate-500 mb-6">
            Click the bookmark icon on any published post to save it here for quick access.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl"
          >
            Browse Articles
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {!loading && !error && bookmarks.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookmarks.map((post) => (
            <BlogCard
              key={post._id}
              post={post}
              isBookmarked={true}
              onToggleBookmark={handleRemoveBookmark}
            />
          ))}
        </div>
      )}
    </div>
  );
}
