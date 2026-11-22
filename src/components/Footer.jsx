import React from 'react';
import { BookOpen, Heart, Mail, Rss, Feather } from 'lucide-react';

const footerLinks = {
  Explore: [
    { label: 'All Articles', isButton: true },
    { label: 'Technology', href: '#categories' },
    { label: 'Web Development', href: '#categories' },
    { label: 'React & JS', href: '#categories' },
    { label: 'Design & UI', href: '#categories' },
  ],
  Company: [
    { label: 'About Us', href: '#about' },
    { label: 'Write for Us', href: '#about' },
    { label: 'Advertise', href: '#about' },
    { label: 'Contact', href: '#about' },
  ],
};

export default function Footer({ onResetView }) {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-20" role="contentinfo" id="about">
      {/* ── Newsletter Banner ── */}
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
                Hand-picked tutorials, insights, and tips delivered every week. No spam, unsubscribe anytime.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert('🎉 Thank you for subscribing! Check your inbox soon.');
                e.target.reset();
              }}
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

      {/* ── Main Footer Grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-5">
            <button
              onClick={onResetView}
              aria-label="Go to homepage"
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-extrabold text-xl text-white group-hover:text-indigo-400 transition-colors">
                Vite<span className="text-indigo-400">Blog</span>
              </span>
            </button>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              A clean, modern blog platform for developers and creators. Discover well-crafted articles on web development, design, cloud, and career growth — all in one place.
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <Feather className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
              <span>Built with React, Vite & Tailwind CSS</span>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-5 uppercase tracking-wider">
              Explore
            </h3>
            <ul className="space-y-3 text-sm" role="list">
              {footerLinks.Explore.map(({ label, isButton, href }) =>
                isButton ? (
                  <li key={label}>
                    <button
                      onClick={onResetView}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {label}
                    </button>
                  </li>
                ) : (
                  <li key={label}>
                    <a
                      href={href}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-5 uppercase tracking-wider">
              Company
            </h3>
            <ul className="space-y-3 text-sm" role="list">
              {footerLinks.Company.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Bottom Bar ── */}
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
