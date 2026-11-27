import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Heart, Rss, Feather, Activity } from 'lucide-react';
import { categoryApi } from '../api/categoryApi';
import { healthApi } from '../api/healthApi';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function Footer() {
  const { isAuthenticated, isWriter, isAdmin } = useAuth();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [health, setHealth] = useState(null);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    categoryApi
      .getCategories(controller.signal)
      .then((res) => setCategories(res?.data?.categories || []))
      .catch(() => {});

    healthApi
      .getHealth(controller.signal)
      .then((res) => setHealth(res?.data || null))
      .catch(() => setHealth({ status: 'offline', database: 'disconnected' }));

    return () => controller.abort();
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Thank you for subscribing to our weekly digest!');
    setEmail('');
  };

  return (
    <footer className="bg-slate-900 text-slate-400 mt-20" role="contentinfo" id="about">
      {/* Newsletter Banner */}
      <div className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="text-center lg:text-left max-w-lg">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 text-white text-xs font-semibold mb-4">
                <Rss className="w-3.5 h-3.5" aria-hidden="true" />
                Weekly Newsletter
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                Get the best dev articles, right in your inbox
              </h2>
              <p className="mt-3 text-indigo-100 text-sm leading-relaxed">
                Hand-picked tutorials, architecture deep-dives, and engineering insights every week.
              </p>
            </div>

            <form
              onSubmit={handleSubscribe}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-3 min-w-[300px]"
              aria-label="Newsletter subscription"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-indigo-200 text-sm focus:outline-none focus:border-white focus:bg-white/20 transition-all flex-1"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-white text-indigo-700 font-bold text-sm rounded-xl hover:bg-indigo-50 transition-colors whitespace-nowrap shadow-lg"
              >
                Subscribe Free
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="flex items-center gap-3 group w-fit">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-extrabold text-xl text-white group-hover:text-indigo-400 transition-colors">
                Vite<span className="text-indigo-400">Blog</span>
              </span>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              A full-featured publishing platform for developers and technical writers. Read curated articles, bookmark favorites, join discussions, and publish your own stories.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Feather className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                React 19 + Express 5 + MongoDB
              </span>

              {health && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                  <Activity
                    className={`w-3 h-3 ${
                      health.status === 'ok' && health.database === 'connected'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                    aria-hidden="true"
                  />
                  {health.status === 'ok'
                    ? `API Online (${health.database})`
                    : 'API Offline'}
                </span>
              )}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-5 uppercase tracking-wider">
              Categories
            </h3>
            <ul className="space-y-3 text-sm" role="list">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                  All Articles
                </Link>
              </li>
              {categories.slice(0, 5).map((cat) => (
                <li key={cat._id}>
                  <Link
                    to={`/?category=${encodeURIComponent(cat.slug)}`}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account & Platform */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-5 uppercase tracking-wider">
              Platform
            </h3>
            <ul className="space-y-3 text-sm" role="list">
              {!isAuthenticated ? (
                <>
                  <li>
                    <Link to="/login" className="text-slate-400 hover:text-white transition-colors">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="text-slate-400 hover:text-white transition-colors">
                      Create Account
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/profile" className="text-slate-400 hover:text-white transition-colors">
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link to="/bookmarks" className="text-slate-400 hover:text-white transition-colors">
                      Saved Bookmarks
                    </Link>
                  </li>
                  {isWriter && (
                    <li>
                      <Link to="/dashboard" className="text-slate-400 hover:text-white transition-colors">
                        Writer Studio
                      </Link>
                    </li>
                  )}
                  {isAdmin && (
                    <li>
                      <Link to="/admin" className="text-slate-400 hover:text-white transition-colors">
                        Admin Panel
                      </Link>
                    </li>
                  )}
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ViteBlog. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made with{' '}
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" aria-hidden="true" />
            {' '}by developers, for developers
          </p>
        </div>
      </div>
    </footer>
  );
}
