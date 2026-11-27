import React from 'react';
import { Sparkles, Search, Filter, Star } from 'lucide-react';

export default function Hero({
  searchQuery,
  setSearchQuery,
  categories,
  selectedCategory,
  onSelectCategory,
  featuredOnly,
  onToggleFeatured,
  totalItems,
}) {
  return (
    <section
      id="home"
      aria-label="Blog hero section"
      className="relative overflow-hidden pt-12 pb-16 lg:pt-18 lg:pb-20 bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 border-b border-slate-200/60"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 left-1/4 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-30" />
        <div className="absolute -top-20 right-1/4 w-72 h-72 bg-purple-200 rounded-full blur-3xl opacity-25" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Top badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 border border-indigo-200/80 mb-6 shadow-sm animate-fadeIn"
          role="status"
          aria-live="polite"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
          <span>Curated Developer Articles & Insights</span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" aria-hidden="true" />
          <span className="text-indigo-600 font-medium">
            {typeof totalItems === 'number'
              ? `${totalItems} published ${totalItems === 1 ? 'article' : 'articles'}`
              : 'Loading...'}
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-slate-900 tracking-tight leading-[1.15] animate-slideUp">
          Explore Insightful Stories,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">
            Tutorials & Ideas
          </span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed animate-fadeIn">
          Discover high-quality articles on backend engineering, web security, databases, and modern frontend craft — written by our community of authors.
        </p>

        {/* Search Input */}
        <div className="mt-8 max-w-xl mx-auto animate-fadeIn">
          <div
            role="search"
            className="relative flex items-center bg-white rounded-2xl shadow-md shadow-indigo-500/8 border border-slate-200 p-1.5 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100 transition-all duration-200"
          >
            <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search articles by title, summary, or tag"
              placeholder="Search by title, summary, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              maxLength={100}
              className="w-full px-3 py-2 text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-xs text-slate-500 hover:text-slate-700 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl mr-1 font-medium transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Categories + Featured Filter */}
        <div
          id="categories"
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
          role="group"
          aria-label="Filter articles by category"
        >
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            Topics:
          </span>

          <button
            type="button"
            onClick={() => onSelectCategory('')}
            aria-pressed={!selectedCategory}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full border transition-all duration-150 ${
              !selectedCategory
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            All
          </button>

          {categories.map((cat) => {
            const isActive =
              selectedCategory === cat.slug || selectedCategory === cat._id;
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                aria-pressed={isActive}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full border transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {cat.name}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleFeatured}
            aria-pressed={featuredOnly}
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full border transition-all duration-150 ${
              featuredOnly
                ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20'
                : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${featuredOnly ? 'fill-white' : 'fill-amber-400 text-amber-500'}`} />
            Featured
          </button>
        </div>
      </div>
    </section>
  );
}
