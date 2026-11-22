import React from 'react';
import { BookOpen, Heart, Mail, ArrowUpRight } from 'lucide-react';
import { GithubIcon, TwitterIcon, LinkedinIcon } from './SocialIcons';

export default function Footer({ onResetView }) {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-20 border-t border-slate-800">
      {/* Upper Newsletter Section */}
      <div className="border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/40 rounded-3xl p-8 sm:p-12 border border-indigo-500/20 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-xl text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-3">
                <Mail className="w-3.5 h-3.5" /> Newsletter
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Stay updated with the latest engineering reads
              </h3>
              <p className="mt-2 text-slate-300 text-sm">
                Get hand-picked articles, tutorials, and development trends delivered directly to your inbox every week.
              </p>
            </div>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                alert('Thank you for subscribing to our newsletter!');
              }}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-3 min-w-[320px]"
            >
              <input
                type="email"
                required
                placeholder="Enter your email address"
                className="px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-hidden focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 flex-1"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition-colors shadow-lg shadow-indigo-600/30 whitespace-nowrap"
              >
                Subscribe Now
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div 
              onClick={onResetView}
              className="flex items-center gap-3 cursor-pointer group w-fit"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white group-hover:text-indigo-400 transition-colors">
                Vite<span className="text-indigo-400">Blog</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              A modern, high-performance responsive blog application created with React, Vite, and Tailwind CSS. Built to demonstrate clean API data fetching, error handling, and seamless user experiences.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com/FatihForge/Blog-website-with-React-.git"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="GitHub"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="Twitter"
              >
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                aria-label="LinkedIn"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 1: Navigation */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={onResetView} className="hover:text-white transition-colors">
                  All Posts
                </button>
              </li>
              <li>
                <a href="#categories" className="hover:text-white transition-colors">
                  Categories
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About Project
                </a>
              </li>
              <li>
                <a 
                  href="https://jsonplaceholder.typicode.com/posts" 
                  target="_blank" 
                  rel="noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  JSONPlaceholder API <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Tech Stack */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Technology</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                <span>React.js 19</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                <span>Vite Bundler</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>Tailwind CSS v4</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>REST API Fetch</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400"></span>
                <span>Lucide Icons</span>
              </li>
            </ul>
          </div>

          {/* Column 3: Assignment Info */}
          <div id="about">
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Assignment</h4>
            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              Module 18 Assignment — Building a Responsive React Vite Blog connected with JSONPlaceholder REST API.
            </p>
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 text-xs space-y-1">
              <p className="text-slate-300 font-medium">Repository:</p>
              <a 
                href="https://github.com/FatihForge/Blog-website-with-React-.git" 
                target="_blank" 
                rel="noreferrer"
                className="text-indigo-400 hover:text-indigo-300 break-all underline"
              >
                Blog-website-with-React-
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} ViteBlog. All rights reserved.</p>
          <p className="flex items-center gap-1 text-slate-400">
            Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> using React & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
