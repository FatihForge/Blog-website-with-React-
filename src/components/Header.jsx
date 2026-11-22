import React, { useState } from 'react';
import { BookOpen, Menu, X, Search, Rss } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home', isButton: true },
  { label: 'Categories', href: '#categories', isButton: false },
  { label: 'About', href: '#about', isButton: false },
];

export default function Header({ searchQuery, setSearchQuery, onResetView, selectedPostId }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogoClick = () => {
    onResetView();
    setMobileMenuOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm"
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3 gap-4">

          {/* ── Logo ── */}
          <button
            onClick={handleLogoClick}
            aria-label="Go to homepage"
            className="flex items-center gap-3 group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors leading-none block">
                Vite<span className="text-indigo-600">Blog</span>
              </span>
              <span className="text-[11px] text-slate-500 leading-none hidden sm:block">
                Dev Articles & Insights
              </span>
            </div>
          </button>

          {/* ── Center Search (desktop) ── */}
          <div className="hidden md:flex items-center flex-1 max-w-sm lg:max-w-md">
            <div className="relative w-full">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                role="searchbox"
                aria-label="Search articles"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2 text-sm bg-slate-100 text-slate-900 rounded-full border border-transparent focus:bg-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all duration-200 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 bg-slate-200 hover:bg-slate-300 rounded-full transition-colors text-xs"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* ── Desktop Navigation ── */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            <button
              onClick={onResetView}
              aria-current={!selectedPostId ? 'page' : undefined}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                !selectedPostId
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Home
            </button>

            <a
              href="#categories"
              onClick={() => { if (selectedPostId) onResetView(); }}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Categories
            </a>

            <a
              href="#about"
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              About
            </a>

            <div className="w-px h-5 bg-slate-200 mx-2" aria-hidden="true" />

            {/* Subscribe pill — clean, no external link */}
            <a
              href="#about"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full transition-colors shadow-sm"
            >
              <Rss className="w-3.5 h-3.5" aria-hidden="true" />
              Subscribe
            </a>
          </nav>

          {/* ── Mobile Hamburger ── */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* ── Mobile Search ── */}
        <div className="pb-3 md:hidden">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search articles"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-sm bg-slate-100 text-slate-900 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 bg-slate-200 rounded-full w-5 h-5 flex items-center justify-center text-xs"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* ── Mobile Drawer ── */}
        {mobileMenuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="lg:hidden py-3 border-t border-slate-200 space-y-1 animate-fadeIn"
          >
            <button
              onClick={() => { onResetView(); setMobileMenuOpen(false); }}
              className="block w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Home
            </button>
            <a
              href="#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Categories
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              About
            </a>
            <div className="pt-2">
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
              >
                <Rss className="w-4 h-4" aria-hidden="true" />
                Subscribe to Newsletter
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
