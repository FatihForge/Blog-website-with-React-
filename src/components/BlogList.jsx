import React from 'react';
import BlogCard from './BlogCard';
import Pagination from './Pagination';
import { SearchX, ArrowUpDown, Tag, X } from 'lucide-react';

const SORT_OPTIONS = [
  { value: '-publishedAt', label: 'Newest Published' },
  { value: 'publishedAt', label: 'Oldest Published' },
  { value: '-views', label: 'Most Viewed' },
  { value: '-likesCount', label: 'Most Liked' },
  { value: '-createdAt', label: 'Recently Created' },
];

export default function BlogList({
  blogs,
  meta,
  sort,
  onSortChange,
  activeTag,
  onTagClick,
  onClearTag,
  onCategoryClick,
  onPageChange,
  onResetFilters,
  bookmarkedIds,
  onToggleBookmark,
}) {
  return (
    <section id="blog-grid-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Controls & Counts Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Latest Publications
            </h2>
            {activeTag && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 border border-indigo-200">
                <Tag className="w-3 h-3" aria-hidden="true" />#{activeTag}
                <button
                  type="button"
                  onClick={onClearTag}
                  aria-label="Clear tag filter"
                  className="hover:text-indigo-950 ml-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {meta?.totalItems ?? blogs.length}{' '}
            {(meta?.totalItems ?? blogs.length) === 1 ? 'article' : 'articles'} found
          </p>
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label
            htmlFor="blog-sort-select"
            className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1"
          >
            <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
            Sort:
          </label>
          <select
            id="blog-sort-select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-indigo-500 shadow-2xs cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {blogs.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-300 max-w-xl mx-auto">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-4">
            <SearchX className="w-8 h-8" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">
            No articles match your criteria
          </h3>
          <p className="text-sm text-slate-500 mb-6">
            Try adjusting your search keywords, clearing tags, or selecting another topic.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((post) => (
              <BlogCard
                key={post._id}
                post={post}
                onTagClick={onTagClick}
                onCategoryClick={onCategoryClick}
                isBookmarked={bookmarkedIds?.has(post._id)}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </div>

          <Pagination meta={meta} onPageChange={onPageChange} />
        </>
      )}
    </section>
  );
}
