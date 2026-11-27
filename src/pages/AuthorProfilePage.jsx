import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, BookOpen } from 'lucide-react';
import { userApi } from '../api/userApi';
import { formatDate, getAvatarFallbackUrl } from '../utils/blogHelpers';
import Badge from '../components/Badge';
import BlogCard from '../components/BlogCard';
import Pagination from '../components/Pagination';
import { BlogListSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';

export default function AuthorProfilePage() {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setPage(1);
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    userApi
      .getPublicProfile(id, { page, limit: 9 }, controller.signal)
      .then((res) => {
        setAuthor(res?.data?.user || null);
        setBlogs(res?.data?.blogs || []);
        setMeta(res?.meta || null);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError({ message: err.message, status: err.status });
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, page]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BlogListSkeleton count={3} />
      </div>
    );
  }

  if (error || !author) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <ErrorMessage message={error?.message || 'Author not found.'} status={error?.status} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Articles
      </Link>

      {/* Author Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 mb-12 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <img
          src={author.avatar || getAvatarFallbackUrl(author.name)}
          alt={author.name}
          onError={(e) => {
            e.currentTarget.src = getAvatarFallbackUrl(author.name);
            e.currentTarget.onerror = null;
          }}
          className="w-24 h-24 rounded-full object-cover ring-4 ring-indigo-100 shrink-0"
        />
        <div className="text-center sm:text-left flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{author.name}</h1>
            <Badge variant={author.role} />
          </div>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            {author.bio || 'No bio provided yet.'}
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5 pt-2 text-xs text-slate-500 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Joined {formatDate(author.createdAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              {meta?.totalItems ?? blogs.length} published articles
            </span>
          </div>
        </div>
      </div>

      {/* Author's Blogs */}
      <h2 className="text-2xl font-bold text-slate-900 mb-6">
        Articles by {author.name}
      </h2>

      {blogs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
          This author hasn't published any articles yet.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((post) => (
              <BlogCard
                key={post._id}
                post={{ ...post, author }}
              />
            ))}
          </div>
          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </>
      )}
    </div>
  );
}
