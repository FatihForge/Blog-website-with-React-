import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  Heart,
  Bookmark,
  Share2,
  Check,
  Star,
  Pencil,
  Tag,
} from 'lucide-react';
import { blogApi } from '../api/blogApi';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  FALLBACK_COVER_IMAGE,
  formatDate,
  formatReadTime,
  getAvatarFallbackUrl,
  getCategoryBadgeClass,
} from '../utils/blogHelpers';
import { BlogDetailsSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import CommentThread from '../components/CommentThread';
import Badge from '../components/Badge';

export default function BlogDetailsPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrySeed, setRetrySeed] = useState(0);

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    blogApi
      .getBlogByIdOrSlug(idOrSlug, controller.signal)
      .then((res) => {
        const fetched = res?.data?.blog;
        if (!fetched) throw new Error('Blog not found.');
        setBlog(fetched);
        setLiked(Boolean(fetched.isLiked));
        setLikesCount(fetched.likesCount ?? 0);
        setBookmarked(Boolean(fetched.isBookmarked));
        setCommentsCount(fetched.commentsCount ?? 0);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError({ message: err.message, status: err.status });
        setLoading(false);
      });

    return () => controller.abort();
  }, [idOrSlug, retrySeed]);

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to like this article.');
      navigate('/login');
      return;
    }

    const prevLiked = liked;
    const prevCount = likesCount;
    setLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await blogApi.toggleLike(blog._id);
      if (res?.data) {
        setLiked(res.data.liked);
        setLikesCount(res.data.likesCount);
      }
    } catch (err) {
      setLiked(prevLiked);
      setLikesCount(prevCount);
      toast.error(err.message || 'Could not toggle like.');
    }
  };

  const handleToggleBookmark = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to bookmark articles.');
      navigate('/login');
      return;
    }

    const prev = bookmarked;
    setBookmarked(!prev);

    try {
      const res = await blogApi.toggleBookmark(blog._id);
      const isNowBookmarked = Boolean(res?.data?.bookmarked);
      setBookmarked(isNowBookmarked);
      toast.success(isNowBookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks');
    } catch (err) {
      setBookmarked(prev);
      toast.error(err.message || 'Could not toggle bookmark.');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success('Article link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <BlogDetailsSkeleton />;

  if (error || !blog) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Articles
        </Link>
        <ErrorMessage
          message={error?.message || 'Article not found.'}
          status={error?.status}
          onRetry={() => setRetrySeed((n) => n + 1)}
        />
      </div>
    );
  }

  const authorId = blog.author?._id || blog.author?.id;
  const authorName = blog.author?.name || 'Anonymous';
  const currentUserId = user?.id || user?._id;
  const canEdit =
    isAuthenticated &&
    (user?.role === 'admin' || (currentUserId && authorId && currentUserId === authorId));

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:bg-slate-50 transition-all group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
          Back to All Articles
        </Link>

        <div className="flex items-center gap-2">
          {blog.status !== 'published' && <Badge variant={blog.status} />}
          {canEdit && (
            <Link
              to={`/blogs/${blog._id}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              Edit Article
            </Link>
          )}
        </div>
      </div>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-medium">
        <Link to="/" className="hover:text-indigo-600 transition-colors">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        {blog.category && (
          <>
            <Link
              to={`/?category=${encodeURIComponent(blog.category.slug)}`}
              className="hover:text-indigo-600 transition-colors"
            >
              {blog.category.name}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span className="text-slate-800 font-semibold truncate max-w-xs" aria-current="page">
          {blog.title}
        </span>
      </nav>

      {/* Header Info */}
      <header className="space-y-5 mb-10">
        <div className="flex flex-wrap items-center gap-3">
          {blog.category ? (
            <Link
              to={`/?category=${encodeURIComponent(blog.category.slug)}`}
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryBadgeClass(
                blog.category.name
              )}`}
            >
              {blog.category.name}
            </Link>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-slate-100 text-slate-700 border-slate-200">
              General
            </span>
          )}

          {blog.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              Featured
            </span>
          )}

          <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <time dateTime={blog.publishedAt || blog.createdAt}>
              {formatDate(blog.publishedAt || blog.createdAt)}
            </time>
          </span>

          <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {formatReadTime(blog.readTime)}
          </span>

          <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            {blog.views ?? 0} views
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-extrabold text-slate-900 tracking-tight leading-[1.2]">
          {blog.title}
        </h1>

        {blog.summary && (
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">{blog.summary}</p>
        )}

        {/* Author + Interactive Actions */}
        <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-slate-200">
          <Link to={authorId ? `/authors/${authorId}` : '#'} className="flex items-center gap-3.5 group">
            <img
              src={blog.author?.avatar || getAvatarFallbackUrl(authorName)}
              alt={`${authorName}'s profile`}
              onError={(e) => {
                e.currentTarget.src = getAvatarFallbackUrl(authorName);
                e.currentTarget.onerror = null;
              }}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-100"
            />
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
                  {authorName}
                </p>
                {blog.author?.role && <Badge variant={blog.author.role} />}
              </div>
              <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                {blog.author?.bio || 'Community Author'}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={blog.status !== 'published'}
              aria-pressed={liked}
              aria-label={liked ? 'Unlike article' : 'Like article'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all disabled:opacity-50 ${
                liked
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{likesCount}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleBookmark}
              disabled={blog.status !== 'published'}
              aria-pressed={bookmarked}
              aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all disabled:opacity-50 ${
                bookmarked
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-indigo-600 text-indigo-600' : ''}`} />
              <span>{bookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share link"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      <figure className="relative rounded-2xl overflow-hidden mb-10 shadow-lg border border-slate-200/80">
        <img
          src={blog.coverImage || FALLBACK_COVER_IMAGE}
          alt={blog.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_COVER_IMAGE;
            e.currentTarget.onerror = null;
          }}
          className="w-full h-72 sm:h-96 md:h-[420px] object-cover"
        />
      </figure>

      {/* Article Markdown Content */}
      <div className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-xs mb-10">
        <div className="markdown-body text-slate-700 leading-relaxed space-y-5 text-base sm:text-[17px]">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => <h2 className="text-2xl font-bold text-slate-900 pt-4">{children}</h2>,
              h2: ({ children }) => <h2 className="text-xl font-bold text-slate-900 pt-4">{children}</h2>,
              h3: ({ children }) => <h3 className="text-lg font-bold text-slate-900 pt-3">{children}</h3>,
              p: ({ children }) => <p className="leading-relaxed text-slate-700">{children}</p>,
              ul: ({ children }) => <ul className="list-disc pl-6 space-y-1.5">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-6 space-y-1.5">{children}</ol>,
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-indigo-500 bg-indigo-50/60 pl-5 pr-4 py-3 rounded-r-xl italic text-slate-700">
                  {children}
                </blockquote>
              ),
              code: ({ inline, children }) =>
                inline ? (
                  <code className="px-1.5 py-0.5 bg-slate-100 text-indigo-700 rounded text-sm font-mono">
                    {children}
                  </code>
                ) : (
                  <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl overflow-x-auto text-sm font-mono leading-relaxed">
                    <code>{children}</code>
                  </pre>
                ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 hover:underline font-medium"
                >
                  {children}
                </a>
              ),
            }}
          >
            {blog.content}
          </ReactMarkdown>
        </div>

        {/* Tags */}
        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mr-1">
              <Tag className="w-3.5 h-3.5" aria-hidden="true" /> Tags:
            </span>
            {blog.tags.map((tag) => (
              <Link
                key={tag}
                to={`/?tag=${encodeURIComponent(tag)}`}
                className="px-3 py-1 text-xs font-semibold bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-full transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Comments Section (only for published blogs, uses Mongo _id!) */}
      {blog.status === 'published' ? (
        <CommentThread
          blogId={blog._id}
          blogAuthorId={authorId}
          initialCount={commentsCount}
          onCountChange={(delta) => setCommentsCount((prev) => Math.max(0, prev + delta))}
        />
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center text-sm text-amber-800 font-medium">
          This article is currently in <strong>{blog.status}</strong> status. Comments and likes are enabled once published.
        </div>
      )}
    </article>
  );
}
