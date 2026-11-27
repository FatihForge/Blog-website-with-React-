import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Menu,
  X,
  Search,
  Bookmark,
  PenSquare,
  ShieldCheck,
  User,
  LogOut,
  ChevronDown,
  Feather,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getAvatarFallbackUrl } from '../utils/blogHelpers';
import Badge from './Badge';

export default function Header() {
  const { user, isAuthenticated, isInitializing, isWriter, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const dropdownRef = useRef(null);

  // Sync header search input when URL ?q= changes
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchInput(params.get('q') || '');
  }, [location.search]);

  // Close dropdowns on outside click / route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    const params = new URLSearchParams(location.pathname === '/' ? location.search : '');
    if (q) {
      params.set('q', q);
    } else {
      params.delete('q');
    }
    params.delete('page');
    const qs = params.toString();
    navigate(qs ? `/?${qs}` : '/');
  };

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    toast.info('You have been signed out.');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs"
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3 gap-4">
          {/* Logo */}
          <Link
            to="/"
            aria-label="ViteBlog homepage"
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
                Fullstack Publishing Platform
              </span>
            </div>
          </Link>

          {/* Desktop Search */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center flex-1 max-w-sm lg:max-w-md"
            role="search"
          >
            <div className="relative w-full">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search articles"
                placeholder="Search articles & press Enter..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-9 py-2 text-sm bg-slate-100 text-slate-900 rounded-full border border-transparent focus:bg-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all duration-200 placeholder:text-slate-400"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    if (location.pathname === '/') {
                      const params = new URLSearchParams(location.search);
                      params.delete('q');
                      params.delete('page');
                      const qs = params.toString();
                      navigate(qs ? `/?${qs}` : '/');
                    }
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 bg-slate-200 hover:bg-slate-300 rounded-full transition-colors text-xs"
                >
                  ×
                </button>
              )}
            </div>
          </form>

          {/* Desktop Navigation & Auth */}
          <div className="hidden lg:flex items-center gap-2">
            <nav aria-label="Main navigation" className="flex items-center gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Explore
              </NavLink>

              {isAuthenticated && (
                <NavLink to="/bookmarks" className={navLinkClass}>
                  Bookmarks
                </NavLink>
              )}

              {isWriter && (
                <NavLink to="/dashboard" className={navLinkClass}>
                  Writer Studio
                </NavLink>
              )}

              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
            </nav>

            <div className="w-px h-5 bg-slate-200 mx-1.5" aria-hidden="true" />

            {isInitializing ? (
              <div className="w-28 h-9 rounded-full bg-slate-100 animate-pulse" />
            ) : !isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm shadow-indigo-500/20"
                >
                  Get Started
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2.5" ref={dropdownRef}>
                {isWriter && (
                  <Link
                    to="/blogs/new"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-xs"
                  >
                    <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    Write
                  </Link>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                  >
                    <img
                      src={user.avatar || getAvatarFallbackUrl(user.name)}
                      alt={user.name}
                      onError={(e) => {
                        e.currentTarget.src = getAvatarFallbackUrl(user.name);
                        e.currentTarget.onerror = null;
                      }}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <span className="text-sm font-semibold text-slate-800 max-w-[110px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </button>

                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50 animate-fadeIn"
                    >
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500 truncate mb-1.5">{user.email}</p>
                        <Badge variant={user.role} />
                      </div>

                      <div className="py-1.5">
                        <Link
                          to="/profile"
                          role="menuitem"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                        >
                          <User className="w-4 h-4" aria-hidden="true" />
                          Profile & Security
                        </Link>
                        <Link
                          to="/bookmarks"
                          role="menuitem"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                        >
                          <Bookmark className="w-4 h-4" aria-hidden="true" />
                          Saved Bookmarks
                        </Link>

                        {user.role === 'user' && (
                          <Link
                            to="/profile?tab=writer"
                            role="menuitem"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-indigo-600 font-medium hover:bg-indigo-50 transition-colors"
                          >
                            <Feather className="w-4 h-4" aria-hidden="true" />
                            Become a Writer
                          </Link>
                        )}

                        {isWriter && (
                          <Link
                            to="/dashboard"
                            role="menuitem"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                          >
                            <PenSquare className="w-4 h-4" aria-hidden="true" />
                            Writer Studio
                          </Link>
                        )}

                        {isAdmin && (
                          <Link
                            to="/admin"
                            role="menuitem"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-purple-700 font-medium hover:bg-purple-50 transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                            Admin Panel
                          </Link>
                        )}
                      </div>

                      <div className="pt-1.5 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleLogout}
                          role="menuitem"
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors font-medium"
                        >
                          <LogOut className="w-4 h-4" aria-hidden="true" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearchSubmit} className="pb-3 md:hidden" role="search">
          <div className="relative w-full">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search articles"
              placeholder="Search articles..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-sm bg-slate-100 text-slate-900 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all"
            />
          </div>
        </form>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden py-3 border-t border-slate-200 space-y-1 animate-fadeIn"
          >
            <NavLink to="/" end className="block px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 rounded-lg">
              Explore Articles
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/bookmarks" className="block px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 rounded-lg">
                  Saved Bookmarks
                </NavLink>
                <NavLink to="/profile" className="block px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 rounded-lg">
                  Profile & Security
                </NavLink>
                {isWriter && (
                  <>
                    <NavLink to="/dashboard" className="block px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 rounded-lg">
                      Writer Studio
                    </NavLink>
                    <NavLink to="/blogs/new" className="block px-4 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-50 rounded-lg">
                      + Write New Article
                    </NavLink>
                  </>
                )}
                {isAdmin && (
                  <NavLink to="/admin" className="block px-4 py-2.5 text-sm font-semibold text-purple-700 hover:bg-purple-50 rounded-lg">
                    Admin Panel
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  Sign Out ({user?.name})
                </button>
              </>
            ) : (
              <div className="pt-2 flex gap-2 px-2">
                <Link
                  to="/login"
                  className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
