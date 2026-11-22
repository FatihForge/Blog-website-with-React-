import React from 'react';
import { ArrowRight, Clock, Calendar } from 'lucide-react';
import { getPostMeta, capitalizeFirstLetter } from '../utils/blogHelpers';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80';

export default function BlogCard({ post, onSelectPost }) {
  const meta = getPostMeta(post.id);

  return (
    <article
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
      aria-label={`Blog post: ${post.title}`}
    >
      {/* ── Thumbnail ── */}
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={meta.image}
          alt={`Cover image for: ${post.title}`}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
            e.currentTarget.onerror = null; // prevent infinite loop
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" aria-hidden="true" />

        {/* Category badge */}
        <span
          className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-sm shadow-sm ${meta.category.color}`}
          aria-label={`Category: ${meta.category.name}`}
        >
          {meta.category.name}
        </span>
      </div>

      {/* ── Card Body ── */}
      <div className="p-6 flex flex-col flex-1">
        {/* Meta: date + read time */}
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3" aria-label="Article metadata">
          <span className="inline-flex items-center gap-1 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <time>{meta.date}</time>
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-300" aria-hidden="true" />
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            {meta.readTime}
          </span>
        </div>

        {/* Title */}
        <h2
          onClick={() => onSelectPost(post.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onSelectPost(post.id)}
          className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 cursor-pointer leading-snug mb-3 capitalize focus:outline-none focus-visible:underline"
        >
          {post.title}
        </h2>

        {/* Excerpt — first sentence of body, properly formatted */}
        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-5 flex-1">
          {capitalizeFirstLetter(post.body.replace(/\n/g, ' '))}
        </p>

        {/* ── Footer: Author + Details ── */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
          {/* Author */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={meta.author.avatar}
              alt={`${meta.author.name}'s avatar`}
              onError={(e) => {
                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(meta.author.name)}&background=4f46e5&color=fff`;
                e.currentTarget.onerror = null;
              }}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-100 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{meta.author.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{meta.author.role}</p>
            </div>
          </div>

          {/* Details Button */}
          <button
            onClick={() => onSelectPost(post.id)}
            aria-label={`Read full article: ${post.title}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-semibold text-xs rounded-xl border border-indigo-200 hover:border-indigo-600 hover:shadow-md transition-all duration-200 shrink-0 group/btn focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span>Read More</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
