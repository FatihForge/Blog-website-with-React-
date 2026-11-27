import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Calendar,
  Eye,
  Heart,
  MessageSquare,
  Star,
  Bookmark,
} from 'lucide-react';
import {
  FALLBACK_COVER_IMAGE,
  formatDate,
  formatReadTime,
  getAvatarFallbackUrl,
  getCategoryBadgeClass,
} from '../utils/blogHelpers';

export default function BlogCard({
  post,
  onTagClick,
  onCategoryClick,
  onToggleBookmark,
  isBookmarked = false,
}) {
  const detailsUrl = `/blogs/${post.slug || post._id}`;
  const authorId = post.author?._id || post.author?.id;
  const authorName = post.author?.name || 'Anonymous';
  const categoryName = post.category?.name || 'General';
  const categorySlug = post.category?.slug || '';

  return (
    <article
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
      aria-label={`Blog post: ${post.title}`}
    >
      {/* Thumbnail */}
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <Link to={detailsUrl} className="block w-full h-full">
          <img
            src={post.coverImage || FALLBACK_COVER_IMAGE}
            alt={`Cover image for ${post.title}`}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_COVER_IMAGE;
              e.currentTarget.onerror = null;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
            aria-hidden="true"
          />
        </Link>

        {/* Category Badge */}
        {post.category ? (
          <button
            type="button"
            onClick={() => onCategoryClick && onCategoryClick(categorySlug)}
            className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-sm shadow-xs transition-transform hover:scale-105 ${getCategoryBadgeClass(
              categoryName
            )}`}
          >
            {categoryName}
          </button>
        ) : (
          <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold border bg-slate-100/90 text-slate-700 border-slate-200 backdrop-blur-sm">
            Uncategorized
          </span>
        )}

        {/* Featured + Bookmark controls */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5">
          {post.isFeatured && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-400 text-slate-900 shadow-xs"
              title="Featured article"
            >
              <Star className="w-3 h-3 fill-slate-900" aria-hidden="true" />
              Featured
            </span>
          )}
          {onToggleBookmark && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleBookmark(post._id);
              }}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
              className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
                isBookmarked
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-black/45 text-white border-white/25 hover:bg-black/65'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-white' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6 flex flex-col flex-1">
        {/* Meta: Date & Read time */}
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
          <span className="inline-flex items-center gap-1 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <time dateTime={post.publishedAt || post.createdAt}>
              {formatDate(post.publishedAt || post.createdAt)}
            </time>
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-300" aria-hidden="true" />
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {formatReadTime(post.readTime)}
          </span>
        </div>

        {/* Title */}
        <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug mb-2.5">
          <Link to={detailsUrl} className="focus:outline-none focus-visible:underline">
            {post.title}
          </Link>
        </h2>

        {/* Summary */}
        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-4 flex-1">
          {post.summary || 'Read the full article to explore key takeaways and details.'}
        </p>

        {/* Tags */}
        {Array.isArray(post.tags) && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {post.tags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick && onTagClick(tag)}
                className="px-2 py-0.5 text-[11px] font-medium bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 rounded-md transition-colors"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Stats strip */}
        <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
          <span className="inline-flex items-center gap-1" title="Views">
            <Eye className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {post.views ?? 0}
          </span>
          <span className="inline-flex items-center gap-1" title="Likes">
            <Heart className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {post.likesCount ?? 0}
          </span>
          <span className="inline-flex items-center gap-1" title="Comments">
            <MessageSquare className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {post.commentsCount ?? 0}
          </span>
        </div>

        {/* Footer: Author & Read More */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
          <Link
            to={authorId ? `/authors/${authorId}` : '#'}
            className="flex items-center gap-2.5 min-w-0 group/author"
          >
            <img
              src={post.author?.avatar || getAvatarFallbackUrl(authorName)}
              alt={`${authorName}'s avatar`}
              onError={(e) => {
                e.currentTarget.src = getAvatarFallbackUrl(authorName);
                e.currentTarget.onerror = null;
              }}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-100 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 group-hover/author:text-indigo-600 truncate transition-colors">
                {authorName}
              </p>
              <p className="text-[11px] text-slate-500 capitalize truncate">
                {post.author?.role || 'writer'}
              </p>
            </div>
          </Link>

          <Link
            to={detailsUrl}
            aria-label={`Read full article: ${post.title}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-semibold text-xs rounded-xl border border-indigo-200 hover:border-indigo-600 hover:shadow-md transition-all duration-200 shrink-0 group/btn"
          >
            <span>Read More</span>
            <ArrowRight
              className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
