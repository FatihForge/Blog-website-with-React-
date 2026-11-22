import React from 'react';
import { Sparkles, Flame, Layers, Search, Filter } from 'lucide-react';

const categoryPills = [
  'All',
  'Technology',
  'Web Dev',
  'React & JS',
  'Design & UI',
  'Cloud & AI',
  'Career Tips'
];

export default function Hero({ 
  searchQuery, 
  setSearchQuery, 
  selectedCategory, 
  setSelectedCategory,
  totalPosts
}) {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-20 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 border-b border-slate-200/60">
      {/* Decorative background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-72 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute -top-24 left-1/4 w-96 h-96 bg-indigo-300 rounded-full blur-3xl" />
        <div className="absolute -top-16 right-1/4 w-80 h-80 bg-purple-300 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 border border-indigo-200/80 mb-6 shadow-xs animate-fadeIn">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Curated Developer Articles & Insights</span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          <span className="text-slate-500 font-medium">{totalPosts > 0 ? `${totalPosts} Articles Available` : 'Loading feed...'}</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
          Explore Insightful Stories,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
            Tutorials & Ideas
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Discover high-quality articles fetched dynamically from JSONPlaceholder REST API. Designed with clean typography, responsive cards, and comprehensive article details.
        </p>

        {/* Main Search Input */}
        <div className="mt-8 max-w-2xl mx-auto">
          <div className="relative flex items-center bg-white rounded-2xl shadow-lg shadow-indigo-500/5 border border-slate-200 p-1.5 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100 transition-all">
            <Search className="w-5 h-5 text-slate-600 ml-3.5 shrink-0" />
            <input
              type="text"
              placeholder="Search by article title, description, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-hidden"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-600 hover:text-slate-700 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg mr-2 font-medium transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div id="categories" className="mt-8 pt-4 flex items-center justify-center flex-wrap gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mr-2">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>
          {categoryPills.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-105'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
